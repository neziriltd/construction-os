// Builds fx/symbols.pdf for sym_test.js: 7 gullies (circle + cross, two on a pipe line), look-alikes that must not match
// (4 plain circles, 3 crossed squares, a hatched area) and 4 valves (2 horizontal, 2 turned 90°). Coordinates are PDF points
// with y measured from the top, as the drawing screen uses them.
const PL=require(__dirname+'/../../libs/pdf-lib.min.js');const fs=require('fs');
(async()=>{const d=await PL.PDFDocument.create();const H=595;const p=d.addPage([842,H]);const k=PL.rgb(0,0,0);
 const L=(x1,y1,x2,y2,t)=>p.drawLine({start:{x:x1,y:H-y1},end:{x:x2,y:H-y2},thickness:t||1,color:k});
 const gully=(x,y)=>{p.drawCircle({x,y:H-y,size:8,borderColor:k,borderWidth:1});L(x-5.6,y-5.6,x+5.6,y+5.6);L(x-5.6,y+5.6,x+5.6,y-5.6)};
 const circle=(x,y)=>p.drawCircle({x,y:H-y,size:8,borderColor:k,borderWidth:1});
 const xsq=(x,y)=>{p.drawRectangle({x:x-8,y:H-y-8,width:16,height:16,borderColor:k,borderWidth:1});L(x-8,y-8,x+8,y+8);L(x-8,y+8,x+8,y-8)};
 const valve=(x,y,vert)=>{const s=9;const P=vert?[[x-6,y-s],[x+6,y-s],[x-6,y+s],[x+6,y+s]]:[[x-s,y-6],[x-s,y+6],[x+s,y-6],[x+s,y+6]];L(...P[0],...P[1]);L(...P[1],...P[2]);L(...P[2],...P[3]);L(...P[3],...P[0]);if(vert)L(x-10,y,x+10,y);else L(x,y-10,x,y+10)};
 L(30,30,812,30);L(812,30,812,565);L(812,565,30,565);L(30,565,30,30);
 L(60,300,780,300,1.4); // pipe line through two gullies
 const G=[[200,300],[400,300],[120,120],[600,140],[700,450],[300,480],[520,380]];G.forEach(([x,y])=>gully(x,y));
 [[160,200],[460,200],[650,250],[250,400]].forEach(([x,y])=>circle(x,y));
 [[350,150],[560,480],[740,180]].forEach(([x,y])=>xsq(x,y));
 for(let i=0;i<30;i++)L(80+i*3,500,80+i*3+40,540,0.6); // hatched area
 const V=[[440,100,0],[680,330,0],[120,420,1],[760,520,1]];V.forEach(([x,y,v])=>valve(x,y,v));
 p.drawText('GULLY AND VALVE LAYOUT',{x:560,y:H-555,size:10,font:await d.embedFont(PL.StandardFonts.Helvetica),color:k});
 fs.writeFileSync(__dirname+'/symbols.pdf',await d.save());fs.writeFileSync(__dirname+'/symbols.json',JSON.stringify({G,V}))})();
