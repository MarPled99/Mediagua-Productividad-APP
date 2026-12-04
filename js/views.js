import {
  barraVisual,
  computeAreaStats,
  computeDashboardKPIs,
  computeEvolucionAnual,
  computeGamification,
  computeResumenSemanal,
  fmtNum,
  fmtPct
} from "./calc.js";
import { esc } from "./notion.js";

function statusPillClass(estado) {
  if (estado === "Completado") return "pill-done";
  if (estado === "En Proceso" || estado === "En Lectura") return "pill-prog";
  return "pill-pend";
}

function prioPillClass(prio) {
  if (prio === "Alta") return "pill-high";
  if (prio === "Media") return "pill-prog";
  return "pill-pend";
}

export function renderCaminoView(state, ui) {
  const resumen = computeResumenSemanal(state);
  const gami = computeGamification(state);
  const selectedDia = ui.selectedDia || "Jueves";
  const currentDay = resumen.days.find((d) => d.dia === selectedDia) || resumen.days[0];
  const offsets = [-1, 0, 1, 0, -1, 0, 1];
  const dayEmojis = { Lunes: "🎨", Martes: "🎓", Miércoles: "🖋️", Jueves: "🏆", Viernes: "🎬", Sábado: "👨‍🏫", Domingo: "💻" };

  const pathHtml = resumen.days.map((d, idx) => {
    const allDone = d.totalBloques > 0 && d.completadosCount === d.totalBloques;
    const isSel = d.dia === selectedDia;
    const nodeCls = allDone ? "done" : isSel ? "active-day" : "pending";
    const pct = d.totalBloques > 0 ? Math.round((d.completadosCount / d.totalBloques) * 100) : 0;

    return `
      <div class="path-row" data-offset="${offsets[idx % offsets.length]}">
        <div class="day-node-wrap" data-select-day="${esc(d.dia)}">
          <div class="day-node ${nodeCls}">
            <span class="day-node-emoji">${dayEmojis[d.dia] || "📌"}</span>
            <span class="day-node-hrs">${fmtNum(d.tiempoReal)}/${fmtNum(d.tiempoPlan)}h</span>
            <span class="day-node-badge">${d.completadosCount}/${d.totalBloques}</span>
          </div>
          <div class="day-node-label" style="${isSel ? "border-color:var(--red);background:var(--red-soft);" : ""}">
            <div class="day-node-title">${esc(d.dia)} · ${pct}%</div>
            <div class="day-node-role">${esc(d.rolDominante)}</div>
          </div>
        </div>
      </div>
    `;
  }).join("");

  const viewMode = ui.caminoMode || "cards";
  let dayContentHtml = "";

  if (viewMode === "table") {
    dayContentHtml = `
      <div class="table-wrap">
        <table class="excel-table">
          <thead>
            <tr>
              <th>Bloque ID</th><th>Horario</th><th>Día</th><th>Actividad Principal</th>
              <th>Tareas Específicas / Taller</th><th>Tiempo Est</th><th>Tiempo Real</th>
              <th>Estado</th><th>Resultado Esperado</th><th>Regla Triple</th>
            </tr>
          </thead>
          <tbody>
            ${currentDay.blocks.map((b) => `
              <tr>
                <td><button class="btn-mini" data-open-notion="bloque:${esc(b.id)}">${esc(b.id)}</button></td>
                <td><input class="cell-input" value="${esc(b.horario)}" data-edit="bloque:${esc(b.id)}:horario" /></td>
                <td>${esc(b.dia)}</td>
                <td><input class="cell-input" value="${esc(b.actividad)}" data-edit="bloque:${esc(b.id)}:actividad" /></td>
                <td><input class="cell-input" style="min-width:190px;" value="${esc(b.tareas)}" data-edit="bloque:${esc(b.id)}:tareas" /></td>
                <td><input class="cell-input" type="number" step="0.5" value="${b.tiempoEst}" data-edit="bloque:${esc(b.id)}:tiempoEst" /></td>
                <td><input class="cell-input" type="number" step="0.5" value="${b.tiempoReal}" data-edit="bloque:${esc(b.id)}:tiempoReal" /></td>
                <td>
                  <select class="cell-select" data-edit="bloque:${esc(b.id)}:estado">
                    ${["Pendiente", "En Proceso", "Completado"].map((o) => `<option ${b.estado === o ? "selected" : ""}>${o}</option>`).join("")}
                  </select>
                </td>
                <td><input class="cell-input" style="min-width:170px;" value="${esc(b.resultadoEsperado)}" data-edit="bloque:${esc(b.id)}:resultadoEsperado" /></td>
                <td>
                  <select class="cell-select" data-edit="bloque:${esc(b.id)}:registroVisual">
                    ${["Sí", "No"].map((o) => `<option ${b.registroVisual === o ? "selected" : ""}>${o}</option>`).join("")}
                  </select>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  } else {
    dayContentHtml = currentDay.blocks.map((b) => {
      const done = b.estado === "Completado";
      return `
        <div class="quest-card ${done ? "is-done" : ""}">
          <div class="quest-top">
            <div>
              <div class="kicker">${esc(b.id)} · ${esc(b.horario)} · ${fmtNum(b.tiempoReal)}/${fmtNum(b.tiempoEst)} hrs</div>
              <div class="title-md">${esc(b.actividad)}</div>
            </div>
            <span class="pill ${statusPillClass(b.estado)}">${esc(b.estado)}</span>
          </div>
          <p class="subtitle">${esc(b.tareas)}</p>
          <div class="card-flat" style="background:var(--washi);padding:8px 10px;font-size:12px;">
            <strong>🎯 Regla Triple:</strong> ${esc(b.resultadoEsperado)}
          </div>
          <div class="quest-actions">
            <button class="btn-mini ${done ? "" : "btn-green"}" data-toggle-block="${esc(b.id)}">
              ${done ? "↩ Reabrir" : "✅ Completar (+50 XP)"}
            </button>
            <button class="btn-mini ${b.registroVisual === "Sí" ? "btn-ochre" : ""}" data-toggle-visual="${esc(b.id)}">
              📸 Triple: ${esc(b.registroVisual)}
            </button>
            <button class="btn-mini btn-blue" data-start-timer="${esc(b.id)}">⏱️ Enfoque</button>
            <button class="btn-mini" data-open-notion="bloque:${esc(b.id)}">📝 Notion</button>
          </div>
        </div>
      `;
    }).join("");
  }

  return `
    <section class="card duo-hero">
      <div>
        <div class="kicker">CAMINO SEMANAL BAUHAUS · 2027</div>
        <h1 class="title-lg">${gami.completedBlocks}/${gami.totalBlocks} Bloques Completados</h1>
        <p class="subtitle">Semana: <strong>${fmtNum(resumen.total.tiempoReal)} / ${fmtNum(resumen.total.tiempoPlan)} hrs</strong> · ${resumen.total.indicador} · Triples OK: <strong>${resumen.total.triplesOk}</strong></p>
      </div>
      <button class="btn btn-primary" data-jump-pending="1">⚡ Jugar Hoy</button>
    </section>

    <section class="card">
      <div class="section-header">
        <div>
          <div class="kicker">RUTA INTERACTIVA (LUNES A DOMINGO)</div>
          <h2 class="title-md">Toca un día para abrir sus misiones</h2>
        </div>
        <button class="btn-mini" data-open-tab="panel">Ver Resumen 7 días</button>
      </div>
      <div class="duo-path-container">${pathHtml}</div>
    </section>

    <section id="dayMissionSection" class="card" style="display:flex;flex-direction:column;gap:12px;">
      <div class="section-header">
        <div>
          <div class="kicker">MISIÓN DEL DÍA · ${esc(currentDay.dia.toUpperCase())}</div>
          <h2 class="title-lg">${esc(currentDay.rolPrincipal)}</h2>
          <p class="subtitle">${esc(currentDay.enfoqueEstrategico)}</p>
        </div>
        <div class="seg-switch">
          <button class="seg-btn ${viewMode === "cards" ? "active" : ""}" data-camino-mode="cards">Juego</button>
          <button class="seg-btn ${viewMode === "table" ? "active" : ""}" data-camino-mode="table">Tabla</button>
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
        <span class="pill pill-blue">⏱️ Plan ${fmtNum(currentDay.tiempoPlan)}h / Real ${fmtNum(currentDay.tiempoReal)}h</span>
        <span class="pill">${esc(currentDay.indicador)} (${fmtPct(currentDay.cumplimiento)})</span>
        <span class="pill pill-ochre">📸 Triples OK: ${currentDay.triplesOk}</span>
        <button class="btn-mini" data-open-notion="dia:${esc(currentDay.dia)}">📝 Editar Día en Notion</button>
      </div>

      ${dayContentHtml}

      <button class="btn btn-dark" data-add-bloque="${esc(currentDay.dia)}">+ Agregar Bloque en ${esc(currentDay.dia)}</button>
    </section>
  `;
}

