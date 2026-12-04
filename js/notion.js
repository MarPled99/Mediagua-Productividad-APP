// Notion-style Page & Block Editor for Mediagua Studio 2027
// Every Excel item, work block, day, sheet, or custom page opens as a rich editable Notion page.

export function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function uid() {
  return "blk-" + Math.random().toString(36).slice(2, 9);
}

const PROPERTY_SCHEMAS = {
  bloque: [
    { key: "id", label: "Bloque ID", type: "text" },
    { key: "dia", label: "Día", type: "select", options: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] },
    { key: "horario", label: "Horario", type: "text" },
    { key: "estado", label: "Estado", type: "select", options: ["Pendiente", "En Proceso", "Completado"] },
    { key: "tiempoEst", label: "Tiempo Est (hrs)", type: "number", step: "0.5" },
    { key: "tiempoReal", label: "Tiempo Real (hrs)", type: "number", step: "0.5" },
    { key: "registroVisual", label: "Registro Visual (Regla Triple)", type: "select", options: ["Sí", "No"] },
    { key: "tareas", label: "Tareas Específicas / Taller", type: "textarea", full: true },
    { key: "resultadoEsperado", label: "Resultado Esperado (Regla Triple)", type: "textarea", full: true }
  ],
  dia: [
    { key: "rolPrincipal", label: "Rol Principal (Dashboard)", type: "text", full: true },
    { key: "rolDominante", label: "Rol / Enfoque Dominante (Calendario)", type: "text", full: true },
    { key: "horas", label: "Horas Objetivo (hrs)", type: "number", step: "0.5" },
    { key: "estadoRutina", label: "Estado Rutina", type: "select", options: ["Activa", "Pausada"] },
    { key: "estadoDia", label: "Estado Día", type: "select", options: ["Pendiente", "En Proceso", "Completado"] },
    { key: "enfoqueEstrategico", label: "Enfoque Estratégico", type: "textarea", full: true },
    { key: "entregablesRequeridos", label: "Entregables Requeridos (Regla Triple)", type: "textarea", full: true },
    { key: "notasSesion", label: "Notas de Sesión", type: "textarea", full: true }
  ],
  produccion: [
    { key: "id", label: "ID", type: "text" },
    { key: "categoria", label: "Categoría", type: "text" },
    { key: "criterio", label: "Criterio de Éxito / Formato", type: "text", full: true },
    { key: "prioridad", label: "Prioridad", type: "select", options: ["Alta", "Media", "Baja"] },
    { key: "estado", label: "Estado", type: "select", options: ["Pendiente", "En Proceso", "Completado"] },
    { key: "avance", label: "% Avance (0.00 - 1.00)", type: "progress" },
    { key: "fechaInicio", label: "Fecha Inicio", type: "date" },
    { key: "fechaLimite", label: "Fecha Límite", type: "date" },
    { key: "horasEst", label: "Horas Est.", type: "number", step: "0.5" },
    { key: "horasReales", label: "Horas Reales", type: "number", step: "0.5" },
    { key: "registroVisual", label: "Registro Visual", type: "select", options: ["Sí", "No"] },
    { key: "redes", label: "Redes", type: "select", options: ["Sí", "No"] },
    { key: "notas", label: "Notas de Taller", type: "textarea", full: true }
  ],
  educacion: [
    { key: "id", label: "ID", type: "text" },
    { key: "categoria", label: "Categoría", type: "text" },
    { key: "criterio", label: "6 Puntos Estandarizados (Criterio Éxito)", type: "text", full: true },
    { key: "prioridad", label: "Prioridad", type: "select", options: ["Alta", "Media", "Baja"] },
    { key: "estado", label: "Estado", type: "select", options: ["Pendiente", "En Proceso", "Completado"] },
    { key: "avance", label: "% Avance (0.00 - 1.00)", type: "progress" },
    { key: "fechaInicio", label: "Fecha Inicio", type: "date" },
    { key: "fechaLimite", label: "Fecha Límite", type: "date" },
    { key: "horasEst", label: "Horas Est.", type: "number", step: "0.5" },
    { key: "horasReales", label: "Horas Reales", type: "number", step: "0.5" },
    { key: "listo", label: "Listo", type: "select", options: ["Sí", "No"] },
    { key: "publicado", label: "Publicado", type: "select", options: ["Sí", "No"] },
    { key: "notas", label: "Notas Pedagógicas", type: "textarea", full: true }
  ],
  tattoo: [
    { key: "id", label: "ID", type: "text" },
    { key: "categoria", label: "Categoría", type: "text" },
    { key: "estilo", label: "Estilo / Criterio de Éxito", type: "text", full: true },
    { key: "prioridad", label: "Prioridad", type: "select", options: ["Alta", "Media", "Baja"] },
    { key: "estado", label: "Estado", type: "select", options: ["Pendiente", "En Proceso", "Completado"] },
    { key: "avance", label: "% Avance (0.00 - 1.00)", type: "progress" },
    { key: "fechaCita", label: "Fecha Cita", type: "date" },
    { key: "fechaLimite", label: "Fecha Límite", type: "date" },
    { key: "horasEst", label: "Horas Est.", type: "number", step: "0.5" },
    { key: "horasReales", label: "Horas Reales", type: "number", step: "0.5" },
    { key: "stencils", label: "Stencils", type: "select", options: ["Sí", "No"] },
    { key: "pielSintetica", label: "Piel Sintética", type: "select", options: ["Sí", "No"] },
    { key: "notas", label: "Notas de Estudio", type: "textarea", full: true }
  ],
  redes: [
    { key: "id", label: "ID", type: "text" },
    { key: "formato", label: "Formato", type: "text" },
    { key: "tema", label: "Tema Dominante", type: "text" },
    { key: "plataforma", label: "Plataforma", type: "text" },
    { key: "estado", label: "Estado", type: "select", options: ["Pendiente", "En Proceso", "Completado"] },
    { key: "avance", label: "% Avance (0.00 - 1.00)", type: "progress" },
    { key: "fechaPub", label: "Fecha Pub.", type: "date" },
    { key: "grabado", label: "Grabado", type: "select", options: ["Sí", "No"] },
    { key: "editado", label: "Editado", type: "select", options: ["Sí", "No"] },
    { key: "programado", label: "Programado", type: "select", options: ["Sí", "No"] },
    { key: "notas", label: "Notas de Contenido", type: "textarea", full: true }
  ],
  biblioteca: [
    { key: "id", label: "ID", type: "text" },
    { key: "tipo", label: "Tipo", type: "text" },
    { key: "autor", label: "Autor / Creador", type: "text" },
    { key: "area", label: "Área de Aplicación", type: "text" },
    { key: "estado", label: "Estado Lectura", type: "select", options: ["Por Leer", "En Lectura", "Completado"] },
    { key: "avance", label: "% Avance (0.00 - 1.00)", type: "progress" },
    { key: "ficha", label: "Ficha Resumen / Apuntes Clave", type: "textarea", full: true },
    { key: "aplicacion", label: "Aplicación Práctica Mediagua", type: "textarea", full: true }
  ],
  customPage: [
    { key: "folder", label: "Carpeta", type: "text" },
    { key: "updatedAt", label: "Actualizado", type: "date" }
  ]
};

