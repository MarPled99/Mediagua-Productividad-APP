import { createInitialData } from "./data.js";
import { computeGamification } from "./calc.js";
import { playChime } from "./sound.js";
import { createBlock, esc, getTitleField, renderNotionSheet } from "./notion.js";
import {
  renderCaminoView,
  renderFolderDrawer,
  renderMundosView,
  renderPanelView,
  renderNotionView
} from "./views.js";
import {
  CloudSyncManager,
  SUPABASE_SQL_GUIDE,
  loadLocalState,
  loadSyncConfig,
  saveLocalState,
  saveSyncConfig
} from "./sync.js";

let state = loadLocalState(createInitialData);

const ui = {
  tab: "camino",
  selectedDia: "Jueves",
  caminoMode: "cards",
  selectedWorld: null,
  worldMode: "cards",
  worldFilter: "",
  panelSubTab: "dashboard",
  activeNotion: null, // { kind, id }
  deferredInstallPrompt: null
};

const timerState = {
  blockId: null,
  blockTitle: "",
  elapsedSec: 0,
  running: false,
  intervalId: null
};

const syncManager = new CloudSyncManager({
  onRemoteState: (remoteState) => {
    state = remoteState;
    saveLocalState(state);
    renderAll();
    toast("☁️ Sincronizado desde otro dispositivo");
  },
  onStatusChange: (status, label) => {
    const dot = document.getElementById("syncDot");
    const lbl = document.getElementById("syncLabel");
    if (dot) dot.className = `sync-dot ${status}`;
    if (lbl) lbl.textContent = label;
  }
});

function commitState({ rerender = true, push = true } = {}) {
  state.meta.updatedAt = new Date().toISOString();
  saveLocalState(state);
  if (push) syncManager.schedulePush(state);
  if (rerender) renderAll();
  else updateHud();
}

function toast(msg) {
  const stack = document.getElementById("toastStack");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function updateHud() {
  const g = computeGamification(state);
  document.getElementById("hudStreak").textContent = state.meta.streakDays ?? 7;
  document.getElementById("hudXp").textContent = g.xp;
  document.getElementById("hudRank").textContent = `Nivel ${g.level} · ${g.rankTitle}`;
  document.getElementById("hudXpBar").style.width = `${Math.round(g.levelPct * 100)}%`;
  document.getElementById("hudXpNext").textContent = `${g.currentLevelXp}/${g.xpPerLevel} XP`;
  document.getElementById("soundIcon").textContent = state.meta.soundEnabled ? "🔊" : "🔇";

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === ui.tab);
  });
}

function renderAll() {
  updateHud();
  const main = document.getElementById("mainView");
  if (ui.tab === "camino") main.innerHTML = renderCaminoView(state, ui);
  else if (ui.tab === "mundos") main.innerHTML = renderMundosView(state, ui);
  else if (ui.tab === "panel") main.innerHTML = renderPanelView(state, ui);
  else if (ui.tab === "notion") main.innerHTML = renderNotionView(state, ui);

  if (ui.activeNotion) {
    renderActiveNotionModal();
  }
  const drawer = document.getElementById("folderDrawerOverlay");
  if (!drawer.classList.contains("hidden")) {
    document.getElementById("folderDrawerBody").innerHTML = renderFolderDrawer(state);
  }
}

function findEntity(kind, id) {
  if (kind === "bloque") return state.bloquesTrabajo.find((b) => b.id === id);
  if (kind === "dia") return state.arquitecturaSemanal.find((d) => d.dia === id);
  if (kind === "areasMeta") return state.areasMeta.find((a) => a.id === id);
  if (kind === "redesMetricas") return state.redesMetricas.find((r) => r.id === id);
  if (kind === "evolucion") return state.evolucionMensual.find((m) => m.mes === id);
  if (kind === "customPage") return (state.notionPages || []).find((p) => p.id === id);
  if (Array.isArray(state[kind])) return state[kind].find((it) => it.id === id);
  return null;
}

function openNotion(kind, id) {
  const item = findEntity(kind, id);
  if (!item) return;
  ui.activeNotion = { kind, id };
  document.getElementById("notionModalOverlay").classList.remove("hidden");
  renderActiveNotionModal();
}

