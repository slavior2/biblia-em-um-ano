import { PLANO, GRUPOS, CORRECOES, nomeRef } from './plano.js';
import { LIVROS, LIVRO } from './livros.js';
import * as biblia from './biblia.js';
import * as dados from './dados.js';
import * as ditado from './ditado.js';
import * as ui from './ui.js';

const tela = document.getElementById('tela');
const { esc } = ui;
const refs = d => [d.paralela, ...d.principal]; // o autor sugere começar pelo Salmo
const concluidos = () => PLANO.filter(d => dados.registro(d.dia).concluido).length;
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ehApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// No iPhone, o app instalado na Tela de Início não tem ditado confiável: lá vale o microfone do teclado.
const podeDitar = () => ditado.disponivel && !(ehApple() && instalado());
let convite = null; // evento de instalação do Android/Chrome

const POESIA = ['sl', 'pv']; // um versículo por linha
const semTexto = () => ui.aviso({
  titulo: 'Falta o texto da Bíblia',
  texto: 'Adicione o arquivo uma vez para ler aqui, mesmo sem internet. Até lá, leia na sua Bíblia.',
  acoes: ui.botao({ texto: 'Adicionar a Bíblia', href: '#/ajustes', tipo: 'primario' }),
});

async function passagem(titulo, lista, comTitulo = true) {
  const partes = await biblia.lerTrechos(lista);
  const cabeca = comTitulo ? `<h2>${esc(titulo)}</h2>` : '';
  if (!partes) return comTitulo ? `<section class="passagem">${cabeca}</section>` : '';
  const salmo = lista[0].livro === 'sl', poesia = POESIA.includes(lista[0].livro);
  const numeros = [...new Set(lista.map(t => t.cap))].join(' e ');
  const nota = salmo && titulo !== `Salmo ${numeros}` ? `<p class="meta">Nesta tradução: Salmo ${numeros}</p>`
    : /^(Joel 1-4|Malaquias 1-3)$/.test(titulo) ? `<p class="meta">Nesta tradução, o livro tem ${lista.length} capítulos.</p>` : '';
  const verso = ([n, v]) => poesia ? `<span class="verso"><sup>${n}</sup><span>${esc(v)}</span></span>` : `<sup>${n}</sup>${esc(v)}`;
  return `<section class="passagem">${cabeca}${nota}${partes.map(p =>
    `${partes.length > 1 ? `<h3>${salmo ? 'Salmo' : 'Capítulo'} ${p.cap}</h3>` : ''}<p class="texto${poesia ? ' poesia' : ''}">${
      p.versiculos.map(verso).join(' ')}</p>`).join('')}</section>`;
}

function boasVindas() {
  const hoje = new Date();
  const sugestao = hoje.getMonth() === 11 ? `${hoje.getFullYear() + 1}-01-01` : dados.isoLocal();
  tela.innerHTML = `
    ${ui.cabecalho({ titulo: 'A Bíblia em um ano' })}
    <form class="pilha">
      <p>Uma leitura por dia, começando pelo Evangelho de São Marcos, com um diário espiritual no final.</p>
      ${ui.campo({ id: 'inicio', rotulo: 'Quando você quer começar?', ajuda: 'Dá para mudar depois em Ajustes.', tipo: 'date', valor: sugestao, obrigatorio: true })}
      ${ui.botao({ texto: 'Começar o plano', tipo: 'primario', largo: true })}
    </form>`;
  tela.querySelector('form').onsubmit = e => {
    e.preventDefault();
    dados.definirInicio(tela.querySelector('#inicio').value);
    navigator.storage?.persist?.();
    location.hash = '#/hoje'; mostrar();
  };
}

