// Shaders for the room. One surface shader covers every material; the CLS_* define picks the variant.
export const COMMON = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D; precision highp samplerCube;
#define PI 3.14159265
float lum(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+17.; a*=.5; } return s; }
`;

export const SURF_V = /* glsl */`
in vec4 aCol; in vec2 aLM; in vec2 aUV; in float aRough; in vec3 aNor; in vec3 aPos;
uniform float uUS; uniform vec3 uOff; uniform float uSpin; uniform vec3 uPivot;
uniform sampler2D tVL;
out vec3 vW, vN, vC; out vec2 vLM, vUV; out float vR; out vec3 vE;
void main(){
  vec3 p = aPos*8.; vec3 n = normalize(aNor);
  #ifdef SPIN
  p -= uPivot; float c=cos(uSpin), s=sin(uSpin); p.xz = mat2(c,-s,s,c)*p.xz; n.xz = mat2(c,-s,s,c)*n.xz; p += uPivot;
  #endif
  p += uOff;
  vW = p; vN = n; vC = pow(aCol.rgb, vec3(2.2)); vR = aRough; vUV = aUV*uUS; vLM = aLM;
  #ifdef LM_V
  vE = textureLod(tVL, aLM, 0.).rgb;
  #else
  vE = vec3(0.);
  #endif
  gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
}`;

export const SURF_F = /* glsl */`
in vec3 vW, vN, vC; in vec2 vLM, vUV; in float vR; in vec3 vE;
uniform sampler2D tLM, tDet, tNor, tArt; uniform samplerCube tEnv;
uniform vec3 uEnvPos, uBoxMin, uBoxMax, uEm; uniform vec4 uTint; uniform float uEnvOn, uTime, uEnvLod, uDetScale, uDetPow, uDetMean, uNorK, uDay;
out vec4 o;
vec3 boxDir(vec3 p, vec3 d){
  vec3 bmin=uBoxMin, bmax=uBoxMax; if(p.z < -2.95) { bmin=vec3(1.12,0.,-4.01); bmax=vec3(3.48,2.77,0.); }
  vec3 a=(bmax-p)/d, b=(bmin-p)/d, m=max(a,b); float t=min(min(m.x,m.y),m.z); return p+d*max(t,0.)-uEnvPos;
}
vec3 lmBi(vec2 u){ 
  #ifdef BICUBIC
  vec2 S=vec2(textureSize(tLM,0)); vec2 p=u*S-.5, f=fract(p); p-=f; vec2 w0=(1.-f)*(1.-f)*(1.-f)/6., w1=(4.-6.*f*f+3.*f*f*f)/6., w3=f*f*f/6., w2=1.-w0-w1-w3, g0=w0+w1, g1=w2+w3, h0=(p+w1/g0-.5)/S, h1=(p+w3/g1+1.5)/S;
  return g0.y*(g0.x*textureLod(tLM,h0,0.).rgb+g1.x*textureLod(tLM,vec2(h1.x,h0.y),0.).rgb)+g1.y*(g0.x*textureLod(tLM,vec2(h0.x,h1.y),0.).rgb+g1.x*textureLod(tLM,h1,0.).rgb);
  #else
  return textureLod(tLM,u,0.).rgb;
  #endif
}
vec3 envSpec(vec3 r, float rough){ return textureLod(tEnv, boxDir(vW,r), sqrt(rough)*uEnvLod*.92).rgb; }
vec3 perturb(vec3 n, vec3 t, float k){
  vec3 q0=dFdx(vW), q1=dFdy(vW); vec2 s0=dFdx(vUV), s1=dFdy(vUV); vec3 a=cross(q1,n), b=cross(n,q0);
  vec3 T=a*s0.x+b*s1.x, B=a*s0.y+b*s1.y; float m=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20)); return normalize(T*m*t.x*k+B*m*t.y*k+n*max(t.z,.2));
}
vec2 brdf(float r, float nv){ vec4 c0=vec4(-1.,-.0275,-.572,.022), c1=vec4(1.,.0425,1.04,-.04); vec4 a=r*c0+c1; float x=min(a.x*a.x,exp2(-9.28*nv))*a.x+a.y; return vec2(-1.04,1.04)*x+a.zw; }
void main(){
  vec3 V=normalize(cameraPosition-vW), N=normalize(vN); 
  #ifdef TWO
  if(dot(N,V)<0.) N=-N;
  #endif
  vec3 Ng=N; float nv=clamp(dot(N,V),.02,1.);
#if defined(CLS_LED)
  #ifdef ACC
  o=vec4(uEm,1.);
  #else
  o=vec4(vC*uEm,1.);
  #endif
  return;
#elif defined(CLS_SCREEN)
  vec2 uv=vUV;
  #ifdef TV
  float w=1.-smoothstep(0.,.30,uv.y); uv.y+=w*.0016*(vn(uv*vec2(26.,150.)+vec2(uTime*.12,uTime*.5))-.5);
  #endif
  vec3 em=pow(texture(tArt,uv).rgb,vec3(2.2))*uEm; vec3 R=reflect(-V,N); float F=.04+.96*pow(1.-nv,5.);
  o=vec4(em+envSpec(R,.12)*F*uEnvOn+vec3(.0012),1.); return;
#elif defined(CLS_GLASS)
  vec3 R=reflect(-V,N); float F=.04+.96*pow(1.-nv,5.); 
  #ifdef SMOKE
  o=vec4(envSpec(R,.03)*F*.65*uEnvOn, .62*(1.-F)); 
  #else
  o=vec4(envSpec(R,.05)*F*.55*uEnvOn, .965*(1.-F));
  #endif
  return;
#else
  vec3 alb=mix(vC,uTint.rgb,uTint.a); float rough=clamp(vR,.05,1.), metal=0., coat=0., fuzz=0.;
  #ifdef LM_V
  vec3 E=vE;
  #else
  vec3 E=lmBi(vLM);
  #endif
  #ifdef CLS_METAL
  metal=1.;
  #endif
  #ifdef CLS_GLOSS
  coat=1.;
  #endif
  #ifdef DETAIL
  vec2 duv=vUV*uDetScale; float d=lum(pow(texture(tDet,duv).rgb,vec3(2.2)))/uDetMean; d=pow(max(d,.001),uDetPow);
    #ifdef CLS_FLOOR
    alb=vec3(.138,.106,.081)*d; rough=mix(.44,.62,clamp(d-.5,0.,1.)); 
    #else
    alb*=d;
    #endif
  vec3 nt=texture(tNor,duv).xyz*2.-1.; N=perturb(N,nt,uNorK);
    #if defined(CLS_LINEN)||defined(CLS_WOOL)||defined(CLS_KNIT)
    fuzz=1.;
    #endif
  #endif
  #ifdef CLS_WALL
  { vec2 q=vUV*240.; float e=.6, a=fbm(q), bx=fbm(q+vec2(e,0.)), by=fbm(q+vec2(0.,e)); float fw=clamp(1.-length(fwidth(q))*.6,0.,1.); N=perturb(N,vec3((a-bx)*.075*fw,(a-by)*.075*fw,1.),1.); alb*=.97+.06*fbm(vUV*2.3); if(vW.z<-2.96 && (vW.x<1.2||vW.x>3.4)) E*=mix(.5,1.,smoothstep(.33,.46,vW.y)); }
  #endif
  #ifdef CLS_PRINT
  alb=pow(texture(tArt,vUV).rgb,vec3(2.2));
  #endif
  #ifdef CLS_PANEL
  vec3 pe=pow(texture(tArt,vUV).rgb,vec3(2.2))*.55; alb=vec3(.008); rough=.1; 
  #endif
  #ifdef CLS_PROP
  vec4 pt=texture(tArt,vUV); if(pt.a<.45) discard;
    #ifdef LEAF
    if(max(pt.r,max(pt.g,pt.b))<.05) discard;
    #endif
 alb=pow(pt.rgb,vec3(2.2)); rough=.55;
  #endif
  // detail normals bend the baked light: compare the blurred surroundings along both normals
  float eg=lum(textureLod(tEnv,Ng,uEnvLod-1.6).rgb)+.004; 
  float ed=lum(textureLod(tEnv,N,uEnvLod-1.6).rgb)+.004; float bend=clamp(mix(1.,ed/eg,.85*uEnvOn),.55,1.55);
  float edge=clamp(1.+(dot(N,V)-dot(Ng,V))*.55,.6,1.4);
  vec3 dif=alb*(1.-metal)*E*bend*edge;
  rough=clamp(rough+.45*length(fwidth(N)),.05,1.); vec3 R=reflect(-V,N); float nvd=clamp(dot(N,V),.02,1.); vec3 F0=mix(vec3(.04),alb,metal); vec2 ab=brdf(rough,nvd);
  float so=clamp(lum(E)/(eg*.9+.002),0.,1.); so=mix(sqrt(so),1.,.12);
  vec3 spec=envSpec(R,rough)*(F0*ab.x+ab.y)*so;
  if(coat>0.){ float Fc=.04+.96*pow(1.-nv,5.); spec+=envSpec(reflect(-V,Ng),.06)*Fc*so; }
  spec*=mix(1.,.12,smoothstep(.25,.9,length(fwidth(Ng))));
  if(fuzz>0.) spec*=.32;
  vec3 c=dif+spec*uEnvOn+alb*(1.-metal)*.0013;
  c+=alb*E*fuzz*pow(1.-nv,3.)*.9;
  #ifdef CLS_PANEL
  c+=pe;
  #endif
  #ifdef CLS_PROP
    #ifdef LEAF
    c+=alb*E*.25;
    #endif
  #endif
  o=vec4(c,1.);
#endif
}`;

export const RUG_V = /* glsl */`
in vec2 aUV; uniform vec2 uLa,uLb,uLc; uniform float uN; out vec2 vP; out float vH; out vec2 vL; out vec3 vW;
void main(){ float k=(uN-float(gl_InstanceID))/uN; vH=k; vec2 q=aUV; vec2 m=q*vec2(2.5,2.05); vP=m; vL=uLa+(uLb-uLa)*q.x+(uLc-uLa)*q.y;
  vec2 d=min(q,1.-q)*vec2(2.5,2.05); float e=clamp(min(d.x,d.y)/.035,0.,1.); float clump=vn(m*9.)*.5+vn(m*23.)*.5; float h=.032*(.65+.5*clump)*sqrt(e);
  vec2 lean=(vec2(vn(m*5.+3.),vn(m*5.+31.))-.5)*.034+(vec2(vn(m*19.),vn(m*19.+7.))-.5)*.016; vec3 p=vec3(1.05+m.x,.010+k*h,-.70-m.y); p.xz+=lean*k*k*vec2(1.,-1.); 
  vec2 out2=sign(q-.5)*(1.-smoothstep(0.,.05,d.xy)); p.xz+=out2*vec2(1.,-1.)*k*.014; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
export const RUG_F = /* glsl */`
in vec2 vP; in float vH; in vec2 vL; in vec3 vW; uniform sampler2D tLM; uniform float uN; uniform vec3 uCol; out vec4 o;
void main(){ float D=330.; vec2 g=vP*D; float fw=max(length(dFdx(g)),length(dFdy(g))); vec2 id=floor(g), f=fract(g)-.5; float r=h21(id); vec2 j=(vec2(h21(id+3.1),h21(id+9.7))-.5)*.5; float len=.45+.55*r; float rad=.62*(1.-vH/len*.75); float a=1.-smoothstep(rad-.12,rad+.12,length(f-j));
  float far=clamp((fw-.7)/1.6,0.,1.); float cov=1.-vH*.62-(.25*vn(vP*60.)); a=mix(a*step(vH,len),step(h21(id*.37+vH*7.),cov*.9),far); if(vH>1.5/uN && a<.5) discard;
  float cl=vn(vP*14.)*.6+vn(vP*41.)*.4; vec3 alb=uCol*(.70+.5*cl)*(.86+.28*r*(1.-far)); float ao=mix(.30,1.18,pow(vH,.8)); vec3 E=texture(tLM,vL).rgb; vec3 V=normalize(cameraPosition-vW); o=vec4(alb*E*ao*(1.+.5*pow(max(0.,1.-V.y),3.)),1.); }`;

export const QUAD_V = /* glsl */`in vec3 position; out vec2 u; void main(){ u=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
const SUM = f => Array.from({length:9},(_,i)=>`if(w[${i}].x>0.) c+=w[${i}]*${f(i)};`).join('\n');
const HEADC = `in vec2 u; out vec4 o; uniform sampler2D t0,t1,t2,t3,t4,t5,t6,t7,t8,tC; uniform vec3 w[9]; uniform vec2 s[9]; uniform float ck, aN; uniform vec2 cs;
float d1(float x,vec2 k){ return k.x*(exp2(x*k.y)-1.); } vec3 d3(vec3 x,vec2 k){ return k.x*(exp2(x*k.y)-1.); }
vec3 chr(float i){ vec2 q=clamp(u,.75/cs,1.-.75/cs); return textureLod(tC,(vec2(mod(i,3.),floor(i/3.))+q)/3.,0.).rgb*ck; }
void main(){ vec3 c=vec3(0.);`, TAILC = `o=vec4(c+vec3(.00045,.0005,.0007),1.); }`;
export const COMP_F = HEADC+SUM(i=>`d1(textureLod(t${i},u,0.).r,s[${i}])*${i===7?'mix(chr(7.),vec3(1.),aN)':`chr(${i}.)`}`)+TAILC;
export const COMPV_F = HEADC+SUM(i=>i===7?`mix(d3(textureLod(t7,u,0.).rgb,s[7]),vec3(lum(d3(textureLod(t7,u,0.).rgb,s[7]))),aN)`:`d3(textureLod(t${i},u,0.).rgb,s[${i}])`)+TAILC;
export const DOWN_F = /* glsl */`in vec2 u; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float first;
void main(){ vec3 a=texture(t,u).rgb*4.; vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 k=vec2(i%2==0?-1.:1.,i<2?-1.:1.); c+=texture(t,u+k*px).rgb; c+=texture(t,u+k*px*2.).rgb*.5; } c=(a+c)/10.; if(first>.5){ c=min(c,vec3(18.)); float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.55,2.4,l); } o=vec4(c,1.); }`;
export const UP_F = /* glsl */`in vec2 u; out vec4 o; uniform sampler2D t,b; uniform vec2 px; uniform float k;
void main(){ vec3 c=texture(t,u).rgb*4.; for(int i=0;i<4;i++){ float a=float(i)*1.5708; vec2 d=vec2(cos(a),sin(a)); c+=texture(t,u+d*px*1.2).rgb*2.; c+=texture(t,u+vec2(d.x-d.y,d.x+d.y)*px*1.0).rgb; } o=vec4(c/16.*k+texture(b,u).rgb,1.); }`;
export const DOF_F = /* glsl */`in vec2 u; out vec4 o; uniform sampler2D t,dep; uniform vec2 px; uniform float foc,ap,near,far,asp;
float z(vec2 p){ float d=texture(dep,p).r*2.-1.; return 2.*near*far/(far+near-d*(far-near)); }
float coc(float d){ return clamp(9.*ap*(d-foc)/max(d,.05),-1.,1.); }
void main(){ float dc=z(u), cc=coc(dc); vec4 s=vec4(texture(t,u).rgb,1.); float R=.020; float g=2.39996; float r0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*1.3; float mr=abs(cc); for(int i=0;i<16;i++){ float a=float(i)*g; vec2 q=u+vec2(cos(a),sin(a))*sqrt((float(i)+.5)/16.)*R*vec2(1.,asp); float dq=z(q); if(dq<dc) mr=max(mr,abs(coc(dq))); } mr=clamp(mr+.05,.05,1.);
 for(int i=1;i<N;i++){ float fr=sqrt(float(i)/float(N))*mr; vec2 d=vec2(cos(float(i)*g+r0),sin(float(i)*g+r0))*fr; vec2 p=u+d*R*vec2(1.,asp); float di=z(p), ci=coc(di); float m=abs(ci); if(di>dc) m=min(m,abs(cc)*1.2+.0001); float w=smoothstep(fr-.6*mr*.16-.004,fr+.04*mr+.004,m); vec3 c=min(texture(t,p).rgb,vec3(14.)); w*=1.+.6*smoothstep(1.,6.,lum(c)); s+=vec4(c*w,w); } o=vec4(s.rgb/s.a,abs(cc)); }`;
export const FINAL_F = /* glsl */`in vec2 u; out vec4 o; uniform sampler2D t,bl; uniform float ex,bk,time,vig,fade; uniform vec2 res;
vec3 agxc(vec3 x){ vec3 x2=x*x,x4=x2*x2; return 15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232; }
vec3 agx(vec3 c){ const mat3 a=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956), m=mat3(.856627,.137319,.11189824,.0951212,.761242,.0767994,.0482516,.101439,.811302), mi=mat3(1.1271006,-.1413298,-.14132976,-.1106066,1.1578237,-.11060664,-.0164939,-.0164939,1.2519364), b=mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187);
 c=m*(a*c); c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.); c=agxc(c); float l=dot(c,vec3(.2126,.7152,.0722)); c=pow(max(c,0.),vec3(1.12))*1.0; l=dot(c,vec3(.2126,.7152,.0722)); c=max(l+(c-l)*1.16,0.); c=mi*c; c=pow(max(c,0.),vec3(2.2)); return clamp(b*c,0.,1.); }