function renderActiveNotionModal() {
  const { kind, id } = ui.activeNotion;
  const item = findEntity(kind, id);
  if (!item) {
    closeNotion();
    return;
  }
  if (!Array.isArray(item.blocks)) item.blocks = [];
  const names = {
    bloque: "Calendario Semanal / Bloque",
    dia: "Arquitectura Semanal / Día",
    produccion: "Producción Artística",
    educacion: "Educación Artística",
    tattoo: "Tattoo & Flash",
    redes: "Redes Sociales",
    biblioteca: "Biblioteca & Aprendizaje",
    customPage: `Notion / ${item.folder || "General"}`
  };
  document.getElementById("notionBreadcrumb").textContent = `${names[kind] || kind} · ${id}`;
  const delBtn = document.getElementById("btnNotionDelete");
  delBtn.classList.toggle("hidden", kind === "dia");
  document.getElementById("notionSheetBody").innerHTML = renderNotionSheet(state, { kind, item, breadcrumb: names[kind] });
}

function closeNotion() {
  ui.activeNotion = null;
  document.getElementById("notionModalOverlay").classList.add("hidden");
  renderAll();
}

function deleteCurrentNotionEntity() {
  if (!ui.activeNotion) return;
  const { kind, id } = ui.activeNotion;
  if (!confirm(`¿Eliminar "${id}"? Esta acción se puede deshacer solo si tienes respaldo.`)) return;
  if (kind === "bloque") state.bloquesTrabajo = state.bloquesTrabajo.filter((b) => b.id !== id);
  else if (kind === "customPage") state.notionPages = state.notionPages.filter((p) => p.id !== id);
  else if (Array.isArray(state[kind])) state[kind] = state[kind].filter((x) => x.id !== id);
  ui.activeNotion = null;
  document.getElementById("notionModalOverlay").classList.add("hidden");
  commitState();
  toast("🗑️ Registro eliminado");
}

