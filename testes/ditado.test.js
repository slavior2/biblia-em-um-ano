import assert from 'node:assert/strict';
import { juntar, iniciar, cancelar } from '../js/ditado.js';

assert.equal(juntar('', ' senhor  obrigado '), 'Senhor obrigado');
assert.equal(juntar('Senhor', 'obrigado'), 'Senhor obrigado');
assert.equal(juntar('Amém.', 'obrigado'), 'Amém. Obrigado');
assert.equal(juntar('Amém.\n', 'obrigado'), 'Amém.\nObrigado');
assert.equal(juntar('Texto', '  '), 'Texto');

let recs = [];
class Falso {
  constructor() { recs.push(this); }
  start() {} stop() { this.parou = true; } abort() { this.abortou = true; }
  diz(...t) { this.onresult({ results: t.map(x => [{ transcript: x }]) }); }
}
function nova(texto = '', limites) {
  recs = [];
  const r = { textos: [], fins: [] };
  r.sessao = iniciar({ texto, limites, Reconhecedor: Falso, aoTexto: t => r.textos.push(t), aoFim: f => r.fins.push(f) });
  return r;
}

// Parciais substituem, não acumulam; o trecho seguinte continua de onde parou.
let r = nova('Já escrito');
recs[0].diz('meu'); recs[0].diz('meu Deus'); recs[0].onend();
recs[1].diz('eu confio');
assert.deepEqual(r.textos, ['Já escrito meu', 'Já escrito meu Deus', 'Já escrito meu Deus eu confio']);
r.sessao.parar(); recs[1].diz('eu confio em vós'); recs[1].onend();
assert.equal(r.textos.at(-1), 'Já escrito meu Deus eu confio em vós');
assert.deepEqual(r.fins, [{ erro: '', ouviu: true }]);
assert.equal(recs.length, 2);

// Permissão negada termina sem insistir.
r = nova(); recs[0].onerror({ error: 'not-allowed' }); recs[0].onend();
assert.deepEqual(r.fins, [{ erro: 'not-allowed', ouviu: false }]);
assert.equal(recs.length, 1);

// Silêncio prolongado para sozinho.
r = nova(); for (let i = 0; i < 3; i++) { recs[i].onerror({ error: 'no-speech' }); recs[i].onend(); }
assert.equal(r.fins.length, 1); assert.equal(recs.length, 3);

// Ao sair da tela, resultados atrasados são ignorados.
r = nova(); cancelar(); recs[0].diz('atrasado'); recs[0].onend();
assert.equal(recs[0].abortou, true); assert.deepEqual(r.textos, []); assert.equal(r.fins.length, 1);

// Navegador que não responde não prende o campo.
const curtos = { resposta: 60, parada: 20 }, espera = ms => new Promise(ok => setTimeout(ok, ms));
r = nova('', { resposta: 5000, parada: 20 }); r.sessao.parar(); await espera(100);
assert.equal(r.fins.length, 1); assert.equal(recs[0].abortou, true);

// Microfone que liga e nunca responde encerra com aviso.
r = nova('', curtos); recs[0].onstart(); await espera(200);
assert.deepEqual(r.fins, [{ erro: 'sem-resposta', ouviu: false }]); assert.equal(recs[0].abortou, true);

// Se parou de responder depois de ouvir, o texto fica e não é erro.
r = nova('', curtos); recs[0].diz('meu Deus'); await espera(200);
assert.deepEqual(r.textos, ['Meu Deus']); assert.deepEqual(r.fins, [{ erro: '', ouviu: true }]);

console.log('ditado: ok');