function telaHoje() {
  const cal = dados.diaDoCalendario(), feitos = concluidos();
  const n = Math.min(Math.max(cal, 1), 365), d = PLANO[n - 1];
  const pendentes = PLANO.filter(x => x.dia < n && !dados.registro(x.dia).concluido);
  const feito = dados.registro(n).concluido;
  tela.innerHTML = `
    ${ui.cabecalho({
      titulo: cal < 1 ? `Começa em ${1 - cal} ${cal === 0 ? 'dia' : 'dias'}` : 'Leitura de hoje',
      detalhe: `Dia ${n}, ${dados.dataDoDia(n)}`,
      extra: feito ? ui.concluida() : '',
    })}
    <ul class="leituras">${refs(d).map(r => `<li>${esc(nomeRef(r))}</li>`).join('')}</ul>
    <div class="pilha">
      <p class="meta">${ui.modulo(d)}</p>
      ${ui.botao({ texto: feito ? 'Rever leitura e diário' : 'Começar leitura', href: `#/dia/${n}`, tipo: feito ? '' : 'primario', largo: true })}
    </div>
    <div class="hoje-extra">
      <div class="progresso"><label class="meta" for="prog">${feitos} de 365 dias concluídos</label>
        <progress id="prog" max="365" value="${feitos}"></progress></div>
      <div>${pendentes.length ? ui.linha({
        href: `#/dia/${pendentes[0].dia}`, seta: true,
        titulo: pendentes.length === 1 ? '1 leitura para retomar' : `${pendentes.length} leituras para retomar`,
        detalhe: `Sem pressa: continue do dia ${pendentes[0].dia}.`,
      }) : ''}
      ${instalado() ? '' : ui.linha({ href: '#/ajustes', titulo: 'Instalar o app no celular', seta: true })}</div>
    </div>`;
}

async function telaDia(n) {
  const d = PLANO[n - 1];
  if (!d) return telaHoje();
  const reg = dados.registro(n);
  const temTexto = await biblia.traducao();
  const html = (await Promise.all(refs(d).map(r => passagem(nomeRef(r), biblia.trechos(r))))).join('');
  const falar = (campo, rotulo) => podeDitar() ? ui.botao({ id: `${campo}-falar`, texto: ui.ditado(false, rotulo) }) : '';
  return () => {
    tela.innerHTML = `
      ${ui.cabecalho({
        voltar: { href: '#/plano', texto: 'Plano' }, titulo: `Dia ${n}`, detalhe: ui.modulo(d),
        extra: (reg.concluido ? ui.concluida() : '') + (CORRECOES[n] ? `<p class="meta">Leitura ajustada. ${esc(CORRECOES[n][1])}</p>` : ''),
      })}
      ${temTexto ? '' : semTexto()}
      ${html}
      <section class="diario">
        <header><h2>Diário espiritual</h2>
          <p class="meta">Inspirado na Lectio Divina: leitura, meditação, oração e contemplação. As anotações são salvas enquanto você escreve.</p>
          <p class="meta">${podeDitar() ? 'Se preferir, fale e o app escreve. O serviço de voz do navegador recebe o áudio para transcrever; o app guarda só o texto.' : `Para falar em vez de escrever: ${TECLADO.toLowerCase()}`}</p></header>
        ${ui.campo({ id: 'fala', rotulo: 'Deus me fala', ajuda: 'Copie os trechos que chamaram sua atenção.', extra: falar('fala', 'Deus me fala') })}
        ${ui.campo({ id: 'respondo', rotulo: 'Eu falo a Deus', ajuda: 'Responda com uma prece, uma promessa ou uma reflexão.', extra: falar('respondo', 'Eu falo a Deus') })}
        <div class="pilha">
          ${ui.botao({ id: 'concluir', texto: reg.concluido ? 'Desmarcar como concluído' : 'Concluir o dia', tipo: reg.concluido ? '' : 'primario', largo: true })}
          ${ui.status('concluir-status')}
        </div>
      </section>
      ${ui.vizinhos(n > 1 && { href: `#/dia/${n - 1}`, texto: `Dia ${n - 1}` }, n < 365 && { href: `#/dia/${n + 1}`, texto: `Dia ${n + 1}` })}`;
    for (const [campo, rotulo] of [['fala', 'Deus me fala'], ['respondo', 'Eu falo a Deus']]) {
      const el = tela.querySelector('#' + campo), st = tela.querySelector(`#${campo}-status`);
      el.value = reg[campo];
      const salvar = () => {
        try { dados.salvarDia(n, { [campo]: el.value }); return true; }
        catch { ui.informar(st, 'Não foi possível salvar. Copie seu texto antes de sair.', 'erro'); return false; }
      };
      el.oninput = () => { if (salvar()) ui.informar(st, 'Salvo neste aparelho.', 'ok'); };
      ligarDitado(campo, rotulo, el, st, salvar);
    }
    tela.querySelector('#concluir').onclick = () => {
      const desfazer = dados.registro(n).concluido;
      try { dados.salvarDia(n, { concluido: desfazer ? null : dados.isoLocal() }); }
      catch {
        // salvarDia muda a memória antes de gravar; volta ao valor anterior para o próximo toque tentar a mesma ação.
        try { dados.salvarDia(n, { concluido: desfazer }); } catch { /* a memória já voltou */ }
        return ui.informar(tela.querySelector('#concluir-status'), 'Não foi possível salvar. Tente de novo.', 'erro');
      }
      if (desfazer) mostrar(); else location.hash = '#/hoje';
    };
  };
}