function nextId(prefix, list) {
  let max = 0;
  for (const item of list) {
    const m = String(item.id || "").match(/(\d+)$/);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `${prefix}-${String(max + 1).padStart(3, "0")}`;
}

function addNewWorldItem(key) {
  const today = new Date().toISOString().slice(0, 10);
  let newItem = null;
  if (key === "produccion") {
    newItem = { id: nextId("ART", state.produccion), categoria: "Obras Personales", nombre: "Nueva Obra / Proyecto", criterio: "Técnica y formato", prioridad: "Alta", estado: "Pendiente", avance: 0, fechaInicio: today, fechaLimite: today, horasEst: 10, horasReales: 0, registroVisual: "No", redes: "No", notas: "", blocks: [] };
  } else if (key === "educacion") {
    newItem = { id: nextId("EDU", state.educacion), categoria: "Material Didáctico", titulo: "Nueva Lámina / Guía", criterio: "Título, Obj, Mat, Demo, Aplic, Ejercicio", prioridad: "Alta", estado: "Pendiente", avance: 0, fechaInicio: today, fechaLimite: today, horasEst: 8, horasReales: 0, listo: "No", publicado: "No", notas: "", blocks: [] };
  } else if (key === "tattoo") {
    newItem = { id: nextId("TAT", state.tattoo), categoria: "Diseños Flash", nombre: "Nuevo Flash / Cliente", estilo: "Línea fina / Botánica", prioridad: "Media", estado: "Pendiente", avance: 0, fechaCita: today, fechaLimite: today, horasEst: 6, horasReales: 0, stencils: "No", pielSintetica: "No", notas: "", blocks: [] };
  } else if (key === "redes") {
    newItem = { id: nextId("RED", state.redes), formato: "Reel/TikTok", titulo: "Nuevo Contenido Audiovisual", tema: "Producción Artística", estado: "Pendiente", avance: 0, fechaPub: today, plataforma: "Instagram", grabado: "No", editado: "No", programado: "No", notas: "", blocks: [] };
  } else if (key === "biblioteca") {
    newItem = { id: nextId("BIB", state.biblioteca), tipo: "Libro", titulo: "Nuevo Libro o Curso", autor: "Autor", area: "Producción / Estudio", estado: "Por Leer", avance: 0, ficha: "", aplicacion: "", blocks: [] };
  }
  if (!newItem) return;
  state[key].push(newItem);
  commitState();
  openNotion(key, newItem.id);
}

function addNewBloque(dia) {
  const codeMap = { Lunes: "MON", Martes: "TUE", Miércoles: "WED", Jueves: "THU", Viernes: "FRI", Sábado: "SAT", Domingo: "SUN" };
  const code = codeMap[dia] || "DAY";
  const count = state.bloquesTrabajo.filter((b) => b.dia === dia).length + 1;
  const id = `B-${code}-${count}`;
  const nuevo = {
    id,
    horario: "17:30 - 19:00",
    dia,
    actividad: "Nuevo Bloque de Estudio",
    tareas: "Describe las tareas específicas del taller...",
    tiempoEst: 1.5,
    tiempoReal: 0,
    estado: "Pendiente",
    resultadoEsperado: "Entregable + 📸 Foto HD",
    registroVisual: "No",
    blocks: []
  };
  state.bloquesTrabajo.push(nuevo);
  commitState();
  openNotion("bloque", id);
}

function addNewNotionPage() {
  const id = "PAGE-" + Date.now().toString(36).toUpperCase();
  const page = {
    id,
    folder: "Notas de Taller",
    icon: "📝",
    title: "Nueva Página Notion",
    updatedAt: new Date().toISOString().slice(0, 10),
    blocks: [createBlock("text")]
  };
  if (!Array.isArray(state.notionPages)) state.notionPages = [];
  state.notionPages.push(page);
  commitState();
  openNotion("customPage", id);
}

// Focus Timer
function formatSec(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

function startBlockTimer(blockId) {
  const b = findEntity("bloque", blockId);
  if (!b) return;
  clearInterval(timerState.intervalId);
  timerState.blockId = blockId;
  timerState.blockTitle = `${b.id} · ${b.actividad}`;
  timerState.elapsedSec = 0;
  timerState.running = true;
  document.getElementById("focusTimerBar").classList.remove("hidden");
  document.getElementById("timerBlockName").textContent = timerState.blockTitle;
  document.getElementById("timerDisplay").textContent = "00:00:00";
  document.getElementById("btnTimerPause").textContent = "Pausar";

  timerState.intervalId = setInterval(() => {
    if (timerState.running) {
      timerState.elapsedSec++;
      document.getElementById("timerDisplay").textContent = formatSec(timerState.elapsedSec);
    }
  }, 1000);
  playChime("tap", state.meta.soundEnabled);
  toast(`⏱️ Enfoque iniciado: ${b.actividad}`);
}

function stopTimer() {
  clearInterval(timerState.intervalId);
  timerState.blockId = null;
  timerState.running = false;
  document.getElementById("focusTimerBar").classList.add("hidden");
}

// Sync, Install & Backup Modal
function openSyncModal() {
  const cfg = loadSyncConfig();
  const body = document.getElementById("syncSheetBody");
  const canInstall = Boolean(ui.deferredInstallPrompt);
  const lanUrl = window.location.href;

  body.innerHTML = `
    <div class="card-flat" style="background:var(--ochre-soft);display:flex;flex-direction:column;gap:8px;">
      <div class="kicker">INSTALAR EN TELÉFONO (PWA OFFLINE)</div>
      <h3 class="title-md">Descarga e instala Mediagua Studio en tu celular</h3>
      ${canInstall ? `<button id="btnInstallPwaNow" class="btn btn-primary">📲 Instalar App en este Dispositivo</button>` : ""}
      <div style="font-size:13px;">
        <strong>Android (Chrome):</strong> Abre la URL HTTPS de la app → menú <strong>⋮ → Instalar aplicación</strong>.<br/>
        <strong>iPhone (Safari):</strong> Abre la URL HTTPS → botón <strong>Compartir (□↑) → Agregar a pantalla de inicio</strong>.<br/>
        <strong>URL actual:</strong> <code>${esc(lanUrl)}</code>
      </div>
    </div>

    <div class="card-flat" style="display:flex;flex-direction:column;gap:8px;">
      <div class="kicker">SINCRONIZACIÓN EN LA NUBE EN TIEMPO REAL (PC ↔ TELÉFONO)</div>
      <p class="subtitle">Conecta un proyecto gratuito de <strong>Supabase</strong> para sincronizar en vivo entre tu PC y tu teléfono.</p>
      <div class="prop-grid">
        <div class="prop-row full">
          <label class="prop-label">Supabase Project URL</label>
          <input id="syncUrlInput" class="prop-input" placeholder="https://xxxxxx.supabase.co" value="${esc(cfg.url)}" />
        </div>
        <div class="prop-row full">
          <label class="prop-label">Supabase Anon Public Key</label>
          <input id="syncKeyInput" class="prop-input" placeholder="eyJhbGciOi..." value="${esc(cfg.anonKey)}" />
        </div>
        <div class="prop-row">
          <label class="prop-label">ID de Estudio (mismo en PC y teléfono)</label>
          <input id="syncIdInput" class="prop-input" value="${esc(cfg.workspaceId || "mediagua-2027")}" />
        </div>
        <div class="prop-row">
          <label class="prop-label">Activar Nube</label>
          <select id="syncEnabledInput" class="prop-select">
            <option value="true" ${cfg.enabled ? "selected" : ""}>Activada</option>
            <option value="false" ${!cfg.enabled ? "selected" : ""}>Solo Local</option>
          </select>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button id="btnSaveSyncCfg" class="btn btn-blue">💾 Guardar y Conectar</button>
        <button id="btnSyncPull" class="btn">⬇ Traer de Nube</button>
        <button id="btnSyncPush" class="btn">⬆ Subir a Nube</button>
      </div>
      <details>
        <summary style="cursor:pointer;font-weight:800;font-size:12.5px;">Ver código SQL único para crear la tabla en Supabase</summary>
        <div class="code-box" style="margin-top:6px;">${esc(SUPABASE_SQL_GUIDE)}</div>
        <button id="btnCopySql" class="btn-mini" style="margin-top:6px;">📋 Copiar SQL</button>
      </details>
    </div>

    <div class="card-flat" style="display:flex;flex-direction:column;gap:8px;">
      <div class="kicker">RESPALDOS &amp; EXCEL</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button id="btnExportJson" class="btn btn-green">⬇ Exportar Respaldo (.json)</button>
        <button id="btnExportCsv" class="btn btn-ochre">⬇ Exportar CSV Completo</button>
        <label class="btn" style="cursor:pointer;">
          ⬆ Importar JSON
          <input id="inputImportJson" type="file" accept=".json,application/json" style="display:none;" />
        </label>
        <button id="btnResetExcel" class="btn btn-red-outline">↺ Restaurar Excel 2027 Original</button>
      </div>
    </div>
  `;
  document.getElementById("syncModalOverlay").classList.remove("hidden");
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

function exportFullCsv() {
  const sections = [
    ["BLOQUES_SEMANALES", state.bloquesTrabajo],
    ["PRODUCCION_ARTISTICA", state.produccion],
    ["EDUCACION_ARTISTICA", state.educacion],
    ["TATTOO_FLASH", state.tattoo],
    ["REDES_SOCIALES", state.redes],
    ["REDES_METRICAS", state.redesMetricas],
    ["BIBLIOTECA", state.biblioteca],
    ["EVOLUCION_MENSUAL_2027", state.evolucionMensual]
  ];
  const lines = [];
  for (const [name, rows] of sections) {
    lines.push(`=== ${name} ===`);
    if (rows.length > 0) {
      const keys = Object.keys(rows[0]).filter((k) => k !== "blocks");
      lines.push(keys.join(","));
      for (const r of rows) {
        lines.push(keys.map((k) => `"${String(r[k] ?? "").replace(/"/g, '""')}"`).join(","));
      }
    }
    lines.push("");
  }
  downloadFile("Mediagua_Studio_2027_Export.csv", "\uFEFF" + lines.join("\n"), "text/csv;charset=utf-8;");
  toast("📄 CSV descargado");
}

// Event Delegation
document.addEventListener("click", async (e) => {
  const t = e.target.closest("button, [data-select-day], [data-open-world], [data-open-notion]");
  if (!t) return;

  // Nav tabs
  if (t.dataset.tab) {
    ui.tab = t.dataset.tab;
    if (ui.tab !== "mundos") ui.selectedWorld = null;
    playChime("tap", state.meta.soundEnabled);
    renderAll();
    return;
  }
  if (t.dataset.openTab) {
    ui.tab = t.dataset.openTab;
    document.getElementById("folderDrawerOverlay").classList.add("hidden");
    renderAll();
    return;
  }
  if (t.dataset.goWorld) {
    ui.tab = "mundos";
    ui.selectedWorld = t.dataset.goWorld;
    document.getElementById("folderDrawerOverlay").classList.add("hidden");
    renderAll();
    return;
  }
  if (t.dataset.goPanel) {
    ui.tab = "panel";
    ui.panelSubTab = t.dataset.goPanel;
    document.getElementById("folderDrawerOverlay").classList.add("hidden");
    renderAll();
    return;
  }
  if (t.dataset.selectDay) {
    ui.selectedDia = t.dataset.selectDay;
    playChime("tap", state.meta.soundEnabled);
    renderAll();
    document.getElementById("dayMissionSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  if (t.dataset.jumpDay) {
    ui.tab = "camino";
    ui.selectedDia = t.dataset.jumpDay;
    renderAll();
    return;
  }
  if (t.dataset.jumpPending) {
    const nextPending = state.bloquesTrabajo.find((b) => b.estado !== "Completado");
    ui.selectedDia = nextPending ? nextPending.dia : "Lunes";
    playChime("xp", state.meta.soundEnabled);
    renderAll();
    document.getElementById("dayMissionSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  if (t.dataset.caminoMode) {
    ui.caminoMode = t.dataset.caminoMode;
    renderAll();
    return;
  }
  if (t.dataset.openWorld !== undefined) {
    ui.selectedWorld = t.dataset.openWorld || null;
    ui.worldFilter = "";
    playChime("tap", state.meta.soundEnabled);
    renderAll();
    return;
  }
  if (t.dataset.worldMode) {
    ui.worldMode = t.dataset.worldMode;
    renderAll();
    return;
  }
  if (t.dataset.panelTab) {
    ui.panelSubTab = t.dataset.panelTab;
    renderAll();
    return;
  }
  if (t.dataset.toggleBlock) {
    const b = findEntity("bloque", t.dataset.toggleBlock);
    if (b) {
      const wasDone = b.estado === "Completado";
      b.estado = wasDone ? "Pendiente" : "Completado";
      if (!wasDone) {
        if (Number(b.tiempoReal) === 0) b.tiempoReal = b.tiempoEst;
        playChime("complete", state.meta.soundEnabled);
        toast(`✅ ¡${b.actividad} completado! +50 XP`);
      } else {
        playChime("tap", state.meta.soundEnabled);
      }
      commitState();
    }
    return;
  }
  if (t.dataset.toggleVisual) {
    const b = findEntity("bloque", t.dataset.toggleVisual);
    if (b) {
      b.registroVisual = b.registroVisual === "Sí" ? "No" : "Sí";
      playChime(b.registroVisual === "Sí" ? "xp" : "tap", state.meta.soundEnabled);
      toast(b.registroVisual === "Sí" ? "📸 Regla Triple registrada (+25 XP)" : "📸 Regla Triple desmarcada");
      commitState();
    }
    return;
  }
  if (t.dataset.cycleStatus) {
    const [kind, id] = t.dataset.cycleStatus.split(":");
    const item = findEntity(kind, id);
    if (item) {
      const order = kind === "biblioteca" ? ["Por Leer", "En Lectura", "Completado"] : ["Pendiente", "En Proceso", "Completado"];
      const next = order[(order.indexOf(item.estado) + 1) % order.length];
      item.estado = next;
      if (next === "Completado") {
        item.avance = 1;
        playChime("complete", state.meta.soundEnabled);
        toast(`🏆 ¡Completado! +100 XP`);
      } else if (next === "En Proceso" || next === "En Lectura") {
        if (Number(item.avance) === 0 || Number(item.avance) === 1) item.avance = 0.5;
        playChime("tap", state.meta.soundEnabled);
      }
      commitState();
    }
    return;
  }
  if (t.dataset.startTimer) {
    startBlockTimer(t.dataset.startTimer);
    return;
  }
  if (t.dataset.openNotion) {
    const [kind, id] = t.dataset.openNotion.split(":");
    openNotion(kind, id);
    return;
  }
  if (t.dataset.addItem) {
    addNewWorldItem(t.dataset.addItem);
    return;
  }
  if (t.dataset.addBloque) {
    addNewBloque(t.dataset.addBloque);
    return;
  }
  if (t.dataset.addRedmetric) {
    const id = nextId("RM", state.redesMetricas);
    state.redesMetricas.push({ id, mes: "Abril 2027", seguidoresIG: 3900, seguidoresTK: 2300, alcanceTotal: 34000, publicaciones: 15, prospectosAlumnos: 26, prospectosTattoo: 15, conversionCitas: 8, evaluacion: "🎯 En Meta" });
    commitState();
    return;
  }
  if (t.dataset.newPage) {
    document.getElementById("folderDrawerOverlay").classList.add("hidden");
    addNewNotionPage();
    return;
  }
  if (t.dataset.addBlock && ui.activeNotion) {
    const item = findEntity(ui.activeNotion.kind, ui.activeNotion.id);
    if (item) {
      if (!Array.isArray(item.blocks)) item.blocks = [];
      item.blocks.push(createBlock(t.dataset.addBlock));
      commitState();
    }
    return;
  }
  if (t.dataset.blockDel && ui.activeNotion) {
    const item = findEntity(ui.activeNotion.kind, ui.activeNotion.id);
    if (item && Array.isArray(item.blocks)) {
      item.blocks = item.blocks.filter((b) => b.id !== t.dataset.blockDel);
      commitState();
    }
    return;
  }
  if (t.dataset.blockMove && ui.activeNotion) {
    const [bid, dirStr] = t.dataset.blockMove.split(":");
    const dir = Number(dirStr);
    const item = findEntity(ui.activeNotion.kind, ui.activeNotion.id);
    if (item && Array.isArray(item.blocks)) {
      const i = item.blocks.findIndex((b) => b.id === bid);
      const j = i + dir;
      if (i >= 0 && j >= 0 && j < item.blocks.length) {
        const tmp = item.blocks[i];
        item.blocks[i] = item.blocks[j];
        item.blocks[j] = tmp;
        commitState();
      }
    }
    return;
  }

  // Top & Modal buttons
  if (t.id === "btnGoHome") { ui.tab = "camino"; renderAll(); return; }
  if (t.id === "btnOpenFolders") {
    document.getElementById("folderDrawerBody").innerHTML = renderFolderDrawer(state);
    document.getElementById("folderDrawerOverlay").classList.remove("hidden");
    return;
  }
  if (t.id === "btnCloseFolders") {
    document.getElementById("folderDrawerOverlay").classList.add("hidden");
    return;
  }
  if (t.id === "btnCloseNotion") { closeNotion(); return; }
  if (t.id === "btnNotionDelete") { deleteCurrentNotionEntity(); return; }
  if (t.id === "btnToggleSound") {
    state.meta.soundEnabled = !state.meta.soundEnabled;
    commitState();
    if (state.meta.soundEnabled) playChime("xp", true);
    return;
  }
  if (t.id === "btnOpenSync" || t.dataset.openSync) {
    document.getElementById("folderDrawerOverlay").classList.add("hidden");
    openSyncModal();
    return;
  }
  if (t.id === "btnCloseSync") {
    document.getElementById("syncModalOverlay").classList.add("hidden");
    return;
  }
  if (t.id === "btnStreakInfo") {
    toast(`🔥 Racha activa: ${state.meta.streakDays} días en Mediagua Studio`);
    return;
  }
  if (t.id === "btnXpInfo") {
    const g = computeGamification(state);
    toast(`✨ Nivel ${g.level} (${g.rankTitle}) · ${g.xp} XP totales`);
    return;
  }

  // Timer buttons
  if (t.id === "btnTimerPause") {
    timerState.running = !timerState.running;
    t.textContent = timerState.running ? "Pausar" : "Reanudar";
    return;
  }
  if (t.id === "btnTimerCancel") { stopTimer(); return; }
  if (t.id === "btnTimerSave") {
    const b = findEntity("bloque", timerState.blockId);
    const hrs = Math.max(0.25, Number((timerState.elapsedSec / 3600).toFixed(2)));
    if (b) {
      b.tiempoReal = Number((Number(b.tiempoReal || 0) + hrs).toFixed(2));
      playChime("xp", state.meta.soundEnabled);
      toast(`⏱️ +${hrs} hrs sumadas a ${b.id}`);
      commitState();
    }
    stopTimer();
    return;
  }

  // Sync modal actions
  if (t.id === "btnInstallPwaNow" && ui.deferredInstallPrompt) {
    ui.deferredInstallPrompt.prompt();
    await ui.deferredInstallPrompt.userChoice;
    ui.deferredInstallPrompt = null;
    openSyncModal();
    return;
  }
  if (t.id === "btnSaveSyncCfg") {
    const cfg = {
      url: document.getElementById("syncUrlInput").value.trim(),
      anonKey: document.getElementById("syncKeyInput").value.trim(),
      workspaceId: document.getElementById("syncIdInput").value.trim() || "mediagua-2027",
      enabled: document.getElementById("syncEnabledInput").value === "true"
    };
    saveSyncConfig(cfg);
    await syncManager.start(state);
    toast(cfg.enabled ? "☁️ Configuración guardada y conectando..." : "💾 Modo local activado");
    return;
  }
  if (t.id === "btnSyncPull") {
    const r = await syncManager.pull(null);
    if (r) { state = r; saveLocalState(state); renderAll(); toast("⬇ Datos descargados de la nube"); }
    else toast("No se encontraron datos remotos todavía");
    return;
  }
  if (t.id === "btnSyncPush") {
    const ok = await syncManager.push(state);
    toast(ok ? "⬆ Respaldo subido a la nube" : "❌ Revisa tu URL/Key de Supabase");
    return;
  }
  if (t.id === "btnCopySql") {
    await navigator.clipboard.writeText(SUPABASE_SQL_GUIDE);
    toast("📋 SQL copiado al portapapeles");
    return;
  }
  if (t.id === "btnExportJson") {
    downloadFile(`Mediagua_Studio_2027_${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(state, null, 2), "application/json");
    toast("📦 Respaldo JSON descargado");
    return;
  }
  if (t.id === "btnExportCsv") {
    exportFullCsv();
    return;
  }
  if (t.id === "btnResetExcel") {
    if (confirm("¿Restaurar todos los datos exactos del Excel Mediagua Studio 2027? Se perderán las ediciones locales actuales.")) {
      state = createInitialData();
      commitState();
      document.getElementById("syncModalOverlay").classList.add("hidden");
      toast("↺ Datos originales del Excel 2027 restaurados");
    }
    return;
  }
});

// Inline Inputs & Selects (smooth without cursor loss!)
document.addEventListener("input", (e) => {
  const el = e.target;
  if (el.id === "worldSearchInput") {
    ui.worldFilter = el.value;
    // Re-render without losing search input focus
    const pos = el.selectionStart;
    renderAll();
    const fresh = document.getElementById("worldSearchInput");
    if (fresh) { fresh.focus(); fresh.setSelectionRange(pos, pos); }
    return;
  }

  // Notion Modal property edits
  if (ui.activeNotion && el.dataset.prop) {
    const item = findEntity(ui.activeNotion.kind, ui.activeNotion.id);
    if (item) {
      const val = el.type === "number" ? Number(el.value || 0) : el.value;
      item[el.dataset.prop] = val;
      if (ui.activeNotion.kind === "customPage") item.updatedAt = new Date().toISOString().slice(0, 10);
      commitState({ rerender: false });
    }
    return;
  }

  // Notion Modal progress slider
  if (ui.activeNotion && el.dataset.propRange) {
    const item = findEntity(ui.activeNotion.kind, ui.activeNotion.id);
    if (item) {
      const pct = Number(el.value || 0);
      item[el.dataset.propRange] = Number((pct / 100).toFixed(2));
      const lbl = document.getElementById("propPctLabel");
      if (lbl) lbl.textContent = `${pct}%`;
      commitState({ rerender: false });
    }
    return;
  }

  // Notion Block text
  if (ui.activeNotion && el.dataset.blockText) {
    const item = findEntity(ui.activeNotion.kind, ui.activeNotion.id);
    const blk = item?.blocks?.find((b) => b.id === el.dataset.blockText);
    if (blk) {
      blk.text = el.value;
      commitState({ rerender: false });
    }
    return;
  }

  // Card slider for % Avance (update smoothly while dragging; full rerender on change)
  if (el.dataset.slideAvance) {
    const [kind, id] = el.dataset.slideAvance.split(":");
    const item = findEntity(kind, id);
    if (item) {
      item.avance = Number((Number(el.value) / 100).toFixed(2));
      if (item.avance === 1) item.estado = "Completado";
      else if (item.avance > 0 && item.estado === "Pendiente") item.estado = kind === "biblioteca" ? "En Lectura" : "En Proceso";
      const pctSpan = el.nextElementSibling;
      if (pctSpan) pctSpan.textContent = `${el.value}%`;
      commitState({ rerender: false });
    }
    return;
  }

  // Inline Excel table input
  if (el.dataset.edit && el.tagName === "INPUT") {
    const [kind, id, field] = el.dataset.edit.split(":");
    const item = findEntity(kind, id);
    if (item) {
      item[field] = el.type === "number" ? Number(el.value || 0) : el.value;
      commitState({ rerender: false });
    }
  }
});

document.addEventListener("change", (e) => {
  const el = e.target;

  // Import JSON backup
  if (el.id === "inputImportJson" && el.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && parsed.bloquesTrabajo && parsed.produccion) {
          state = parsed;
          commitState();
          document.getElementById("syncModalOverlay").classList.add("hidden");
          toast("✅ Respaldo JSON importado");
        } else {
          toast("❌ Archivo JSON inválido");
        }
      } catch (_) {
        toast("❌ No se pudo leer el archivo JSON");
      }
    };
    reader.readAsText(el.files[0]);
    return;
  }

  // Notion Block todo checkbox
  if (ui.activeNotion && el.dataset.blockCheck) {
    const item = findEntity(ui.activeNotion.kind, ui.activeNotion.id);
    const blk = item?.blocks?.find((b) => b.id === el.dataset.blockCheck);
    if (blk) {
      blk.checked = el.checked;
      if (blk.checked) {
        playChime("xp", state.meta.soundEnabled);
        toast("✅ To-Do marcado (+10 XP)");
      }
      commitState();
    }
    return;
  }

  // Notion Modal select
  if (ui.activeNotion && el.dataset.prop && el.tagName === "SELECT") {
    const item = findEntity(ui.activeNotion.kind, ui.activeNotion.id);
    if (item) {
      item[el.dataset.prop] = el.value;
      if (el.dataset.prop === "estado" && el.value === "Completado" && item.avance !== undefined) {
        item.avance = 1;
      }
      commitState({ rerender: true });
    }
    return;
  }

  // Card slider release -> full recalculation & rerender
  if (el.dataset.slideAvance) {
    renderAll();
    return;
  }

  // Inline Excel table select / blur recalculation
  if (el.dataset.edit) {
    const [kind, id, field] = el.dataset.edit.split(":");
    const item = findEntity(kind, id);
    if (item && el.tagName === "SELECT") {
      item[field] = el.value;
      if (field === "estado" && el.value === "Completado" && item.avance !== undefined) item.avance = 1;
    }
    commitState({ rerender: true });
  }
});

// Close overlays on backdrop tap
document.getElementById("folderDrawerOverlay").addEventListener("click", (e) => {
  if (e.target.id === "folderDrawerOverlay") e.target.classList.add("hidden");
});
document.getElementById("notionModalOverlay").addEventListener("click", (e) => {
  if (e.target.id === "notionModalOverlay") closeNotion();
});
document.getElementById("syncModalOverlay").addEventListener("click", (e) => {
  if (e.target.id === "syncModalOverlay") e.target.classList.add("hidden");
});

// PWA Install Prompt & Service Worker
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  ui.deferredInstallPrompt = e;
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

// Init
renderAll();
syncManager.start(state);
