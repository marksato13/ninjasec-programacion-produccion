/* Prototipo de alta fidelidad · Programación de producción
   Datos 100 % inventados y comunes a las tres pantallas.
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

  /* ================= PANTALLA 1: PROGRAMA ================= */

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
        (o.noCabe ? '<a class="btn primario" href="02-reprogramar.html">Resolver en Reprogramar</a>' : '<a class="btn" href="02-reprogramar.html">Reprogramar esta O.P.P.</a>');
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

  /* ================= PANTALLA 2: REPROGRAMAR ================= */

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

  /* ================= PANTALLA 3: TABLERO ================= */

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

    // Avance por pedido
    var tb = $('#t-pedidos tbody'), html = '';
    var pvs = {};
    Object.keys(OPPS).forEach(function (k) { (pvs[OPPS[k].pv] = pvs[OPPS[k].pv] || []).push(k); });
    var orden = Object.keys(pvs).sort(function (a, b) {
      var sa = spiPv(pvs[a]), sb = spiPv(pvs[b]);
      return (sa === null ? 9 : sa) - (sb === null ? 9 : sb);
    });
    function spiPv(lista) {
      var p = 0, r = 0;
      lista.forEach(function (k) { var o = OPPS[k]; if (o.espera) return; p += o.p * o.cant; r += o.r * o.cant; });
      return p ? r / p : null;
    }
    function avPv(lista) { var t = 0, r = 0; lista.forEach(function (k) { t += 100; r += OPPS[k].r; }); return r / t; }
    function planHPv(lista) { return suma(BLOQUES.filter(function (b) { return lista.indexOf(b.opp) >= 0; }), function (b) { return b.h; }); }
    orden.forEach(function (pv) {
      var lista = pvs[pv], ped = PEDIDOS[pv], s = spiPv(lista), av = avPv(lista);
      var cerrado = lista.every(function (k) { return OPPS[k].estado === 'Entregado' || OPPS[k].estado === 'Culminado'; });
      var noCabe = lista.some(function (k) { return OPPS[k].noCabe; });
      var est = cerrado ? { cls: 'ok', txt: 'culminado' } : (noCabe ? { cls: 'mal', txt: fmt(s, 2) + ' · no cabe' } : (s === null ? { cls: 'neutro', txt: 'sin iniciar' } : estado(s)));
      var fin = lista.map(function (k) { return OPPS[k].fin; }).sort(ordenFecha).pop();
      var id = 'pv-' + pv;
      html += '<tr class="pv-fila' + (est.cls === 'mal' ? ' fila-alerta' : '') + '"><td class="nowrap"><button type="button" class="btn enlace peq" aria-expanded="false" aria-controls="' + id + '" data-pv="' + pv + '">▸ <span class="cuadro" style="background:' + ped.color + '"></span>' + pv + '</button>' + (ped.prioridad === 'Alta' ? ' <span class="tag alta">Alta</span>' : '') + '</td>' +
        '<td class="num">' + lista.length + '</td>' +
        '<td class="num ocultar-tab">' + fmt(planHPv(lista), 1) + '</td>' +
        '<td><span class="barra-avance' + (est.cls === 'mal' ? ' alerta' : '') + '"><i style="width:' + av * 100 + '%"></i></span></td><td class="num">' + Math.round(av * 100) + ' %</td>' +
        '<td>' + pill(est) + '</td><td class="nowrap">' + (cerrado ? 'Terminado' : fin) + '</td></tr>';
      lista.forEach(function (k) {
        var o = OPPS[k];
        html += '<tr class="sub ' + id + '" hidden><td class="peq" style="padding-left:34px">' + k + '<br><span class="muted">' + esc(o.prod) + '</span></td><td class="num peq">' + o.cant + ' u</td><td class="num ocultar-tab peq">' + o.ent + ' entr.</td><td><span class="barra-avance"><i style="width:' + o.r + '%"></i></span></td><td class="num peq">' + o.r + ' %</td><td>' + pill(estado(spiOpp(o), o)) + '</td><td class="peq nowrap">' + o.fin + '</td></tr>';
      });
    });
    tb.innerHTML = html;
    tb.addEventListener('click', function (ev2) {
      var b = ev2.target.closest('[data-pv]'); if (!b) return;
      var abierto = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', !abierto);
      b.firstChild.nodeValue = abierto ? '▸ ' : '▾ ';
      $$('.' + b.getAttribute('aria-controls')).forEach(function (r) { r.hidden = abierto; });
    });

    // Carga por área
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
      return '<div class="aviso rojo" style="margin:12px 0 0"><span class="ico" aria-hidden="true">!</span><div><h3>' + x.a.nombre + ' al ' + pct(h / c) + ' el ' + d.corto.toLowerCase() + ' ' + d.fecha + '</h3>' +
        '<p>Necesita ' + fmtH(h) + ' y tiene ' + fmtH(c) + ' (' + x.a.personas + ' personas × ' + d.h + ' h). Faltan ' + fmtH(h - c) + '.</p>' +
        '<p><b>Sugerencia:</b> adelantar 6 h al miércoles (tiene horas libres) y pedir 5 h extra el jueves; o mover la fecha planeada de OPP-0208 al viernes.</p>' +
        '<a class="btn primario peq" href="02-reprogramar.html?op=op1">Simular en Reprogramar</a></div></div>';
    }).join('');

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

  /* ================= ARRANQUE ================= */

  document.addEventListener('DOMContentLoaded', function () {
    pestanas();
    $$('[data-toast]').forEach(function (b) { b.addEventListener('click', function () { toast(b.dataset.toast); }); });
    var p = document.body.dataset.pagina;
    if (p === 'programa') initPrograma();
    if (p === 'reprogramar') initReprogramar();
    if (p === 'tablero') initTablero();
    // Para las capturas: ?pestana=<id> abre esa pestaña
    var m = /pestana=([\w-]+)/.exec(location.search);
    if (m) { var t = document.getElementById(m[1]); if (t) t.click(); }
  });
})();
