'use strict';
const http=require('node:http');
const {ShieldedPool,createPayroll,makeReceipt,verifyReceipt,PRIVACY}=require('./lib');
const page=`<!doctype html><html><head><meta charset=utf-8><title>Senyap — Private Payroll</title><style>body{font-family:system-ui;max-width:760px;margin:40px auto;padding:0 16px;background:#0b0e14;color:#e6e6e6}button{background:#f0b90b;border:0;padding:12px 20px;border-radius:8px;font-weight:700;cursor:pointer}pre{background:#151a24;padding:16px;border-radius:8px;overflow:auto}.card{background:#151a24;padding:20px;border-radius:12px;margin:16px 0}h1{color:#f0b90b}</style></head><body>
<h1>Senyap</h1><p>Private payroll on BNB Chain via AnomaPay shielded transfers — with selective-disclosure receipts. Salaries hidden on-chain; each employee can still prove income to a bank or tax office.</p>
<div class=card><h2>Live demo</h2><p>Payroll: Sari 800, Budi 1200, Dewi 950 USDT (shielded). Public sees only a commitment root.</p><button onclick="run()">Shield &amp; pay payroll</button><pre id=out>—</pre></div>
<div class=card><h2>What stays private?</h2><pre>${JSON.stringify(PRIVACY,null,2)}</pre></div>
<script>async function run(){const r=await fetch('/api/demo');document.getElementById('out').textContent=JSON.stringify(await r.json(),null,2);}</script></body></html>`;
http.createServer((req,res)=>{
  if(req.url==='/api/demo'){const pool=new ShieldedPool();const b=createPayroll(pool,'PT Maju',[{name:'Sari',amount:800},{name:'Budi',amount:1200},{name:'Dewi',amount:950}]);const r=makeReceipt(b,1);res.writeHead(200,{'content-type':'application/json'});return res.end(JSON.stringify({publicOnChain:b.publicView,budiReceipt:{amount:r.amount,verified:verifyReceipt(r)},othersHidden:true},null,2));}
  res.writeHead(200,{'content-type':'text/html'});res.end(page);
}).listen(process.env.PORT||3000,()=>console.log('Senyap http://localhost:'+(process.env.PORT||3000)));
