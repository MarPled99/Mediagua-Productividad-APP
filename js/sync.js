// Offline-first storage (localStorage + IndexedDB) + Real-time Cloud Sync (Supabase REST + Realtime WS)

const STATE_KEY = "mediagua_studio_state_v1";
const SYNC_CFG_KEY = "mediagua_studio_sync_cfg_v1";

export function loadLocalState(fallbackFactory) {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.bloquesTrabajo && parsed.produccion) {
        return parsed;
      }
    }
  } catch (_) {}
  return fallbackFactory();
}

export function saveLocalState(state) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch (_) {}
  saveIdb(state).catch(() => {});
}

function openIdb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error("No IndexedDB"));
    const req = indexedDB.open("mediagua_db", 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains("kv")) {
        req.result.createObjectStore("kv");
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveIdb(state) {
  const db = await openIdb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("kv", "readwrite");
    tx.objectStore("kv").put(state, STATE_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function loadSyncConfig() {
  try {
    const raw = localStorage.getItem(SYNC_CFG_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { url: "", anonKey: "", workspaceId: "mediagua-2027", enabled: false };
}

export function saveSyncConfig(cfg) {
  localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(cfg));
}

export class CloudSyncManager {
  constructor({ onRemoteState, onStatusChange }) {
    this.onRemoteState = onRemoteState;
    this.onStatusChange = onStatusChange;
    this.ws = null;
    this.heartbeatTimer = null;
    this.pollTimer = null;
    this.pushTimer = null;
    this.refCounter = 1;
    this.lastPushedAt = "";
  }

  getConfig() {
    return loadSyncConfig();
  }

  isConfigured(cfg = this.getConfig()) {
    return Boolean(cfg.enabled && cfg.url && cfg.anonKey && cfg.workspaceId);
  }

  setStatus(status, label) {
    this.onStatusChange?.(status, label);
  }

  async start(localState) {
    this.stop();
    const cfg = this.getConfig();
    if (!this.isConfigured(cfg)) {
      this.setStatus("offline", "Local");
      return;
    }

    this.setStatus("syncing", "Conectando...");
    await this.pull(localState);
    this.connectRealtime(cfg);
    // Light fallback poll every 20s in case mobile browser suspends WebSocket
    this.pollTimer = setInterval(() => {
      this.pullQuiet();
    }, 20000);
  }

  stop() {
    if (this.ws) {
      try { this.ws.close(); } catch (_) {}
      this.ws = null;
    }
    clearInterval(this.heartbeatTimer);
    clearInterval(this.pollTimer);
    clearTimeout(this.pushTimer);
  }

  schedulePush(state) {
    const cfg = this.getConfig();
    if (!this.isConfigured(cfg)) return;
    clearTimeout(this.pushTimer);
    this.setStatus("syncing", "Guardando...");
    this.pushTimer = setTimeout(() => {
      this.push(state);
    }, 600);
  }

  headers(cfg) {
    return {
      "apikey": cfg.anonKey.trim(),
      "Authorization": `Bearer ${cfg.anonKey.trim()}`,
      "Content-Type": "application/json"
    };
  }

  baseUrl(cfg) {
    return cfg.url.trim().replace(/\/+$/, "");
  }

  async push(state) {
    const cfg = this.getConfig();
    if (!this.isConfigured(cfg)) return false;
    try {
      const updatedAt = state.meta?.updatedAt || new Date().toISOString();
      this.lastPushedAt = updatedAt;
      const res = await fetch(`${this.baseUrl(cfg)}/rest/v1/mediagua_workspaces?on_conflict=id`, {
        method: "POST",
        headers: {
          ...this.headers(cfg),
          "Prefer": "resolution=merge-duplicates,return=minimal"
        },
        body: JSON.stringify({
          id: cfg.workspaceId.trim(),
          payload: state,
          updated_at: updatedAt
        })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this.setStatus("online", "Nube OK");
      return true;
    } catch (err) {
      console.warn("Cloud push error:", err);
      this.setStatus("offline", "Sin red");
      return false;
    }
  }

  async pull(currentLocalState = null) {
    const cfg = this.getConfig();
    if (!this.isConfigured(cfg)) return null;
    try {
      const id = encodeURIComponent(cfg.workspaceId.trim());
      const res = await fetch(`${this.baseUrl(cfg)}/rest/v1/mediagua_workspaces?id=eq.${id}&select=payload,updated_at`, {
        headers: this.headers(cfg)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0 && rows[0].payload) {
        const remote = rows[0].payload;
        const remoteTs = Date.parse(remote?.meta?.updatedAt || rows[0].updated_at || 0);
        const localTs = Date.parse(currentLocalState?.meta?.updatedAt || 0);
        if (!currentLocalState || remoteTs > localTs) {
          this.onRemoteState?.(remote);
        }
        this.setStatus("online", "Nube OK");
        return remote;
      } else if (currentLocalState) {
        // First time: seed cloud with local state
        await this.push(currentLocalState);
      }
      this.setStatus("online", "Nube OK");
      return null;
    } catch (err) {
      console.warn("Cloud pull error:", err);
      this.setStatus("offline", "Error Nube");
      return null;
    }
  }

  async pullQuiet() {
    try {
      const latestLocal = JSON.parse(localStorage.getItem(STATE_KEY) || "null");
      await this.pull(latestLocal);
    } catch (_) {}
  }

  connectRealtime(cfg) {
    try {
      const wsBase = this.baseUrl(cfg).replace(/^http/, "ws");
      const url = `${wsBase}/realtime/v1/websocket?apikey=${encodeURIComponent(cfg.anonKey.trim())}&vsn=1.0.0`;
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.onopen = () => {
        const topic = `realtime:public:mediagua_workspaces:id=eq.${cfg.workspaceId.trim()}`;
        ws.send(JSON.stringify({
          topic,
          event: "phx_join",
          payload: {
            config: {
              broadcast: { self: false },
              postgres_changes: [{ event: "*", schema: "public", table: "mediagua_workspaces", filter: `id=eq.${cfg.workspaceId.trim()}` }]
            }
          },
          ref: String(this.refCounter++)
        }));
        this.setStatus("online", "En vivo");

        this.heartbeatTimer = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ topic: "phoenix", event: "heartbeat", payload: {}, ref: String(this.refCounter++) }));
          }
        }, 25000);
      };

      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.event === "postgres_changes" && msg.payload?.data?.record?.payload) {
            const rec = msg.payload.data.record.payload;
            if (rec?.meta?.updatedAt && rec.meta.updatedAt !== this.lastPushedAt) {
              this.onRemoteState?.(rec);
            }
          }
        } catch (_) {}
      };

      ws.onerror = () => {
        this.setStatus("online", "Nube (Poll)");
      };
    } catch (_) {}
  }
}

export const SUPABASE_SQL_GUIDE = `-- Ejecuta esto una sola vez en Supabase -> SQL Editor:
create table if not exists public.mediagua_workspaces (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.mediagua_workspaces enable row level security;

create policy "Mediagua sync access"
  on public.mediagua_workspaces
  for all
  using (true)
  with check (true);

alter publication supabase_realtime add table public.mediagua_workspaces;`;
