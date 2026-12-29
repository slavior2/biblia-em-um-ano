// Confere o texto privado contra o plano. Sem o arquivo em privado/, o teste avisa e sai.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PLANO } from '../js/plano.js';
import { LIVROS } from '../js/livros.js';
import { trechos, validarTexto, capsNoTexto } from '../js/biblia.js';
const arq = new URL('../privado/biblia-matos-soares.json', import.meta.url);
if (!existsSync(arq)) { console.log('Texto ausente: teste pulado'); process.exit(0); }
const { livros } = validarTexto(JSON.parse(readFileSync(arq, 'utf8')));
const lidos = new Set(), avisos = [];
for (const d of PLANO) for (const r of [d.paralela, ...d.principal]) for (const t of trechos(r)) {
  const cap = livros[t.livro][t.cap - 1];
  assert.ok(cap, `dia ${d.dia}: ${t.livro} ${t.cap}`);
  const de = t.vde ?? 1, ate = t.vate ?? cap.length;
  assert.ok(de <= cap.length, `dia ${d.dia}: trecho vazio`);
  if (ate > cap.length) avisos.push(`dia ${d.dia}: ${t.livro} ${t.cap},${de}-${ate}, capítulo tem ${cap.length}`);
  for (let v = de; v <= Math.min(ate, cap.length); v++) lidos.add(`${t.livro} ${t.cap},${v}`);
}
const naoLidos = [];
for (const l of LIVROS) for (let c = 1; c <= capsNoTexto(l.id); c++)
  livros[l.id][c - 1].forEach((_, i) => { const k = `${l.id} ${c},${i + 1}`; if (!lidos.has(k)) naoLidos.push(k); });
console.log('Além do fim do capítulo:', avisos, '\nVersículos fora do plano:', naoLidos);
const comeco = (n, i = 0) => { const t = trechos({ livro: 'sl', de: n, ate: n })[i]; return livros.sl[t.cap - 1][(t.vde ?? 1) - 1]; };
assert.match(comeco(23), /O Senhor me apascenta/);
assert.match(comeco(114), /Israel saiu do Egipto/);
assert.match(comeco(115), /Não a nós/);
assert.match(comeco(116), /Amo o Senhor/);
assert.match(comeco(119), /Bem-aventurados/);
assert.match(comeco(147, 1), /Louva, ó Jerusalém/);
console.log('OK');
