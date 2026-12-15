// Capture en jeu, profil téléphone ou bureau : node tools/play.js out.png "query" [phone|desktop] [js à évaluer après chargement]
const { chromium, devices } = require('playwright');const path=require('path');
(async()=>{const [,,out,q='',prof='phone',js='']=process.argv;const b=await chromium.launch();
const ctx=await b.newContext(prof==='phone'?{viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true}:{viewport:{width:1440,height:900},deviceScaleFactor:1});
const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.resolve(__dirname,'..','index.html')+'?fresh=1&'+q);await p.waitForFunction(()=>window.__ready,null,{timeout:60000});await p.waitForTimeout(1500);
if(js){await p.evaluate(js);await p.waitForTimeout(900);}
await p.screenshot({path:out});console.log('fps',await p.evaluate(()=>Math.round(GAME.fps)));await b.close();})();
