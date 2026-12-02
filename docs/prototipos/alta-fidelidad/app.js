/* Prototipo de alta fidelidad · Programación de producción
   Datos 100 % inventados y comunes a las seis pantallas.
   Sin backend: todo pasa en el navegador y se pierde al recargar. */
(function () {
  'use strict';

  /* ================= DATOS ================= */

  // Semana 49. «Hoy» es martes 01/12/2026; corte 15:40.
  var DIAS = [
    { id: 0, corto: 'Lun', fecha: '30/11', horario: '8–18', h: 9 },
    { id: 1, corto: 'Mar', fecha: '01/12', horario: '8–18', h: 9, hoy: true },
    { id: 2, corto: 'Mié', fecha: '02/12', horario: '8–18', h: 9 },
    { id: 3, corto: 'Jue', fecha: '03/12', horario: '8–18', h: 9 },
    { id: 4, corto: 'Vie', fecha: '04/12', horario: '8–17', h: 8 },
    { id: 5, corto: 'Sáb', fecha: '05/12', horario: '8–12', h: 4 }
  ];
  var HORAS_SEMANA = 48;           // por persona
  var FRACCION_CORTE = 6.67 / 9;   // martes 8:00 → 15:40 sin refrigerio

  var AREAS = [
    { id: 'con', nombre: 'Concreto', personas: 4, spi: 0.97, efic: 0.95 },
    { id: 'met', nombre: 'Carp. metálica', personas: 3, spi: 0.90, efic: 0.92 },
    { id: 'mad', nombre: 'Carp. madera', personas: 2, spi: 1.00, efic: 0.97 },
    { id: 'fib', nombre: 'Fibra de vidrio', personas: 2, spi: 0.80, efic: 0.86 },
    { id: 'pin', nombre: 'Pintura', personas: 2, spi: 0.85, efic: 0.90 },
    { id: 'imp', nombre: 'Impresión', personas: 1, spi: 0.88, efic: 0.93 },
    { id: 'ens', nombre: 'Ensamble', personas: 3, spi: 1.01, efic: 0.98 },
    { id: 'gen', nombre: 'Generales', personas: 2, spi: 1.00, efic: 1.00, nota: 'embalaje' }
  ];

  var PEDIDOS = {
    'PV-0407': { prioridad: 'Normal', color: '#6B6B69' },
    'PV-0409': { prioridad: 'Normal', color: '#1F5FBF' },
    'PV-0410': { prioridad: 'Normal', color: '#7A45C4' },
    'PV-0411': { prioridad: 'Normal', color: '#0E7C70' },
    'PV-0412': { prioridad: 'Alta', color: '#D4471A' },
    'PV-0413': { prioridad: 'Normal', color: '#8A5A2B' },
    'PV-0414': { prioridad: 'Normal', color: '#B0287A' }
  };

  var RUTAS = {
    fv: { nombre: 'Señal en fibra', pasos: ['Impresión', 'Ensamble', 'Generales'] },
    acp: { nombre: 'Señal en ACP', pasos: ['Impresión', 'Ensamble', 'C. madera', 'Ensamble', 'Generales'] },
    poste: { nombre: 'Poste metálico', pasos: ['C. metálica', 'Pintura', 'Generales'] },
    grande: { nombre: 'Señal grande', pasos: ['Fibra', 'C. metálica', 'Fibra', 'Impresión', 'Ensamble', 'Generales'] },
    conc: { nombre: 'Concreto', pasos: ['Concreto'] }
  };

  // paso = índice del paso actual en la ruta; plan/real = % de horas al corte; ent = entregado
  var OPPS = {
    'OPP-0198': { pv: 'PV-0407', prod: 'Hito de concreto kilométrico', cant: 100, fam: 'conc', paso: 1, com: 'Lun 30/11', plan: 'Lun 30/11', fin: 'Lun 30/11', estado: 'Culminado', p: 100, r: 100, ent: 60 },
    'OPP-0199': { pv: 'PV-0407', prod: 'Señal preventiva en fibra de vidrio 60 × 60 cm', cant: 15, fam: 'fv', paso: 3, com: 'Lun 30/11', plan: 'Lun 30/11', fin: 'Lun 30/11', estado: 'Entregado', p: 100, r: 100, ent: 15 },
    'OPP-0201': { pv: 'PV-0409', prod: 'Señal preventiva en fibra de vidrio 60 × 60 cm', cant: 40, fam: 'fv', paso: 1, com: 'Mié 02/12', plan: 'Mié 02/12', fin: 'Mié 02/12', estado: 'En proceso', p: 90, r: 90, ent: 20 },
    'OPP-0202': { pv: 'PV-0409', prod: 'Señal reglamentaria en fibra de vidrio Ø 60 cm', cant: 25, fam: 'fv', paso: 1, com: 'Jue 03/12', plan: 'Jue 03/12', fin: 'Jue 03/12', estado: 'En proceso', p: 62, r: 57, ent: 0 },
    'OPP-0203': { pv: 'PV-0409', prod: 'Poste metálico galvanizado 3 m', cant: 12, fam: 'poste', paso: 0, com: 'Vie 04/12', plan: 'Vie 04/12', fin: 'Vie 04/12', estado: 'En proceso', p: 34, r: 33, ent: 0 },
    'OPP-0204': { pv: 'PV-0410', prod: 'Señal en aluminio compuesto (ACP) doble cara 120 × 80 cm', cant: 6, fam: 'acp', paso: 2, com: 'Jue 03/12', plan: 'Jue 03/12', fin: 'Jue 03/12', estado: 'En proceso', p: 45, r: 45, ent: 0 },
    'OPP-0205': { pv: 'PV-0410', prod: 'Señal informativa grande con estructura', cant: 2, fam: 'grande', paso: 1, com: 'Lun 07/12', plan: 'Sáb 05/12', fin: 'Sáb 05/12', estado: 'En proceso', p: 35, r: 25, ent: 0 },
    'OPP-0206': { pv: 'PV-0411', prod: 'Hito de concreto kilométrico', cant: 80, fam: 'conc', paso: 0, com: 'Mar 08/12', plan: 'Lun 07/12', fin: 'Sáb 05/12', estado: 'En proceso', p: 40, r: 39, ent: 0 },
    'OPP-0207': { pv: 'PV-0411', prod: 'Delineador de concreto', cant: 50, fam: 'conc', paso: 0, com: 'Mar 08/12', plan: 'Mar 08/12', fin: 'Vie 04/12', estado: 'En proceso', p: 30, r: 30, ent: 0 },
    'OPP-0208': { pv: 'PV-0412', prod: 'Poste metálico galvanizado 2,5 m', cant: 20, fam: 'poste', paso: 1, com: 'Jue 03/12', plan: 'Jue 03/12', fin: 'Vie 04/12 14:30', estado: 'En proceso', p: 45, r: 35, ent: 0, noCabe: true },
    'OPP-0209': { pv: 'PV-0413', prod: 'Señal preventiva en fibra de vidrio 75 × 75 cm', cant: 30, fam: 'fv', paso: 1, com: 'Mié 09/12', plan: 'Jue 03/12', fin: 'Jue 03/12', estado: 'En proceso', p: 22, r: 21, ent: 0 },
    'OPP-0210': { pv: 'PV-0413', prod: 'Poste metálico galvanizado 3 m', cant: 8, fam: 'poste', paso: 0, com: 'Mar 08/12', plan: 'Vie 04/12', fin: 'Vie 04/12', estado: 'En proceso', p: 30, r: 27, ent: 0 },
    'OPP-0211': { pv: 'PV-0413', prod: 'Señal en ACP una cara 240 × 120 cm', cant: 4, fam: 'acp', paso: 0, com: 'Vie 11/12', plan: 'Jue 10/12', fin: 'Jue 10/12', estado: 'En proceso', p: 10, r: 0, ent: 0, espera: 'Espera de O.P. o información' },
    'OPP-0212': { pv: 'PV-0413', prod: 'Poste doble para señal 3,5 m', cant: 6, fam: 'poste', paso: 0, com: 'Lun 07/12', plan: 'Sáb 05/12', fin: 'Sáb 05/12', estado: 'En proceso', p: 20, r: 20, ent: 0 },
    'OPP-0213': { pv: 'PV-0414', prod: 'Poste metálico galvanizado 2,5 m', cant: 30, fam: 'poste', paso: 0, com: 'Vie 11/12', plan: 'Mié 09/12', fin: 'Mié 09/12', estado: 'Pendiente', p: 0, r: 0, ent: 0 }
  };

  // Bloques del programa: [área, día, O.P.P., actividad, horas, personas, extras]
  // extras: parte '1/3' (repartida en días), lote 'lote 1/2' (empieza con un lote), espera 'motivo'
  var B = [
    // Concreto · 4 personas
    ['con', 0, 'OPP-0206', 'Vaciado de hitos en molde', 10, 2, { parte: '1/3', u: 30 }],
    ['con', 0, 'OPP-0207', 'Encofrado y armado de canastilla de fierro', 12, 2],
    ['con', 0, 'OPP-0206', 'Habilitado de fierro corrugado', 8, 1],
    ['con', 1, 'OPP-0206', 'Vaciado de hitos en molde', 10, 2, { parte: '2/3', u: 30 }],
    ['con', 1, 'OPP-0207', 'Vaciado de delineadores', 9, 2, { lote: 'lote 1/2', u: 25 }],
    ['con', 1, 'OPP-0206', 'Desmoldado', 4, 1, { lote: 'lote 1/3', u: 30 }],
    ['con', 1, 'OPP-0206', 'Pulido y resanado de aristas', 7, 1, { lote: 'lote 1/3', u: 30 }],
    ['con', 2, 'OPP-0206', 'Vaciado de hitos en molde', 7, 2, { parte: '3/3', u: 20 }],
    ['con', 2, 'OPP-0207', 'Vaciado de delineadores', 9, 2, { lote: 'lote 2/2', u: 25 }],
    ['con', 2, 'OPP-0206', 'Desmoldado', 4, 1, { lote: 'lote 2/3', u: 30 }],
    ['con', 2, 'OPP-0207', 'Desmoldado', 3, 1, { lote: 'lote 1/2', u: 25 }],
    ['con', 2, 'OPP-0206', 'Pulido y resanado de aristas', 7, 1, { lote: 'lote 2/3', u: 30 }],
    ['con', 3, 'OPP-0206', 'Pintado de base blanca', 10, 2, { u: 50 }],
    ['con', 3, 'OPP-0207', 'Pulido y resanado', 8, 1],
    ['con', 3, 'OPP-0207', 'Desmoldado', 3, 1, { lote: 'lote 2/2', u: 25 }],
    ['con', 3, 'OPP-0206', 'Desmoldado y pulido del último lote', 8, 1, { lote: 'lote 3/3', u: 20 }],
    ['con', 4, 'OPP-0206', 'Rotulado de kilometraje y franjas reflectivas', 12, 2],
    ['con', 4, 'OPP-0207', 'Pintado de delineadores', 10, 2],
    ['con', 5, 'OPP-0206', 'Pintado de base blanca', 6, 2, { u: 30 }],

    // Carpintería metálica · 3 personas
    ['met', 0, 'OPP-0208', 'Corte, perforación y soldado de platina base', 12, 2],
    ['met', 0, 'OPP-0203', 'Corte de tubo y perforación para pernos', 4, 1],
    ['met', 0, 'OPP-0205', 'Corte de ángulos y platinas para estructura de soporte', 5, 1],
    ['met', 0, 'OPP-0212', 'Corte de tubo 3,5 m', 3, 1],
    ['met', 0, 'OPP-0210', 'Corte de tubo 3 m', 3, 1],
    ['met', 1, 'OPP-0208', 'Limpieza química y desengrase', 4, 1, { lote: 'lote 1/2' }],
    ['met', 1, 'OPP-0205', 'Armado y soldado del bastidor de la estructura', 8, 2],
    ['met', 1, 'OPP-0203', 'Soldado de platina base', 5, 1],
    ['met', 1, 'OPP-0210', 'Soldado de platina base', 3, 1],
    ['met', 1, 'OPP-0212', 'Soldado de brazo para señal doble', 4, 1],
    ['met', 2, 'OPP-0205', 'Soldado de anclajes y esmerilado de cordones', 9, 2],
    ['met', 2, 'OPP-0203', 'Limpieza química y desengrase', 3, 1],
    ['met', 2, 'OPP-0212', 'Limpieza química y desengrase', 2, 1],
    ['met', 2, 'OPP-0213', 'Corte de tubo y perforación para pernos', 8, 2],
    ['met', 3, 'OPP-0205', 'Prueba de montaje de estructura', 5, 1],
    ['met', 3, 'OPP-0210', 'Limpieza química y desengrase', 2, 1],
    ['met', 3, 'OPP-0213', 'Soldado de platina base y tapa', 12, 2],
    ['met', 4, 'OPP-0213', 'Limpieza química y desengrase', 4, 1],
    ['met', 4, 'OPP-0212', 'Retoque de soldadura', 2, 1],

    // Carpintería de madera · 2 personas
    ['mad', 1, 'OPP-0204', 'Habilitado y perforación del bastidor de madera para panel doble cara', 4, 1],
    ['mad', 2, 'OPP-0204', 'Armado de bastidor y fijación del panel', 6, 2],
    ['mad', 3, 'OPP-0211', 'Habilitado de bastidor 240 × 120 cm', 5, 1, { espera: 'Espera de O.P. o información' }],

    // Fibra de vidrio · 2 personas
    ['fib', 0, 'OPP-0205', 'Laminado de chaquetas de fibra para la estructura', 6, 2],
    ['fib', 0, 'OPP-0209', 'Corte de planchas de fibra 75 × 75 cm', 4, 1],
    ['fib', 1, 'OPP-0209', 'Lijado, perforado y biselado de bordes', 6, 1],
    ['fib', 1, 'OPP-0205', 'Curado y desmoldado de chaquetas', 3, 1],
    ['fib', 2, 'OPP-0209', 'Limpieza y preparación de superficie para lámina', 4, 1],
    ['fib', 3, 'OPP-0205', 'Forrado y lijado de la estructura', 10, 2, { tras: 'C. metálica · prueba de montaje' }],
    ['fib', 4, 'OPP-0205', 'Masillado y acabado', 6, 2],

    // Pintura · 2 personas (jueves sobrecargado: 29 h para 18 h)
    ['pin', 1, 'OPP-0208', 'Anticorrosivo', 4, 1, { lote: 'lote 1/2', u: 10 }],
    ['pin', 1, 'OPP-0208', 'Anticorrosivo', 4, 1, { lote: 'lote 2/2', u: 10 }],
    ['pin', 2, 'OPP-0203', 'Lijado de soldaduras y limpieza', 5, 1],
    ['pin', 2, 'OPP-0208', 'Lijado fino entre capas', 4, 1],
    ['pin', 2, 'OPP-0203', 'Anticorrosivo', 3, 1],
    ['pin', 3, 'OPP-0208', 'Base blanca, enmascarado de franjas y pintura negra', 14, 2],
    ['pin', 3, 'OPP-0203', 'Base blanca y franjas negras', 9, 2],
    ['pin', 3, 'OPP-0208', 'Acabado y retoque', 4, 1],
    ['pin', 3, 'OPP-0212', 'Anticorrosivo', 2, 1],
    ['pin', 4, 'OPP-0212', 'Base blanca y franjas negras', 5, 1],
    ['pin', 4, 'OPP-0210', 'Anticorrosivo y pintura negra', 3, 1, { espera: 'Falta de material' }],

    // Impresión · 1 persona (algunas por lote)
    ['imp', 0, 'OPP-0201', 'Impresión UV sobre lámina reflectiva', 0.8, 1, { lote: 'por lote', u: 20 }],
    ['imp', 0, 'OPP-0202', 'Impresión UV sobre lámina reflectiva', 0.6, 1, { lote: 'por lote' }],
    ['imp', 0, 'OPP-0204', 'Impresión y sobrelaminado de vinilo, dos caras', 1.5, 1],
    ['imp', 0, 'OPP-0209', 'Impresión UV sobre lámina reflectiva', 0.8, 1, { lote: 'por lote' }],
    ['imp', 0, 'OPP-0202', 'Sobrelaminado antigrafiti', 2, 1],
    ['imp', 1, 'OPP-0209', 'Sobrelaminado antigrafiti', 2.5, 1],
    ['imp', 1, 'OPP-0201', 'Sobrelaminado antigrafiti', 2, 1, { u: 20 }],
    ['imp', 1, 'OPP-0211', 'Prueba de color y montaje de arte', 2, 1, { espera: 'Espera de O.P. o información' }],
    ['imp', 2, 'OPP-0205', 'Ploteo y corte de vinilo para leyenda', 4, 1],
    ['imp', 2, 'OPP-0212', 'Impresión de vinilo para señal doble', 1.5, 1],
    ['imp', 3, 'OPP-0205', 'Ploteo, corte y depilado de vinilo reflectivo para leyenda y flechas', 6, 1],
    ['imp', 4, 'OPP-0205', 'Sobrelaminado', 2, 1],

    // Ensamble · 3 personas
    ['ens', 0, 'OPP-0202', 'Pegado de lámina reflectiva sobre plancha, perfilado de bordes y retiro de burbujas', 6, 2],
    ['ens', 0, 'OPP-0201', 'Pegado de lámina y perfilado de bordes', 5, 2, { u: 20 }],
    ['ens', 0, 'OPP-0201', 'Corte de lámina reflectiva', 1, 1, { lote: 'lote 1/2', u: 20 }],
    ['ens', 0, 'OPP-0202', 'Corte de lámina reflectiva', 1.2, 1],
    ['ens', 0, 'OPP-0204', 'Corte de lámina para panel ACP', 1, 1],
    ['ens', 1, 'OPP-0202', 'Remachado de abrazaderas', 4, 1],
    ['ens', 1, 'OPP-0209', 'Pegado de lámina y perfilado de bordes', 8, 2],
    ['ens', 1, 'OPP-0204', 'Pegado de vinilo en panel de aluminio compuesto, ambas caras', 4, 2],
    ['ens', 1, 'OPP-0201', 'Remachado de abrazaderas', 3, 1, { u: 20 }],
    ['ens', 1, 'OPP-0209', 'Corte de lámina reflectiva', 1.5, 1],
    ['ens', 2, 'OPP-0209', 'Remachado de abrazaderas', 5, 1],
    ['ens', 2, 'OPP-0202', 'Control de calidad y rotulado de lote', 2, 1],
    ['ens', 3, 'OPP-0204', 'Montaje del panel en el bastidor y colocación de abrazaderas', 5, 2, { tras: 'C. madera · armado de bastidor' }],
    ['ens', 3, 'OPP-0209', 'Control de calidad y rotulado de lote', 2, 1],
    ['ens', 4, 'OPP-0205', 'Pegado de vinilo y montaje del panel en la estructura', 8, 3],
    ['ens', 5, 'OPP-0205', 'Control final y ajuste de pernos', 3, 2],

    // Generales (embalaje) · 2 personas
    ['gen', 1, 'OPP-0198', 'Embalaje y paso a almacén (parcial 3)', 4, 2, { u: 40 }],
    ['gen', 2, 'OPP-0201', 'Embalaje y paso a almacén', 1.5, 1, { u: 20, entrega: true }],
    ['gen', 2, 'OPP-0202', 'Embalaje', 2, 1],
    ['gen', 3, 'OPP-0208', 'Embalaje y paso a almacén', 2, 1, { entrega: true }],
    ['gen', 3, 'OPP-0209', 'Embalaje', 2, 1],
    ['gen', 3, 'OPP-0202', 'Paso a almacén', 0.5, 1, { entrega: true }],
    ['gen', 4, 'OPP-0203', 'Embalaje y paso a almacén', 1.5, 1, { entrega: true }],
    ['gen', 4, 'OPP-0204', 'Embalaje con esquineros', 1, 1, { entrega: true }],
    ['gen', 5, 'OPP-0205', 'Embalaje y protección de la estructura', 2, 2],
    ['gen', 5, 'OPP-0212', 'Embalaje', 1, 1, { entrega: true }]
  ];

  var BLOQUES = B.map(function (b, i) {
    var o = b[6] || {};
    return { i: i, area: b[0], dia: b[1], opp: b[2], act: b[3], h: b[4], pers: b[5], parte: o.parte, lote: o.lote, espera: o.espera, u: o.u, tras: o.tras, entrega: o.entrega };
  });

  // Actividades que debieron terminar antes del corte y no están al 100 %
  var ATRASADAS = [
    { debio: 'Lun 12:30', opp: 'OPP-0202', act: 'Pegado de lámina reflectiva sobre plancha, perfilado de bordes y retiro de burbujas', area: 'Ensamble', pers: 2, h: 6, av: 75, sig: 'Ensamble · Remachado de abrazaderas' },
    { debio: 'Lun 16:10', opp: 'OPP-0205', act: 'Laminado de chaquetas de fibra para la estructura', area: 'Fibra de vidrio', pers: 2, h: 6, av: 50, sig: 'Fibra · Curado y desmoldado de chaquetas' },
    { debio: 'Lun 17:40', opp: 'OPP-0208', act: 'Corte, perforación y soldado de platina base', area: 'Carp. metálica', pers: 2, h: 12, av: 75, sig: 'C. metálica · Limpieza química (lote 2/2)' },
    { debio: 'Mar 10:00', opp: 'OPP-0208', act: 'Limpieza química y desengrase · lote 1/2', area: 'Carp. metálica', pers: 1, h: 4, av: 50, sig: 'Pintura · Anticorrosivo (lote 1/2)' },
    { debio: 'Mar 11:40', opp: 'OPP-0209', act: 'Sobrelaminado antigrafiti', area: 'Impresión', pers: 1, h: 2.5, av: 50, sig: 'Ensamble · Pegado de lámina y perfilado' },
    { debio: 'Mar 12:00', opp: 'OPP-0205', act: 'Armado y soldado del bastidor de la estructura', area: 'Carp. metálica', pers: 2, h: 8, av: 25, sig: 'C. metálica · Soldado de anclajes' },
    { debio: 'Mar 14:00', opp: 'OPP-0211', act: 'Prueba de color y montaje de arte', area: 'Impresión', pers: 1, h: 2, av: 0, espera: 'Espera de O.P. o información', sig: 'C. madera · Habilitado de bastidor' }
  ];

  var MOTIVOS = ['Falta de material', 'Espera de otra área', 'Espera de O.P. o información', 'Falla o mantenimiento de equipo', 'Falta de personal', 'Otro'];

  /* ================= CÁLCULOS ================= */

  function cap(area, dia) { return area.personas * DIAS[dia].h; }
  function areaPorId(id) { for (var i = 0; i < AREAS.length; i++) if (AREAS[i].id === id) return AREAS[i]; }
  function bloquesDe(areaId, dia) { return BLOQUES.filter(function (b) { return b.area === areaId && b.dia === dia; }); }
  function suma(arr, f) { return arr.reduce(function (s, x) { return s + f(x); }, 0); }
  function cargaH(areaId, dia) { return suma(bloquesDe(areaId, dia), function (b) { return b.h; }); }

  function fmt(n, dec) {
    if (dec === undefined) dec = 1;
    return n.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function fmtH(n) { return (Math.round(n * 10) / 10 === Math.round(n) ? fmt(n, 0) : fmt(n, 1)) + ' h'; }
  function pct(n) { return Math.round(n * 100) + ' %'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function spiOpp(o) { return o.p ? o.r / o.p : null; }
  function estado(spi, o) {
    if (o && o.espera) return { cls: 'espera', txt: 'en espera' };
    if (o && (o.estado === 'Entregado' || o.estado === 'Culminado')) return { cls: 'ok', txt: o.estado.toLowerCase() };
    if (spi === null) return { cls: 'neutro', txt: 'sin iniciar' };
    if (o && o.noCabe) return { cls: 'mal', txt: fmt(spi, 2) + ' · no cabe' };
    if (spi >= 0.95) return { cls: 'ok', txt: fmt(spi, 2) + ' · en plazo' };
    if (spi >= 0.90) return { cls: 'riesgo', txt: fmt(spi, 2) + ' · en riesgo' };
    return { cls: 'mal', txt: fmt(spi, 2) + ' · atrasado' };
  }
  function pill(e) { return '<span class="pill ' + e.cls + '">' + esc(e.txt) + '</span>'; }
  function cuadro(opp) { var c = PEDIDOS[OPPS[opp].pv].color; return '<span class="cuadro" style="background:' + c + '" aria-hidden="true"></span>'; }
  function enRiesgo(opp) { var o = OPPS[opp]; var e = estado(spiOpp(o), o); return e.cls === 'mal' || e.cls === 'riesgo' || e.cls === 'espera'; }

  function rutaHtml(opp, marcarPaso) {
    var o = OPPS[opp]; var pasos = RUTAS[o.fam].pasos;
    return '<span class="ruta">' + pasos.map(function (p, i) {
      var cls = i < o.paso ? 'hecho' : (i === o.paso && marcarPaso !== false ? 'actual' : '');
      return (i ? '<span class="fl" aria-hidden="true">→</span>' : '') + '<span class="paso ' + cls + '">' + esc(p) + '</span>';
    }).join('') + '</span>';
  }

  function bloqueHtml(b, extra) {
    var o = OPPS[b.opp], ped = PEDIDOS[o.pv];
    var tags = [];
    if (ped.prioridad === 'Alta') tags.push('<span class="tag alta">Alta</span>');
    if (b.pers > 1) tags.push('<span class="tag">' + b.pers + ' pers.</span>');
    if (b.lote) tags.push('<span class="tag lote">' + esc(b.lote) + '</span>');
    if (b.parte) tags.push('<span class="tag">' + esc(b.parte) + '</span>');
    if (b.entrega) tags.push('<span class="tag">entrega</span>');
    if (b.espera) tags.push('<span class="tag esp">En espera: ' + esc(b.espera.toLowerCase()) + '</span>');
    var cls = 'blq' + (b.espera ? ' espera' : '') + (ped.prioridad === 'Alta' ? ' alta-p' : '') + (extra || '');
    var titulo = b.opp + ' · ' + o.prod + ' · ' + b.act + ' · ' + fmtH(b.h) + (b.pers > 1 ? ' · ' + b.pers + ' personas' : '');
    return '<button type="button" class="' + cls + '" style="--c:' + ped.color + '" data-opp="' + b.opp + '" title="' + esc(titulo) + '">' +
      '<span class="l1"><span>' + b.opp + '</span><span class="h">' + fmtH(b.h) + '</span></span>' +
      '<span class="act">' + esc(b.act) + (b.u ? ' · ' + b.u + ' u' : '') + '</span>' +
      (tags.length ? '<span class="meta">' + tags.join('') + '</span>' : '') +
      '</button>';
  }

  function cargaHtml(h, c) {
    var p = h / c, sobre = p > 1.0001;
    var cls = sobre ? 'alerta' : (p >= 0.9 ? 'riesgo' : 'oscura');
    return '<div class="carga' + (sobre ? ' sobre' : '') + '"><div class="fila"><span>' + (sobre ? '⚠ ' : '') + 'Carga ' + pct(p) + '</span><span>' + fmtH(h) + ' / ' + fmtH(c) + '</span></div>' +
      '<span class="barra-avance ' + cls + '" role="img" aria-label="Carga ' + pct(p) + '"><i style="width:' + Math.min(100, p * 100) + '%"></i></span></div>';
  }

  /* ================= COMÚN ================= */

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function pestanas() {
    $$('[role="tablist"]').forEach(function (lista) {
      var tabs = $$('[role="tab"]', lista);
      tabs.forEach(function (t) {
        t.addEventListener('click', function () { activar(t); });
        t.addEventListener('keydown', function (e) {
          var i = tabs.indexOf(t);
          if (e.key === 'ArrowRight') { tabs[(i + 1) % tabs.length].focus(); activar(tabs[(i + 1) % tabs.length]); }
          if (e.key === 'ArrowLeft') { tabs[(i - 1 + tabs.length) % tabs.length].focus(); activar(tabs[(i - 1 + tabs.length) % tabs.length]); }
        });
      });
      function activar(t) {
        tabs.forEach(function (x) {
          var sel = x === t;
          x.setAttribute('aria-selected', sel ? 'true' : 'false');
          x.tabIndex = sel ? 0 : -1;
          document.getElementById(x.getAttribute('aria-controls')).hidden = !sel;
        });
      }
    });
  }

  var toastT;
  function toast(msg) {
    var t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 4200);
  }

  function dialogo(id, abrir) {
    var v = document.getElementById(id); v.hidden = !abrir;
    if (abrir) { var b = $('button', v); if (b) b.focus(); }
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') $$('.velo').forEach(function (v) { v.hidden = true; });
  });

  /* ================= PANTALLA 2: PROGRAMA ================= */

  function initPrograma() {
    var rej = $('#rejilla');
    var filtro = { area: '', pv: '', fam: '', riesgo: false };
    var abiertas = {};
    var VISIBLES = 2;

    function pasaFiltro(b) {
      var o = OPPS[b.opp];
      if (filtro.pv && o.pv !== filtro.pv) return false;
      if (filtro.fam && o.fam !== filtro.fam) return false;
      if (filtro.riesgo && !enRiesgo(b.opp)) return false;
      return true;
    }

    function pintar() {
      var html = '<div class="esq"><span class="etiqueta">Área · personas</span></div>';
      DIAS.forEach(function (d) {
        html += '<div class="cab-dia' + (d.hoy ? ' hoy' : '') + '"><b>' + d.corto + ' ' + d.fecha + (d.hoy ? ' · hoy' : '') + '</b><span>' + d.horario + ' · ' + d.h + ' h por persona</span></div>';
      });
      AREAS.forEach(function (a) {
        if (filtro.area && filtro.area !== a.id) return;
        html += '<div class="cab-area"><b>' + a.nombre + '</b><span>' + a.personas + ' personas' + (a.nota ? ' · ' + a.nota : '') + '</span></div>';
        DIAS.forEach(function (d) {
          var todos = bloquesDe(a.id, d.id), h = cargaH(a.id, d.id), c = cap(a, d.id);
          var bs = todos.filter(pasaFiltro);
          var clave = a.id + d.id, abierta = abiertas[clave];
          var sobre = h / c > 1.0001;
          html += '<div class="celda' + (d.hoy ? ' hoy' : '') + (sobre ? ' sobre' : '') + '">';
          if (!todos.length) html += '<span class="libre">Libre</span>';
          else if (!bs.length) html += '<span class="libre">Nada con este filtro</span>';
          bs.forEach(function (b, i) { if (abierta || i < VISIBLES) html += bloqueHtml(b); });
          if (bs.length > VISIBLES) html += '<button type="button" class="mas" data-celda="' + clave + '" aria-expanded="' + !!abierta + '">' + (abierta ? 'Ver menos' : '+ ' + (bs.length - VISIBLES) + ' más') + '</button>';
          if (todos.length) html += cargaHtml(h, c);
          html += '</div>';
        });
      });
      // Fila de horas extra, aparte de la capacidad
      html += '<div class="cab-area"><b>Horas extra</b><span>aparte de la capacidad</span></div>';
      DIAS.forEach(function (d) {
        html += '<div class="celda' + (d.hoy ? ' hoy' : '') + '" style="min-height:0">' + (d.id === 3 ? '<span class="tag alta" style="align-self:flex-start">Pintura: propuesta pendiente</span><span class="peq muted">Ver aviso arriba</span>' : '<span class="libre">—</span>') + '</div>';
      });
      rej.innerHTML = html;
    }

    rej.addEventListener('click', function (e) {
      var m = e.target.closest('.mas');
      if (m) { abiertas[m.dataset.celda] = !abiertas[m.dataset.celda]; pintar(); var nb = $('.mas[data-celda="' + m.dataset.celda + '"]', rej); if (nb) nb.focus(); return; }
      var b = e.target.closest('.blq');
      if (b) abrirPanel(b.dataset.opp);
    });

    $('#f-area').addEventListener('change', function (e) { filtro.area = e.target.value; pintar(); });
    $('#f-pv').addEventListener('change', function (e) { filtro.pv = e.target.value; pintar(); pintarPedidos(); });
    $('#f-fam').addEventListener('change', function (e) { filtro.fam = e.target.value; pintar(); pintarPedidos(); });
    $('#f-riesgo').addEventListener('click', function (e) {
      filtro.riesgo = !filtro.riesgo; e.currentTarget.setAttribute('aria-pressed', filtro.riesgo); pintar(); pintarPedidos();
    });
    $('#ver-todo').addEventListener('click', function () {
      var abrir = this.getAttribute('aria-pressed') !== 'true';
      this.setAttribute('aria-pressed', abrir);
      this.textContent = abrir ? 'Mostrar 2 por celda' : 'Mostrar todo';
      VISIBLES = abrir ? 99 : 2; abiertas = {}; pintar();
    });

    // Vista agrupada por pedido
    function pintarPedidos() {
      var tb = $('#tabla-pedidos tbody'), html = '';
      var porPv = {};
      Object.keys(OPPS).forEach(function (k) {
        var o = OPPS[k];
        if (o.estado === 'Entregado') return;
        if (filtro.pv && o.pv !== filtro.pv) return;
        if (filtro.fam && o.fam !== filtro.fam) return;
        if (filtro.riesgo && !enRiesgo(k)) return;
        (porPv[o.pv] = porPv[o.pv] || []).push(k);
      });
      var orden = Object.keys(porPv).sort(function (a, b) {
        var pa = PEDIDOS[a].prioridad === 'Alta' ? 0 : 1, pb = PEDIDOS[b].prioridad === 'Alta' ? 0 : 1;
        return pa - pb || a.localeCompare(b);
      });
      orden.forEach(function (pv) {
        var ped = PEDIDOS[pv];
        html += '<tr class="grupo"><td colspan="8"><span class="cuadro" style="background:' + ped.color + '"></span>' + pv + ' <span class="muted">· prioridad ' + ped.prioridad.toLowerCase() + ' · ' + porPv[pv].length + (porPv[pv].length > 1 ? ' líneas' : ' línea') + '</span>' + (ped.prioridad === 'Alta' ? ' <span class="tag alta">Alta</span>' : '') + '</td></tr>';
        porPv[pv].forEach(function (k) {
          var o = OPPS[k];
          html += '<tr' + (o.noCabe ? ' class="fila-alerta"' : '') + '><td class="nowrap"><button type="button" class="btn enlace peq" data-opp="' + k + '">' + k + '</button></td>' +
            '<td>' + esc(o.prod) + '</td>' +
            '<td>' + rutaHtml(k) + '</td>' +
            '<td class="num">' + o.cant + '</td>' +
            '<td class="nowrap">' + o.com + '</td>' +
            '<td class="nowrap">' + o.plan + '</td>' +
            '<td class="nowrap">' + (o.noCabe ? '<strong style="color:var(--rojo)">⚠ ' + o.fin + '</strong>' : o.fin) + '</td>' +
            '<td>' + pill(estado(spiOpp(o), o)) + '<div class="estado-opp">' + o.estado + (o.ent ? ' · entregado ' + o.ent + '/' + o.cant : '') + '</div></td></tr>';
        });
      });
      if (!orden.length) html = '<tr><td colspan="8" class="muted">Nada con este filtro.</td></tr>';
      tb.innerHTML = html;
    }
    $('#tabla-pedidos').addEventListener('click', function (e) { var b = e.target.closest('[data-opp]'); if (b) abrirPanel(b.dataset.opp); });

    // Panel lateral con el detalle de la O.P.P.
    function abrirPanel(opp) {
      var o = OPPS[opp], ped = PEDIDOS[o.pv];
      var acts = BLOQUES.filter(function (b) { return b.opp === opp; });
      var html = '<p class="etiqueta">' + o.pv + ' · prioridad ' + ped.prioridad.toLowerCase() + '</p>' +
        '<h2 style="display:flex;align-items:center">' + cuadro(opp) + opp + '</h2>' +
        '<p style="margin:4px 0 10px">' + esc(o.prod) + ' · <b>' + o.cant + ' u</b></p>' +
        '<p style="margin:0 0 10px">' + pill(estado(spiOpp(o), o)) + ' <span class="estado-opp">' + o.estado + '</span></p>' +
        '<p class="etiqueta">Ruta · ' + RUTAS[o.fam].nombre + '</p>' + rutaHtml(opp) +
        '<p class="peq muted" style="margin:6px 0 14px">Cada área empieza cuando la anterior de la ruta le entrega un lote; no importa el orden de las filas.</p>' +
        '<table class="t peq"><thead><tr><th>Fechas</th><th></th></tr></thead><tbody>' +
        '<tr><td>Comercial</td><td>' + o.com + '</td></tr><tr><td>Planeada</td><td>' + o.plan + '</td></tr><tr><td>Termina según programa</td><td>' + (o.noCabe ? '<b style="color:var(--rojo)">' + o.fin + '</b>' : o.fin) + '</td></tr>' +
        '<tr><td>Entregado a almacén</td><td>' + o.ent + ' de ' + o.cant + ' u</td></tr></tbody></table>' +
        '<p class="etiqueta" style="margin-top:14px">Actividades de esta semana (' + acts.length + ')</p><ul class="lista-act">' +
        acts.map(function (b) { return '<li><b>' + DIAS[b.dia].corto + ' ' + DIAS[b.dia].fecha + '</b> · ' + areaPorId(b.area).nombre + '<br>' + esc(b.act) + ' · ' + fmtH(b.h) + ' · ' + b.pers + (b.pers > 1 ? ' personas' : ' persona') + (b.espera ? ' · <b>en espera: ' + esc(b.espera.toLowerCase()) + '</b>' : '') + '</li>'; }).join('') + '</ul>' +
        (o.noCabe ? '<a class="btn primario" href="03-reprogramar.html">Resolver en Reprogramar</a>' : '<a class="btn" href="03-reprogramar.html">Reprogramar esta O.P.P.</a>');
      $('#panel-cuerpo').innerHTML = html;
      $('#panel').hidden = false;
      $('#panel-cerrar').focus();
    }
    $('#panel-cerrar').addEventListener('click', function () { $('#panel').hidden = true; });
    $('#panel').addEventListener('click', function (e) { if (e.target.id === 'panel') $('#panel').hidden = true; });

    pintar(); pintarPedidos();

    // Totales de la cabecera
    var tot = suma(BLOQUES, function (b) { return b.h; });
    var capT = suma(AREAS, function (a) { return a.personas * HORAS_SEMANA; });
    $('#tot-act').textContent = BLOQUES.length;
    $('#tot-h').textContent = fmtH(tot);
    $('#tot-cap').textContent = fmtH(capT);
  }

  /* ================= PANTALLA 3: REPROGRAMAR ================= */

  // Pintura · miércoles a viernes. Cada día: [O.P.P., actividad, horas, personas, marca]
  // marca: 'mov' = se movió de día; 'esp' = en espera
  var ESCENARIOS = {
    antes: [
      [['OPP-0203', 'Lijado de soldaduras y limpieza', 5, 1], ['OPP-0208', 'Lijado fino entre capas', 4, 1], ['OPP-0203', 'Anticorrosivo', 3, 1]],
      [['OPP-0208', 'Base blanca, enmascarado de franjas y pintura negra', 14, 2], ['OPP-0203', 'Base blanca y franjas negras', 9, 2], ['OPP-0208', 'Acabado y retoque', 4, 1], ['OPP-0212', 'Anticorrosivo', 2, 1]],
      [['OPP-0212', 'Base blanca y franjas negras', 5, 1], ['OPP-0210', 'Anticorrosivo y pintura negra', 3, 1, 'esp']]
    ],
    op1: {
      dias: [
        [['OPP-0208', 'Base blanca · lote 1/2 (ya tiene anticorrosivo)', 6, 2, 'mov'], ['OPP-0203', 'Lijado de soldaduras y limpieza', 5, 1], ['OPP-0208', 'Lijado fino entre capas', 4, 1], ['OPP-0203', 'Anticorrosivo', 3, 1]],
        [['OPP-0208', 'Base blanca lote 2/2, enmascarado y pintura negra', 8, 2], ['OPP-0203', 'Base blanca y franjas negras', 9, 2], ['OPP-0208', 'Acabado y retoque', 4, 1], ['OPP-0212', 'Anticorrosivo', 2, 1]],
        [['OPP-0212', 'Base blanca y franjas negras', 5, 1], ['OPP-0210', 'Anticorrosivo y pintura negra', 3, 1, 'esp']]
      ],
      extra: [0, 5, 0],
      resumen: { mueven: 1, extra: '5 h', tarde: 0, cuello: 'Ninguno' },
      cambios: [
        ['OPP-0208', 'Pintura', 'Base blanca · lote 1/2', 'Jue 03/12', 'Mié 02/12 (empieza con el lote 1)'],
        ['—', 'Pintura', 'Horas extra', '—', 'Jue 03/12: 2 personas × 2,5 h']
      ],
      atrasa: [],
      entregas: [
        ['OPP-0208', 'Jue 03/12', 'Vie 04/12 14:30', 'Jue 03/12 17:00', 'ok', 'a tiempo'],
        ['OPP-0203', 'Vie 04/12', 'Vie 04/12 11:00', 'Vie 04/12 11:00', 'neutro', 'sin cambio'],
        ['OPP-0212', 'Sáb 05/12', 'Sáb 05/12', 'Sáb 05/12', 'neutro', 'sin cambio']
      ],
      texto: 'Opción 1 · 1 actividad se adelanta y se piden 5 h extra en Pintura el jueves. Nadie se atrasa.'
    },
    op2: {
      dias: [
        [['OPP-0208', 'Base blanca · lote 1/2 (ya tiene anticorrosivo)', 6, 2, 'mov'], ['OPP-0203', 'Lijado de soldaduras y limpieza', 5, 1], ['OPP-0208', 'Lijado fino entre capas', 4, 1], ['OPP-0203', 'Anticorrosivo', 3, 1]],
        [['OPP-0208', 'Base blanca lote 2/2, enmascarado y pintura negra', 8, 2], ['OPP-0208', 'Acabado y retoque', 4, 1], ['OPP-0203', 'Base blanca y franjas negras · parte 1/2', 4, 2], ['OPP-0212', 'Anticorrosivo', 2, 1]],
        [['OPP-0203', 'Base blanca y franjas negras · parte 2/2', 5, 2, 'mov'], ['OPP-0212', 'Base blanca y franjas negras', 5, 1], ['OPP-0210', 'Anticorrosivo y pintura negra', 3, 1, 'esp']]
      ],
      extra: [0, 0, 0],
      resumen: { mueven: 3, extra: '0 h', tarde: 1, cuello: 'Pintura, vie' },
      cambios: [
        ['OPP-0208', 'Pintura', 'Base blanca · lote 1/2', 'Jue 03/12', 'Mié 02/12'],
        ['OPP-0203', 'Pintura', 'Base blanca y franjas (5 h de 9 h)', 'Jue 03/12', 'Vie 04/12 (partida en 2 días)'],
        ['OPP-0203', 'Generales', 'Embalaje y paso a almacén', 'Vie 04/12', 'Sáb 05/12']
      ],
      atrasa: ['OPP-0203 termina el sáb 05/12, un día después de su fecha comercial (vie 04/12). Se puede entregar en dos partes: 6 u el viernes y 6 u el sábado.'],
      entregas: [
        ['OPP-0208', 'Jue 03/12', 'Vie 04/12 14:30', 'Jue 03/12 17:00', 'ok', 'a tiempo'],
        ['OPP-0203', 'Vie 04/12', 'Vie 04/12 11:00', 'Sáb 05/12 10:00', 'mal', 'tarde 1 día'],
        ['OPP-0212', 'Sáb 05/12', 'Sáb 05/12', 'Sáb 05/12', 'neutro', 'sin cambio']
      ],
      texto: 'Opción 2 · 3 actividades se mueven, sin horas extra. OPP-0203 se atrasa 1 día.'
    },
    op3: {
      dias: [
        [['OPP-0203', 'Lijado de soldaduras y limpieza', 5, 1], ['OPP-0208', 'Lijado fino entre capas', 4, 1], ['OPP-0203', 'Anticorrosivo', 3, 1]],
        [['OPP-0203', 'Base blanca y franjas negras', 9, 2], ['OPP-0208', 'Base blanca y enmascarado de franjas', 9, 2]],
        [['OPP-0208', 'Pintura negra, acabado y retoque', 9, 2, 'mov'], ['OPP-0212', 'Anticorrosivo', 2, 1, 'mov'], ['OPP-0212', 'Base blanca y franjas negras', 5, 1]]
      ],
      extra: [0, 0, 0],
      resumen: { mueven: 4, extra: '0 h', tarde: 1, cuello: 'Pintura, jue y vie' },
      cambios: [
        ['OPP-0208', '—', 'Fecha planeada', 'Jue 03/12', 'Vie 04/12'],
        ['OPP-0208', 'Pintura', 'Pintura negra, acabado y retoque', 'Jue 03/12', 'Vie 04/12'],
        ['OPP-0212', 'Pintura', 'Anticorrosivo', 'Jue 03/12', 'Vie 04/12'],
        ['OPP-0210', 'Pintura', 'Anticorrosivo y pintura negra (en espera)', 'Vie 04/12', 'Sáb 05/12']
      ],
      atrasa: ['OPP-0208 se entrega el vie 04/12, un día después de lo que pidió el cliente. Hay que avisar a comercial.'],
      entregas: [
        ['OPP-0208', 'Jue 03/12', 'Vie 04/12 14:30', 'Vie 04/12 17:00', 'mal', 'tarde 1 día'],
        ['OPP-0203', 'Vie 04/12', 'Vie 04/12 11:00', 'Vie 04/12 11:00', 'neutro', 'sin cambio'],
        ['OPP-0210', 'Vie 04/12', 'Vie 04/12', 'Sáb 05/12', 'ok', 'a tiempo (comercial mar 08/12)']
      ],
      texto: 'Opción 3 · OPP-0208 pasa al viernes; 4 cambios, sin horas extra. OPP-0208 llega 1 día después de lo pedido.'
    }
  };
  var DIAS_AD = [2, 3, 4];

  function adCol(dias, extra) {
    return '<div class="ad-dias">' + dias.map(function (bs, i) {
      var d = DIAS[DIAS_AD[i]], c = 2 * d.h, h = suma(bs, function (b) { return b[2]; });
      var ex = extra ? extra[i] : 0;
      var cuerpo = bs.map(function (b) {
        var fake = { opp: b[0], act: b[1], h: b[2], pers: b[3], espera: b[4] === 'esp' ? 'Falta de material' : null };
        return bloqueHtml(fake, b[4] === 'mov' ? ' movido nuevo' : '');
      }).join('');
      var capTot = c + ex;
      return '<div class="ad-dia' + (h > capTot + 0.01 ? ' sobre' : '') + '"><b>' + d.corto + ' ' + d.fecha + '</b>' + cuerpo +
        (ex ? '<span class="ad-extra">+ ' + ex + ' h extra</span>' : '') +
        cargaHtml(h > capTot ? h : Math.min(h, c), c) + '</div>';
    }).join('') + '</div>';
  }

  function initReprogramar() {
    var antes = $('#ad-antes'), despues = $('#ad-despues');
    antes.innerHTML = adCol(ESCENARIOS.antes);

    function simular() {
      var op = ($('input[name="opcion"]:checked') || {}).value || 'op1';
      var e = ESCENARIOS[op];
      despues.innerHTML = adCol(e.dias, e.extra);
      $('#r-mueven').textContent = e.resumen.mueven;
      $('#r-extra').textContent = e.resumen.extra;
      $('#r-tarde').textContent = e.resumen.tarde;
      $('#r-cuello').textContent = e.resumen.cuello;
      $('#r-tarde-box').className = e.resumen.tarde ? 'pill mal' : 'pill ok';
      $('#r-tarde-box').textContent = e.resumen.tarde ? 'alguien se atrasa' : 'nadie se atrasa';
      $('#t-cambios tbody').innerHTML = e.cambios.map(function (c) {
        return '<tr><td class="nowrap">' + (c[0] !== '—' ? cuadro(c[0]) : '') + c[0] + '</td><td>' + c[1] + '</td><td>' + esc(c[2]) + '</td><td class="nowrap">' + c[3] + '</td><td>' + c[4] + '</td></tr>';
      }).join('');
      $('#atrasa').innerHTML = e.atrasa.length
        ? '<div class="aviso rojo" style="margin:0"><span class="ico" aria-hidden="true">!</span><div><h3>Qué se atrasa</h3>' + e.atrasa.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div></div>'
        : '<div class="aviso verde" style="margin:0"><span class="ico" aria-hidden="true">✓</span><div><h3>Qué se atrasa</h3><p>Nada. Todas las O.P.P. siguen dentro de su fecha planeada.</p></div></div>';
      $('#t-entregas tbody').innerHTML = e.entregas.map(function (r) {
        return '<tr><td class="nowrap">' + cuadro(r[0]) + r[0] + '</td><td class="nowrap">' + r[1] + '</td><td class="nowrap">' + r[2] + '</td><td class="nowrap"><b>' + r[3] + '</b></td><td><span class="pill ' + r[4] + '">' + r[5] + '</span></td></tr>';
      }).join('');
      $('#txt-confirmar').textContent = e.texto;
      $('#dlg-texto').textContent = e.texto;
      $('#dlg-lista').innerHTML = e.cambios.map(function (c) { return '<li>' + c[0] + ' · ' + esc(c[2]) + ': ' + c[3] + ' → ' + c[4] + '</li>'; }).join('');
    }
    $$('input[name="opcion"]').forEach(function (r) { r.addEventListener('change', simular); });
    $('#btn-simular').addEventListener('click', function () {
      var opp = $('#r-opp').value;
      if (opp !== 'OPP-0208') { $('#nota-opp').hidden = false; return; }
      $('#nota-opp').hidden = true;
      $('#resultado').hidden = false; simular();
      $('#resultado').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#btn-descartar').addEventListener('click', function () { $('#resultado').hidden = true; toast('Simulación descartada. El programa no cambió.'); });
    $('#btn-confirmar').addEventListener('click', function () { dialogo('dlg', true); });
    $('#dlg-cancelar').addEventListener('click', function () { dialogo('dlg', false); });
    $('#dlg-ok').addEventListener('click', function () {
      dialogo('dlg', false);
      $('#resultado').hidden = true;
      $('#aviso-urgente').className = 'aviso verde';
      $('#aviso-urgente').innerHTML = '<span class="ico" aria-hidden="true">✓</span><div><h3>Cambios aplicados</h3><p>' + esc($('#dlg-texto').textContent) + ' Rigen desde mañana, mié 02/12; la hoja de hoy no cambia. Queda en el registro de cambios: Supervisión, 01/12 15:42.</p></div>';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toast('Programa actualizado. Rige desde mañana mié 02/12.');
    });

    // Pestaña B: espera
    $('#btn-espera').addEventListener('click', function () {
      var mot = $('#e-motivo').value;
      if (!mot) { $('#e-error').hidden = false; $('#e-motivo').focus(); return; }
      $('#e-error').hidden = true;
      $('#e-efecto').hidden = false;
    });
    $('#e-motivo').addEventListener('change', function () { $('#e-otro').hidden = this.value !== 'Otro'; });
    $('#btn-espera-ok').addEventListener('click', function () {
      var tb = $('#t-esperas tbody'), tr = document.createElement('tr');
      tr.innerHTML = '<td>' + esc($('#e-motivo').value) + '</td><td class="nowrap">' + cuadro('OPP-0210') + 'OPP-0210 · Pintura</td><td>' + esc($('#e-detalle').value) + '</td><td class="nowrap">Mar 01/12</td><td class="num">0 h</td><td><button class="btn peq" type="button">Cerrar</button></td>';
      tr.style.background = 'var(--ambar-suave)';
      tb.insertBefore(tr, tb.firstChild);
      $('#e-efecto').hidden = true;
      toast('Espera registrada. ' + ($('#e-avisar').checked ? 'Se avisó a Compras y almacén.' : ''));
    });
    $('#t-esperas').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var tr = b.closest('tr'); tr.style.opacity = .5; b.outerHTML = '<span class="pill ok">cerrada</span>';
      toast('Espera cerrada. Se pedirá la fecha real de solución.');
    });

    // Si llega desde el aviso con una opción elegida
    var m = /op=(op[123])/.exec(location.search);
    if (m) { var r = $('input[value="' + m[1] + '"]'); if (r) r.checked = true; $('#resultado').hidden = false; simular(); }
    if (/simulado/.test(location.search)) { $('#resultado').hidden = false; simular(); }
  }

  /* ================= PANTALLA 6: TABLERO ================= */

  function initTablero() {
    // Plan por día y por área, a partir del mismo programa de la pantalla 1
    var planDia = DIAS.map(function (d) { return suma(BLOQUES.filter(function (b) { return b.dia === d.id; }), function (b) { return b.h; }); });
    var planSemana = suma(planDia, function (x) { return x; });
    var porArea = AREAS.map(function (a) {
      var semana = 0, pico = 0, picoDia = 0, alCorte = 0;
      DIAS.forEach(function (d) {
        var h = cargaH(a.id, d.id); semana += h;
        var p = h / cap(a, d.id); if (p > pico) { pico = p; picoDia = d.id; }
        if (d.id === 0) alCorte += h; if (d.id === 1) alCorte += h * FRACCION_CORTE;
      });
      var ganado = alCorte * a.spi;
      return { a: a, semana: semana, capSem: a.personas * HORAS_SEMANA, pico: pico, picoDia: picoDia, alCorte: alCorte, ganado: ganado, real: ganado / a.efic };
    });
    var pvCorte = suma(porArea, function (x) { return x.alCorte; });
    var ev = suma(porArea, function (x) { return x.ganado; });
    var real = suma(porArea, function (x) { return x.real; });
    var spi = ev / pvCorte;
    var evLun = planDia[0] * 0.93;

    // KPI
    var e = estado(spi);
    $('#k-spi').textContent = fmt(spi, 2);
    $('#k-spi-pill').innerHTML = pill(e);
    $('#k-spi-txt').textContent = 'Faltan ' + fmtH(pvCorte - ev) + ' de trabajo para estar al día con el plan.';
    $('#k-avance').textContent = Math.round(ev / planSemana * 100) + ' %';
    $('#k-avance-bar').style.width = (ev / planSemana * 100) + '%';
    $('#k-avance-txt').textContent = 'Plan al corte: ' + Math.round(pvCorte / planSemana * 100) + ' % de las ' + fmtH(planSemana) + ' de la semana';
    $('#k-plan').textContent = fmtH(pvCorte);
    $('#k-ev').textContent = fmtH(ev);
    $('#k-ev-txt').textContent = 'Diferencia: ' + fmtH(ev - pvCorte).replace('-', '−') + ' · horas reales registradas: ' + fmtH(real);
    $('#k-atr').textContent = ATRASADAS.length;
    $('#t-atr-n').textContent = ATRASADAS.length;

    // Gráfico planificado vs real acumulado
    grafico(planDia, evLun, ev);

    // Avance por pedido: datos comunes al gráfico y a la tabla
    var pvs = {};
    Object.keys(OPPS).forEach(function (k) { (pvs[OPPS[k].pv] = pvs[OPPS[k].pv] || []).push(k); });
    function spiPv(lista) {
      var p = 0, r = 0;
      lista.forEach(function (k) { var o = OPPS[k]; if (o.espera) return; p += o.p * o.cant; r += o.r * o.cant; });
      return p ? r / p : null;
    }
    function media(lista, campo) { return suma(lista, function (k) { return OPPS[k][campo]; }) / lista.length / 100; }
    function planHPv(lista) { return suma(BLOQUES.filter(function (b) { return lista.indexOf(b.opp) >= 0; }), function (b) { return b.h; }); }
    var peds = Object.keys(pvs).map(function (pv) {
      var lista = pvs[pv], s = spiPv(lista);
      var cerrado = lista.every(function (k) { return OPPS[k].estado === 'Entregado' || OPPS[k].estado === 'Culminado'; });
      var noCabe = lista.some(function (k) { return OPPS[k].noCabe; });
      var est = cerrado ? { cls: 'ok', txt: 'culminado' } : (noCabe ? { cls: 'mal', txt: fmt(s, 2) + ' · no cabe' } : (s === null ? { cls: 'neutro', txt: 'sin iniciar' } : estado(s)));
      var fin = lista.map(function (k) { return OPPS[k].fin; }).sort(ordenFecha).pop();
      return { pv: pv, lista: lista, ped: PEDIDOS[pv], s: s, av: media(lista, 'r'), plan: media(lista, 'p'), est: est, fin: fin, cerrado: cerrado };
    });
    var ORDEN = {
      spi: function (a, b) { return (a.s === null ? 9 : a.s) - (b.s === null ? 9 : b.s); },
      fin: function (a, b) { return ordenFecha(a.fin, b.fin) || ORDEN.spi(a, b); }
    };
    var modoOrden = 'spi';
    function ordenados() { return peds.slice().sort(ORDEN[modoOrden]); }
    function finTxt(x) { return x.cerrado ? 'Terminado' : x.fin; }

    // Tabla (vista alternativa)
    var tb = $('#t-pedidos tbody');
    function pintarTablaPedidos() {
      var html = '';
      ordenados().forEach(function (x) {
        var id = 'pv-' + x.pv;
        html += '<tr class="pv-fila' + (x.est.cls === 'mal' ? ' fila-alerta' : '') + '" data-fila-pv="' + x.pv + '"><td class="nowrap"><button type="button" class="btn enlace peq" aria-expanded="false" aria-controls="' + id + '" data-pv="' + x.pv + '">▸ <span class="cuadro" style="background:' + x.ped.color + '"></span>' + x.pv + '</button>' + (x.ped.prioridad === 'Alta' ? ' <span class="tag alta">Alta</span>' : '') + '</td>' +
          '<td class="num">' + x.lista.length + '</td>' +
          '<td class="num ocultar-tab">' + fmt(planHPv(x.lista), 1) + '</td>' +
          '<td><span class="barra-avance' + (x.est.cls === 'mal' ? ' alerta' : '') + '"><i style="width:' + x.av * 100 + '%"></i></span></td><td class="num">' + Math.round(x.av * 100) + ' %</td>' +
          '<td>' + pill(x.est) + '</td><td class="nowrap">' + finTxt(x) + '</td></tr>';
        x.lista.forEach(function (k) {
          var o = OPPS[k];
          html += '<tr class="sub ' + id + '" data-fila-pv="' + x.pv + '" hidden><td class="peq" style="padding-left:34px">' + k + '<br><span class="muted">' + esc(o.prod) + '</span></td><td class="num peq">' + o.cant + ' u</td><td class="num ocultar-tab peq">' + o.ent + ' entr.</td><td><span class="barra-avance"><i style="width:' + o.r + '%"></i></span></td><td class="num peq">' + o.r + ' %</td><td>' + pill(estado(spiOpp(o), o)) + '</td><td class="peq nowrap">' + o.fin + '</td></tr>';
        });
      });
      tb.innerHTML = html;
    }
    tb.addEventListener('click', function (ev2) {
      var b = ev2.target.closest('[data-pv]'); if (!b) return;
      var abierto = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', !abierto);
      b.firstChild.nodeValue = abierto ? '▸ ' : '▾ ';
      $$('.' + b.getAttribute('aria-controls')).forEach(function (r) { r.hidden = abierto; });
    });

    // Gráfico de barras horizontales: barra = avance real, marca = plan al corte
    var gp = $('#g-pedidos');
    gp.innerHTML = ordenados().map(function (x) {
      var id = 'gp-' + x.pv;
      var opps = x.lista.map(function (k) {
        var o = OPPS[k], e = estado(spiOpp(o), o);
        return '<li><span class="gp-opp-id">' + k + '<span class="muted">' + esc(o.prod) + '</span></span>' +
          '<span class="gp-pista mini"><i class="gp-real ' + e.cls + '" data-w="' + o.r + '"></i>' + (o.p ? '<b class="gp-plan" style="left:' + o.p + '%"></b>' : '') + '</span>' +
          '<span class="gp-val">' + o.r + ' %<span class="muted"> / ' + o.p + ' %</span></span>' + pill(e) + '</li>';
      }).join('');
      return '<div class="gp-fila" data-pv="' + x.pv + '">' +
        '<button type="button" class="gp-btn" aria-expanded="false" aria-controls="' + id + '" aria-label="' + x.pv + ': avance real ' + Math.round(x.av * 100) + ' %, plan al corte ' + Math.round(x.plan * 100) + ' %, ' + x.est.txt + '">' +
          '<span class="gp-nom"><span class="gp-l1"><span class="gp-car" aria-hidden="true">▸</span><span class="cuadro" style="background:' + x.ped.color + '"></span><b>' + x.pv + '</b>' + (x.ped.prioridad === 'Alta' ? '<span class="tag alta">Alta</span>' : '') + '</span>' +
          '<span class="gp-fin">' + x.lista.length + ' O.P.P. · ' + (x.cerrado ? 'terminado' : 'fin ' + x.fin.split(' ').slice(0, 2).join(' ').toLowerCase()) + '</span></span>' +
          '<span class="gp-barra"><span class="gp-pista"><i class="gp-real ' + x.est.cls + '" data-w="' + x.av * 100 + '"></i>' + (x.plan ? '<b class="gp-plan" style="left:' + x.plan * 100 + '%"></b>' : '') + '</span>' +
          '<span class="gp-txt"><b>' + Math.round(x.av * 100) + ' %</b> real · plan ' + Math.round(x.plan * 100) + ' %<span class="gp-area"></span></span></span>' +
          '<span class="gp-est">' + pill(x.est) + '</span>' +
        '</button>' +
        '<div class="gp-det" id="' + id + '"><div><ul class="gp-opps">' + opps + '</ul></div></div></div>';
    }).join('');
    crecer(gp);
    gp.addEventListener('click', function (ev2) {
      var b = ev2.target.closest('.gp-btn'); if (!b) return;
      var fila = b.parentNode, abierto = fila.classList.toggle('abierta');
      b.setAttribute('aria-expanded', abierto);
      if (abierto) crecer($('.gp-det', fila), true);
    });

    function ordenar(modo) {
      modoOrden = modo;
      var filas = $$('.gp-fila', gp), antes = {};
      filas.forEach(function (f) { antes[f.dataset.pv] = f.getBoundingClientRect().top; });
      ordenados().forEach(function (x) { gp.appendChild(gp.querySelector('[data-pv="' + x.pv + '"]')); });
      pintarTablaPedidos(); filtrarPedidos();
      if (sinMovimiento()) return;
      filas.forEach(function (f) {
        var d = antes[f.dataset.pv] - f.getBoundingClientRect().top;
        if (d) { f.style.transition = 'none'; f.style.transform = 'translateY(' + d + 'px)'; }
      });
      void gp.offsetHeight;
      filas.forEach(function (f) { f.style.transition = ''; f.style.transform = ''; });
    }
    $('#orden-pedidos').addEventListener('click', function (e) {
      var b = e.target.closest('[data-orden]'); if (!b) return;
      $$('[data-orden]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      ordenar(b.dataset.orden);
    });

    // Carga por área
    var porId = {}; porArea.forEach(function (x) { porId[x.a.id] = x; });
    var personasTot = suma(AREAS, function (a) { return a.personas; });
    function datoArea(x, dia) {
      var a = x.a, e = estado(a.spi);
      if (dia === 'sem') return { h: x.semana, c: x.capSem, capTxt: a.personas + ' pers. × ' + HORAS_SEMANA + ' h', real: x.real, realTxt: 'hasta el corte', est: e, empezado: true };
      var d = DIAS[dia], h = cargaH(a.id, dia);
      var real = dia === 0 ? h * a.spi / a.efic : (dia === 1 ? h * FRACCION_CORTE * a.spi / a.efic : null);
      return { h: h, c: cap(a, dia), capTxt: a.personas + ' pers. × ' + d.h + ' h', real: real, realTxt: dia === 1 ? 'hasta las 15:40' : '', est: e, empezado: dia <= 1 };
    }
    function nombreDia(dia) { return dia === 'sem' ? 'Semana 49' : DIAS[dia].corto + ' ' + DIAS[dia].fecha; }
    var MAX = 1.8, ga = $('#g-areas'), diaSel = 'sem', areaSel = null;
    $('.ga-ejes', ga).innerHTML = [0, 0.5, 1, 1.5].map(function (v) {
      return '<span class="ga-linea' + (v === 1 ? ' cien' : '') + '" style="bottom:' + v / MAX * 100 + '%"><em>' + (v === 1 ? '100 %' : Math.round(v * 100) + ' %') + '</em></span>';
    }).join('');
    $('.ga-cols', ga).innerHTML = AREAS.map(function (a) {
      return '<button type="button" class="ga-col" data-area="' + a.id + '">' +
        '<span class="ga-zona"><span class="ga-barra" style="height:0"><span class="ga-exceso"></span><span class="ga-val"></span></span></span>' +
        '<span class="ga-nom">' + a.nombre + '<span class="muted">' + a.personas + ' pers.</span></span></button>';
    }).join('');
    var sobreDia = DIAS.map(function (d) { return AREAS.some(function (a) { return cargaH(a.id, d.id) > cap(a, d.id) + 0.01; }); });
    $('#dias-carga').innerHTML = '<span class="seg-et">Ver</span>' + ['sem'].concat(DIAS.map(function (d) { return d.id; })).map(function (dia) {
      var t = dia === 'sem' ? 'Semana' : DIAS[dia].corto;
      var marca = dia !== 'sem' && sobreDia[dia] ? '<span class="seg-alerta" title="Algún área pasa del 100 %">!</span>' : '';
      return '<button type="button" data-dia="' + dia + '" aria-pressed="' + (dia === 'sem') + '"' + (dia !== 'sem' ? ' title="' + DIAS[dia].corto + ' ' + DIAS[dia].fecha + (DIAS[dia].hoy ? ' · hoy' : '') + '"' : '') + '>' + t + marca + '</button>';
    }).join('');

    // Mapa de calor (vista «Semana»): filas = áreas, columnas = días + semana
    var mapa = $('#g-mapa'), mcTip = $('#mc-tip');
    function nivel(h, c) { var p = c ? h / c : 0; return !h ? 'c0' : p > 1.0001 ? 'c3' : p > 0.85 ? 'c2' : 'c1'; }
    $('thead', mapa).innerHTML = '<tr><th scope="col" class="mc-area">Área</th>' + DIAS.map(function (d) {
      return '<th scope="col"' + (d.hoy ? ' class="hoy"' : '') + '>' + d.corto + '<span>' + (d.hoy ? 'hoy' : d.fecha) + '</span></th>';
    }).join('') + '<th scope="col" class="mc-sem">Semana<span>promedio</span></th></tr>';
    $('tbody', mapa).innerHTML = porArea.map(function (x, fi) {
      var a = x.a, uso = x.semana / x.capSem, pico = x.pico > 1.0001;
      return '<tr data-area="' + a.id + '"><th scope="row" class="mc-area">' + a.nombre + '<span>' + a.personas + ' pers.</span></th>' + DIAS.map(function (d) {
        var h = cargaH(a.id, d.id), c = cap(a, d.id), p = h / c, n = nivel(h, c);
        var txt = h ? (n === 'c3' ? '⚠ ' : '') + pct(p) : '—';
        return '<td><button type="button" class="mc-celda ' + n + '" data-area="' + a.id + '" data-dia="' + d.id + '" style="--i:' + (fi + d.id) + ';--p:' + Math.min(p, 1).toFixed(2) + '"' +
          ' aria-label="' + a.nombre + ', ' + d.corto + ' ' + d.fecha + ': ' + (h ? pct(p) + ' de la capacidad, ' + fmtH(h) + ' de ' + fmtH(c) : 'sin carga') + '. Ver barras de ese día">' +
          '<b>' + txt + '</b>' + (h ? '<small>' + fmt(h, h % 1 ? 1 : 0) + '/' + c + ' h</small>' : '') + '</button></td>';
      }).join('') +
        '<td><button type="button" class="mc-celda mc-sem ' + nivel(x.semana, x.capSem) + (pico ? ' pico' : '') + '" data-area="' + a.id + '" data-dia="sem" style="--i:' + (fi + 6) + ';--p:' + Math.min(uso, 1).toFixed(2) + '"' +
        ' aria-label="' + a.nombre + ', semana: ' + pct(uso) + ' de promedio' + (pico ? '; el ' + DIAS[x.picoDia].corto.toLowerCase() + ' llega al ' + pct(x.pico) : '') + '">' +
        '<b>' + pct(uso) + '</b>' + (pico ? '<small class="mc-pico">⚠ ' + DIAS[x.picoDia].corto.toLowerCase() + ' ' + pct(x.pico) + '</small>' : '<small>pico ' + pct(x.pico) + '</small>') + '</button></td></tr>';
    }).join('');

    function mostrarTipMapa(cel) {
      var x = porId[cel.dataset.area], a = x.a, dia = cel.dataset.dia, h, c, capTxt, extra = '';
      if (dia === 'sem') { h = x.semana; c = x.capSem; capTxt = a.personas + ' pers. × ' + HORAS_SEMANA + ' h'; }
      else { dia = +dia; h = cargaH(a.id, dia); c = cap(a, dia); capTxt = a.personas + ' pers. × ' + DIAS[dia].h + ' h · ' + DIAS[dia].horario; }
      var p = h / c, sobre = p > 1.0001;
      if (dia === 'sem' && x.pico > 1.0001) extra = '<dt>Pico</dt><dd class="rojo">⚠ ' + DIAS[x.picoDia].corto + ' ' + DIAS[x.picoDia].fecha + ' · ' + pct(x.pico) + '</dd>';
      mcTip.innerHTML = '<b class="tip-t">' + a.nombre + ' · ' + (dia === 'sem' ? 'Semana 49' : DIAS[dia].corto + ' ' + DIAS[dia].fecha) + '</b>' +
        '<dl><dt>Horas planificadas</dt><dd>' + fmtH(h) + '</dd>' +
        '<dt>Capacidad</dt><dd>' + fmtH(c) + ' <span class="muted">(' + capTxt + ')</span></dd>' +
        '<dt>Uso</dt><dd' + (sobre ? ' class="rojo"' : '') + '>' + (sobre ? '⚠ ' : '') + pct(p) + '</dd>' +
        (sobre ? '<dt>Faltan</dt><dd class="rojo">' + fmtH(h - c) + '</dd>' : '<dt>Horas libres</dt><dd class="verde">' + fmtH(c - h) + '</dd>') + extra + '</dl>' +
        (dia === 'sem' ? '' : '<span class="tip-pie">Clic: ver barras del ' + DIAS[dia].corto.toLowerCase() + '</span>');
      mcTip.hidden = false;
      var rc = cel.getBoundingClientRect(), rm = mapa.getBoundingClientRect(), tw = mcTip.offsetWidth, th = mcTip.offsetHeight;
      var izq = rc.left - rm.left + rc.width / 2 - tw / 2;
      mcTip.style.left = Math.max(0, Math.min(rm.width - tw, izq)) + 'px';
      var arriba = rc.top - rm.top - th - 8;
      mcTip.style.top = (arriba >= 0 ? arriba : rc.bottom - rm.top + 8) + 'px';
    }
    function ocultarTipMapa() { mcTip.hidden = true; }
    mapa.addEventListener('mouseover', function (e) { var c = e.target.closest('.mc-celda'); if (c) mostrarTipMapa(c); });
    mapa.addEventListener('mouseleave', ocultarTipMapa);
    mapa.addEventListener('focusin', function (e) { var c = e.target.closest('.mc-celda'); if (c) mostrarTipMapa(c); });
    mapa.addEventListener('focusout', function (e) { if (!mapa.contains(e.relatedTarget)) ocultarTipMapa(); });
    mapa.addEventListener('click', function (e) {
      var c = e.target.closest('.mc-celda'); if (!c) return;
      ocultarTipMapa();
      if (c.dataset.dia === 'sem') { seleccionarArea(areaSel === c.dataset.area ? null : c.dataset.area); return; }
      areaSel = c.dataset.area;   // se fija antes de cambiar de día para que el filtro use ese día
      elegirDia(c.dataset.dia);
      seleccionarArea(c.dataset.area);
    });

    // Cambio suave entre el mapa (Semana) y las barras (un día)
    var vistaActual = null;
    function cambiarVista() {
      var vista = diaSel === 'sem' ? 'mapa' : 'barras';
      $$('[data-ley]').forEach(function (l) { l.hidden = l.dataset.ley !== vista; });
      if (vista === vistaActual) return false;
      vistaActual = vista;
      var entra = vista === 'mapa' ? mapa : ga, sale = vista === 'mapa' ? ga : mapa;
      sale.hidden = true; sale.classList.remove('entra');
      entra.hidden = false;
      if (vista === 'barras') $$('.ga-barra', ga).forEach(function (b) { b.style.height = '0'; });
      entra.classList.remove('entra'); void entra.offsetWidth; entra.classList.add('entra');
      return vista === 'barras';   // las barras crecen desde 0 en el siguiente cuadro
    }

    function pintarAreas() {
      if (cambiarVista()) { requestAnimationFrame(function () { requestAnimationFrame(pintarAreas); }); return; }
      var totH = 0, totC = 0;
      $$('.ga-col', ga).forEach(function (col) {
        var x = porId[col.dataset.area], d = datoArea(x, diaSel), p = d.c ? d.h / d.c : 0;
        totH += d.h; totC += d.c;
        var sobre = p > 1.0001, cls = sobre ? 'mal' : d.est.cls;
        var barra = $('.ga-barra', col);
        barra.className = 'ga-barra ' + cls + (d.h ? '' : ' vacia');
        barra.style.height = Math.min(p, MAX) / MAX * 100 + '%';
        $('.ga-exceso', col).style.height = sobre ? (1 - 1 / p) * 100 + '%' : '0';
        $('.ga-val', col).textContent = (sobre ? '⚠ ' : '') + pct(p);
        col.classList.toggle('sobre', sobre);
        col.setAttribute('aria-label', x.a.nombre + ', ' + nombreDia(diaSel) + ': ' + pct(p) + ' de la capacidad, ' + fmtH(d.h) + ' de ' + fmtH(d.c) + (areaSel === x.a.id ? '. Seleccionada' : ''));
      });
      $('#ga-total').innerHTML = '<b>' + nombreDia(diaSel) + (diaSel !== 'sem' && DIAS[diaSel].hoy ? ' (hoy)' : '') + ':</b> ' + fmtH(totH) + ' planificadas de ' + fmtH(totC) + ' de capacidad (' + pct(totH / totC) + ') · ' + personasTot + ' personas × ' + (diaSel === 'sem' ? HORAS_SEMANA : DIAS[diaSel].h) + ' h';
      $$('#alertas-area .aviso').forEach(function (al) { al.classList.toggle('destacada', al.dataset.dia === String(diaSel)); });
      if (tipCol) mostrarTip(tipCol);
    }

    var tip = $('#ga-tip'), tipCol = null;
    function mostrarTip(col) {
      tipCol = col;
      var x = porId[col.dataset.area], d = datoArea(x, diaSel), p = d.c ? d.h / d.c : 0;
      var cumpl = d.empezado ? pill(d.est) : '<span class="pill neutro">aún no empieza</span>';
      tip.innerHTML = '<b class="tip-t">' + x.a.nombre + ' · ' + nombreDia(diaSel) + '</b>' +
        '<dl><dt>Horas planificadas</dt><dd>' + fmtH(d.h) + '</dd>' +
        '<dt>Capacidad</dt><dd>' + fmtH(d.c) + ' <span class="muted">(' + d.capTxt + ')</span></dd>' +
        '<dt>Uso</dt><dd' + (p > 1.0001 ? ' class="rojo"' : '') + '>' + pct(p) + (p > 1.0001 ? ' · faltan ' + fmtH(d.h - d.c) : '') + '</dd>' +
        '<dt>Horas reales</dt><dd>' + (d.real === null ? '<span class="muted">—</span>' : fmtH(d.real) + (d.realTxt ? ' <span class="muted">(' + d.realTxt + ')</span>' : '')) + '</dd>' +
        '<dt>Cumplimiento</dt><dd>' + cumpl + '</dd></dl>';
      tip.hidden = false;
      var rc = col.getBoundingClientRect(), rg = ga.getBoundingClientRect(), tw = tip.offsetWidth;
      var izq = rc.right - rg.left + 6;
      if (izq + tw > rg.width) izq = rc.left - rg.left - tw - 6;
      tip.style.left = Math.max(0, izq) + 'px';
    }
    function ocultarTip() { tipCol = null; tip.hidden = true; }
    ga.addEventListener('mouseover', function (e) { var c = e.target.closest('.ga-col'); if (c && c !== tipCol) mostrarTip(c); });
    ga.addEventListener('mouseleave', ocultarTip);
    ga.addEventListener('focusin', function (e) { var c = e.target.closest('.ga-col'); if (c) mostrarTip(c); });
    ga.addEventListener('focusout', function (e) { if (!ga.contains(e.relatedTarget)) ocultarTip(); });
    ga.addEventListener('click', function (e) {
      var c = e.target.closest('.ga-col'); if (!c) return;
      seleccionarArea(areaSel === c.dataset.area ? null : c.dataset.area);
      mostrarTip(c);
    });
    document.addEventListener('click', function (e) { if (!ga.contains(e.target)) ocultarTip(); });

    function seleccionarArea(id) {
      areaSel = id;
      ga.classList.toggle('con-sel', !!id);
      $$('.ga-col', ga).forEach(function (c) { var s = c.dataset.area === id; c.classList.toggle('sel', s); c.setAttribute('aria-pressed', s); });
      mapa.classList.toggle('con-sel', !!id);
      $$('tbody tr', mapa).forEach(function (r) { r.classList.toggle('sel', r.dataset.area === id); });
      pintarAreas(); filtrarPedidos();
    }
    function filtrarPedidos() {
      var info = $('#filtro-pedidos');
      $$('.gp-fila, #t-pedidos tbody tr').forEach(function (f) { f.classList.remove('coincide', 'atenuada'); });
      $$('.gp-area', gp).forEach(function (s) { s.textContent = ''; });
      gp.classList.toggle('filtrando', !!areaSel);
      if (!areaSel) { info.hidden = true; return; }
      var a = areaPorId(areaSel), n = 0;
      peds.forEach(function (x) {
        var h = suma(BLOQUES.filter(function (b) { return b.area === areaSel && (diaSel === 'sem' || b.dia === diaSel) && x.lista.indexOf(b.opp) >= 0; }), function (b) { return b.h; });
        if (h) { n++; $('[data-pv="' + x.pv + '"] .gp-area', gp).textContent = ' · ' + fmtH(h) + ' en ' + a.nombre; }
        $('[data-pv="' + x.pv + '"]', gp).classList.add(h ? 'coincide' : 'atenuada');
        $$('#t-pedidos tbody tr[data-fila-pv="' + x.pv + '"]').forEach(function (r) { r.classList.add(h ? 'coincide' : 'atenuada'); });
      });
      $('#filtro-txt').innerHTML = '<span class="cuadro-area" aria-hidden="true"></span><b>' + a.nombre + '</b> · ' + (diaSel === 'sem' ? 'semana' : DIAS[diaSel].corto.toLowerCase() + ' ' + DIAS[diaSel].fecha) + ': ' + (n ? n + (n === 1 ? ' pedido tiene' : ' pedidos tienen') + ' trabajo aquí' : 'sin pedidos ese día');
      info.hidden = false;
    }
    $('#filtro-quitar').addEventListener('click', function () { seleccionarArea(null); });
    function elegirDia(valor) {
      $$('[data-dia]', $('#dias-carga')).forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.dia === String(valor) ? 'true' : 'false'); });
      diaSel = valor === 'sem' ? 'sem' : +valor;
      pintarAreas(); filtrarPedidos();
    }
    $('#dias-carga').addEventListener('click', function (e) {
      var b = e.target.closest('[data-dia]'); if (b) elegirDia(b.dataset.dia);
    });

    // Tabla de carga (vista alternativa)
    var ta = $('#t-areas tbody'), alertas = [];
    ta.innerHTML = porArea.map(function (x) {
      var uso = x.semana / x.capSem, sobre = x.pico > 1.0001, s = x.a.spi;
      if (sobre) alertas.push(x);
      return '<tr' + (sobre ? ' class="fila-alerta"' : '') + '><td><b>' + x.a.nombre + '</b> <span class="muted peq">· ' + x.a.personas + ' pers.</span></td>' +
        '<td class="num">' + fmt(x.semana, 1) + '</td>' +
        '<td><span class="barra-avance oscura"><i style="width:' + Math.min(100, uso * 100) + '%"></i></span></td><td class="num">' + pct(uso) + '</td>' +
        '<td class="nowrap">' + (sobre ? '<strong style="color:var(--rojo)">⚠ ' + pct(x.pico) + ' · ' + DIAS[x.picoDia].corto + '</strong>' : '<span class="muted">' + pct(x.pico) + ' · ' + DIAS[x.picoDia].corto + '</span>') + '</td>' +
        '<td class="num ocultar-tab">' + fmt(x.real, 1) + '</td>' +
        '<td>' + pill(estado(s)) + '</td></tr>';
    }).join('');
    $('#alertas-area').innerHTML = alertas.map(function (x) {
      var d = DIAS[x.picoDia], h = cargaH(x.a.id, x.picoDia), c = cap(x.a, x.picoDia);
      return '<div class="aviso rojo" data-dia="' + x.picoDia + '" style="margin:12px 0 0"><span class="ico" aria-hidden="true">!</span><div><h3>' + x.a.nombre + ' al ' + pct(h / c) + ' el ' + d.corto.toLowerCase() + ' ' + d.fecha + '</h3>' +
        '<p>Necesita ' + fmtH(h) + ' y tiene ' + fmtH(c) + ' (' + x.a.personas + ' personas × ' + d.h + ' h). Faltan ' + fmtH(h - c) + '.</p>' +
        '<p><b>Sugerencia:</b> adelantar 6 h al miércoles (tiene horas libres) y pedir 5 h extra el jueves; o mover la fecha planeada de OPP-0208 al viernes.</p>' +
        '<a class="btn primario peq" href="03-reprogramar.html?op=op1">Simular en Reprogramar</a></div></div>';
    }).join('');

    // Conmutador Gráfico / Tabla de cada sección
    $$('[data-vista-de]').forEach(function (grp) {
      grp.addEventListener('click', function (e) {
        var b = e.target.closest('[data-vista]'); if (!b) return;
        $$('[data-vista]', grp).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        $$('[data-panel]', document.getElementById(grp.dataset.vistaDe)).forEach(function (p) { p.hidden = p.dataset.panel !== b.dataset.vista; });
        if (b.dataset.vista === 'grafico') { if (grp.dataset.vistaDe === 'sec-areas') { $$('.ga-barra', ga).forEach(function (x) { x.style.height = '0'; }); requestAnimationFrame(function () { requestAnimationFrame(pintarAreas); }); } else crecer(gp, false, true); }
      });
    });

    pintarTablaPedidos();
    // Para presentar y para las capturas: ?dia=3 (jueves), ?area=pin, ?orden=fin, ?abrir=PV-0412, ?vista=tabla
    var q = location.search;
    var mDia = /dia=(\d)/.exec(q); if (mDia) { var bd = $('[data-dia="' + mDia[1] + '"]', $('#dias-carga')); if (bd) bd.click(); }
    requestAnimationFrame(function () { requestAnimationFrame(pintarAreas); });
    var mArea = /area=(\w+)/.exec(q); if (mArea && porId[mArea[1]]) seleccionarArea(mArea[1]);
    if (/orden=fin/.test(q)) $('[data-orden="fin"]').click();
    var mAbrir = /abrir=(PV-\d+)/.exec(q); if (mAbrir) { var fa = $('[data-pv="' + mAbrir[1] + '"] .gp-btn', gp); if (fa) fa.click(); }
    if (/vista=tabla/.test(q)) $$('[data-vista="tabla"]').forEach(function (b) { b.click(); });

    // Atrasadas al corte, con registro de avance en la misma fila
    var tt = $('#t-atrasadas tbody');
    tt.innerHTML = ATRASADAS.map(function (a, i) {
      var opts = [0, 25, 50, 75, 100].map(function (p) { return '<option' + (p === a.av ? ' selected' : '') + '>' + p + ' %</option>'; }).join('');
      var mot = '<option value="">Sin espera</option>' + MOTIVOS.map(function (m) { return '<option' + (m === a.espera ? ' selected' : '') + '>' + m + '</option>'; }).join('');
      return '<tr data-i="' + i + '"><td class="nowrap"><b>' + a.debio + '</b></td>' +
        '<td class="nowrap">' + cuadro(a.opp) + a.opp + '</td>' +
        '<td class="act">' + esc(a.act) + '<span class="bloquea">Sigue en la ruta: ' + esc(a.sig) + '</span></td>' +
        '<td>' + a.area + '</td>' +
        '<td class="num">' + a.pers + '</td>' +
        '<td class="num">' + fmt(a.h, 1) + '</td>' +
        '<td><div class="reg">' +
        '<label class="sr" for="av' + i + '">Avance</label><select id="av' + i + '">' + opts + '</select>' +
        '<label class="sr" for="hr' + i + '">Horas reales</label><input id="hr' + i + '" type="text" inputmode="decimal" placeholder="h reales">' +
        '<label class="sr" for="mo' + i + '">Espera</label><select class="motivo" id="mo' + i + '">' + mot + '</select>' +
        '<button type="button" class="btn primario peq">Guardar</button></div></td></tr>';
    }).join('');
    tt.addEventListener('click', function (ev3) {
      var b = ev3.target.closest('button'); if (!b) return;
      var tr = b.closest('tr'), i = tr.dataset.i, a = ATRASADAS[i];
      var av = parseInt($('#av' + i).value, 10);
      tr.classList.add('guardada');
      b.outerHTML = '<span class="pill ok">guardado 15:42</span>';
      toast(a.opp + ' · ' + a.act.split(' · ')[0] + ': avance ' + av + ' % guardado.' + (av === 100 ? ' Sale de atrasadas en el próximo corte.' : ''));
    });
  }

  // Animaciones: respetan «reducir movimiento» del sistema
  function sinMovimiento() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  // Hace crecer desde 0 las barras con data-w (porcentaje)
  function crecer(raiz, soloSiVacias, desdeCero) {
    var barras = $$('[data-w]', raiz);
    if (desdeCero) barras.forEach(function (b) { b.style.width = '0'; });
    barras = barras.filter(function (b) { return !soloSiVacias || !b.style.width || b.style.width === '0px'; });
    if (sinMovimiento()) { barras.forEach(function (b) { b.style.width = b.dataset.w + '%'; }); return; }
    requestAnimationFrame(function () { requestAnimationFrame(function () { barras.forEach(function (b) { b.style.width = b.dataset.w + '%'; }); }); });
  }

  function ordenFecha(a, b) {
    function v(s) { var m = /(\d\d)\/(\d\d)/.exec(s); return m ? (+m[2]) * 100 + (+m[1]) : 0; }
    return v(a) - v(b);
  }

  function grafico(planDia, evLun, ev) {
    var svg = $('#grafico');
    var W = 1000, H = 300, L = 56, R = 150, T = 16, Bm = 36;
    var acum = [0], s = 0; planDia.forEach(function (h) { s += h; acum.push(s); });
    var max = Math.ceil(s / 100) * 100;
    var paso = max <= 400 ? 100 : 200;
    var x = function (i) { return L + (W - L - R) * i / DIAS.length; };
    var y = function (v) { return T + (H - T - Bm) * (1 - v / max); };
    var g = '';
    // eje Y: pocas marcas
    for (var v = 0; v <= max; v += paso) {
      g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#E2E2E0" />';
      g += '<text x="' + (L - 10) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="13" fill="#4A4A49">' + v + ' h</text>';
    }
    // días
    DIAS.forEach(function (d, i) {
      g += '<line x1="' + x(i) + '" x2="' + x(i) + '" y1="' + T + '" y2="' + (H - Bm) + '" stroke="#EEEEEC" />';
      g += '<text x="' + ((x(i) + x(i + 1)) / 2) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="13" fill="' + (d.hoy ? '#111' : '#4A4A49') + '" font-weight="' + (d.hoy ? 700 : 400) + '">' + d.corto + ' ' + d.fecha + (d.hoy ? ' · hoy' : '') + '</text>';
    });
    // corte
    var xc = x(1 + FRACCION_CORTE);
    g += '<line x1="' + xc + '" x2="' + xc + '" y1="' + T + '" y2="' + (H - Bm) + '" stroke="#111" stroke-dasharray="4 4" />';
    g += '<rect x="' + (xc - 44) + '" y="' + T + '" width="88" height="20" rx="3" fill="#111" /><text x="' + xc + '" y="' + (T + 14) + '" text-anchor="middle" font-size="12" fill="#FFCD57" font-weight="700">Corte 15:40</text>';
    // planificado acumulado: crece día a día
    var pts = acum.map(function (v, i) { return x(i) + ',' + y(v); }).join(' ');
    g += '<polyline points="' + pts + '" fill="none" stroke="#3A3A3A" stroke-width="3" stroke-linejoin="round" />';
    acum.forEach(function (v, i) { if (i) g += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3.5" fill="#3A3A3A" />'; });
    // real (horas ganadas) hasta el corte
    var real = [[0, 0], [1, evLun], [1 + FRACCION_CORTE, ev]];
    g += '<polyline points="' + real.map(function (p) { return x(p[0]) + ',' + y(p[1]); }).join(' ') + '" fill="none" stroke="#1E7B34" stroke-width="3.5" stroke-linejoin="round" />';
    g += '<circle cx="' + xc + '" cy="' + y(ev) + '" r="5" fill="#1E7B34" stroke="#fff" stroke-width="2" />';
    // plan al corte
    var pvc = acum[1] + planDia[1] * FRACCION_CORTE;
    g += '<circle cx="' + xc + '" cy="' + y(pvc) + '" r="5" fill="#3A3A3A" stroke="#fff" stroke-width="2" />';
    // etiquetas directas
    g += '<text x="' + (W - R + 10) + '" y="' + (y(s) + 4) + '" font-size="13" fill="#3A3A3A" font-weight="700">Planificado</text>';
    g += '<text x="' + (W - R + 10) + '" y="' + (y(s) + 20) + '" font-size="13" fill="#3A3A3A">' + fmtH(s) + ' en la semana</text>';
    g += '<text x="' + (xc + 10) + '" y="' + (y(ev) + 22) + '" font-size="13" fill="#1E7B34" font-weight="700">Ganado al corte: ' + fmtH(ev) + '</text>';
    g += '<text x="' + (xc - 12) + '" y="' + (y(pvc) - 12) + '" text-anchor="end" font-size="13" fill="#3A3A3A" font-weight="600">Plan al corte: ' + fmtH(pvc) + '</text>';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = g;
  }

  /* ================= PANTALLA 1: REGISTRO DE PEDIDO ================= */

  function initRegistro() {
    var tabla = $('#t-previa');
    function contar() {
      var filas = $$('tbody tr', tabla);
      var mal = filas.filter(function (r) { return r.classList.contains('fila-error'); }).length;
      var ok = filas.length - mal;
      $('#n-ok').textContent = ok;
      $('#n-mal').textContent = mal;
      $('#n-mal-chip').hidden = mal === 0;
      $('#btn-importar').textContent = mal ? 'Importar ' + ok + ' filas válidas' : 'Importar las ' + ok + ' filas';
      $('#aviso-errores').hidden = mal === 0;
      $('#aviso-listo').hidden = mal !== 0;
    }
    tabla.addEventListener('click', function (e) {
      var b = e.target.closest('[data-arreglar]');
      if (!b) return;
      var fila = b.closest('tr');
      var celda = $('td.err', fila);
      celda.textContent = b.dataset.arreglar;
      celda.classList.remove('err'); celda.classList.add('corregida');
      fila.classList.remove('fila-error');
      $('.estado-fila', fila).innerHTML = '<span class="pill ok">Corregida</span>';
      contar();
      toast('Fila ' + fila.dataset.fila + ' corregida: ' + b.dataset.arreglar + '.');
    });
    $('#btn-revisar').addEventListener('click', function () {
      $('#revision').hidden = false;
      $('#revision').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#btn-importar').addEventListener('click', function () {
      var mal = +$('#n-mal').textContent;
      toast(mal ? 'Se importaron ' + $('#n-ok').textContent + ' filas. Las ' + mal + ' con error quedan pendientes.' : 'Se importaron las 12 filas en las tres líneas del pedido.');
    });
    contar();
  }

  /* ================= PANTALLA 4: ASIGNACIÓN DE PERSONAS ================= */

  var DIA_MANANA = 2; // miércoles 02/12

  function duracion(b, pers) {
    if (!pers) return null;
    return b.lote === 'por lote' ? b.h : b.h / pers;   // por lote: más personas no acortan
  }

  function initAsignacion() {
    var estadoA = { dia: DIA_MANANA, area: '', soloAvisos: false, pers: {}, presentes: {} };
    AREAS.forEach(function (a) { estadoA.presentes[a.id] = a.personas; });
    function persDe(b) { return estadoA.pers[b.i] !== undefined ? estadoA.pers[b.i] : (b.espera ? 0 : b.pers); }
    function capA(a) { return estadoA.presentes[a.id] * DIAS[estadoA.dia].h; }

    function avisoDe(b, a) {
      var p = persDe(b), d = DIAS[estadoA.dia];
      if (b.espera) return { cls: 'espera', txt: 'En espera: ' + b.espera.toLowerCase() };
      if (!p) return { cls: 'mal', txt: 'Sin personas' };
      if (p > estadoA.presentes[a.id]) return { cls: 'mal', txt: 'Más personas que las presentes' };
      var hA = cargaH(a.id, estadoA.dia), cA = capA(a);
      if (hA > cA + 0.01) return { cls: 'riesgo', txt: 'Área al ' + pct(hA / cA) + ': no entra en el día' };
      var du = duracion(b, p);
      if (du > d.h + 0.01) return { cls: 'riesgo', txt: 'Pasa de ' + d.h + ' h: sigue mañana' };
      if (b.lote === 'por lote' && p > 1) return { cls: 'neutro', txt: 'Por lote: no se acorta' };
      return null;
    }

    function pintarCapacidad() {
      $('#cap-areas').innerHTML = AREAS.map(function (a) {
        var h = cargaH(a.id, estadoA.dia), c = capA(a), p = c ? h / c : 9, libres = c - h;
        var cls = p > 1.0001 ? 'sobre' : (p >= 0.9 ? 'justo' : '');
        var barra = p > 1.0001 ? 'alerta' : (p >= 0.9 ? 'riesgo' : 'oscura');
        return '<div class="cap-area ' + cls + '">' +
          '<b>' + esc(a.nombre) + (a.nota ? ' <span class="muted peq">· ' + a.nota + '</span>' : '') + '</b>' +
          '<span class="cap-v">' + (libres >= 0 ? fmtH(libres) : '−' + fmtH(-libres)) + '</span>' +
          '<span class="cap-t">' + (libres >= 0 ? 'libres' : 'faltan') + ' · ' + fmtH(h) + ' de ' + fmtH(c) + '</span>' +
          '<span class="barra-avance ' + barra + '" role="img" aria-label="Carga ' + pct(p) + '"><i style="width:' + Math.min(100, p * 100) + '%"></i></span>' +
          '<span class="cap-t">' + estadoA.presentes[a.id] + ' de ' + a.personas + ' presentes · ' + pct(p) + '</span>' +
          '</div>';
      }).join('');
    }

    function pintarAlerta() {
      var d = estadoA.dia, html;
      if (d === 3) {
        html = '<section class="aviso rojo"><span class="ico" aria-hidden="true">!</span><div>' +
          '<h3>Jueves 03/12 · Pintura necesita 29 h y tiene 18 h (161 %)</h3>' +
          '<p>Con 2 personas no alcanza aunque se repartan mejor: faltan <b>11 h</b>. La causa es OPP-0208 (PV-0412, prioridad alta, entrega el jueves). Repartir personas aquí no lo resuelve: hay que adelantar trabajo al miércoles o aprobar horas extra.</p>' +
          '<a class="btn primario peq" href="03-reprogramar.html?op=op1">Simular la opción 1 en Reprogramar</a></div></section>';
      } else if (d === 2) {
        html = '<section class="aviso"><span class="ico" aria-hidden="true">!</span><div>' +
          '<h3>Pintura tiene 6 h libres mañana; el jueves está al 161 %</h3>' +
          '<p>Esas 6 h son las que usa la <b>opción 1</b> de Reprogramar: adelantar al miércoles la base blanca del lote 1 de OPP-0208. Si se confirma, Pintura queda en 18 de 18 h mañana y el jueves baja a 23 h (5 h extra).</p>' +
          '<button type="button" class="btn peq" data-dia-ir="3">Ver el jueves</button> <a class="btn peq" href="03-reprogramar.html?op=op1">Simular en Reprogramar</a></div></section>';
      } else {
        html = '<section class="aviso verde"><span class="ico" aria-hidden="true">✓</span><div>' +
          '<h3>Viernes 04/12 · ninguna área pasa del 100 %</h3>' +
          '<p>La pintura negra de OPP-0210 sigue en espera por falta de material: si llega, Pintura tiene horas libres para hacerla.</p></div></section>';
      }
      $('#alerta-dia').innerHTML = html;
    }

    function pintarTabla() {
      var d = estadoA.dia, html = '', n = 0, nAreas = 0;
      AREAS.forEach(function (a) {
        if (estadoA.area && estadoA.area !== a.id) return;
        var bs = bloquesDe(a.id, d);
        if (estadoA.soloAvisos) bs = bs.filter(function (b) { return avisoDe(b, a) || PEDIDOS[OPPS[b.opp].pv].prioridad === 'Alta'; });
        if (!bs.length) return;
        nAreas++;
        var h = cargaH(a.id, d), c = capA(a), sobre = h > c + 0.01;
        html += '<tr class="grupo' + (sobre ? ' grupo-sobre' : '') + '"><td colspan="8"><span class="g-nombre">' + esc(a.nombre) + '</span> <span class="muted">· ' + estadoA.presentes[a.id] + ' presentes · ' + fmtH(h) + ' de ' + fmtH(c) + '</span>' +
          (sobre ? ' <span class="pill mal">' + pct(h / c) + ' · no alcanza</span>' : '') + '</td></tr>';
        bs.forEach(function (b) {
          n++;
          var o = OPPS[b.opp], p = persDe(b), du = duracion(b, p), av = avisoDe(b, a);
          var alta = PEDIDOS[o.pv].prioridad === 'Alta';
          html += '<tr' + (av && av.cls === 'mal' ? ' class="fila-alerta"' : '') + '>' +
            '<td class="nowrap">' + cuadro(b.opp) + '<b>' + b.opp + '</b>' + (alta ? ' <span class="tag alta">Alta</span>' : '') + '</td>' +
            '<td class="act"><span class="producto">' + esc(o.prod) + '</span>' + esc(b.act) + '</td>' +
            '<td class="ocultar-tab">' + (b.lote ? '<span class="tag lote">' + esc(b.lote === 'por lote' ? 'por lote' : 'desde ' + b.lote) + '</span>' : (b.tras ? '<span class="peq muted">tras ' + esc(b.tras) + '</span>' : '<span class="peq muted">08:00</span>')) + '</td>' +
            '<td class="num ocultar-tab">' + (b.u || o.cant) + ' u</td>' +
            '<td class="num">' + fmtH(b.h) + '</td>' +
            '<td><span class="paso-n"><button type="button" class="btn peq" data-menos="' + b.i + '" aria-label="Una persona menos"' + (p <= 0 ? ' disabled' : '') + '>−</button><b>' + p + '</b><button type="button" class="btn peq" data-mas="' + b.i + '" aria-label="Una persona más">+</button></span></td>' +
            '<td class="num"><b>' + (du === null ? '—' : fmtH(du)) + '</b></td>' +
            '<td>' + (av ? '<span class="pill ' + av.cls + '">' + esc(av.txt) + '</span>' : '<span class="pill ok">Cabe</span>') + '</td>' +
            '</tr>';
        });
      });
      $('#t-asig tbody').innerHTML = html || '<tr><td colspan="8" class="muted">Ninguna actividad con estos filtros.</td></tr>';
      $('#n-act').textContent = n + ' actividades · ' + nAreas + (nAreas === 1 ? ' área' : ' áreas');
    }

    function pintarPresentes() {
      var d = estadoA.dia;
      $('#t-presentes tbody').innerHTML = AREAS.map(function (a) {
        var h = cargaH(a.id, d), c = capA(a), libres = c - h;
        var extra = (a.id === 'pin' && d === 3) ? '<span class="pill riesgo">5 h propuestas</span>' : '<span class="muted">—</span>';
        return '<tr><td>' + esc(a.nombre) + '</td><td class="num">' + a.personas + '</td>' +
          '<td><input type="number" min="0" max="' + a.personas + '" value="' + estadoA.presentes[a.id] + '" data-presentes="' + a.id + '" aria-label="Presentes en ' + esc(a.nombre) + '"></td>' +
          '<td class="num' + (libres < 0 ? ' rojo-t' : '') + '">' + (libres >= 0 ? fmtH(libres) : '−' + fmtH(-libres)) + '</td><td>' + extra + '</td></tr>';
      }).join('');
    }

    function todo() {
      $$('[data-dia]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.dia === estadoA.dia ? 'true' : 'false'); });
      var d = DIAS[estadoA.dia];
      $('#dia-titulo').textContent = { 2: 'Miércoles 02/12 (mañana)', 3: 'Jueves 03/12', 4: 'Viernes 04/12' }[estadoA.dia];
      $('#dia-sub').textContent = 'Turno ' + d.horario + ' · refrigerio 13–14 · ' + d.h + ' h por persona';
      pintarCapacidad(); pintarAlerta(); pintarTabla(); pintarPresentes();
    }

    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-dia],[data-dia-ir],[data-mas],[data-menos]');
      if (!t) return;
      if (t.dataset.dia || t.dataset.diaIr) { estadoA.dia = +(t.dataset.dia || t.dataset.diaIr); todo(); return; }
      var i = +(t.dataset.mas || t.dataset.menos), b = BLOQUES[i];
      estadoA.pers[i] = Math.max(0, persDe(b) + (t.dataset.mas ? 1 : -1));
      pintarTabla();
    });
    $('#t-presentes').addEventListener('change', function (e) {
      var inp = e.target.closest('[data-presentes]'); if (!inp) return;
      estadoA.presentes[inp.dataset.presentes] = Math.max(0, +inp.value || 0);
      pintarCapacidad(); pintarTabla(); pintarPresentes();
    });
    $('#f-area-a').addEventListener('change', function (e) { estadoA.area = e.target.value; pintarTabla(); });
    $('#f-avisos').addEventListener('click', function (e) {
      estadoA.soloAvisos = !estadoA.soloAvisos; e.currentTarget.setAttribute('aria-pressed', estadoA.soloAvisos); pintarTabla();
    });
    var m = /dia=(\d)/.exec(location.search); if (m) estadoA.dia = +m[1];
    todo();
  }

  /* ================= PANTALLA 5: HOJA DEL DÍA ================= */

  function initHoja() {
    var d = DIAS[DIA_MANANA];
    var estadoH = { area: '', porArea: false };

    function tablaArea(a) {
      var bs = bloquesDe(a.id, DIA_MANANA);
      if (!bs.length) return '';
      var h = cargaH(a.id, DIA_MANANA);
      var nota = a.id === 'pin' ? '<p class="nota-area">Jueves: Pintura al 161 %. Si se confirma la opción 1 de Reprogramar, se añade aquí la base blanca del lote 1 de OPP-0208 (6 h).</p>' : '';
      return '<section class="area-hoja">' +
        '<h2>' + esc(a.nombre) + (a.nota ? ' (' + a.nota + ')' : '') + ' <span class="area-dato">' + a.personas + (a.personas === 1 ? ' persona · ' : ' personas · ') + fmtH(h) + ' de ' + fmtH(a.personas * d.h) + '</span></h2>' + nota +
        '<table class="t hoja-t"><colgroup><col class="c-opp"><col><col class="c-n"><col class="c-n"><col class="c-n"><col class="c-f"><col class="c-mano"><col class="c-mano"><col class="c-obs"></colgroup>' +
        '<thead><tr><th>O.P.P.</th><th>Producto · actividad</th><th class="num">Cant.</th><th class="num">Pers.</th><th class="num">Tiempo</th><th>Entrega</th><th class="mano">Hecho (u)</th><th class="mano">Espera (n.º · h)</th><th class="mano">Observaciones</th></tr></thead><tbody>' +
        bs.map(function (b) {
          var o = OPPS[b.opp], alta = PEDIDOS[o.pv].prioridad === 'Alta';
          var du = b.espera ? null : duracion(b, b.pers);
          var extra = [];
          if (b.lote) extra.push(b.lote === 'por lote' ? 'por lote' : 'desde ' + b.lote);
          if (b.parte) extra.push('parte ' + b.parte);
          if (b.tras) extra.push('tras ' + b.tras);
          return '<tr' + (b.espera ? ' class="fila-espera"' : '') + '>' +
            '<td class="nowrap"><b>' + (alta ? '★ ' : '') + b.opp + '</b></td>' +
            '<td><span class="producto">' + esc(o.prod) + '</span>' + esc(b.act) + (extra.length ? ' <span class="det">(' + esc(extra.join(' · ')) + ')</span>' : '') +
            (b.espera ? ' <b class="en-espera">EN ESPERA (' + (MOTIVOS.indexOf(b.espera) + 1) + ')</b>' : '') + '</td>' +
            '<td class="num">' + (b.u || o.cant) + '</td><td class="num">' + (b.espera ? '—' : b.pers) + '</td>' +
            '<td class="num">' + (du === null ? '—' : fmtH(du)) + '</td><td class="nowrap">' + esc(o.plan.slice(0, 9)) + '</td>' +
            '<td class="mano"></td><td class="mano"></td><td class="mano"></td></tr>';
        }).join('') + '</tbody></table></section>';
    }

    function hoja(areas, i, total) {
      return '<article class="hoja">' +
        '<div class="hoja-franja" aria-hidden="true"></div>' +
        '<header class="hoja-cab"><div><p class="hoja-pre">Hoja de trabajo</p><h1>' + 'Miércoles 02/12/2026' + '</h1>' +
        '<p class="hoja-sub">Turno 08:00–18:00 · refrigerio 13:00–14:00 · generada el martes 01/12 a las 17:00 por Supervisión</p></div>' +
        '<div class="hoja-der"><img class="logo-hoja" src="img/logo-cliente.png" alt="Ingevial" width="742" height="174"><span class="peq">Hoja ' + (i + 1) + ' de ' + total + '</span></div></header>' +
        '<p class="hoja-leyenda"><b>Motivo de espera</b> (anotar el número): 1 falta de material · 2 espera de otra área · 3 espera de O.P. o información · 4 falla o mantenimiento de equipo · 5 falta de personal · 6 otro. <b>★</b> prioridad alta. «Desde lote» = empezar cuando el área anterior entregue ese lote.</p>' +
        areas.map(tablaArea).join('') +
        '<section class="area-hoja"><h2>Esperas no previstas <span class="area-dato">para llenar a mano</span></h2>' +
        '<table class="t hoja-t vacia"><thead><tr><th>O.P.P. · área</th><th>Motivo (n.º)</th><th>Detalle</th><th>Horas perdidas</th></tr></thead><tbody>' +
        '<tr><td></td><td></td><td></td><td></td></tr><tr><td></td><td></td><td></td><td></td></tr><tr><td></td><td></td><td></td><td></td></tr></tbody></table></section>' +
        '<footer class="firmas"><div>Líder de área (nombre y firma)</div><div>Producción (recibido)</div></footer>' +
        '</article>';
    }

    function pintar() {
      var areas = AREAS.filter(function (a) { return (!estadoH.area || a.id === estadoH.area) && bloquesDe(a.id, DIA_MANANA).length; });
      var grupos = estadoH.porArea ? areas.map(function (a) { return [a]; }) : [areas];
      $('#hojas').innerHTML = grupos.map(function (g, i) { return hoja(g, i, grupos.length); }).join('');
      var n = suma(areas, function (a) { return bloquesDe(a.id, DIA_MANANA).length; });
      $('#n-hoja').textContent = n + ' actividades en ' + areas.length + (areas.length === 1 ? ' área' : ' áreas') + ' · ' + grupos.length + (grupos.length === 1 ? ' hoja' : ' hojas');
    }

    function vista(on) {
      document.body.classList.toggle('vi', on);
      $('#btn-vista').setAttribute('aria-pressed', on ? 'true' : 'false');
      $('#btn-vista').textContent = on ? 'Volver a la vista normal' : 'Vista de impresión';
    }
    $('#f-area-h').addEventListener('change', function (e) { estadoH.area = e.target.value; pintar(); });
    $('#f-por-area').addEventListener('change', function (e) { estadoH.porArea = e.target.checked; pintar(); });
    $('#btn-vista').addEventListener('click', function () { vista(!document.body.classList.contains('vi')); });
    $('#btn-imprimir').addEventListener('click', function () { window.print(); });
    $('#btn-salir-vi').addEventListener('click', function () { vista(false); });
    var previa = false;
    window.addEventListener('beforeprint', function () { previa = document.body.classList.contains('vi'); document.body.classList.add('vi'); });
    window.addEventListener('afterprint', function () { if (!previa) document.body.classList.remove('vi'); });
    pintar();
    if (/imprimir=1/.test(location.search)) vista(true);
  }

  /* ================= ARRANQUE ================= */

  document.addEventListener('DOMContentLoaded', function () {
    pestanas();
    $$('[data-toast]').forEach(function (b) { b.addEventListener('click', function () { toast(b.dataset.toast); }); });
    var p = document.body.dataset.pagina;
    if (p === 'programa') initPrograma();
    if (p === 'reprogramar') initReprogramar();
    if (p === 'tablero') initTablero();
    if (p === 'registro') initRegistro();
    if (p === 'asignacion') initAsignacion();
    if (p === 'hoja') initHoja();
    // Para las capturas: ?pestana=<id> abre esa pestaña
    var m = /pestana=([\w-]+)/.exec(location.search);
    if (m) { var t = document.getElementById(m[1]); if (t) t.click(); }
  });
})();