const TECLADO = 'Toque no campo e use o microfone do teclado do celular.';
const ERROS_DITADO = {
  'not-allowed': 'O microfone não foi liberado. Permita o uso do microfone para este app nas configurações do celular ou do navegador.',
  'audio-capture': 'Nenhum microfone foi encontrado neste aparelho.',
  network: 'Para transformar a fala em texto é preciso internet. Conecte-se e tente de novo.',
};

// Liga o botão de falar a um campo do diário. salvar() devolve false se não conseguiu gravar.
function ligarDitado(campo, rotulo, el, st, salvar) {
  const bt = tela.querySelector(`#${campo}-falar`);
  if (!bt) return;
  let sessao = null;
  bt.onclick = () => {
    if (sessao) { bt.disabled = true; sessao.parar(); return; }
    let salvou = true;
    ditado.cancelar(); // libera o outro campo, se estiver ouvindo
    el.readOnly = true; // digitar durante o ditado se perderia no próximo trecho
    bt.innerHTML = ui.ditado(true, rotulo);
    ui.informar(st, 'Ouvindo. Pode falar com calma.');
    sessao = ditado.iniciar({
      texto: el.value,
      aoTexto: t => {
        el.value = t; el.scrollTop = el.scrollHeight;
        salvou = salvar();
      },
      aoFim: ({ erro, ouviu }) => {
        sessao = null; el.readOnly = false; bt.disabled = false;
        bt.innerHTML = ui.ditado(false, rotulo);
        if (!salvou) return; // o aviso de que não salvou continua na tela
        if (erro) ui.informar(st, ERROS_DITADO[erro] ?? `O ditado não funcionou aqui. ${TECLADO}`, 'erro');
        else if (ouviu) ui.informar(st, 'Texto salvo neste aparelho. Confira e corrija se precisar.', 'ok');
        else ui.informar(st, `Nenhuma fala foi reconhecida. Tente de novo ou use o microfone do teclado.`);
      },
    });
  };
}

