(function(){
  const S=3, W=820, H=500;
  const cv=document.getElementById('c'); cv.width=W*S; cv.height=H*S;
  const g=document.createElement('canvas'); g.width=W; g.height=H; const c=g.getContext('2d');
  c.fillStyle='#4d8743'; c.fillRect(0,0,W,H);
  const night = location.hash==='#night';
  let x=6;
  const blds=[
    {w:128,roof:'tile',wall:'plaster',sign:'DISQUAIRE',signStyle:'wood',awning:'#c0405a',shop:true,door:'glass',extras:['posters','plants'],seed:3,chimney:1},
    {w:160,roof:'flat',wall:'brick',sign:'CLUB',signStyle:'neon',signColor:'#52f2ff',door:'double',extras:['graffiti','ac','lights','vents'],seed:5,windows:2,antenna:1},
    {w:112,roof:'slate',wall:'wood',sign:'STUDIO',signStyle:'board',signColor:'#7a5ad8',extras:['pipes','plants'],seed:7,flowerbox:1},
    {w:128,roof:'metal',wall:'concrete',sign:'ÉCOLE DE DJ',signStyle:'neon',signColor:'#ff4fa0',door:'shutter',extras:['banner','skylight'],seed:9,dish:1,wallColor:'#6f8aa0'},
  ];
  const items=[];
  for(const o of blds){const b=ART.building(o); items.push({cv:b.cv,glow:b.glow,x,y:10}); x+=b.w+8;}
  const looks=[]; for(let i=0;i<14;i++) looks.push(ART.randomLook(i+1));
  looks[0]={skin:'#e6b48f',hair:'short',hairC:'#2a1d1f',top:'#ff9a4a',topStyle:'hoodie',bot:'#2c2c3a',bottom:'pants',shoe:'#f3ead6',hat:'headphones',hatC:'#2c2c3a',acc:'#52f2ff',mouth:'smile'};
  let cx=10;
  for(let i=0;i<looks.length;i++){const ch=ART.character(looks[i]); const dirs=['down','left','up','right']; items.push({cv:ch[dirs[i%4]].walk[i%4],x:cx,y:220}); cx+=34;}
  cx=10; const ch=ART.character(looks[0]);
  for(const d of ['down','up','left','right'])for(let f=0;f<4;f++){items.push({cv:ch[d].walk[f],x:cx,y:280});cx+=30;}
  cx=10; for(let f=0;f<4;f++){items.push({cv:ch.down.dance[f],x:cx,y:330});cx+=30;} for(const p of ['dj','sit','wave'])for(const fr of ch.down[p]){items.push({cv:fr,x:cx,y:330});cx+=30;}
  for(const fr of ch.up.dj){items.push({cv:fr,x:cx,y:330});cx+=30;}
  cx=10; for(let i=0;i<10;i++){const l=ART.character(ART.randomLook(100+i)); items.push({cv:l.down.idle[0],x:cx,y:390}); items.push({cv:l.left.walk[1],x:cx+24,y:390}); cx+=56;}
  const cat=ART.cat('#2c2c3a','sleep'),cat2=ART.cat('#e8a050','walk'),pg=ART.pigeon(),dk=ART.duck();
  items.push({cv:cat[0],x:600,y:450},{cv:cat2[0],x:630,y:450},{cv:pg.stand,x:660,y:450},{cv:pg.peck,x:680,y:450},{cv:pg.fly[0],x:700,y:450},{cv:dk[0],x:720,y:450});
  for(const it of items) c.drawImage(it.cv,it.x,it.y);
  if(night){c.globalCompositeOperation='multiply';c.fillStyle='#3a3a7a';c.fillRect(0,0,W,H);c.globalCompositeOperation='lighter';for(const it of items) if(it.glow) c.drawImage(it.glow,it.x,it.y);c.globalCompositeOperation='source-over';}
  const ctx=cv.getContext('2d'); ctx.imageSmoothingEnabled=false; ctx.drawImage(g,0,0,W*S,H*S);
})();
