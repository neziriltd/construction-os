"""Builds libs/ostn15.js from Ordnance Survey's OSTN15_OSGM15_GB.txt (BSD licence, see the header written into the file).
Shifts are stored in millimetres, encoded against a west/south predictor as int16, gzip-compressed and base64-encoded.
Usage: python3 tools/ostn15_build.py path/to/OSTN15_OSGM15_GB.txt"""
import sys,gzip,array,base64
W=701;H=1251
E=[];N=[];G=[];F=[]
with open(sys.argv[1]) as f:
  next(f)
  for line in f:
    a=line.rstrip().split(',');E.append(round(float(a[3])*1000));N.append(round(float(a[4])*1000));G.append(round(float(a[5])*1000));F.append(int(a[6]))
assert len(E)==W*H
def enc(V):
  out=[]
  for i,v in enumerate(V):
    if i==0:out.append(v)
    elif i<W:out.append(v-V[i-1])
    elif i%W==0:out.append(v-V[i-W])
    else:out.append(v-(V[i-1]+V[i-W]-V[i-W-1]))
  assert all(-32768<=x<=32767 for x in out[1:])
  return out
raw=b''
for V in (E,N,G):
  d=enc(V);raw+=array.array('i',[d[0]]).tobytes()+array.array('h',d[1:]).tobytes()
raw+=bytes(F)
b64=base64.b64encode(gzip.compress(raw,9)).decode()
LIC="""OSTN15 / OSGM15 transformation data.
© Copyright and database rights Ordnance Survey Limited 2016, © Crown copyright and database rights Land & Property Services 2016 and/or © Ordnance Survey Ireland, 2016. All rights reserved.
Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:
1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.
2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.
THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE."""
out='/* '+LIC.replace('*/','* /')+' */\nwindow.OSTN15={w:%d,h:%d,licence:%s,data:"%s"};\n'%(W,H,repr(LIC.split('\n')[1]).replace("'",'"'),b64)
open('libs/ostn15.js','w').write(out);print('libs/ostn15.js',len(out),'bytes')