export function renderMundosView(state, ui) {
  const worldKey = ui.selectedWorld || null;
  if (!worldKey) {
    const areaStats = computeAreaStats(state);
    const gami = computeGamification(state);

    const worldsHtml = areaStats.map((a) => `
      <article class="world-card" data-open-world="${esc(a.key)}">
        <div class="world-stripe" style="background:${a.color};"></div>
        <div class="section-header">
          <div>
            <div class="kicker">${esc(a.id)} · Prioridad ${esc(a.prioridadGeneral)}</div>
            <h3 class="title-md">${a.icon} ${esc(a.nombreDashboard)}</h3>
          </div>
          <span class="pill">${esc(a.semaforoDash)}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${Math.round(a.avancePromedio * 100)}%;background:${a.color};"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;">
          <span>${a.completados}/${a.proyectosTotales} completados (${fmtPct(a.avancePromedio)})</span>
          <span>${fmtNum(a.horasReal)}/${fmtNum(a.horasPlan)} hrs</span>
        </div>
        <div style="font-family:monospace;font-size:12px;color:var(--ink-soft);">${a.barra}</div>
      </article>
    `).join("");

    const medalsHtml = gami.medals.map((m) => `
      <div class="medal-card ${m.unlocked ? "unlocked" : ""}">
        <div style="font-size:24px;">${m.icon}</div>
        <div style="font-weight:900;font-size:13px;">${esc(m.name)}</div>
        <div style="font-size:11px;color:var(--ink-soft);">${esc(m.desc)}</div>
        <div style="font-size:10px;font-weight:900;margin-top:2px;">${m.unlocked ? "✅ DESBLOQUEADA" : "🔒 BLOQUEADA"}</div>
      </div>
    `).join("");

    return `
      <section class="card">
        <div class="kicker">5 ÁREAS CREATIVAS (MUNDOS MEDIAGUA)</div>
        <h1 class="title-lg">Explora y Edita Cada Área del Excel</h1>
        <p class="subtitle">Cada Mundo corresponde a una hoja completa de tu sistema. Toca cualquiera para editar sus proyectos, tablas y páginas Notion.</p>
      </section>
      <section class="worlds-grid">${worldsHtml}</section>
      <section class="card">
        <div class="kicker">LOGROS &amp; MEDALLAS BAUHAUS</div>
        <h2 class="title-md" style="margin-bottom:10px;">Colección del Artista</h2>
        <div class="medals-grid">${medalsHtml}</div>
      </section>
    `;
  }

  return renderWorldDetail(state, ui, worldKey);
}

