// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · sombreadores del mundo: edificios (todas las superficies duras), vegetación, mar y objetos móviles.
'use strict';
const GLSL_SUPERFICIE = `
// Pinta una superficie según su estilo. uv en metros desde la esquina de la cara; tam = ancho y alto de la cara.
vec3 gAlb,gEmi; float gEsp,gMoj=0.; vec3 gN;
float raya(float x,float a,float b,float w){ return smoothstep(a-w,a+w,x)-smoothstep(b-w,b+w,x); }
float caja(vec2 p,vec4 r,vec2 w){ return raya(p.x,r.x,r.z,w.x)*raya(p.y,r.y,r.w,w.y); }
vec3 luzVentana(float h){ if(uNeon>0.){ if(h>.90) return vec3(.95,.22,.72); if(h>.78) return vec3(.22,.66,1.); } return h<.75?vec3(1.,.571,.227):h<.95?vec3(1.,.87,.71):vec3(.34,.61,1.); }
// interiores de verdad (modelos/salas.js, hechos con blender/scripts/salas.py): 4 × 3 × 4 m vistos desde 4 m delante del cristal
uniform mediump sampler2DArray tSalas; uniform float uSalas; float gOfi=0.,gTie=0.;
vec3 sala(vec2 p,vec2 c,vec3 v,vec3 h,float enc,float dist){
  vec3 k=vec3(4./c.x,3./c.y,1.); k.z=.5*(k.x+k.y); vec3 o=vec3(p*k.xy,0.), d=vec3(v.xy*k.xy,max(v.z,.05)*k.z); if(h.x>.5){ o.x=4.-o.x; d.x=-d.x; }
  vec3 t=(step(0.,d)*vec3(4.,3.,4.)-o)/(d+vec3(1e-4)*sign(d+1e-6)); vec3 q=o+d*min(t.x,min(t.y,t.z)); float f=4./(4.+q.z);
  vec2 u=vec2(.5+(q.x-2.)*f*.25,.5+(q.y-1.5)*f/3.); float n=gTie>.5?floor(h.y*7.99):gOfi>.5?12.+step(.5,h.y):8.+floor(h.y*3.99);
  vec3 a=textureLod(tSalas,vec3(u.x,1.-u.y,n),log2(max(1.,dist*.05))).rgb; a*=a;
  return enc>0.?a*(gTie>.5?.62+.5*(1.-smoothstep(.3,.66,uVent)):1.35):(a*.5+.02)*vec3(.09,.11,.16);
}
// habitación falsa detrás del cristal: da fondo a las ventanas cercanas
vec3 cuartoLiso(vec2 p,vec2 c,vec3 v,vec3 h,float enc){
  vec3 d=vec3(v.x,v.y,max(v.z,.05)), o=vec3(p,0.); vec3 b=vec3(c,3.2+h.x*2.);
  vec3 t=(step(0.,d)*b-o)/(d+vec3(1e-4)*sign(d+1e-6)); float m=min(t.x,min(t.y,t.z)); vec3 q=o+d*m;
  float s=m==t.z?1.:m==t.x?.72:(d.y>0.?1.25:.42);
  vec3 pared=mix(vec3(.82,.62,.42),vec3(.45,.5,.55),step(.6,h.y)); pared=mix(pared,vec3(.75,.35,.22),step(.85,h.y));
  float mueble=m==t.z?step(q.y/c.y,.34+.2*step(.5,fract(q.x*.7+h.z*4.)))*.5:0.;
  float l=1./(1.+.16*dot(q-vec3(c*.5,b.z*.45),q-vec3(c*.5,b.z*.45)));
  return pared*s*(1.-mueble)*(enc>0.?l*2.6*luzVentana(h.z):vec3(.05,.055,.075));
}
vec3 cuarto(vec2 p,vec2 c,vec3 v,vec3 h,float enc,float dist){ vec3 r; if(uSalas>.5) r=sala(p,c,v,h,enc,dist); else r=cuartoLiso(p,c,v,h,enc); return r; }
// una ventana encendida vista de lejos no es un rectángulo liso (v20261223z9): persiana a media altura en casi la mitad, más luz arriba
// (la lámpara), una franja de muebles abajo y, en algunas, cortinas a los lados
float ventanaLejos(vec2 u,vec3 h){
  // los bordes se funden con el ancho del píxel (v20261223z18): con step(), de lejos hacían aguas al moverse la cámara
  float w=clamp(fwidth(u.y)*1.5,.004,.5), per=h.x>.55?.25+.4*h.y:0., k=(.72+.42*u.y)*mix(1.,.30,smoothstep(1.-per-w,1.-per+w,u.y)*step(.001,per));
  float e=.20+.10*sin(u.x*7.+h.z*31.)+.06*step(.5,fract(u.x*3.+h.y*5.)); k*=mix(1.,.55,1.-smoothstep(e-w,e+w,u.y));
  if(h.y>.68) k*=.55+.45*smoothstep(.50,.30,abs(u.x-.5));
  return k;
}
void cristal(vec2 p,vec2 c,vec2 id,float sem,vec3 vl,vec3 V,vec3 n,float dist,float y,float sh,float m,vec3 marco){
  // p: posición en la celda; c: tamaño de la celda; m: cuánto cristal hay aquí
  vec3 h=azar3(id+sem*97.), hp=azar3(vec2(id.y*3.1,sem*131.));
  // por plantas: unas a oscuras, alguna encendida entera y el resto a medias y por parejas. De noche quedan en torno al 40 %
  float pl=hp.x<.28?.04:hp.x>.84?.86:.44, gr=azar3(vec2(floor(id.x*.5)*1.7,id.y)+sem*53.).x;
  pl+=.22*(1.-smoothstep(8.,16.,y));                                 // las tres primeras plantas, algo más encendidas
  float turno=floor(uRelojVent.x/mix(40.,90.,h.y)+hp.z);
  float dado=fract((h.y<.6?gr:h.x)+turno*.618034);
  float enc=step(dado,pl*uRelojVent.y*1.56), bri=mix(1.,.42+.95*h.x/max(pl,.2)*.5+.35*hp.y,enc);
  vec3 r=reflect(V,n); r.y=abs(r.y)+.01;
  float tapa=smoothstep(-6.,46.,y+r.y*70.);                          // abajo, el reflejo ve la acera de enfrente
  vec3 ref=mix(uAmbC*.34+uHorizonte*.05,cielo(normalize(r)),tapa);
  float fr=.16+.84*pow(1.-clamp(-dot(V,n),0.,1.),3.5);
  vec3 lj=luzVentana(h.z)*enc*.95*ventanaLejos(clamp(p/c,0.,1.),h)*1.18+vec3(.02,.022,.03);
  vec3 q=dist<INTERIOR?mix(cuarto(p,c,vl,h,enc,dist),lj,smoothstep(INTERIOR*.55,INTERIOR,dist)):lj;  q*=clamp(bri,.4,1.35);
  q=mix(q*1.7,ref*(.62+.3*fr),clamp(fr*.9+(1.-enc)*.3,0.,1.));
  q+=uHalo*pow(max(0.,dot(normalize(r+(h-.5)*.02),uSol)),420.)*9.*tapa*step(.0,uSol.y+.05);
  gAlb=mix(marco,vec3(.02),m); gEmi=q*m; gEsp=m;
}
// suelo mojado: el cielo y los rótulos se estiran hacia quien mira; en los charcos, casi espejo
vec3 mojado(vec3 p,vec3 V,float D,out float ch){
  ch=0.; if(uMojado<=0.) return vec3(0.);
  float a=texture2D(uRuido,p.xz*.031).g, b=texture2D(uRuido,p.xz*.0083+.4).r; ch=smoothstep(.47,.58,a*.25+b*.75)*uMojado;
  float cerca=1.-smoothstep(25.,90.,D); vec2 on=(texture2D(uRuido,p.xz*.35+uT*.02*(1.-uQuieto)).gb-.5)*mix(.05,.02,ch)*cerca;
  vec3 r=normalize(reflect(V,normalize(vec3(on.x,1.,on.y)))); r.y=max(r.y,.045); vec2 q=r.xz/r.y;
  vec3 s=vec3(0.); float w=0.; for(int i=0;i<5;i++){ float h=1.4+float(i)*2.1; vec2 x=q*h; float l=length(x); float k=exp(-l*.035); vec3 g=texture2D(tNeon,(p.xz+x-uCalleM.xy)*uCalleM.zw,.6+l*.02).rgb; s+=g*g*k; w+=1.; }
  float F=mix(.10,.92,pow(1.-clamp(r.y,0.,1.),3.));
  vec2 t=texture2D(tCalle,(p.xz+q*3.6-uCalleM.xy)*uCalleM.zw).rg; vec3 fa=(t.r*vec3(1.,.584,.254)*1.5+t.g*vec3(1.,.768,.479)*1.1)*smoothstep(.35,.62,uVent);
  return (s/w*2.6*uNeon+fa*.5+min(cielo(r),vec3(1.2))*.55)*F*mix(.42,1.,ch)*uMojado;
}
// tubos de color en las fachadas: cornisa, esquina y, en las torres, alguna planta entera
vec3 tubos(int e,vec2 uv,vec2 tam,float sem,vec3 p,vec2 w,float D){
  if(uNeon<=0.||tam.y<7.||tam.x<6.) return vec3(0.);
  vec3 c=texture2D(tBarrio,(p.xz+vec2(700.,640.))/vec2(1408.,1280.)).rgb, h=azar3(vec2(sem*313.,7.)); c=mix(c,c.brg,step(.72,h.y)*.7); float l=0.;
  float g=.07; vec2 W=w*.8+.012;
  if(h.x<.55) l=raya(uv.y,tam.y-.95-g,tam.y-.95+g,W.y);
  if(h.z<.34) l=max(l,raya(uv.x,.5-g,.5+g,W.x)*step(5.,uv.y)*step(uv.y,tam.y-1.));
  if(tam.y>32.){ float a=14.4+floor(h.y*3.)*3.6, f=mod(uv.y,a); l=max(l,raya(f,a-.3-g,a-.3+g,W.y)*step(6.,uv.y)*(.35+.65*step(.4,azar1(vec2(floor(uv.y/a),sem*71.))))); }
  return c*l*1.45*uNeon;
}
void superficie(int e,vec3 col,float sem,float brillo,vec2 uv,vec2 tam,vec3 p,vec3 n,vec3 V,float dist,float sh){
  gAlb=col; gEmi=vec3(0.); gEsp=0.; gN=n;
  vec4 ru=texture2D(uRuido,(abs(n.y)>.6?p.xz:vec2(p.x+p.z,p.y))*.021); float gr=ru.a-.5;
  vec2 w=max(fwidth(uv),vec2(1e-4)); float lejos=smoothstep(.25,1.1,max(w.x,w.y));    // celdas menores que un píxel: color medio
  vec3 T=abs(n.x)>abs(n.z)?vec3(0.,0.,1.):vec3(1.,0.,0.);
  // uv.x crece hacia T en unas caras y al revés en otras: sin este signo, lo de detrás del cristal se estiraba en franjas de cerca (Raül, v20261223t)
  float sT=dot(dFdx(p),T)*dFdx(uv.x)+dot(dFdy(p),T)*dFdy(uv.x)<0.?-1.:1.; vec3 vl=vec3(dot(V,T)*sT,V.y,-dot(V,n));
  if(e==7){ gAlb=col*.2; gEmi=col*brillo*(abs(n.y)>.5?.6:1.); return; }
  if(e==0){ gAlb*=.95+.12*ru.r+gr*.02; return; }
  if(e==14){ // calzada
    float m=texture2D(uRuido,p.xz*.0061).r; gAlb=vec3(.074,.092,.126)*(.86+.3*m+gr*.07);
    float j=texture2D(uRuido,p.xz*.047).g; gAlb*=1.-.22*smoothstep(.66,.72,j);
    vec3 r=reflect(V,vec3(0.,1.,0.)); r.xz+=(ru.gb-.5)*.07; float paseo=smoothstep(24.,20.,abs(p.z));
    float a=max(0.,dot(normalize(vec3(r.x,max(.1,uSol.y),r.z)),uSol)), f=pow(1.-clamp(r.y,0.,1.),5.);
    gEmi=mix(uHorizonte,uHalo,.5)*pow(a,60.)*(.25+.75*f)*.62*paseo*(.55+.6*m)*(.4+.6*sh)+cielo(normalize(r))*f*.16*(.35+.65*paseo); return; }
  if(e==9||e==10){
    if(n.y<.5){ gAlb=vec3(.68,.55,.43)*.8; return; }
    vec2 b=min(uv,tam-uv); float borde=min(b.x,b.y);
    if(e==9){ vec2 g=abs(fract(p.xz*.5)-.5); float j=(1.-smoothstep(.0,.03+w.x,min(g.x,g.y)))*(1.-lejos); vec3 h=azar3(floor(p.xz*.5));
      gAlb=col*(.88+.14*h.x*(1.-lejos)+gr*.03)*(1.-.28*j); gAlb=mix(gAlb,vec3(.686,.552,.434),1.-smoothstep(.28,.32+w.x,borde)); }
    else { // paseo: abanicos de marea, grandes y montados como escamas, abiertos hacia el oeste
      const float R=5.6; vec2 q=p.xz; float d=0., id=0.; float c0=floor(q.x/(R*.5));
      for(int k=2;k>=-1;k--){ float c=c0+float(k), z=q.y-mod(c,2.)*R; z-=floor(z/(2.*R)+.5)*2.*R; float l=length(vec2(q.x-c*R*.5,z)); if(l<R){ d=l; id=c; break; } }
      float W=length(fwidth(q))*.7+.02, b=d/R*4.; float o=smoothstep(-W,W,(abs(fract(b)-.5)-.24)*R*.25); o=mix(o,.52,smoothstep(.5,1.6,W)); o=mix(1.,o,smoothstep(0.,.12+W,R-d)); o*=.92+.08*step(.5,fract(id*.5));
      gAlb=mix(vec3(.485,.270,.168),vec3(.807,.723,.546),o)*(.86+.2*ru.r+gr*.03); gAlb=mix(gAlb,vec3(.8,.7,.55),1.-smoothstep(.4,.45+w.x,borde));
      vec3 r=reflect(V,vec3(0.,1.,0.)); float a=max(0.,dot(normalize(vec3(r.x,max(.1,uSol.y),r.z)),uSol)); gEmi=uHalo*pow(a,44.)*pow(1.-clamp(r.y,0.,1.),4.)*(.16+.2*o)*(.4+.6*sh); }
    return; }
  if(e==15){ float a=texture2D(uRuido,p.xz*.09+p.y*.05).g, b=texture2D(uRuido,p.xz*.23).g; gAlb=vec3(.30,.24,.21)*(.45+.9*a*b*2.); gAlb=mix(gAlb,vec3(.10,.13,.13),smoothstep(-.9,-1.7,p.y)); gAlb=mix(gAlb,vec3(.75,.85,.82),smoothstep(.10,.0,abs(p.y+1.93+.12*(a-.5)))*.7); return; }
  if(e==12){ vec2 q=n.y>.5?p.xz:vec2(p.x+p.z,p.y); float f=fract(q.x*3.2); gAlb*=(.8+.3*azar1(vec2(floor(q.x*3.2),floor(q.y*.3+floor(q.x*3.2)*.37))))*(1.-.4*(1.-smoothstep(0.,.08,f))*(1.-lejos)); return; }
  if(e==13){ float a=texture2D(uRuido,p.xz*.31+p.y*.17).g,b=texture2D(uRuido,p.xz*.9+p.y*.6).b; gAlb=col*(.45+1.1*a*.9+.5*(b-.5)); gN=normalize(n+(texture2D(uRuido,p.xz*.7+p.y*.4).gbr-.5)*.9); return; }
  if(e==6){ // teja
    if(n.y<.3){ gAlb=vec3(.82,.72,.58)*.8; return; }
    float f=uv.y*2.6, c=uv.x*2.9; float k=1.-lejos; gAlb=col*(.82+.3*azar1(vec2(floor(c),floor(f)))*k+.15*(1.-k)+.16*(ru.r-.5));
    gAlb*=1.-.42*k*(1.-smoothstep(0.,.35,fract(f))); gAlb*=1.-.3*k*abs(fract(c)-.5)*2.; gAlb=mix(gAlb,vec3(.8,.55,.38),smoothstep(tam.y-.35,tam.y-.2,uv.y)); return; }
  if(e==8&&uNeon>0.){ // invernadero: zócalo, perfiles, cristales sucios y, dentro, bancales con lámparas de cultivo
    float se=azar1(vec2(sem*91.,3.)), al=max(tam.y,3.6); vec3 lu=mix(vec3(1.,.50,.20),vec3(.90,.26,.62),step(.66,se)*.75)*(.45+.55*uVent), c=lu*.05+vec3(.012,.016,.022); vec2 cel; float hi;
    if(abs(n.y)<.5){
      vec3 d=vec3(vl.xy,1.)/max(vl.z,.14); d.xy=clamp(d.xy*max(vl.z,.14)/max(vl.z,.14),-7.,7.); c+=lu*.13*smoothstep(0.,al,uv.y);
      // tres filas de bancales, de la del fondo a la de delante: mesa, macetas, plantas con su silueta y fruto, y encima la lámpara colgada
      for(int i=2;i>=0;i--){ float k=float(i), z=.7+k*1.6, luz=1.-.24*k; vec2 s=uv+d.xy*z, ws=w*(1.+z*.25); float by=.78, pz=.44+.07*k;
        float seg=step(.22,fract(s.x/2.4+k*.31)), bar=raya(s.y,al-.97,al-.89,.008+ws.y)*seg;
        { float fs=fract(s.x/2.4+k*.31); c+=lu*.06*luz*smoothstep(.22,.42,fs)*smoothstep(1.,.8,fs)*smoothstep(al-2.8,al-.97,s.y)*smoothstep(al-.9,al-1.02,s.y); }                                   // el haz bajo la lámpara
        c=mix(c,vec3(.02,.022,.028),raya(abs(fract(s.x/2.4+k*.31)-.61)*2.4,0.,.012,.004+ws.x)*step(al-.89,s.y)*.8);    // el cable
        c=mix(c,lu*1.5*luz,bar);
        float mesa=raya(s.y,by-.07,by,.008+ws.y), pata=raya(s.y,0.,by-.07,.01+ws.y)*raya(abs(fract(s.x/1.6+k*.2)-.5)*1.6,0.,.03,.006+ws.x);
        c=mix(c,vec3(.10,.085,.07)*(lu*.8+.1)*luz,max(mesa,pata));
        vec2 ci=vec2(floor(s.x/pz),k); vec3 r=azar3(ci+sem*7.+k*19.); float px=(fract(s.x/pz)-.5)*pz, py=s.y-by;
        float pot=raya(py,0.,.15,.006+ws.y)*smoothstep(.01+ws.x,-.01,abs(px)-(.065+.03*py/.15));
        c=mix(c,mix(vec3(.42,.20,.11),vec3(.20,.24,.27),step(.7,r.z))*(lu*.9+.12)*luz*(.75+.5*(px/.1+.5)),pot);
        float alta=step(.72,r.y), hp=.20+.42*r.x*r.x+.55*alta, t=clamp((py-.15)/hp,0.,1.);
        float ancho=(.045+.15*sin(t*3.1416)*(1.-.35*alta))*(.8+.4*r.z), hoja=sin(py*34.+r.x*20.+abs(px)*18.)*.022, tor=(r.z-.5)*.07*t;
        float pl=step(.15,py)*step(py,.15+hp)*smoothstep(.012+ws.x,-.012,abs(px+tor)-ancho-hoja);
        vec3 verde=mix(vec3(.04,.16,.05),vec3(.30,.52,.12),r.y*.6+.4*t)*(.70+.30*sin(py*34.+r.x*20.)*sign(px+tor+1e-4)+.15);
        vec2 fg=vec2(px,py)*13.; vec2 fq=fract(fg+r.xy*5.)-.5; float fr=step(.62,r.x)*step(.70,azar1(floor(fg+r.xy*5.)+ci*3.))*smoothstep(.34,.22,length(fq))*step(.3,t);
        verde=mix(verde,mix(vec3(.85,.16,.08),mix(vec3(.95,.72,.15),vec3(.90,.45,.60),step(.5,r.z)),step(.45,r.y)),fr*(1.-lejos));
        c=mix(c,vec3(.16,.13,.09)*(lu+.1)*luz,alta*raya(py,.15,.2+hp,.006+ws.y)*raya(abs(px+.05),0.,.006,.004+ws.x));   // la caña de las altas
        c=mix(c,verde*(lu*1.25+.07)*luz,pl); }
      float an=tam.x/max(1.,floor(tam.x/1.3+.5)); cel=vec2(floor(uv.x/an),floor((uv.y-.6)/1.45)); vec2 g=vec2(fract(uv.x/an)*an,mod(uv.y-.6,1.45)); hi=max(1.-raya(g.x,.05,an-.05,w.x),1.-raya(g.y,.04,1.41,w.y)); hi=mix(hi,.13,lejos); hi=max(hi,1.-raya(uv.y,.6,tam.y-.24,w.y));
    } else {
      vec2 d=clamp(V.xz/max(-V.y,.16),-5.,5.), s=p.xz+d*2.2; float f=fract(s.x/2.2), b=texture2D(uRuido,s*.17).g, a=texture2D(uRuido,s*.5).r, W=w.x/2.2;
      vec3 ho=mix(vec3(.03,.10,.03),vec3(.26,.46,.11),clamp(a*.75+b*.6-.2,0.,1.)); ho*=.72+.5*texture2D(uRuido,s*1.7).b; float bo=.10*(a-.5);
      c+=mix(vec3(.16,.13,.10)*lu*.6,ho*(lu*1.1+.05),raya(f,.14+bo,.80+bo,.02+W)); s=p.xz+d*.5; c+=lu*.95*raya(fract(s.x/2.2),.44,.50,.01+W)*step(.16,fract(s.y/3.1+sem));
      cel=floor(p.xz/vec2(1.3,2.6)); vec2 g=fract(p.xz/vec2(1.3,2.6))*vec2(1.3,2.6); hi=max(1.-raya(g.x,.05,1.25,w.x),1.-raya(g.y,.05,2.55,w.y)); hi=mix(hi,.12,lejos); vec2 b2=min(uv,tam-uv); hi=max(hi,1.-smoothstep(.16,.16+w.x+w.y,min(b2.x,b2.y)));
    }
    vec3 ha=azar3(cel+sem*37.); float ve=texture2D(uRuido,uv*vec2(.31,.05)+ha.xy).r, su=texture2D(uRuido,uv*.09+sem).g;      // cada cristal, con su vaho, su cal y sus chorretones
    c*=mix(.82+.3*ha.x,.95,lejos)*(1.-.18*smoothstep(.45,.75,ve)); c=mix(c,(lu*.16+uAmbC*.10)*(.6+.8*ve),mix(step(.94,ha.y)*.55,.05,lejos)+.07*smoothstep(.5,.8,su));
    vec3 r=reflect(V,n); r.y=abs(r.y)+.02; float fr=.05+.95*pow(1.-clamp(-dot(V,n),0.,1.),4.); c=mix(c,cielo(normalize(r)),fr*.75);
    gAlb=mix(vec3(.012),mix(vec3(.10,.17,.16),vec3(.20,.11,.07),smoothstep(.45,.85,su)*.35)*(.7+.5*ru.r),hi); if(abs(n.y)<.5) gAlb=mix(gAlb,vec3(.20,.17,.16)*(.6+.7*ru.g),raya(uv.y,-1.,.5,w.y)); gEmi=c*(1.-hi); gEsp=1.-hi; return; }
  if(e==8){ // invernadero o claraboya
    vec2 g=abs(fract(uv/vec2(1.5,1.5))-.5); float j=smoothstep(.44,.48,max(g.x,g.y))*(1.-lejos); vec3 r=reflect(V,n); r.y=abs(r.y);
    gAlb=mix(vec3(.05),vec3(.75),j); gEmi=(mix(cielo(normalize(r))*.5,col*vec3(1.,.75,.45)*.75,.55))*(1.-j); return; }
  if(n.y>.6){ // cubiertas: son el suelo que más se pisa
    vec3 c=e==1?vec3(.258,.223,.305):e==2?vec3(.36,.33,.34):e==3?vec3(.58,.385,.262):e==4?vec3(.50,.42,.30):vec3(.323,.376,.402);
    vec2 g=abs(fract(uv/4.)-.5); float j=smoothstep(.492-w.x*.2,.5,max(g.x,g.y))*(1.-lejos); vec2 b=min(uv,tam-uv);
    float pa=texture2D(uRuido,p.xz*.013+.3).g, pb=texture2D(uRuido,p.xz*.11).r; gAlb=c*(.78+.36*ru.r+.14*pb+gr*.035+.12*azar1(floor(uv/4.)))*(1.-.32*j); gAlb*=1.-.2*smoothstep(.56,.62,pa+(pb-.5)*.16); float bo=min(b.x,b.y); gAlb*=.8+.2*smoothstep(.2,2.2,bo);
    if(uNeon>0.&&p.y>6.){ // remiendos, tarimas, rejillas y claraboyas encendidas: se ven también de lejos y no cuestan ni un triángulo
      vec2 ce=floor(uv/8.), q=uv-(ce+.5)*8.; vec3 h=azar3(ce+sem*77.); q+=(h.yz-.5)*2.6; if(h.z>.5) q=q.yx; vec2 ct=min((ce+.5)*8.,tam-(ce+.5)*8.);
      if(min(ct.x,ct.y)>3.6){
        if(h.x<.24){ float m=caja(q,vec4(-1.,-1.5,1.,1.5),w), k=caja(q,vec4(-.86,-1.36,.86,1.36),w); vec2 g=abs(fract(q/vec2(.86,.68))-.5); float hi=mix(smoothstep(.45,.48,max(g.x,g.y)),.1,lejos); vec2 d=q+(h.z>.5?V.zx:V.xz)/max(-V.y,.2)*1.6;
          vec3 lz=luzVentana(h.y)*(.35+.65*uVent)*step(.25,fract(h.y*7.3)); gAlb=mix(gAlb,vec3(.10,.11,.12),m); gAlb=mix(gAlb,vec3(.015),k*(1.-hi)); gEmi+=(lz*(.24+.5*texture2D(uRuido,floor(d*1.6)*.137).r)+cielo(vec3(0.,1.,0.))*.08)*k*(1.-hi); }
        else if(h.x<.42){ float m=caja(q+(ru.rg-.5)*.6,vec4(-1.9,-1.3,1.9,1.3),w+.03); gAlb=mix(gAlb,c*(.42+.3*pb),m); gAlb*=1.-.4*m*(1.-caja(q+(ru.rg-.5)*.6,vec4(-1.75,-1.15,1.75,1.15),w+.05)); }
        else if(h.x<.56){ float m=caja(q,vec4(-1.7,-2.2,1.7,2.2),w), l=fract(q.x*4.); gAlb=mix(gAlb,vec3(.26,.14,.08)*(.6+.6*azar1(vec2(floor(q.x*4.),ce.x+ce.y*7.)))*mix(1.-.6*(1.-smoothstep(0.,.14,l)),.93,lejos),m); }
        else if(h.x<.66){ float m=caja(q,vec4(-.8,-.8,.8,.8),w); gAlb=mix(gAlb,vec3(.13,.14,.15)*mix(.35+.65*step(.45,fract(q.y*6.)),.7,lejos),m); }
        float ra=raya(b.x+b.y*0.,2.9,3.0,w.x)*step(.5,fract(sem*13.)); gAlb=mix(gAlb,gAlb*1.7+.02,ra*(1.-lejos)*.6*step(3.,b.y)); } }
    return; }
  if(n.y<-.6){ gAlb*=.5; return; }
  float var=azar1(vec2(sem*71.,3.)); col*=.92+.16*var; col=mix(col,col.gbr,.05*(var-.5));
  float sucio=texture2D(uRuido,vec2((p.x+p.z)*.05,p.y*.012)).r; gAlb=col*(.9+.2*sucio+gr*.02);
  if(e==5){ // Calma: paneles, junta cada 5 m y franja roja
    vec2 g=vec2(fract(uv.x/6.),fract(p.y/5.)); float j=max(1.-smoothstep(0.,.015+w.x/6.,min(g.x,1.-g.x)),1.-smoothstep(0.,.02+w.y/5.,min(g.y,1.-g.y)))*(1.-lejos);
    gAlb*=(.95+.08*azar1(floor(vec2(uv.x/6.,p.y/5.))+sem*9.))*(1.-.4*j); gAlb=mix(gAlb,vec3(.75,.045,.07),raya(p.y,5.7,6.3,.02+w.y)); gEsp=.12; return; }
  if(e==11){ // nave de chapa con portón
    float o=sin(uv.x*7.)*.5+.5; gAlb*=mix(.78+.3*o,.93,lejos); float bajo=smoothstep(1.3,.9,uv.y); gAlb=mix(gAlb,gAlb*vec3(.42,.46,.52),bajo);
    float cx=fract(uv.x/9.)*9.; float pu=caja(vec2(cx,uv.y),vec4(2.6,0.,6.4,4.2),w); float la=fract(uv.y*3.); gAlb=mix(gAlb,vec3(.62,.56,.46)*(.65+.4*la),pu*step(.4,azar1(vec2(floor(uv.x/9.),sem*40.))));
    if(tam.y>9.){ vec2 q=vec2(fract(uv.x/4.5)*4.5,uv.y-(tam.y-2.6)); float m=caja(q,vec4(.7,0.,3.8,1.3),w); vec3 a=gAlb; cristal(q,vec2(4.5,1.6),vec2(floor(uv.x/4.5),9.),sem,vl,V,n,dist,p.y,sh,m,a); gAlb=mix(a,gAlb,step(.001,m)); }
    return; }
  // planta baja con escaparates
  if(p.y<4.3&&uv.y<4.5&&(e==1||e==2||e==4)){
    float W0=.02+w.y; float cw=tam.x/max(1.,floor(tam.x/5.+.5)); vec2 q=vec2(mod(uv.x,cw),uv.y), id=vec2(floor(uv.x/cw),-3.); vec3 h=azar3(id+sem*57.);
    vec3 pie=mix(col*.55,vec3(.07,.12,.15),.55); float m=caja(q,vec4(.5,.55,cw-.5,3.1),w); gAlb=pie;
    gTie=1.; vec3 dentro=dist<INTERIOR*1.4?cuarto(q,vec2(cw,3.2),vl,h,1.,dist):luzVentana(h.z)*1.1; vec3 r=reflect(V,n); float fr=.1+.9*pow(1.-clamp(-dot(V,n),0.,1.),4.);
    float ab=step(.22,h.x); gEmi=mix(mix(vec3(.03),dentro*1.25*(.8+1.2*smoothstep(.3,.66,uVent)),ab),cielo(normalize(vec3(r.x,abs(r.y)+.05,r.z)))*.35,fr)*m; gAlb=mix(gAlb,vec3(.02),m);
    if(uNeon>0.&&ab<.5){ // local cerrado: persiana de lamas, con el cajón, la guía y una franja pintada
      float s=fract(uv.y*7.), l=mix(.55+.6*smoothstep(0.,.35,s)-.45*smoothstep(.82,1.,s),.9,lejos); vec3 pc=h.z<.3?vec3(.16,.30,.33):h.z<.6?vec3(.34,.33,.35):h.z<.8?vec3(.38,.20,.13):vec3(.15,.20,.34);
      float on=uv.y-1.15-.28*sin(uv.x*1.9+sem*40.); pc=mix(pc,mix(pc.brg,vec3(.6,.55,.45),.4),raya(on,-.22,.22,.02+w.y)*step(.45,fract(h.y*9.))); pc*=.8+.4*ru.r; pc=mix(pc,vec3(.09),max(raya(q.y,.55,.72,W0),raya(q.y,2.86,3.1,W0)));
      gAlb=mix(gAlb,pc*l,m); gEmi*=1.-m; }
    float ro=caja(q,vec4(.5,3.3,cw-.5,3.85),w); vec3 rc=h.y<.3?vec3(1.,.15,.07):h.y<.55?vec3(1.,.5,.14):h.y<.8?vec3(.8,.75,.6):vec3(.04,.22,.25); gAlb=mix(gAlb,rc*.5,ro); gEmi+=rc*ro*ab*(.25+.9*uVent);
    gAlb*=1.-.5*raya(uv.y,4.1,4.4,.04+w.y); return; }
  gOfi=e==1?1.:0.; vec2 c; vec4 r; float tipo=0.;
  if(e==1){ float f=azar1(vec2(sem*211.,8.)); c=vec2(3.2,3.6); if(f<.36){ r=vec4(.07,.2,.93,.86); tipo=1.; } else if(f<.68) r=vec4(.27,.06,.73,.97); else r=vec4(.1,.1,.9,.92); }
  else if(e==4){ c=vec2(4.,3.5); r=vec4(.12,.3,.88,.84); }
  else if(e==3){ c=vec2(4.,3.5); r=vec4(.34,.2,.66,.76); }
  else { c=vec2(3.7,3.5); r=vec4(.25,.24,.75,.8); }
  c.x=tam.x/max(1.,floor(tam.x/c.x+.5)); c.y=tam.y/max(1.,floor(tam.y/c.y+.5));
  vec2 id=floor(uv/c), q=uv-id*c; vec4 R=r*vec4(c,c); vec2 W=w*.75+.012;
  float m=caja(q,R,W); vec3 cuerpo=gAlb, h=azar3(id*1.7+sem*33.);
  // sombra del hueco: el muro tiene grosor
  float hon=e==1?.12:.3; vec2 so=vec2(sign(dot(uLuz,T))*hon*.7,-hon*.6); float hu=caja(q+so*.6,R,W+.12)*(1.-lejos);
  if(e==3){ // contraventanas y balcón
    vec3 pc=h.x<.34?vec3(.04,.22,.2):h.x<.67?vec3(.1,.2,.34):vec3(.36,.1,.05); pc=mix(pc,vec3(.04,.22,.2),step(.5,azar1(vec2(sem*19.,1.))));
    float an=(R.z-R.x)*.48; float cv=caja(q,vec4(R.x-an,R.y,R.x,R.w),W)+caja(q,vec4(R.z,R.y,R.z+an,R.w),W); cuerpo=mix(cuerpo,pc*(.75+.4*step(.5,fract(q.y*5.))*(1.-lejos)),cv);
    if(mod(id.x+floor(sem*9.),3.)<.5&&id.y>.5){ float pa=caja(q,vec4(R.x-.75,.1,R.z+.75,1.25),W); float ba=max(raya(q.y,1.12,1.25,W.y),raya(q.y,.1,.28,W.y)); ba=max(ba,step(.62,fract(q.x*6.))*(1.-lejos)); cuerpo=mix(cuerpo,vec3(.06,.05,.06),pa*ba); m*=1.-pa*ba; cuerpo*=1.-.35*caja(q,vec4(R.x-.75,-.5,R.z+.75,.1),W); }
    cuerpo=mix(cuerpo,vec3(.86,.78,.66),caja(q,vec4(R.x-.1,R.w,R.z+.1,R.w+.16),W)); cuerpo=mix(cuerpo,cuerpo*.5,smoothstep(1.2,1.,uv.y)); }
  else if(e==4){ float ja=raya(q.y,.35,.98,W.y); float n1=texture2D(uRuido,vec2(uv.x*.4,uv.y*.5)+sem).g; cuerpo=mix(cuerpo,vec3(.10,.20,.06)*(.6+1.6*n1),ja*step(.36,n1+.25*step(.3,h.y))); cuerpo=mix(cuerpo,col*1.12,raya(q.y,.12,.35,W.y)); m*=1.-ja*.0; }
  else if(e==2){ cuerpo=mix(cuerpo,mix(col*1.5,vec3(.86,.8,.7),.6),max(caja(q,vec4(R.x-.16,R.y-.22,R.z+.16,R.y),W),caja(q,vec4(R.x-.1,R.w,R.z+.1,R.w+.2),W))*(1.-lejos)); }
  cuerpo*=1.-.38*hu*(1.-m);
  vec2 q2=q-R.xy, c2=R.zw-R.xy; float mar=e==1?.0:1.;
  // parteluces
  float pl=1.; if(tipo>.5) pl=1.-(1.-smoothstep(.03,.05+w.x,abs(fract(uv.x/1.6)-.5)*1.6-.0))*.0-(1.-smoothstep(.04,.06+w.x,min(fract(uv.x/1.6),1.-fract(uv.x/1.6))*1.6))*(1.-lejos)*.8;
  else if(mar>.5) pl=1.-(1.-smoothstep(.03,.05+w.x,abs(q2.x-c2.x*.5)))*(1.-lejos)*.85;
  if(e==1) cuerpo=cuerpo*.85+vec3(.055,.047,.06);                    // las torres oscuras, en sombra, no llegan a negro
  cristal(q2,c2,id,sem,vl,V,n,dist,p.y,sh,m*pl,cuerpo);
  if(m*pl<.999) gAlb=mix(cuerpo,vec3(.02),m*pl);
  // canto iluminado y sombra dentro del hueco
  float so2=1.-.55*raya(q2.y,c2.y-.28,c2.y,.03+w.y)*m*(1.-lejos)*(e==1?.5:1.); gEmi*=so2;
}
// textura de cada superficie (modelos/piel.js, hecha con blender/scripts/empaqueta_piel.py con fotos CC0): en tPielC, cuánto se aparta
// cada punto del color medio; en tPiel, relieve en rg y rugosidad en b. El color de la ciudad lo sigue poniendo cada pieza
uniform mediump sampler2DArray tPiel,tPielC; uniform float uPiel; float gRug=1.;
vec3 pielC(vec2 q,float k){ vec3 c=texture(tPielC,vec3(q,k)).rgb*2.; return c*c; }
void hondo(vec3 p,vec3 n,float D){                       // muros y fondo del canal, de la dársena y del mar
  vec3 ru=texture2D(uRuido,p.xz*.021+p.y*.013).rgb, r2=.5*texture2D(uRuido,mat2(.8,.6,-.6,.8)*p.xz*.0071+.4).rgb+.3*texture2D(uRuido,mat2(.35,-.94,.94,.35)*p.xz*.017).rgb+.2*ru; vec3 Ta,B; vec2 q; float k; vec3 c,t;
  if(n.y>.6){ Ta=vec3(1.,0.,0.); B=vec3(0.,0.,1.); q=p.xz; float ro=smoothstep(.49,.60,r2.g), al=smoothstep(.48,.62,r2.b);
    vec3 a=pielC(q/3.4,8.)*vec3(0.433,0.325,0.154)*.62, b=pielC(q/4.6,10.)*vec3(0.081,0.075,0.054)*2.3, g=pielC(q/3.9,15.)*vec3(0.156,0.102,0.022)*vec3(.55,1.05,1.6);
    c=mix(mix(a,g,al*.8),b,ro); t=mix(mix(texture(tPiel,vec3(q/3.4,8.)).rgb,texture(tPiel,vec3(q/3.9,15.)).rgb,al*.8),texture(tPiel,vec3(q/4.6,10.)).rgb,ro); }
  else { Ta=abs(n.x)>abs(n.z)?vec3(0.,0.,1.):vec3(1.,0.,0.); B=vec3(0.,1.,0.); q=vec2(dot(p,Ta),p.y); float al=smoothstep(.42,.70,ru.g+.22*exp(-abs(p.y+2.4)*.8)-.05);
    c=pielC(q/3.6,9.)*vec3(0.084,0.077,0.051)*2.1; vec3 g=pielC(q/2.9,15.)*vec3(0.156,0.102,0.022)*vec3(.5,1.05,1.7); c=mix(c,g,al*.75); t=mix(texture(tPiel,vec3(q/3.6,9.)).rgb,texture(tPiel,vec3(q/2.9,15.)).rgb,al*.6);
    float ma=smoothstep(-2.6,-1.7,p.y+(ru.r-.5)*.8); c*=mix(1.,.55,ma*(1.-smoothstep(-1.5,-.7,p.y))); }   // la línea de la marea
  float f=uPiel*(1.-smoothstep(60.,150.,D)); vec2 r=(t.rg-.5)*2.; gAlb=mix(gAlb,c,uPiel); gN=normalize(gN+(Ta*r.x+B*r.y)*1.1*f); gAlb*=max(.2,1.+(r.x*.5+r.y*.7)*f); gRug=mix(1.,t.b,f);
}
void piel(int e,vec2 uv,vec3 p,vec3 n,float sem,float D){
  if(uPiel<=0.||e==7||e==8||e==13) return; if(e==0&&p.y<-.02&&n.y>-.5){ hondo(p,n,D); return; } if(D>220.) return;
  bool su=abs(n.y)>.6; float k,T,f=1.;
  if(su){ if(n.y<0.) return; if(e==14){ k=6.; T=2.6; f=1.1; } else if(e==9){ k=5.; T=2.; f=.8; } else if(e==10){ k=4.; T=3.; f=.7; } else if(e==12){ k=7.; T=2.; } else if(e==15){ k=10.; T=3.6; } else if(e==0){ k=4.; T=2.4; f=.8; } else if(e==6){ k=11.; T=3.; f=.55; } else { k=fract(sem*7.3)<.5?14.:6.; T=3.2; f=.85; } }
  else if(e==11){ k=3.; T=2.1; f=1.1; } else if(e==5){ k=4.; T=3.; f=.6; } else if(e==3){ k=1.; T=2.6; f=1.2; } else if(e==2){ k=fract(sem*5.7)<.55?0.:14.; T=k<1.?1.9:3.; f=k<1.?.85:.7; } else if(e==1){ k=4.; T=3.; f=.7; } else if(e==4){ k=fract(sem*3.1)<.5?1.:14.; T=3.; f=.8; } else if(e==12){ k=7.; T=2.; } else if(e==15){ k=10.; T=3.; } else { k=4.; T=2.6; f=.9; }
  vec2 q=(su?p.xz:uv)/T; if(e==12&&!su) q=q.yx; f*=uPiel*(1.-smoothstep(90.,220.,D))*(1.-min(1.,gEsp*1.2));
  vec3 t=texture(tPiel,vec3(q,k)).rgb, c=pielC(q,k); bool liso=k==1.||k==4.||k==6.||k==14.||k==10.;
  if(liso){ vec2 q2=q.yx*vec2(.73,-.73)+.37; float m=smoothstep(.40,.60,texture2D(uRuido,q*.31).r); c=mix(c,pielC(q2,k),m); vec3 t2=texture(tPiel,vec3(q2,k)).rgb; t=mix(t,vec3(1.-t2.g,t2.r,t2.b),m); }     // dos vueltas distintas, para que no se vea la repetición
  c*=.86+.28*texture2D(uRuido,q*.09+sem).g;
  gAlb*=mix(vec3(1.),clamp(c,.12,2.6),min(1.,f)); vec2 r=(t.rg-.5)*2.4*f;
  // de cerca, una segunda lectura cuatro veces más fina: grano y poros que antes se quedaban lisos (Raül, v20261223z5: «mientras más realistas, mejor»)
  { float cer=1.-smoothstep(5.,24.,D); if(cer>.01){ vec3 t3=texture(tPiel,vec3(q*3.9+.31,k)).rgb; r+=(t3.rg-.5)*1.4*f*cer; gAlb*=1.+(t3.b-.5)*.4*cer*min(1.,f); } }
  vec3 Ta=su?vec3(1.,0.,0.):vec3(n.z,0.,-n.x), B=su?vec3(0.,0.,1.):vec3(0.,1.,0.);
  gN=normalize(gN+(Ta*r.x+B*r.y)*.95); gAlb*=max(.25,1.+.55*(r.x*.6+r.y*.8)); gRug=mix(1.,t.b,min(1.,f));       // de noche casi toda la luz es ambiente: el relieve se marca también en el tono
}`;

