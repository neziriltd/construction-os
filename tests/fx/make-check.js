// Builds fx/check.pdf for dck_test.js: a drainage layout with known problems – no "checked" or "approved" in the title block,
// a dimension chain 1200 + 2400 + 1200 against an overall of 4900, a correct chain 1500 + 1500 = 3000, a reference to note 4
// (only notes 1-3 exist), a reference to detail 2 (not on the sheet), a reference to section A-A (which is on the sheet),
// and no cover levels or falls.
const PL=require(__dirname+'/../../libs/pdf-lib.min.js');const fs=require('fs');
(async()=>{const d=await PL.PDFDocument.create();const H=595;const p=d.addPage([842,H]);const f=await d.embedFont(PL.StandardFonts.Helvetica);const k=PL.rgb(0,0,0);
 const T=(s,x,y,size)=>p.drawText(s,{x,y:H-y,size:size||9,font:f,color:k});const L=(x1,y1,x2,y2)=>p.drawLine({start:{x:x1,y:H-y1},end:{x:x2,y:H-y2},thickness:0.8,color:k});
 L(30,30,812,30);L(812,30,812,565);L(812,565,30,565);L(30,565,30,30);L(600,430,812,430);
 T('DRAINAGE LAYOUT',610,450,12);T('DRAWING NO: CO-DR-1001',610,470);T('REV P2',610,485);T('SCALE 1:100',700,485);T('DATE 12/11/2026',610,500);T('DRAWN: SN',610,515);T('STATUS: FOR CONSTRUCTION',610,530);
 T('NOTES:',60,60,10);T('1. ALL DIMENSIONS IN MILLIMETRES.',60,75);T('2. DO NOT SCALE FROM THIS DRAWING.',60,88);T('3. PIPES 100 mm UPVC UNLESS NOTED.',60,101);
 T('INVERT LEVEL 12.30',300,200);T('GULLY - SEE NOTE 4',300,215);T('CHAMBER - SEE DETAIL 2',300,230);T('PIPE RUN - SEE SECTION A-A',300,245);
 T('SECTION A-A',450,330,11);
 // wrong chain at y 400: 1200 2400 1200, overall 4900 on the same line
 L(100,395,500,395);T('1200',130,400);T('2400',250,400);T('1200',400,400);T('4900',520,400);
 // correct chain at y 520: 1500 1500 3000
 L(100,515,400,515);T('1500',150,520);T('1500',270,520);T('3000',420,520);
 fs.writeFileSync(__dirname+'/check.pdf',await d.save())})();
