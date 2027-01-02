// Componentes visuais. Só devolvem HTML: nada aqui lê dados nem decide regra do plano.
// Textos que vêm de fora do código passam por esc() em quem chama, ou nos campos marcados abaixo.
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const TRACOS = {
  frente: '<path d="m9 5 7 7-7 7"/>',
  volta: '<path d="m15 5-7 7 7 7"/>',
  certo: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  microfone: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
  parar: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>',
  alerta: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>',
};
export const icone = (nome, lado = 18) =>
  `<svg width="${lado}" height="${lado}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRACOS[nome]}</svg>`;

// tipo: '' | 'primario' | 'perigo'. Com href vira link; sem href, botão.
export function botao({ texto, href, id, tipo = '', largo = false }) {
  const classe = ['botao', tipo, largo && 'largo'].filter(Boolean).join(' ');
  return href ? `<a class="${classe}" href="${href}">${texto}</a>` : `<button class="${classe}"${id ? ` id="${id}"` : ''}>${texto}</button>`;
}

export const concluida = (texto = 'Leitura concluída') => `<span class="concluida">${icone('certo')}${texto}</span>`;
export const modulo = d => `<span class="marca" style="--cor:${d.cor}">${d.modulo}</span>`;

export function cabecalho({ titulo, detalhe = '', voltar, extra = '' }) {
  return `<header class="cabecalho">
    ${voltar ? `<a class="voltar" href="${voltar.href}">${icone('volta')}${voltar.texto}</a>` : ''}
    <h1>${titulo}</h1>${detalhe ? `<p class="meta">${detalhe}</p>` : ''}${extra}</header>`;
}

export const secao = (titulo, corpo) => `<section class="secao"><h2>${titulo}</h2>${corpo}</section>`;

// Linha de lista: título, apoio e, à direita, um texto curto ou a seta.
export function linha({ href, titulo, detalhe = '', numero, lado, estado = '', seta = false }) {
  return `<a class="linha${estado ? ' ' + estado : ''}" href="${href}">
    ${numero === undefined ? '' : `<span class="numero">${numero}</span>`}
    <span class="corpo"><span>${titulo}</span>${detalhe ? `<span class="meta">${detalhe}</span>` : ''}</span>
    ${lado ? `<span class="lado meta">${lado}</span>` : ''}${seta ? icone('frente') : ''}</a>`;
}

export const vazio = ({ titulo, texto, acoes }) => `<div class="vazio"><h2>${titulo}</h2><p>${texto}</p><div class="acoes">${acoes}</div></div>`;
export const aviso = ({ titulo, texto, acoes }) => `<aside class="aviso"><h2>${titulo}</h2><p>${texto}</p><div class="acoes">${acoes}</div></aside>`;

// Campo com o próprio status, para a mensagem aparecer ao lado de onde a pessoa escreve.
export function campo({ id, rotulo, ajuda = '', tipo, valor = '', obrigatorio = false, extra = '' }) {
  const ligado = `id="${id}" aria-describedby="${ajuda ? `${id}-ajuda ` : ''}${id}-status"`;
  return `<div class="campo"><label for="${id}">${rotulo}</label>
    ${ajuda ? `<p class="meta" id="${id}-ajuda">${ajuda}</p>` : ''}
    ${tipo ? `<input type="${tipo}" ${ligado} value="${esc(valor)}"${obrigatorio ? ' required' : ''}>` : `<textarea ${ligado}></textarea>`}
    ${extra}
    ${status(`${id}-status`)}</div>`;
}

// Conteúdo do botão de ditado, parado ou ouvindo. O rótulo diz em qual campo o texto vai entrar.
export const ditado = (ouvindo, rotulo) => ouvindo
  ? `${icone('parar')}<span>Parar de ouvir</span>`
  : `${icone('microfone')}<span>Falar em vez de escrever<span class="so-leitor">: ${rotulo}</span></span>`;

export const status = id => `<p class="status" role="status" id="${id}"></p>`;
// tipo: '' (em andamento) | 'ok' | 'erro'
export function informar(el, texto, tipo = '') {
  el.dataset.tipo = tipo;
  el.innerHTML = (tipo ? icone(tipo === 'ok' ? 'certo' : 'alerta') : '') + `<span>${esc(texto)}</span>`;
}

export function vizinhos(anterior, proximo) {
  return `<nav class="vizinhos" aria-label="Anterior e próximo">
    ${anterior ? `<a href="${anterior.href}">${icone('volta')}${anterior.texto}</a>` : ''}
    ${proximo ? `<a class="proximo" href="${proximo.href}">${proximo.texto}${icone('frente')}</a>` : ''}</nav>`;
}

export const carregando = () => `<div class="carregando"><p class="meta" role="status">Abrindo...</p><i></i><i></i><i></i><i></i></div>`;
