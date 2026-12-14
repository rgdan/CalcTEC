import type { ScreenMath } from "./calculators";
export type FamilyId = 'es-plus' | 'classwiz-x' | 'classwiz-cw';
export interface Course { id: string; code: string; name: string; source: string }
export interface GuideStep { text: string; keys?: string[]; screen: string; screenMath?: ScreenMath }
export interface Procedure { supported: boolean; note?: string; setup: { mode: string; input: string; note?: string }; steps: GuideStep[] }
export interface Guide {
  id: string; title: string; topic: string; courses: string[]; keywords: string[];
  description: string; expression: string; result: string; limitations?: string[];
  procedures: Record<FamilyId, Procedure>;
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
  estadistica: 'Estadística descriptiva', calculo: 'Cálculo numérico', residuos: 'Residuos',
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
const step = (text: string, keys: string[] = [], screen = '', screenMath?: ScreenMath): GuideStep => ({ text, keys, screen, screenMath });
const proc = (steps: GuideStep[], note?: string): Procedure => ({ supported: true, steps, note, setup: { mode: '', input: '' } });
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

function complexProcedures(kind: 'multiply' | 'modulus' | 'power' | 'root'): Record<FamilyId, Procedure> {
  return Object.fromEntries((['es-plus', 'classwiz-x', 'classwiz-cw'] as FamilyId[]).map(family => {
    const cw = family === 'classwiz-cw';
    const older = family === 'es-plus';
    const imaginary = cw ? ['key-shift', 'key-9'] : ['key-eng'];
    const iText = cw ? 'SHIFT → 9 introduce i.' : 'ENG introduce i directamente, sin SHIFT.';
    const evaluate = cw ? 'key-exe' : 'key-equals';
    const confirm = cw ? 'EXE' : '=';
    const steps = [step(cw ? 'HOME → Complejos → OK. Pulsá AC para empezar una expresión.' : older ? 'MODE → CMPLX. Pulsá AC para empezar una expresión.' : 'MENU → Complejos. Pulsá AC para empezar una expresión.', cw ? ['key-home', 'key-ok', 'key-ac'] : [older ? 'key-mode' : 'key-menu', 'key-2', 'key-ac'], 'Pantalla de Complejos vacía.', { kind: 'blank' })];
    if (kind === 'multiply') {
      const expression = '(2+3i)×(1−2i)';
      steps.push(step(`Ingresá ${expression}, incluyendo los paréntesis. ${iText} Usá la resta entre 1 y 2i.`, ['key-left-paren', 'key-2', 'key-add', 'key-3', ...imaginary, 'key-right-paren', 'key-multiply', 'key-left-paren', 'key-1', 'key-subtract', 'key-2', ...imaginary, 'key-right-paren'], expression, { kind: 'complex-expression', expression }), step(`Pulsá ${confirm}. La expresión queda arriba y el resultado 8−i aparece abajo a la derecha.`, [evaluate], `${expression}\n8−i`, { kind: 'complex-expression', expression, result: '8−i' }));
    } else if (kind === 'modulus') {
      steps.push(step(cw ? 'CATALOG → Cálculo Numérico → Valor Absoluto. Aparece la plantilla con barras.' : older ? 'Pulsá SHIFT → hyp (Abs). En entrada Natural aparece la plantilla con barras.' : 'Pulsá SHIFT → ( (Abs). En entrada Natural aparece la plantilla con barras.', cw ? ['key-catalog'] : ['key-shift', older ? 'key-hyp' : 'key-left-paren'], '|□|', { kind: 'complex-absolute', expression: '□' }), step(`Dentro de las barras ingresá 3+4i. ${iText} Pulsá ▶ para salir de la plantilla.`, ['key-3', 'key-add', 'key-4', ...imaginary, 'key-right'], '|3+4i|', { kind: 'complex-absolute', expression: '3+4i' }), step(`Pulsá ${confirm}. Conservá |3+4i| arriba; el módulo 5 aparece abajo a la derecha.`, [evaluate], '|3+4i|\n5', { kind: 'complex-absolute', expression: '3+4i', result: '5' }));
    } else if (kind === 'power') {
      const screenMath: ScreenMath = older ? { kind: 'complex-expression', expression: 'i' } : { kind: 'complex-power', exponent: '25' };
      steps.push(step(older ? 'ES PLUS no admite una potencia compleja general con esta tecla. Reducí el exponente: 25=4×6+1, por lo que i²⁵=i. Ingresá i con ENG para comprobar el valor reducido.' : `Ingresá i y pulsá x^□. Escribí 25 y pulsá ▶ para salir del exponente. ${iText}`, older ? imaginary : [...imaginary, 'key-power', 'key-2', 'key-5', 'key-right'], older ? 'i' : 'i²⁵', screenMath), step(`Pulsá ${confirm}. El resultado es i.`, [evaluate], older ? 'i\ni' : 'i²⁵\ni', { ...screenMath, result: 'i' }));
    } else {
      steps.push(step('Para √(−4), usá la identidad √(−a)=√a×i, con a>0. Pulsá √ para abrir la raíz de la parte positiva.', ['key-sqrt'], '√□', { kind: 'imaginary-root', radicand: '□' }), step(`Ingresá 4, pulsá ▶ para salir de la raíz y luego × e i. ${iText} La multiplicación por i debe quedar fuera de la raíz.`, ['key-4', 'key-right', 'key-multiply', ...imaginary], '√4×i', { kind: 'imaginary-root', radicand: '4', multiplyByI: true }), step(`Pulsá ${confirm}. La raíz principal es 2i; la expresión queda arriba y el resultado abajo a la derecha.`, [evaluate], '√4×i\n2i', { kind: 'imaginary-root', radicand: '4', multiplyByI: true, result: '2i' }));
    }
    return [family, proc(steps, regional)];
  })) as Record<FamilyId, Procedure>;
}

function polarProcedures(): Record<FamilyId, Procedure> {
  return Object.fromEntries((['es-plus', 'classwiz-x', 'classwiz-cw'] as FamilyId[]).map(family => {
    const older = family === 'es-plus';
    const cwModel = family === 'classwiz-cw';
    const separator = older ? ',' : ';';
    const expression = `Pol(3${separator}4)`;
    const steps = [step(older ? 'MODE → 1:COMP. La conversión se hace en el modo de cálculo normal.' : cwModel ? 'HOME → Calcular → OK. Usá la aplicación Calcular, con Verificación desactivada.' : 'MENU → 1:Calcular (Calculate). La conversión se hace en Calcular.', cwModel ? ['key-home', 'key-ok', 'key-ac'] : [older ? 'key-mode' : 'key-menu', 'key-1', 'key-ac'], 'Pantalla de Calcular vacía.', { kind: 'blank' })];
    if (family === 'classwiz-x') {
      const rows = ['1:Input/Output', '2:Angle Unit', '3:Number Format', '4:Engineer Symbol'];
      steps.push(step('Pulsá SHIFT → MENU (SETUP). Buscá 2:Angle Unit (Unidad angular).', ['key-shift', 'key-menu'], rows.join('\n'), { kind: 'setup-menu', rows, scroll: true }), step('Pulsá 2:Angle Unit. El menú permite elegir grados, radianes o gradianes.', ['key-2'], '1:Degree\n2:Radian\n3:Gradian', { kind: 'setup-menu', rows: ['1:Degree', '2:Radian', '3:Gradian'] }), step('Pulsá 1:Degree para que θ salga en grados. Quedás de vuelta en Calcular; pulsá AC para limpiar la entrada.', ['key-1', 'key-ac'], 'Pantalla de Calcular vacía. Unidad angular: Degree.', { kind: 'blank' }));
    } else {
      steps.push(step(older ? 'SHIFT → MODE (SETUP) → 3:Deg. Volvé a COMP y pulsá AC. Usá MthIO (Natural) para el formato mostrado.' : 'CONFIG → Ajustes de Calc → Unidad angular → Grado sexag (D). Volvé a Calcular y pulsá AC.', older ? ['key-shift', 'key-mode', 'key-3', 'key-ac'] : ['key-config', 'key-back', 'key-ac'], 'Pantalla de Calcular vacía. Unidad angular: grados.', { kind: 'blank' }));
    }
    steps.push(step(cwModel ? 'CATALOG → Áng/Coord/Sexag → Rectang a Polar. Se inserta Pol(. Ingresá 3, el separador ; con SHIFT → ), luego 4 y cerrá con ).' : `Pulsá SHIFT → + (Pol): se inserta Pol(. Ingresá 3, el separador ${separator} con SHIFT → ), luego 4 y cerrá con ).`, cwModel ? ['key-catalog', 'key-3', 'key-shift', 'key-right-paren', 'key-4', 'key-right-paren'] : ['key-shift', 'key-add', 'key-3', 'key-shift', 'key-right-paren', 'key-4', 'key-right-paren'], expression, { kind: 'polar', separator }), step(`Pulsá ${cwModel ? 'EXE' : '='}. La expresión queda arriba; abajo aparecen r=5 y θ=53.13010235. El ángulo está en grados.`, [cwModel ? 'key-exe' : 'key-equals'], `${expression}\nr=5${separator}θ=53.13010235`, { kind: 'polar', separator, solved: true }));
    return [family, proc(steps, 'El separador de argumentos puede ser ; o , según la versión regional. Usá la leyenda sobre la tecla ). No es la tecla de coma decimal.')];
  })) as Record<FamilyId, Procedure>;
}

function classwizEquation(polynomial: boolean): Procedure {
  const equation = polynomial ? 'quadratic' : 'system';
  const empty = polynomial ? [['0', '0', '0']] : [['0', '0', '0'], ['0', '0', '0']];
  const coefficients = polynomial ? [['1', '−5', '6']] : [['1', '2', '3'], ['2', '3', '4']];
  const editor = (filled: boolean): ScreenMath => ({ kind: 'equation-editor', equation, coefficients: filled ? coefficients : empty, selected: filled ? [coefficients.length - 1, 2] : [0, 0] });
  const editorText = (filled: boolean) => polynomial
    ? filled ? '1x²+−5x+6\nCelda c: 6' : '0x²+0x+0\nCelda a: 0'
    : filled ? '{1x+2y=3\n{2x+3y=4\nCelda c₂: 4' : '{0x+0y=0\n{0x+0y=0\nCelda a₁: 0';
  return proc([
    step('MENU → Ecuación/Func (Equation/Func).', ['key-menu'], '1:Simul Equation\n2:Polynomial', { kind: 'equation-menu' }),
    step(polynomial ? 'Elegí 2:Polynomial. Se pide el grado del polinomio.' : 'Elegí 1:Simul Equation. Se pide el número de incógnitas.', [polynomial ? 'key-2' : 'key-1'], polynomial ? 'Polynomial\nDegree?\n\nSelect 2~4' : 'Simul Equation\nNumber of\nUnknowns?\nSelect 2~4', { kind: 'equation-prompt', equation: polynomial ? 'polynomial' : 'system' }),
    step(polynomial ? 'Pulsá 2 para una ecuación cuadrática. El editor pide a, b y c de ax²+bx+c=0.' : 'Pulsá 2 para dos incógnitas. Cada fila del editor tiene la forma ax+by=c.', ['key-2'], editorText(false), editor(false)),
    step(polynomial ? 'Ingresá a=1, b=−5 y c=6. Pulsá = después de 1 y de −5; dejá 6 escrito en el último campo. Usá (−) para el signo de −5. No escribás x ni =0: solo los coeficientes.' : 'Ingresá 1, 2, 3 en la primera fila y 2, 3, 4 en la segunda. Pulsá = entre datos; dejá el último 4 escrito, sin confirmarlo todavía.', polynomial ? ['key-1', 'key-equals', 'key-negative', 'key-5', 'key-equals', 'key-6'] : ['key-1', 'key-equals', 'key-2', 'key-equals', 'key-3', 'key-equals', 'key-2', 'key-equals', 'key-3', 'key-equals', 'key-4'], editorText(true), editor(true)),
    step(`Confirmá el último coeficiente con =. Pulsá = una vez más para calcular: aparece ${polynomial ? 'x₁=3' : 'x=−1'} en su propia pantalla.`, ['key-equals', 'key-equals'], polynomial ? 'x₁=\n3' : 'x=\n−1', { kind: 'equation-result', label: polynomial ? 'x₁=' : 'x=', value: polynomial ? '3' : '−1' }),
    step(`Pulsá ▼ para ver ${polynomial ? 'la segunda raíz, x₂=2' : 'la siguiente incógnita, y=2'}. Cada solución se muestra por separado.`, ['key-down'], polynomial ? 'x₂=\n2' : 'y=\n2', { kind: 'equation-result', label: polynomial ? 'x₂=' : 'y=', value: '2' }),
  ], 'Pantallas de fx-570EX / fx-991EX. El campo seleccionado se invierte y su valor se muestra abajo a la derecha. AC vuelve al editor de coeficientes; las flechas recorren las soluciones.');
}

function polynomialProcedures(): Record<FamilyId, Procedure> {
  return {
    'es-plus': proc([
      step('MODE → EQN. Elegí la opción ax²+bx+c=0 (cuadrática).', ['key-mode'], 'a     b     c\n0     0     0'),
      step('Ingresá 1, −5 y 6 en a, b y c. Confirmá los dos primeros con = y dejá 6 escrito. Usá (−) para −5.', ['key-1', 'key-equals', 'key-negative', 'key-5', 'key-equals', 'key-6'], 'a     b     c\n1    −5     6'),
      step('Confirmá 6 con = y pulsá = una vez más para calcular la primera raíz.', ['key-equals', 'key-equals'], 'X₁=\n3', { kind: 'equation-result', label: 'X₁=', value: '3' }),
      step('Pulsá ▼ para ver la segunda raíz.', ['key-down'], 'X₂=\n2', { kind: 'equation-result', label: 'X₂=', value: '2' }),
    ], 'EQN admite ecuaciones de grado 2 y 3. Elegí el tipo de ecuación por su fórmula.'),
    'classwiz-x': classwizEquation(true),
    'classwiz-cw': proc([
      step('HOME → Ecuación → Polinómica → grado 2 (ax²+bx+c=0).', ['key-home'], '0x²+0x+0=0\nCelda a: 0', { kind: 'equation-editor', equation: 'quadratic', coefficients: [['0', '0', '0']], selected: [0, 0] }),
      step('Ingresá a=1, b=−5 y c=6. Confirmá los dos primeros con EXE y dejá 6 escrito. SHIFT → − introduce el signo negativo (−) de −5.', ['key-1', 'key-exe', 'key-shift', 'key-subtract', 'key-5', 'key-exe', 'key-6'], '1x²+−5x+6=0\nCelda c: 6', { kind: 'equation-editor', equation: 'quadratic', coefficients: [['1', '−5', '6']], selected: [0, 2] }),
      step('Confirmá 6 con EXE. Pulsá EXE una vez más para calcular la primera raíz.', ['key-exe', 'key-exe'], 'x₁=\n3', { kind: 'equation-result', label: 'x₁=', value: '3' }),
      step('Pulsá ▼ para ver la segunda raíz.', ['key-down'], 'x₂=\n2', { kind: 'equation-result', label: 'x₂=', value: '2' }),
    ], 'La aplicación Ecuación admite polinomios de grado 2, 3 y 4.'),
  };
}

function classwizMatrix(operation: string, second: boolean): Procedure {
  const define: ScreenMath = { kind: 'matrix-menu', title: 'Define Matrix', rows: [['1:MatA', '2:MatB'], ['3:MatC', '4:MatD']] };
  const editorMenu: ScreenMath = { kind: 'matrix-menu', rows: [['1:Define Matrix'], ['2:Edit Matrix'], ['3:Matrix Calc']], page: 1 };
  const calculateMenu: ScreenMath = { kind: 'matrix-menu', rows: [['1:Define Matrix'], ['2:Edit Matrix'], ['3:MatA', '4:MatB'], ['5:MatC', '6:MatD']], page: 1 };
  const operations: ScreenMath = { kind: 'matrix-menu', rows: [['1:MatAns'], ['2:Determinant'], ['3:Transposition'], ['4:Identity']], page: 2 };
  const menuText = (menu: Extract<ScreenMath, { kind: 'matrix-menu' }>) => [menu.title, ...menu.rows.map(row => row.join('  '))].filter(Boolean).join('\n');
  const menuStep = (text: string, keys: string[], menu: Extract<ScreenMath, { kind: 'matrix-menu' }>) => step(text, keys, menuText(menu), menu);
  const enterMatrix = (name: string, values: string[][]) => [
    step(`Elegí ${name === 'MatA' ? '1:MatA' : '2:MatB'}. Primero se pide el número de filas.`, [name === 'MatA' ? 'key-1' : 'key-2'], `${name}\nNumber of Rows?\n\nSelect 1~4`, { kind: 'matrix-dimensions', name, dimension: 'rows' }),
    step('Pulsá 2 para definir dos filas. Ahora se pide el número de columnas.', ['key-2'], `${name}\nNumber of\nColumns?\nSelect 1~4`, { kind: 'matrix-dimensions', name, dimension: 'columns' }),
    step('Pulsá 2 para definir dos columnas. Se abre el editor 2×2, con la primera celda seleccionada.', ['key-2'], `${name}=\n[0  0]\n[0  0]\n0`, { kind: 'matrix-editor', name, values: [['0', '0'], ['0', '0']], selected: [0, 0] }),
    step(`Ingresá ${values.flat().join(', ')} por filas. Pulsá = después de los primeros tres datos; dejá escrito el último, ${values[1][1]}, en la celda inferior derecha.`, values.flat().flatMap((value, index) => index < 3 ? [`key-${value}`, 'key-equals'] : [`key-${value}`]), `${name}=\n[${values[0].join('  ')}]\n[${values[1].join('  ')}]\n${values[1][1]}`, { kind: 'matrix-editor', name, values, selected: [1, 1] }),
  ];
  const expression = operation === 'det(MatA)' ? 'Det(MatA)' : operation === 'MatA⁻¹' ? operation : operation === 'Trn(MatA)' ? operation : 'MatA×MatB';
  const steps: GuideStep[] = [
    menuStep('MENU → Matriz (Matrix). Se abre Define Matrix para elegir dónde guardar la matriz.', ['key-menu'], define),
    ...enterMatrix('MatA', [['1', '2'], ['3', '4']]),
    ...(second ? [
      menuStep('Pulsá = para guardar el último elemento de MatA. OPTN abre las opciones del editor.', ['key-equals', 'key-optn'], editorMenu),
      menuStep('Elegí 1:Define Matrix para crear la segunda matriz.', ['key-1'], define),
      ...enterMatrix('MatB', [['2', '0'], ['1', '2']]),
    ] : []),
    menuStep(`Pulsá = para guardar el último elemento de ${second ? 'MatB' : 'MatA'}. Abrí OPTN: estas son las opciones del editor, no las de cálculo.`, ['key-equals', 'key-optn'], editorMenu),
    step('Elegí 3:Matrix Calc para salir del editor y entrar a la pantalla de cálculo matricial. AC también permite salir del editor.', ['key-3'], 'Pantalla de cálculo matricial vacía.', { kind: 'blank' }),
    menuStep('Abrí OPTN de nuevo. En la pantalla de cálculo, MatA y MatB aparecen como 3 y 4.', ['key-optn'], calculateMenu),
  ];
  if (operation === 'det(MatA)' || operation === 'Trn(MatA)') {
    steps.push(
      menuStep('Pulsá ▼ para ver las operaciones matriciales.', ['key-down'], operations),
      step(`Elegí ${operation === 'det(MatA)' ? '2:Determinant' : '3:Transposition'}. Se inserta ${operation === 'det(MatA)' ? 'Det(' : 'Trn('}; todavía falta indicar la matriz.`, [operation === 'det(MatA)' ? 'key-2' : 'key-3'], operation === 'det(MatA)' ? 'Det(' : 'Trn(', { kind: 'matrix-expression', expression: operation === 'det(MatA)' ? 'Det(' : 'Trn(' }),
      menuStep('Abrí OPTN para insertar la matriz guardada.', ['key-optn'], calculateMenu),
      step(`Elegí 3:MatA y cerrá el paréntesis con ). La expresión completa es ${expression}.`, ['key-3', 'key-right-paren'], expression, { kind: 'matrix-expression', expression }),
    );
  } else {
    steps.push(step('Elegí 3:MatA para insertar la matriz guardada.', ['key-3'], 'MatA', { kind: 'matrix-expression', expression: 'MatA' }));
    if (second) steps.push(
      menuStep('Pulsá × y abrí OPTN para insertar la segunda matriz.', ['key-multiply', 'key-optn'], calculateMenu),
      step('Elegí 4:MatB. Revisá que la expresión sea MatA×MatB, en ese orden.', ['key-4'], expression, { kind: 'matrix-expression', expression }),
    );
    else steps.push(step('Pulsá x⁻¹ para aplicar la inversa a MatA.', ['key-reciprocal'], expression, { kind: 'matrix-expression', expression }));
  }
  if (operation === 'det(MatA)') steps.push(step('Pulsá =. La pantalla conserva Det(MatA) arriba y muestra el determinante −2 a la derecha, en la línea siguiente.', ['key-equals'], 'Det(MatA)\n−2', { kind: 'matrix-expression', expression, result: '−2' }));
  else {
    const values = second ? [['4', '4'], ['10', '8']] : operation === 'MatA⁻¹' ? [['−2', '1'], ['1.5', '−0.5']] : [['1', '3'], ['2', '4']];
    steps.push(step('Pulsá =. Se abre MatAns con la matriz resultado; el valor de la celda seleccionada también se muestra abajo a la derecha.', ['key-equals'], `MatAns=\n[${values[0].join('  ')}]\n[${values[1].join('  ')}]\n${values[0][0]}`, { kind: 'matrix-editor', name: 'MatAns', values, selected: [0, 0] }));
  }
  return proc(steps, 'Pantallas de fx-570EX / fx-991EX. OPTN muestra opciones distintas en el editor y en la pantalla de cálculo. MatA y MatB se insertan desde el menú; no se escriben letra por letra. Máximo 4×4; MatA, MatB, MatC y MatD.');
}

function matrixProcedures(operation: string, second = false): Record<FamilyId, Procedure> {
  return {
    'es-plus': proc([
      step('MODE → MATRIX. Elegí MatA y dimensión 2×2.', ['key-mode'], 'MatA\n0  0\n0  0'),
      step('Ingresá 1, 2, 3, 4 por filas; confirmá cada elemento con =.', ['key-1', 'key-equals', 'key-2', 'key-equals', 'key-3', 'key-equals', 'key-4', 'key-equals'], 'MatA\n1  2\n3  4'),
      ...(second ? [step('SHIFT → 4 (MATRIX) → Dim → MatB → 2×2. Ingresá 2, 0, 1, 2.', ['key-shift', 'key-4', 'key-equals'], 'MatB\n2  0\n1  2')] : []),
      step(`AC. ${operation === 'det(MatA)' ? 'SHIFT → 4 → det; SHIFT → 4 → MatA; cerrá el paréntesis.' : operation === 'Trn(MatA)' ? 'SHIFT → 4 → Trn; SHIFT → 4 → MatA; cerrá el paréntesis.' : operation === 'MatA⁻¹' ? 'SHIFT → 4 → MatA; pulsá x⁻¹.' : 'SHIFT → 4 → MatA; ×; SHIFT → 4 → MatB.'} Pulsá =.`, operation === 'MatA⁻¹' ? ['key-reciprocal', 'key-equals'] : ['key-equals'], operation),
    ], 'Máximo 3×3; MatA, MatB y MatC. ' + regional),
    'classwiz-x': classwizMatrix(operation, second),
    'classwiz-cw': proc([
      step('HOME → Matriz → OK. TOOLS → MatA; definí 2 filas y 2 columnas, y Confirmar.', ['key-home', 'key-tools'], 'MatA\n0  0\n0  0'),
      step('Ingresá 1, 2, 3, 4 por filas con EXE.', ['key-1', 'key-exe', 'key-2', 'key-exe', 'key-3', 'key-exe', 'key-4', 'key-exe'], 'MatA\n1  2\n3  4'),
      ...(second ? [step('TOOLS → MatB → 2×2 → Confirmar. Ingresá 2, 0, 1, 2 con EXE.', ['key-tools', 'key-exe'], 'MatB\n2  0\n1  2')] : []),
      step(`AC. ${operation === 'det(MatA)' ? 'CATALOG → Matriz → Calc de Matriz → Determinante. CATALOG → Matriz → MatA; cerrá el paréntesis.' : operation === 'Trn(MatA)' ? 'CATALOG → Matriz → Calc de Matriz → Transpuesta. CATALOG → Matriz → MatA; cerrá el paréntesis.' : operation === 'MatA⁻¹' ? 'CATALOG → Matriz → MatA. CATALOG → Matriz → Calc de Matriz → Inversa de Matriz.' : 'CATALOG → Matriz → MatA; ×; CATALOG → Matriz → MatB.'} Pulsá EXE.`, ['key-exe'], operation),
    ], 'Máximo 4×4; cuatro variables matriciales. ' + regional),
  };
}

function vectorProcedures(operation: string, both = false): Record<FamilyId, Procedure> {
  return {
    'es-plus': proc([
      step('MODE → VECTOR → VctA → 3 dimensiones. Ingresá 1, 2, 3 con =.', ['key-mode', 'key-equals'], 'VECTOR\nVctA: (1, 2, 3)'),
      ...(both ? [step('SHIFT → 5 (VECTOR) → Dim → VctB → 3 dimensiones. Ingresá 4, 5, 6 con =.', ['key-shift', 'key-5', 'key-equals'], 'VctB: (4, 5, 6)')] : []),
      step(`AC. Insertá vectores desde SHIFT → 5. ${operation === 'VctA × VctB' ? 'Usá × para el producto cruz.' : operation === 'VctA · VctB' ? 'Elegí P Esc (Dot) entre ambos vectores.' : 'Abrí Abs con SHIFT y la tecla que lleva Abs; insertá VctA y cerrá el paréntesis.'} Pulsá =.`, ['key-ac', 'key-shift', 'key-5', 'key-equals'], operation),
    ], regional),
    'classwiz-x': proc([
      step('MENU → Vector → VctA → 3 dimensiones. Ingresá 1, 2, 3 con =.', ['key-menu', 'key-equals'], 'Vector\nVctA: (1, 2, 3)'),
      ...(both ? [step('OPTN → Definir vector → VctB → 3 dimensiones. Ingresá 4, 5, 6 con =.', ['key-optn', 'key-equals'], 'VctB: (4, 5, 6)')] : []),
      step(`AC. Insertá VctA y VctB desde OPTN. ${operation === 'VctA × VctB' ? 'Usá × entre los vectores.' : operation === 'VctA · VctB' ? 'Elegí Prod escalar (Dot Product) en OPTN entre los vectores.' : 'Aplicá Abs a VctA (SHIFT y la tecla con Abs).'} Pulsá =.`, ['key-ac', 'key-optn', 'key-equals'], operation),
    ], regional),
    'classwiz-cw': proc([
      step('HOME → Vector. TOOLS → VctA → 3 dimensiones → Confirmar. Ingresá 1, 2, 3 con EXE.', ['key-home', 'key-tools', 'key-exe'], 'Vector\nVctA: (1, 2, 3)'),
      ...(both ? [step('TOOLS → VctB → 3 dimensiones → Confirmar. Ingresá 4, 5, 6 con EXE.', ['key-tools', 'key-exe'], 'VctB: (4, 5, 6)')] : []),
      step(operation === 'Abs(VctA)' ? 'AC. CATALOG → Cálculo Numérico → Valor Absoluto. Insertá VctA desde CATALOG → Vector, cerrá el paréntesis y EXE.' : `AC. CATALOG → Vector → VctA. CATALOG → Vector → Calc Vector → ${operation.includes('·') ? 'Prod escalar' : 'Producto Cruz'}. Insertá VctB y EXE.`, ['key-catalog', 'key-exe'], operation),
    ], regional),
  };
}

function classwizDistribution(type: string, fields: string, value: string): Procedure {
  const firstPage = ['1:Normal PD', '2:Normal CD', '3:Inverse Normal', '4:Binomial PD'];
  const secondPage = ['1:Binomial CD', '2:Poisson PD', '3:Poisson CD'];
  const pageTwo = secondPage.some(row => row.slice(2) === type);
  const rows = pageTwo ? secondPage : firstPage;
  const choice = rows.findIndex(row => row.slice(2) === type) + 1;
  const variable = !type.includes('Normal');
  const parameters = fields.split('; ').map(field => {
    const [label, value] = field.split(' = ');
    return { label, value };
  });
  const editor = (filled: boolean): ScreenMath => ({
    kind: 'distribution-editor', title: type,
    fields: parameters.map(({ label, value }) => ({ label, value: filled ? value : '0' })),
    selected: filled ? parameters.length - 1 : 0,
  });
  const editorText = (filled: boolean) => `${type}\n${parameters.map(({ label, value }) => `${label}:${filled ? value : '0'}`).join('\n')}`;
  const resultLabel = type === 'Inverse Normal' ? 'XInv=' : 'P=';
  return proc([
    step('MENU → Distribución (Distribution). Se abre la primera página de funciones.', ['key-menu'], firstPage.join('\n'), { kind: 'distribution-menu', rows: firstPage, page: 1 }),
    ...(pageTwo ? [step('Pulsá ▼ para ver la segunda página. La numeración vuelve a empezar en 1.', ['key-down'], secondPage.join('\n'), { kind: 'distribution-menu', rows: secondPage, page: 2 })] : []),
    step(`Elegí ${choice}:${type}.`, [`key-${choice}`], variable ? '1:List\n2:Variable' : editorText(false), variable ? { kind: 'distribution-menu', rows: ['1:List', '2:Variable'] } : editor(false)),
    ...(variable ? [step('Elegí 2:Variable para calcular con un solo valor de x.', ['key-2'], editorText(false), editor(false))] : []),
    step(`Ingresá ${fields}. Confirmá con = para avanzar entre campos; dejá escrito el último dato, sin pulsar = todavía.`, ['key-equals'], editorText(true), editor(true)),
    step(`Confirmá el último dato con =. Pulsá = una vez más para obtener ${type === 'Inverse Normal' ? 'el cuantil' : 'la probabilidad'}.`, ['key-equals', 'key-equals'], `${resultLabel}\n${value}`, { kind: 'distribution-result', label: resultLabel, value }),
  ], 'Pantallas de fx-570EX / fx-991EX. Los ceros ilustran los datos iniciales; si aparecen valores guardados, reemplazalos todos. En LA X los nombres pueden aparecer en español.');
}

function distributionProcedures(type: string, fields: string, alternative?: string): Record<FamilyId, Procedure> {
  const spanishType: Record<string, string> = {
    'Binomial PD': 'DP Binomial', 'Binomial CD': 'DA Binomial',
    'Normal CD': 'DA Normal', 'Inverse Normal': 'Normal Inversa', 'Poisson PD': 'DP Poisson', 'Poisson CD': 'DA Poisson',
  };
  const selection = `${spanishType[type]} (${type} en inglés)`;
  const parameters = fields.replace('Lower', 'Inf. (Lower)').replace('Upper', 'Sup. (Upper)').replace('Area', 'Área (Area)');
  return {
    'es-plus': {
      supported: false,
      setup: { mode: '', input: '' },
      note: `No hay una aplicación de distribuciones ni una función directa ${type}. ${alternative ? 'La siguiente alternativa evalúa la fórmula del ejemplo.' : 'No se publica una secuencia directa para esta operación.'}`,
      steps: alternative ? [step('MODE → COMP.', ['key-mode']), step(`Ingresá ${alternative}. Usá nCr o ! mediante SHIFT y su leyenda cuando corresponda; cerrá los paréntesis y pulsá =.`, ['key-shift', 'key-equals'], alternative)] : [],
    },
    'classwiz-x': classwizDistribution(type, fields, ({ 'Binomial PD': '0.3125', 'Binomial CD': '0.5', 'Normal CD': '0.6826894921', 'Inverse Normal': '1.959963985', 'Poisson PD': '0.2240418077', 'Poisson CD': '0.4231900811' } as Record<string, string>)[type]),
    'classwiz-cw': proc([
      step(`HOME → Distribución → ${selection}.`, ['key-home']),
      ...(!type.includes('Normal') ? [step('Elegí Variable.', ['key-exe'])] : []),
      step(`Completá los campos por nombre: ${parameters}. Confirmá cada dato con EXE.`, ['key-exe'], fields),
      step('Seleccioná Ejecutar y confirmá con OK.', ['key-ok']),
    ], 'La precisión documentada de las distribuciones es de hasta 6 cifras significativas. ' + regional),
  };
}

function countingProcedures(operator: 'C' | 'P', value: string): Record<FamilyId, Procedure> {
  return Object.fromEntries((['es-plus', 'classwiz-x', 'classwiz-cw'] as FamilyId[]).map(family => {
    const cwModel = family === 'classwiz-cw';
    const older = family === 'es-plus';
    const expression = `10${operator}3`;
    const open = older ? 'MODE → COMP' : cwModel ? 'HOME → Calcular' : 'MENU → Calcular';
    const operation = operator === 'C' ? 'combinaciones' : 'permutaciones';
    const insert = cwModel
      ? `CATALOG → Probabilidad → ${operator === 'C' ? 'Combinación(C)' : 'Permutación(P)'}`
      : `SHIFT → ${operator === 'C' ? '÷ (nCr)' : '× (nPr)'}`;
    return [family, proc([
      step(`${open}. Ingresá 10. Si ya estás en Complejos (${older ? 'CMPLX' : 'Complex'}), podés seguir ahí con estos enteros reales.`, [older ? 'key-mode' : cwModel ? 'key-home' : 'key-menu', 'key-1', 'key-0'], '10', { kind: 'expression', expression: '10' }),
      step(`${insert}. Ingresá 3: la pantalla muestra ${expression}.`, cwModel ? ['key-catalog', 'key-3'] : ['key-shift', operator === 'C' ? 'key-divide' : 'key-multiply', 'key-3'], expression, { kind: 'expression', expression }),
      step(`Pulsá ${cwModel ? 'EXE' : '='}. La operación queda arriba a la izquierda y el resultado ${value} aparece abajo a la derecha.`, [cwModel ? 'key-exe' : 'key-equals'], `${expression}\n${value}`, { kind: 'expression', expression, result: value }),
    ], `Para ${operation}, n y r son enteros reales con 0 ≤ r ≤ n. ${operator === 'C' ? 'El orden no importa.' : 'El orden importa.'} ` + regional)];
  })) as Record<FamilyId, Procedure>;
}

function calculusProcedures(kind: 'integral' | 'derivative'): Record<FamilyId, Procedure> {
  return Object.fromEntries((['es-plus', 'classwiz-x', 'classwiz-cw'] as FamilyId[]).map(family => {
    const cwModel = family === 'classwiz-cw';
    const older = family === 'es-plus';
    const integral = kind === 'integral';
    const variable = older ? 'X' : 'x';
    const expression = variable + (integral ? '²' : '³');
    const template: ScreenMath = integral
      ? { kind, expression: '□', lower: '□', upper: '□' }
      : { kind, expression: '□', point: '□' };
    const filled: ScreenMath = integral
      ? { kind, expression, lower: '0', upper: '1' }
      : { kind, expression, point: '2' };
    const equation = integral ? `∫₀¹ ${expression} dx` : `d/dx(${expression}) en x=2`;
    const open = cwModel
      ? `HOME → Calcular. CATALOG → Análisis Func → ${integral ? 'Integración(∫)' : 'Derivada(d/dx)'}.`
      : `${older ? 'MODE → COMP' : 'MENU → Calcular'}. ${integral ? 'Pulsá ∫.' : 'Pulsá SHIFT → ∫ para abrir d/dx.'}`;
    const entryKeys = [...(older ? ['key-alpha', 'key-right-paren'] : ['key-x']), integral ? 'key-square' : 'key-power', ...(integral ? ['key-0', 'key-1'] : ['key-3', 'key-2'])];
    const evaluated: ScreenMath = { ...filled, result: integral ? { numerator: '1', denominator: '3' } : '12' };
    const steps = [
      step(open, cwModel ? ['key-home', 'key-catalog'] : integral ? [older ? 'key-mode' : 'key-menu', 'key-integral'] : [older ? 'key-mode' : 'key-menu', 'key-shift', 'key-integral'], integral ? 'Plantilla de integral con tres campos vacíos.' : 'Plantilla de derivada con función y punto vacíos.', template),
      step(integral ? `Completá ${expression}, el límite inferior 0 y el superior 1. Usá las flechas para moverte entre los tres campos.` : `Completá ${expression} y el punto ${variable} = 2. Usá las flechas para pasar de la función al punto.`, entryKeys, equation, filled),
      step(`${cwModel ? 'EXE' : '='} calcula el resultado. La expresión queda arriba y ${integral ? 'la fracción 1/3' : 'el valor 12'} aparece abajo a la derecha.`, [cwModel ? 'key-exe' : 'key-equals'], `${equation}\n${integral ? '1/3' : '12'}`, evaluated),
    ];
    if (integral) steps.push(step(
      `Opcional: ${cwModel ? 'FORMAT → Decimal' : 'S↔D'} muestra el resultado como decimal.`,
      [cwModel ? 'key-format' : 'key-sd'],
      `${equation}\n0.3333333333`,
      { ...filled, result: '0.3333333333' },
    ));
    return [family, proc(steps, regional)];
  })) as Record<FamilyId, Procedure>;
}

function solveProcedures(): Record<FamilyId, Procedure> {
  return Object.fromEntries((['es-plus', 'classwiz-x', 'classwiz-cw'] as FamilyId[]).map(family => {
    const older = family === 'es-plus';
    const cwModel = family === 'classwiz-cw';
    const variable = older ? 'X' : 'x';
    const expression = `${variable}²=2`;
    const xKeys = older ? ['key-alpha', 'key-right-paren'] : ['key-x'];
    const steps = [
      step(cwModel ? 'HOME → Ecuación → Resolver (Solver).' : older ? 'MODE → COMP.' : 'MENU → Calcular (Calculate).', [cwModel ? 'key-home' : older ? 'key-mode' : 'key-menu'], 'Pantalla de entrada vacía.', { kind: 'blank' }),
      step(cwModel ? 'Escribí x² = 2. Usá CATALOG → Ecuación → = para insertar el signo igual dentro de la ecuación.' : `Escribí ${variable}² = 2. El signo = de la ecuación se inserta con ALPHA → CALC; la tecla = de abajo se usa después para confirmar.`, [...xKeys, 'key-square', ...(cwModel ? ['key-catalog'] : ['key-alpha', 'key-calc']), 'key-2'], expression, { kind: 'expression', expression }),
      step(cwModel ? 'Pulsá EXE para registrar la ecuación. En Resolver Para, seleccioná x y OK. Se abre el valor inicial; el 0 de esta ilustración es un ejemplo y puede ser distinto en tu calculadora.' : 'Pulsá SHIFT → CALC (SOLVE). La fila x muestra el valor que ya estaba guardado. El 0 de esta ilustración es un ejemplo: en tu calculadora puede aparecer otro número.', cwModel ? ['key-exe', 'key-ok'] : ['key-shift', 'key-calc'], cwModel ? 'Ingresar Valor Inicial\nx = 0 (ejemplo de valor guardado)\nEjecutar' : `${expression}\nx = 0 (ejemplo de valor guardado)`, { kind: 'solve-prompt', expression, value: '0' }),
      step(cwModel ? 'Reemplazá ese valor por 1 y confirmá con EXE. Esta es la estimación inicial; todavía falta Ejecutar.' : 'Reemplazá el valor guardado por 1. Todavía no pulsés =: este 1 es la estimación inicial, no la solución.', cwModel ? ['key-1', 'key-exe'] : ['key-1'], cwModel ? 'Ingresar Valor Inicial\nx = 1\nEjecutar seleccionado' : `${expression}\nx = 1 (estimación inicial)`, { kind: 'solve-prompt', expression, value: '1', confirmed: cwModel }),
      step(cwModel ? 'Seleccioná Ejecutar y confirmá. Leé la solución y L−R, la diferencia entre ambos lados de la ecuación; aquí es 0.' : 'Ahora pulsá = para resolver. Leé x y L−R, la diferencia entre ambos lados de la ecuación; aquí es 0.', [cwModel ? 'key-exe' : 'key-equals'], `${expression}\nx = 1.414213562\nL−R = 0`, { kind: 'solve-result', expression, value: '1.414213562', residual: '0' }),
    ];
    return [family, proc(steps, (cwModel ? 'En CW, Resolver está en Ecuación.' : 'SOLVE está en Calcular/COMP y usa el método de Newton.') + ' ' + regional)];
  })) as Record<FamilyId, Procedure>;
}

const guideData: Guide[] = [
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
    id: 'linear-system', title: 'Resolver un sistema de dos incógnitas', topic: 'ecuaciones', courses: ['matematica-general', ...linear],
    keywords: ['sistema', 'ecuaciones', 'simultaneas', '2x2'], description: 'Ingresá los coeficientes de dos ecuaciones lineales, incluidos sus términos independientes.',
    expression: '\\begin{cases}x+2y=3\\\\2x+3y=4\\end{cases}', result: 'x=-1,\\quad y=2',
    procedures: {
      'es-plus': proc([step('MODE → ECUAC (EQN) → aₙX + bₙY = cₙ.', ['key-mode']), step('Ingresá por filas 1, 2, 3 y 2, 3, 4. Confirmá cada número con =.', ['key-equals']), step('Pulsá = para ver x y otra vez = para ver y.', ['key-equals'], 'X = −1; Y = 2')], 'ES PLUS admite sistemas de 2 o 3 incógnitas. ' + regional),
      'classwiz-x': classwizEquation(false),
      'classwiz-cw': proc([step('HOME → Ecuación → Sistema ec lineales → 2 incógnitas.', ['key-home']), step('Ingresá 1, 2, 3 y 2, 3, 4 por filas con EXE.', ['key-exe']), step('Confirmá el sistema y recorré x e y con las flechas.', ['key-exe'], 'x = −1; y = 2')], regional),
    }, references: refs('using_calculation_modes/equation_calculations.html', 'using_calculator_apps/equation_calculations.html', 26, 26),
    limitations: ['Si una variable no aparece en una ecuación, ingresá 0 en su coeficiente. Conservá el orden de las columnas y pasá las constantes al lado derecho.', 'Este ejemplo tiene solución única. No confundás el editor de sistemas con SOLVE, que resuelve una ecuación numéricamente.'], related: ['polynomial-equation', 'matrix-determinant', 'numerical-solve'],
  },
  {
    id: 'polynomial-equation', title: 'Resolver una ecuación polinómica', topic: 'ecuaciones', courses: ['matematica-general'],
    keywords: ['polinomio', 'polinomial', 'polinómica', 'cuadratica', 'cuadrática', 'segundo grado', 'cubica', 'cuartica', 'raíces', 'Polynomial'], description: 'Resolvé una cuadrática ingresando sus coeficientes. El mismo procedimiento sirve para polinomios de mayor grado, según el modelo.',
    expression: 'x^2-5x+6=0,\\qquad a=1,\\ b=-5,\\ c=6', result: 'x_1=3,\\qquad x_2=2',
    procedures: polynomialProcedures(), references: refs('using_calculation_modes/equation_calculations.html', 'using_calculator_apps/equation_calculations.html', 25, 26),
    limitations: ['Primero dejá la ecuación igualada a 0. Ingresá todos los coeficientes en orden descendente; usá 0 si falta una potencia y conservá sus signos. El coeficiente del término de mayor grado debe ser distinto de 0.', 'En ClassWiz, para una cúbica ax³+bx²+cx+d=0, elegí grado 3 e ingresá a, b, c, d. Para una cuártica ax⁴+bx³+cx²+dx+e=0, elegí grado 4 e ingresá a, b, c, d, e. En ES PLUS, elegí la fórmula cuadrática o cúbica en EQN: admite grados 2 y 3, sin cuárticas.', 'Las raíces se muestran en pantallas separadas. En ClassWiz también pueden aparecer coordenadas de extremos después de las raíces; no son soluciones adicionales de la ecuación.'], related: ['linear-system', 'numerical-solve', 'complex-arithmetic'],
  },
  {
    id: 'complex-arithmetic', title: 'Multiplicar números complejos', topic: 'complejos', courses: linear,
    keywords: ['complejos', 'imaginario', 'i'], description: 'Trabajá en el modo de números complejos para introducir la unidad imaginaria.',
    expression: '(2+3i)(1-2i)', result: '8-i',
    procedures: complexProcedures('multiply'), references: refs('using_calculation_modes/cmplx.html', 'using_calculator_apps/complex_number_calculations.html', 19, 20), related: ['complex-modulus', 'complex-i-power', 'complex-square-root', 'rectangular-polar'],
  },
  {
    id: 'complex-modulus', title: 'Obtener el módulo de un complejo', topic: 'complejos', courses: linear,
    keywords: ['modulo', 'magnitud', 'Abs', 'complejo'], description: 'El módulo mide la distancia del número complejo al origen.',
    expression: '|3+4i|=\\sqrt{3^2+4^2}', result: '5',
    procedures: complexProcedures('modulus'), references: refs('function_calculations/absolute.html', 'advanced_calculations/numeric_calculations.html', 19, 20), related: ['complex-arithmetic', 'vector-magnitude'],
  },
  {
    id: 'complex-i-power', title: 'Elevar i a una potencia entera', topic: 'complejos', courses: linear,
    keywords: ['i', 'potencias', 'exponente', 'ciclo', 'imaginario'], description: 'Usá la potencia directa en ClassWiz o reducí el exponente con el ciclo de i en ES PLUS.',
    expression: 'i^{25}=i^{4\\cdot6+1}', result: 'i',
    procedures: complexProcedures('power'),
    limitations: ['Para n entero no negativo, escribí n=4q+r. Si r es 0, 1, 2 o 3, el resultado es 1, i, −1 o −i, respectivamente.', 'ES PLUS admite cuadrados, cubos y recíprocos complejos; para otras potencias usá el ciclo. ClassWiz admite potencias complejas enteras dentro de su rango de cálculo.'],
    references: [{ title: 'CASIO · ES PLUS: potencias complejas admitidas', url: 'https://support.casio.com/global/en/calc/manual/fx-570ESPLUS_991ESPLUS_en/function_calculations/power_functions.html' }, ...refs('using_calculation_modes/cmplx.html', 'using_calculator_apps/complex_number_calculations.html', 19, 20)], related: ['complex-arithmetic', 'complex-square-root'],
  },
  {
    id: 'complex-square-root', title: 'Calcular una raíz cuadrada imaginaria', topic: 'complejos', courses: linear,
    keywords: ['raiz', 'imaginaria', 'negativo', 'sqrt', 'i'], description: 'Calculá la raíz de un número negativo como la raíz de su valor positivo multiplicada por i.',
    expression: '\\sqrt{-4}=\\sqrt{4}\\,i', result: '2i',
    procedures: complexProcedures('root'),
    limitations: ['Para a>0, √(−a)=√a·i da la raíz principal. La ecuación x²=−a tiene dos soluciones: ±√a·i.'],
    references: refs('using_calculation_modes/cmplx.html', 'using_calculator_apps/complex_number_calculations.html', 19, 20), related: ['complex-arithmetic', 'complex-i-power'],
  },
  {
    id: 'rectangular-polar', title: 'Pasar de coordenadas rectangulares a polares', topic: 'coordenadas', courses: vectors,
    keywords: ['polar', 'rectangular', 'Pol', 'coordenadas', 'angulo'], description: 'Convertí el punto (x,y) a un radio r y un ángulo θ.',
    expression: '(x,y)=(3,4),\\quad r=\\sqrt{x^2+y^2}', result: 'r=5,\\quad \\theta\\approx53.13010235^\\circ',
    procedures: polarProcedures(),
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
    expression: 'Z\\sim N(0,1),\\quad P(-1\\le Z\\le1)', result: '\\approx0.6826894921',
    procedures: {
      ...distributionProcedures('Normal CD', 'Lower = −1; Upper = 1; σ = 1; μ = 0'),
      'es-plus': proc([
        step('MODE → STAT → 1-VAR para usar las funciones P/Q/R de la normal estándar.', ['key-mode'], 'STAT\n1-VAR'),
        step('AC → SHIFT → 1 (STAT) → Distr. Elegí P( y calculá P(1); repetí con −1.', ['key-ac', 'key-shift', 'key-1', 'key-equals'], 'P(1) = 0.841344746\nP(−1) = 0.158655254'),
        step('Sin salir de STAT, ingresá P(1)−P(−1) usando Distr para insertar cada P(. Cerrá los paréntesis y pulsá =.', ['key-shift', 'key-1', 'key-subtract', 'key-equals'], '0.6826894921'),
      ], 'En ES/LA PLUS, P(t) da el área a la izquierda para la normal estándar. No hay una aplicación ClassWiz Normal CD.'),
    }, references: refs('using_calculation_modes/stat.html', 'using_calculator_apps/distribution_calculations.html', 32, 34),
    limitations: ['σ es la desviación estándar, no la varianza. P/Q/R de ES PLUS son para la normal estándar; convertí cada límite a z=(x−μ)/σ.', 'Normal CD también sirve para colas: para P(X<a), usá Lower muy por debajo de μ y Upper=a; para P(X>a), Lower=a y Upper muy por encima de μ. Los valores −999 y 999 solo aproximan infinito cuando quedan suficientemente lejos respecto a σ.'], related: ['normal-left-tail', 'normal-right-tail', 'inverse-normal'],
  },
  {
    id: 'normal-left-tail', title: 'Calcular una cola izquierda normal', topic: 'probabilidad', courses: [...probability, 'estadistica'],
    keywords: ['normal', 'cola izquierda', 'menor que', '-999', 'P(t)', 'Normal CD'], description: 'Usá Normal CD con un límite inferior muy negativo y el valor pedido como límite superior.',
    expression: 'X\\sim N(2,1.5^2),\\quad P(X<-1)', result: '\\approx0.02275013195',
    procedures: {
      'es-plus': proc([
        step('MODE → STAT → 1-VAR para usar las funciones de normal estándar.', ['key-mode'], 'STAT\n1-VAR'),
        step('AC. Calculá (−1−2)÷1.5 con =. El límite estandarizado es z=−2.', ['key-ac', 'key-negative', 'key-1', 'key-subtract', 'key-2', 'key-divide', 'key-1', 'key-decimal', 'key-5', 'key-equals'], '(−1−2)÷1.5\n−2', { kind: 'expression', expression: '(−1−2)÷1.5', result: '−2' }),
        step('SHIFT → 1 (STAT) → Distr → P(. Ingresá −2, cerrá el paréntesis y pulsá = para obtener el área a la izquierda.', ['key-shift', 'key-1', 'key-negative', 'key-2', 'key-right-paren', 'key-equals'], 'P(−2)\n0.02275013195', { kind: 'expression', expression: 'P(−2)', result: '0.02275013195' }),
      ], 'P(X<−1)=P((−1−μ)/σ)=P(−2). ES/LA PLUS trabaja con la normal estándar: primero estandarizá.'),
      'classwiz-x': {
        ...classwizDistribution('Normal CD', 'Lower = −999; Upper = −1; σ = 1.5; μ = 2', '0.02275013195'),
        note: '−999 aproxima −∞ en este ejemplo porque queda muy por debajo de μ respecto a σ. También podés usar Lower=μ−100σ, siempre que quede por debajo de Upper. Reemplazá todos los parámetros guardados.',
      },
      'classwiz-cw': proc([
        step('HOME → Distribución → DA Normal (Normal CD).', ['key-home'], 'DA Normal\nInf: □\nSup: □\nμ: □\nσ: □'),
        step('Ingresá Lower=−999, Upper=−1, σ=1.5 y μ=2 por nombre.', ['key-exe'], 'Lower: −999\nUpper: −1\nσ: 1.5\nμ: 2'),
        step('Seleccioná Ejecutar y confirmá con OK.', ['key-ok'], 'P = 0.02275013195'),
      ], '−999 aproxima −∞ solo porque queda suficientemente lejos de μ respecto a σ. El límite inferior debe quedar por debajo de Upper.'),
    }, references: refs('using_calculation_modes/stat.html', 'using_calculator_apps/distribution_calculations.html', 32, 34),
    limitations: ['La normal es continua: P(X<a)=P(X≤a). No necesitás restar 1 al límite, como sí puede ocurrir con una distribución discreta.', 'El límite −999 no es universal. Revisá μ y σ antes de usarlo; σ es la desviación estándar, no la varianza.'], related: ['normal-interval', 'normal-right-tail', 'inverse-normal'],
  },
  {
    id: 'normal-right-tail', title: 'Calcular una cola derecha normal', topic: 'probabilidad', courses: [...probability, 'estadistica'],
    keywords: ['normal', 'cola derecha', 'mayor que', '999', 'R(t)', 'Normal CD'], description: 'Calculá la probabilidad de que una variable normal supere un valor.',
    expression: 'X\\sim N(2,1.5^2),\\quad P(X>5)', result: '\\approx0.02275013195',
    procedures: {
      'es-plus': proc([
        step('MODE → STAT → 1-VAR para abrir las funciones de normal estándar.', ['key-mode'], 'STAT\n1-VAR'),
        step('AC. Calculá (5−2)÷1.5 y pulsá = para estandarizar el límite. El resultado es z = 2.', ['key-ac', 'key-5', 'key-subtract', 'key-2', 'key-divide', 'key-1', 'key-decimal', 'key-5', 'key-equals'], '2'),
        step('SHIFT → 1 (STAT) → Distr → R(. Ingresá 2, cerrá el paréntesis y pulsá =: es el área a la derecha de z = 2.', ['key-shift', 'key-1', 'key-2', 'key-equals'], 'R(2) = 0.02275013195'),
      ], 'P(X>5)=R((5−μ)/σ)=R(2). ES/LA PLUS dispone de P/Q/R en STAT para la normal estándar.'),
      'classwiz-x': {
        ...classwizDistribution('Normal CD', 'Lower = 5; Upper = 999; σ = 1.5; μ = 2', '0.02275013195'),
        note: '999 aproxima +∞ en este ejemplo porque queda a muchísimas desviaciones estándar de μ. Podés usar Upper=μ+100σ si queda por encima de Lower. Reemplazá todos los parámetros guardados.',
      },
      'classwiz-cw': proc([
        step('HOME → Distribución → DA Normal (Normal CD).', ['key-home'], 'DA Normal\nInf: □\nSup: □\nμ: □\nσ: □'),
        step('Ingresá Lower=5, Upper=999, σ=1.5 y μ=2 por nombre.', ['key-exe'], 'Lower: 5\nUpper: 999\nσ: 1.5\nμ: 2'),
        step('Seleccioná Ejecutar y confirmá con OK.', ['key-ok'], 'P = 0.02275013195'),
      ], '999 aproxima +∞ en este ejemplo porque queda a muchísimas desviaciones estándar de μ. Podés usar Upper=μ+100σ si queda por encima de Lower. El límite debe estar muy por encima de μ respecto a σ; Casio usa 100 para la normal estándar.'),
    },
    references: [
      { title: 'CASIO · LA PLUS: cálculos de distribución normal', url: es + 'using_calculation_modes/stat.html' },
      { title: 'CASIO · ClassWiz CW: cálculo de distribuciones', url: cw + 'using_calculator_apps/distribution_calculations.html' },
      { title: 'CASIO · ClassWiz: límite finito para +∞', url: 'https://www.casio.com/content/dam/casio/global/calculator/scientific-calculators/essential-materials/download/files/Real_Life_Problems_with_fx-991CW.pdf#page=169' },
    ],
    limitations: ['Comprobación independiente: 1−P(X≤5)=1−P(Z≤2)=1−0.9772498681=0.0227501319. σ es la desviación estándar.'], related: ['normal-interval', 'normal-left-tail', 'inverse-normal'],
  },
  {
    id: 'inverse-normal', title: 'Encontrar un cuantil de la normal', topic: 'probabilidad', courses: [...probability, 'estadistica'],
    keywords: ['normal inversa', 'percentil', 'cuantil', 'inverse', 'estandarizar'], description: 'Buscá el valor cuya probabilidad acumulada a la izquierda sea 0,975. Para una normal no estándar, ingresá su μ y σ o usá la normal estándar y después convertí el cuantil.',
    expression: 'Z\\sim N(0,1),\\quad P(Z\\le z)=0.975', result: 'z\\approx1.959963985',
    procedures: distributionProcedures('Inverse Normal', 'Area = 0.975; σ = 1; μ = 0'), references: distributionRefs,
    limitations: ['Para X∼N(μ,σ²), podés ingresar μ y σ directamente en Inverse Normal. Si preferís trabajar con Z∼N(0,1), los valores de X se estandarizan con z=(x−μ)/σ; obtené el cuantil z usando μ=0 y σ=1 y volvé a la escala original con x=μ+σz. La probabilidad Area no se estandariza.', 'Ejemplo: para μ=10, σ=2 y Area=0.975, z≈1.959963985 da x=10+2z≈13.91992797. Usá σ=2, no la varianza 4.', 'La cola es siempre la izquierda en los modelos documentados. Si te dan P(X>x)=p, ingresá Area=1−p.', 'ES PLUS no ofrece inversa normal directa; consultá una tabla normal o una herramienta autorizada para el cuantil.'], related: ['normal-interval', 'normal-left-tail', 'normal-right-tail'],
  },
  {
    id: 'poisson-probability', title: 'Calcular una probabilidad de Poisson', topic: 'probabilidad', courses: probability,
    keywords: ['poisson', 'lambda', 'PD', 'eventos'], description: 'Calculá la probabilidad de observar exactamente dos eventos si la media del intervalo es tres.',
    expression: 'X\\sim\\operatorname{Pois}(3),\\quad P(X=2)=\\frac{e^{-3}3^2}{2!}', result: '\\approx0.2240418077',
    procedures: distributionProcedures('Poisson PD', 'x = 2; λ = 3', 'e^(−3) × 3^2 ÷ 2!'), references: distributionRefs,
    limitations: ['λ es la media para el mismo intervalo que se está contando. x debe ser un entero no negativo. Para la acumulada, ClassWiz ofrece Poisson CD.'], related: ['poisson-cumulative', 'binomial-probability'],
  },
  {
    id: 'poisson-cumulative', title: 'Calcular una Poisson acumulada', topic: 'probabilidad', courses: probability,
    keywords: ['poisson', 'lambda', 'CD', 'acumulada', 'a lo sumo', 'eventos'], description: 'Calculá la probabilidad de observar a lo sumo dos eventos cuando la media del intervalo es tres.',
    expression: 'X\\sim\\operatorname{Pois}(3),\\quad P(X\\le2)=\\sum_{k=0}^{2}\\frac{e^{-3}3^k}{k!}', result: '\\approx0.4231900811',
    procedures: distributionProcedures('Poisson CD', 'x = 2; λ = 3', 'e^(−3) × (1 + 3 + 3^2 ÷ 2!)'), references: distributionRefs,
    limitations: ['Poisson CD devuelve P(X≤x), incluyendo x. Para P(X>2), calculá 1−CD(2); para P(X≥2), 1−CD(1). Para P(X<2), usá CD(1).', 'λ debe ser positiva y corresponder al mismo intervalo de tiempo, área o volumen que se está contando. x es un entero no negativo. La fórmula ES PLUS suma solo los tres términos de este ejemplo.'], related: ['poisson-probability', 'binomial-cumulative'],
  },
  {
    id: 'descriptive-statistics', title: 'Obtener media y desviaciones estándar', topic: 'estadistica', courses: statistics,
    keywords: ['media', 'promedio', 'desviacion', 'varianza', 'muestra', 'poblacion', 'frecuencia'], description: 'Ingresá los datos una sola vez y distinguí las medidas poblacionales de las muestrales.',
    expression: '\\{2,4,6\\}', result: '\\bar x=4,\\quad \\sigma_x=\\sqrt{8/3}\\approx1.632993162,\\quad s_x=2',
    procedures: {
      'es-plus': proc([step('MODE → STAT → 1-VAR.', ['key-mode']), step('Ingresá 2, 4, 6 en X con =. Si aparece FREQ, usá frecuencia 1 para cada dato.', ['key-2', 'key-4', 'key-6', 'key-equals']), step('AC → SHIFT → 1 (STAT) → Var. Calculá x̄ con = para obtener 4; repetí con σx para obtener 1.632993162 y, por último, con sx para obtener 2.', ['key-ac', 'key-shift', 'key-1', 'key-equals'], 'x̄ = 4; σx ≈ 1.632993162; sx = 2')], regional),
      'classwiz-x': proc([step('MENU → Estadística → 1-Variable. Ingresá 2, 4, 6 con =; si hay Freq, dejá 1 en cada fila.', ['key-menu', 'key-equals']), step('OPTN → Cálc 1-variable (1-Variable Calc). Recorré la lista de resultados.', ['key-optn'], 'x̄ = 4; σx ≈ 1.632993162; sx = 2')], regional),
      'classwiz-cw': proc([step('HOME → Estadística → 1-Variable. Ingresá 2, 4, 6 con EXE; si hay Frec, usá 1 por fila.', ['key-home', 'key-exe']), step('OK → Resultados 1-Var. Recorré la lista de resultados.', ['key-ok'], 'x̄ = 4; σx ≈ 1.632993162; sx = 2')], regional),
    }, references: refs('using_calculation_modes/stat.html', 'using_calculator_apps/statistical_calculations.html', 22, 23),
    limitations: ['σx divide entre n; sx divide entre n−1 y requiere n ≥ 2. Las varianzas son sus cuadrados: σx² = 8/3 y sx² = 4. Revisá datos y frecuencias antes de calcular.'], related: ['normal-interval'],
  },
  {
    id: 'numerical-derivative', title: 'Evaluar una derivada numérica', topic: 'calculo', courses: calculus,
    keywords: ['derivada', 'd/dx', 'diferenciacion', 'pendiente'], description: 'Aproximá el valor de la derivada en un punto; la calculadora no devuelve la función derivada.',
    expression: '\\left.\\frac{d}{dx}(x^3)\\right|_{x=2}', result: '\\approx12',
    procedures: calculusProcedures('derivative'), references: refs('function_calculations/differential_calculations.html', 'advanced_calculations/function_analysis.html', 16, 17),
    limitations: ['Es un cálculo numérico. Cerca de discontinuidades o puntos no derivables puede fallar. Para funciones trigonométricas, seleccioná radianes.'], related: ['numerical-integral', 'numerical-solve'],
  },
  {
    id: 'numerical-integral', title: 'Evaluar una integral definida', topic: 'calculo', courses: calculus,
    keywords: ['integral', 'integracion', 'definida', 'area'], description: 'Calculá numéricamente una integral entre dos límites finitos.',
    expression: '\\int_0^1 x^2\\,dx', result: '\\frac{1}{3}\\approx0.3333333333',
    procedures: calculusProcedures('integral'), references: refs('function_calculations/integration_calculations.html', 'advanced_calculations/function_analysis.html', 16, 17),
    limitations: ['No obtiene primitivas simbólicas. Singularidades u oscilaciones pueden causar errores; dividí el intervalo cuando corresponda. Para funciones trigonométricas, usá radianes.'], related: ['numerical-derivative', 'normal-interval'],
  },
  {
    id: 'integer-remainder', title: 'Calcular un residuo con Base-N', topic: 'residuos', courses: ['matematica-discreta'],
    keywords: ['modulo', 'módulo', 'residuo', 'resto', 'cociente', 'Base-N', 'congruencias'], description: 'Obtené el cociente entero en Base-N y usalo para calcular el residuo.',
    expression: '17\\bmod5=17-5\\times\\left\\lfloor17/5\\right\\rfloor', result: '17-5\\times3=2',
    procedures: {
      'es-plus': proc([
        step('MODE → BASE-N. Seleccioná DEC para trabajar en decimal.', ['key-mode'], 'Base-N, decimal.', { kind: 'blank' }),
        step('Calculá 17 ÷ 5 con =. Base-N descarta la parte fraccionaria: el cociente entero es 3.', ['key-1', 'key-7', 'key-divide', 'key-5', 'key-equals'], '17÷5\n3', { kind: 'expression', expression: '17÷5', result: '3' }),
        step('Ahora calculá 17 − 5 × 3 con =. El resultado 2 es el residuo de dividir 17 entre 5.', ['key-1', 'key-7', 'key-subtract', 'key-5', 'key-multiply', 'key-3', 'key-equals'], '17−5×3\n2', { kind: 'expression', expression: '17−5×3', result: '2' }),
      ], regional),
      'classwiz-x': proc([
        step('MENU → Base-N. Seleccioná DEC para trabajar en decimal.', ['key-menu'], '[DEC]', { kind: 'base-n', base: 'DEC' }),
        step('Calculá 17 ÷ 5 con =. Base-N descarta la parte fraccionaria: el cociente entero es 3.', ['key-1', 'key-7', 'key-divide', 'key-5', 'key-equals'], '[DEC]\n17÷5\n3', { kind: 'base-n', base: 'DEC', expression: '17÷5', result: '3' }),
        step('Ahora calculá 17 − 5 × 3 con =. El resultado 2 es el residuo de dividir 17 entre 5.', ['key-1', 'key-7', 'key-subtract', 'key-5', 'key-multiply', 'key-3', 'key-equals'], '[DEC]\n17−5×3\n2', { kind: 'base-n', base: 'DEC', expression: '17−5×3', result: '2' }),
      ], regional),
      'classwiz-cw': proc([
        step('HOME → Base-N. Usá FORMAT para seleccionar Decimal.', ['key-home', 'key-format'], 'Base-N, decimal.', { kind: 'blank' }),
        step('Calculá 17 ÷ 5 con EXE. Base-N descarta la parte fraccionaria: el cociente entero es 3.', ['key-1', 'key-7', 'key-divide', 'key-5', 'key-exe'], '17÷5\n3', { kind: 'expression', expression: '17÷5', result: '3' }),
        step('Ahora calculá 17 − 5 × 3 con EXE. El resultado 2 es el residuo de dividir 17 entre 5.', ['key-1', 'key-7', 'key-subtract', 'key-5', 'key-multiply', 'key-3', 'key-exe'], '17−5×3\n2', { kind: 'expression', expression: '17−5×3', result: '2' }),
      ], regional),
    }, references: refs('using_calculation_modes/base-n_calculations.html', 'using_calculator_apps/base-n_calculations.html', 24, 25),
    limitations: ['Para a ≥ 0 y b > 0 enteros, calculá primero q = a ÷ b en Base-N y después r = a − b × q. Debe cumplirse 0 ≤ r < b.', 'Hacé la división como un cálculo separado; este procedimiento usa el resultado entero que muestra la calculadora.', 'Mantené la base Decimal en ambos cálculos y respetá los rangos de Base-N. Este ejemplo no cubre dividendos negativos.'],
  },
  {
    id: 'combinations', title: 'Calcular combinaciones', topic: 'probabilidad', courses: probability,
    keywords: ['combinacion', 'nCr', 'conteo', 'factorial'], description: 'Contá selecciones sin repetición cuando el orden no importa.',
    expression: '\\binom{10}{3}=\\frac{10!}{3!7!}', result: '120',
    procedures: countingProcedures('C', '120'), references: refs('function_calculations/permutation.html', 'advanced_calculations/probability.html', 17, 18),
    limitations: ['Usá enteros 0 ≤ r ≤ n, sin repetición. Si el orden importa, corresponde nPr. Los valores grandes pueden superar el rango de cálculo.'], related: ['permutations', 'binomial-probability'],
  },
  {
    id: 'permutations', title: 'Calcular permutaciones', topic: 'probabilidad', courses: probability,
    keywords: ['permutacion', 'nPr', 'orden', 'arreglos', 'conteo', 'factorial'], description: 'Contá selecciones sin repetición cuando el orden sí importa.',
    expression: '{}_{10}P_3=\\frac{10!}{(10-3)!}', result: '720',
    procedures: countingProcedures('P', '720'), references: refs('function_calculations/permutation.html', 'advanced_calculations/probability.html', 17, 18),
    limitations: ['Usá enteros 0 ≤ r ≤ n. 10P3 cuenta ternas ordenadas de diez elementos distintos, sin repetir elementos.', 'Si el orden no importa, usá combinaciones: 10C3=120.'], related: ['combinations', 'binomial-probability'],
  },
  {
    id: 'numerical-solve', title: 'Resolver una ecuación con SOLVE', topic: 'ecuaciones', courses: ['matematica-general', ...calculus],
    keywords: ['solve', 'solver', 'resolver', 'ecuacion', 'raiz', 'Newton'], description: 'Encontrá una solución numérica de una ecuación a partir de un valor inicial.',
    expression: 'x^2=2,\\qquad x_0=1', result: 'x\\approx1.414213562',
    procedures: solveProcedures(), references: [
      { title: 'CASIO · LA PLUS: uso de SOLVE', url: es + 'function_calculations/using_SOLVE.html' },
      { title: 'CASIO · LA X: manual oficial, función SOLVE', url: laX },
      { title: 'CASIO · EX: manual oficial, función SOLVE', url: ex },
      { title: 'CASIO · CW: uso de Resolver', url: cw + 'using_calculator_apps/equation_calculations.html' },
    ],
    limitations: ['Es una aproximación numérica, no un despeje simbólico. Newton devuelve una solución, aunque existan varias.', 'El valor inicial importa. En este ejemplo también existe −√2: probá −1 para buscar esa raíz. Evitá 0 porque la derivada se anula allí.', 'Un mensaje de error no demuestra que la ecuación no tenga solución. Revisá la entrada y probá otro valor inicial cercano a la raíz esperada.'], related: ['linear-system', 'numerical-derivative'],
  },
];

