'use strict';
const {ShieldedPool,createPayroll,makeReceipt,verifyReceipt,PRIVACY}=require('./lib');
const pool=new ShieldedPool();
const batch=createPayroll(pool,'PT Maju Bersama',[{name:'Sari',amount:800},{name:'Budi',amount:1200},{name:'Dewi',amount:950}]);
const receipt=makeReceipt(batch,1);
console.log(JSON.stringify({product:'Senyap',track:'AnomaPay — Onchain Privacy Made Easy',publicOnChain:batch.publicView,employeeReceipt:{name:receipt.name,amountUSDT:receipt.amount,verified:verifyReceipt(receipt)},privacy:PRIVACY},null,2));