export function getTitleField(kind) {
  if (kind === "bloque") return "actividad";
  if (kind === "dia") return "dia";
  if (kind === "educacion" || kind === "redes" || kind === "biblioteca") return "titulo";
  if (kind === "customPage") return "title";
  return "nombre";
}

export function renderNotionSheet(ctx, target) {
  const { kind, item, breadcrumb } = target;
  const titleKey = getTitleField(kind);
  const schema = PROPERTY_SCHEMAS[kind] || [];
  const blocks = Array.isArray(item.blocks) ? item.blocks : [];
  const iconVal = item.icon || (kind === "bloque" ? "⏱️" : kind === "dia" ? "📅" : "📄");

  const propsHtml = schema.map((field) => {
    const val = item[field.key] ?? "";
    const fullCls = field.full ? "full" : "";
    if (field.type === "select") {
      const opts = field.options.map((o) => `<option value="${esc(o)}" ${val === o ? "selected" : ""}>${esc(o)}</option>`).join("");
      return `<div class="prop-row ${fullCls}">
        <label class="prop-label">${esc(field.label)}</label>
        <select class="prop-select" data-prop="${esc(field.key)}">${opts}</select>
      </div>`;
    }
    if (field.type === "progress") {
      const pct = Math.round(Number(val || 0) * 100);
      return `<div class="prop-row full">
        <label class="prop-label">${esc(field.label)}: <strong id="propPctLabel">${pct}%</strong></label>
        <input class="prop-input" type="range" min="0" max="100" step="5" value="${pct}" data-prop-range="${esc(field.key)}" />
      </div>`;
    }
    if (field.type === "textarea") {
      return `<div class="prop-row ${fullCls}">
        <label class="prop-label">${esc(field.label)}</label>
        <textarea class="prop-textarea" rows="2" data-prop="${esc(field.key)}">${esc(val)}</textarea>
      </div>`;
    }
    return `<div class="prop-row ${fullCls}">
      <label class="prop-label">${esc(field.label)}</label>
      <input class="prop-input" type="${field.type}" ${field.step ? `step="${field.step}"` : ""} value="${esc(val)}" data-prop="${esc(field.key)}" />
    </div>`;
  }).join("");

  const blocksHtml = blocks.length === 0
    ? `<div class="subtitle" style="padding:8px 2px;">Aún no hay bloques extra. Agrega notas, checklists de taller o referencias estilo Notion abajo.</div>`
    : blocks.map((b, idx) => renderBlockRow(b, idx, blocks.length)).join("");

  return `
    <div class="notion-title-row">
      ${kind === "customPage" ? `<input class="notion-emoji-input" maxlength="4" value="${esc(iconVal)}" data-prop="icon" aria-label="Ícono" />` : `<div class="notion-emoji-input" style="display:flex;align-items:center;justify-content:center;">${iconVal}</div>`}
      <input id="notionPageTitle" class="notion-title-input" type="text" value="${esc(item[titleKey] || "")}" data-prop="${esc(titleKey)}" placeholder="Título de página..." />
    </div>

    ${schema.length ? `<div class="prop-grid">${propsHtml}</div>` : ""}

    <div class="blocks-section">
      <div class="section-header">
        <div class="kicker">BLOQUES DE PÁGINA (ESTILO NOTION)</div>
      </div>
      <div id="notionBlocksList" class="blocks-section">${blocksHtml}</div>
      <div class="block-add-bar">
        <button class="btn-mini" data-add-block="text">+ Texto</button>
        <button class="btn-mini" data-add-block="h2">+ Título</button>
        <button class="btn-mini btn-green" data-add-block="todo">+ To-Do (+10 XP)</button>
        <button class="btn-mini btn-ochre" data-add-block="callout">+ Nota Taller</button>
        <button class="btn-mini" data-add-block="bullet">+ Viñeta</button>
        <button class="btn-mini" data-add-block="link">+ Enlace</button>
      </div>
    </div>
  `;
}

