export const MAX_SHOTS = 10;

export type RayResult = { entry: number; result: string };
export type State = { size: number; atoms: number[]; shots: RayResult[]; selected: number[]; submitted: boolean; correct: boolean };

const entryPoint=(entry:number,n:number):[number,number,number,number]=>{
  if(entry<n)return [-1,entry,1,0];
  if(entry<2*n)return [entry-n,n,0,-1];
  if(entry<3*n)return [n,3*n-1-entry,-1,0];
  return [4*n-1-entry,-1,0,1];
};
const exitLabel=(r:number,c:number,n:number)=>{
  if(r<0)return `EXIT ${c+1}`;
  if(c>=n)return `EXIT ${n+r+1}`;
  if(r>=n)return `EXIT ${3*n-c}`;
  return `EXIT ${4*n-r}`;
};
const trace=(entry:number,atoms:Set<number>,n:number):string=>{
  let [r,c,dr,dc]=entryPoint(entry,n);const seen=new Set<string>();
  for(let step=0;step<120;step++){
    let nr=r+dr,nc=c+dc;
    if(nr>=0&&nr<n&&nc>=0&&nc<n&&atoms.has(nr*n+nc))return 'HIT';
    const leftR=nr-dc,leftC=nc+dr,rightR=nr+dc,rightC=nc-dr;
    const left=leftR>=0&&leftR<n&&leftC>=0&&leftC<n&&atoms.has(leftR*n+leftC);
    const right=rightR>=0&&rightR<n&&rightC>=0&&rightC<n&&atoms.has(rightR*n+rightC);
    if(left&&right)return 'RETURN';
    if((left||right)&&(r<0||r>=n||c<0||c>=n))return 'RETURN';
    if(left){const oldDr=dr;dr=dc;dc=-oldDr;}
    else if(right){const oldDr=dr;dr=-dc;dc=oldDr;}
    nr=r+dr;nc=c+dc;
    if(nr<0||nr>=n||nc<0||nc>=n)return exitLabel(nr,nc,n);
    if(atoms.has(nr*n+nc))return 'HIT';
    r=nr;c=nc;const key=`${r},${c},${dr},${dc}`;
    if(seen.has(key))return 'RETURN';seen.add(key);
  }
  return 'RETURN';
};

export type TraceVisual = { result: string; kind: 'hit'|'clear'|'deflected'; points: Array<[number,number]> };
export const traceVisual=(entry:number,atoms:Set<number>,n:number):TraceVisual=>{
  let [r,c,dr,dc]=entryPoint(entry,n);
  const clamp=(v:number)=>Math.max(0,Math.min(n,v));
  const points:Array<[number,number]>=[[clamp(c+0.5),clamp(r+0.5)]];
  const seen=new Set<string>();
  let deflected=false;
  const hitPath=(hr:number,hc:number):TraceVisual=>{
    const hitPoint:[number,number]=[hc+0.5,hr+0.5];
    const last=points[points.length-1];
    if(last[0]!==hitPoint[0]||last[1]!==hitPoint[1])points.push(hitPoint);
    let er=hr,ec=hc;
    while(er+dr>=0&&er+dr<n&&ec+dc>=0&&ec+dc<n){er+=dr;ec+=dc;}
    points.push([ec+0.5+dc*0.5,er+0.5+dr*0.5]);
    return {result:'HIT',kind:'hit',points};
  };
  for(let step=0;step<120;step++){
    let nr=r+dr,nc=c+dc;
    if(nr>=0&&nr<n&&nc>=0&&nc<n&&atoms.has(nr*n+nc))return hitPath(nr,nc);
    const leftR=nr-dc,leftC=nc+dr,rightR=nr+dc,rightC=nc-dr;
    const left=leftR>=0&&leftR<n&&leftC>=0&&leftC<n&&atoms.has(leftR*n+leftC);
    const right=rightR>=0&&rightR<n&&rightC>=0&&rightC<n&&atoms.has(rightR*n+rightC);
    if(left&&right)return {result:'RETURN',kind:'deflected',points};
    if((left||right)&&(r<0||r>=n||c<0||c>=n))return {result:'RETURN',kind:'deflected',points};
    if(left){const oldDr=dr;dr=dc;dc=-oldDr;deflected=true;}
    else if(right){const oldDr=dr;dr=-dc;dc=oldDr;deflected=true;}
    nr=r+dr;nc=c+dc;
    if(nr<0||nr>=n||nc<0||nc>=n)return {result:exitLabel(nr,nc,n),kind:deflected?'deflected':'clear',points:[...points,[nc+0.5,nr+0.5]]};
    points.push([nc+0.5,nr+0.5]);
    if(atoms.has(nr*n+nc))return hitPath(nr,nc);
    r=nr;c=nc;const key=`${r},${c},${dr},${dc}`;
    if(seen.has(key))return {result:'RETURN',kind:'deflected',points};seen.add(key);
  }
  return {result:'RETURN',kind:'deflected',points};
};

