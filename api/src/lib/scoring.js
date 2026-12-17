// Calcula el puntaje (0-100) de una sesion de colocacion de EPP.
// expected: ids de items en el orden correcto. actual: ids en el orden en que el trabajador se los puso.
// forbidden: ids de items que NO corresponden a la tarea.
export function scorePpeSequence({ expected, actual, forbidden = [] }) {
  const missing = expected.filter(id => !actual.includes(id));
  const wrongItems = actual.filter(id => forbidden.includes(id));
  const relevant = actual.filter(id => expected.includes(id));

  // Pares en orden incorrecto respecto al orden esperado.
  let orderErrors = 0;
  for (let i = 1; i < relevant.length; i++) {
    if (expected.indexOf(relevant[i]) < expected.indexOf(relevant[i - 1])) orderErrors++;
  }

  const penalty = missing.length * 20 + wrongItems.length * 10 + orderErrors * 10;
  const score = Math.max(0, 100 - penalty);
  return { score, missing, wrongItems, orderErrors };
}
