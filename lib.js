'use strict';
const crypto = require('node:crypto');
const sha256 = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const salt = () => crypto.randomBytes(16).toString('hex');
const commitment = (amount, recipient, s) => sha256(`${amount}|${recipient}|${s}`);
const nullifier = (c, s) => sha256(`null|${c}|${s}`);
function merkleRoot(leaves){ if(!leaves.length) return sha256('empty'); let cur=leaves.slice(); while(cur.length>1){ const nxt=[]; for(let i=0;i<cur.length;i+=2) nxt.push(sha256(cur[i]+(cur[i+1]||cur[i]))); cur=nxt;} return cur[0]; }
function merkleProof(leaves, idx){ const proof=[]; let cur=leaves.slice(), i=idx; while(cur.length>1){ const sib=i%2?i-1:i+1; proof.push({hash:cur[sib]||cur[i], left:i%2===1}); const nxt=[]; for(let j=0;j<cur.length;j+=2) nxt.push(sha256(cur[j]+(cur[j+1]||cur[j]))); cur=nxt; i=Math.floor(i/2);} return proof; }
function verifyProof(leaf, proof, root){ let h=leaf; for(const p of proof) h=p.left?sha256(p.hash+h):sha256(h+p.hash); return h===root; }
class ShieldedPool{
  constructor(){ this.notes=new Map(); this.spent=new Set(); this.shieldedTotal=0; }
  mint(amount, owner){ const s=salt(), c=commitment(amount,owner,s); this.notes.set(c,{amount,owner,salt:s,spent:false}); this.shieldedTotal+=amount; return {commitment:c,salt:s,amount,owner}; }
  transfer(note, to, amount){ const n=this.notes.get(note.commitment); if(!n) throw new Error('note not found'); const nf=nullifier(note.commitment,n.salt); if(this.spent.has(nf)) throw new Error('double spend: nullifier already used'); if(amount>n.amount) throw new Error('insufficient shielded balance'); this.spent.add(nf); n.spent=true; const out=this.mint(amount,to); let change=null; if(n.amount>amount) change=this.mint(n.amount-amount,n.owner); return {out,change,nullifier:nf}; }
  burn(note){ const n=this.notes.get(note.commitment); if(!n) throw new Error('note not found'); const nf=nullifier(note.commitment,n.salt); if(this.spent.has(nf)) throw new Error('double spend: nullifier already used'); this.spent.add(nf); n.spent=true; this.shieldedTotal-=n.amount; return {amount:n.amount,to:n.owner}; }
}
function createPayroll(pool, employer, employees){
  const total=employees.reduce((a,e)=>a+e.amount,0);
  const funding=pool.mint(total, employer); // AnomaPay mint: EVM -> shielded
  let current=funding; const payments=[];
  employees.forEach((e,i)=>{
    const remaining=employees.slice(i+1).reduce((a,x)=>a+x.amount,0);
    const r=pool.transfer(current, e.name, e.amount); // shielded -> shielded
    payments.push({name:e.name, amount:e.amount, note:r.out, nullifier:r.nullifier});
    current=r.change||null;
  });
  const leaves=payments.map(p=>p.note.commitment);
  const root=merkleRoot(leaves);
  return {total, root, leaves, payments, publicView:{root, employeeCount:employees.length, amountsHidden:true, partiesHidden:true}};
}
function makeReceipt(batch, index){ const p=batch.payments[index]; return {name:p.name, amount:p.amount, salt:p.note.salt, commitment:p.note.commitment, proof:merkleProof(batch.leaves,index), root:batch.root}; }
function verifyReceipt(r){ return commitment(r.amount,r.name,r.salt)===r.commitment && verifyProof(r.commitment,r.proof,r.root); }
const PRIVACY={hidden:['salary amounts','who got paid','total payroll','other employees'],visible:['batch commitment root','employee count','shield/unshield addresses'],selective:'Employee reveals only own amount+salt; bank verifies against root. Others stay hidden.'};
module.exports={sha256,commitment,nullifier,merkleRoot,merkleProof,verifyProof,ShieldedPool,createPayroll,makeReceipt,verifyReceipt,PRIVACY};
