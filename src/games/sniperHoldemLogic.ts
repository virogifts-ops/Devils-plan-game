export type HandRank = { rank:number; label:string; top:number; kickers:number[]; name:string };

export function createDeck(){return Array.from({length:40},(_,i)=>i%10+1);}

const LABELS:Record<number,string>={7:'FOUR OF A KIND',6:'FULL HOUSE',5:'STRAIGHT',4:'THREE OF A KIND',3:'TWO PAIR',2:'ONE PAIR',1:'HIGH CARD'};

function evaluateFive(cards:number[]):HandRank {
  const counts=new Map<number,number>();
  cards.forEach(n=>counts.set(n,(counts.get(n)||0)+1));
  const groups=[...counts].map(([n,c])=>({n,c})).sort((a,b)=>b.c-a.c||b.n-a.n);
  const unique=[...new Set(cards)].sort((a,b)=>a-b);
  let straight=0;
  for(let start=1;start<=6;start++) {
    if([0,1,2,3,4].every(i=>unique.includes(start+i))) straight=start+4;
  }
  const four=groups.find(g=>g.c===4);
  const triples=groups.filter(g=>g.c===3).sort((a,b)=>b.n-a.n);
  const pairs=groups.filter(g=>g.c===2).sort((a,b)=>b.n-a.n);
  let rank=1,top=groups[0].n,kickers=groups.slice(1).map(g=>g.n);
  if(four){rank=7;top=four.n;kickers=groups.filter(g=>g.n!==four.n).map(g=>g.n);}
  else if(triples.length&& (pairs.length||triples.length>1)){
    rank=6;top=triples[0].n;kickers=[Math.max(pairs[0]?.n||0,triples[1]?.n||0)];
  }
  else if(straight){rank=5;top=straight;kickers=[];}
  else if(triples.length){rank=4;top=triples[0].n;kickers=groups.filter(g=>g.n!==top).map(g=>g.n);}
  else if(pairs.length>=2){rank=3;top=pairs[0].n;kickers=[pairs[1].n,...groups.filter(g=>g.c===1).map(g=>g.n)];}
  else if(pairs.length===1){rank=2;top=pairs[0].n;kickers=groups.filter(g=>g.c===1).map(g=>g.n);}
  return {rank,label:LABELS[rank],top,kickers,name:rank===7?top+' FOUR':rank===6?top+' FULL HOUSE':rank===5?top+' STRAIGHT':rank===4?top+' TRIPS':rank===3?top+' TWO PAIR':rank===2?top+' PAIR':top+' HIGH'};
}

export function evaluate(cards:number[]):HandRank {
  if(cards.length<5||cards.length>6) throw new Error('A Sniper Hold’em hand must contain five or six cards.');
  if(cards.some(n=>!Number.isInteger(n)||n<1||n>10)) throw new Error('Card values must be whole numbers from 1 to 10.');
  let best:HandRank|undefined;
  for(let skip=-1;skip<cards.length;skip++){
    if(cards.length===6&&skip===-1) continue;
    const five=cards.length===5?cards:cards.filter((_,i)=>i!==skip);
    const candidate=evaluateFive(five);
    if(!best||compare(candidate,best)>0) best=candidate;
  }
  return best!;
}

export function compare(a:HandRank,b:HandRank):number {
  if(a.rank!==b.rank)return a.rank-b.rank;
  if(a.top!==b.top)return a.top-b.top;
  for(let i=0;i<Math.max(a.kickers.length,b.kickers.length);i++){
    const d=(a.kickers[i]||0)-(b.kickers[i]||0);
    if(d)return d;
  }
  return 0;
}

export function keyOf(hand:HandRank){return hand.rank+':'+hand.top;}
