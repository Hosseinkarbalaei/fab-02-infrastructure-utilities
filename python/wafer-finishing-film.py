"""Original silent, conceptual wafer-finishing explanatory film, no copied footage.
Technological ordering sourced to SUMCO's wafer production flow and Siltronic's
official 170 s production animation. Illustrative geometry, not machine CAD or recipe.
Requires Pillow (RAQM shaping), NumPy, ffmpeg. Output 1280x720 VP9 WebM at 24fps.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import math,subprocess,numpy as np
ROOT=Path(__file__).resolve().parents[1]; A=ROOT/'assets'
W,H,FPS=1280,720,24
DURS=[7,8,7,8,7,8,7,8]
TOTAL=sum(DURS)
C={'ink':'#153b43','muted':'#4a6871','paper':'#fcfaf2','line':'#c6d9d3',
'teal':'#167d76','teall':'#66b7a9','teald':'#19525a','mint':'#dceee5','blue':'#377da5',
'steel':'#a1bbc2','light':'#e1eaea','gold':'#d5a052','gold2':'#a87428','coral':'#ca7957','violet':'#8266aa'}
fontp=A/'fonts/Vazirmatn.ttf'; fonte=A/'fonts/BarlowCondensed-Bold.ttf'
fonts={}
def F(sz,fa=True,weight=600):
 key=(sz,fa,weight)
 if key not in fonts:
  f=ImageFont.truetype(str(fontp if fa else fonte),sz)
  if fa:
   try:f.set_variation_by_axes([weight])
   except Exception:pass
  fonts[key]=f
 return fonts[key]
def txt(d,xy,s,size=28,fill=None,anchor='ra',fa=True,weight=600):
 d.text(xy,s,font=F(size,fa,weight),fill=fill or C['ink'],anchor=anchor,direction='rtl' if fa else 'ltr',language='fa' if fa else 'en')
def rr(d,b,r=14,fill=None,stroke=None,w=2):d.rounded_rectangle(tuple(int(x) for x in b),r,fill=fill,outline=stroke,width=w)
def ell(d,b,fill,outline=None,w=2):d.ellipse(tuple(int(x) for x in b),fill=fill,outline=outline,width=w)
def line(d,a,b,fill=None,w=3):d.line([tuple(a),tuple(b)],fill=fill or C['ink'],width=w)
def poly(d,pts,fill,stroke=None,w=2):
 d.polygon(pts,fill=fill)
 if stroke:d.line(pts+[pts[0]],fill=stroke,width=w,joint='curve')
def arrow(d,a,b,c=None,w=4):
 c=c or C['coral'];line(d,a,b,c,w);v=math.atan2(b[1]-a[1],b[0]-a[0]);poly(d,[b,(b[0]-16*math.cos(v-.45),b[1]-16*math.sin(v-.45)),(b[0]-16*math.cos(v+.45),b[1]-16*math.sin(v+.45))],c)
def lerp(a,b,t):return a+(b-a)*t
def smooth(t):t=max(0,min(1,t));return t*t*(3-2*t)
def color(hex):return tuple(int(hex[i:i+2],16) for i in (1,3,5))
# Pre-render softly graded paper backdrop with restrained technical grid.
yy,xx=np.mgrid[0:H,0:W];r=np.clip(np.hypot((xx-920)/1040,(yy-240)/850),0,1)
bg=np.empty((H,W,3),dtype=np.uint8)
for i,(a,b) in enumerate(zip((255,253,244),(229,239,231))):bg[:,:,i]=np.asarray(a+(b-a)*r,dtype=np.uint8)
BASE=Image.fromarray(bg);d=ImageDraw.Draw(BASE)
for x in range(0,W,64):line(d,(x,124),(x,637),'#eff1e9',1)
for y in range(124,640,64):line(d,(0,y),(W,y),'#eff1e9',1)
STAGES=[
 ('آماده‌سازی شمش','INGOT PREPARATION','قطر یکنواخت؛ جداسازی بخش مناسب','شمش تک‌بلور هنوز ویفر نیست.','آماده‌سازی مکانیکی و کنترل هندسه'),
 ('برش موازی با سیم','MULTI-WIRE SLICING','عبور شبکه سیم، صفحه‌های جدا ایجاد می‌کند','برش‌های موازی؛ اتلاف برش و آسیب سطحی','نمای هندسی ساده‌شده، نه نقشه دستگاه'),
 ('گردکردن لبه و شناسه','EDGE & TRACEABILITY','لبه تیز و آسیب‌پذیر شکل‌دهی می‌شود','نشانه لیزری برای رهگیری قطعه و دسته','شماره نمونه فقط نمایشی است'),
 ('لپینگ یا سنگ‌زنی','LAPPING / GRINDING','دو سطح تخت‌تر و موازی‌تر می‌شوند','سایش کنترل‌شده ماده؛ آسیب باقیمانده ممکن است','نمونه حامل و دو صفحه، بدون پارامتر'),
 ('پاک‌سازی و زدایش آسیب','CLEANING & ETCH','آسیب زیرسطحیِ باقی‌مانده حذف می‌شود','جداسازی آلودگی و سطح آسیب‌دیده','طرح کیفی؛ بدون دستور مواد شیمیایی'),
 ('پرداخت نهایی','CHEMICAL-MECHANICAL POLISH','پرداخت شیمیایی–مکانیکی سطح را هموار می‌کند','بازتاب آینه‌ای، اما پذیرش نیازمند آزمون','یک‌طرفه یا دوطرفه، وابسته به محصول'),
 ('شست‌وشو و خشک‌کردن نهایی','FINAL CLEAN & DRY','باقی‌مانده پرداخت و ذرات از سطح جدا می‌شوند','سطح تمیز و خشک، آماده آزمون نهایی','نمای مفهومی؛ نه دستور شیمی یا پارامتر دستگاه'),
 ('بازرسی و پذیرش ویفر','INSPECTION & METROLOGY','ضخامت، تختی و پاکی کمیت‌های جدا هستند','رد یا پذیرش فقط براساس مشخصه قرارداد','نقشه و مقطع آموزشی؛ داده اندازه‌گیری نیست')
]
def back(i,p,t):
 im=BASE.copy();d=ImageDraw.Draw(im);rr(d,(32,22,1248,113),20,'#fffdf7','#c0d6cd',2)
 rr(d,(49,36,146,99),13,C['teal']);txt(d,(98,67),f'{i+1:02}',39,'white','mm',False)
 txt(d,(1222,29),STAGES[i][0],38,C['ink'],'rt',True,800);txt(d,(1220,103),STAGES[i][1],21,C['teal'],'rs',False)
 rr(d,(34,132,900,633),20,'#f7fbf6','#bed3ce',2);rr(d,(919,132,1248,633),20,'#fffdf6','#dbc8a3',2)
 # main actual stage drawing and note panel
 txt(d,(1224,162),'هدف مهندسی',23,C['gold2'],'ra',True,800)
 def wrap(s,maxw=286,size=28):
  words=s.split();out=[];st=''
  for w in words:
   q=(st+' '+w).strip()
   if d.textlength(q,font=F(size),direction='rtl')>maxw and st:out.append(st);st=w
   else:st=q
  if st:out.append(st)
  return out
 y=205
 for item in wrap(STAGES[i][2],286,29):txt(d,(1223,y),item,29,C['ink'],'ra',True,760);y+=42
 line(d,(944,337),(1222,337),'#c9d9d0',2)
 txt(d,(1224,359),'نتیجه مرحله',22,C['teal'],'ra',True,760)
 y=400
 for item in wrap(STAGES[i][3],286,25):txt(d,(1223,y),item,25,C['muted'],'ra');y+=37
 rr(d,(938,536,1229,614),9,'#eaf4ea','#b7d2c8',2)
 y=551
 for item in wrap(STAGES[i][4],264,18):txt(d,(1214,y),item,18,C['teald'],'ra');y+=26
 # progress principle; chapter position rather than fake process time.
 for n in range(len(DURS)):
  x=37+n*151;rr(d,(x,655,x+139,665),5,C['teal'] if n<i else '#cfddd4')
  if n==i:rr(d,(x,655,x+139*p,665),5,C['gold'])
 txt(d,(1240,682),'FAB ATLAS 02  •  WAFER ENGINEERING  •  ORIGINAL CONCEPT FILM',17,C['muted'],'rs',False)
 txt(d,(38,682),f'{t:04.1f} / {TOTAL:.0f}s',23,C['teal'],'ls',False)
 return im,d
def disk(d,cx,cy,rx,ry,depth=15,surface=None,notch=False,glow=False):
 col=surface or C['steel']
 # side/extrusion with top ellipse
 rr(d,(cx-rx,cy-ry,cx+rx,cy+ry+depth),int(ry),C['teald'])
 ell(d,(cx-rx,cy-ry+depth,cx+rx,cy+ry+depth),'#527d88',C['teald'],2)
 ell(d,(cx-rx,cy-ry,cx+rx,cy+ry),col,C['teald'],3)
 if glow:
  d.arc((cx-rx+12,cy-ry+8,cx+rx-12,cy+ry-8),195,330,fill='#f6fff1',width=5)
  d.arc((cx-rx+25,cy-ry+16,cx+rx-25,cy+ry-16),18,135,fill='#66c3bb',width=5)
 else:d.arc((cx-rx+7,cy-ry+5,cx+rx-7,cy+ry-5),198,340,fill='#ecf8f4',width=3)
 if notch:poly(d,[(cx-rx+6,cy-4),(cx-rx+21,cy+5),(cx-rx+7,cy+14)],'#f7fbf6',C['teald'])
def cylinder(d,x1,x2,cy,rx=50,ry=115,col=None):
 # horizontal x-axis cylinder: ellipse end and longitudinal shading.
 col=col or C['steel'];d.rectangle((x1,cy-ry,x2,cy+ry),fill=col)
 base=color(col)
 for j in range(28):
  u=j/27;v=1+.14*math.cos((u-.21)*math.pi*1.7)-.19*u
  q=tuple(max(0,min(255,round(x*v))) for x in base);d.rectangle((x1,cy-ry+2*ry*j/28,x2,cy-ry+2*ry*(j+1)/28+1),fill=q)
 ell(d,(x1-rx,cy-ry,x1+rx,cy+ry),col,C['teald'],3)
 d.rectangle((x1,cy-ry,x2,cy+ry),fill=None)
 line(d,(x1,cy-ry),(x2,cy-ry),C['teald'],3);line(d,(x1,cy+ry),(x2,cy+ry),C['teald'],3)
 ell(d,(x2-rx,cy-ry,x2+rx,cy+ry),col,C['teald'],3)
 d.arc((x2-rx+10,cy-ry+11,x2+rx-10,cy+ry-11),210,330,fill='#f5fdf8',width=4)
def label(d,x,y,s,c=C['teal'],size=23):
 f=F(size);w=d.textlength(s,font=f,direction='rtl')+24;rr(d,(x-w/2,y-20,x+w/2,y+18),8,'#fffdf5',c,2);txt(d,(x,y),s,size,c,'mm')
def frame(i,p,t):
 im,d=back(i,p,t);u=smooth(p)
 if i==0:
  # ingot clamped, cup-wheel tangential to rotating cylinder
  rr(d,(78,520,850,591),9,'#c5d3d4',C['teald']);rr(d,(130,273,205,525),12,'#88aab4',C['teald'])
  cylinder(d,240,700,375,45,118,'#9aafb4')
  # ends and dimensions: gentle rotation of highlight + animated guide
  for j in range(5):
   a=t*1.75+j*math.tau/5;line(d,(240+25*math.cos(a),375+108*math.sin(a)),(698+25*math.cos(a),375+108*math.sin(a)),'#dbe7e3',2)
  disk(d,506,239,105,28,17,'#53838d')
  rr(d,(486,148,527,231),5,C['teald'])
  for k in range(10):
   x=429+k*17;ell(d,(x,245,x+5,250),C['gold'])
  arrow(d,(620,199),(620,252),C['coral']);arrow(d,(735,482),(786,431),C['teal'])
  label(d,497,180,'چرخ ابزار');label(d,438,570,'شمش تک‌بلور')
 elif i==1:
  # parallel wire web across two axial rolls: ingot feed & multiple slices
  y=242+152*u
  cylinder(d,244,699,490,39,40,'#779da7');cylinder(d,244,699,548,39,40,'#537e89')
  for j in range(16):
   x=259+j*29;line(d,(x,428),(x+27,519),C['gold2'],3);line(d,(x+27,519),(x,565),C['gold2'],2)
  cylinder(d,250,694,y,44,88,'#a5bdc1')
  # progressive cut lines through ingot; planes normal to ingot axis
  f=max(0,min(1,(y+88-428)/70))
  for j in range(1,15):
   x=250+j*29;line(d,(x,y+87),(x,y+87-155*f),C['teald'],2)
  rr(d,(220,y-126,721,y-94),6,C['teald']);arrow(d,(750,y-108),(750,y+22),C['coral'])
  label(d,470,156,'شمش و شبکه سیم');label(d,458,613,'غلتک‌ها و مسیر سیم',C['gold2'])
  if p>.82:
   q=smooth((p-.82)/.18);rr(d,(94,178,335,337),11,'#fffdf2','#b6d0ca',2)
   for n in range(4):disk(d,155+n*(24+13*q),252,40,52,5,'#b0cdd0',True)
   txt(d,(310,309),'ورقه‌های جدا',21,C['teal'],'ra')
 elif i==2:
  disk(d,447,370,276,115,30,'#9abfc1',True,True)
  # tool wheel tangent, and stylized edge magnified profile.
  disk(d,749,379,59,52,20,'#527d87');arrow(d,(838,382),(800,382))
  rr(d,(127,495,744,590),12,'#fffdf6','#c6d8d0')
  # enlarged edge before/after crosssection
  poly(d,[(164,529),(335,529),(335,572),(164,572)],'#a9c1c5',C['teald'])
  rr(d,(488,529,660,572),18,'#a5bec2',C['teald'],2)
  arrow(d,(356,550),(465,550),C['teal'])
  if p>.52:
   rr(d,(363,310,551,364),7,'#dce8dd',C['teal']);txt(d,(458,337),'DEMO 02',30,C['teald'],'mm',False)
   for j in range(14):
    x=363+j*13;line(d,(x,362),(x,365),C['gold2'],2)
   arrow(d,(581,249),(538,310),C['coral'])
  else:d.arc((171,255,723,485),200,333,fill='#f8fff5',width=6)
  label(d,462,191,'لبه و شناسه')
 elif i==3:
  # lower lapping plate and orbiting wafer carriers; upper plate above, lowered in time.
  disk(d,460,478,330,100,22,'#7899a1')
  disk(d,460,466,307,88,10,'#b9c7c4')
  for j in range(5):
   a=t*.6+j*math.tau/5;x=460+201*math.cos(a);y=462+55*math.sin(a)
   disk(d,x,y,67,24,7,'#c5a66b');disk(d,x,y-4,49,19,4,'#8bc0bf',True)
  disk(d,460,250+70*u,330,87,24,'#8bafb9')
  rr(d,(442,148,477,219+70*u),8,C['teald'])
  arrow(d,(151,216),(151,313),C['coral']);arrow(d,(759,350),(759,417),C['teal'])
  label(d,464,176,'صفحه بالا');label(d,473,592,'حامل ویفر و صفحه پایین')
 elif i==4:
  # explicit schematic damaged layer cross-section, fading to an even surface.
  rr(d,(118,227,814,515),11,'#e8f3e7','#a7c5bd',2)
  y=363;pts=[(151,y+12+8*math.sin(j*2.3)*(1-u)) for j in range(48)]
  pts=[(151+j*13.5, y+12+8*math.sin(j*2.3)*(1-u)) for j in range(48)]
  poly(d,pts+[(791,474),(151,474)],'#91b4bf',C['teald'],2)
  # damage zone exaggerated before; gradually disappearing
  for j in range(38):
   x=161+j*16.4;h=25+12*math.sin(j*1.7);a=(1-u)
   if a>.04:line(d,(x,y+18),(x+8,y+18+h*a), '#c47b60',max(1,round(4*a)))
  for j in range(20):
   x=169+j*31;y2=327-55*((t*.35+j*.13)%1);ell(d,(x,y2,x+5,y2+5),'#69bca6')
  label(d,464,180,'مقطع بزرگ‌نمایی‌شده');label(d,466,556,'برداشت آسیب زیرسطحی',C['teal'])
 elif i==5:
  disk(d,449,429,337,105,28,'#527c87');disk(d,449,412,310,93,10,'#85a9a9')
  # wafer disk and symbolic polishing pad; moving arcs indicate relative rotation.
  x=449+45*math.sin(t*1.6);disk(d,x,380,174,60,15,'#9fbfc3',True,True)
  disk(d,x,250+60*u,183,58,18,'#8bb8b4');rr(d,(x-23,144,x+23,214+60*u),8,C['teald'])
  arrow(d,(174,233),(174,303),C['coral'])
  for j in range(6):
   a=t*2+j*math.tau/6;xx=449+254*math.cos(a);yy=410+78*math.sin(a)
   ell(d,(xx-5,yy-3,xx+5,yy+3),C['gold'])
  # conceptual light reflection after polishing
  if p>.56:
   for k in range(5):line(d,(612+k*17,360),(663+k*18,299),'#e7c37f',3)
  label(d,544,167,'صفحه پرداخت');label(d,461,584,'سطح هموار و بازتاب آینه‌ای')
 elif i==6:
  # Final clean/rinse/dry: same polished wafer, explicit particle/residue removal
  disk(d,458,406,275,111,24,'#a6cbc5',True,True)
  rr(d,(412,165,502,229),9,'#6e9ca7',C['teald'])
  for n in range(9):
   x=420+n*9; line(d,(x,229),(300+n*40,350),'#377da5',3)
  for n in range(29):
   angle=n*2.4;rad=175*math.sqrt((n+.5)/29);xx=458+rad*math.cos(angle);yy=406+.34*rad*math.sin(angle)
   if n/29>u:ell(d,(xx-4,yy-4,xx+4,yy+4),C['coral'],C['gold2'],1)
  for n in range(8):
   q=(p*1.9+n*.13)%1;xx=458+(34+230*q)*math.cos(n*math.tau/8);yy=406+(14+85*q)*math.sin(n*math.tau/8)
   if p<.7:ell(d,(xx-5,yy-3,xx+5,yy+3),'#66b7d1')
  if p>.65:
   for k in range(4):
    y=313+23*k;arrow(d,(731,y),(835,y),C['teal'])
   for k in range(5):line(d,(340+k*20,418),(375+k*23,372),'#f6fff1',4)
  label(d,458,180,'شست‌وشوی نهایی')
  label(d,455,558,'جداسازی باقی‌مانده‌ها و خشک‌کردن')
 else:
  # inspection: wafer scan and independent cross section; no actual measured data.
  disk(d,307,378,195,81,18,'#a6cbc5',True,True)
  scan=119+376*((p*1.25)%1);yy=378;dx=scan-307;dy=math.sqrt(max(0,1-(dx/195)**2))*80
  line(d,(scan,yy-dy),(scan,yy+dy),C['gold2'],5)
  rr(d,(264,174,350,242),8,'#5d8391',C['teald']);line(d,(307,242),(scan,yy-dy),C['coral'],3)
  # stylized synthetic map to right, dynamic cross section as explanatory panel
  rr(d,(528,195,866,526),12,'#fffdf5','#b6d0ca',2);txt(d,(846,214),'نقشه نسبی فرضی',24,C['teald'],'ra')
  n=120;analytic=np.zeros((n,n,3),dtype=np.uint8);X,Y=np.meshgrid(np.linspace(-1,1,n),np.linspace(-1,1,n));R=X*X+Y*Y;z=np.clip(.55+.32*X-.23*Y+.10*np.sin(5*X+3*Y),0,1)
  lo=np.array((62,127,165));hi=np.array((234,170,82));rgb=np.asarray(lo[None,None,:]*(1-z[:,:,None])+hi[None,None,:]*z[:,:,None],dtype=np.uint8)
  rgb[R>1]=[255,253,245];am=Image.fromarray(rgb).resize((215,215),Image.Resampling.BICUBIC);im.paste(am,(589,259))
  d=ImageDraw.Draw(im);line(d,(589+215*p,258),(589+215*p,474),'#fffdf5',4)
  txt(d,(697,493),'نقشه آموزشی؛ بدون مقیاس صنعتی',17,C['muted'],'mm')
  label(d,307,549,'پویش سطح');label(d,472,176,'هندسه و سطح',C['gold2'])
 return im
def main():
 out=A/'wafer-finish-film.webm';poster=A/'wafer-finish-film-poster.jpg'
 frame(1,.63,9.1).save(poster,quality=91)
 cmd=['ffmpeg','-hide_banner','-loglevel','warning','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libvpx-vp9','-pix_fmt','yuv420p','-crf','28','-b:v','0','-deadline','good','-cpu-used','4','-row-mt','1',str(out)]
 pr=subprocess.Popen(cmd,stdin=subprocess.PIPE)
 for j in range(round(TOTAL*FPS)):
  t=j/FPS;tt=t;i=0
  while i<len(DURS)-1 and tt>=DURS[i]:tt-=DURS[i];i+=1
  im=frame(i,tt/DURS[i],t);pr.stdin.write(im.tobytes())
  if j%120==0:print('frame',j,flush=True)
 pr.stdin.close()
 if pr.wait():raise SystemExit('encoding failed')
 print('wrote',out,TOTAL,flush=True)
if __name__=='__main__':main()
