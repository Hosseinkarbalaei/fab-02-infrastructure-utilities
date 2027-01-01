#!/usr/bin/env python3
"""Original, silent Fab Atlas metrology explainer. No source images/footage.
Scientific reference: Ye et al., Photonics 12(9), 835 (2025), Sec 2, 3, 5, Table 2.
https://doi.org/10.3390/photonics12090835
The near-normal-incidence synthetic intensity I=(1+cos(4*pi*h/lambda+phi0))/2
is an illustrative idealization, NOT the paper's oblique experimental reconstruction.
Synthetic surface and measured table are never mixed; no manufacturing recipe.
Run: python interferometry-motion.py /path/Vazirmatn.ttf [--preview]
Requires Pillow with libraqm, NumPy and FFmpeg with libvpx-vp9.
"""
import math,sys,os,subprocess,json,hashlib
from pathlib import Path
from functools import lru_cache
import numpy as np
from PIL import Image,ImageDraw,ImageFont
W,H=1280,720
D=Path(__file__).resolve().parent
FONT=Path(sys.argv[1]); LATIN='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
@lru_cache(maxsize=60)
def font(size,weight=500):
 f=ImageFont.truetype(str(FONT),size)
 try:f.set_variation_by_axes([weight])
 except Exception:pass
 return f
@lru_cache(maxsize=20)
def latin(size):return ImageFont.truetype(LATIN,size)
INK='#183147'; MUTED='#426074'; TEAL='#106E74'; PURPLE='#71509D'; GOLD='#9D5E0C'; BLUE='#246DA0'; BG='#F2F8F7'; PALE='#DBEDEB'; WHITE='#FFFFFF'
PHASES=[(0,5,'نخست، یک فاصلهٔ نوری','AIR-GAP INTERFEROMETER',TEAL,['مرجع تخت و سطح ویفر، شکاف هوایی باریکی می‌سازند.','نور بازتابیده از دو مرز با هم ترکیب می‌شود؛ اختلاف ارتفاع، اختلاف فاز ایجاد می‌کند.'],'هندسهٔ شماتیک؛ فاصله‌ها بزرگ‌نمایی شده‌اند.'),(5,10,'ارتفاع به الگوی نوارها تبدیل می‌شود','SYNTHETIC FRINGES',BLUE,['در مدل سادهٔ تابش عمود، اختلاف فاز با ارتفاع متناسب است.','یک میدان ارتفاع فرضی نوار می‌سازد؛ تغییر فاز مرجع، نوارها را جابه‌جا می‌کند.'],'دادهٔ مصنوعی، نه تصویر تداخل‌سنج واقعی.'),(10,15,'از نوارها تا نقشهٔ ارتفاع','RECONSTRUCTION',PURPLE,['لبه و مرکز نوارها استخراج می‌شوند؛ تعیین مرتبهٔ نوار و کالیبراسیون ضروری است.','در الگوریتم پژوهش، نقاط ارتفاع و برازش سطح، نقشهٔ پیوسته می‌سازند.'],'ارتفاع از شدت تنها یکتا نیست؛ بازسازی نیازمند اطلاعات اضافی است.'),(15,21,'پژوهش واقعی: مقایسهٔ دو ابزار','MEASURED RESULTS · 2025',GOLD,['نمونهٔ ۴ اینچی، ده بار اندازه‌گیری شد. اعداد زیر از جدول ۲ مقاله هستند.','بیشترین اختلاف نسبی گزارش‌شده در جدول چهارشاخصی، ۲٫۰۷٪ است.'],'واحد µm؛ Bow علامت‌دار است.'),(21,26,'مرز میان نتیجه و ادعا','LIMITS & CALIBRATION',TEAL,['دو نمونهٔ ۲ و ۴ اینچی بررسی شدند؛ مقیاس ارتفاع با همان ابزار Tropel کالیبره شد.','نتیجه، مقایسهٔ پژوهشی در همین شرایط است؛ نه اثبات دقت مطلق مستقل یا صلاحیت ویفر صنعتی.'],'مشخصات پذیرش باید جداگانه تعیین شوند.')]

