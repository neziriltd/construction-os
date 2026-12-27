import struct,math,sys
src=open('/tmp/dgnwork/gw.dgn','rb').read()
def i32(b,o):
    v=(b[o+1]<<24)|(b[o]<<16)|(b[o+3]<<8)|b[o+2]
    return v-(1<<32) if v&0x80000000 else v
def e32(v):
    v&=0xffffffff;return bytes([(v>>16)&255,(v>>24)&255,v&255,(v>>8)&255])
def vax(x):
    hi,lo=struct.unpack('>II',struct.pack('>d',x))
    sign=hi&0x80000000;ex=(hi>>20)&0x7ff
    if ex:ex=ex-1023+129
    h=((hi&0xfffff)<<3)|(lo>>29)|(ex<<23)|sign;l=(lo<<3)&0xffffffff
    return bytes([(h>>16)&255,(h>>24)&255,h&255,(h>>8)&255,(l>>16)&255,(l>>24)&255,l&255,(l>>8)&255])
def rdvax(b,o):
    hi=(b[o+1]<<24)|(b[o]<<16)|(b[o+3]<<8)|b[o+2];lo=(b[o+5]<<24)|(b[o+4]<<16)|(b[o+7]<<8)|b[o+6]
    sign=hi&0x80000000;ex=(hi>>23)&0xff
    if ex:ex=ex-129+1023
    lo2=((lo>>3)|((hi<<29)&0xffffffff))&0xffffffff;h=((hi>>3)&0xfffff)|(ex<<20)|sign
    return struct.unpack('>d',struct.pack('>II',h,lo2))[0]
# find TCB and end
o=0;tcb=None
while not(src[o]==255 and src[o+1]==255):
    n=4+2*(src[o+2]|src[o+3]<<8)
    if (src[o+1]&127)==9 and tcb is None:tcb=o
    o+=n
end=o;T=src[tcb:]
spm=i32(T,1112);ups=i32(T,1116);u=spm*ups;ox=rdvax(T,1240)/u;oy=rdvax(T,1248)/u
print('spm',spm,'ups',ups,'origin',ox,oy,file=sys.stderr)
X=lambda x:int(round((x+ox)*u));Y=lambda y:int(round((y+oy)*u))
def elem(typ,lvl,body):
    n=36+len(body)
    if n%2:body+=b'\0';n+=1
    wtf=(n-4)//2;hdr=bytes([lvl&0x3f,typ])+struct.pack('<H',wtf)+b'\0'*24+b'\0\0'+struct.pack('<H',(n-32)//2)+b'\0\0'+bytes([0,3])
    return hdr+body
els=[]
# arc: centre (300,300) r 50, start 30 deg, sweep 90
els.append(elem(16,7,e32(30*360000)+e32(90*360000)+vax(50*u)+vax(50*u)+e32(0)+vax((300+ox)*u)+vax((300+oy)*u)))
# arc clockwise sweep -45 from 0, centre (400,300) r 20
els.append(elem(16,7,e32(0)+e32(0x80000000|45*360000)+vax(20*u)+vax(20*u)+e32(0)+vax((400+ox)*u)+vax((300+oy)*u)))
# circle (ellipse equal axes) centre (500,500) r 25
els.append(elem(15,8,vax(25*u)+vax(25*u)+e32(0)+vax((500+ox)*u)+vax((500+oy)*u)))
# ellipse 40 x 10 rotated 30 deg centre (600,200)
els.append(elem(15,8,vax(40*u)+vax(10*u)+e32(30*360000)+vax((600+ox)*u)+vax((200+oy)*u)))
# text "Site Office" at (700,100) height 2.5 rotation 15
t=b'Site Office';hm=int(round(2.5*u*1000/6))
els.append(elem(17,9,bytes([1,0])+e32(hm)+e32(hm)+e32(15*360000)+e32(X(700))+e32(Y(100))+bytes([len(t),0])+t))
out=src[:end]+b''.join(els)+src[end:]
open(sys.argv[1],'wb').write(out)
