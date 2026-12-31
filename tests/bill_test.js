// Billing & subscriptions: provider + customer servers, a stand-in for Stripe, signed webhooks.
// Covers checkout, return-page safety, renewal, failure and retry, 3-D Secure, Direct Debit clearing,
// upgrade/downgrade with proration, cancel/resume, refunds (owner only), chargebacks, fraud warnings,
// duplicate events, duplicate charges, forged and stale signatures, VAT setting, currency, revenue report.
const {execSync,spawn}=require('child_process');const crypto=require('crypto');const path=require('path');
const D=__dirname,P='http://localhost:8796',C='http://localhost:8797',M='http://localhost:9911',WH='whsec_testsecret123';const R={};const errs=[];
const ck=(name,cond,info)=>{R[name]=cond?'ok':'FAIL '+(info===undefined?'':JSON.stringify(info).slice(0,160))};
const jar={};async function api(base,who,p,o){o=o||{};const h={'content-type':'application/json'};if(jar[who])h.cookie=jar[who];const r=await fetch(base+p,{method:o.method||'GET',headers:h,body:o.body?JSON.stringify(o.body):undefined});
 const sc=r.headers.get('set-cookie');if(sc)jar[who]=sc.split(';')[0];let j={};try{j=await r.json()}catch(e){}return {s:r.status,j}}