def shape(x,y):return 0.86*(x*x+y*y)+0.30*(x*x-y*y)+0.32*x-0.16*y-0.4

def blend(a,b,t):return max(0,min(1,t))*b+(1-max(0,min(1,t)))*a

def txt(d,x,y,t,size=22,weight=550,color=INK,anchor='ra',rtl=True):
 d.text((x,y),t,fill=color,font=font(size,weight) if rtl else latin(size),anchor=anchor,direction='rtl' if rtl else 'ltr',language='fa' if rtl else 'en')
def wrapped(d,x,y,t,size=23,width=350,weight=550,color=INK):
 words=t.split();lines=[];cur=''
 for word in words:
  nxt=(cur+' '+word).strip()
  if d.textlength(nxt,font=font(size,weight),direction='rtl',language='fa')>width and cur:lines.append(cur);cur=word
  else:cur=nxt
 if cur:lines.append(cur)
 for line in lines:txt(d,x,y,line,size,weight,color);y+=int(size*1.65)
 return y

def roundbox(d,xy,fill=WHITE,outline='#BCD8D8',r=14,w=2):d.rounded_rectangle(xy,r,fill,outline,width=w)
def arrow(d,a,b,color,w=4):
 d.line([a,b],fill=color,width=w);ang=math.atan2(b[1]-a[1],b[0]-a[0]);pts=[b,(b[0]-12*math.cos(ang-.45),b[1]-12*math.sin(ang-.45)),(b[0]-12*math.cos(ang+.45),b[1]-12*math.sin(ang+.45))];d.polygon(pts,fill=color)
def finite(t):return min(1,max(0,t))
def ease(t):t=finite(t);return t*t*(3-2*t)

def mapcolor(v):
 # 5-stop scientific color scale, blue to teal to yellow.
 stops=np.array([[43,78,141],[62,142,167],[107,191,171],[230,209,121],[200,118,69]],dtype=float)
 u=np.clip(v,0,1)*4;i=np.minimum(3,np.floor(u).astype(int));f=u-i
 return (stops[i]*(1-f[...,None])+stops[i+1]*f[...,None]).astype('uint8')
N=360; xx,yy=np.meshgrid(np.linspace(-1,1,N),np.linspace(-1,1,N));mask=xx*xx+yy*yy<=1;hh=shape(xx,yy);wavelength=.635; hmin=float(hh[mask].min());hmax=float(hh[mask].max())

def disk_map(mode,phase=0):
 field=(1+np.cos(4*np.pi*hh/wavelength+phase))/2
 if mode=='fringe':
  lo=np.array([28,53,79]);hi=np.array([226,244,225]);colors=(lo+(hi-lo)*field[...,None]).astype('uint8')
 elif mode=='order':
  base=mapcolor((hh-hmin)/(hmax-hmin)); contour=np.abs(np.sin(2*np.pi*hh/wavelength))<.045; colors=np.where(contour[...,None],np.array([28,45,65]),base)
 else:colors=mapcolor((hh-hmin)/(hmax-hmin))
 alpha=np.where(mask,255,0).astype('uint8');return Image.fromarray(np.dstack([colors,alpha]).astype('uint8'),'RGBA')

