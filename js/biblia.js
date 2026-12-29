// Texto bíblico, guardado só neste aparelho (IndexedDB) depois que a pessoa adiciona o arquivo.
// O arquivo não faz parte do app publicado: veja ferramentas/preparar-biblia.js.
import { LIVROS, LIVRO } from './livros.js';

// Capítulos em que a Vulgata divide o livro de outro jeito que o plano.
const CAPS_VULGATA = { jl: 3, ml: 4 };
export const capsNoTexto = id => CAPS_VULGATA[id] ?? LIVRO[id].caps;

// O plano numera os Salmos pela tradição hebraica; o texto, pela Vulgata.
function salmoNoTexto(n) {
  if (n <= 8 || n >= 148) return [{ cap: n }];
  if (n === 9) return [{ cap: 9, vde: 1, vate: 21 }];
  if (n === 10) return [{ cap: 9, vde: 22, vate: 39 }];
  if (n === 114) return [{ cap: 113, vde: 1, vate: 8 }];
  if (n === 115) return [{ cap: 113, vde: 9, vate: 26 }];
  if (n === 116) return [{ cap: 114 }, { cap: 115 }];
  if (n === 147) return [{ cap: 146 }, { cap: 147 }];
  return [{ cap: n - 1 }];
}

// Converte uma referência do plano nos trechos correspondentes do texto.
export function trechos(r) {
  if (r.livro === 'sl') return salmoNoTexto(r.de).map(t => ({ livro: 'sl', ...t, ...(r.vde ? { vde: r.vde, vate: r.vate } : {}) }));
  // Joel e Malaquias aparecem inteiros em um único dia do plano.
  const ate = r.livro in CAPS_VULGATA ? CAPS_VULGATA[r.livro] : r.ate;
  return Array.from({ length: ate - r.de + 1 }, (_, i) => ({ livro: r.livro, cap: r.de + i, ...(r.vde ? { vde: r.vde, vate: r.vate } : {}) }));
}

export function validarTexto(d) {
  const ok = /^biblia-[a-z-]+-1$/.test(d?.formato) && LIVROS.every(l => {
    const caps = d.livros?.[l.id];
    return Array.isArray(caps) && caps.length === capsNoTexto(l.id) &&
      caps.every(c => Array.isArray(c) && c.length && c.every(v => typeof v === 'string' && v));
  });
  if (!ok) throw new Error('Arquivo de Bíblia inválido');
  return d;
}

let banco;
function abrir() {
  return banco ??= new Promise((ok, erro) => {
    const p = indexedDB.open('biblia-texto', 1);
    p.onupgradeneeded = () => p.result.createObjectStore('livros');
    p.onsuccess = () => ok(p.result);
    p.onerror = () => { banco = null; erro(p.error); };
  });
}
async function ler(chave) {
  const db = await abrir();
  return new Promise((ok, erro) => {
    const p = db.transaction('livros').objectStore('livros').get(chave);
    p.onsuccess = () => ok(p.result); p.onerror = () => erro(p.error);
  });
}

export const traducao = () => ler('nome'); // undefined enquanto não houver texto

export async function adicionarTexto(json) {
  const d = validarTexto(JSON.parse(json));
  const db = await abrir();
  await new Promise((ok, erro) => { // tudo ou nada
    const t = db.transaction('livros', 'readwrite'), s = t.objectStore('livros');
    for (const l of LIVROS) s.put(d.livros[l.id], l.id);
    s.put(d.nome, 'nome');
    t.oncomplete = ok; t.onerror = t.onabort = () => erro(t.error);
  });
}

// Devolve [{ cap, versiculos: [[número, texto], ...] }], ou null se o texto não foi adicionado.
export async function lerTrechos(lista) {
  const livro = await ler(lista[0].livro);
  if (!livro) return null;
  return lista.map(t => ({
    cap: t.cap,
    versiculos: livro[t.cap - 1].map((v, i) => [i + 1, v]).filter(([n]) => !t.vde || (n >= t.vde && n <= t.vate)),
  }));
}