// oleaje que vuelve al final: tres ondas de 41, 23 y 12 m. Devuelve altura y pendientes; las cortas se apagan de lejos
const GLSL_OLEAJE = `
vec3 olas(vec2 p,float d){ vec3 r=vec3(0.); float gr=.5+.5*sin(p.y*.019+1.7*sin(p.x*.011+uT*.07)+p.x*.013)*sin(p.y*.0083-p.x*.021+uT*.11); p+=vec2(9.*sin(p.y*.027+uT*.05)+5.*sin(p.y*.061+p.x*.017),7.*sin(p.x*.033-uT*.04)); vec4 a=vec4(normalize(vec2(-1.,.22)),.1532,1.226), b=vec4(normalize(vec2(-.8,-.6)),.2732,1.637), c=vec4(normalize(vec2(-.5,.86)),.5236,2.266); vec3 A=vec3(1.45*(.18+.82*gr)*(1.-.45*smoothstep(160.,620.,d)),.6*(1.-smoothstep(140.,420.,d)),.3*(1.-smoothstep(60.,200.,d)));
 float f=dot(p,a.xy)*a.z-uT*a.w; r+=A.x*vec3(sin(f)+.22*cos(2.*f)-.1,cos(f)*a.z*a.xy); f=dot(p,b.xy)*b.z-uT*b.w+1.3; r+=A.y*vec3(sin(f),cos(f)*b.z*b.xy); f=dot(p,c.xy)*c.z-uT*c.w+4.; r+=A.z*vec3(sin(f),cos(f)*c.z*c.xy); return r; }`;

