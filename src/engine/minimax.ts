export interface SearchMove<S,A>{action:A;state:S;score:number;}
export function minimax<S,A>(state:S,depth:number,maximizingPlayer:number,getMoves:(state:S)=>A[],apply:(state:S,action:A)=>S,currentPlayer:(state:S)=>number,evaluate:(state:S,player:number)=>number,isTerminal:(state:S)=>boolean):SearchMove<S,A>|null{
 const root=maximizingPlayer;
 const search=(node:S,remaining:number,alpha:number,beta:number):number=>{
  if(remaining===0||isTerminal(node))return evaluate(node,root);
  const moves=getMoves(node);if(!moves.length)return evaluate(node,root);
  const maximizing=currentPlayer(node)===root;
  let best=maximizing?-Infinity:Infinity;
  for(const move of moves){const score=search(apply(node,move),remaining-1,alpha,beta);if(maximizing){best=Math.max(best,score);alpha=Math.max(alpha,best);}else{best=Math.min(best,score);beta=Math.min(beta,best);}if(beta<=alpha)break;}
  return best;
 };
 let best:SearchMove<S,A>|null=null;let alpha=-Infinity;let beta=Infinity;
 for(const action of getMoves(state)){const next=apply(state,action);const score=search(next,depth-1,alpha,beta);if(!best||score>best.score){best={action,state:next,score};}alpha=Math.max(alpha,score);}
 return best;
}
