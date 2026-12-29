import assert from 'node:assert/strict';
import { PLANO, ORIGINAL, GRUPOS } from '../js/plano.js';
import { LIVROS } from '../js/livros.js';

function cobertura(plano) {
  const n = {};
  for (const d of plano) for (const r of [...d.principal, d.paralela])
    for (let c = r.de; c <= r.ate; c++) n[`${r.livro} ${c}`] = (n[`${r.livro} ${c}`] ?? 0) + 1;
  const faltam = [], repetem = [], invalidos = [];
  const validos = new Set();
  for (const l of LIVROS) for (let c = 1; c <= l.caps; c++) {
    const k = `${l.id} ${c}`; validos.add(k);
    if (!n[k]) faltam.push(k);
    if (n[k] > 1 && l.id !== 'pv') repetem.push(k);
  }
  for (const k in n) if (!validos.has(k)) invalidos.push(k);
  return { faltam, repetem, invalidos };
}
function proverbios(plano) {
  const saltos = []; let ant = null;
  for (const [i, d] of plano.entries()) {
    const r = d.paralela; if (r.livro !== 'pv') continue;
    if (r.vate < r.vde) saltos.push(`dia ${i + 1}: intervalo invertido`);
    if (ant && (r.de === ant.de ? r.vde !== ant.vate + 1 : r.de !== ant.de + 1 || r.vde !== 1))
      saltos.push(`dia ${i + 1}: ${ant.de},${ant.vate} -> ${r.de},${r.vde}`);
    ant = r;
  }
  return saltos;
}
console.log('PDF original:', cobertura(ORIGINAL), proverbios(ORIGINAL));
const c = cobertura(PLANO);
console.log('Plano do app:', c, proverbios(PLANO));
console.log(GRUPOS.map(g => `${g.inicio}-${g.fim} ${g.nome}`).join('\n'));
assert.equal(LIVROS.length, 73);
assert.equal(PLANO.length, 365);
assert.deepEqual(c.faltam, []);
assert.deepEqual(c.invalidos, []);
assert.deepEqual(c.repetem.filter(k => !k.startsWith('sl ')), []);
// Fronteiras dos módulos conferidas com o PDF
assert.deepEqual(GRUPOS.map(g => g.fim), [8,13,32,50,67,90,99,127,137,186,193,200,213,222,230,255,260,266,284,301,330,365]);
console.log('OK');