const Materiales = {
  edificio: null, vegetal: null, mar: null, movil: null, profundidad: null, profVegetal: null,
  vertice: `
attribute vec4 aUV,aCol,aDat; varying vec3 vP,vN; varying vec4 vUV; flat varying vec4 vCol,vDat;
void main(){ vP=position; vN=normal; vUV=aUV; vCol=vec4(aCol.rgb*aCol.rgb,aCol.a); vDat=aDat; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmento: `
varying vec3 vP,vN; varying vec4 vUV; flat varying vec4 vCol,vDat;
uniform vec3 uVera; uniform float uLuzFarola; uniform vec4 uGalerna,uVagon;
void main(){
  vec3 v=vP-uCam; float D=length(v); vec3 V=v/D, n=normalize(vN);
  // Las dos esquinas que Mundo.ignora deja fuera de los choques tampoco entran en el vagón.
  if(dot(uVagon.zw,uVagon.zw)>.5 && vP.y>18. && vP.y<21.4){
    vec2 p=vP.xz-uVagon.xy;
    if(abs(dot(p,uVagon.zw))<7.62 && abs(dot(p,vec2(-uVagon.w,uVagon.z)))<1.6) discard;
  }
  #ifdef TRAMA_VERA
  // la escollera no choca: la cámara puede quedar detrás de un bloque (o dentro) con Vega en el agua al otro lado; lo que la tapa se trama
  { vec3 s=uVera-uCam; float h=dot(v,s)/dot(s,s); if(h>.02&&h<.97&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>smoothstep(.6,1.4,length(v-s*h))) discard; }
  #endif
  #ifdef ESPEJO
  if(vP.y<-1.95) discard;
  #endif
  float sh=sombra(vP,n); int e0=int(vDat.x+.5), e=e0==16?0:e0;      // 16, EST.PARED: una pared lisa de interior, que se viste más abajo
  if(vP.y<-2.) sh*=.15*exp((vP.y+2.)*.3);     // bajo el agua el sol directo casi no llega (lo pintan las cáusticas): sin manchas de sol en los muros del canal
  superficie(e,vCol.rgb,vDat.y/255.,vCol.a*10.,vUV.xy,vUV.zw,vP,n,V,D,sh);
  piel(e,vUV.xy,vP,n,vDat.y/255.,D);
  // paredes de los interiores (EST.PARED, v20261223z19): zócalo de tablas con su moldura, paños con despiece, una cornisa cada 6 m y manchas
  if(e0==16&&abs(n.y)<.3){ float u=abs(n.x)>.5?vP.z:vP.x, y=vP.y, lj=smoothstep(60.,20.,D), man=texture2D(uRuido,vec2(u,y)*.045).r, gr=texture2D(uRuido,vec2(u*.7,y*.21)).g;
    if(y<1.15){ float f=fract(u/.24), jt=1.-smoothstep(.0,.07,min(f,1.-f)); gAlb*=(.70+.10*fract(sin(floor(u/.24)*12.9898)*43758.5))*(1.-.35*jt*lj)*(.9+.2*gr); }
    else if(y<1.27){ gAlb*=1.10-.5*smoothstep(1.24,1.27,y); }
    else { vec2 c=vec2(u/3.2,(y-1.27)/2.6), f=fract(c); float d=min(min(f.x,1.-f.x)*3.2,min(f.y,1.-f.y)*2.6), jt=1.-smoothstep(.0,.035,d), tn=fract(sin(dot(floor(c),vec2(12.9898,78.233)))*43758.5);
      float co=smoothstep(.16,.10,abs(fract(y/6.)-.5)*6.-2.72); gAlb*=(.95+.09*tn)*(1.-.28*jt*lj)*(.80+.36*man)*(.93+.14*gr)*(1.+.14*co); }
  }
  float ao=mix(.78,1.05,smoothstep(0.,40.,vP.y)); if(e==9||e==10||e==14||e==15) ao=.86;
  if(uNeon>0.&&e!=7){
    if(e<6||e==11){ if(abs(n.y)<.5){ vec2 w=max(fwidth(vUV.xy),vec2(1e-4)); float ch=texture2D(uRuido,vec2((vP.x+vP.z)*.21,vP.y*.018+vDat.y*.01)).r, z=texture2D(uRuido,vec2(vP.x+vP.z,vP.y)*.05).g;   // salitre y chorretones
        gAlb*=mix(1.,.60+.30*smoothstep(.3,.7,ch)+.18*z,uNeon*.9); if(vP.y<4.) gAlb*=mix(1.,.62,uMojado*(1.-smoothstep(.2,2.6,vP.y+z*1.6))); gEmi+=tubos(e,vUV.xy,vUV.zw,vDat.y/255.,vP,w,D); } }
  }
  if(uMojado>0.&&gN.y>.6&&(e==14||e==9||e==10||e==12||(vP.y>.5&&e!=7&&e!=8))){ float ch, ar=e==14||e==9||e==10||e==12?1.:.45; vec3 m=mojado(vP,V,D,ch); if(ar<1.) ch*=.3; gAlb*=1.-uMojado*mix(.38,.66,ch); gEmi=gEmi*(1.-.5*uMojado)+m*ar; gMoj=uMojado*ar*mix(.45,1.,ch)*mix(.22,.95,pow(1.-clamp(-V.y,0.,1.),2.5))*(1.-smoothstep(120.,260.,D)); }
  vec3 c=gAlb*(luzDe(gN,ao,sh)+uSolColor*.07*(1.-gN.y*.5))+gEmi;
  if(uNeon>0.) c+=gAlb*luzNeon(vP,gN)*(gN.y>.6?(vP.y>7.?0.:1.8):1.5);
  if(uGalerna.z>0. && gN.y>.6 && abs(vP.y-uVera.y)<1.8){
    vec2 d=vP.xz-uVera.xz;
    float l=dot(uGalerna.xy,d), w=abs(dot(vec2(-uGalerna.y,uGalerna.x),d));
    c+=vec3(1.,.79,.44)*.42*smoothstep(.5,2.,l)*(1.-smoothstep(4.,25.,l))*(1.-smoothstep(.2,.8,w/max(1.,l*.4)));
  }
  if(uLuzFarola>0.) c+=gAlb*vec3(1.,.72,.35)*(1.-smoothstep(1.,uLuzFarola,length(vP-uVera)));
  if(uPiel>0.&&vP.y<-2.) c+=gAlb*uAguaColor*(4.5+5.5*max(0.,gN.y))*exp((vP.y+2.)*.10);     // la luz que llega del agua, desde arriba
  if(gRug<1.&&uPiel>0.&&vP.y>-1.9){ float li=1.-gRug; li*=li; vec3 R=reflect(V,gN); float fr=.04+.96*pow(1.-clamp(-dot(V,gN),0.,1.),5.);     // brillo de cada material, según su rugosidad
    c+=cielo(normalize(vec3(R.x,abs(R.y)+.02,R.z)))*fr*li*.9*ao+uSolColor*sh*pow(max(0.,dot(R,uLuz)),mix(8.,90.,li))*li*.5; }
  float F=e==14?5.:e==9?3.2:e==10?1.4:gN.y>.6&&vP.y>7.?0.:2.; if(F>0.) c+=gAlb*luzCalle(vP,gN)*F;     // luz de calle, de noche
  float a=max(0.,dot(V,uSol)); c+=uHalo*pow(1.-clamp(-dot(V,n),0.,1.),3.)*.2*(.25+.75*a)*(1.-gEsp)*(abs(n.y)>.5?.3:1.)*ao*.6;
  gl_FragColor=vec4(min(conNiebla(c,vP),vec3(24.)),1.-gMoj);        // en el alfa, cuánto refleja aquí el suelo (Dibujo.mCharco)
}`,
  empieza() {
    const ext = { derivatives: true };
    const frag = int => `#define INTERIOR ${int}.\n` + GLSL_COMUN + GLSL_SOMBRA + GLSL_SUPERFICIE + this.fragmento;
    this.edificio = new THREE.ShaderMaterial({ uniforms: U, vertexShader: this.vertice, fragmentShader: frag(70), extensions: ext });
    this.edificioSimple = new THREE.ShaderMaterial({ uniforms: U, vertexShader: this.vertice, fragmentShader: frag(0.1 > 0 ? 1 : 1), extensions: ext });
    // las cajas que de cerca sustituye una pieza de Blender (kit.js): se esconden donde se dibuja la pieza
    const supl = '#define SUPLIDA\nattribute vec2 aCen; uniform vec3 uCam; uniform float uKitR;' + this.vertice.replace(/}\s*$/, ' if(distance(aCen,uCam.xz)<uKitR) gl_Position=vec4(2.,2.,2.,1.); }');
    this.edificio.suplida = new THREE.ShaderMaterial({ uniforms: U, vertexShader: supl, fragmentShader: frag(70), extensions: ext });
    this.edificioSimple.suplida = new THREE.ShaderMaterial({ uniforms: U, vertexShader: supl, fragmentShader: frag(1), extensions: ext });
    this.escollera = new THREE.ShaderMaterial({ uniforms: U, vertexShader: this.vertice, fragmentShader: '#define TRAMA_VERA\n' + frag(1), extensions: ext });
    this.edificioEspejo = new THREE.ShaderMaterial({ uniforms: U, vertexShader: this.vertice, fragmentShader: '#define ESPEJO\n' + frag(1), extensions: ext, side: THREE.DoubleSide });

    const vientoV = `
attribute vec4 aCol; attribute float aMece; attribute vec2 aCen; varying vec3 vP,vN,vC,vQ; varying vec2 vH;
uniform float uT,uVerdeR; uniform vec3 uCam;
void main(){ vec3 p=position; float f=p.x*.13+p.z*.17; p.x+=(sin(uT*1.1+f)+.5*sin(uT*2.7+f*2.3))*.09*aMece; p.z+=cos(uT*.9+f*1.3)*.07*aMece; vP=p; vQ=position; vN=normal; vC=aCol.rgb*aCol.rgb; vH=vec2(aCol.a,aMece); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 // cada árbol pasa de su versión fina a la ligera a uVerdeR metros
 #ifdef LEJOS
 if(distance(aCen,uCam.xz)<uVerdeR) gl_Position=vec4(2.,2.,2.,1.);
 #else
 if(distance(aCen,uCam.xz)>=uVerdeR) gl_Position=vec4(2.,2.,2.,1.);
 #endif
}`;
    this.vegetal = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: vientoV, fragmentShader: GLSL_COMUN + GLSL_SOMBRA + `
varying vec3 vP,vN,vC,vQ; varying vec2 vH;
void main(){
  vec3 v=vP-uCam; float D=length(v); vec3 V=v/D, n=normalize(vN); float tono=1.;      // vQ: la posición sin viento, para que el dibujo vaya pegado a la hoja
  // follaje nuevo: vH.x es 0 en el de siempre, 0,2-0,8 en la hoja de palmera (del nervio al borde), 0,9 en su tronco y 1 en los árboles
  if(vH.x>.1){
    if(vH.x<.85){ float s=clamp((vH.x-.2)/.6,0.,1.), t=(vH.y-1.)/3., f=t*30.-s*2.6, q=abs(fract(f)-.5), w=smoothstep(.3,.9,fwidth(f)); if(s>.06&&q>mix(.40-.26*s*s,.6,w)) discard; tono=s<.06?1.5:mix(1.25-.9*q,1.,w)*(.8+.35*s); }
    else if(vH.x<.95) tono=.62+.5*smoothstep(.0,.35,fract(vQ.y*3.6+.12*sin(vQ.x*9.+vQ.z*7.)))+.12*sin(atan(vQ.z,vQ.x)*40.);
    else if(vH.y>.5){ float r1=texture2D(uRuido,vQ.xz*.9+vQ.y*.7).g,r2=texture2D(uRuido,vQ.zy*1.7+vQ.x*.6).b, bo=1.-abs(dot(V,n)); if(D<130.&&r1*.6+r2*.6<bo*1.05-.18) discard; tono=.9+1.1*r2; }
  }
  float g=texture2D(uRuido,vQ.xz*.35+vQ.y*.23).g, g2=texture2D(uRuido,vQ.xz*1.3+vQ.y*.9).b, cerca=1.-smoothstep(40.,160.,D);
  n=normalize(n+(vec3(g,g2,g)-.5)*1.1*cerca); if(dot(n,V)>0.) n=normalize(n-V*dot(n,V)*1.2);
  float sh=sombra(vP,n); vec3 a=vC*tono*(.62+.75*mix(.5,g*.6+g2*.5,cerca));
  vec3 c=a*luzDe(n,mix(.62,1.,smoothstep(0.,30.,vP.y)),sh);
  float k=max(0.,dot(V,uLuz)); c+=a*uSolColor*(.14+.75*pow(k,5.))*sh;                  // luz que atraviesa las hojas
  c+=uHalo*pow(1.-abs(dot(V,n)),3.)*.16*(.3+.7*k);
  c+=a*(luzCalle(vP,n)*1.5+luzNeon(vP,n)*2.2);                                                              // las palmeras del paseo, desde abajo
  gl_FragColor=vec4(conNiebla(c,vP),1.);
}` });

    this.vegetalLejos = this.vegetal.clone(); this.vegetalLejos.uniforms = U; this.vegetalLejos.defines = { LEJOS: 1 };

    this.profundidad = new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, vertexShader: 'void main(){ gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }' });

    this.mar = new THREE.ShaderMaterial({ uniforms: Object.assign({ tEspejo: { value: null }, uEspejo: { value: 0 }, uPantalla: { value: new THREE.Vector2(1, 1) }, uOleaje: { value: 0 } }, U),
      vertexShader: `varying vec3 vP; uniform vec3 uCam,uVera; uniform float uOleaje,uT;` + GLSL_OLEAJE + `
void main(){ vP=position;
 #ifdef PARCHE
 vP.xz+=uCam.xz; float d=length(vP.xz-uCam.xz); vec3 o=olas(vP.xz,d); vP.y+=o.x*uOleaje*smoothstep(300.,235.,d)*(.12+.88*smoothstep(5.,26.,length(vP.xz-uVera.xz)));
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      fragmentShader: GLSL_COMUN + GLSL_SOMBRA + GLSL_OLEAJE + `
varying vec3 vP; uniform sampler2D tEspejo; uniform float uEspejo,uOleaje; uniform vec2 uPantalla;
void main(){
  vec3 v=vP-uCam; float D=length(v); vec3 V=v/D;
  if(uCam.y<vP.y){   // desde abajo (H5.1): lámina clara que se mueve; dentro de la ventana de Snell (48,6°, cos .66) se ve el cielo, fuera, el agua reflejada
    vec2 q=vP.xz; float tq=uT*(1.-uQuieto), a=texture2D(uRuido,q*.06+tq*.03).r, b=texture2D(uRuido,q*.17-tq*.05).g, w=smoothstep(.6,.72,V.y+(a-.5)*.08);
    vec3 c=mix(uAguaColor*1.5,cielo(normalize(vec3(V.x,max(V.y,.05),V.z)))*.85+uHalo*.12,w)+uAguaColor*(uNeon>0.?1.5*red(q*.11,tq*.5+23.)+.5*red(q*.045+.2,tq*.4):smoothstep(.62,.85,b)*.8);
    gl_FragColor=vec4(conNiebla(c,vP),1.); return;
  }
  #ifndef PARCHE
  if(uOleaje>0.&&length(v.xz)<299.) discard;
  #endif
  // liso hasta inquietar: apenas un temblor
  vec2 q=vP.xz; vec3 a=texture2D(uRuido,q*.013+uT*.0012).rgb, b=texture2D(uRuido,q*.051-uT*.0021).rgb;
  vec2 o=((a.gb-.5)*.6+(b.gb-.5)*.4)*mix(.05,.012,smoothstep(20.,600.,D))*(1.+uOleaje*2.5); vec3 ol=uOleaje>0.?olas(q,D)*uOleaje:vec3(0.); o+=-ol.yz*smoothstep(700.,90.,D)*.85; vec3 n=normalize(vec3(o.x,1.,o.y)); if(dot(n,V)>-.02) n=normalize(n-V*(dot(n,V)+.04));
  vec3 r=reflect(V,n); r.y=abs(r.y);
  vec3 ref=min(cielo(normalize(r)),uHorizonte*1.5+uHalo*.22);              // sin disco: del sol solo queda la estela rota

  if(uEspejo>0.){ vec2 uv=gl_FragCoord.xy/uPantalla; uv.x=uv.x; uv+=o*vec2(.5,1.2)*clamp(30./D,.02,1.)*(1.-.6*uOleaje); vec4 e=texture2D(tEspejo,uv); ref=mix(ref,e.rgb,e.a); }
  if(uNeon>0.){ vec2 qr=r.xz/max(r.y,.06); vec3 s=vec3(0.); for(int i=0;i<4;i++){ vec2 x=qr*(2.+float(i)*2.6); vec3 g=texture2D(tNeon,(q+x-uCalleM.xy)*uCalleM.zw,1.).rgb; s+=g*g*exp(-length(x)*.02); } ref+=s*(uEspejo>0.?.28:.75)*uNeon; }
  float f=mix(.46,.93,pow(1.-clamp(-V.y,0.,1.),2.2));
  vec3 base=vec3(.0123,.0685,.0931)*(uAmbC+uSolColor*.25)*2.2;
  vec3 c=mix(base,ref,f);
  if(uOleaje>0.){ // mar vivo: agua iluminada en las crestas y espuma que se deshace
    ol.x*=smoothstep(900.,200.,D); float al2=smoothstep(.2,1.9,ol.x), e1=texture2D(uRuido,q*.06+uT*.01).r, e2=texture2D(uRuido,q*.24-uT*.02).g; c+=vec3(.02,.30,.26)*al2*(uAmbC+uSolColor*.5)*(.5+.5*max(0.,dot(V,uSol)));
    float es=smoothstep(.95,1.7,ol.x+(e1-.5)*1.6+(e2-.5)*.9)*smoothstep(420.,60.,D); c=mix(c,vec3(.74,.97,.90)*(uAmbC*1.1+uSolColor*.5+uHalo*.06)*(.75+.5*e2),es*.85*uOleaje); }
  if(uNeon>0.){   // canal iluminado desde abajo y espuma con un brillo leve en la orilla
    float cx=min(q.x-420.,440.-q.x), en=step(0.,cx)*step(abs(q.y-2.),517.), on=.6+.8*texture2D(uRuido,q*.12+uT*.012*(1.-uQuieto)).g;
    c+=vec3(.02,.42,.62)*uNeon*en*(exp(-max(0.,cx)*.62)*.62+.05)*on*(1.-.5*smoothstep(60.,300.,D));
    vec2 k=(q-uCalleM.xy)*uCalleM.zw; float o=k.x>.002&&k.x<.998&&k.y>.002&&k.y<.998?texture2D(tNeon,k).a:0.;
    float t2=uT*(1.-uQuieto), e1=texture2D(uRuido,q*.055+t2*.006).r, e2=texture2D(uRuido,q*.23-t2*.013).g*.55+texture2D(uRuido,q*.71+t2*.02).b*.45, on2=fract(o*2.4-t2*.055+e1*.5);
    float es=smoothstep(.12,.8,o)*(1.-en)*smoothstep(.45,1.,on2)*smoothstep(.36,.78,e2+.2*o)*.8+smoothstep(.72,1.,o+(e2-.5)*.3)*(1.-en)*.55*smoothstep(.3,.7,e2);
    c=mix(c,vec3(.62,.86,.95)*(uAmbC*.9+uSolColor*.45)+vec3(.04,.30,.42)*uNeon,clamp(es,0.,1.)*.72*smoothstep(400.,80.,D)); }
  // senda de sol partida en trazos
  vec3 rs=normalize(vec3(r.x,max(uSol.y,.02),r.z)); float al=pow(max(0.,dot(rs,uSol)),mix(260.,70.,uOleaje))*smoothstep(-.01,.07,abs(r.y-uSol.y)+.02);
  float tr=texture2D(uRuido,vec2(q.x*.03,q.y*.006)+a.r*.06).g*.6+texture2D(uRuido,vec2(q.x*.14,q.y*.02)).b*.5; float nf=1.-exp(-pow(uDens*.5*D,2.));
  c=mix(c,mix(colorNiebla(V),uCenit+uHorizonte*.12,.2),nf)+uHalo*al*smoothstep(.42,.7,tr)*.8*step(0.,uSol.y+.06)*(1.-nf*.62);
  gl_FragColor=vec4(c,1.);
}` });

    this.mar.side = THREE.DoubleSide;           // desde abajo, la superficie (H5.1)
    this.parche = this.mar.clone(); this.parche.uniforms = this.mar.uniforms; this.parche.defines = { PARCHE: 1 };

    // objetos con matriz propia (coches, vagones, gaviotas, peatones): color por vértice y por copia
    this.movil = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: this.vMovil, fragmentShader: GLSL_COMUN + GLSL_SOMBRA + this.fMovil });
    // Las paredes cercanas del tren conservan su opacidad. Las tiras del techo dan una luz de fondo cálida.
    this.vagon = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: this.vMovil,
      fragmentShader: '#define VAGON\n' + GLSL_COMUN + GLSL_SOMBRA + this.fMovil });
    // Ilda de luz (misión 5): uHolo = (cuánto es de luz, hasta qué altura sobre el pie se ve, y del pie, tiempo de las rayas)
    this.holo = new THREE.ShaderMaterial({ uniforms: Object.assign({ uHolo: { value: new THREE.Vector4(0, 9, 0, 0) } }, U), side: THREE.DoubleSide, vertexShader: this.vMovil, fragmentShader: '#define HOLO\n' + GLSL_COMUN + GLSL_SOMBRA + this.fMovil });
  },
  vMovil: `
attribute vec4 aCol; attribute vec4 iCol; attribute float aModo,aSucio; varying vec4 vSu; varying vec3 vP,vN,vC; varying float vE,vMat; uniform float uT;
void main(){
  vec3 p=position, n=normal;
  if(aModo>7.5 && aModo<9.5){
    vec2 eje=vec2(aModo<8.5?-.725:.725,.31);
    float c=cos(iCol.a),s=sin(iCol.a); mat2 g=mat2(c,s,-s,c);
    p.xy=eje+g*(p.xy-eje); n.xy=g*n.xy;
    float a=iCol.r*1.5707963;
    mat2 pliega=mat2(cos(a),sin(a),-sin(a),cos(a));
    p.yz=vec2(.31,0.)+pliega*(p.yz-vec2(.31,0.)); n.yz=pliega*n.yz;
  }
  else if(aModo>9.5){
    p=mix(vec3(0.,.48,0.),p,iCol.r);
  }
  else if(aModo>.5&&aModo<2.5){ float s=sin(iCol.a)*(aModo<1.5?1.:-1.), k=clamp((.95-p.y)*1.,0.,1.); p.x+=s*k*.55; }        // piernas
  else if(aModo>2.5&&aModo<4.5){ float s=sin(iCol.a)*(aModo<3.5?-1.:1.); p.x+=s*clamp((1.42-p.y),0.,1.)*.4; }          // brazos
  else if(aModo>5.5&&aModo<6.5){
    // El barquero inclina el tronco hacia proa hasta que la gorra pasa bajo el tablero.
    float a=(1.-iCol.a)*1.31, c=cos(a), s=sin(a);
    mat2 giro=mat2(c,-s,s,c); vec2 eje=vec2(-1.37,1.36);
    p.xy=eje+giro*(p.xy-eje); p.y=max(p.y,1.23); n.xy=giro*n.xy;
  }
  else if(aModo>4.5&&aModo<5.5){ if(iCol.a< -90.) p.z*=.16; else p.y+=sin(iCol.a)*abs(p.z)*.75; }                                                        // alas
  vec4 m=instanceMatrix*vec4(p,1.); vP=m.xyz; vN=mat3(instanceMatrix)*n; vC=aCol.a<.5?aCol.rgb*aCol.rgb:aCol.rgb*aCol.rgb*(aCol.a>.9?iCol.rgb:vec3(1.)); vE=aCol.a<.5?aCol.a*20.:0.; vMat=aCol.a; if(aModo>6.5&&aModo<7.5||aSucio<.001&&aModo>6.5) vE*=iCol.a; vC*=1.-aSucio; vSu=vec4(position,aSucio);
  gl_Position=projectionMatrix*viewMatrix*m; }`,
  fMovil: `
varying vec3 vP,vN,vC; varying float vE,vMat; varying vec4 vSu; uniform vec3 uVera;
#ifdef GALERNA
uniform float uGalSolida;
#endif
#ifdef HOLO
uniform vec4 uHolo;
#endif
float trama(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
void main(){ vec3 v=vP-uCam; float D=length(v); vec3 V=v/D,n=normalize(vN); if(dot(n,V)>0.) n=-n;
  #ifndef VAGON
  #ifdef GALERNA
  if(uGalSolida>.5&&distance(vC,vec3(.0075,.0222,.0284))<.006) discard;          // la cúpula y la pantalla lisas: las pone CuadroMoto
  if(uGalSolida<.5){                                                        // en primera persona montada, la Galerna se ve entera
  #endif
  vec3 s=uVera-uCam; float h=dot(v,s)/dot(s,s);                           // solo se trama lo que está entre la cámara y Vera
  if(h>.03&&h<.92&&trama()>smoothstep(.4,.75,length(v-s*h))) discard;
  float borde=pow(1.-abs(dot(V,n)),2.), cerca=smoothstep(1.2,4.,D); if(trama()>max(cerca,borde*.8)) discard;          // pegado a la cámara, solo el contorno
  #ifdef GALERNA
  }
  #endif
  #endif
  #ifdef HOLO
  // luz ámbar sobre agua que cae: rayas que bajan, contorno más vivo, y se ve hasta una altura (aparece y se apaga)
  if(uHolo.x>0.){ if(vP.y-uHolo.z>uHolo.y) discard; float g=texture2D(uRuido,vec2(vP.x*1.7+vP.z*1.3,vP.y*.25+uHolo.w*.9)).r;
    if(trama()>(.72+.3*smoothstep(.4,.7,g)+.3*borde)*uHolo.x) discard; vec3 A=vec3(1.,.571,.227);
    // guarda el color propio (chubasquero amarillo, moño claro, botas oscuras) con luz cenital suave: así se reconoce
    vec3 c=vC*(.55+.5*max(0.,n.y))*1.4+A*.08; c=mix(c,dot(vC,vec3(.3,.59,.11))*A*1.1,.15)+borde*A*.8;
    gl_FragColor=vec4(conNiebla(c,vP),1.); return; }
  #endif
  vec3 vCo=vC;
  #ifdef SALA
  // suelo, paredes y cajas de los duelos (lote liso de VistaJefes): despiece de paneles de 2,4 m, un tono por panel y grano. Por posición del mundo
  if(vE<.001){ vec2 u=abs(n.y)>.6?vP.xz:abs(n.x)>.6?vP.zy:vP.xy; vec2 f=fract(u/2.4), ce=floor(u/2.4); float d=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*2.4;
    float junta=(1.-smoothstep(.012,.04,d))*smoothstep(70.,25.,D), tono=fract(sin(dot(ce,vec2(12.9898,78.233)))*43758.5453);
    float gr=texture2D(uRuido,u*.09).r, fino=texture2D(uRuido,u*.83).g; vCo*=(.84+.20*gr+.08*fino*smoothstep(30.,8.,D))*(.95+.10*tono)*(1.-.32*junta); }
  #endif
  // las piezas de Blender (aSucio > 0) llevan cercos de agua y roce, con dos lecturas del ruido
  float lustre=0.; if(vSu.w>.001){ vec3 q=vSu.xyz; float w=texture2D(uRuido,vec2(q.x+q.z*1.3,q.y*.35)*.3).g, g=texture2D(uRuido,(q.xy+q.zz*vec2(.7,1.1))*.3*.45).r; vCo*=mix(1.,.62+.62*g,.55)*(1.-.16*smoothstep(.40,.85,w)); lustre=smoothstep(.35,.65,g); }
  float sh=sombra(vP,n); vec3 r=reflect(V,n); r.y=abs(r.y); vec3 c=mix(vCo,vC,step(.001,vE))*luzDe(n,.85,sh)+cielo(normalize(r))*(.16*pow(1.-abs(dot(V,n)),3.)+(.07+.12*lustre)*step(.001,vSu.w))+vC*vE*(.35+uVent*1.2)+vCo*(luzNeon(vP,n)*1.3+uAmbC*.8*uNeon*step(.001,vSu.w));
  if(vSu.w>.001&&vE<.001){ float nv=clamp(-dot(V,n),0.,1.), fr=pow(1.-nv,5.); vec3 ne=texture2D(tNeon,(vP.xz+r.xz*7.-uCalleM.xy)*uCalleM.zw,1.).rgb;      // lo que refleja: el cielo, la luz de los rótulos y una franja de fachadas encendidas
    vec3 rr=normalize(r+vec3(0.,.03,0.)), env=cielo(rr)*.55+ne*ne*uNeon*.8; float fa=smoothstep(.40,.02,abs(rr.y-.10))*uNeon; env+=fa*vec3(.30,.20,.24);      // el resplandor de las fachadas, sin dibujo: con ventanas pintadas salían ondas en las caras planas
    float sol=pow(max(0.,dot(reflect(V,n),uLuz)),70.);
    if(vMat>.9){                                    // pintura metalizada con laca: color más hondo, escamas y reflejo limpio; con lluvia, gotas en lo que mira arriba
      float esc=texture2D(uRuido,vSu.xy*7.3+vSu.zz*5.1).a, go=texture2D(uRuido,vSu.xz*5.+vSu.yy*3.).b;
      c=c*.85+env*(.10+.90*fr)*1.15+(env+vC*.4)*.10*smoothstep(.74,.84,esc)*(1.-fr)+uSolColor*sh*sol*.7+env*.30*uMojado*smoothstep(.82,.88,go)*max(0.,n.y); }
    else if(vMat>.76&&vMat<.81){ c=vec3(.010,.014,.020)+vC*.25+env*(.14+.86*fr)*1.3+uSolColor*sh*sol*1.6; }      // cristal: casi negro por dentro y muy reflectante
    else if(vMat>.82&&vMat<.87){ c=c*.22+env*(.50+.50*fr)*(vC*1.6+.25)+uSolColor*sh*sol*2.; }                       // cromado
    else if(vMat>.60&&vMat<.65){ c=c*.70+env*.04*fr; }                                                                // goma y plástico: mate
    else c+=env*(.05+.75*pow(1.-nv,4.))+uSolColor*sh*sol*.55; }
  #ifdef VAGON
  c+=vC*vec3(.46,.41,.35)*(.85+.15*n.y);
  #endif
  // las ventanas encendidas del tren y del autobús, por dentro (v20261223z11): respaldos de los asientos, barra y postes, luz de techo y
  // el cielo reflejado en el cristal. Se reconocen por su color (VID de maquinas.py) y usan la posición propia de la pieza (vSu): el
  // dibujo no resbala al moverse el tren
  if(vE>.001&&vSu.y>.86&&vSu.y<2.74&&abs(n.y)<.3&&distance(vC,vec3(1.,.571,.227))<.14){ float u=vSu.x, y=vE>.745?(vSu.y-1.5)/.78:(vSu.y-.85)/1.9, nv=clamp(-dot(V,n),0.,1.);      // la ventana del autobús (luz .04) va de 1,50 a 2,28 m; la del tren (.035), de 0,85 a 2,75
    float k=.78+.34*y; k*=1.-.42*step(y,.34)*step(fract(u/1.1+.2),.66); k*=1.-.5*step(abs(y-.70),.012); k*=1.-.45*step(abs(fract(u/2.2)-.5),.012)*step(y,.70);
    k+=.35*step(abs(y-.93),.03); c=c*k; vec3 rr=reflect(V,n); rr.y=abs(rr.y); c=mix(c,cielo(normalize(rr))*.7+c*.25,.08+.55*pow(1.-nv,4.)); }
  c+=uHalo*pow(1.-abs(dot(V,n)),3.)*.35*(.3+.7*max(0.,dot(V,uSol)));
  gl_FragColor=vec4(conNiebla(c,vP),1.); }`,
};
