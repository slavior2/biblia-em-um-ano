// Converte o JSON do projeto github.com/bibliacatolica/biblia para o formato do app.
// Uso: node ferramentas/preparar-biblia.js origem.json privado/biblia-matos-soares.json
// O resultado fica em privado/ e NÃO deve ser publicado junto com o app.
import { readFileSync, writeFileSync } from 'node:fs';
import { LIVROS } from '../js/livros.js';

const origem = JSON.parse(readFileSync(process.argv[2], 'utf8'));
if (origem.books.length !== LIVROS.length) throw new Error('Esperava 73 livros');
const limpar = (t, id) => {
  t = t.replace(/_/g, '');
  if (id === 'sl') t = t.replace(/\s*\(\d+(,\s*\d+)?[a-z]?\)/g, ''); // numeração hebraica repetida no fim do versículo
  // Sobras do escaneamento: chamada de nota no fim do versículo e "ó" lido como 6
  t = t.trim().replace(/([.:])\s*\d$/, '$1').replace(/, 6 (?=\p{L})/gu, ', ó ');
  return t.replace(/\s+/g, ' ').trim();
};
const livros = {};
origem.books.forEach((b, i) => { // mesma ordem canônica nos dois lados
  const id = LIVROS[i].id;
  livros[id] = Object.keys(b.chapters).map((c, j) => {
    if (+c !== j + 1) throw new Error(`${b.name}: capítulo fora de ordem`);
    return b.chapters[c].map((v, k) => {
      if (v.v !== k + 1) throw new Error(`${b.name} ${c}: versículo fora de ordem`);
      return limpar(v.t, id);
    });
  });
  console.log(id.padEnd(5), b.name.padEnd(22), livros[id].length);
});
writeFileSync(process.argv[3], JSON.stringify({ formato: 'biblia-texto-1', nome: 'Pe. Manuel de Matos Soares', livros }));
