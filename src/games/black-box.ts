export type RayResult = { entry: number; result: string };
export type State = { size: number; atoms: number[]; shots: RayResult[]; selected: number[]; submitted: boolean; correct: boolean };

const entryPoint = (entry:number,n:number):[number,number,number,number] => {
  if(entry<n) return [-1,entry,1,0];
  if(entry<2*n) { const c=entry-n; return [c,n,-0, -1]; }
  if(entry<3*n) { const c=3*n-1-entry; return [n,c,-1,0]; }
  const r=4*n-1-entry; return [r,-1,0,1];
};
// Exits are reported as the number of the entry point at that position, so a reading matches the numbered buttons:
// 1-5 along the top (left to right), 6-10 down the right, 11-15 along the bottom (right to left), 16-20 up the left.
const exitLabel=(r:number,c:number,n:number)=>{
  if(r<0)return `EXIT ${c+1}`;
  if(c>=n)return `EXIT ${n+r+1}`;
  if(r>=n)return `EXIT ${3*n-c}`;
  return `EXIT ${4*n-r}`;
};
const trace=(entry:number,atoms:Set<number>,n:number)=>{
  let [r,c,dr,dc]=entryPoint(entry,n); const seen=new Set<string>();
  for(let step=0;step<80;step++){
    const nr=r+dr,nc=c+dc;
    if(nr<0||nr>=n||nc<0||nc>=n)return exitLabel(nr,nc,n);
    if(atoms.has(nr*n+nc))return 'RETURN';
    let left=false,right=false;
    if(dr!==0){left=nc>0&&atoms.has(nr*n+nc-1);right=nc<n-1&&atoms.has(nr*n+nc+1);}
    else {left=nr>0&&atoms.has((nr-1)*n+nc);right=nr<n-1&&atoms.has((nr+1)*n+nc);}
    if(left&&right)return 'RETURN';
    // An atom diagonally ahead of a ray that is still on the edge bounces it straight back out of its entry.
    if((left||right)&&(r<0||r>=n||c<0||c>=n))return 'RETURN';
    if(left||right){
      if(dr!==0){const turn=left?1:-1;dr=0;dc=turn;}
      else {const turn=left?1:-1;dr=turn;dc=0;}
    }else{r=nr;c=nc;}
    const key=`${r},${c},${dr},${dc}`;
    if(seen.has(key))return 'RETURN';
    seen.add(key);
  }
  return 'RETURN';
};
const signature=(atoms:number[],n:number)=>{const set=new Set(atoms);return Array.from({length:4*n},(_,e)=>trace(e,set,n)).join('|');};
let signatureTable:Map<string,number>|null=null;
const signatureCounts=()=>{
  if(signatureTable)return signatureTable;
  const n=5,table=new Map<string,number>();
  for(let a=0;a<n*n;a++)for(let b=a+1;b<n*n;b++)for(let c=b+1;c<n*n;c++){const key=signature([a,b,c],n);table.set(key,(table.get(key)||0)+1);}
  return signatureTable=table;
};
export const blackBox={
  generate(seed:number):State{
    const n=5;let x=(seed>>>0)||1;const rand=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
    const pick=()=>{const atoms:number[]=[];while(atoms.length<3){const p=Math.floor(rand()*n*n);if(!atoms.includes(p))atoms.push(p);}return atoms;};
    // Prefer layouts that firing all twenty beams can tell apart from every other layout, so the puzzle is always solvable by deduction.
    let atoms=pick();
    for(let tries=0;tries<400&&(signatureCounts().get(signature(atoms,n))||0)>1;tries++)atoms=pick();
    return {size:n,atoms,shots:[],selected:[],submitted:false,correct:false};
  },
  fire(state:State,entry:number):State{
    if(state.shots.some(s=>s.entry===entry))return state;
    const result=trace(entry,new Set(state.atoms),state.size);
    return {...state,shots:[...state.shots,{entry,result}]};
  },
  toggle(state:State,cell:number):State{
    if(state.submitted)return state;
    return {...state,selected:state.selected.includes(cell)?state.selected.filter(v=>v!==cell):state.selected.length<3?[...state.selected,cell]:state.selected};
  },
  submit(state:State):State{
    const correct=state.selected.length===3&&state.selected.every(v=>state.atoms.includes(v))&&state.atoms.every(v=>state.selected.includes(v));
    return {...state,submitted:true,correct};
  },
  isWon(state:State){return state.submitted&&state.correct;},
  isLost(state:State){return state.submitted&&!state.correct;}
};
