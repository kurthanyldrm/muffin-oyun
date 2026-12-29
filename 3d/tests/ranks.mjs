// node tests/ranks.mjs : what is said about the ranking is true, whoever is on it
import {standing,rows} from '../src/ranks.js';let bad=0;const ok=(n,c,x='')=>{console.log(c?'ok  ':'FAIL',n,x);if(!c)bad++;};const nf=v=>v.toLocaleString('tr-TR');
const mk=(l,me,cut=99)=>{const a=l.map(([name,score])=>({name,score,me:name===me})).sort((p,q)=>q.score-p.score);a.forEach((q,i)=>q.rank=i+1);return{list:a.slice(0,cut),mine:a.find(q=>q.me),total:a.length};};
ok('nobody yet: nothing said',standing({list:[],total:0},nf)===''&&standing(null,nf)==='');
{const t=standing(mk([['Nil',900]],'Nil'),nf);ok('alone',t==='Bu hafta birincisin',t);}
{const t=standing(mk([['Nil',2900],['Ece',1650]],'Nil'),nf);ok('first',t==='Bu hafta birincisin. Ece 1.250 puan geride',t);}
{const t=standing(mk([['Nil',900],['Ece',1650],['Ziya',9000]],'Nil'),nf);ok('third',t==='Bu hafta 3. sıradasın. Önündeki Ece 750 puan ileride',t);}
{const r=mk([['Nil',10],...Array.from({length:60},(_,i)=>['A'+i,100+i])],'Nil',50),t=standing(r,nf);ok('far down: nothing is claimed about who is next',t==='Bu hafta 61. sıradasın.',t);const u=standing(mk([['Nil',10],['a',20],['b',30]],'Nil',2),nf);ok('just below the list it is known',u.includes('Önündeki a 10 puan'),u);const l=rows(r);ok('and still to be seen',l.length===51&&l.at(-1).far&&l.at(-1).me);}
{const r=mk([['Nil',500],['Ece',500]],'Nil');ok('the same score',/aynı puanda/.test(standing(r,nf)),standing(r,nf));ok('on the list only once',rows(r).filter(q=>q.me).length===1);}
process.exit(bad?1:0);
