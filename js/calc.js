// Live recalculation engine mirroring Mediagua_Studio_Sistema_Productividad_v3.xlsx formulas
// plus Duolingo-style XP, levels, and Bauhaus achievement medals.

export function clamp01(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

export function barraVisual(pct) {
  const clamped = clamp01(pct);
  const filled = Math.round(clamped * 10);
  return "█".repeat(filled) + "░".repeat(10 - filled);
}

export function semaforoDashboard(pct) {
  if (pct >= 0.8) return "🚀 Excelente";
  if (pct >= 0.4) return "⚡ En Marcha";
  return "⏳ Atención";
}

export function semaforoEstadisticas(pct) {
  if (pct >= 0.7) return "🚀 Excelente";
  if (pct >= 0.4) return "⚡ En Marcha";
  return "⏳ Atención";
}

export function indicadorCumplimientoDia(plan, real) {
  if (real === 0) return "⏳ Pendiente";
  if (Math.abs(real - plan) <= 0.5) return "🎯 En Meta";
  if (real > plan) return "⚡ Sobreejecutado";
  return "🔻 Sub-ejecutado";
}

export function fmtPct(val) {
  return `${Math.round(Number(val || 0) * 100)}%`;
}

export function fmtNum(val, decimals = 1) {
  const n = Number(val || 0);
  return Number.isInteger(n) ? String(n) : Number(n.toFixed(decimals)).toString();
}

export function computeResumenSemanal(state) {
  const days = state.arquitecturaSemanal.map((dayObj) => {
    const blocks = state.bloquesTrabajo.filter((b) => b.dia === dayObj.dia);
    const tiempoPlan = blocks.reduce((s, b) => s + Number(b.tiempoEst || 0), 0);
    const tiempoReal = blocks.reduce((s, b) => s + Number(b.tiempoReal || 0), 0);
    const diferencia = Number((tiempoReal - tiempoPlan).toFixed(2));
    const cumplimiento = tiempoPlan > 0 ? tiempoReal / tiempoPlan : 0;
    const indicador = indicadorCumplimientoDia(tiempoPlan, tiempoReal);
    const triplesOk = blocks.filter((b) => b.registroVisual === "Sí").length;
    const completadosCount = blocks.filter((b) => b.estado === "Completado").length;
    return {
      ...dayObj,
      blocks,
      tiempoPlan,
      tiempoReal,
      diferencia,
      cumplimiento,
      indicador,
      triplesOk,
      completadosCount,
      totalBloques: blocks.length
    };
  });

  const totalPlan = days.reduce((s, d) => s + d.tiempoPlan, 0);
  const totalReal = days.reduce((s, d) => s + d.tiempoReal, 0);
  const totalDiff = Number((totalReal - totalPlan).toFixed(2));
  const totalCumplimiento = totalPlan > 0 ? totalReal / totalPlan : 0;
  const totalTriples = days.reduce((s, d) => s + d.triplesOk, 0);
  const totalIndicador = totalReal >= totalPlan ? "🎯 En Meta" : "🔻 Ajustar Horario";

  return {
    days,
    total: {
      tiempoPlan: totalPlan,
      tiempoReal: totalReal,
      diferencia: totalDiff,
      cumplimiento: totalCumplimiento,
      indicador: totalIndicador,
      triplesOk: totalTriples,
      estadoDia: totalReal >= totalPlan ? "OK" : "En Curso"
    }
  };
}

export function computeAreaStats(state) {
  const mapItems = {
    produccion: state.produccion,
    educacion: state.educacion,
    tattoo: state.tattoo,
    redes: state.redes,
    biblioteca: state.biblioteca
  };

  return state.areasMeta.map((area) => {
    const items = mapItems[area.key] || [];
    const total = items.length;
    const completados = items.filter((i) => i.estado === "Completado").length;
    const avgPct = total > 0
      ? items.reduce((s, i) => s + clamp01(i.avance), 0) / total
      : 0;

    let horasPlan = 0;
    let horasReal = 0;
    if (area.key === "redes" || area.key === "biblioteca") {
      // Redes & Biblioteca don't have per-row hours columns in Excel; derive from monthly evolution or blocks
      const evolKey = area.key === "redes" ? "redes" : "aprendizaje";
      horasPlan = state.evolucionMensual.length > 0 ? state.evolucionMensual[0][evolKey] : 0;
      horasReal = state.bloquesTrabajo
        .filter((b) => area.key === "redes" ? b.dia === "Viernes" && b.estado === "Completado" : b.id === "B-MON-2" && b.estado === "Completado")
        .reduce((s, b) => s + Number(b.tiempoReal || 0), 0);
    } else {
      horasPlan = items.reduce((s, i) => s + Number(i.horasEst || 0), 0);
      horasReal = items.reduce((s, i) => s + Number(i.horasReales || 0), 0);
    }

    const eficiencia = horasPlan > 0 ? horasReal / horasPlan : 0;

    return {
      ...area,
      proyectosTotales: total,
      completados,
      horasPlan,
      horasReal,
      avancePromedio: avgPct,
      barra: barraVisual(avgPct),
      semaforoDash: semaforoDashboard(avgPct),
      semaforoStats: semaforoEstadisticas(avgPct),
      eficiencia
    };
  });
}

export function computeDashboardKPIs(state) {
  const allProjects = [
    ...state.produccion,
    ...state.educacion,
    ...state.tattoo,
    ...state.redes
  ];
  const proyectosActivos = allProjects.length;
  const avanceGlobal = proyectosActivos > 0
    ? allProjects.reduce((s, p) => s + clamp01(p.avance), 0) / proyectosActivos
    : 0;
  const horasRegistradas = state.bloquesTrabajo
    .filter((b) => b.estado === "Completado")
    .reduce((s, b) => s + Number(b.tiempoReal || 0), 0);
  const totalHorasBloques = state.bloquesTrabajo.reduce((s, b) => s + Number(b.tiempoReal || 0), 0);
  const reglaTripleCount = state.bloquesTrabajo.filter((b) => b.registroVisual === "Sí").length;
  const reglaTriplePct = state.bloquesTrabajo.length > 0
    ? reglaTripleCount / state.bloquesTrabajo.length
    : 0;

  return {
    proyectosActivos,
    proyectosConBiblioteca: proyectosActivos + state.biblioteca.length,
    avanceGlobal,
    horasRegistradas,
    totalHorasBloques,
    reglaTripleCount,
    reglaTripleTotal: state.bloquesTrabajo.length,
    reglaTriplePct
  };
}

export function computeEvolucionAnual(state) {
  const rows = state.evolucionMensual.map((m) => {
    const totalHoras = Number(m.pintura || 0) + Number(m.educacion || 0) + Number(m.tattoo || 0) + Number(m.redes || 0) + Number(m.aprendizaje || 0);
    const cumplimiento = totalHoras / 140;
    const evaluacion = cumplimiento >= 0.9 ? "🎯 Sobresaliente" : "⚡ En Meta";
    return { ...m, totalHoras, cumplimiento, evaluacion };
  });

  const totals = {
    pintura: rows.reduce((s, r) => s + Number(r.pintura || 0), 0),
    educacion: rows.reduce((s, r) => s + Number(r.educacion || 0), 0),
    tattoo: rows.reduce((s, r) => s + Number(r.tattoo || 0), 0),
    redes: rows.reduce((s, r) => s + Number(r.redes || 0), 0),
    aprendizaje: rows.reduce((s, r) => s + Number(r.aprendizaje || 0), 0),
    totalHoras: rows.reduce((s, r) => s + r.totalHoras, 0),
    contenidosPub: rows.reduce((s, r) => s + Number(r.contenidosPub || 0), 0),
    cumplimiento: rows.length > 0 ? rows.reduce((s, r) => s + r.cumplimiento, 0) / rows.length : 0,
    evaluacion: "🏆 Meta Cumplida"
  };
  totals.evaluacion = totals.cumplimiento >= 0.9 ? "🏆 Meta Cumplida" : "⚡ En Curso";

  return { rows, totals };
}

export function computeGamification(state) {
  const completedBlocks = state.bloquesTrabajo.filter((b) => b.estado === "Completado").length;
  const visualBlocks = state.bloquesTrabajo.filter((b) => b.registroVisual === "Sí").length;

  const allItems = [
    ...state.produccion,
    ...state.educacion,
    ...state.tattoo,
    ...state.redes,
    ...state.biblioteca
  ];
  const completedProjects = allItems.filter((i) => i.estado === "Completado").length;

  // Count checked Notion todo blocks across all items/days/pages
  let checkedTodos = 0;
  const countTodos = (arr) => {
    if (!Array.isArray(arr)) return;
    for (const blk of arr) {
      if (blk.type === "todo" && blk.checked) checkedTodos++;
    }
  };
  state.arquitecturaSemanal.forEach((d) => countTodos(d.blocks));
  state.bloquesTrabajo.forEach((b) => countTodos(b.blocks));
  allItems.forEach((i) => countTodos(i.blocks));
  (state.notionPages || []).forEach((p) => countTodos(p.blocks));

  const xp =
    completedBlocks * 50 +
    visualBlocks * 25 +
    completedProjects * 100 +
    checkedTodos * 10 +
    Number(state.meta?.bonusXp || 0);

  const xpPerLevel = 250;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const currentLevelXp = xp % xpPerLevel;
  const levelPct = currentLevelXp / xpPerLevel;

  const ranks = [
    "Aprendiz Bauhaus",
    "Trazador Washi",
    "Alquimista de Óleo",
    "Maestro de Lámina",
    "Artesano Botánico",
    "Director Mediagua"
  ];
  const rankTitle = ranks[Math.min(ranks.length - 1, Math.floor((level - 1) / 2))];

  const medals = [
    { id: "M1", icon: "🎨", name: "Primer Óleo", desc: "Completa al menos 1 obra o concurso en Producción.", unlocked: state.produccion.some((p) => p.estado === "Completado") },
    { id: "M2", icon: "📐", name: "Pedagogo Bauhaus", desc: "Completa 3 items de Educación Artística.", unlocked: state.educacion.filter((p) => p.estado === "Completado").length >= 3 },
    { id: "M3", icon: "🖋️", name: "Tinta Botánica", desc: "Completa 2 proyectos de Tattoo & Flash.", unlocked: state.tattoo.filter((p) => p.estado === "Completado").length >= 2 },
    { id: "M4", icon: "📸", name: "Regla Triple", desc: "Alcanza 12+ registros visuales en la semana.", unlocked: visualBlocks >= 12 },
    { id: "M5", icon: "📚", name: "Lector de Gurney", desc: "Completa 2 lecturas en Biblioteca.", unlocked: state.biblioteca.filter((p) => p.estado === "Completado").length >= 2 },
    { id: "M6", icon: "🔥", name: "Semana de 49h", desc: "Completa los 21 bloques semanales.", unlocked: completedBlocks >= 21 }
  ];

  return {
    xp,
    level,
    currentLevelXp,
    xpPerLevel,
    levelPct,
    rankTitle,
    completedBlocks,
    totalBlocks: state.bloquesTrabajo.length,
    completedProjects,
    totalProjects: allItems.length,
    medals
  };
}
