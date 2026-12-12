export type FamilyId = 'es-plus' | 'classwiz-x' | 'classwiz-cw';
export interface Course { id: string; code: string; name: string; source: string }
export interface GuideStep { text: string; keys?: string[]; screen?: string }
export interface Procedure { supported: boolean; note?: string; steps: GuideStep[] }
export interface Guide {
  id: string; title: string; topic: string; courses: string[]; keywords: string[];
  description: string; expression: string; result: string; limitations?: string[];
  procedures: Record<FamilyId, Procedure>;
  modelOverrides?: Record<string, Procedure>;
  references: { title: string; url: string }[]; related?: string[];
}

const catalogue = 'https://tecdigital.tec.ac.cr/dotlrn/classes/MA/';
export const courses: Course[] = [
  { id: 'matematica-general', code: 'MA0101', name: 'Matemática general', source: `${catalogue}MA0101/one-community-type` },
  { id: 'calculo-diferencial-integral', code: 'MA1102', name: 'Cálculo diferencial e integral', source: `${catalogue}MA1102/one-community-type` },
  { id: 'calculo-algebra-lineal', code: 'MA1103', name: 'Cálculo y álgebra lineal', source: `${catalogue}MA1103/one-community-type` },
  { id: 'matematica-discreta', code: 'MA1403', name: 'Matemática discreta', source: `${catalogue}MA1403/one-community-type` },
  { id: 'calculo-superior', code: 'MA2104', name: 'Cálculo superior', source: `${catalogue}MA2104/one-community-type` },
  { id: 'probabilidades', code: 'MA2404', name: 'Probabilidades', source: `${catalogue}MA2404/one-community-type` },
  { id: 'estadistica', code: 'MA3405', name: 'Estadística', source: `${catalogue}MA3405/one-community-type` },
];

export const topics: Record<string, string> = {
  matrices: 'Matrices', ecuaciones: 'Ecuaciones', complejos: 'Números complejos',
  vectores: 'Vectores', coordenadas: 'Coordenadas', probabilidad: 'Probabilidad y distribuciones',
  estadistica: 'Estadística descriptiva', calculo: 'Cálculo numérico', bases: 'Sistemas de numeración',
};

const es = 'https://support.casio.com/global/es/calc/manual/fx-570LAPLUS_991LAPLUS_es/';
const cw = 'https://support.casio.com/global/es/calc/manual/fx-570LACW_991LACW_es/';
const ex = 'https://www.casio.com/content/dam/casio/global/support/manuals/calculators/pdf/004-en/f/fx-570_991EX_EN.pdf';
const laX = 'https://www.casio.com/content/dam/casio/global/support/manuals/calculators/pdf/004-es/f/fx-570_991LA_X_ES.pdf';
const linear = ['calculo-algebra-lineal'];
const vectors = ['calculo-algebra-lineal', 'calculo-superior'];
const probability = ['probabilidades'];
const statistics = ['estadistica'];
const calculus = ['calculo-diferencial-integral'];
const step = (text: string, keys?: string[], screen?: string): GuideStep => ({ text, keys, screen });
const proc = (steps: GuideStep[], note?: string): Procedure => ({ supported: true, steps, note });
const refs = (esPath: string, cwPath: string, page: number, laPage?: number): Guide['references'] => [
  { title: 'CASIO · ES PLUS / LA PLUS', url: es + esPath },
  { title: 'CASIO · ClassWiz CW latinoamericana', url: cw + cwPath },
  { title: `CASIO · fx-570EX / fx-991EX, pág. ${page - 1}`, url: `${ex}#page=${page}` },
  { title: 'CASIO · fx-570LA X / fx-991LA X', url: laPage ? `${laX}#page=${laPage}` : laX },
];
const regional = 'Se indican las opciones por nombre, no por número. En LA los menús están en español; en ES/EX y CW internacionales pueden aparecer en inglés. MODE puede decir MODO en LA PLUS.';
const matrixRefs = refs('using_calculation_modes/matrix.html', 'using_calculator_apps/matrix_calculations.html', 26, 28);
const vectorRefs = refs('using_calculation_modes/vector_calculations.html', 'using_calculator_apps/vector_calculations.html', 29, 30);
const distributionRefs = refs('function_calculations/permutation.html', 'using_calculator_apps/distribution_calculations.html', 32, 34);
const laPolarProcedure = proc([
  step('MENU → Calcular. SHIFT → MENU (SETUP) → Unidad angular → Grado sexag (D).', ['key-shift', 'key-menu']),
  step('SHIFT y la tecla con Pol. Ingresá Pol(3;4): el separador ; se introduce con SHIFT → ). Cerrá el paréntesis y pulsá =.', ['key-shift', 'key-right-paren'], 'r = 5; θ = 53.13010235'),
], 'En LA X el separador de argumentos es ;. En EX con punto decimal se usa la coma. La unidad angular debe ser grados.');

