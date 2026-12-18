/* Tile data shared by server and browser: counts, features and the 12-slot edge model. */
(function(root){
const ALL=[0,1,2,3,4,5,6,7,8,9,10,11];
const Cc=(p,mk,sh)=>({t:'city',p,mk,sh:sh||0}),Rr=(p,mk)=>({t:'road',p,mk}),Fl=(p,mk,adj)=>({t:'field',p,mk,adj:adj||[]}),Mo=mk=>({t:'monk',p:[],mk});
const TD={
 A:{n:2,f:[Mo([.5,.48]),Rr([7],[.5,.88]),Fl([0,1,2,3,4,5,6,8,9,10,11],[.18,.18])]},
 B:{n:4,f:[Mo([.5,.5]),Fl(ALL,[.18,.18])]},
 C:{n:1,f:[Cc(ALL,[.5,.7],1)]},
 D:{n:4,f:[Cc([0,1,2],[.5,.14]),Rr([4,10],[.5,.5]),Fl([3,11],[.12,.3],[0]),Fl([5,6,7,8,9],[.5,.8])]},
 E:{n:5,f:[Cc([0,1,2],[.5,.14]),Fl([3,4,5,6,7,8,9,10,11],[.5,.74],[0])]},
 F:{n:2,f:[Cc([3,4,5,9,10,11],[.68,.5],1),Fl([0,1,2],[.5,.09],[0]),Fl([6,7,8],[.5,.91],[0])]},
 G:{n:1,f:[Cc([0,1,2,6,7,8],[.5,.5]),Fl([3,4,5],[.89,.5],[0]),Fl([9,10,11],[.11,.5],[0])]},
 H:{n:3,f:[Cc([0,1,2],[.5,.14]),Cc([6,7,8],[.5,.86]),Fl([3,4,5,9,10,11],[.5,.5],[0,1])]},
 I:{n:2,f:[Cc([0,1,2],[.36,.14]),Cc([3,4,5],[.86,.64]),Fl([6,7,8,9,10,11],[.3,.74],[0,1])]},
 J:{n:3,f:[Cc([0,1,2],[.5,.14]),Rr([4,7],[.62,.62]),Fl([5,6],[.82,.82]),Fl([3,8,9,10,11],[.2,.56],[0])]},
 K:{n:3,f:[Cc([0,1,2],[.5,.14]),Rr([10,7],[.38,.62]),Fl([8,9],[.18,.82]),Fl([3,4,5,6,11],[.8,.56],[0])]},
 L:{n:3,f:[Cc([0,1,2],[.5,.14]),Rr([4],[.82,.5]),Rr([7],[.5,.82]),Rr([10],[.18,.5]),Fl([3,11],[.12,.3],[0]),Fl([5,6],[.8,.8]),Fl([8,9],[.2,.8])]},
 M:{n:2,f:[Cc([0,1,2,9,10,11],[.42,.42],1),Fl([3,4,5,6,7,8],[.74,.74],[0])]},
 N:{n:3,f:[Cc([0,1,2,9,10,11],[.38,.38]),Fl([3,4,5,6,7,8],[.74,.74],[0])]},
 O:{n:2,f:[Cc([0,1,2,9,10,11],[.4,.4],1),Rr([4,7],[.64,.64]),Fl([5,6],[.84,.84]),Fl([3,8],[.7,.5],[0])]},
 P:{n:3,f:[Cc([0,1,2,9,10,11],[.36,.36]),Rr([4,7],[.64,.64]),Fl([5,6],[.84,.84]),Fl([3,8],[.7,.5],[0])]},
 Q:{n:1,f:[Cc([0,1,2,3,4,5,9,10,11],[.5,.5],1),Fl([6,7,8],[.5,.9],[0])]},
 R:{n:3,f:[Cc([0,1,2,3,4,5,9,10,11],[.5,.4]),Fl([6,7,8],[.5,.9],[0])]},
 S:{n:2,f:[Cc([0,1,2,3,4,5,9,10,11],[.5,.5],1),Rr([7],[.5,.88]),Fl([6],[.82,.9],[0]),Fl([8],[.18,.9],[0])]},
 T:{n:1,f:[Cc([0,1,2,3,4,5,9,10,11],[.5,.4]),Rr([7],[.5,.88]),Fl([6],[.82,.9],[0]),Fl([8],[.18,.9],[0])]},
 U:{n:8,f:[Rr([1,7],[.5,.5]),Fl([0,8,9,10,11],[.17,.5]),Fl([2,3,4,5,6],[.83,.5])]},
 V:{n:9,f:[Rr([7,10],[.36,.64]),Fl([8,9],[.16,.84]),Fl([0,1,2,3,4,5,6,11],[.64,.36])]},
 W:{n:4,f:[Rr([4],[.82,.5]),Rr([7],[.5,.82]),Rr([10],[.18,.5]),Fl([0,1,2,3,11],[.5,.2]),Fl([5,6],[.8,.8]),Fl([8,9],[.2,.8])]},
 X:{n:1,f:[Rr([1],[.5,.18]),Rr([4],[.82,.5]),Rr([7],[.5,.82]),Rr([10],[.18,.5]),Fl([2,3],[.82,.18]),Fl([5,6],[.82,.82]),Fl([8,9],[.18,.82]),Fl([11,0],[.18,.18])]}
};
Object.keys(TD).forEach(id=>{const d=TD[id];d.pf=new Array(12).fill(-1);d.f.forEach((f,i)=>f.p.forEach(p=>{d.pf[p]=i}))});
const DIR=[[0,-1],[1,0],[0,1],[-1,0]];
const key=(x,y)=>x+','+y;
function terr(id,rot,e){const d=TD[id];return d.f[d.pf[(((3*e+1)-3*rot)%12+12)%12]].t}
/* board: Map key -> {id,rot,x,y} */
function validAt(board,id,rot,x,y){
  if(board.has(key(x,y)))return false;
  let any=false;
  for(let e=0;e<4;e++){
    const nb=board.get(key(x+DIR[e][0],y+DIR[e][1]));if(!nb)continue;any=true;
    if(terr(id,rot,e)!==terr(nb.id,nb.rot,(e+2)%4))return false;
  }
  return any;
}
function candidates(board){
  const s=new Map();
  board.forEach(t=>{for(let e=0;e<4;e++){const x=t.x+DIR[e][0],y=t.y+DIR[e][1],k=key(x,y);if(!board.has(k))s.set(k,[x,y])}});
  return [...s.values()];
}
function legalCells(board,id,rot){return candidates(board).filter(([x,y])=>validAt(board,id,rot,x,y))}
function anyRot(board,id){for(let r=0;r<4;r++)if(legalCells(board,id,r).length)return r;return -1}
const api={TD,DIR,key,terr,validAt,candidates,legalCells,anyRot};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TILES=api;
})(typeof self!=='undefined'?self:this);