function renderBlockRow(b, idx, total) {
  if (b.type === "divider") {
    return `<div class="notion-block" data-block-id="${esc(b.id)}">
      <hr style="flex:1;border:none;border-top:2px solid var(--ink);" />
      ${blockCtrls(b.id, idx, total)}
    </div>`;
  }
  const prefix = b.type === "todo"
    ? `<input type="checkbox" ${b.checked ? "checked" : ""} data-block-check="${esc(b.id)}" style="width:18px;height:18px;margin-top:3px;accent-color:var(--green);" />`
    : b.type === "bullet" ? `<span style="font-weight:900;margin-top:1px;">•</span>`
    : b.type === "callout" ? `<span>💡</span>`
    : b.type === "h2" ? `<span class="pill">H2</span>`
    : b.type === "link" ? `<span>🔗</span>`
    : `<span style="color:var(--ink-muted);">¶</span>`;

  const placeholder = b.type === "h2" ? "Subtítulo..." : b.type === "link" ? "https://... o descripción de referencia" : "Escribe aquí...";
  return `
    <div class="notion-block type-${esc(b.type)}" data-block-id="${esc(b.id)}">
      ${prefix}
      <textarea class="block-text ${b.type === "todo" && b.checked ? "checked" : ""}" rows="1" placeholder="${placeholder}" data-block-text="${esc(b.id)}">${esc(b.text || "")}</textarea>
      ${blockCtrls(b.id, idx, total)}
    </div>
  `;
}

function blockCtrls(id, idx, total) {
  return `<div class="block-controls">
    ${idx > 0 ? `<button class="block-ctrl-btn" data-block-move="${esc(id)}:-1" title="Subir">↑</button>` : ""}
    ${idx < total - 1 ? `<button class="block-ctrl-btn" data-block-move="${esc(id)}:1" title="Bajar">↓</button>` : ""}
    <button class="block-ctrl-btn" data-block-del="${esc(id)}" title="Borrar bloque">✕</button>
  </div>`;
}

export function createBlock(type) {
  return { id: uid(), type, text: "", checked: false };
}
