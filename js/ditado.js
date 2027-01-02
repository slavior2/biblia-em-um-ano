// Ditado: transforma a fala em texto com o reconhecimento de voz do próprio navegador.
// O áudio não é guardado pelo app; quem transcreve é o serviço de voz do navegador ou do celular.
const Nativo = globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;
export const disponivel = Boolean(Nativo);

const SILENCIOS = 3; // trechos seguidos sem fala até parar sozinho
let atual = null;

export function juntar(antes, fala) {
  fala = fala.trim().replace(/\s+/g, ' ');
  if (!fala) return antes;
  if (!antes.trim() || /[.!?\n]\s*$/.test(antes)) fala = fala[0].toUpperCase() + fala.slice(1);
  return antes + (!antes || /\s$/.test(antes) ? '' : ' ') + fala;
}

// aoTexto(texto) recebe o campo inteiro a cada trecho. aoFim({ erro, ouviu }) é chamado uma única vez.
export function iniciar({ texto, aoTexto, aoFim, Reconhecedor = Nativo }) {
  cancelar();
  let base = texto, rec, erro = '', ouviu = false, silencios = 0, parando = false, acabou = false, prazo;

  const terminar = () => {
    if (acabou) return;
    acabou = true; clearTimeout(prazo);
    if (atual === sessao) atual = null;
    aoFim({ erro, ouviu });
  };
  // Um trecho por vez: o modo contínuo repete frases no Chrome do Android.
  const ouvir = () => {
    let parcial = '';
    rec = new Reconhecedor();
    rec.lang = 'pt-BR'; rec.continuous = false; rec.interimResults = true;
    rec.onresult = e => {
      if (acabou) return;
      parcial = Array.from(e.results, r => r[0].transcript).join(' ');
      if (parcial.trim()) { ouviu = true; aoTexto(juntar(base, parcial)); }
    };
    rec.onerror = e => { if (!['no-speech', 'aborted'].includes(e.error)) erro = e.error; };
    rec.onend = () => {
      if (acabou) return;
      base = juntar(base, parcial);
      silencios = parcial.trim() ? 0 : silencios + 1;
      if (parando || erro || silencios >= SILENCIOS) terminar(); else ouvir();
    };
    try { rec.start(); } catch (e) { erro = e.name; terminar(); }
  };
  const sessao = {
    parar() { // espera o último trecho, mas não fica presa se o navegador não responder
      if (parando || acabou) return;
      parando = true;
      prazo = setTimeout(() => { terminar(); rec.abort(); }, 2500);
      rec.stop();
    },
    cancelar() { terminar(); rec?.abort(); },
  };
  atual = sessao;
  ouvir();
  return sessao;
}

export function cancelar() { atual?.cancelar(); }