function renderWorldDetail(state, ui, key) {
  const meta = state.areasMeta.find((a) => a.key === key);
  const sheetNote = state.sheetNotes[key] || { title: meta.nombreDashboard, subtitle: "" };
  const items = state[key] || [];
  const mode = ui.worldMode || "cards";
  const query = (ui.worldFilter || "").trim().toLowerCase();

  const filtered = query
    ? items.filter((it) => JSON.stringify(it).toLowerCase().includes(query))
    : items;

  const avg = items.length ? items.reduce((s, i) => s + Number(i.avance || 0), 0) / items.length : 0;

  let bodyHtml = "";
  if (mode === "table") {
    bodyHtml = renderWorldExcelTable(key, filtered, state);
  } else {
    bodyHtml = filtered.map((it) => renderWorldCard(key, it, meta.color)).join("");
    if (key === "redes") {
      bodyHtml += renderRedesMetricsSection(state);
    }
  }

  return `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
      <button class="btn-mini" data-open-world="">← 5 Mundos</button>
      <div class="seg-switch">
        <button class="seg-btn ${mode === "cards" ? "active" : ""}" data-world-mode="cards">Tarjetas Juego</button>
        <button class="seg-btn ${mode === "table" ? "active" : ""}" data-world-mode="table">Tabla Excel</button>
      </div>
    </div>

    <section class="card">
      <div class="world-stripe" style="background:${meta.color};margin-bottom:10px;"></div>
      <div class="kicker">${esc(meta.id)} · ${items.length} Registros · Avance ${fmtPct(avg)}</div>
      <h1 class="title-lg">${meta.icon} ${esc(sheetNote.title)}</h1>
      <p class="subtitle">${esc(sheetNote.subtitle)}</p>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
        <input id="worldSearchInput" class="prop-input" style="flex:1;min-width:170px;" type="search" placeholder="Buscar en esta hoja..." value="${esc(ui.worldFilter || "")}" />
        <button class="btn btn-primary" data-add-item="${esc(key)}">+ Nuevo Registro</button>
      </div>
    </section>

    ${bodyHtml}
  `;
}

function renderWorldCard(key, it, color) {
  const title = it.nombre || it.titulo || "";
  const pct = Math.round(Number(it.avance || 0) * 100);
  const sub = it.criterio || it.estilo || it.ficha || (it.formato ? `${it.formato} · ${it.plataforma}` : "");
  const note = it.notas || it.aplicacion || "";
  const isDone = it.estado === "Completado";

  return `
    <article class="quest-card ${isDone ? "is-done" : ""}">
      <div class="quest-top">
        <div>
          <div class="kicker">${esc(it.id)} · ${esc(it.categoria || it.tipo || it.tema || "")}</div>
          <h3 class="title-md">${esc(title)}</h3>
        </div>
        <div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap;">
          ${it.prioridad ? `<span class="pill ${prioPillClass(it.prioridad)}">${esc(it.prioridad)}</span>` : ""}
          <span class="pill ${statusPillClass(it.estado)}">${esc(it.estado)}</span>
        </div>
      </div>

      <p class="subtitle">${esc(sub)}</p>
      ${note ? `<div style="font-size:12px;background:var(--washi);padding:6px 9px;border-radius:8px;border:1px solid #DDD6C7;">📝 ${esc(note)}</div>` : ""}

      <div style="display:flex;align-items:center;gap:10px;">
        <input type="range" min="0" max="100" step="5" value="${pct}" data-slide-avance="${esc(key)}:${esc(it.id)}" style="flex:1;accent-color:${color};" aria-label="Avance ${esc(title)}" />
        <span style="font-weight:900;font-size:13px;min-width:42px;text-align:right;">${pct}%</span>
      </div>
      <div style="font-family:monospace;font-size:11.5px;color:var(--ink-soft);display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
        <span>${barraVisual(it.avance)}</span>
        ${it.horasEst !== undefined ? `<span>⏱️ ${fmtNum(it.horasReales)}/${fmtNum(it.horasEst)} hrs</span>` : ""}
        ${it.fechaLimite ? `<span>📅 Límite: ${esc(it.fechaLimite)}</span>` : ""}
        ${it.fechaPub ? `<span>📅 Pub: ${esc(it.fechaPub)}</span>` : ""}
      </div>

      <div class="quest-actions">
        <button class="btn-mini ${isDone ? "" : "btn-green"}" data-cycle-status="${esc(key)}:${esc(it.id)}">
          ${isDone ? "✓ Completado" : "⚡ Avanzar Estado"}
        </button>
        <button class="btn-mini" data-open-notion="${esc(key)}:${esc(it.id)}">📝 Abrir Página Notion</button>
      </div>
    </article>
  `;
}