async function login(base,who,l){await api(base,who,'/api/login',{method:'POST',body:{login:l,password:'Secret123'}})}
const sign=(raw,t)=>{t=t||Math.floor(Date.now()/1000);return 't='+t+',v1='+crypto.createHmac('sha256',WH).update(t+'.'+raw).digest('hex')};
async function hook(ev,sig){const raw=JSON.stringify(ev);const r=await fetch(P+'/api/stripe/webhook',{method:'POST',headers:{'content-type':'application/json','stripe-signature':sig||sign(raw)},body:raw});let j={};try{j=await r.json()}catch(e){}return {s:r.status,j}}
const cview=async()=>{await api(C,'c','/api/billing/refresh',{method:'POST',body:{}});return (await api(C,'c','/api/billing')).j};
const stripeLog=async()=>(await fetch(M+'/log')).json();
const lic=async id=>((await api(P,'p','/api/licenses')).j.licenses||[]).find(l=>l.id===id);
(async()=>{let ms;try{
 try{execSync('pkill -f mock_stripe.js; pkill -f harness.mjs',{stdio:'ignore'})}catch(e){}
 ms=spawn('node',[path.join(D,'mock_stripe.js')],{stdio:'ignore'});await new Promise(r=>setTimeout(r,800));
 try{require('fs').unlinkSync('/tmp/sent.json')}catch(e){}
 execSync('bash '+path.join(D,'fresh.sh'),{env:Object.assign({},process.env,{EXTRA:`STRIPE_SECRET_KEY=sk_test_abcdefghijkl STRIPE_WEBHOOK_SECRET=${WH} STRIPE_API_BASE=${M} MOCKSEND=1`}),stdio:'ignore'});
 await login(P,'p','s@n.co.uk');
 const cat=(await api(P,'p','/api/catalog')).j.catalog;cat.billing={promoCodes:true,autoTax:true};ck('owner sets VAT and promo codes',(await api(P,'p','/api/catalog',{method:'PUT',body:{catalog:cat}})).j.catalog.billing.autoTax===true);
 const mk=(await api(P,'p','/api/licenses',{method:'POST',body:{company:'Customer Co Ltd',plan:'small',currency:'EUR',contact:'buyer@example.com'}})).j;const LID=mk.license.id;
 execSync('bash '+path.join(D,'fresh2.sh'),{env:Object.assign({},process.env,{EXTRA2:`COS_PROVIDER_URL=${P} COS_LICENSE_KEY=${mk.key}`}),stdio:'ignore'});
 await login(C,'c','a@c.co.uk');
 ck('customer sees card payments',(await api(C,'c','/api/billing')).j.on===true);
 // 1. successful card payment (checkout through Stripe, multi-currency, VAT)
 const co=await api(C,'c','/api/billing/checkout',{method:'POST',body:{plan:'medium',period:'month',returnUrl:'https://customer.example.com/'}});
 let L=await stripeLog();const cs=L.filter(x=>x.path==='/v1/checkout/sessions').pop()||{body:{}};
 ck('checkout opens Stripe page',co.s===200&&/^http:\/\/localhost:9911\/pay\//.test(co.j.url||''),co.j);
 ck('charged in customer currency (EUR)',cs.body['line_items[0][price_data][currency]']==='eur'&&co.j.quote.cur==='EUR',cs.body);
 ck('VAT worked out by Stripe Tax',cs.body['automatic_tax[enabled]']==='true',cs.body);
 ck('promotion codes allowed when owner turns them on',cs.body.allow_promotion_codes==='true');
 ck('no card data touches our servers (hosted page, no payment_method_types forced)',!Object.keys(cs.body).some(k=>/card\[|number|cvc|payment_method_types/.test(k)));
 ck('checkout sent with idempotency key',/^co-/.test(cs.idem||''),cs.idem);
 const co2=await api(C,'c','/api/billing/checkout',{method:'POST',body:{plan:'medium',period:'month',returnUrl:'https://customer.example.com/'}});
 ck('double click gives the same Stripe page (no second session)',co2.j.url===co.j.url,[co.j.url,co2.j.url]);
 ck('bad return address refused',(await api(C,'c','/api/billing/checkout',{method:'POST',body:{plan:'medium',returnUrl:'javascript:alert(1)'}})).s===400);
 // never activate from the return page alone
 const rf=(await api(C,'c','/api/billing/refresh',{method:'POST',body:{}})).j.plan||{};
 ck('coming back from checkout does NOT activate anything',rf.key==='small'&&!(await lic(LID)).stripeSub,rf.key);
 // forged / stale signatures
 const ev1={id:'evt_1',type:'checkout.session.completed',data:{object:{client_reference_id:LID,customer:'cus_1',subscription:'sub_1',payment_status:'paid',metadata:{lid:LID,plan:'medium',period:'month'}}}};
 ck('forged webhook refused',(await hook(ev1,'t=1,v1=abc')).s===400);
 ck('old (replayed) webhook refused',(await hook(ev1,sign(JSON.stringify(ev1),Math.floor(Date.now()/1000)-900))).s===400);
 ck('plan unchanged after forged events',(await lic(LID)).plan==='small');
 ck('paid webhook accepted',(await hook(ev1)).j.ok===true);
 let l=await lic(LID);ck('plan active after Stripe confirms',l.plan==='medium'&&l.subStatus==='active'&&l.stripeSub==='sub_1',l);
 // 13. duplicate delivery
 const dup=await hook(Object.assign({},ev1,{data:{object:{client_reference_id:LID,metadata:{plan:'enterprise'}}}}));
 ck('duplicate event ignored',dup.j.duplicate===true&&(await lic(LID)).plan==='medium',dup.j);
 // 14. duplicate payment prevention
 const co3=await api(C,'c','/api/billing/checkout',{method:'POST',body:{plan:'medium',period:'month',returnUrl:'https://customer.example.com/'}});
 ck('second subscription blocked (no double charge)',co3.s===409&&co3.j.code==='already_subscribed',co3);
 // 6. renewal
 const end=Math.floor(Date.now()/1000)+40*86400;
 await hook({id:'evt_2',type:'invoice.paid',data:{object:{id:'in_1',number:'COS-0001',subscription:'sub_1',amount_paid:29990,amount_due:29990,tax:4998,currency:'eur',charge:'ch_1',payment_intent:'pi_1',hosted_invoice_url:'https://invoice.stripe.com/i/1',invoice_pdf:'https://pay.stripe.com/invoice/1/pdf',created:Math.floor(Date.now()/1000),lines:{data:[{period:{end}}]}}}});
 l=await lic(LID);ck('renewal extends paid-until',Math.abs(l.paidUntil-end*1000)<2000&&l.invoices[0].tax===4998,l.paidUntil);
 const inv=(await api(C,'c','/api/billing/invoices')).j;ck('company admin sees invoices with VAT and PDF',inv.invoices&&inv.invoices[0].no==='COS-0001'&&/stripe\.com/.test(inv.invoices[0].pdf),inv);
 // 7–8. failure then retry
 await hook({id:'evt_3',type:'invoice.payment_failed',data:{object:{id:'in_2',subscription:'sub_1',amount_due:29990,currency:'eur',next_payment_attempt:Math.floor(Date.now()/1000)+3*86400}}});
 l=await lic(LID);ck('failed payment marks past due',l.subStatus==='past_due'&&l.invoices[0].status==='failed');
 {const sent=()=>{try{return JSON.parse(require('fs').readFileSync('/tmp/sent.json','utf8')).filter(x=>/resend/.test(x.to)).map(x=>({body:JSON.parse(x.body)})).filter(x=>/didn’t go through/.test(x.body.subject||''))}catch(e){return []}};const em=sent();const e1=em[em.length-1]||{body:{}};
  ck('the billing contact is emailed about the failed payment',em.length===1&&JSON.stringify(e1.body.to)==='["buyer@example.com"]'&&/didn’t go through/.test(e1.body.subject)&&/EUR 299\.90/.test(e1.body.html)&&/try your card again/.test(e1.body.html),e1.body);
  await hook({id:'evt_3',type:'invoice.payment_failed',data:{object:{id:'in_2',subscription:'sub_1',amount_due:29990,currency:'eur',next_payment_attempt:Math.floor(Date.now()/1000)+3*86400}}});
  ck('a repeated event does not email twice',sent().length===1);
  const lg=JSON.stringify((await lic(LID)).billLog||[]);ck('the reminder is in the billing history',/Payment reminder emailed/.test(lg),lg.slice(0,300));}
 ck('customer told about failure',(await cview()).status==='past_due');
 await hook({id:'evt_4',type:'invoice.paid',data:{object:{id:'in_2',subscription:'sub_1',amount_paid:29990,currency:'eur',charge:'ch_2',lines:{data:[{period:{end:end+30*86400}}]}}}});
 l=await lic(LID);ck('retry succeeds and clears the failure',l.subStatus==='active'&&l.failCount===0&&l.invoices.find(x=>x.id==='in_2').status==='paid');
 // 16. secure authentication (3-D Secure)
 await hook({id:'evt_5',type:'invoice.payment_action_required',data:{object:{id:'in_3',subscription:'sub_1',amount_due:29990,currency:'eur',hosted_invoice_url:'https://invoice.stripe.com/i/3'}}});
 ck('3-D Secure request shown to customer',(await cview()).action==='https://invoice.stripe.com/i/3');
 // 10. upgrade, 11. downgrade
 await fetch(M+'/reset');
 const up=await api(C,'c','/api/billing/change',{method:'POST',body:{plan:'large',period:'month'}});L=await stripeLog();const u=L.find(x=>x.path==='/v1/subscriptions/sub_1'&&x.method==='POST')||{body:{}};
 ck('upgrade charges the difference now',up.j.upgrade===true&&u.body.proration_behavior==='always_invoice'&&u.body['items[0][id]']==='si_1',[up.j,u.body]);
 ck('plan waits for Stripe to confirm the upgrade',(await lic(LID)).plan==='medium');
 await hook({id:'evt_6',type:'customer.subscription.updated',data:{object:{id:'sub_1',status:'active',cancel_at_period_end:false,metadata:{lid:LID,plan:'large',period:'month'}}}});
 ck('upgrade confirmed by Stripe event',(await lic(LID)).plan==='large');
 await fetch(M+'/reset');const dn=await api(C,'c','/api/billing/change',{method:'POST',body:{plan:'sole',period:'month'}});L=await stripeLog();const d2=L.find(x=>x.path==='/v1/subscriptions/sub_1'&&x.method==='POST')||{body:{}};
 ck('downgrade credits the unused part',dn.j.upgrade===false&&d2.body.proration_behavior==='create_prorations',[dn.j,d2.body]);
 // 8b. every three months: Stripe bills three months at a time
 await fetch(M+'/reset');const qn=await api(C,'c','/api/billing/change',{method:'POST',body:{plan:'sole',period:'quarter'}});L=await stripeLog();const q3=L.find(x=>x.path==='/v1/subscriptions/sub_1'&&x.method==='POST')||{body:{}};
 ck('every 3 months is billed as three months at a time',qn.s===200&&qn.j.quote&&qn.j.quote.period==='quarter'&&q3.body['items[0][price_data][recurring][interval]']==='month'&&q3.body['items[0][price_data][recurring][interval_count]']==='3'&&Math.abs(qn.j.quote.amount-qn.j.quote.monthly*3)<0.01,[qn.j,q3.body]);
 // 9. cancel and reactivate (owner only)
 await fetch(M+'/reset');ck('owner can cancel at period end',(await api(C,'c','/api/billing/cancel',{method:'POST',body:{}})).j.pending===true&&(await stripeLog()).some(x=>x.body.cancel_at_period_end==='true'));
 await hook({id:'evt_7',type:'customer.subscription.updated',data:{object:{id:'sub_1',status:'active',cancel_at_period_end:true,metadata:{}}}});
 ck('cancellation recorded',(await lic(LID)).cancelAtEnd===true&&(await cview()).cancelAtEnd===true);
 await api(C,'c','/api/billing/resume',{method:'POST',body:{}});await hook({id:'evt_8',type:'customer.subscription.updated',data:{object:{id:'sub_1',status:'active',cancel_at_period_end:false,metadata:{}}}});
 ck('reactivation recorded',(await lic(LID)).cancelAtEnd===false);
 // 12. refunds – owner only, idempotent, capped
 await fetch(M+'/reset');
 const r1=await api(P,'p','/api/licenses/'+LID+'/refund',{method:'POST',body:{invoice:'in_1',amount:5000,reason:'requested_by_customer'}});L=await stripeLog();const rr=L.find(x=>x.path==='/v1/refunds')||{body:{}};
 ck('owner refund goes to Stripe with idempotency key',r1.j.ok===true&&rr.body.payment_intent==='pi_1'&&rr.body.amount==='5000'&&/^rf-in_1-5000-0$/.test(rr.idem),[r1.j,rr]);
 ck('refund over the invoice amount refused',(await api(P,'p','/api/licenses/'+LID+'/refund',{method:'POST',body:{invoice:'in_1',amount:9999999}})).s===400);
 await hook({id:'evt_9',type:'charge.refunded',data:{object:{id:'ch_1',payment_intent:'pi_1',customer:'cus_1',amount_refunded:5000,currency:'eur'}}});
 l=await lic(LID);ck('refund recorded on the invoice',l.invoices.find(x=>x.id==='in_1').status==='part_refunded'&&l.invoices.find(x=>x.id==='in_1').refunded===5000);
 // credit note: owner credits part of a paid invoice to the next bills (no money leaves)
 await fetch(M+'/reset');const cn=await api(P,'p','/api/licenses/'+LID+'/credit',{method:'POST',body:{invoice:'in_1',amount:2000,reason:'order_change',memo:'Two weeks of downtime'}});L=await stripeLog();const cr=L.find(x=>x.path==='/v1/credit_notes')||{body:{}};
 ck('owner credit note goes to Stripe against the invoice',cn.j.ok===true&&cr.body.invoice==='in_1'&&cr.body.amount==='2000'&&cr.body.credit_amount==='2000'&&cr.body.memo==='Two weeks of downtime'&&/^cn-in_1-2000-0$/.test(cr.idem),[cn.j,cr]);
 ck('credit can be at most what is left after refunds and credits',(await api(P,'p','/api/licenses/'+LID+'/credit',{method:'POST',body:{invoice:'in_1',amount:29990-5000-2000+1}})).s===400);
 l=await lic(LID);ck('credit note recorded on the licence and the invoice',l.invoices.find(x=>x.id==='in_1').credited===2000&&(l.creditNotes||[])[0].no&&/Credit note/.test(JSON.stringify(l.billLog)),[l.creditNotes,l.invoices.find(x=>x.id==='in_1')]);
 ck('customer sees the credit note in billing',((await api(C,'c','/api/billing/invoices')).j.credits||[]).some(x=>x.amount===2000&&x.invoice==='in_1'),(await api(C,'c','/api/billing/invoices')).j.credits);
 {const ls=await lic(LID);ck('the customer site sends its storage use with the licence check',ls.storage&&ls.storage.bytes>=0&&ls.storage.files>=0&&ls.storage.at>0,ls.storage);}
 {const ls=await lic(LID);ck('the customer site also sends AI use this month and active people (counts only)',ls.aiUse&&/^\d{4}-\d{2}$/.test(ls.aiUse.month)&&ls.aiUse.calls>=0&&ls.people&&ls.people.active>=1&&ls.people.seen30<=ls.people.active&&!JSON.stringify(ls.people).includes('@'),{ai:ls.aiUse,p:ls.people});}
 // partner commission from this customer's paid invoices, less refunds (Phase 11)
 {const pr=await api(P,'p','/api/licenses/partners',{method:'POST',body:{name:'Bill Partner',commission:10,lids:[LID],since:'2020-01-01'}});const bp=(pr.j.partners||[]).find(q=>q.name==='Bill Partner')||{};
  const inv1=(await lic(LID)).invoices.filter(v=>['paid','part_refunded','refunded'].includes(v.status));const want=Math.round(inv1.reduce((s,v)=>s+Math.max(0,v.amount-(v.refunded||0)),0)/100*10)/100;
  ck('partner commission is worked out from paid invoices less refunds',pr.s===200&&bp.earned&&Math.abs((bp.earned.EUR||0)-want)<0.02&&want>0,[bp.earned,want]);}
 // admin (not owner) cannot refund
 const np=(await api(P,'p','/api/people',{method:'POST',body:{login:'adm@n.co.uk',name:'Ada',level:'admin'}})).j;
 await api(P,'a','/api/login',{method:'POST',body:{login:'adm@n.co.uk',password:np.password}});await api(P,'a','/api/password',{method:'POST',body:{password:'Secret123'}});await login(P,'a','adm@n.co.uk');
 ck('administrator signed in',(await api(P,'a','/api/me')).j.me&&(await api(P,'a','/api/me')).j.me.level==='admin');const ar=await api(P,'a','/api/licenses/'+LID+'/refund',{method:'POST',body:{invoice:'in_1',amount:100}});
 ck('administrator cannot refund (owner only)',ar.s===403||ar.s===401,ar.s);
 {const po=await api(P,'p','/api/licenses/payouts');ck('owner sees money available and payouts from Stripe',po.s===200&&po.j.available.some(a=>a.cur==='EUR'&&a.amount===120000)&&po.j.payouts.length===2&&po.j.payouts[1].status==='failed'&&/closed/.test(po.j.payouts[1].failure),po);
  ck('an administrator without revenue cannot see payouts',(await api(P,'a','/api/licenses/payouts')).s===403);}
 ck('administrator cannot issue credit notes (owner only)',[401,403].includes((await api(P,'a','/api/licenses/'+LID+'/credit',{method:'POST',body:{invoice:'in_1',amount:100}})).s));
 // chargeback and fraud warning
 await hook({id:'evt_10',type:'charge.dispute.created',data:{object:{id:'dp_1',charge:'ch_2',amount:29990,currency:'eur',reason:'fraudulent',status:'needs_response',evidence_details:{due_by:Math.floor(Date.now()/1000)+7*86400}}}});
 await hook({id:'evt_11',type:'radar.early_fraud_warning.created',data:{object:{charge:'ch_2',fraud_type:'unauthorized_use_of_card'}}});
 // Direct Debit clearing later
 await hook({id:'evt_12',type:'checkout.session.async_payment_succeeded',data:{object:{client_reference_id:LID,metadata:{lid:LID}}}});
 l=await lic(LID);ck('chargeback recorded',l.dispute&&l.dispute.status==='needs_response');ck('fraud warning recorded',!!l.fraudWarn);ck('Direct Debit clearing recorded',l.billLog.some(x=>/Bank payment cleared/.test(x.what)));
 // owner money view
 const rev=(await api(P,'p','/api/licenses/revenue')).j;const eur=(rev.currencies||[]).find(x=>x.cur==='EUR')||{};
 ck('revenue report per currency',eur.paid30===59980&&eur.refunded===5000,eur);ck('open chargebacks listed',(rev.disputes||[]).length===1);ck('fraud warnings listed',(rev.fraud||[]).length===1); {const ex=(await api(P,'p','/api/licenses/exec?by=year')).j;ck('executive report: revenue in range matches paid less refunds, per currency',ex.totals&&ex.totals.revenue.EUR===eur.paid30-eur.refunded&&ex.periods.length>=1&&ex.now.mrr.some(m=>m.cur==='EUR'&&m.mrr===eur.mrr),{t:ex.totals,e:eur});}
 // Ownership dashboard (Phase 3) shows the same money, from the same records
 const os=(await api(P,'p','/api/ownsum')).j;const oe=(os.money||[]).find(x=>x.cur==='EUR')||{};
 ck('ownership dashboard: money matches the revenue report',oe.paid30===eur.paid30&&oe.mrr===eur.mrr&&oe.arr===eur.mrr*12&&oe.outstanding===eur.outstanding,[oe,eur]);
 ck('ownership dashboard: customers, disputes, fraud and health from real records',os.customers&&os.customers.total>=1&&os.disputes===rev.disputes.length&&os.fraud===rev.fraud.length&&os.health&&typeof os.health.on==='number'&&os.health.of===6,os);
 ck('revenue is owner/admin only',(await api(C,'c','/api/licenses/revenue')).s>=400);
 // events seen once, stored in the database
 ck('unknown event types accepted without change',(await hook({id:'evt_13',type:'balance.available',data:{object:{}}})).j.ok===true);
 ck('provider cannot pay itself',(await api(P,'p','/api/billing/checkout',{method:'POST',body:{}})).s===400);
 // screens: customer billing card and owner's payments page
 const {chromium}=require('playwright');const b=await chromium.launch();try{
  const page=async(base,login,view)=>{const c=await b.newContext({viewport:{width:1280,height:900}});await c.request.post(base+'/api/login',{data:{login,password:'Secret123'}});const pg=await c.newPage();pg.on('pageerror',e=>errs.push(base.slice(-4)+': '+e.message.slice(0,160)));
   await pg.addInitScript(()=>{try{sessionStorage.setItem('cosSplash','1');localStorage.setItem('cos_bkSnooze',String(Date.now()+864e5));localStorage.setItem('bkLast',String(Date.now()))}catch(e){}});await pg.goto(base+'/');await pg.waitForTimeout(6000);
   await pg.evaluate(v=>{try{closeSheet()}catch(e){}go(v)},view);await pg.waitForTimeout(3500);return pg};
  await cview();const cp=await page(C,'a@c.co.uk','plans');const ct=await cp.evaluate(()=>document.body.innerText);
  ck('screen: customer sees Change plan',/Change plan/.test(ct));ck('screen: customer sees invoices with VAT',/COS-0001/.test(ct)&&/Invoices & statements/.test(ct));ck('screen: owner can cancel',/Cancel at the end of the paid period/.test(ct));
  const pp=await page(P,'s@n.co.uk','pvpay');await pp.evaluate(()=>{const x=document.querySelector('[data-act="pvInv"]');x&&x.click()});await pp.waitForTimeout(800);const pt=await pp.evaluate(()=>document.body.innerText);
  ck('screen: owner sees money per currency',/Last 30 days/.test(pt)&&/EUR/.test(pt));ck('screen: owner sees chargebacks',/Chargebacks to answer/.test(pt));ck('screen: owner sees ways to pay',/Apple Pay and Google Pay/.test(pt));
  ck('screen: owner can refund from the invoice list',await pp.evaluate(()=>!!document.querySelector('[data-act="pvRefund"]')));
  await pp.waitForTimeout(1500);const pt2=await pp.evaluate(()=>(document.getElementById('pv_po')||{}).innerText||'');ck('screen: owner sees payouts with a failed one explained',/Available EUR/.test(pt2)&&/Failed/.test(pt2)&&/closed/.test(pt2),pt2.slice(0,300));
  ck('screen: owner can issue a credit note from the invoice list',await pp.evaluate(()=>!!document.querySelector('[data-act="pvCredit"]')));
  ck('screen: customer sees credit notes',/Credit notes/.test(ct)&&/off your next bills/.test(ct),ct.slice(0,200));
 }finally{await b.close()}
 R.stripeCalls=(await stripeLog()).length;
 {/* row 10: usage billing */const cat=(await api(P,'p','/api/catalog')).j.catalog;cat.meters={project:{on:true,price:5,free:1},ai:{on:true,price:0.2,free:10}};const sv=(await api(P,'p','/api/catalog',{method:'PUT',body:{catalog:cat}})).j.catalog;ck('the owner sets usage prices',sv.meters.project.on&&sv.meters.project.price===5&&sv.meters.ai.free===10);
  await login(C,'c','a@c.co.uk');await api(C,'c','/api/doc',{method:'POST',body:{path:'config/main',data:{projects:[{id:'p1',name:'A'},{id:'p2',name:'B'},{id:'p3',name:'C'},{id:'p4',name:'Old',archived:true}]}}});await api(C,'c','/api/billing/refresh',{method:'POST',body:{}});
  const mo=new Date().toISOString().slice(0,7);let mt=(await api(P,'p','/api/licenses/'+LID+'/meter')).j;const cur=(mt.months||[]).find(x=>x.month===mo);ck('the customer site reports its active projects (archived ones not counted)',cur&&cur.use.projects===3&&cur.lines.some(l=>l.k==='project'&&l.qty===2),mt);
  const prev=new Date(Date.UTC(new Date().getUTCFullYear(),new Date().getUTCMonth()-1,1)).toISOString().slice(0,7);mt=(await api(P,'p','/api/licenses/'+LID+'/meter',{method:'POST',body:{set:{month:prev,projects:4,aiTokens:25500}}})).j;const pm=mt.months.find(x=>x.month===prev);
  ck('a finished month is charged per project and per 1,000 AI tokens above what is included',pm&&pm.lines.find(l=>l.k==='project').qty===3&&pm.lines.find(l=>l.k==='ai').qty===16,pm);
  const before=(await stripeLog()).length;const bl=(await api(P,'p','/api/licenses/'+LID+'/meter',{method:'POST',body:{}})).j;const sl=(await stripeLog()).slice(before);ck('billing adds it to the next card bill once',bl.billed===1&&sl.some(x=>x.path==='/v1/invoiceitems'&&+x.body.amount===pm.minor&&/^meter-/.test(x.idem))&&bl.months.find(x=>x.month===prev).billed,{bl,sl});
  ck('billing again adds nothing',(await api(P,'p','/api/licenses/'+LID+'/meter',{method:'POST',body:{}})).j.billed===0);ck('a billed month cannot be changed',(await api(P,'p','/api/licenses/'+LID+'/meter',{method:'POST',body:{set:{month:prev,projects:1}}})).s===409);
  {await login(C,'c','a@c.co.uk');const cv=await cview();const u=cv.usage||{};const pm2=(u.months||[]).find(x=>x.month===prev);ck('the customer sees usage prices and each month, with billed months marked',(u.meters||[]).some(m=>m.k==='project'&&m.free===1)&&pm2&&pm2.billed===true&&pm2.total===pm.total&&(u.months||[]).some(x=>x.month===mo&&!x.billed),u);
   await api(P,'p','/api/licenses/'+LID+'/meter',{method:'POST',body:{off:true}});ck('a customer with usage billing off sees no usage charges',!(await cview()).usage);await api(P,'p','/api/licenses/'+LID+'/meter',{method:'POST',body:{off:false}});}
  ck('this month is not billed until it has finished',!(await api(P,'p','/api/licenses/'+LID+'/meter')).j.months.find(x=>x.month===mo).billed);}
 {/* row 12: one application sold on its own */const cat=(await api(P,'p','/api/catalog')).j.catalog;ck('every application is in the catalogue as its own add-on, off until switched on',cat.addons.app_cde&&cat.addons.app_cde.type==='app'&&cat.addons.app_cde.app==='cde'&&cat.addons.app_cde.on===false&&Object.keys(cat.addons).filter(k=>/^app_/.test(k)).length>=40);
  cat.addons.app_cde.on=true;cat.addons.app_cde.price=12;const sv=(await api(P,'p','/api/catalog',{method:'PUT',body:{catalog:cat}})).j.catalog;ck('the owner switches one on with a price',sv.addons.app_cde.on===true&&sv.addons.app_cde.price===12&&sv.addons.app_cde.app==='cde');
  const lu=await api(P,'p','/api/licenses/'+LID,{method:'PUT',body:{company:'Customer Co Ltd',addons:['app_cde']}});ck('the customer is given that application',lu.s===200&&(lu.j.license.addons||[]).includes('app_cde'),lu);
  const pl=(await api(C,'c','/api/billing/refresh',{method:'POST',body:{}})).j.plan;ck('the customer site is told it may open that application',pl&&(pl.apps||[]).includes('cde'),{apps:pl&&pl.apps});
  await api(P,'p','/api/licenses/'+LID,{method:'PUT',body:{company:'Customer Co Ltd',addons:[]}});const pl2=(await api(C,'c','/api/billing/refresh',{method:'POST',body:{}})).j.plan;ck('taking it away removes it',pl2&&!(pl2.apps||[]).includes('cde'));}
}catch(e){R.EXC=String(e&&e.stack||e).slice(0,400)}finally{try{ms&&ms.kill()}catch(e){}try{execSync("pkill -f 'harness.mjs .* 8797'",{stdio:'ignore'})}catch(e){}}
R.errs=errs;console.log(JSON.stringify(R,null,1))})();
