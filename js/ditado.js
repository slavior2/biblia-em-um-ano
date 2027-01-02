// Ditado: transforma a fala em texto com o reconhecimento de voz do próprio navegador.
// O áudio não é guardado pelo app; quem transcreve é o serviço de voz do navegador ou do celular.
const Nativo = globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;
export const disponivel = Boolean(Nativo);

const SILENCIOS = 3; // trechos seguidos sem fala até parar sozinho
const LIMITES = { resposta: 15000, parada: 1200 }; // ms: sem nenhum sinal do navegador; depois de pedir para parar
let atual = null;

export function juntar(antes, fala) {
  fala = fala.trim().replace(/\s+/g, ' ');
  if (!fala) return antes;
  if (!antes.trim() || /[.!?\n]\s*$/.test(antes)) fala = fala[0].toUpperCase() + fala.slice(1);
  return antes + (!antes || /\s$/.test(antes) ? '' : ' ') + fala;
}

// aoTexto(texto) recebe o campo inteiro a cada trecho. aoFim({ erro, ouviu }) é chamado uma única vez.
export function iniciar({ texto, aoTexto, aoFim, Reconhecedor = Nativo, limites = LIMITES }) {
  cancelar();
  let base = texto, rec, erro = '', ouviu = false, silencios = 0, parando = false, acabou = false, prazo, vigia;

  const terminar = () => {
    if (acabou) return;
    acabou = true; clearTimeout(prazo); clearTimeout(vigia);
    if (atual === sessao) atual = null;
    aoFim({ erro, ouviu });
  };
  // Alguns celulares ligam o microfone e nunca respondem: sem sinal de vida, encerra e libera o campo.
  const vigiar = () => {
    clearTimeout(vigia);
    if (acabou) return;
    vigia = setTimeout(() => { if (!ouviu) erro = 'sem-resposta'; terminar(); rec.abort(); }, limites.resposta);
  };
  // Um trecho por vez: o modo contínuo repete frases no Chrome do Android.
  const ouvir = () => {
    let parcial = '';
    rec = new Reconhecedor();
    rec.lang = 'pt-BR'; rec.continuous = false; rec.interimResults = true;
    rec.onstart = vigiar;
    rec.onresult = e => {
      if (acabou) return;
      vigiar();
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
    vigiar();
    try { rec.start(); } catch (e) { erro = e.name; terminar(); }
  };
  const sessao = {
    parar() { // espera o último trecho, mas não fica presa se o navegador não responder
      if (parando || acabou) return;
      parando = true;
      prazo = setTimeout(() => { terminar(); rec.abort(); }, limites.parada);
      rec.stop();
    },
    cancelar() { terminar(); rec?.abort(); },
  };
  atual = sessao;
  ouvir();
  return sessao;
}

export function cancelar() { atual?.cancelar(); }