const screenStates: Record<string, Partial<Record<FamilyId, string[]>>> = {
  'linear-system': {
    'es-plus': ['EQN\n2×2: aX+bY=c', '1  2  3\n2  3  4', 'Y = 2'],
    'classwiz-cw': ['Ecuación\nSistema 2×2', '1  2  3\n2  3  4', 'x = −1\ny = 2'],
  },
  'binomial-probability': {
    'es-plus': ['▮', '0.3125'],
    'classwiz-cw': ['Distribución\nDP Binomial', 'x: Variable', 'x=2  N=5\np=0.5', 'P = 0.3125'],
  },
  'binomial-cumulative': {
    'es-plus': ['▮', '0.5'],
    'classwiz-cw': ['Distribución\nDA Binomial', 'x: Variable', 'x=2  N=5\np=0.5', 'P = 0.5'],
  },
  'normal-interval': { 'es-plus': ['X\n1\n2\n3', 'P(−1) = 0.158655254', '0.6826894921'], 'classwiz-cw': ['DA Normal\nInf: □\nSup: □\nμ: □\nσ: □', 'Lower=−1 Upper=1\nσ=1  μ=0', 'P = 0.6826894921'] },
  'inverse-normal': { 'es-plus': [], 'classwiz-cw': ['Distribución\nNormal Inversa', 'Área=.975 σ=1\nμ=0', 'xInv = 1.959963985'] },
  'poisson-probability': { 'es-plus': ['▮', '0.2240418077'], 'classwiz-cw': ['Distribución\nDP Poisson', 'x: Variable', 'x=2  λ=3', 'P = 0.2240418077'] },
  'poisson-cumulative': { 'es-plus': ['▮', '0.4231900811'], 'classwiz-cw': ['Distribución\nDA Poisson', 'x: Variable', 'x=2  λ=3', 'P = 0.4231900811'] },
  'descriptive-statistics': {
    'es-plus': ['X\n1\n2\n3', 'X: 2, 4, 6', 'sx = 2'],
    'classwiz-x': ['X\n1  2\n2  4\n3  6', 'x̄ = 4\nσx = 1.632993162\nsx = 2'],
    'classwiz-cw': ['X\n1  2\n2  4\n3  6', 'x̄ = 4\nσx = 1.632993162\nsx = 2'],
  },
};

