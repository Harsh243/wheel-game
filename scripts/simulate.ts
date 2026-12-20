import { engine } from '../src/engine/engine';
const N=3000; const spins:Record<number,number>={}; let mom6=0,rankA=0,god=0,apex=0; const ranks:Record<string,number>={};
for(let i=0;i<N;i++){ let s=engine.startRun('X'+i); let atWeak:any=null;
 while(!s.finished){ s=engine.accept(engine.spin(s)); if(s.done.at(-1)==='weakness') atWeak={m:s.momentum, r:engine.rankFor(engine.score(s)), g:s.tags.includes('godTier')}; }
 spins[s.done.length]=(spins[s.done.length]||0)+1; if(atWeak.m>=6)mom6++; if(['A','S','SS','SSS'].includes(atWeak.r))rankA++; if(atWeak.g)god++; if(s.done.includes('apex'))apex++;
 const r=engine.summary(s).rank; ranks[r]=(ranks[r]||0)+1;}
console.log({spins,mom6:mom6/N,rankA:rankA/N,god:god/N,apex:apex/N,ranks});
