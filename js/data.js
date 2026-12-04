// Exact dataset from Mediagua_Studio_Sistema_Productividad_v3.xlsx
// Zero initial data altered. Every item supports Notion-style custom blocks.

export const EXCEL_META = {
  studioTitle: "MEDIAGUA STUDIO — DASHBOARD DE DIRECCIÓN CREATIVA 2027",
  studioSubtitle: "Estética Minimalista Japonesa & Bauhaus | Sistema Integral de Productividad Artística",
  version: "v3-2027"
};

export function createInitialData() {
  return {
    meta: {
      version: 1,
      updatedAt: "2027-01-01T00:00:00.000Z",
      streakDays: 7,
      lastActiveDate: null,
      soundEnabled: true,
      bonusXp: 0,
      userName: "Artista Mediagua"
    },

    // Sheet 1: Dashboard — Section 1 (priorities & labels; metrics calculated live)
    areasMeta: [
      { id: "AR-01", key: "produccion", nombreDashboard: "1. Producción Artística", nombreStats: "Producción Artística", prioridadGeneral: "Alta", color: "#D6402B", shape: "circle", icon: "🎨" },
      { id: "ED-02", key: "educacion", nombreDashboard: "2. Educación Artística", nombreStats: "Educación Artística", prioridadGeneral: "Alta", color: "#1E4D8C", shape: "square", icon: "🎓" },
      { id: "TA-03", key: "tattoo", nombreDashboard: "3. Tattoo & Flash", nombreStats: "Tattoo & Flash", prioridadGeneral: "Alta", color: "#141413", shape: "triangle", icon: "🖋️" },
      { id: "RS-04", key: "redes", nombreDashboard: "4. Redes & Comunicación", nombreStats: "Redes Sociales", prioridadGeneral: "Alta", color: "#E5A922", shape: "diamond", icon: "🎬" },
      { id: "BI-05", key: "biblioteca", nombreDashboard: "5. Biblioteca & Aprendizaje", nombreStats: "Biblioteca & Aprendizaje", prioridadGeneral: "Alta", color: "#2E7D5B", shape: "arch", icon: "📚" }
    ],

    // Sheet 1 (Section 2) + Sheet 2 (Section 1) merged cleanly without altering a single string
    arquitecturaSemanal: [
      {
        dia: "Lunes",
        rolPrincipal: "🎨 Pintura & Obra Personal",
        rolDominante: "Producción Artística & Obra Personal",
        horas: 7,
        enfoqueEstrategico: "Producción intensiva en óleo/dibujo, investigación visual y técnica.",
        entregablesRequeridos: "1 Sesión Obra + 📸 Foto HD Proceso + 🎬 Clip B-Roll",
        estadoRutina: "Activa",
        estadoDia: "Completado",
        notasSesion: "Sesión ejecutada según planificación.",
        color: "#D6402B",
        blocks: [
          { id: "n-mon-1", type: "callout", text: "Prioridad Lunes: avance de capas en óleo y estudio técnico Loomis.", checked: false }
        ]
      },
      {
        dia: "Martes",
        rolPrincipal: "🎓 Educación & Mediagua Studio",
        rolDominante: "Educación Artística & Material Didáctico",
        horas: 7,
        enfoqueEstrategico: "Creación de material didáctico, láminas graduadas y preparación de clases.",
        entregablesRequeridos: "1 Lámina Didáctica Lista + 🖼️ Muestra Taller + 📸 Foto",
        estadoRutina: "Activa",
        estadoDia: "Completado",
        notasSesion: "Sesión ejecutada según planificación.",
        color: "#1E4D8C",
        blocks: [
          { id: "n-tue-1", type: "todo", text: "Verificar los 6 puntos estandarizados en la lámina del día", checked: true }
        ]
      },
      {
        dia: "Miércoles",
        rolPrincipal: "🖋️ Tattoo & Desarrollo Flash",
        rolDominante: "Tattoo & Desarrollo de Diseños Flash",
        horas: 7,
        enfoqueEstrategico: "Diseño de colecciones flash (botánica/geometría) y práctica técnica.",
        entregablesRequeridos: "3-5 Flashes Nuevos + 📋 Lámina Studio + 🎬 Timelapse",
        estadoRutina: "Activa",
        estadoDia: "Completado",
        notasSesion: "Sesión ejecutada según planificación.",
        color: "#141413",
        blocks: []
      },
      {
        dia: "Jueves",
        rolPrincipal: "🏆 Carrera Artística & Becas",
        rolDominante: "Carrera Artística, Concursos & Becas",
        horas: 7,
        enfoqueEstrategico: "Dossier profesional, postulación a convocatorias, statement y archivo.",
        entregablesRequeridos: "Dossier PDF Actualizado + 📩 Postulación Enviada",
        estadoRutina: "Activa",
        estadoDia: "Pendiente",
        notasSesion: "Sesión ejecutada según planificación.",
        color: "#E5A922",
        blocks: []
      },
      {
        dia: "Viernes",
        rolPrincipal: "🎬 Comunicación & Redes Digitales",
        rolDominante: "Comunicación & Edición Digital",
        horas: 7,
        enfoqueEstrategico: "Edición de video (Reels/TikToks), redactar captions y programar redes.",
        entregablesRequeridos: "2-3 Videos Editados + 📅 Parrilla Contenidos Programada",
        estadoRutina: "Activa",
        estadoDia: "Pendiente",
        notasSesion: "Sesión ejecutada según planificación.",
        color: "#2E7D5B",
        blocks: []
      },
      {
        dia: "Sábado",
        rolPrincipal: "👨‍🏫 Clases & Atención a Clientes",
        rolDominante: "Clases Presenciales & Citas Tattoo",
        horas: 8,
        enfoqueEstrategico: "Impartir clases presenciales en taller y sesiones/citas de tatuaje.",
        entregablesRequeridos: "Sesiones Impartidas + 🤝 Tatuajes Ejecutados + 📸 Foto",
        estadoRutina: "Activa",
        estadoDia: "Pendiente",
        notasSesion: "Sesión ejecutada según planificación.",
        color: "#D6402B",
        blocks: []
      },
      {
        dia: "Domingo",
        rolPrincipal: "💻 Dirección, Web & Planificación",
        rolDominante: "Dirección de Estudio, Web & Finanzas",
        horas: 6,
        enfoqueEstrategico: "Mantenimiento web, refuerzo escolar, finanzas y agenda semanal.",
        entregablesRequeridos: "Web Actualizada + 📊 Balance Semanal + 📅 Agenda Cerrada",
        estadoRutina: "Activa",
        estadoDia: "Pendiente",
        notasSesion: "Sesión ejecutada según planificación.",
        color: "#1E4D8C",
        blocks: []
      }
    ],

    // Sheet 2: Calendario Semanal — Section 2 (21 blocks)
    bloquesTrabajo: [
      { id: "B-MON-1", horario: "08:00 - 12:00", dia: "Lunes", actividad: "Obra Personal Principal", tareas: "Paleta, manchas base y desarrollo óleo Retrato de mis padres.", tiempoEst: 4, tiempoReal: 4, estado: "Completado", resultadoEsperado: "1 Sesión avance óleo + 📸 Foto HD detalles", registroVisual: "Sí", blocks: [] },
      { id: "B-MON-2", horario: "14:00 - 16:00", dia: "Lunes", actividad: "Estudio Técnico & Loomis", tareas: "Lectura de Loomis / Color & Light y 1 boceto en bitácora.", tiempoEst: 2, tiempoReal: 2.5, estado: "Completado", resultadoEsperado: "1 Estudio en bitácora + 📲 Post educativo", registroVisual: "Sí", blocks: [] },
      { id: "B-MON-3", horario: "16:00 - 17:00", dia: "Lunes", actividad: "Registro Visual de Estudio", tareas: "Fotografía e iluminación de obra y orden de taller.", tiempoEst: 1, tiempoReal: 1, estado: "Completado", resultadoEsperado: "Banco visual actualizado (3 clips b-roll)", registroVisual: "Sí", blocks: [] },
      { id: "B-TUE-1", horario: "08:00 - 12:00", dia: "Martes", actividad: "Material Didáctico Mediagua", tareas: "Diseño de Lámina Didáctica 01: Grafito y Perspectiva Paisaje.", tiempoEst: 4, tiempoReal: 4, estado: "Completado", resultadoEsperado: "1 Lámina 6 puntos terminada + 📸 Foto didáctica", registroVisual: "Sí", blocks: [] },
      { id: "B-TUE-2", horario: "14:00 - 16:00", dia: "Martes", actividad: "Planificación Pedagógica", tareas: "Estructurar guías de ejercicios para estudiantes de taller.", tiempoEst: 2, tiempoReal: 2, estado: "Completado", resultadoEsperado: "Guía en PDF lista para impresión", registroVisual: "Sí", blocks: [] },
      { id: "B-TUE-3", horario: "16:00 - 17:00", dia: "Martes", actividad: "Catalogación de Escuela", tareas: "Fotografiar muestras terminadas y subir a archivo digital.", tiempoEst: 1, tiempoReal: 1, estado: "Completado", resultadoEsperado: "Archivo pedagógico enriquecido", registroVisual: "Sí", blocks: [] },
      { id: "B-WED-1", horario: "08:00 - 12:00", dia: "Miércoles", actividad: "Diseño Flashes Tattoo", tareas: "Investigación botánica/geometría y digitalización 4 flashes.", tiempoEst: 4, tiempoReal: 4.5, estado: "Completado", resultadoEsperado: "4 Flashes listos + 🎬 Timelapse dibujo", registroVisual: "Sí", blocks: [] },
      { id: "B-WED-2", horario: "14:00 - 16:00", dia: "Miércoles", actividad: "Práctica en Piel Sintética", tareas: "Calibración de máquina, tiraje de líneas finas y sombras.", tiempoEst: 2, tiempoReal: 2, estado: "Completado", resultadoEsperado: "Muestra en piel sintética terminada", registroVisual: "Sí", blocks: [] },
      { id: "B-WED-3", horario: "16:00 - 17:00", dia: "Miércoles", actividad: "Stencils & Mesa de Trabajo", tareas: "Impresión de plantillas y esterilización de zona de tatuaje.", tiempoEst: 1, tiempoReal: 1, estado: "Completado", resultadoEsperado: "Stencils preparados para citas", registroVisual: "Sí", blocks: [] },
      { id: "B-THU-1", horario: "08:00 - 12:00", dia: "Jueves", actividad: "Dossier & Becas 2027", tareas: "Redacción de Statement de Artista y postulación a Beca 2027.", tiempoEst: 4, tiempoReal: 3.5, estado: "Completado", resultadoEsperado: "Dossier PDF actualizado + 📩 Postulación enviada", registroVisual: "Sí", blocks: [] },
      { id: "B-THU-2", horario: "14:00 - 16:00", dia: "Jueves", actividad: "Investigación de Series", tareas: "Bocetado de maquetas visuales para serie contemporánea.", tiempoEst: 2, tiempoReal: 2, estado: "En Proceso", resultadoEsperado: "3 Bocetos de concepto listos", registroVisual: "No", blocks: [] },
      { id: "B-THU-3", horario: "16:00 - 17:00", dia: "Jueves", actividad: "Archivo & Respaldo Nube", tareas: "Indexar fotos de obras recientes y respaldo en la nube.", tiempoEst: 1, tiempoReal: 1, estado: "Completado", resultadoEsperado: "Respaldo digital al día", registroVisual: "Sí", blocks: [] },
      { id: "B-FRI-1", horario: "08:00 - 12:00", dia: "Viernes", actividad: "Edición de Video Digital", tareas: "Montaje, color y voiceover de 3 Reels/TikToks de la semana.", tiempoEst: 4, tiempoReal: 4, estado: "Completado", resultadoEsperado: "3 Videos editados en HD con portadas", registroVisual: "Sí", blocks: [] },
      { id: "B-FRI-2", horario: "14:00 - 16:00", dia: "Viernes", actividad: "Programación & Copywriting", tareas: "Redactar textos didácticos y programar posts en Metricool/IG.", tiempoEst: 2, tiempoReal: 2, estado: "Completado", resultadoEsperado: "Parrilla semanal programada en redes", registroVisual: "Sí", blocks: [] },
      { id: "B-FRI-3", horario: "16:00 - 17:00", dia: "Viernes", actividad: "Análisis de Métricas", tareas: "Revisión de prospectos, mensajes de alumnos/clientes y reach.", tiempoEst: 1, tiempoReal: 0.5, estado: "Completado", resultadoEsperado: "Informe breve de métricas", registroVisual: "No", blocks: [] },
      { id: "B-SAT-1", horario: "09:00 - 13:00", dia: "Sábado", actividad: "Clases de Dibujo/Pintura", tareas: "Impartir módulo de paisaje con láminas didácticas en taller.", tiempoEst: 4, tiempoReal: 4, estado: "Pendiente", resultadoEsperado: "Clases ejecutadas + Alumnos guiados", registroVisual: "Sí", blocks: [] },
      { id: "B-SAT-2", horario: "14:00 - 17:00", dia: "Sábado", actividad: "Citas de Tatuaje", tareas: "Atención a cliente en estudio, sesión de tatuaje botánico.", tiempoEst: 3, tiempoReal: 3, estado: "Pendiente", resultadoEsperado: "Tatuaje ejecutado + 📸 Foto resultado", registroVisual: "Sí", blocks: [] },
      { id: "B-SAT-3", horario: "17:00 - 18:00", dia: "Sábado", actividad: "Desinfección & Taller", tareas: "Aseo profundo de estación de tattoo y materiales de pintura.", tiempoEst: 1, tiempoReal: 1, estado: "Pendiente", resultadoEsperado: "Estudio impecable para domingo", registroVisual: "No", blocks: [] },
      { id: "B-SUN-1", horario: "10:00 - 12:30", dia: "Domingo", actividad: "Desarrollo Web & Refuerzo", tareas: "Mantenimiento página Mediagua Studio y programa de refuerzo.", tiempoEst: 2.5, tiempoReal: 2.5, estado: "Pendiente", resultadoEsperado: "Web actualizada + Módulo Refuerzo listo", registroVisual: "No", blocks: [] },
      { id: "B-SUN-2", horario: "14:00 - 16:00", dia: "Domingo", actividad: "Finanzas & Compras", tareas: "Control de ingresos, compras de pigmentos, agujas y folios.", tiempoEst: 2, tiempoReal: 2, estado: "Pendiente", resultadoEsperado: "Balance cerrado + Lista compras hecha", registroVisual: "No", blocks: [] },
      { id: "B-SUN-3", horario: "16:00 - 17:30", dia: "Domingo", actividad: "Planificación Semanal", tareas: "Revisión del sistema, diario de estudio y agenda para lunes.", tiempoEst: 1.5, tiempoReal: 1.5, estado: "Pendiente", resultadoEsperado: "Bitácora al día + Agenda semanal cerrada", registroVisual: "No", blocks: [] }
    ],

    // Sheet 3: Producción Artística
    produccion: [
      { id: "ART-001", categoria: "Obras Personales", nombre: "Retrato de mis Padres", criterio: "Óleo sobre lino 100x80 cm", prioridad: "Alta", estado: "En Proceso", avance: 0.65, fechaInicio: "2027-01-10", fechaLimite: "2027-03-30", horasEst: 60, horasReales: 42, registroVisual: "Sí", redes: "Sí", notas: "Capa de veladuras en proceso.", blocks: [] },
      { id: "ART-002", categoria: "Obras Personales", nombre: "Serie Paisajes en Tinta", criterio: "12 Dibujos tinta china sobre papel 300g", prioridad: "Alta", estado: "En Proceso", avance: 0.4, fechaInicio: "2027-01-15", fechaLimite: "2027-04-15", horasEst: 45, horasReales: 18, registroVisual: "Sí", redes: "Sí", notas: "4 Paisajes terminados.", blocks: [] },
      { id: "ART-003", categoria: "Concursos", nombre: "Dossier Beca Arte 2027", criterio: "Statement + 10 fotos HD + CV", prioridad: "Alta", estado: "Completado", avance: 1, fechaInicio: "2027-01-05", fechaLimite: "2027-02-15", horasEst: 30, horasReales: 28.5, registroVisual: "Sí", redes: "No", notas: "Postulación enviada exitosamente.", blocks: [] },
      { id: "ART-004", categoria: "Concursos", nombre: "Certamen Nacional Pintura", criterio: "Obra gran formato 150x120 cm", prioridad: "Media", estado: "Pendiente", avance: 0, fechaInicio: "2027-04-01", fechaLimite: "2027-06-30", horasEst: 80, horasReales: 0, registroVisual: "No", redes: "No", notas: "Esperando apertura de bases.", blocks: [] },
      { id: "ART-005", categoria: "Exposiciones", nombre: "Exposición Colectiva Mediagua", criterio: "Curaduría 5 obras + catálogo", prioridad: "Alta", estado: "En Proceso", avance: 0.3, fechaInicio: "2027-02-01", fechaLimite: "2027-07-20", horasEst: 50, horasReales: 15, registroVisual: "Sí", redes: "Sí", notas: "Selección de obras en marcha.", blocks: [] },
      { id: "ART-006", categoria: "Investigación", nombre: "Cuaderno Loomis & Anatomía", criterio: "100 Bocetos de figura y rostro", prioridad: "Media", estado: "En Proceso", avance: 0.55, fechaInicio: "2027-01-08", fechaLimite: "2027-05-30", horasEst: 40, horasReales: 22, registroVisual: "Sí", redes: "Sí", notas: "Estudio de manos y pies.", blocks: [] },
      { id: "ART-007", categoria: "Obras Personales", nombre: "Estudio de Bodegón Barroco", criterio: "Óleo sobre tabla 40x30 cm", prioridad: "Baja", estado: "Completado", avance: 1, fechaInicio: "2027-01-02", fechaLimite: "2027-01-25", horasEst: 20, horasReales: 19, registroVisual: "Sí", redes: "Sí", notas: "Barnizado y listo.", blocks: [] }
    ],

    // Sheet 4: Material Didáctico
    educacion: [
      { id: "EDU-001", categoria: "Material Didáctico", titulo: "Lámina 01: Grafito - Encaje y Paisaje", criterio: "Título, Obj, Mat, Demo, Aplic, Ejercicio", prioridad: "Alta", estado: "Completado", avance: 1, fechaInicio: "2027-01-05", fechaLimite: "2027-01-12", horasEst: 8, horasReales: 7.5, listo: "Sí", publicado: "Sí", notas: "Probada con alumnos de nivel básico.", blocks: [] },
      { id: "EDU-002", categoria: "Material Didáctico", titulo: "Lámina 02: Carboncillo - Luz en Árboles", criterio: "Título, Obj, Mat, Demo, Aplic, Ejercicio", prioridad: "Alta", estado: "Completado", avance: 1, fechaInicio: "2027-01-13", fechaLimite: "2027-01-20", horasEst: 8, horasReales: 8, listo: "Sí", publicado: "Sí", notas: "Incluye muestra de difuminado.", blocks: [] },
      { id: "EDU-003", categoria: "Material Didáctico", titulo: "Lámina 03: Microfibra - Textura Botánica", criterio: "Título, Obj, Mat, Demo, Aplic, Ejercicio", prioridad: "Alta", estado: "En Proceso", avance: 0.7, fechaInicio: "2027-01-21", fechaLimite: "2027-02-05", horasEst: 8, horasReales: 5.5, listo: "Sí", publicado: "No", notas: "Demostración técnica en borrador.", blocks: [] },
      { id: "EDU-004", categoria: "Material Didáctico", titulo: "Lámina 04: Tinta China - Aguadas", criterio: "Título, Obj, Mat, Demo, Aplic, Ejercicio", prioridad: "Alta", estado: "Pendiente", avance: 0, fechaInicio: "2027-02-06", fechaLimite: "2027-02-20", horasEst: 8, horasReales: 0, listo: "No", publicado: "No", notas: "Boceto de concepto preparado.", blocks: [] },
      { id: "EDU-005", categoria: "Preparación Clases", titulo: "Programa Anual Taller Mediagua 2027", criterio: "Estructura pedagógica 4 módulos", prioridad: "Alta", estado: "Completado", avance: 1, fechaInicio: "2027-01-02", fechaLimite: "2027-01-15", horasEst: 15, horasReales: 14, listo: "Sí", publicado: "Sí", notas: "Folleto impreso listo.", blocks: [] },
      { id: "EDU-006", categoria: "Refuerzo Escolar", titulo: "Guía Arte y Geometría Secundaria", criterio: "Ejercicios didácticos adaptados", prioridad: "Media", estado: "En Proceso", avance: 0.5, fechaInicio: "2027-01-18", fechaLimite: "2027-03-10", horasEst: 20, horasReales: 10, listo: "Sí", publicado: "No", notas: "Módulo 1 y 2 terminados.", blocks: [] },
      { id: "EDU-007", categoria: "Cursos", titulo: "Curso Online Dibujo de Paisaje", criterio: "12 Clases grabadas + PDF láminas", prioridad: "Media", estado: "Pendiente", avance: 0.1, fechaInicio: "2027-03-01", fechaLimite: "2027-06-30", horasEst: 60, horasReales: 6, listo: "No", publicado: "No", notas: "Guión general estructurado.", blocks: [] }
    ],

    // Sheet 5: Tattoo
    tattoo: [
      { id: "TAT-001", categoria: "Diseños Flash", nombre: "Colección Botánica I (5 diseños)", estilo: "Línea fina & micro-realismo botánico", prioridad: "Alta", estado: "Completado", avance: 1, fechaCita: "2027-01-08", fechaLimite: "2027-01-18", horasEst: 12, horasReales: 11, stencils: "Sí", pielSintetica: "Sí", notas: "Lámina impresa para studio.", blocks: [] },
      { id: "TAT-002", categoria: "Diseños Flash", nombre: "Colección Geometría & Fauna (3)", estilo: "Dotwork & geometría sagrada", prioridad: "Alta", estado: "En Proceso", avance: 0.6, fechaCita: "2027-01-20", fechaLimite: "2027-02-10", horasEst: 10, horasReales: 6, stencils: "Sí", pielSintetica: "Sí", notas: "2 diseños digitalizados.", blocks: [] },
      { id: "TAT-003", categoria: "Práctica Técnica", nombre: "Micro-realismo en Piel Sintética", estilo: "Sombra suave con aguja 3RL", prioridad: "Media", estado: "Completado", avance: 1, fechaCita: "2027-01-12", fechaLimite: "2027-01-22", horasEst: 15, horasReales: 16, stencils: "Sí", pielSintetica: "Sí", notas: "Excelente saturación de negros.", blocks: [] },
      { id: "TAT-004", categoria: "Clientes", nombre: "Manga Floral - Cliente A.M.", estilo: "Pieza antebrazo 18x10 cm", prioridad: "Alta", estado: "En Proceso", avance: 0.5, fechaCita: "2027-02-05", fechaLimite: "2027-02-25", horasEst: 8, horasReales: 4, stencils: "Sí", pielSintetica: "No", notas: "Sesión 1 ejecutada con éxito.", blocks: [] },
      { id: "TAT-005", categoria: "Clientes", nombre: "Custom Lettering - Cliente C.R.", estilo: "Caligrafía costilla 12x4 cm", prioridad: "Media", estado: "Pendiente", avance: 0.2, fechaCita: "2027-02-18", fechaLimite: "2027-02-18", horasEst: 4, horasReales: 1, stencils: "Sí", pielSintetica: "No", notas: "Boceto aprobado por cliente.", blocks: [] },
      { id: "TAT-006", categoria: "Diseños Flash", nombre: "Colección Flash Neotradicional", estilo: "Color y líneas medias 4 piezas", prioridad: "Baja", estado: "Pendiente", avance: 0, fechaCita: "2027-03-01", fechaLimite: "2027-03-30", horasEst: 15, horasReales: 0, stencils: "No", pielSintetica: "No", notas: "Investigación de referencias.", blocks: [] }
    ],

    // Sheet 6: Redes Sociales (Contenidos + Métricas Mensuales)
    redes: [
      { id: "RED-001", formato: "Reel/TikTok", titulo: "Cómo Encajar un Paisaje en 3 Pasos", tema: "Educación", estado: "Completado", avance: 1, fechaPub: "2027-01-14", plataforma: "Instagram", grabado: "Sí", editado: "Sí", programado: "Sí", notas: "15k Views, 45 compartidos.", blocks: [] },
      { id: "RED-002", formato: "Reel/TikTok", titulo: "Proceso de Pintura al Óleo (B-Roll)", tema: "Producción Artística", estado: "Completado", avance: 1, fechaPub: "2027-01-21", plataforma: "Instagram", grabado: "Sí", editado: "Sí", programado: "Sí", notas: "Buena retención en primeros 3s.", blocks: [] },
      { id: "RED-003", formato: "Reel/TikTok", titulo: "Diseñando Flash Botánico en iPad", tema: "Tattoo", estado: "En Proceso", avance: 0.8, fechaPub: "2027-01-28", plataforma: "TikTok", grabado: "Sí", editado: "Sí", programado: "No", notas: "Falta ajustar audio voiceover.", blocks: [] },
      { id: "RED-004", formato: "Post/Carrusel", titulo: "Lámina Didáctica 01: Paso a Paso", tema: "Educación", estado: "Completado", avance: 1, fechaPub: "2027-01-18", plataforma: "Instagram", grabado: "Sí", editado: "Sí", programado: "Sí", notas: "Generó 5 consultas de curso.", blocks: [] },
      { id: "RED-005", formato: "Video Largo/YT", titulo: "Mi Rutina Semanal en Mediagua Studio", tema: "Estudio / Vlog", estado: "En Proceso", avance: 0.4, fechaPub: "2027-02-15", plataforma: "YouTube", grabado: "Sí", editado: "No", programado: "No", notas: "Estructura de guión lista.", blocks: [] },
      { id: "RED-006", formato: "Story", titulo: "Detalles de Estudio & Óleo en Proceso", tema: "Producción Artística", estado: "Completado", avance: 1, fechaPub: "2027-01-25", plataforma: "Instagram", grabado: "Sí", editado: "Sí", programado: "Sí", notas: "Encuesta activa de opinión.", blocks: [] }
    ],

    redesMetricas: [
      { id: "RM-01", mes: "Enero 2027", seguidoresIG: 3200, seguidoresTK: 1500, alcanceTotal: 24500, publicaciones: 12, prospectosAlumnos: 18, prospectosTattoo: 8, conversionCitas: 4, evaluacion: "🎯 Crecimiento Alto" },
      { id: "RM-02", mes: "Febrero 2027", seguidoresIG: 3450, seguidoresTK: 1850, alcanceTotal: 29000, publicaciones: 14, prospectosAlumnos: 22, prospectosTattoo: 12, conversionCitas: 6, evaluacion: "🎯 Crecimiento Alto" },
      { id: "RM-03", mes: "Marzo 2027", seguidoresIG: 3700, seguidoresTK: 2100, alcanceTotal: 31500, publicaciones: 15, prospectosAlumnos: 25, prospectosTattoo: 14, conversionCitas: 7, evaluacion: "🎯 En Meta" }
    ],

    // Sheet 7: Biblioteca & Aprendizaje
    biblioteca: [
      { id: "BIB-001", tipo: "Libro", titulo: "Figure Drawing for All It's Worth", autor: "Andrew Loomis", area: "Producción / Anatomía", estado: "En Lectura", avance: 0.65, ficha: "Reglas de proporción de 8 cabezas y simplificación de masas.", aplicacion: "Aplicado en cuadernos de anatomía y clases.", blocks: [] },
      { id: "BIB-002", tipo: "Libro", titulo: "Color and Light: A Guide for Realist Painter", autor: "James Gurney", area: "Pintura & Iluminación", estado: "Completado", avance: 1, ficha: "Luz gamut masking, sombras de color complementario.", aplicacion: "Implementado en paleta de Retrato de mis padres.", blocks: [] },
      { id: "BIB-003", tipo: "Manual", titulo: "Mastering Tattoo Fine Line & Micro-Realism", autor: "Studio Reference", area: "Tattoo", estado: "Completado", avance: 1, ficha: "Profundidad de aguja 3RL y voltaje óptimo a 6.5V.", aplicacion: "Piel sintética y calibración de máquina.", blocks: [] },
      { id: "BIB-004", tipo: "Curso", titulo: "Pedagogía del Arte Contemporáneo", autor: "Platzi / Domestika", area: "Educación", estado: "En Lectura", avance: 0.4, ficha: "Diseño de currículum por competencias y rúbricas.", aplicacion: "Láminas didácticas estandarizadas de 6 puntos.", blocks: [] },
      { id: "BIB-005", tipo: "Libro", titulo: "The Artist's Way (El Camino del Artista)", autor: "Julia Cameron", area: "Dirección / Hábitos", estado: "Por Leer", avance: 0, ficha: "Páginas matutinas y cita con el artista.", aplicacion: "Integrado en la rutina del domingo.", blocks: [] }
    ],

    // Sheet 8: Estadísticas — Section 2 (12 months 2027)
    evolucionMensual: [
      { mes: "Enero", pintura: 28, educacion: 28, tattoo: 28, redes: 28, aprendizaje: 15, contenidosPub: 12 },
      { mes: "Febrero", pintura: 30, educacion: 28, tattoo: 30, redes: 28, aprendizaje: 16, contenidosPub: 14 },
      { mes: "Marzo", pintura: 32, educacion: 30, tattoo: 32, redes: 30, aprendizaje: 18, contenidosPub: 15 },
      { mes: "Abril", pintura: 28, educacion: 28, tattoo: 28, redes: 28, aprendizaje: 15, contenidosPub: 12 },
      { mes: "Mayo", pintura: 30, educacion: 30, tattoo: 30, redes: 30, aprendizaje: 16, contenidosPub: 14 },
      { mes: "Junio", pintura: 32, educacion: 32, tattoo: 32, redes: 32, aprendizaje: 18, contenidosPub: 16 },
      { mes: "Julio", pintura: 30, educacion: 30, tattoo: 30, redes: 30, aprendizaje: 16, contenidosPub: 14 },
      { mes: "Agosto", pintura: 28, educacion: 28, tattoo: 28, redes: 28, aprendizaje: 15, contenidosPub: 12 },
      { mes: "Septiembre", pintura: 32, educacion: 30, tattoo: 32, redes: 30, aprendizaje: 18, contenidosPub: 15 },
      { mes: "Octubre", pintura: 30, educacion: 30, tattoo: 30, redes: 30, aprendizaje: 16, contenidosPub: 14 },
      { mes: "Noviembre", pintura: 32, educacion: 32, tattoo: 32, redes: 32, aprendizaje: 18, contenidosPub: 16 },
      { mes: "Diciembre", pintura: 25, educacion: 25, tattoo: 25, redes: 25, aprendizaje: 12, contenidosPub: 10 }
    ],

    // Notion-style custom folders & pages (starts with sheet cover notes + user can add infinite folders/pages)
    notionPages: [
      {
        id: "PAGE-MANIFIESTO",
        folder: "Dirección & Visión 2027",
        icon: "⛩️",
        title: "Regla Triple & Método Bauhaus",
        updatedAt: "2027-01-01",
        blocks: [
          { id: "b1", type: "h2", text: "Principios Mediagua Studio 2027" },
          { id: "b2", type: "callout", text: "Cada bloque importante produce: 1) Avance real de obra/taller, 2) Registro visual HD o Timelapse, 3) Material listo para compartir o archivar.", checked: false },
          { id: "b3", type: "todo", text: "Mantener el flujo semanal de 49 horas equilibradas", checked: true },
          { id: "b4", type: "todo", text: "Completar las 12 Láminas Didácticas de 6 puntos", checked: false },
          { id: "b5", type: "bullet", text: "Toca '+ Nuevo Bloque' en cualquier proyecto o día para añadir apuntes de taller, checklists o referencias." }
        ]
      }
    ],

    // Editable folder names/notes for each Excel sheet
    sheetNotes: {
      dashboard: { title: "MEDIAGUA STUDIO — DASHBOARD DE DIRECCIÓN CREATIVA 2027", subtitle: "Estética Minimalista Japonesa & Bauhaus | Sistema Integral de Productividad Artística", blocks: [] },
      calendario: { title: "MEDIAGUA STUDIO — CALENDARIO SEMANAL DE BLOQUES DE TRABAJO", subtitle: "Seguimiento Diario & Sistema Comparativo: Tiempo Planificado vs. Tiempo Realizado", blocks: [] },
      produccion: { title: "MEDIAGUA STUDIO — ÁREA 1: PRODUCCIÓN ARTÍSTICA & OBRA PERSONAL", subtitle: "Gestión de Obras Personales, Concursos, Exposiciones e Investigación Visual", blocks: [] },
      educacion: { title: "MEDIAGUA STUDIO — ÁREA 2: EDUCACIÓN ARTÍSTICA & MATERIAL DIDÁCTICO", subtitle: "Colección Estandarizada de 12 Láminas Didácticas, Guías y Cursos de Arte", blocks: [] },
      tattoo: { title: "MEDIAGUA STUDIO — ÁREA 3: TATTOO — DISEÑOS, FLASH & CLIENTES", subtitle: "Desarrollo de Flashes Botánicos/Geométricos, Práctica Técnica y Citas de Clientes", blocks: [] },
      redes: { title: "MEDIAGUA STUDIO — ÁREA 4: COMUNICACIÓN & REDES SOCIALES", subtitle: "Planificador de Contenidos Digitales, Producción Audiovisual y Redes Sociales", blocks: [] },
      biblioteca: { title: "MEDIAGUA STUDIO — BIBLIOTECA, INVESTIGACIÓN & APRENDIZAJE", subtitle: "Control de Lecturas Técnicas, Cursos, Fichas de Estudio y Referencias Artísticas", blocks: [] },
      estadisticas: { title: "MEDIAGUA STUDIO — ESTADÍSTICAS & ANÁLISIS DE RENDIMIENTO 2027", subtitle: "Consolidado Anual de Horas, Avance Porcentual e Indicadores Clave de Gestión", blocks: [] }
    }
  };
}