const finalScreens: Record<string, Partial<Record<FamilyId, string>>> = {
  'matrix-determinant': { 'es-plus': '−2', 'classwiz-cw': '−2' },
  'matrix-inverse': { 'es-plus': '−2   1\n1.5 −0.5', 'classwiz-cw': '−2   1\n1.5 −0.5' },
  'matrix-product': { 'es-plus': '4  4\n10  8', 'classwiz-cw': '4  4\n10  8' },
  'matrix-transpose': { 'es-plus': '1  3\n2  4', 'classwiz-cw': '1  3\n2  4' },
  'vector-magnitude': { 'es-plus': '√14 ≈ 3.741657387', 'classwiz-x': '√14 ≈ 3.741657387', 'classwiz-cw': '√14 ≈ 3.741657387' },
  'vector-dot': { 'es-plus': '32', 'classwiz-x': '32', 'classwiz-cw': '32' },
  'vector-cross': { 'es-plus': '−3, 6, −3', 'classwiz-x': '−3, 6, −3', 'classwiz-cw': '−3, 6, −3' },
  'normal-interval': { 'es-plus': '0.6826894921', 'classwiz-cw': 'P = 0.6826894921' },
  'normal-right-tail': { 'es-plus': '0.02275013195', 'classwiz-cw': '0.02275013195' },
};

