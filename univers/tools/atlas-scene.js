(function(){
  const {M,T}=TER;
  const W=26,H=16;
  const R={W,H,seed:7,mat:new Uint8Array(W*H),height:new Uint8Array(W*H),decals:[]};
  const set=(x,y,m)=>{if(x>=0&&y>=0&&x<W&&y<H)R.mat[y*W+x]=m;};
  const rect=(x,y,w,h,m)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)set(i,j,m);};
  rect(0,0,W,H,M.GRASS);
  rect(0,0,5,H,M.FOREST);
  rect(5,6,21,2,M.DIRT); rect(12,0,2,6,M.DIRT);
  rect(15,9,8,5,M.PLAZA); rect(6,10,6,4,M.COBBLE); rect(22,2,4,4,M.WATER);rect(21,3,1,2,M.WATER);
  rect(7,1,4,3,M.MEADOW); rect(16,1,4,3,M.WOOD); rect(23,10,3,4,M.DANCE);
  for(let y=0;y<4;y++)for(let x=0;x<11;x++){R.height[y*W+x]=1;}
  set(12,4,M.STAIRS);
  for(let y=0;y<4;y++)for(let x=0;x<11;x++)if(R.mat[y*W+x]===M.DIRT)R.mat[y*W+x]=M.GRASS;
  rect(9,4,1,1,M.STAIRS);R.height[4*W+9]=0;
  TER.computeCliffs(R); TER.computeWater(R);
  const cv=document.getElementById('c'); const S=3;
  cv.width=W*T*S; cv.height=H*T*S+0; const ctx=cv.getContext('2d'); ctx.imageSmoothingEnabled=false;
  const trees=[[3,4,44,'leaf',1],[1,9,52,'leafB',2],[4,14,40,'leaf',3],[13,12,34,'leafP',4],[19,5,46,'leaf',5]];
  for(const t of trees){const tr=ART.tree({r:t[2],kind:t[3],seed:t[4]});R.decals.push({cv:ART.shadow(t[2]*0.95,t[2]*0.38),x:t[0]*T-t[2]*0.95+6,y:t[1]*T-t[2]*0.38,alpha:0.34});}
  const g=document.createElement('canvas');g.width=W*T;g.height=H*T;const gc=g.getContext('2d');
  const t0=performance.now();
  for(let cy=0;cy<Math.ceil(H*T/256);cy++)for(let cx=0;cx<Math.ceil(W*T/256);cx++)gc.drawImage(TER.renderChunk(R,cx,cy),cx*256,cy*256);
  console.log('chunks ms',Math.round(performance.now()-t0));
  const items=[];
  for(const t of trees){const tr=ART.tree({r:t[2],kind:t[3],seed:t[4]});items.push({y:t[1]*T,draw:()=>{gc.drawImage(tr.trunk,t[0]*T-tr.ax,t[1]*T-tr.ay);gc.drawImage(tr.crown,t[0]*T-tr.ax,t[1]*T-tr.ay);}});}
  const bushes=[[8,9,'leaf',null],[12,9,'leaf',{p:.3,cols:[PX.hex('#ff8fb0'),PX.hex('#fff0f0')]}],[6,5,'leafB',null],[20,15,'leaf',{p:.25,cols:[PX.hex('#ffd75e')]}]];
  for(const b of bushes){const s=ART.bush({seed:b[0]*7+b[1],kind:b[2],flowers:b[3]});items.push({y:b[1]*T,draw:()=>gc.drawImage(s.cv,b[0]*T-s.ax,b[1]*T-s.ay)});}
  for(let i=0;i<30;i++){const x=(PX.hash2(i,1,3)*W*T)|0,y=(PX.hash2(i,2,3)*H*T)|0;const m=TER.matAt(R,x,y);if(m!==M.GRASS)continue;const tf=ART.tuft(i,i%3===0);items.push({y,draw:()=>gc.drawImage(tf.frames[0],x,y-tf.h)});}
  for(let i=0;i<4;i++){const rk=ART.rock(i,6+i*2);items.push({y:(13)*T,draw:()=>gc.drawImage(rk.cv,(5+i*2)*T,13*T-rk.h)});}
  if(window.ATLAS_EXTRA)window.ATLAS_EXTRA(gc,items,R);
  items.sort((a,b)=>a.y-b.y).forEach(i=>i.draw());
  ctx.drawImage(g,0,0,W*T*S,H*T*S);
})();
