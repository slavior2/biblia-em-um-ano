// Plano de Leitura da Bíblia Católica em Um Ano, Prof. Victor Sales Pinheiro.
// Transcrito do PDF. Cada item: "leitura principal | leitura paralela", em ordem de dia.
// Referência: "livro caps" ou "livro cap:versículos". "+" junta livros no mesmo dia.
import { LIVRO } from './livros.js';

const MODULOS = [
  ['Introdução Messiânica', '#e0ad1f', `mc 1-2|sl 11; mc 3-4|sl 20; mc 5-6|sl 21; mc 7-8|sl 23; mc 9-10|sl 29; mc 11-12|sl 67; mc 13-14|sl 68; mc 15-16|sl 22`],
  ['Mundo Originário', '#6f8fce', `gn 1-2|sl 19; gn 3-5|sl 104; gn 6-7|sl 136; gn 8-9|sl 1; gn 10-11|sl 2`],
  ['Patriarcas', '#cc0066', `gn 12-13|sl 16; gn 14-15|sl 17; gn 16-17|sl 44; gn 18-19|sl 45; gn 20-21|sl 46; gn 22-23|sl 47; gn 24-25|sl 48; gn 26-27|sl 49; gn 28-30|sl 50; gn 31-32|sl 114; gn 33-34|sl 53; gn 35-36|sl 71; gn 37-38|sl 73; gn 39-40|sl 74; gn 41-42|sl 75; gn 43-44|sl 76; gn 45-46|sl 77; gn 47-48|sl 78; gn 49-50|sl 79`],
  ['Egito e Êxodo', '#ee8a4a', `ex 1-3|sl 80; ex 4-5|sl 81; ex 6-7|sl 82; ex 8-9|sl 83; ex 10-11|sl 84; ex 12-13|sl 85; ex 14-15|sl 87; ex 16-18|sl 59; ex 19-20|sl 142; ex 21-22|sl 52; ex 23-24|sl 54; ex 25-26|sl 57; ex 27-28|sl 63; ex 29-31|sl 56; ex 32-33|sl 34; ex 34-35|sl 18; ex 36-38|sl 89; ex 39-40|sl 60`],
  ['Andanças no Deserto', '#86b866', `nm 1-2|sl 88; nm 3-4|sl 90; nm 5-6|sl 91; nm 7-8|sl 92; nm 9-10|sl 93; nm 11-12|sl 10; nm 13-14|sl 33; nm 15-16|sl 94; nm 17-18|sl 95; nm 19-20|sl 96; nm 21-22|sl 97; nm 23-24|sl 98; nm 25-27|sl 99; nm 29-30|sl 100; nm 31-32|sl 102; nm 33-34|sl 105; nm 35-36|sl 106`],
  ['Conquista e Juízes', '#9a9396', `js 1-2|sl 107; js 3-5|sl 111; js 6-7|sl 112; js 8-9|sl 113; js 10-12|sl 116; js 13-14|sl 117; js 15-16|sl 118; js 17-18|sl 120; js 19-20|sl 121; js 21-22|sl 123; js 23-24|sl 125; jz 1-3|sl 126; jz 4-5|sl 128; jz 6-7|sl 129; jz 8-9|sl 130; jz 10-11|sl 131; jz 12-13|sl 132; jz 14-16|sl 133; jz 17-18|sl 134; jz 19-21|sl 135; 1sm 1-2|sl 137; 1sm 3-4|sl 146; 1sm 5-8|sl 147`],
  ['Interlúdio Messiânico: São Mateus', '#e0ad1f', `mt 1-4|sl 148; mt 5-8|sl 149; mt 9-11|sl 150; mt 12-14|sl 86; mt 15-17|sl 55; mt 18-20|sl 58; mt 21-23|sl 61; mt 24-26|sl 12; mt 27-28|sl 13`],
  ['Monarquia', '#47597a', `1sm 9-10|sl 24; 1sm 11-12|sl 25; 1sm 13-14|sl 26; 1sm 15-16|sl 27; 1sm 17-18|sl 28; 1sm 19-20|sl 31; 1sm 21-22|sl 32; 1sm 23-24|sl 51; 1sm 25-26|sl 35; 1sm 27-28|sl 14; 1sm 29-31|sl 3; 2sm 1-2|sl 15; 2sm 3-4|sl 36; 2sm 5-6|sl 37; 2sm 7-8|sl 38; 2sm 9-10|sl 39; 2sm 11-12|sl 40; 2sm 13-14|sl 41; 2sm 15-17|sl 42; 2sm 18-19|sl 30; 2sm 20-21|sl 43; 2sm 22|sl 62; 2sm 23-24|sl 64; 1rs 1-2|sl 65; 1rs 3-5|sl 66; 1rs 6-7|sl 4; 1rs 8-9|sl 5; 1rs 10-11|sl 6`],
  ['Reino Dividido', '#c55a11', `1rs 12-13|sl 7; 1rs 14-16|sl 8; 1rs 17-18|sl 9; 1rs 19-20|sl 11; 1rs 21-22|sl 20; 2rs 1-3|sl 21; 2rs 4-6|sl 23; 2rs 7-9|sl 29; 2rs 10-13|sl 67; 2rs 14-16|sl 68`],
  ['Exílio', '#8c8c8c', `2rs 17-18|sl 22; 2rs 19-21|sl 69; 2rs 22-23|sl 70; 2rs 24-25|sl 72; is 1-4|sl 127; is 5-7|sl 101; is 9-10|sl 103; is 11-13|sl 108; is 14-16|sl 109; is 17-20|sl 110; is 21-23|sl 122; is 24-26|sl 124; is 27-29|sl 138; is 30-32|sl 139; is 33-35|sl 140; is 36-37|sl 141; is 38-39|sl 143; is 40-41|sl 144; is 42-43|sl 145; is 44-46|pv 1:1-7; is 47-49|pv 1:8-12; is 50-52|pv 1:13-19; is 53-55|pv 1:20-25; is 56-58|pv 1:25-29; is 59-60|pv 1:30-33; is 61-63|pv 2:1-5; is 64-66|pv 2:6-10; jr 1-2|pv 2:11-15; jr 3-4|pv 2:16-22; jr 5-6|pv 3:1-5; jr 7-8|pv 3:6-12; jr 9-10|pv 3:13-17; jr 11-13|sl 119:1-25; jr 14-16|sl 119:26-51; jr 17-18|sl 119:52-77; jr 19-20|sl 119:78-103; jr 21-22|sl 119:104-129; jr 23-25|sl 119:130-155; jr 26-28|sl 119:155-176; jr 29-30|sl 115; jr 31-32|pv 3:18-22; jr 33-34|pv 3:23-26; jr 35-37|pv 3:27-31; jr 38-40|pv 3:32-35; jr 41-44|pv 4:1-5; jr 45-47|pv 4:6-9; jr 48-49|pv 4:10-14; jr 50|pv 4:15-19; jr 51-52|pv 4:20-24`],
  ['Interlúdio Messiânico: São João', '#bf9000', `jo 1-3|pv 4:25-27; jo 4-6|pv 5:1-5; jo 7-9|pv 5:6-1; jo 10-12|pv 5:11-14; jo 13-15|pv 5:15-19; jo 16-18|pv 5:20-23; jo 19-21|pv 6:1-5`],
  ['Retorno', '#548235', `esd 1-4|pv 6:6-11; esd 5-8|pv 6:12-15; esd 9-10|pv 6:16-20; ne 1-3|pv 6:21-25; ne 4-7|pv 6:26-30; ne 8-10|pv 6:31-35; ne 11-13|pv 7:1-6`],
  ['Revolta dos Macabeus', '#7030a0', `1mc 1-2|pv 7:6-10; 1mc 3-4|pv 7:11-15; 1mc 5-6|pv 7:16-20; 1mc 7-8|pv 7:21-27; 1mc 9-10|pv 8:1-5; 1mc 11-12|pv 8:6-11; 1mc 13-14|pv 8:12-16; 1mc 15-16|pv 8:17-21; 2mc 1-3|pv 8:22-26; 2mc 4-6|pv 8:27-31; 2mc 7-9|pv 8:32-36; 2mc 10-12|pv 9:1-6; 2mc 13-15|pv 9:7-12`],
  ['Cumprimento Messiânico', '#e0ad1f', `lc 1-2|pv 9:13-18; lc 3-5|pv 10:1-5; lc 6-8|pv 10:6-10; lc 9-10|pv 10:11-15; lc 11-12|pv 10:16-20; lc 13-16|pv 10:21-25; lc 17-19|pv 10:26-32; lc 20-22|pv 11:1-5; lc 23-24|pv 11:6-10`],
  ['A Igreja', '#2f5597', `at 1-3|pv 11:11-15; at 4-6|pv 11:16-20; at 7-9|pv 11:21-25; at 10-12|pv 11:26-31; at 13-15|pv 12:1-5; at 16-19|pv 12:6-10; at 20-23|pv 12:11-15; at 24-28|pv 12:16-20`],
  ['Cartas de São Paulo', '#a04f17', `rm 1-4|pv 12:21-25; rm 5-8|pv 12:26-28; rm 9-12|pv 13:1-5; rm 13-16|pv 13:6-10; 1cor 1-4|pv 13:11-15; 1cor 5-8|pv 13:16-20; 1cor 9-12|pv 13:21-25; 1cor 13-16|pv 14:1-5; 2cor 1-4|pv 14:6-10; 2cor 5-8|pv 14:11-15; 2cor 9-13|pv 14:16-20; gl 1-3|pv 14:21-25; gl 4-6|pv 14:26-30; ef 1-3|pv 14:31-35; ef 4-6|pv 15:1-5; fl 1-4|pv 15:6-10; cl 1-4|pv 15:11-15; 1ts 1-5|pv 15:16-20; 2ts 1-3|pv 15:21-25; 1tm 1-6|pv 15:26-30; 2tm 1-4|pv 15:31-33; tt 1-3+fm 1|pv 16:1-5; hb 1-4|pv 16:6-10; hb 5-8|pv 16:11-15; hb 9-13|pv 16:16-20`],
  ['Cartas Católicas', '#808080', `tg 1-5|pv 16:21-25; 1pd 1-5|pv 16:26-28; 2pd 1-3|pv 16:31-33; 1jo 1-5|pv 17:1-5; 2jo 1+3jo 1+jd 1|pv 17:6-10`],
  ['Apocalipse', '#c00000', `ap 1-4|pv 17:11-15; ap 5-8|pv 17:16-20; ap 9-12|pv 17:21-25; ap 13-16|pv 17:26-28; ap 17-19|pv 18:1-5; ap 20-22|pv 18:6-10`],
  ['Sapienciais', '#2450a4', `ecl 1-2|pv 18:11-15; ecl 3-4|pv 18:16-20; ecl 5-6|pv 18:21-24; ecl 7-8|pv 19:1-5; ecl 9-10|sb 1-4; ecl 11-12|sb 5-8; job 1-5|sb 9-11; job 6-10|sb 12-15; job 11-14|sb 16-19; job 15-18|eclo 1-4; job 19-22|eclo 5-7; job 23-26|eclo 8-10; job 27-30|eclo 11-13; job 31-34|eclo 14-17; job 35-38|eclo 18-21; job 39-42|eclo 22-24; ct 1-4|eclo 25-27; ct 5-8|eclo 28-30`],
  ['Pentateuco', '#e8965a', `lv 1-4|eclo 31-33; lv 5-8|eclo 34-36; lv 9-12|eclo 37-38; lv 13-15|eclo 39-40; lv 16-18|eclo 41-43; lv 19-21|eclo 44-47; lv 22-24|eclo 48-51; lv 25-27|pv 19:6-10; lv 25-26|pv 19:11-15; dt 1-4|pv 19:16-20; dt 5-8|pv 19:21-24; dt 9-11|pv 19:25-29; dt 12-16|pv 20:1-5; dt 17-21|pv 20:6-10; dt 22-26|pv 20:11-15; dt 27-30|pv 20:16-20; dt 31-34|pv 20:21-25`],
  ['Históricos', '#8497b0', `rt 1-4|pv 20:26-30; 1cr 1-4|pv 21:1-5; 1cr 5-9|pv 21:6-10; 1cr 10-14|pv 21:11-15; 1cr 15-18|pv 21:16-20; 1cr 17-18|pv 21:21-25; 1cr 19-22|pv 21:26-31; 1cr 23-26|pv 22:1-5; 1cr 27-29|pv 22:6-10; 2cr 1-4|pv 22:11-15; 2cr 5-8|pv 22:16-20; 2cr 9-12|pv 22:21-25; 2cr 13-16|pv 22:26-29; 2cr 17-20|pv 23:1-5; 2cr 21-24|pv 23:6-10; 2cr 25-28|pv 23:11-15; 2cr 29-32|pv 23:16-20; 2cr 33-36|pv 23:21-25; tb 1-5|pv 23:26-30; tb 6-10|pv 23:31-35; tb 11-14|pv 24:1-5; jt 1-4|pv 24:6-10; jt 5-8|pv 24:11-15; jt 9-12|pv 24:16-20; jt 13-16|pv 24:21-25; est 1-4|pv 24:26-30; est 5-8|pv 24:31-34; est 9-12|pv 25:1-5; est 13-16|pv 25:6-10`],
  ['Proféticos', '#ed7d31', `lm 1-5|pv 25:11-15; br 1-6|pv 25:16-20; ez 1-4|pv 25:21-28; ez 5-8|pv 26:1-5; ez 9-12|pv 26:6-10; ez 13-16|pv 26:11-15; ez 17-20|pv 26:16-20; ez 21-24|pv 26:21-28; ez 25-28|pv 27:1-5; ez 29-32|pv 27:6-10; ez 33-36|pv 27:11-15; ez 37-40|pv 27:16-20; ez 41-44|pv 27:21-27; ez 45-48|pv 28:1-5; dn 1-5|pv 28:6-10; dn 6-10|pv 28:11-15; dn 11-14|pv 28:16-20; os 1-5|pv 28:21-28; os 6-10|pv 29:1-5; os 11-14|pv 29:6-10; jl 1-4|pv 29:11-15; am 1-5|pv 29:16-20; am 6-9|pv 29:21-27; ab 1|pv 30:1-5; jn 1-4|pv 30:6-10; mq 1-4|pv 30:11-15; mq 5-7|pv 30:16-20; na 1-3|pv 30:21-25; hab 1-3|pv 30:26-33; sf 1-3|pv 31:1-5; ag 1-2|pv 31:6-10; zc 1-5|pv 31:11-15; zc 6-10|pv 31:16-20; zc 11-14|pv 31:21-25; ml 1-3|pv 31:26-31`],
];