function telaPlano() {
  const hoje = dados.diaDoCalendario(), atual = Math.min(Math.max(hoje, 1), 365);
  tela.innerHTML = ui.cabecalho({ titulo: 'Plano', detalhe: `${concluidos()} de 365 dias concluídos` }) + GRUPOS.map(g => {
    const dias = PLANO.slice(g.inicio - 1, g.fim);
    const ok = dias.filter(d => dados.registro(d.dia).concluido).length;
    return `<details class="modulo" ${atual >= g.inicio && atual <= g.fim ? 'open' : ''}>
      <summary><span class="corpo"><span class="marca" style="--cor:${g.cor}">${g.nome}</span>
        <span class="meta">Dias ${g.inicio} a ${g.fim}, ${ok} de ${dias.length} concluídos</span></span>${ui.icone('frente')}</summary>
      <ul>${dias.map(d => {
        const lido = dados.registro(d.dia).concluido, ehHoje = d.dia === hoje;
        return `<li>${ui.linha({
          href: `#/dia/${d.dia}`, numero: d.dia, estado: [lido && 'lido', ehHoje && 'hoje'].filter(Boolean).join(' '),
          titulo: d.principal.map(r => esc(nomeRef(r))).join(', '), detalhe: esc(nomeRef(d.paralela)),
          lado: lido ? `${ui.icone('certo', 16)}Lido` : ehHoje ? 'Hoje' : '',
        })}</li>`;
      }).join('')}</ul>
    </details>`;
  }).join('') + `<p class="meta credito">Plano de Leitura da Bíblia Católica em Um Ano, do Prof. Victor Sales Pinheiro.</p>`;
}

