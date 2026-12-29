// Tudo o que é da pessoa fica só neste aparelho (localStorage).
const CHAVE = 'biblia-em-um-ano';
const VAZIO = { versao: 1, inicio: null, dias: {} };

export let estado = carregar();

function carregar() {
  const txt = localStorage.getItem(CHAVE);
  return txt ? validar(JSON.parse(txt)) : structuredClone(VAZIO);
}
function gravar() { localStorage.setItem(CHAVE, JSON.stringify(estado)); }

function validar(d) {
  const dataOk = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v));
  if (d?.versao !== 1 || !(d.inicio === null || dataOk(d.inicio)) || typeof d.dias !== 'object' || !d.dias)
    throw new Error('Arquivo de backup inválido');
  const dias = {};
  for (const [n, r] of Object.entries(d.dias)) {
    if (!(+n >= 1 && +n <= 365)) throw new Error('Arquivo de backup inválido');
    dias[+n] = {
      fala: String(r.fala ?? ''), respondo: String(r.respondo ?? ''),
      concluido: dataOk(r.concluido) ? r.concluido : null,
    };
  }
  return { versao: 1, inicio: d.inicio, dias };
}

export function isoLocal(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const emDias = iso => { const [a, m, d] = iso.split('-').map(Number); return Date.UTC(a, m - 1, d) / 864e5; };

// Dia do plano pelo calendário: 1 na data de início; 0 ou negativo antes dela.
export function diaDoCalendario() { return emDias(isoLocal()) - emDias(estado.inicio) + 1; }

export function dataDoDia(n) {
  return new Date((emDias(estado.inicio) + n - 1) * 864e5)
    .toLocaleDateString('pt-BR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
}

export function registro(n) { return estado.dias[n] ?? { fala: '', respondo: '', concluido: null }; }
export function salvarDia(n, mudanca) { estado.dias[n] = { ...registro(n), ...mudanca }; gravar(); }
export function definirInicio(iso) { estado.inicio = iso; gravar(); }
export function restaurar(txt) { estado = validar(JSON.parse(txt)); gravar(); }
export function backup() { return JSON.stringify(estado, null, 2); }