// Lapsos do PDF corrigidos aqui. A transcrição acima continua fiel ao original.
export const CORRECOES = {
  64: ['nm 28-30|sl 100', 'O PDF pula Números 28.'],
  144: ['is 8-10|sl 103', 'O PDF pula Isaías 8.'],
  189: ['jo 7-9|pv 5:6-10', 'O PDF traz "6-1" nos versículos.'],
  257: ['1pd 1-5|pv 16:26-30', 'O PDF pula Provérbios 16,29-30.'],
  292: ['lv 25|pv 19:6-10', 'O PDF repete Levítico 25-26 em dois dias.'],
  293: ['lv 26-27|pv 19:11-15', 'O PDF repete Levítico 25-26 em dois dias.'],
  306: ['1cr 15-16|pv 21:16-20', 'O PDF repete 1 Crônicas 17-18 em dois dias.'],
};

export function lerRef(txt) {
  const [, livro, a, b, va, vb] = txt.trim().match(/^(\w+) (\d+)(?:-(\d+))?(?::(\d+)-(\d+))?$/);
  if (!LIVRO[livro]) throw new Error('Livro desconhecido: ' + txt);
  return { livro, de: +a, ate: +(b ?? a), vde: va ? +va : null, vate: vb ? +vb : null };
}

export function nomeRef(r) {
  const nome = r.livro === 'sl' ? 'Salmo' : LIVRO[r.livro].nome;
  if (LIVRO[r.livro].caps === 1) return nome;
  return `${nome} ${r.de}${r.ate !== r.de ? '-' + r.ate : ''}${r.vde ? `,${r.vde}-${r.vate}` : ''}`;
}

function lerDia(txt) {
  const [principal, paralela] = txt.split('|');
  return { principal: principal.split('+').map(lerRef), paralela: lerRef(paralela) };
}

export const PLANO = [];
export const ORIGINAL = [];
export const GRUPOS = MODULOS.map(([nome, cor, txt]) => {
  const inicio = PLANO.length + 1;
  for (const item of txt.split(';')) {
    const dia = PLANO.length + 1;
    ORIGINAL.push(lerDia(item));
    PLANO.push({ dia, modulo: nome, cor, ...lerDia(CORRECOES[dia]?.[0] ?? item) });
  }
  return { nome, cor, inicio, fim: PLANO.length };
});