const setupFor = (id: string, family: FamilyId): Procedure['setup'] => {
  const older = family === 'es-plus';
  const cwModel = family === 'classwiz-cw';
  const isDistribution = id === 'normal-interval' || id === 'normal-left-tail' || id === 'normal-right-tail' || id === 'inverse-normal' || id.startsWith('binomial-') || id.startsWith('poisson-');
  const oldNormal = id === 'normal-interval' || id === 'normal-left-tail' || id === 'normal-right-tail';
  const paths: Record<string, Record<FamilyId, string>> = {
    calculate: { 'es-plus': 'MODE → COMP', 'classwiz-x': 'MENU → Calcular', 'classwiz-cw': 'HOME → Calcular' },
    matrix: { 'es-plus': 'MODE → MATRIX', 'classwiz-x': 'MENU → Matriz', 'classwiz-cw': 'HOME → Matriz' },
    vector: { 'es-plus': 'MODE → VECTOR', 'classwiz-x': 'MENU → Vector', 'classwiz-cw': 'HOME → Vector' },
    equation: { 'es-plus': 'MODE → EQN', 'classwiz-x': 'MENU → Ecuación/Func', 'classwiz-cw': 'HOME → Ecuación' },
    complex: { 'es-plus': 'MODE → CMPLX', 'classwiz-x': 'MENU → Complejos', 'classwiz-cw': 'HOME → Complejos' },
    statistics: { 'es-plus': 'MODE → STAT → 1-VAR', 'classwiz-x': 'MENU → Estadística → 1-Variable', 'classwiz-cw': 'HOME → Estadística → 1-Variable' },
    base: { 'es-plus': 'MODE → BASE-N → DEC', 'classwiz-x': 'MENU → Base-N → DEC', 'classwiz-cw': 'HOME → Base-N → Decimal' },
  };
  let mode = paths.calculate[family];
  if (id.startsWith('matrix-')) mode = paths.matrix[family];
  else if (id.startsWith('vector-')) mode = paths.vector[family];
  else if (id === 'linear-system' || id === 'polynomial-equation') mode = paths.equation[family];
  else if (id.startsWith('complex-')) mode = paths.complex[family];
  else if (id === 'descriptive-statistics') mode = paths.statistics[family];
  else if (id === 'integer-remainder') mode = paths.base[family];
  else if (id === 'numerical-solve' && cwModel) mode = 'HOME → Ecuación → Resolver (Solver)';
  else if (isDistribution) {
    const types: Record<string, [string, string]> = {
      'normal-interval': ['Normal CD', 'DA Normal'],
      'normal-left-tail': ['Normal CD', 'DA Normal'],
      'normal-right-tail': ['Normal CD', 'DA Normal'],
      'inverse-normal': ['Inverse Normal', 'Normal Inversa'],
      'poisson-probability': ['Poisson PD', 'DP Poisson'],
      'poisson-cumulative': ['Poisson CD', 'DA Poisson'],
      'binomial-cumulative': ['Binomial CD', 'DA Binomial'],
      'binomial-probability': ['Binomial PD', 'DP Binomial'],
    };
    if (older) {
      mode = oldNormal ? paths.statistics[family] : id === 'inverse-normal' ? 'No hay inversa normal directa' : 'MODE → COMP (fórmula manual)';
    } else {
      mode = cwModel ? `HOME → Distribución → ${types[id][1]}` : `MENU → Distribución → ${types[id][0]}`;
    }
  }
  let input = older ? 'MthIO (Natural) o LineIO; ambos admitidos.' : cwModel ? 'MathI/MathO (E Mat/S Mat).' : 'MathI/MathO (E Mat/S Mat).';
  let note: string | undefined;
  if (id === 'combinations' || id === 'permutations') {
    mode = `${paths.calculate[family]} o ${paths.complex[family]}`;
    note = 'Las operaciones de conteo usan enteros reales, aunque estés en el modo Complejos.';
  }
  if (id === 'numerical-integral' || id === 'numerical-derivative') {
    input = older ? 'SHIFT → MODE (SETUP) → MthIO (Natural).' : cwModel ? 'CONFIG (SETTINGS) → Ajustes de Calc → Entrada/Salida → E Mat/S Mat (MathI/MathO).' : 'SHIFT → MENU (SETUP) → Entrada/Salida → E Mat/S Mat (MathI/MathO).';
    note = 'Estos pasos usan entrada Natural y salida matemática. La función también admite entrada Lineal, con otra sintaxis.';
  } else if (id === 'numerical-solve') {
    input = cwModel ? 'Editor de Ecuación → Resolver (Solver).' : 'Ecuación con sintaxis lineal: cerrá los paréntesis.';
    note = 'En ES PLUS y EX, SOLVE usa procedimientos de entrada lineal; no hace falta cambiar la configuración general de pantalla.';
  } else if (isDistribution) {
    input = older ? oldNormal ? 'STAT P/Q/R usa un valor t estandarizado.' : id === 'inverse-normal' ? 'No hay función inversa normal directa.' : 'COMP; evaluá la fórmula del ejemplo.' : 'Editor de parámetros numéricos; MathI/LineI no aplica.';
    if (older && oldNormal && id === 'normal-right-tail') note = 'Estandarizá z=(x−μ)/σ y usá R(z).';
    if (older && oldNormal && id === 'normal-left-tail') note = 'Estandarizá z=(x−μ)/σ y usá P(z).';
  } else if (id.startsWith('complex-')) {
    input = older ? 'SHIFT → MODE (SETUP) → MthIO (Natural). Formato complejo: a+bi.' : cwModel ? 'CONFIG → Ajustes de Calc → Entrada/Salida → E Mat/S Mat (MathI/MathO). Resultado complejo: a+bi.' : 'SHIFT → MENU (SETUP) → Entrada/Salida → MathI/MathO. Resultado complejo: a+bi.';
    note = cwModel ? 'Para i: SHIFT → 9. Valor Absoluto está en CATALOG → Cálculo Numérico.' : older ? 'Para i: ENG, sin SHIFT. Para Abs: SHIFT → hyp.' : 'Para i: ENG, sin SHIFT. Para Abs: SHIFT → (.';
  } else if (id === 'rectangular-polar') {
    input = 'Unidad angular: Degree / Deg / Grado sexag (D). Entrada y salida Natural (MathI/MathO).';
    note = 'Esta guía usa Calcular (COMP en ES PLUS). Elegí grados antes de ejecutar Pol; con radianes, el ángulo del ejemplo sería ≈0.927295218 rad.';
  } else if (id === 'linear-system' || id === 'polynomial-equation') {
    input = 'Editor de coeficientes de Ecuación; MathI/LineI no aplica.';
  } else if (id.startsWith('matrix-') || id.startsWith('vector-') || id === 'descriptive-statistics') {
    input = id === 'descriptive-statistics' ? 'Editor de datos 1-Variable.' : 'Editor de matriz, vector o coeficientes; MathI/LineI no aplica.';
  } else if (id === 'integer-remainder') {
    input = 'Base de entrada: DEC (decimal).';
  }
  return { mode, input, note };
};

export const guides: Guide[] = guideData.map((guide) => ({
  ...guide,
  procedures: Object.fromEntries(Object.entries(guide.procedures).map(([family, procedure]) => {
    const model = family as FamilyId;
    const explicit = screenStates[guide.id]?.[model] ?? [];
    const finalScreen = finalScreens[guide.id]?.[model];
    const steps = procedure.steps.map((guideStep, index) => ({
      ...guideStep,
      screen: guideStep.screenMath ? guideStep.screen : finalScreen && index === procedure.steps.length - 1
        ? finalScreen
        : explicit[index] || guideStep.screen || '',
    }));
    if (steps.some(({ screen }) => !screen)) throw new Error(`Missing LCD state for ${guide.id} (${model})`);
    return [model, { ...procedure, setup: setupFor(guide.id, model), steps }];
  })) as Record<FamilyId, Procedure>,
}));