const allLayouts=()=>{
  const out:number[][]=[];
  for(let a=0;a<25;a++)for(let b=a+1;b<25;b++)for(let c=b+1;c<25;c++)out.push([a,b,c]);
  return out;
};
let layoutsCache:number[][]|null=null;
const layouts=()=>layoutsCache||(layoutsCache=allLayouts());
const signature=(atoms:number[],n:number)=>{const set=new Set(atoms);return Array.from({length:4*n},(_,e)=>trace(e,set,n)).join('|');};
let signatureTable:Map<string,number>|null=null;
const signatureCounts=()=>{
  if(signatureTable)return signatureTable;
  const table=new Map<string,number>();
  for(const atoms of layouts()){const key=signature(atoms,5);table.set(key,(table.get(key)||0)+1);}
  return signatureTable=table;
};
export const blackBox={
  generate(seed:number):State{
    let x=(seed>>>0)||1;const rand=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
    const unique=layouts().filter(atoms=>(signatureCounts().get(signature(atoms,5))||0)===1);
    const atoms=unique[Math.floor(rand()*unique.length)]||[0,12,24];
    return {size:5,atoms:[...atoms],shots:[],selected:[],submitted:false,correct:false};
  },
  fire(state:State,entry:number):State{
    if(!Number.isInteger(entry)||entry<0||entry>=4*state.size||state.shots.length>=MAX_SHOTS||state.shots.some(s=>s.entry===entry)||state.submitted)return state;
    return {...state,shots:[...state.shots,{entry,result:trace(entry,new Set(state.atoms),state.size)}]};
  },
  hint(state:State,tier:1|2|3):string{
    const candidates=layouts().filter(atoms=>{const set=new Set(atoms);return state.shots.every(shot=>trace(shot.entry,set,state.size)===shot.result);});
    if(!candidates.length)return 'Your beam results conflict with every possible layout. Recheck the entry and result recorded for your most recent shot.';
    const frequency=Array.from({length:state.size*state.size},(_,cell)=>({cell,count:candidates.filter(layout=>layout.includes(cell)).length})).sort((a,b)=>b.count-a.count);
    const certain=frequency.filter(v=>v.count===candidates.length);
    const revealCount=tier===1?1:2;const reveal=certain.length?certain.slice(0,Math.min(revealCount,certain.length)):frequency.slice(0,revealCount);
    return certain.length?reveal.map(v=>'Every remaining layout places an atom at square '+(v.cell+1)+'.').join(' ')+ ' '+candidates.length+' layouts still fit your beam results; at least one atom location remains unresolved.':'Square '+(frequency[0].cell+1)+' appears in '+frequency[0].count+' of '+candidates.length+' layouts that fit your beam results. Compare it with the next-most-likely squares before selecting.';
  },
  candidateCount(state:State):number{
    return layouts().filter(atoms=>{const set=new Set(atoms);return state.shots.every(shot=>trace(shot.entry,set,state.size)===shot.result);}).length;
  },
  toggle(state:State,cell:number):State{
    if(state.submitted||!Number.isInteger(cell)||cell<0||cell>=state.size*state.size)return state;
    return {...state,selected:state.selected.includes(cell)?state.selected.filter(v=>v!==cell):state.selected.length<3?[...state.selected,cell]:state.selected};
  },
  submit(state:State):State{
    if(state.submitted||state.selected.length!==3||state.shots.length<1)return state;
    const correct=state.selected.every(v=>state.atoms.includes(v))&&state.atoms.every(v=>state.selected.includes(v));
    return {...state,submitted:true,correct};
  },
  isWon(state:State){return state.submitted&&state.correct;},
  isLost(state:State){return state.submitted&&!state.correct;}
};