function renderWorldExcelTable(key, items, state) {
  const colsByKind = {
    produccion: [
      ["id", "ID"], ["categoria", "Categoría"], ["nombre", "Nombre del Proyecto / Obra"], ["criterio", "Criterio de Éxito / Formato"],
      ["prioridad", "Prioridad"], ["estado", "Estado"], ["_barra", "Barra Visual"], ["avance", "% Avance"],
      ["fechaInicio", "Fecha Inicio"], ["fechaLimite", "Fecha Límite"], ["horasEst", "Horas Est."], ["horasReales", "Horas Reales"],
      ["registroVisual", "Registro Visual"], ["redes", "Redes"], ["notas", "Notas de Taller"]
    ],
    educacion: [
      ["id", "ID"], ["categoria", "Categoría"], ["titulo", "Título de Lámina / Proyecto"], ["criterio", "6 Puntos Estandarizados"],
      ["prioridad", "Prioridad"], ["estado", "Estado"], ["_barra", "Barra Visual"], ["avance", "% Avance"],
      ["fechaInicio", "Fecha Inicio"], ["fechaLimite", "Fecha Límite"], ["horasEst", "Horas Est."], ["horasReales", "Horas Reales"],
      ["listo", "Listo"], ["publicado", "Publicado"], ["notas", "Notas Pedagógicas"]
    ],
    tattoo: [
      ["id", "ID"], ["categoria", "Categoría"], ["nombre", "Nombre del Proyecto / Cliente"], ["estilo", "Estilo / Criterio de Éxito"],
      ["prioridad", "Prioridad"], ["estado", "Estado"], ["_barra", "Barra Visual"], ["avance", "% Avance"],
      ["fechaCita", "Fecha Cita"], ["fechaLimite", "Fecha Límite"], ["horasEst", "Horas Est."], ["horasReales", "Horas Reales"],
      ["stencils", "Stencils"], ["pielSintetica", "Piel Sintética"], ["notas", "Notas de Estudio"]
    ],
    redes: [
      ["id", "ID"], ["formato", "Formato"], ["titulo", "Título / Concepto del Video"], ["tema", "Tema Dominante"],
      ["estado", "Estado"], ["_barra", "Barra Visual"], ["avance", "% Avance"], ["fechaPub", "Fecha Pub."],
      ["plataforma", "Plataforma"], ["grabado", "Grabado"], ["editado", "Editado"], ["programado", "Programado"], ["notas", "Notas de Contenido"]
    ],
    biblioteca: [
      ["id", "ID"], ["tipo", "Tipo"], ["titulo", "Título del Libro / Curso / Fuente"], ["autor", "Autor / Creador"],
      ["area", "Área de Aplicación"], ["estado", "Estado Lectura"], ["avance", "% Avance"], ["_barra", "Barra Visual"],
      ["ficha", "Ficha Resumen / Apuntes Clave"], ["aplicacion", "Aplicación Práctica Mediagua"]
    ]
  };

  const cols = colsByKind[key] || [];
  const head = cols.map(([, label]) => `<th>${esc(label)}</th>`).join("");
  const rows = items.map((it) => {
    const tds = cols.map(([field]) => {
      if (field === "_barra") return `<td style="font-family:monospace;white-space:nowrap;">${barraVisual(it.avance)}</td>`;
      if (field === "id") return `<td><button class="btn-mini" data-open-notion="${esc(key)}:${esc(it.id)}">${esc(it.id)}</button></td>`;
      if (field === "estado") {
        const opts = key === "biblioteca" ? ["Por Leer", "En Lectura", "Completado"] : ["Pendiente", "En Proceso", "Completado"];
        return `<td><select class="cell-select" data-edit="${esc(key)}:${esc(it.id)}:estado">${opts.map((o) => `<option ${it.estado === o ? "selected" : ""}>${o}</option>`).join("")}</select></td>`;
      }
      if (field === "prioridad") {
        return `<td><select class="cell-select" data-edit="${esc(key)}:${esc(it.id)}:prioridad">${["Alta", "Media", "Baja"].map((o) => `<option ${it.prioridad === o ? "selected" : ""}>${o}</option>`).join("")}</select></td>`;
      }
      if (["registroVisual", "redes", "listo", "publicado", "stencils", "pielSintetica", "grabado", "editado", "programado"].includes(field)) {
        return `<td><select class="cell-select" data-edit="${esc(key)}:${esc(it.id)}:${field}">${["Sí", "No"].map((o) => `<option ${it[field] === o ? "selected" : ""}>${o}</option>`).join("")}</select></td>`;
      }
      const isNum = ["avance", "horasEst", "horasReales"].includes(field);
      const isDate = ["fechaInicio", "fechaLimite", "fechaCita", "fechaPub"].includes(field);
      const type = isNum ? "number" : isDate ? "date" : "text";
      const step = field === "avance" ? "0.05" : isNum ? "0.5" : "";
      const wide = ["nombre", "titulo", "criterio", "estilo", "notas", "ficha", "aplicacion"].includes(field) ? "min-width:170px;" : "";
      return `<td><input class="cell-input" style="${wide}" type="${type}" ${step ? `step="${step}"` : ""} value="${esc(it[field] ?? "")}" data-edit="${esc(key)}:${esc(it.id)}:${field}" /></td>`;
    }).join("");
    return `<tr>${tds}</tr>`;
  }).join("");

  return `
    <div class="table-wrap">
      <table class="excel-table">
        <thead><tr>${head}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    ${key === "redes" ? renderRedesMetricsSection(state) : ""}
  `;
}

