const PL=require('/home/claude/construction-os/libs/pdf-lib.min.js');const fs=require('fs');
(async()=>{for(const rev of ['A','B']){const d=await PL.PDFDocument.create();const p=d.addPage([842,595]);const f=await d.embedFont(PL.StandardFonts.Helvetica);const o=rev==='B'?3:0;const k=PL.rgb(0,0,0);
 const L=(x1,y1,x2,y2)=>p.drawLine({start:{x:x1+o,y:y1+o},end:{x:x2+o,y:y2+o},thickness:1.2,color:k});
 L(30,30,812,30);L(812,30,812,565);L(812,565,30,565);L(30,565,30,30); // frame
 L(100,100,500,100);L(500,100,500,400);L(500,400,100,400);L(100,400,100,100); // room
 L(300,100,300,rev==='A'?400:250);              // wall: shortened in B
 if(rev==='A')L(300,250,420,250);               // wall: only in A (removed)
 p.drawText('GROUND FLOOR PLAN',{x:600+o,y:60+o,size:14,font:f,color:k});
 if(rev==='A')p.drawText('STORE',{x:380+o,y:320+o,size:12,font:f,color:k}); // label removed in B
 p.drawText('OFFICE',{x:160+o,y:320+o,size:12,font:f,color:k});
 if(rev==='B'){p.drawCircle({x:650+o,y:300+o,size:30,borderColor:k,borderWidth:1.2});L(620,300,680,300)} // new column
 if(rev==='B')p.drawText('2400',{x:180+o,y:85+o,size:10,font:f,color:k});
 fs.writeFileSync(__dirname+'/fx/rev'+rev+'.pdf',await d.save())}})();