function matrixProcedures(operation: string, second = false): Record<FamilyId, Procedure> {
  return {
    'es-plus': proc([
      step('MODE → MATRIX. Elegí MatA y dimensión 2×2.', ['key-mode']),
      step('Ingresá 1, 2, 3, 4 por filas; confirmá cada elemento con =.', ['key-1', 'key-equals', 'key-2', 'key-equals', 'key-3', 'key-equals', 'key-4', 'key-equals'], 'MatA: 2×2'),
      ...(second ? [step('SHIFT → 4 (MATRIX) → Dim → MatB → 2×2. Ingresá 2, 0, 1, 2.', ['key-shift', 'key-4', 'key-equals'])] : []),
      step(`AC. ${operation === 'det(MatA)' ? 'SHIFT → 4 → det; SHIFT → 4 → MatA; cerrá el paréntesis.' : operation === 'Trn(MatA)' ? 'SHIFT → 4 → Trn; SHIFT → 4 → MatA; cerrá el paréntesis.' : operation === 'MatA⁻¹' ? 'SHIFT → 4 → MatA; pulsá x⁻¹.' : 'SHIFT → 4 → MatA; ×; SHIFT → 4 → MatB.'} Pulsá =.`, operation === 'MatA⁻¹' ? ['key-reciprocal', 'key-equals'] : ['key-equals'], operation),
    ], 'Máximo 3×3; MatA, MatB y MatC. ' + regional),
    'classwiz-x': proc([
      step('MENU → Matriz (Matrix) → MatA → 2 filas → 2 columnas.', ['key-menu', 'key-equals']),
      step('Ingresá 1, 2, 3, 4 por filas, con = después de cada elemento.', ['key-1', 'key-equals', 'key-2', 'key-equals', 'key-3', 'key-equals', 'key-4', 'key-equals']),
      ...(second ? [step('OPTN → Definir matriz → MatB → 2 filas → 2 columnas. Ingresá 2, 0, 1, 2.', ['key-optn', 'key-equals'])] : []),
      step(`AC. ${operation === 'det(MatA)' ? 'OPTN → Determinante; OPTN → MatA; cerrá el paréntesis.' : operation === 'Trn(MatA)' ? 'OPTN → Transpuesta; OPTN → MatA; cerrá el paréntesis.' : operation === 'MatA⁻¹' ? 'OPTN → MatA; pulsá x⁻¹.' : 'OPTN → MatA; ×; OPTN → MatB.'} Pulsá =.`, operation === 'MatA⁻¹' ? ['key-reciprocal', 'key-equals'] : ['key-equals'], operation),
    ], 'Máximo 4×4; cuatro variables matriciales. ' + regional),
    'classwiz-cw': proc([
      step('HOME → Matriz → OK. TOOLS → MatA; definí 2 filas y 2 columnas, y Confirmar.', ['key-home', 'key-tools']),
      step('Ingresá 1, 2, 3, 4 por filas con EXE. AC vuelve al cálculo.', ['key-1', 'key-exe', 'key-2', 'key-exe', 'key-3', 'key-exe', 'key-4', 'key-exe', 'key-ac']),
      ...(second ? [step('TOOLS → MatB → 2×2 → Confirmar. Ingresá 2, 0, 1, 2 con EXE y volvé con AC.', ['key-tools', 'key-exe', 'key-ac'])] : []),
      step(`${operation === 'det(MatA)' ? 'CATALOG → Matriz → Calc de Matriz → Determinante. CATALOG → Matriz → MatA; cerrá el paréntesis.' : operation === 'Trn(MatA)' ? 'CATALOG → Matriz → Calc de Matriz → Transpuesta. CATALOG → Matriz → MatA; cerrá el paréntesis.' : operation === 'MatA⁻¹' ? 'CATALOG → Matriz → MatA. CATALOG → Matriz → Calc de Matriz → Inversa de Matriz.' : 'CATALOG → Matriz → MatA; ×; CATALOG → Matriz → MatB.'} Pulsá EXE.`, ['key-exe'], operation),
    ], 'Máximo 4×4; cuatro variables matriciales. ' + regional),
  };
}

function vectorProcedures(operation: string, both = false): Record<FamilyId, Procedure> {
  return {
    'es-plus': proc([
      step('MODE → VECTOR → VctA → 3 dimensiones. Ingresá 1, 2, 3 con =.', ['key-mode', 'key-equals']),
      ...(both ? [step('SHIFT → 5 (VECTOR) → Dim → VctB → 3 dimensiones. Ingresá 4, 5, 6 con =.', ['key-shift', 'key-5', 'key-equals'])] : []),
      step(`AC. Insertá vectores desde SHIFT → 5. ${operation === 'VctA × VctB' ? 'Usá × para el producto cruz.' : operation === 'VctA · VctB' ? 'Elegí P Esc (Dot) entre ambos vectores.' : 'Abrí Abs con SHIFT y la tecla que lleva Abs; insertá VctA y cerrá el paréntesis.'} Pulsá =.`, ['key-ac', 'key-shift', 'key-5', 'key-equals'], operation),
    ], regional),
    'classwiz-x': proc([
      step('MENU → Vector → VctA → 3 dimensiones. Ingresá 1, 2, 3 con =.', ['key-menu', 'key-equals']),
      ...(both ? [step('OPTN → Definir vector → VctB → 3 dimensiones. Ingresá 4, 5, 6 con =.', ['key-optn', 'key-equals'])] : []),
      step(`AC. Insertá VctA y VctB desde OPTN. ${operation === 'VctA × VctB' ? 'Usá × entre los vectores.' : operation === 'VctA · VctB' ? 'Elegí Prod escalar (Dot Product) en OPTN entre los vectores.' : 'Aplicá Abs a VctA (SHIFT y la tecla con Abs).'} Pulsá =.`, ['key-ac', 'key-optn', 'key-equals'], operation),
    ], regional),
    'classwiz-cw': proc([
      step('HOME → Vector. TOOLS → VctA → 3 dimensiones → Confirmar. Ingresá 1, 2, 3 con EXE; AC.', ['key-home', 'key-tools', 'key-exe', 'key-ac']),
      ...(both ? [step('TOOLS → VctB → 3 dimensiones → Confirmar. Ingresá 4, 5, 6 con EXE; AC.', ['key-tools', 'key-exe', 'key-ac'])] : []),
      step(operation === 'Abs(VctA)' ? 'CATALOG → Cálculo Numérico → Valor Absoluto. Insertá VctA desde CATALOG → Vector, cerrá el paréntesis y EXE.' : `CATALOG → Vector → VctA. CATALOG → Vector → Calc Vector → ${operation.includes('·') ? 'Prod escalar' : 'Producto Cruz'}. Insertá VctB y EXE.`, ['key-catalog', 'key-exe'], operation),
    ], regional),
  };
}