function renderRedesMetricsSection(state) {
  const rows = state.redesMetricas.map((r) => `
    <tr>
      <td><input class="cell-input" value="${esc(r.mes)}" data-edit="redesMetricas:${esc(r.id)}:mes" /></td>
      <td><input class="cell-input" type="number" value="${r.seguidoresIG}" data-edit="redesMetricas:${esc(r.id)}:seguidoresIG" /></td>
      <td><input class="cell-input" type="number" value="${r.seguidoresTK}" data-edit="redesMetricas:${esc(r.id)}:seguidoresTK" /></td>
      <td><input class="cell-input" type="number" value="${r.alcanceTotal}" data-edit="redesMetricas:${esc(r.id)}:alcanceTotal" /></td>
      <td><input class="cell-input" type="number" value="${r.publicaciones}" data-edit="redesMetricas:${esc(r.id)}:publicaciones" /></td>
      <td><input class="cell-input" type="number" value="${r.prospectosAlumnos}" data-edit="redesMetricas:${esc(r.id)}:prospectosAlumnos" /></td>
      <td><input class="cell-input" type="number" value="${r.prospectosTattoo}" data-edit="redesMetricas:${esc(r.id)}:prospectosTattoo" /></td>
      <td><input class="cell-input" type="number" value="${r.conversionCitas}" data-edit="redesMetricas:${esc(r.id)}:conversionCitas" /></td>
      <td><input class="cell-input" style="min-width:150px;" value="${esc(r.evaluacion)}" data-edit="redesMetricas:${esc(r.id)}:evaluacion" /></td>
    </tr>
  `).join("");

  return `
    <section class="card" style="display:flex;flex-direction:column;gap:10px;">
      <div class="section-header">
        <div>
          <div class="kicker">HOJA REDES SOCIALES · TABLA 2</div>
          <h2 class="title-md">MÉTRICAS MENSUALES DE CRECIMIENTO EN REDES (2027)</h2>
        </div>
        <button class="btn-mini btn-ochre" data-add-redmetric="1">+ Mes</button>
      </div>
      <div class="table-wrap">
        <table class="excel-table">
          <thead>
            <tr>
              <th>Mes</th><th>Seguidores IG</th><th>Seguidores TK</th><th>Alcance Total</th>
              <th>Publicaciones</th><th>Prospectos Alumnos</th><th>Prospectos Tattoo</th>
              <th>Conversión Citas</th><th>Evaluación Alcance</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>
  `;
}