function telaDiario() {
  const notas = PLANO.filter(d => { const r = dados.registro(d.dia); return r.fala.trim() || r.respondo.trim(); }).reverse();
  tela.innerHTML = ui.cabecalho({ titulo: 'Diário espiritual' }) + (notas.length ? notas.map(d => {
    const r = dados.registro(d.dia);
    return `<article class="anotacao">
      <h2>${ui.linha({ href: `#/dia/${d.dia}`, titulo: `Dia ${d.dia}`, detalhe: refs(d).map(x => esc(nomeRef(x))).join(', '), seta: true })}</h2>
      ${r.fala.trim() ? `<h3>Deus me fala</h3><p>${esc(r.fala)}</p>` : ''}
      ${r.respondo.trim() ? `<h3>Eu falo a Deus</h3><p>${esc(r.respondo)}</p>` : ''}</article>`;
  }).join('') : ui.vazio({
    titulo: 'Nenhuma anotação ainda',
    texto: 'Elas são escritas no final da leitura de cada dia e ficam reunidas aqui.',
    acoes: ui.botao({ texto: 'Ir para a leitura de hoje', href: '#/hoje', tipo: 'primario' }),
  }));
}

async function telaBiblia(id, cap) {
  const l = LIVRO[id];
  if (!l) {
    const lista = (titulo, t) => `<section class="testamento"><h2>${titulo}</h2><ul class="livros">${LIVROS.filter(x => x.testamento === t).map(x =>
      `<li>${ui.linha({ href: `#/biblia/${x.id}`, titulo: x.nome, lado: biblia.capsNoTexto(x.id) })}</li>`).join('')}</ul></section>`;
    return () => {
      tela.innerHTML = ui.cabecalho({ titulo: 'Bíblia', detalhe: '73 livros, com o número de capítulos ao lado.' }) +
        lista('Antigo Testamento', 'AT') + lista('Novo Testamento', 'NT');
    };
  }
  const caps = biblia.capsNoTexto(id);
  if (!(cap >= 1 && cap <= caps)) return () => {
    tela.innerHTML = `${ui.cabecalho({
      voltar: { href: '#/biblia', texto: 'Todos os livros' }, titulo: l.nome,
      detalhe: id === 'sl' ? 'Aqui os Salmos seguem a numeração da Vulgata. O Salmo 23 do plano, por exemplo, é o 22.' : '',
    })}
      <div class="capitulos">${Array.from({ length: caps }, (_, i) => `<a href="#/biblia/${id}/${i + 1}" aria-label="Capítulo ${i + 1}">${i + 1}</a>`).join('')}</div>`;
  };
  const titulo = `${id === 'sl' ? 'Salmo' : l.nome} ${cap}`;
  const html = await passagem(titulo, [{ livro: id, cap }], false);
  return () => {
    tela.innerHTML = `${ui.cabecalho({ voltar: { href: `#/biblia/${id}`, texto: `Capítulos de ${l.nome}` }, titulo })}
      ${html || semTexto()}
      ${ui.vizinhos(cap > 1 && { href: `#/biblia/${id}/${cap - 1}`, texto: `Capítulo ${cap - 1}` }, cap < caps && { href: `#/biblia/${id}/${cap + 1}`, texto: `Capítulo ${cap + 1}` })}`;
  };
}

async function telaAjustes() {
  const traducao = await biblia.traducao();
  return () => desenharAjustes(traducao);
}

function desenharAjustes(traducao) {
  const instalar = convite
    ? `<p>O app abre em tela cheia e funciona sem internet.</p>${ui.botao({ id: 'instalar', texto: 'Instalar', tipo: 'primario' })}`
    : ehApple()
      ? '<ol><li>Abra esta página no Safari.</li><li>Toque em Compartilhar.</li><li>Escolha "Adicionar à Tela de Início".</li></ol><p class="meta">Instale antes de começar a escrever: o app instalado guarda os dados separados do Safari.</p>'
      : '<p>No Android, abra o menu do Chrome e escolha "Instalar app" ou "Adicionar à tela inicial". No iPhone, use Compartilhar e "Adicionar à Tela de Início".</p>';
  tela.innerHTML = ui.cabecalho({ titulo: 'Ajustes' }) +
    (instalado() ? '' : ui.secao('Instalar no celular', instalar)) +
    ui.secao('Texto da Bíblia', `
      <p>${traducao ? `Adicionado: tradução de ${esc(traducao)}. Funciona sem internet.` : 'Escolha o arquivo da Bíblia uma vez. Depois, a leitura funciona sem internet.'}</p>
      ${ui.botao({ id: 'escolher-biblia', texto: traducao ? 'Trocar o arquivo' : 'Adicionar a Bíblia', tipo: traducao ? '' : 'primario' })}
      <input type="file" id="arq-biblia" accept=".json,application/json" hidden>
      ${ui.status('aviso-biblia')}`) +
    ui.secao('Início do plano', ui.campo({ id: 'inicio', rotulo: 'Data do dia 1', ajuda: 'Mudar a data não apaga leituras nem anotações.', tipo: 'date', valor: dados.estado.inicio })) +
    ui.secao('Backup', `
      <p>O progresso e o diário ficam só neste aparelho. Guarde uma cópia de vez em quando.</p>
      <div class="acoes">${ui.botao({ id: 'exportar', texto: 'Salvar backup' })}${ui.botao({ id: 'importar', texto: 'Restaurar backup', tipo: 'perigo' })}</div>
      <input type="file" id="arquivo" accept=".json,application/json" hidden>
      ${ui.status('aviso')}`);
  const $ = s => tela.querySelector(s), aviso = (t, tipo = 'ok') => ui.informar($('#aviso'), t, tipo);
  $('#escolher-biblia').onclick = () => $('#arq-biblia').click();
  $('#arq-biblia').onchange = async e => {
    const arq = e.target.files[0]; e.target.value = '';
    if (!arq) return;
    const st = $('#aviso-biblia'), bt = $('#escolher-biblia');
    bt.disabled = true; ui.informar(st, 'Adicionando o texto...');
    try {
      await biblia.adicionarTexto(await arq.text());
      navigator.storage?.persist?.();
      if (st.isConnected) { desenharAjustes(await biblia.traducao()); ui.informar(tela.querySelector('#aviso-biblia'), 'Pronto, a Bíblia está no app.', 'ok'); }
    } catch (erro) { console.warn(erro); bt.disabled = false; ui.informar(st, 'Não foi possível usar este arquivo. Nada foi alterado.', 'erro'); }
  };
  $('#inicio').onchange = e => {
    if (!e.target.value) return;
    try { dados.definirInicio(e.target.value); ui.informar($('#inicio-status'), 'Data salva.', 'ok'); }
    catch { ui.informar($('#inicio-status'), 'Não foi possível salvar a data. Tente de novo.', 'erro'); }
  };
  $('#instalar')?.addEventListener('click', async () => { await convite.prompt(); convite = null; mostrar(); });
  $('#exportar').onclick = async () => {
    const arq = new File([dados.backup()], `biblia-backup-${dados.isoLocal()}.json`, { type: 'application/json' });
    if (ehApple() && navigator.canShare?.({ files: [arq] })) {
      try { await navigator.share({ files: [arq] }); aviso('Backup compartilhado.'); }
      catch (e) { if (e.name !== 'AbortError') aviso('Não foi possível compartilhar o backup.', 'erro'); }
      return;
    }
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(arq), download: arq.name });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); aviso('Backup salvo nos downloads.');
  };
  $('#importar').onclick = () => $('#arquivo').click();
  $('#arquivo').onchange = async e => {
    const arq = e.target.files[0]; e.target.value = '';
    if (!arq || !confirm('Restaurar substitui o progresso e o diário deste aparelho. Continuar?')) return;
    try { dados.restaurar(await arq.text()); if (!dados.estado.inicio) return mostrar(); $('#inicio').value = dados.estado.inicio; aviso('Backup restaurado.'); }
    catch { aviso('Este arquivo não é um backup válido. Nada foi alterado.', 'erro'); }
  };
}

let vez = 0;
async function mostrar() {
  const minha = ++vez;
  ditado.cancelar(); // o microfone não continua ligado em outra tela
  const [, rota = 'hoje', a, b] = location.hash.split('/');
  const abas = document.getElementById('abas');
  abas.hidden = !dados.estado.inicio;
  abas.style.display = abas.hidden ? 'none' : '';
  if (!dados.estado.inicio) return boasVindas();
  for (const l of abas.children) {
    const ativa = l.hash === `#/${rota === 'dia' ? 'plano' : rota}`;
    ativa ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current');
  }
  // Só aparece se a leitura demorar, para não piscar a cada troca de tela.
  const espera = setTimeout(() => { if (minha === vez) tela.innerHTML = ui.carregando(); }, 150);
  try {
    const desenhar = await ({ dia: () => telaDia(+a), plano: telaPlano, diario: telaDiario, biblia: () => telaBiblia(a, +b), ajustes: telaAjustes }[rota] ?? telaHoje)();
    if (minha !== vez) return;
    desenhar?.();
  } catch (e) {
    console.error(e);
    if (minha !== vez) return;
    tela.innerHTML = ui.vazio({
      titulo: 'Não foi possível abrir esta tela', texto: 'Suas anotações continuam guardadas. Tente de novo ou volte para Hoje.',
      acoes: ui.botao({ id: 'tentar', texto: 'Tentar de novo', tipo: 'primario' }) + ui.botao({ texto: 'Ir para Hoje', href: '#/hoje' }),
    });
    tela.querySelector('#tentar').onclick = mostrar;
  } finally { clearTimeout(espera); }
  scrollTo(0, 0);
  if (rota === 'plano') tela.querySelector('.hoje')?.scrollIntoView({ block: 'center' });
}

// O foco acompanha a tela nova, para teclado e leitor de tela.
addEventListener('hashchange', async () => { await mostrar(); tela.focus({ preventScroll: true }); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; if (location.hash === '#/ajustes') mostrar(); });
// Ao reabrir o app em outro dia, "Hoje" precisa acompanhar o calendário.
let aberto = dados.isoLocal();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) ditado.cancelar();
  if (!document.hidden && aberto !== dados.isoLocal()) { aberto = dados.isoLocal(); if (!/dia|ajustes/.test(location.hash)) mostrar(); }
});
mostrar();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