function distributionProcedures(type: string, fields: string, alternative?: string): Record<FamilyId, Procedure> {
  const spanishType: Record<string, string> = {
    'Binomial PD': 'DP Binomial', 'Binomial CD': 'DA Binomial',
    'Normal CD': 'DA Normal', 'Inverse Normal': 'Normal Inversa', 'Poisson PD': 'DP Poisson',
  };
  const selection = `${spanishType[type]} (${type} en inglés)`;
  const parameters = fields.replace('Lower', 'Inf. (Lower)').replace('Upper', 'Sup. (Upper)').replace('Area', 'Área (Area)');
  return {
    'es-plus': {
      supported: false,
      note: `No hay una aplicación de distribuciones ni una función directa ${type}. ${alternative ? 'La siguiente alternativa evalúa la fórmula del ejemplo.' : 'No se publica una secuencia directa para esta operación.'}`,
      steps: alternative ? [step('MODE → COMP.', ['key-mode']), step(`Ingresá ${alternative}. Usá nCr o ! mediante SHIFT y su leyenda cuando corresponda; cerrá los paréntesis y pulsá =.`, ['key-shift', 'key-equals'], alternative)] : [],
    },
    'classwiz-x': proc([
      step(`MENU → Distribución (Distribution) → ${selection}.`, ['key-menu']),
      ...(!type.includes('Normal') ? [step('Elegí Variable para introducir un solo valor de x.', ['key-equals'])] : []),
      step(`Completá cada campo por su nombre: ${parameters}. Confirmá cada dato con =.`, ['key-equals'], fields),
      step('Pulsá = para obtener la probabilidad o el cuantil.', ['key-equals']),
    ], 'El orden de los parámetros puede variar: seguí sus nombres. ' + regional),
    'classwiz-cw': proc([
      step(`HOME → Distribución → ${selection}.`, ['key-home']),
      ...(!type.includes('Normal') ? [step('Elegí Variable.', ['key-exe'])] : []),
      step(`Completá los campos por nombre: ${parameters}. Confirmá cada dato con EXE.`, ['key-exe'], fields),
      step('Seleccioná Ejecutar y confirmá con OK.', ['key-exe']),
    ], 'La precisión documentada de las distribuciones es de hasta 6 cifras significativas. ' + regional),
  };
}