def surface3d(d,rect,t,amp=1):
 x0,y0,x1,y1=rect;cx=(x0+x1)/2;cy=(y0+y1)/2+13;az=-.63+.22*math.sin(t*.65);ca,sa=math.cos(az),math.sin(az);scale=min((x1-x0)/2.55,(y1-y0)/1.58)
 def pr(x,y,z):
  u=x*ca-y*sa;v=x*sa+y*ca
  return (cx+scale*u,cy+scale*(.51*v-.65*z))
 # base disc perimeter; height exaggeration for legibility.
 d.polygon([pr(math.cos(a),math.sin(a),-.55) for a in np.linspace(0,2*math.pi,100)],fill='#D4E2EB',outline='#8CA4B6')
 d.line([pr(math.cos(a),math.sin(a),-.55) for a in np.linspace(0,2*math.pi,101)],fill='#6D8DA7',width=2)
 faces=[];step=.055
 for x in np.arange(-1,1,step):
  for y in np.arange(-1,1,step):
   xy=[(x,y),(x+step,y),(x+step,y+step),(x,y+step)]
   if any(a*a+b*b>1.005 for a,b in xy):continue
   z=shape(x+step/2,y+step/2);v=(x+step/2)*sa+(y+step/2)*ca
   c=mapcolor(np.array((z-hmin)/(hmax-hmin)));faces.append((v,[pr(a,b,amp*.55*shape(a,b)) for a,b in xy],tuple(c)))
 for _,p,c in sorted(faces,key=lambda x:x[0]):d.polygon(p,fill=c,outline=tuple(max(0,int(k*.89)) for k in c))
 # some vertical contour markers, geometric illustration only
 for r in [.4,.75]:
  pts=[pr(r*math.cos(a),r*math.sin(a),amp*.55*shape(r*math.cos(a),r*math.sin(a))+.007) for a in np.linspace(0,2*math.pi,80)];d.line(pts,fill='#EAF5F5',width=1)
 txt(d,x0+12,y0+5,'SYNTHETIC · HEIGHT EXAGGERATED',14,650,MUTED,'la',False)

