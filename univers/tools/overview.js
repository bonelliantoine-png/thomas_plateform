const { chromium } = require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:2816,height:2112}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.resolve(__dirname,'overview.html')+(process.argv[3]?'?region='+process.argv[3]:''));await p.waitForFunction(()=>document.title==='ok',null,{timeout:60000});
console.log(JSON.stringify(await p.evaluate(()=>window.__stats)));
await p.screenshot({path:process.argv[2],fullPage:true});await b.close();})();
