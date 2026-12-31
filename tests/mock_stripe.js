// Stand-in for the Stripe API in tests: records every call, answers like Stripe, honours Idempotency-Key.
const http=require('http');let log=[];const idem={};const subs={sub_1:{id:'sub_1',status:'active',items:{data:[{id:'si_1',price:{product:'prod_1',currency:'eur',unit_amount:29990,recurring:{interval:'month'}}}]}}};
http.createServer((q,r)=>{let b='';q.on('data',c=>b+=c);q.on('end',()=>{const o=Object.fromEntries(new URLSearchParams(b));r.setHeader('content-type','application/json');
 if(q.url==='/log'){r.end(JSON.stringify(log));return}if(q.url==='/reset'){log=[];r.end('{}');return}
 const k=q.headers['idempotency-key'];log.push({path:q.url,method:q.method,auth:q.headers.authorization,idem:k||'',body:o});
 const send=x=>{if(k){if(idem[k])x=idem[k];else idem[k]=x}r.end(JSON.stringify(x))};
 if(q.url==='/v1/coupons')return send({id:'co_'+log.length});
 if(q.url==='/v1/checkout/sessions')return send({id:'cs_'+log.length,url:'http://localhost:9911/pay/cs_'+log.length});
 if(q.url==='/v1/billing_portal/sessions')return send({url:'http://localhost:9911/portal/x'});
 if(q.url==='/v1/balance')return send({available:[{currency:'eur',amount:120000},{currency:'gbp',amount:5000}],pending:[{currency:'eur',amount:29990}]});
 if(q.url.startsWith('/v1/payouts'))return send({data:[{id:'po_1',amount:250000,currency:'eur',status:'paid',arrival_date:1798000000,created:1797900000},{id:'po_2',amount:9000,currency:'gbp',status:'failed',failure_message:'The bank account has been closed.',arrival_date:1798100000,created:1798050000}]});
 if(q.url==='/v1/credit_notes')return send({id:'cn_'+log.length,number:'CN-000'+log.length,status:'issued',amount:+o.amount});
 if(q.url==='/v1/refunds')return send({id:'re_'+log.length,status:'succeeded',amount:+o.amount});
 if(q.url==='/v1/invoiceitems')return send({id:'ii_'+log.length,amount:+o.amount,currency:o.currency,description:o.description});
 const m=q.url.match(/^\/v1\/subscriptions\/([^/?]+)/);if(m&&subs[m[1]])return send(subs[m[1]]);
 r.statusCode=404;r.end(JSON.stringify({error:{message:'No such object'}}))})}).listen(9911,()=>console.log('mock stripe 9911'));