void main(){ vec2 q=u-.5; vec3 c=texture(t,u).rgb; c+=texture(bl,u).rgb*bk; c*=ex*vec3(.930,1.,1.140); c*=mix(1.,1.-dot(q,q)*.75,vig); c=agx(c); c=mix(12.92*c,1.055*pow(max(c,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,c)); float n=fract(52.98*fract(dot(gl_FragCoord.xy+mod(time*60.,64.)*5.6,vec2(.0671,.00584)))); c+=(n-.5)*(2.2/255.); o=vec4(c*fade,1.); }`;
export const MIST_V = /* glsl */`in vec2 position; uniform float uTime; uniform vec3 uO; out vec2 q; out float a,s;
void main(){ float i=float(gl_InstanceID); float l=fract(uTime*.16+i/16.); s=i*7.3; float y=l*.34; vec3 c=uO+vec3(.03*sin(l*5.+i*1.7+uTime*.3)*l+.035*l*l,y,-.025*l*sin(i*2.1)); float r=.0115+.055*l; vec3 X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); q=position; a=smoothstep(0.,.06,l)*pow(1.-l,1.6); gl_Position=projectionMatrix*viewMatrix*vec4(c+(X*position.x+Y*position.y*1.25)*r,1.); }`;
export const MIST_F = /* glsl */`in vec2 q; in float a,s; uniform float uTime; uniform vec3 uL; out vec4 o; void main(){ float d=dot(q,q); if(d>1.) discard; float n=fbm(q*1.7+vec2(s,s-uTime*.5)); float k=a*(1.-d)*(1.-d)*smoothstep(.22,.75,n)*.21; o=vec4(uL*k,1.-k*.5); }`;
export const SKY_F = /* glsl */`in vec2 u; out vec4 o; uniform sampler2D n,d; uniform float k,ex; void main(){ vec3 a=pow(texture(n,u).rgb,vec3(2.2))*.34, b=pow(texture(d,u).rgb,vec3(2.2))*2.5; o=vec4(mix(a,b,k),1.); }`;
