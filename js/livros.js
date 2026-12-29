// Os 73 livros da Bíblia católica: [id, nome, capítulos, testamento]
export const LIVROS = [
  ['gn','Gênesis',50,'AT'],['ex','Êxodo',40,'AT'],['lv','Levítico',27,'AT'],['nm','Números',36,'AT'],['dt','Deuteronômio',34,'AT'],
  ['js','Josué',24,'AT'],['jz','Juízes',21,'AT'],['rt','Rute',4,'AT'],['1sm','1 Samuel',31,'AT'],['2sm','2 Samuel',24,'AT'],
  ['1rs','1 Reis',22,'AT'],['2rs','2 Reis',25,'AT'],['1cr','1 Crônicas',29,'AT'],['2cr','2 Crônicas',36,'AT'],
  ['esd','Esdras',10,'AT'],['ne','Neemias',13,'AT'],['tb','Tobias',14,'AT'],['jt','Judite',16,'AT'],['est','Ester',16,'AT'],
  ['1mc','1 Macabeus',16,'AT'],['2mc','2 Macabeus',15,'AT'],['job','Jó',42,'AT'],['sl','Salmos',150,'AT'],['pv','Provérbios',31,'AT'],
  ['ecl','Eclesiastes',12,'AT'],['ct','Cântico dos Cânticos',8,'AT'],['sb','Sabedoria',19,'AT'],['eclo','Eclesiástico',51,'AT'],
  ['is','Isaías',66,'AT'],['jr','Jeremias',52,'AT'],['lm','Lamentações',5,'AT'],['br','Baruc',6,'AT'],['ez','Ezequiel',48,'AT'],
  ['dn','Daniel',14,'AT'],['os','Oseias',14,'AT'],['jl','Joel',4,'AT'],['am','Amós',9,'AT'],['ab','Abdias',1,'AT'],['jn','Jonas',4,'AT'],
  ['mq','Miqueias',7,'AT'],['na','Naum',3,'AT'],['hab','Habacuc',3,'AT'],['sf','Sofonias',3,'AT'],['ag','Ageu',2,'AT'],
  ['zc','Zacarias',14,'AT'],['ml','Malaquias',3,'AT'],
  ['mt','São Mateus',28,'NT'],['mc','São Marcos',16,'NT'],['lc','São Lucas',24,'NT'],['jo','São João',21,'NT'],['at','Atos dos Apóstolos',28,'NT'],
  ['rm','Romanos',16,'NT'],['1cor','1 Coríntios',16,'NT'],['2cor','2 Coríntios',13,'NT'],['gl','Gálatas',6,'NT'],['ef','Efésios',6,'NT'],
  ['fl','Filipenses',4,'NT'],['cl','Colossenses',4,'NT'],['1ts','1 Tessalonicenses',5,'NT'],['2ts','2 Tessalonicenses',3,'NT'],
  ['1tm','1 Timóteo',6,'NT'],['2tm','2 Timóteo',4,'NT'],['tt','Tito',3,'NT'],['fm','Filêmon',1,'NT'],['hb','Hebreus',13,'NT'],
  ['tg','São Tiago',5,'NT'],['1pd','1 São Pedro',5,'NT'],['2pd','2 São Pedro',3,'NT'],['1jo','1 São João',5,'NT'],['2jo','2 São João',1,'NT'],
  ['3jo','3 São João',1,'NT'],['jd','São Judas',1,'NT'],['ap','Apocalipse',22,'NT'],
].map(([id, nome, caps, testamento]) => ({ id, nome, caps, testamento }));

export const LIVRO = Object.fromEntries(LIVROS.map(l => [l.id, l]));