export const guides: Guide[] = [
  {
    id: 'matrix-determinant', title: 'Calcular un determinante', topic: 'matrices', courses: linear,
    keywords: ['det', 'determinante', 'matriz'], description: 'Obtené el determinante de una matriz cuadrada.',
    expression: 'A=\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix},\\quad \\det(A)', result: '-2',
    procedures: matrixProcedures('det(MatA)'), references: matrixRefs,
    limitations: ['Solo matrices cuadradas. Un determinante cero indica que la matriz no tiene inversa.'], related: ['matrix-inverse', 'matrix-transpose'],
  },
  {
    id: 'matrix-inverse', title: 'Calcular la matriz inversa', topic: 'matrices', courses: linear,
    keywords: ['inversa', 'matriz', 'x⁻¹'], description: 'Calculá la inversa de una matriz que tenga determinante distinto de cero.',
    expression: 'A=\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix},\\quad A^{-1}', result: '\\begin{pmatrix}-2&1\\\\3/2&-1/2\\end{pmatrix}',
    procedures: matrixProcedures('MatA⁻¹'), references: matrixRefs,
    limitations: ['Debe ser cuadrada y no singular. Usá la función de inversa; no ingresés el exponente −1 con la tecla de potencia general en ES PLUS.'], related: ['matrix-determinant', 'matrix-product'],
  },
  {
    id: 'matrix-product', title: 'Multiplicar matrices', topic: 'matrices', courses: linear,
    keywords: ['multiplicacion', 'producto', 'matrices'], description: 'Guardá dos matrices y calculá su producto en el orden indicado.',
    expression: '\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}\\begin{pmatrix}2&0\\\\1&2\\end{pmatrix}', result: '\\begin{pmatrix}4&4\\\\10&8\\end{pmatrix}',
    procedures: matrixProcedures('MatA × MatB', true), references: matrixRefs,
    limitations: ['Las columnas de la primera matriz deben coincidir con las filas de la segunda. En general AB ≠ BA.'], related: ['matrix-inverse', 'matrix-transpose'],
  },
  {
    id: 'matrix-transpose', title: 'Transponer una matriz', topic: 'matrices', courses: linear,
    keywords: ['transpuesta', 'transponer', 'Trn'], description: 'Intercambiá las filas y las columnas de una matriz.',
    expression: 'A=\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix},\\quad A^T', result: '\\begin{pmatrix}1&3\\\\2&4\\end{pmatrix}',
    procedures: matrixProcedures('Trn(MatA)'), references: matrixRefs, related: ['matrix-product', 'matrix-determinant'],
  },
  {
    id: 'linear-system', title: 'Resolver un sistema de dos incógnitas', topic: 'ecuaciones', courses: linear,
    keywords: ['sistema', 'ecuaciones', 'simultaneas', '2x2'], description: 'Ingresá los coeficientes de dos ecuaciones lineales, incluidos sus términos independientes.',
    expression: '\\begin{cases}x+2y=3\\\\2x+3y=4\\end{cases}', result: 'x=-1,\\quad y=2',
    procedures: {
      'es-plus': proc([step('MODE → ECUAC (EQN) → aₙX + bₙY = cₙ.', ['key-mode']), step('Ingresá por filas 1, 2, 3 y 2, 3, 4. Confirmá cada número con =.', ['key-equals']), step('Pulsá = para ver x y otra vez = para ver y.', ['key-equals'], 'X = −1; Y = 2')], 'ES PLUS admite sistemas de 2 o 3 incógnitas. ' + regional),
      'classwiz-x': proc([step('MENU → Ecuación/Func → Sistema ec lineales → 2 incógnitas.', ['key-menu']), step('Ingresá 1, 2, 3 y 2, 3, 4 por filas, con =.', ['key-equals']), step('Pulsá = y recorré las soluciones con las flechas.', ['key-equals'], 'x = −1; y = 2')], regional),
      'classwiz-cw': proc([step('HOME → Ecuación → Sistema ec lineales → 2 incógnitas.', ['key-home']), step('Ingresá 1, 2, 3 y 2, 3, 4 por filas con EXE.', ['key-exe']), step('Confirmá el sistema y recorré x e y con las flechas.', ['key-exe'], 'x = −1; y = 2')], regional),
    }, references: refs('using_calculation_modes/equation_calculations.html', 'using_calculator_apps/equation_calculations.html', 26, 26),
    limitations: ['Este ejemplo tiene solución única. No confundás el editor de sistemas con SOLVE, que resuelve una ecuación numéricamente.'], related: ['matrix-determinant'],
  },
  {
    id: 'complex-arithmetic', title: 'Multiplicar números complejos', topic: 'complejos', courses: linear,
    keywords: ['complejos', 'imaginario', 'i'], description: 'Trabajá en el modo de números complejos para introducir la unidad imaginaria.',
    expression: '(2+3i)(1-2i)', result: '8-i',
    procedures: {
      'es-plus': proc([step('MODE → CMPLX. Elegí formato a+bi en la configuración si querés el resultado rectangular.', ['key-mode']), step('Ingresá (2+3i)×(1−2i). En CMPLX, la tecla ENG introduce i. Pulsá =.', ['key-eng', 'key-multiply', 'key-equals'], '8 − i')], regional),
      'classwiz-x': proc([step('MENU → Complejos. Configurá a+bi si necesitás formato rectangular.', ['key-menu']), step('Ingresá (2+3i)×(1−2i). En este modo, ENG introduce i. Pulsá =.', ['key-eng', 'key-multiply', 'key-equals'], '8 − i')], regional),
      'classwiz-cw': proc([step('HOME → Complejos.', ['key-home']), step('Ingresá (2+3i)×(1−2i). Para i usá SHIFT y la tecla 9 (leyenda i). EXE; si hace falta, FORMAT → Coord rectangular.', ['key-shift', 'key-9', 'key-multiply', 'key-exe', 'key-format'], '8 − i')], regional),
    }, references: refs('using_calculation_modes/cmplx.html', 'using_calculator_apps/complex_number_calculations.html', 19, 20), related: ['complex-modulus', 'rectangular-polar'],
  },
  {
    id: 'complex-modulus', title: 'Obtener el módulo de un complejo', topic: 'complejos', courses: linear,
    keywords: ['modulo', 'magnitud', 'Abs', 'complejo'], description: 'El módulo mide la distancia del número complejo al origen.',
    expression: '|3+4i|=\\sqrt{3^2+4^2}', result: '5',
    procedures: {
      'es-plus': proc([step('MODE → CMPLX.', ['key-mode']), step('SHIFT y la tecla con Abs. Ingresá 3+4i dentro de Abs; ENG introduce i. Cerrá y pulsá =.', ['key-shift', 'key-eng', 'key-equals'], 'Abs(3+4i) = 5')], regional),
      'classwiz-x': proc([step('MENU → Complejos.', ['key-menu']), step('SHIFT y la tecla con Abs. Ingresá 3+4i; ENG introduce i. Cerrá y pulsá =.', ['key-shift', 'key-eng', 'key-equals'], 'Abs(3+4i) = 5')], regional),
      'classwiz-cw': proc([step('HOME → Complejos. CATALOG → Cálculo Numérico → Valor Absoluto.', ['key-home', 'key-catalog']), step('Ingresá 3+4i; SHIFT → 9 introduce i. Cerrá el paréntesis y EXE.', ['key-shift', 'key-9', 'key-exe'], '5')], regional),
    }, references: refs('function_calculations/absolute.html', 'advanced_calculations/numeric_calculations.html', 19, 20), related: ['complex-arithmetic', 'vector-magnitude'],
  },
  {
    id: 'rectangular-polar', title: 'Pasar de coordenadas rectangulares a polares', topic: 'coordenadas', courses: vectors,
    keywords: ['polar', 'rectangular', 'Pol', 'coordenadas', 'angulo'], description: 'Convertí el punto (x,y) a un radio r y un ángulo θ.',
    expression: '(x,y)=(3,4),\\quad r=\\sqrt{x^2+y^2}', result: 'r=5,\\quad \\theta\\approx53.13010235^\\circ',
    procedures: {
      'es-plus': proc([step('MODE → COMP. SHIFT → MODE (CONFIG) → Deg.', ['key-mode', 'key-shift']), step('SHIFT y la tecla con Pol. Ingresá Pol(3,4), cerrá y pulsá =. Leé r y θ.', ['key-shift', 'key-equals'], 'r = 5; θ = 53.13010235')], regional),
      'classwiz-x': proc([step('MENU → Calcular. SHIFT → MENU (SETUP) → Unidad angular → Grados.', ['key-menu', 'key-shift']), step('SHIFT y la tecla con Pol. Ingresá Pol(3,4), cerrá y pulsá =.', ['key-shift', 'key-equals'], 'r = 5; θ = 53.13010235')], regional),
      'classwiz-cw': proc([step('HOME → Calcular. CONFIG → Ajustes cálculo → Unidad angular → Grado sexag (D).', ['key-home', 'key-config']), step('CATALOG → Áng/Coord/Sexag → Rectang a Polar. Ingresá 3 y 4 separados por ; (SHIFT y la tecla con ;), cerrá y EXE.', ['key-catalog', 'key-shift', 'key-exe'], 'r = 5; θ = 53.13010235')], regional),
    },
    modelOverrides: { 'fx-570LA-X': laPolarProcedure, 'fx-991LA-X': laPolarProcedure },
    references: refs('function_calculations/coordinate_conversion.html', 'advanced_calculations/angle_unit.html', 17, 17),
    limitations: ['El ángulo depende de la unidad angular seleccionada. El origen no determina un ángulo único.'], related: ['complex-modulus'],
  },
  {
    id: 'vector-magnitude', title: 'Calcular la magnitud de un vector', topic: 'vectores', courses: vectors,
    keywords: ['vector', 'norma', 'magnitud', 'Abs'], description: 'Aplicá valor absoluto al vector para obtener su norma euclidiana.',
    expression: '\\mathbf{u}=(1,2,3),\\quad \\|\\mathbf{u}\\|', result: '\\sqrt{14}\\approx3.741657387',
    procedures: vectorProcedures('Abs(VctA)'), references: vectorRefs, related: ['vector-dot', 'vector-cross'],
  },
  {
    id: 'vector-dot', title: 'Calcular el producto punto', topic: 'vectores', courses: vectors,
    keywords: ['producto punto', 'escalar', 'dot', 'vectores'], description: 'El producto punto de dos vectores produce un escalar.',
    expression: '(1,2,3)\\cdot(4,5,6)', result: '32', procedures: vectorProcedures('VctA · VctB', true), references: vectorRefs,
    limitations: ['Los dos vectores deben tener la misma dimensión. No usés × para producto punto.'], related: ['vector-magnitude', 'vector-cross'],
  },
  {
    id: 'vector-cross', title: 'Calcular el producto cruz', topic: 'vectores', courses: vectors,
    keywords: ['producto cruz', 'vectorial', 'vectores'], description: 'Obtené un vector perpendicular a los dos vectores de entrada.',
    expression: '(1,2,3)\\times(4,5,6)', result: '(-3,6,-3)', procedures: vectorProcedures('VctA × VctB', true), references: vectorRefs,
    limitations: ['Este ejemplo usa tres dimensiones. Cambiar el orden invierte el signo del resultado. En CW elegí Producto Cruz en el catálogo.'], related: ['vector-dot', 'vector-magnitude'],
  },
  {
    id: 'binomial-probability', title: 'Calcular una probabilidad binomial', topic: 'probabilidad', courses: probability,
    keywords: ['binomial', 'PD', 'puntual', 'exitos'], description: 'Calculá la probabilidad de obtener exactamente dos éxitos en cinco ensayos independientes.',
    expression: 'X\\sim\\operatorname{Bin}(5,0.5),\\quad P(X=2)=\\binom52(0.5)^2(0.5)^3', result: '0.3125',
    procedures: distributionProcedures('Binomial PD', 'x = 2; N = 5; p = 0.5', '5 nCr 2 × 0.5^2 × 0.5^3'), references: distributionRefs,
    limitations: ['n debe ser entero no negativo y 0 ≤ p ≤ 1. PD es puntual; CD es acumulada. ES PLUS permite evaluar la fórmula, aunque no tenga Binomial PD.'], related: ['binomial-cumulative', 'combinations'],
  },
  {
    id: 'binomial-cumulative', title: 'Calcular una binomial acumulada', topic: 'probabilidad', courses: probability,
    keywords: ['binomial', 'CD', 'acumulada', 'a lo sumo'], description: 'Calculá la probabilidad de obtener a lo sumo dos éxitos.',
    expression: 'X\\sim\\operatorname{Bin}(5,0.5),\\quad P(X\\le2)=\\sum_{k=0}^{2}\\binom5k(0.5)^5', result: '0.5',
    procedures: distributionProcedures('Binomial CD', 'x = 2; N = 5; p = 0.5', '(1 + 5 + 10) × 0.5^5'), references: distributionRefs,
    limitations: ['CD incluye el valor x. Para P(X ≥ 2), calculá 1 − P(X ≤ 1). La alternativa ES desarrolla únicamente los tres términos de este ejemplo.'], related: ['binomial-probability', 'normal-interval'],
  },
  {
    id: 'normal-interval', title: 'Calcular una probabilidad normal entre límites', topic: 'probabilidad', courses: [...probability, 'estadistica'],
    keywords: ['normal', 'campana', 'CD', 'intervalo', 'estandar'], description: 'Calculá el área bajo la curva normal entre dos límites; la densidad Normal PD no es esa probabilidad.',
    expression: 'Z\\sim N(0,1),\\quad P(-1\\le Z\\le1)', result: '\\approx0.682689492',
    procedures: {
      ...distributionProcedures('Normal CD', 'Lower = −1; Upper = 1; σ = 1; μ = 0'),
      'es-plus': proc([step('MODE → COMP.', ['key-mode']), step('Usá la plantilla ∫. Ingresá e^(−X²÷2)÷√(2π), límite inferior −1 y superior 1. Pulsá =.', ['key-integral', 'key-equals'], '0.682689492…')], 'Alternativa numérica: integra la densidad normal estándar. ES/LA PLUS no tiene la aplicación Distribution de ClassWiz. Los manuales actuales también documentan P/Q/R en STAT; su disponibilidad debe cotejarse con la edición de tu unidad.'),
    }, references: refs('function_calculations/integration_calculations.html', 'using_calculator_apps/distribution_calculations.html', 32, 34),
    limitations: ['σ es la desviación estándar, no la varianza. La alternativa por integral devuelve una aproximación numérica.'], related: ['inverse-normal', 'numerical-integral'],
  },
  {
    id: 'inverse-normal', title: 'Encontrar un cuantil de la normal', topic: 'probabilidad', courses: [...probability, 'estadistica'],
    keywords: ['normal inversa', 'percentil', 'cuantil', 'inverse'], description: 'Buscá el valor cuya probabilidad acumulada a la izquierda sea 0,975.',
    expression: 'Z\\sim N(0,1),\\quad P(Z\\le z)=0.975', result: 'z\\approx1.959963985',
    procedures: distributionProcedures('Inverse Normal', 'Area = 0.975; σ = 1; μ = 0'), references: distributionRefs,
    limitations: ['La cola es siempre la izquierda en los modelos documentados. ES PLUS no ofrece inversa normal directa; consultá una tabla normal o una herramienta autorizada para el cuantil.'], related: ['normal-interval'],
  },
  {
    id: 'poisson-probability', title: 'Calcular una probabilidad de Poisson', topic: 'probabilidad', courses: probability,
    keywords: ['poisson', 'lambda', 'PD', 'eventos'], description: 'Calculá la probabilidad de observar exactamente dos eventos si la media del intervalo es tres.',
    expression: 'X\\sim\\operatorname{Pois}(3),\\quad P(X=2)=\\frac{e^{-3}3^2}{2!}', result: '\\approx0.224041808',
    procedures: distributionProcedures('Poisson PD', 'x = 2; λ = 3', 'e^(−3) × 3^2 ÷ 2!'), references: distributionRefs,
    limitations: ['λ es la media para el mismo intervalo que se está contando. x debe ser un entero no negativo. Para la acumulada, ClassWiz ofrece Poisson CD.'], related: ['binomial-probability'],
  },
  {
    id: 'descriptive-statistics', title: 'Obtener media y desviaciones estándar', topic: 'estadistica', courses: statistics,
    keywords: ['media', 'promedio', 'desviacion', 'varianza', 'muestra', 'poblacion', 'frecuencia'], description: 'Ingresá los datos una sola vez y distinguí las medidas poblacionales de las muestrales.',
    expression: '\\{2,4,6\\}', result: '\\bar x=4,\\quad \\sigma_x=\\sqrt{8/3}\\approx1.632993162,\\quad s_x=2',
    procedures: {
      'es-plus': proc([step('MODE → STAT → 1-VAR.', ['key-mode']), step('Ingresá 2, 4, 6 en X con =. Si aparece FREQ, usá frecuencia 1 para cada dato.', ['key-2', 'key-4', 'key-6', 'key-equals']), step('AC → SHIFT → 1 (STAT) → Var. Elegí x̄, σx o sx y pulsá = para cada medida.', ['key-ac', 'key-shift', 'key-1', 'key-equals'], 'x̄ = 4; σx ≈ 1.632993162; sx = 2')], regional),
      'classwiz-x': proc([step('MENU → Estadística → 1-Variable. Ingresá 2, 4, 6 con =; si hay Freq, dejá 1 en cada fila.', ['key-menu', 'key-equals']), step('OPTN → Cálc 1-variable (1-Variable Calc). Recorré la lista de resultados.', ['key-optn'], 'x̄ = 4; σx ≈ 1.632993162; sx = 2')], regional),
      'classwiz-cw': proc([step('HOME → Estadística → 1-Variable. Ingresá 2, 4, 6 con EXE; si hay Frec, usá 1 por fila.', ['key-home', 'key-exe']), step('OK → Resultados 1-Var. Recorré la lista de resultados.', ['key-exe'], 'x̄ = 4; σx ≈ 1.632993162; sx = 2')], regional),
    }, references: refs('using_calculation_modes/stat.html', 'using_calculator_apps/statistical_calculations.html', 22, 23),
    limitations: ['σx divide entre n; sx divide entre n−1 y requiere n ≥ 2. Las varianzas son sus cuadrados: σx² = 8/3 y sx² = 4. Revisá datos y frecuencias antes de calcular.'], related: ['normal-interval'],
  },
  {
    id: 'numerical-derivative', title: 'Evaluar una derivada numérica', topic: 'calculo', courses: calculus,
    keywords: ['derivada', 'd/dx', 'diferenciacion', 'pendiente'], description: 'Aproximá el valor de la derivada en un punto; la calculadora no devuelve la función derivada.',
    expression: '\\left.\\frac{d}{dx}(x^3)\\right|_{x=2}', result: '\\approx12',
    procedures: {
      'es-plus': proc([step('MODE → COMP. SHIFT y la tecla ∫ abre d/dx.', ['key-mode', 'key-shift', 'key-integral']), step('Completá la plantilla con X³ y x = 2; movete con las flechas y pulsá =.', ['key-equals'], 'd/dx(X³)│x=2')], regional),
      'classwiz-x': proc([step('MENU → Calcular. SHIFT y la tecla ∫ abre d/dx.', ['key-menu', 'key-shift', 'key-integral']), step('Completá con x³ y el punto 2. Pulsá =.', ['key-equals'], '12')], regional),
      'classwiz-cw': proc([step('HOME → Calcular. CATALOG → Análisis Func → Derivada(d/dx).', ['key-home', 'key-catalog']), step('Completá la plantilla con x³ y el punto 2. EXE.', ['key-exe'], '12')], regional),
    }, references: refs('function_calculations/differential_calculations.html', 'advanced_calculations/function_analysis.html', 16, 17),
    limitations: ['Es un cálculo numérico. Cerca de discontinuidades o puntos no derivables puede fallar. Para funciones trigonométricas, seleccioná radianes.'], related: ['numerical-integral', 'numerical-solve'],
  },
  {
    id: 'numerical-integral', title: 'Evaluar una integral definida', topic: 'calculo', courses: calculus,
    keywords: ['integral', 'integracion', 'definida', 'area'], description: 'Calculá numéricamente una integral entre dos límites finitos.',
    expression: '\\int_0^1 x^2\\,dx', result: '\\approx0.3333333333',
    procedures: {
      'es-plus': proc([step('MODE → COMP. Pulsá la tecla ∫.', ['key-mode', 'key-integral']), step('Ingresá X², límite inferior 0 y superior 1 en la plantilla; usá las flechas para moverte. Pulsá =.', ['key-equals'], '∫₀¹ X² dx')], regional),
      'classwiz-x': proc([step('MENU → Calcular. Pulsá ∫.', ['key-menu', 'key-integral']), step('Completá x², límite inferior 0 y superior 1. Pulsá =.', ['key-equals'], '0.3333333333')], regional),
      'classwiz-cw': proc([step('HOME → Calcular. CATALOG → Análisis Func → Integración(∫).', ['key-home', 'key-catalog']), step('Completá x², límite inferior 0 y superior 1. EXE.', ['key-exe'], '0.3333333333')], regional),
    }, references: refs('function_calculations/integration_calculations.html', 'advanced_calculations/function_analysis.html', 16, 17),
    limitations: ['No obtiene primitivas simbólicas. Singularidades u oscilaciones pueden causar errores; dividí el intervalo cuando corresponda. Para funciones trigonométricas, usá radianes.'], related: ['numerical-derivative', 'normal-interval'],
  },
  {
    id: 'base-conversion', title: 'Convertir decimal a binario y hexadecimal', topic: 'bases', courses: ['matematica-discreta'],
    keywords: ['binario', 'decimal', 'hexadecimal', 'octal', 'base', 'Base-N'], description: 'Especificá primero la base de entrada y después elegí la base de salida.',
    expression: '25_{10}', result: '11001_2=19_{16}=31_8',
    procedures: {
      'es-plus': proc([step('MODE → BASE-N. Pulsá la tecla marcada DEC.', ['key-mode']), step('Ingresá 25 y =. Pulsá BIN para binario, HEX para hexadecimal u OCT para octal.', ['key-2', 'key-5', 'key-equals'], 'BIN: 11001; HEX: 19; OCT: 31')], regional),
      'classwiz-x': proc([step('MENU → Base-N. Elegí DEC con la tecla marcada para esa base.', ['key-menu']), step('Ingresá 25 y =; cambiá a BIN, HEX u OCT con sus teclas.', ['key-2', 'key-5', 'key-equals'], 'BIN: 11001; HEX: 19; OCT: 31')], regional),
      'classwiz-cw': proc([step('HOME → Base-N. Pulsá FORMAT hasta que indique Decimal.', ['key-home']), step('Ingresá 25 y EXE. Pulsá FORMAT para recorrer Hexadecimal, Binario y Octal; leé el resultado en cada base.', ['key-2', 'key-5', 'key-exe', 'key-format'], 'BIN: 11001; HEX: 19; OCT: 31')], regional),
    }, references: refs('using_calculation_modes/base-n_calculations.html', 'using_calculator_apps/base-n_calculations.html', 24, 25),
    limitations: ['Base-N trabaja con enteros y tiene rangos limitados. Los ceros iniciales no cambian el valor. Los negativos usan la representación de complemento indicada en el manual.'],
  },
  {
    id: 'combinations', title: 'Calcular combinaciones', topic: 'probabilidad', courses: ['matematica-discreta', ...probability],
    keywords: ['combinacion', 'nCr', 'conteo', 'factorial'], description: 'Contá selecciones sin repetición cuando el orden no importa.',
    expression: '\\binom{10}{3}=\\frac{10!}{3!7!}', result: '120',
    procedures: {
      'es-plus': proc([step('MODE → COMP. Ingresá 10.', ['key-mode', 'key-1', 'key-0']), step('SHIFT → ÷ (nCr), ingresá 3 y pulsá =.', ['key-shift', 'key-divide', 'key-3', 'key-equals'], '10 nCr 3 = 120')], regional),
      'classwiz-x': proc([step('MENU → Calcular. Ingresá 10.', ['key-menu', 'key-1', 'key-0']), step('SHIFT → ÷ (nCr), ingresá 3 y pulsá =.', ['key-shift', 'key-divide', 'key-3', 'key-equals'], '120')], regional),
      'classwiz-cw': proc([step('HOME → Calcular. Ingresá 10.', ['key-home', 'key-1', 'key-0']), step('CATALOG → Probabilidad → Combinación(C). Ingresá 3 y EXE.', ['key-catalog', 'key-3', 'key-exe'], '120')], regional),
    }, references: refs('function_calculations/permutation.html', 'advanced_calculations/probability.html', 17, 18),
    limitations: ['Usá enteros 0 ≤ r ≤ n. Si el orden importa, corresponde nPr. Los valores grandes pueden superar el rango de cálculo.'], related: ['binomial-probability'],
  },
  {
    id: 'numerical-solve', title: 'Resolver una ecuación con SOLVE', topic: 'ecuaciones', courses: ['matematica-general', ...calculus],
    keywords: ['solve', 'solver', 'resolver', 'ecuacion', 'raiz', 'Newton'], description: 'Encontrá una solución numérica de una ecuación a partir de un valor inicial.',
    expression: 'x^2-2=0,\\qquad x_0=1', result: 'x\\approx1.414213562',
    procedures: {
      'es-plus': proc([
        step('MODO (MODE) → COMP.', ['key-mode', 'key-1']),
        step('Ingresá X² − 2, sin pulsar =. Para X, usá ALPHA y la tecla ) que tiene la letra X arriba. Una expresión sin signo igual se interpreta como igual a cero.', ['key-alpha', 'key-right-paren', 'key-square', 'key-subtract', 'key-2'], 'X² − 2'),
        step('SHIFT → CALC (SOLVE). Cuando pida el valor inicial de X, ingresá 1 y pulsá =.', ['key-shift', 'key-calc', 'key-1', 'key-equals'], 'X = 1.414213562'),
        step('Revisá que L−R sea cercano a cero: es el residuo al sustituir la solución. AC sale de SOLVE.', ['key-ac'], 'L−R ≈ 0'),
      ], 'SOLVE está disponible en COMP y usa el método de Newton. ' + regional),
      'classwiz-x': proc([
        step('MENU → Calcular (Calculate).', ['key-menu']),
        step('Ingresá x² − 2 con la tecla x. No pulsés = todavía: SOLVE interpreta la expresión como x² − 2 = 0.', ['key-x', 'key-square', 'key-subtract', 'key-2'], 'x² − 2'),
        step('SHIFT → CALC (SOLVE). En el valor inicial de x, ingresá 1 y pulsá = para calcular.', ['key-shift', 'key-calc', 'key-1', 'key-equals'], 'x = 1.414213562'),
        step('Comprobá que L−R sea cercano a cero. AC vuelve al cálculo habitual.', ['key-ac'], 'L−R ≈ 0'),
      ], regional),
      'classwiz-cw': proc([
        step('HOME → Ecuación → OK. Seleccioná Resolver (Solver en inglés) y confirmá con OK.', ['key-home', 'key-ok']),
        step('Ingresá x² − 2 con la tecla x y pulsá EXE. La expresión se interpreta como igual a cero.', ['key-x', 'key-square', 'key-subtract', 'key-2', 'key-exe'], 'x² − 2'),
        step('En Resolver Para, elegí x y pulsá OK. Ingresá 1 como valor inicial y EXE.', ['key-ok', 'key-1', 'key-exe'], 'x = 1'),
        step('Con Ejecutar seleccionado, pulsá EXE. Leé x y el residuo L−R.', ['key-exe'], 'x = 1.414213562\nL−R ≈ 0'),
      ], 'En CW la función está en Ecuación → Resolver, no en Calcular. ' + regional),
    }, references: [
      { title: 'CASIO · LA PLUS: uso de SOLVE', url: es + 'function_calculations/using_SOLVE.html' },
      { title: 'CASIO · LA X: manual oficial, función SOLVE', url: laX },
      { title: 'CASIO · EX: manual oficial, función SOLVE', url: ex },
      { title: 'CASIO · CW: uso de Resolver', url: cw + 'using_calculator_apps/equation_calculations.html' },
    ],
    modelOverrides: Object.fromEntries(['fx-570LA-X', 'fx-991LA-X'].map(id => [id, proc([
      step('MENU → Calcular. Ingresá x² − 2, sin pulsar =.', ['key-menu', 'key-x', 'key-square', 'key-subtract', 'key-2'], 'x² − 2'),
      step('SHIFT → CALC (SOLVE). En la fila de x ingresá 1 y confirmá con =.', ['key-shift', 'key-calc', 'key-1', 'key-equals'], 'x = 1'),
      step('Dejá resaltada la fila x, que es la variable por resolver, y pulsá = para calcular.', ['key-equals'], 'x = 1.414213562'),
      step('Comprobá el residuo L−R. AC sale de SOLVE.', ['key-ac'], 'L−R ≈ 0'),
    ], 'El editor de SOLVE en LA X permite elegir la variable resaltando su fila. Usá el valor inicial 1 para encontrar la raíz positiva.')])),
    limitations: ['Es una aproximación numérica, no un despeje simbólico. Newton devuelve una solución, aunque existan varias.', 'El valor inicial importa. En este ejemplo también existe −√2: probá −1 para buscar esa raíz. Evitá 0 porque la derivada se anula allí.', 'Un mensaje de error no demuestra que la ecuación no tenga solución. Revisá la entrada y probá otro valor inicial cercano a la raíz esperada.'], related: ['linear-system', 'numerical-derivative'],
  },
];