def frame(t):
 idx=next((i for i,p in enumerate(PHASES) if p[0]<=t<p[1]),len(PHASES)-1);a,b,title,en,accent,paras,take=PHASES[idx];u=(t-a)/(b-a)
 im=Image.new('RGB',(W,H),BG);d=ImageDraw.Draw(im)
 for y in range(H):
  mix=y/H; d.line((0,y,W,y),fill=(int(248-12*mix),int(252-4*mix),int(250-4*mix)))
 d.rounded_rectangle((38,25,370,65),20,fill=accent);txt(d,55,34,'FAB ATLAS / 02 · MOTION STUDY',17,650,WHITE,'la',False)
 txt(d,1242,26,'مهندسی ویفر | اندازه‌گیری سطح',19,650,accent);txt(d,1242,77,title,43,800,INK);txt(d,40,118,en,19,650,MUTED,'la',False)
 d.line((38,160,1242,160),fill='#C0D9D9',width=2);roundbox(d,(38,179,806,615),'#F8FCFD','#BCD5DD');roundbox(d,(830,179,1242,615),'#FFFFFF','#C5D9DF');
 txt(d,1212,203,f'مرحلهٔ {str(idx+1).translate(str.maketrans("12345","۱۲۳۴۵"))} از ۵',16,700,accent)
 y=251
 for p in paras:
  y0=y;y=wrapped(d,1210,y,p,24,344,560,INK)+24; d.rounded_rectangle((1222,y0+2,1226,y-24),2,fill=accent)
 d.line((850,518,1215,518),fill='#D0DEE2',width=2);wrapped(d,1210,537,take,19,351,690,accent)
 if idx==0:
  # cross-section of two reflective surfaces and simplified near-normal optical paths
  d.rounded_rectangle((104,275,738,321),9,fill='#C7DEE7',outline='#719CB6',width=2)
  d.rounded_rectangle((104,450,738,514),9,fill='#7B9EAC',outline='#466D83',width=2)
  points=[(104,450),(180,447),(245,441),(320,436),(410,429),(490,419),(570,414),(655,420),(738,435)]
  d.polygon(points+[(738,510),(104,510)],fill='#8B9FAE',outline='#4D7189');d.line(points,fill='#375F77',width=4)
  txt(d,721,288,'مرجع تخت اپتیکی',23,670,INK);txt(d,719,473,'سطح ویفر',23,670,'#FFFFFF')
  # reflected ray from reference and lower wafer (thick gap exaggerated)
  rr=260; hit=(rr+53,319); wp=(rr+93,438); out=(rr+140,319)
  arrow(d,(rr-20,207),hit,'#C65429',5);arrow(d,hit,(rr+100,220),'#C65429',4)
  # partial transmission and second reflection separate explanatory paths
  d.line([hit,wp,out],fill='#258C91',width=6);arrow(d,out,(rr+185,218),'#258C91',5)
  p=finite(u*1.5); T=((u*4)%1)
  for start,end in [((rr-20,207),hit),(hit,wp),(wp,out),(out,(rr+185,218))]:
   px=blend(start[0],end[0],T); py=blend(start[1],end[1],T);d.ellipse((px-5,py-5,px+5,py+5),fill='#F5A85F',outline='#A75C29')
  arrow(d,(633,331),(633,409),'#9D5E0C',3);arrow(d,(633,409),(633,331),'#9D5E0C',3);txt(d,612,357,'شکاف هوا',19,650,GOLD)
  txt(d,120,542,'بازتاب مرجع',19,630,'#C65429','la');txt(d,395,542,'بازتاب ویفر',19,630,TEAL,'la');txt(d,420,580,'شماتیک آموزشی نزدیک به تابش عمود',18,650,MUTED,'ma')
 elif idx==1:
  # same synthetic surface displayed as a 3D height field and optical fringes
  surface3d(d,(64,214,430,514),t,amp=1)
  mapim=disk_map('fringe',phase=2*math.pi*ease(u)).resize((312,312),Image.Resampling.LANCZOS);im.paste(mapim,(452,221),mapim);d=ImageDraw.Draw(im)
  arrow(d,(416,380),(450,380),TEAL,4)
  txt(d,240,527,'شکل فرضی ویفر',20,680,INK,'ma');txt(d,608,544,'الگوی تداخل مصنوعی',20,680,INK,'ma')
  txt(d,422,579,'I = (1 + cos(4πh/λ + φ₀))/2',21,650,TEAL,'ma',False)
 elif idx==2:
  q=ease(u); mapim=disk_map('order' if q>.25 else 'fringe').resize((300,300),Image.Resampling.LANCZOS);im.paste(mapim,(70,226),mapim);d=ImageDraw.Draw(im)
  surface3d(d,(425,215,780,520),t,amp=.35+.65*q);arrow(d,(374,380),(426,380),PURPLE,4)
  txt(d,220,537,'ترتیب نوار و نقاط ارتفاع',19,680,INK,'ma');txt(d,594,537,'سطح بازسازی‌شدهٔ فرضی',19,680,INK,'ma');txt(d,422,580,'جهت و مرتبهٔ فاز باید مستقل تعیین شود',19,680,PURPLE,'ma')
 elif idx==3:
  rows=[('BOW',-10.350,-10.256),('WARP',14.570,14.818),('TTV',8.816,9.003)]
  for i,(label,proposed,ref) in enumerate(rows):
   py=270+i*98; txt(d,65,py-24,label,18,650,INK,'la',False)
   zx=371; sc=19; d.line((zx,py-40,zx,py+46),fill='#7499AD',width=2)
   for j,(v,c) in enumerate([(proposed,TEAL),(ref,'#A1723F')]):
    length=v*sc*ease(u*2);x0=min(zx,zx+length);x1=max(zx,zx+length);d.rounded_rectangle((x0,py+j*29,x1,py+23+j*29),5,fill=c); s=f'{v:.3f}';tx=(x0-8 if v<0 else x1+8);txt(d,tx,py+j*29+3,s,17,650,TEAL if j==0 else '#80521B','ra' if v<0 else 'la',False)
  d.rectangle((88,205,105,222),fill=TEAL);txt(d,115,201,'روش پیشنهادی',19,650,TEAL,'la');d.rectangle((440,205,457,222),fill='#A1723F');txt(d,465,201,'Tropel (مرجع)',19,650,'#7B562B','la');
  for v in [-10,0,5,10,15]:
   x=371+19*v; d.line((x,541,x,548),fill='#7895A5',width=2); txt(d,x,552,str(v),15,500,MUTED,'ma',False)
  d.line((181,541,656,541),fill='#7895A5',width=2);txt(d,421,580,'Ye et al. (2025) · Table 2 · µm',19,650,MUTED,'ma',False)
 else:
  # clean model/measurement separation and evidence size
  for k,(xc,rad,lab,siz) in enumerate([(230,75,'نمونهٔ ۲ اینچی',2),(579,150,'نمونهٔ ۴ اینچی',4)]):
   r=rad*ease(u*1.8);d.ellipse((xc-r,375-r*.63,xc+r,375+r*.63),fill=('#CBE4E7' if k==0 else '#E4D5F0'),outline=accent,width=3)
   if r>25:
    for z in np.linspace(-.75,.75,7):
     yy=375+z*r*.63;hh=math.sqrt(max(0,1-z*z))*r;d.line((xc-hh,yy,xc+hh,yy),fill='#88AFB4',width=2)
   txt(d,xc,530,lab,24,700,INK,'ma')
  txt(d,421,223,'۲ اندازه، ۱۰ تکرار برای هر نمونه',25,750,accent,'ma');txt(d,421,580,'مقایسه با ابزار مرجع؛ نه استاندارد پذیرش',21,720,accent,'ma')
 # stable timeline and source footer, no accidental animated clutter.
 names=['شکاف','نوار','بازسازی','داده','محدودیت']; left=38;gap=10;wid=(1204-4*gap)/5
 for i,(aa,bb,_,_,c,_,_) in enumerate(PHASES):
  x=left+i*(wid+gap);d.rounded_rectangle((x,639,x+wid,647),4,fill='#C6DCDC');frac=1 if t>=bb else finite((t-aa)/(bb-aa));
  if frac>0:d.rounded_rectangle((x,639,x+wid*frac,647),4,fill=c)
  txt(d,x+wid/2,654,names[i],17,630,INK if idx==i else MUTED,'ma')
 txt(d,1241,690,'Ye et al., Photonics 2025, 12, 835 · doi:10.3390/photonics12090835',15,500,MUTED,'ra',False);txt(d,39,688,f'{int(t):02d} / 26 s',15,650,MUTED,'la',False)
 return im