export function renderPanelView(state, ui) {
  const kpis = computeDashboardKPIs(state);
  const areas = computeAreaStats(state);
  const resumen = computeResumenSemanal(state);
  const anual = computeEvolucionAnual(state);
  const subTab = ui.panelSubTab || "dashboard";

  const maxH = Math.max(150, ...anual.rows.map((r) => r.totalHoras));
  const chartSvg = `
    <svg viewBox="0 0 600 175" style="width:100%;height:auto;display:block;background:var(--washi);border:1.5px solid var(--ink);border-radius:10px;padding:8px;">
      ${anual.rows.map((r, i) => {
        const x = 14 + i * 48;
        const h = Math.round((r.totalHoras / maxH) * 115);
        const y = 135 - h;
        const fill = r.cumplimiento >= 1 ? "#2E7D5B" : r.cumplimiento >= 0.9 ? "#1E4D8C" : "#E5A922";
        return `
          <g>
            <rect x="${x}" y="${y}" width="30" height="${h}" rx="4" fill="${fill}" stroke="#141413" stroke-width="1.5" />
            <text x="${x + 15}" y="${y - 5}" text-anchor="middle" font-size="10" font-weight="800" fill="#141413">${r.totalHoras}</text>
            <text x="${x + 15}" y="154" text-anchor="middle" font-size="9.5" font-weight="700" fill="#4F4D47">${r.mes.slice(0, 3)}</text>
          </g>
        `;
      }).join("")}
    </svg>
  `;

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
      <div>
        <div class="kicker">DIRECCIÓN CREATIVA &amp; ANALÍTICA</div>
        <h1 class="title-lg">${subTab === "dashboard" ? "Dashboard 2027" : subTab === "calendario" ? "Resumen Comparativo 7 Días" : "Estadísticas 2027"}</h1>
      </div>
      <div class="seg-switch">
        <button class="seg-btn ${subTab === "dashboard" ? "active" : ""}" data-panel-tab="dashboard">Dashboard</button>
        <button class="seg-btn ${subTab === "calendario" ? "active" : ""}" data-panel-tab="calendario">Semanal</button>
        <button class="seg-btn ${subTab === "estadisticas" ? "active" : ""}" data-panel-tab="estadisticas">Estadísticas</button>
      </div>
    </div>

    <section class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">PROYECTOS ACTIVOS</div>
        <div class="kpi-val">${kpis.proyectosActivos}</div>
        <div class="kpi-sub">+${state.biblioteca.length} en Biblioteca</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">% AVANCE GLOBAL</div>
        <div class="kpi-val">${fmtPct(kpis.avanceGlobal)}</div>
        <div class="kpi-sub">Recalculado en vivo</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">HORAS REGISTRADAS</div>
        <div class="kpi-val">${fmtNum(kpis.horasRegistradas)}h</div>
        <div class="kpi-sub">${fmtNum(kpis.totalHorasBloques)}h en agenda</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">REGLA TRIPLE</div>
        <div class="kpi-val">${fmtPct(kpis.reglaTriplePct)}</div>
        <div class="kpi-sub">${kpis.reglaTripleCount}/${kpis.reglaTripleTotal} bloques con Sí</div>
      </div>
    </section>

    ${subTab === "dashboard" ? `
      <section class="card" style="display:flex;flex-direction:column;gap:10px;">
        <div class="kicker">DASHBOARD · SECCIÓN 1</div>
        <h2 class="title-md">1. MATRIZ DE RENDIMIENTO POR ÁREA CREATIVA (2027)</h2>
        <div class="table-wrap">
          <table class="excel-table">
            <thead>
              <tr>
                <th>ID</th><th>Área Creativa</th><th>Proyectos Totales</th><th>Completados</th>
                <th>Horas Plan</th><th>Horas Real</th><th>% Avance Prom.</th><th>Barra Visual</th>
                <th>Semáforo Estado</th><th>Prioridad General</th>
              </tr>
            </thead>
            <tbody>
              ${areas.map((a) => `
                <tr>
                  <td><strong>${esc(a.id)}</strong></td>
                  <td><button class="btn-mini" data-go-world="${esc(a.key)}">${esc(a.nombreDashboard)}</button></td>
                  <td>${a.proyectosTotales}</td>
                  <td>${a.completados}</td>
                  <td>${fmtNum(a.horasPlan)}</td>
                  <td>${fmtNum(a.horasReal)}</td>
                  <td><strong>${fmtPct(a.avancePromedio)}</strong></td>
                  <td style="font-family:monospace;white-space:nowrap;">${a.barra}</td>
                  <td>${esc(a.semaforoDash)}</td>
                  <td>
                    <select class="cell-select" data-edit="areasMeta:${esc(a.id)}:prioridadGeneral">
                      ${["Alta", "Media", "Baja"].map((o) => `<option ${a.prioridadGeneral === o ? "selected" : ""}>${o}</option>`).join("")}
                    </select>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:10px;">
        <div class="kicker">DASHBOARD · SECCIÓN 2 (BAUHAUS METHOD)</div>
        <h2 class="title-md">2. ARQUITECTURA DE TRABAJO SEMANAL — ROLES Y ENFOQUES DIARIOS</h2>
        <div class="table-wrap">
          <table class="excel-table">
            <thead>
              <tr>
                <th>Día</th><th>Rol Principal</th><th>Horas</th><th>Enfoque Estratégico</th>
                <th>Entregables Requeridos (Regla Triple)</th><th>Estado Rutina</th>
              </tr>
            </thead>
            <tbody>
              ${state.arquitecturaSemanal.map((d) => `
                <tr>
                  <td><button class="btn-mini" data-open-notion="dia:${esc(d.dia)}">${esc(d.dia)}</button></td>
                  <td><input class="cell-input" style="min-width:170px;" value="${esc(d.rolPrincipal)}" data-edit="dia:${esc(d.dia)}:rolPrincipal" /></td>
                  <td><input class="cell-input" type="number" step="0.5" value="${d.horas}" data-edit="dia:${esc(d.dia)}:horas" /></td>
                  <td><input class="cell-input" style="min-width:210px;" value="${esc(d.enfoqueEstrategico)}" data-edit="dia:${esc(d.dia)}:enfoqueEstrategico" /></td>
                  <td><input class="cell-input" style="min-width:210px;" value="${esc(d.entregablesRequeridos)}" data-edit="dia:${esc(d.dia)}:entregablesRequeridos" /></td>
                  <td>
                    <select class="cell-select" data-edit="dia:${esc(d.dia)}:estadoRutina">
                      ${["Activa", "Pausada"].map((o) => `<option ${d.estadoRutina === o ? "selected" : ""}>${o}</option>`).join("")}
                    </select>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>
    ` : subTab === "calendario" ? `
      <section class="card" style="display:flex;flex-direction:column;gap:10px;">
        <div class="kicker">CALENDARIO SEMANAL · SECCIÓN 1</div>
        <h2 class="title-md">1. RESUMEN COMPARATIVO SEMANAL — TIEMPO PLANIFICADO VS. REALIZADO</h2>
        <div class="table-wrap">
          <table class="excel-table">
            <thead>
              <tr>
                <th>Día</th><th>Rol / Enfoque Dominante</th><th>Tiempo Plan</th><th>Tiempo Real</th>
                <th>Diferencia</th><th>% Cumplim.</th><th>Indicador</th><th>Triples OK</th>
                <th>Estado Día</th><th>Notas de Sesión</th>
              </tr>
            </thead>
            <tbody>
              ${resumen.days.map((d) => `
                <tr>
                  <td><button class="btn-mini" data-jump-day="${esc(d.dia)}">${esc(d.dia)}</button></td>
                  <td><input class="cell-input" style="min-width:190px;" value="${esc(d.rolDominante)}" data-edit="dia:${esc(d.dia)}:rolDominante" /></td>
                  <td>${fmtNum(d.tiempoPlan)}</td>
                  <td>${fmtNum(d.tiempoReal)}</td>
                  <td>${d.diferencia > 0 ? "+" : ""}${fmtNum(d.diferencia)}</td>
                  <td>${fmtPct(d.cumplimiento)}</td>
                  <td>${esc(d.indicador)}</td>
                  <td>${d.triplesOk}</td>
                  <td>
                    <select class="cell-select" data-edit="dia:${esc(d.dia)}:estadoDia">
                      ${["Pendiente", "En Proceso", "Completado"].map((o) => `<option ${d.estadoDia === o ? "selected" : ""}>${o}</option>`).join("")}
                    </select>
                  </td>
                  <td><input class="cell-input" style="min-width:180px;" value="${esc(d.notasSesion)}" data-edit="dia:${esc(d.dia)}:notasSesion" /></td>
                </tr>
              `).join("")}
              <tr class="total-row">
                <td>TOTAL SEMANAL</td>
                <td>Consolidado de 7 días</td>
                <td>${fmtNum(resumen.total.tiempoPlan)}</td>
                <td>${fmtNum(resumen.total.tiempoReal)}</td>
                <td>${fmtNum(resumen.total.diferencia)}</td>
                <td>${fmtPct(resumen.total.cumplimiento)}</td>
                <td>${esc(resumen.total.indicador)}</td>
                <td>${resumen.total.triplesOk}</td>
                <td>${esc(resumen.total.estadoDia)}</td>
                <td>Evaluación de cierre semanal.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    ` : `
      <section class="card" style="display:flex;flex-direction:column;gap:10px;">
        <div class="kicker">ESTADÍSTICAS · SECCIÓN 1</div>
        <h2 class="title-md">1. CONSOLIDADO ANUAL POR ÁREA CREATIVA (2027)</h2>
        <div class="table-wrap">
          <table class="excel-table">
            <thead>
              <tr>
                <th>ID</th><th>Área Creativa</th><th>Proyectos Totales</th><th>Completados</th>
                <th>% Avance Prom.</th><th>Horas Plan</th><th>Horas Real</th><th>Eficiencia (Real/Plan)</th><th>Semáforo Estado</th>
              </tr>
            </thead>
            <tbody>
              ${areas.map((a) => `
                <tr>
                  <td><strong>${esc(a.id)}</strong></td>
                  <td>${esc(a.nombreStats)}</td>
                  <td>${a.proyectosTotales}</td>
                  <td>${a.completados}</td>
                  <td>${fmtPct(a.avancePromedio)}</td>
                  <td>${fmtNum(a.horasPlan)}</td>
                  <td>${fmtNum(a.horasReal)}</td>
                  <td>${fmtPct(a.eficiencia)}</td>
                  <td>${esc(a.semaforoStats)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:10px;">
        <div class="kicker">ESTADÍSTICAS · SECCIÓN 2 (GRÁFICO Y TABLA EDITABLE)</div>
        <h2 class="title-md">2. EVOLUCIÓN MENSUAL DE HORAS E INVERSIÓN TEMPORAL (2027)</h2>
        ${chartSvg}
        <div class="table-wrap">
          <table class="excel-table">
            <thead>
              <tr>
                <th>Mes</th><th>Pintura</th><th>Educación</th><th>Tattoo</th><th>Redes</th>
                <th>Aprendizaje</th><th>Total Hrs</th><th>Contenidos Pub.</th><th>% Cumplim.</th><th>Evaluación Mes</th>
              </tr>
            </thead>
            <tbody>
              ${anual.rows.map((r) => `
                <tr>
                  <td><strong>${esc(r.mes)}</strong></td>
                  <td><input class="cell-input" type="number" value="${r.pintura}" data-edit="evolucion:${esc(r.mes)}:pintura" /></td>
                  <td><input class="cell-input" type="number" value="${r.educacion}" data-edit="evolucion:${esc(r.mes)}:educacion" /></td>
                  <td><input class="cell-input" type="number" value="${r.tattoo}" data-edit="evolucion:${esc(r.mes)}:tattoo" /></td>
                  <td><input class="cell-input" type="number" value="${r.redes}" data-edit="evolucion:${esc(r.mes)}:redes" /></td>
                  <td><input class="cell-input" type="number" value="${r.aprendizaje}" data-edit="evolucion:${esc(r.mes)}:aprendizaje" /></td>
                  <td><strong>${r.totalHoras}</strong></td>
                  <td><input class="cell-input" type="number" value="${r.contenidosPub}" data-edit="evolucion:${esc(r.mes)}:contenidosPub" /></td>
                  <td>${fmtPct(r.cumplimiento)}</td>
                  <td>${esc(r.evaluacion)}</td>
                </tr>
              `).join("")}
              <tr class="total-row">
                <td>TOTAL ANUAL 2027</td>
                <td>${anual.totals.pintura}</td>
                <td>${anual.totals.educacion}</td>
                <td>${anual.totals.tattoo}</td>
                <td>${anual.totals.redes}</td>
                <td>${anual.totals.aprendizaje}</td>
                <td>${anual.totals.totalHoras}</td>
                <td>${anual.totals.contenidosPub}</td>
                <td>${fmtPct(anual.totals.cumplimiento)}</td>
                <td>${esc(anual.totals.evaluacion)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    `}
  `;
}

export function renderNotionView(state, ui) {
  const pages = state.notionPages || [];
  const foldersMap = {};
  for (const p of pages) {
    const f = p.folder || "General";
    if (!foldersMap[f]) foldersMap[f] = [];
    foldersMap[f].push(p);
  }

  const folderCards = Object.entries(foldersMap).map(([folderName, list]) => `
    <div class="card-flat" style="display:flex;flex-direction:column;gap:8px;">
      <div class="kicker">📁 CARPETA · ${esc(folderName)}</div>
      ${list.map((p) => `
        <button class="folder-link active" data-open-notion="customPage:${esc(p.id)}">
          <span>${esc(p.icon || "📄")} ${esc(p.title)}</span>
          <span class="pill">${(p.blocks || []).length} bloques</span>
        </button>
      `).join("")}
    </div>
  `).join("");

  const sheetsList = [
    { icon: "📊", label: "1. Dashboard (Dirección Creativa 2027)", action: `data-go-panel="dashboard"` },
    { icon: "🗓️", label: "2. Calendario Semanal (21 Bloques + Comparativo)", action: `data-open-tab="camino"` },
    { icon: "🎨", label: "3. Producción Artística (" + state.produccion.length + " proyectos)", action: `data-go-world="produccion"` },
    { icon: "🎓", label: "4. Material Didáctico (" + state.educacion.length + " láminas/cursos)", action: `data-go-world="educacion"` },
    { icon: "🖋️", label: "5. Tattoo (" + state.tattoo.length + " flashes/clientes)", action: `data-go-world="tattoo"` },
    { icon: "🎬", label: "6. Redes Sociales (" + state.redes.length + " piezas + Métricas)", action: `data-go-world="redes"` },
    { icon: "📚", label: "7. Biblioteca & Aprendizaje (" + state.biblioteca.length + " lecturas)", action: `data-go-world="biblioteca"` },
    { icon: "📈", label: "8. Estadísticas 2027 (Consolidado + 12 Meses)", action: `data-go-panel="estadisticas"` }
  ];

  return `
    <section class="card" style="display:flex;flex-direction:column;gap:10px;">
      <div class="section-header">
        <div>
          <div class="kicker">WORKSPACE ESTILO NOTION</div>
          <h1 class="title-lg">Carpetas, Hojas Excel &amp; Páginas</h1>
          <p class="subtitle">Todas las 8 hojas del Excel + tus carpetas y páginas personalizadas con bloques editables.</p>
        </div>
        <button class="btn btn-primary" data-new-page="1">+ Nueva Página</button>
      </div>
    </section>

    <section class="card" style="display:flex;flex-direction:column;gap:8px;">
      <div class="kicker">LAS 8 HOJAS ORIGINALES DEL EXCEL 2027</div>
      ${sheetsList.map((s) => `
        <button class="folder-link" ${s.action}>
          <span>${s.icon} ${esc(s.label)}</span>
          <span>→</span>
        </button>
      `).join("")}
    </section>

    <section class="card" style="display:flex;flex-direction:column;gap:10px;">
      <div class="section-header">
        <div>
          <div class="kicker">CARPETAS &amp; PÁGINAS NOTION</div>
          <h2 class="title-md">Notas Libres, Bitácora y Subpáginas</h2>
        </div>
        <button class="btn-mini btn-ochre" data-new-page="1">+ Página</button>
      </div>
      ${folderCards}
    </section>
  `;
}

export function renderFolderDrawer(state) {
  const pages = state.notionPages || [];
  return `
    <div class="kicker" style="padding:4px 6px;">NAVEGACIÓN RÁPIDA</div>
    <button class="folder-link" data-open-tab="camino"><span>🗺️ Camino Semanal (Duolingo)</span><span>${state.bloquesTrabajo.length}</span></button>
    <button class="folder-link" data-go-panel="dashboard"><span>📊 Dashboard 2027</span><span>→</span></button>
    <button class="folder-link" data-go-panel="calendario"><span>🗓️ Resumen Comparativo</span><span>7d</span></button>
    <button class="folder-link" data-go-panel="estadisticas"><span>📈 Estadísticas Anuales</span><span>12m</span></button>
    <hr style="border:none;border-top:1.5px solid #DDD6C7;width:100%;" />
    <div class="kicker" style="padding:4px 6px;">5 ÁREAS CREATIVAS</div>
    ${state.areasMeta.map((a) => `
      <button class="folder-link" data-go-world="${esc(a.key)}">
        <span>${a.icon} ${esc(a.nombreDashboard)}</span>
        <span>${(state[a.key] || []).length}</span>
      </button>
    `).join("")}
    <hr style="border:none;border-top:1.5px solid #DDD6C7;width:100%;" />
    <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 6px;">
      <span class="kicker">PÁGINAS NOTION</span>
      <button class="btn-mini" data-new-page="1">+ Nueva</button>
    </div>
    ${pages.map((p) => `
      <button class="folder-link" data-open-notion="customPage:${esc(p.id)}">
        <span>${esc(p.icon || "📄")} ${esc(p.title)}</span>
        <span style="font-size:11px;color:var(--ink-muted);">${esc(p.folder)}</span>
      </button>
    `).join("")}
    <hr style="border:none;border-top:1.5px solid #DDD6C7;width:100%;" />
    <button class="folder-link" data-open-sync="1"><span>☁️ Nube, Teléfono &amp; Respaldo</span><span>⚙</span></button>
  `;
}