def verify():
 # Independent invariants: period in h lambda/2; normalized intensity and actual relative errors.
 a=np.linspace(-2,2,10001);intensity=lambda h:(1+np.cos(4*np.pi*h/wavelength))/2
 err=float(np.max(np.abs(intensity(a)-intensity(a+wavelength/2))));assert err<1e-12
 assert np.min(intensity(a))>=0 and np.max(intensity(a))<=1
 vals=[(-10.350,-10.256),(14.570,14.818),(8.816,9.003),(14.652,14.810)];deviations=[abs(v-r) for v,r in vals];relative=[100*abs(v-r)/abs(r) for v,r in vals];assert abs(max(relative)-2.0771)<.001
 return {'period_max_error':err,'synthetic_points':len(a),'published_data_table2':vals,'calculated_absolute_deviations_um':deviations,'calculated_relative_deviations_pct':relative,'reported_max_relative_pct':2.07,'note':'Published rounded percentage retained; recomputed from displayed values differs in last decimal.'}
if __name__=='__main__':
 print(json.dumps(verify(),ensure_ascii=False));
 if '--preview' in sys.argv:
  for i,t in enumerate([2.5,7.5,12.5,19.5,24.5]):frame(t).save(D/f'preview-{i+1}.jpg',quality=92)
  sys.exit(0)
 fps=24; out=D/'interferometry-motion.webm'; p=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(fps),'-i','-','-an','-c:v','libvpx-vp9','-b:v','0','-crf','27','-cpu-used','4','-pix_fmt','yuv420p',str(out)],stdin=subprocess.PIPE)
 for j in range(26*fps):
  p.stdin.write(frame(j/fps).tobytes())
  if j%120==0:print(j, '/',26*fps,flush=True)
 p.stdin.close(); assert p.wait()==0
 frame(8).save(D/'interferometry-poster.jpg',quality=94);(D/'verification.json').write_text(json.dumps(verify(),indent=2));print(out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
