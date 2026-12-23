// GLSL compartilhado: ruído, céu procedural, buraco negro com lente gravitacional.

export const NOISE = /* glsl */`
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+10.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm(vec3 p){float a=0.5,s=0.0;for(int i=0;i<5;i++){s+=a*snoise(p);p*=2.03;a*=0.5;}return s;}
float fbm3(vec3 p){float a=0.5,s=0.0;for(int i=0;i<3;i++){s+=a*snoise(p);p*=2.03;a*=0.5;}return s;}
float hash13(vec3 p){p=fract(p*0.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 hash33(vec3 p){p=fract(p*vec3(0.1031,0.1030,0.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
`;

export const SKY = /* glsl */`
vec3 starTint(float h){
  return mix(vec3(1.0,0.72,0.5), vec3(0.7,0.82,1.0), smoothstep(0.2,0.9,h));
}
vec3 starLayer(vec3 d, float scale, float thr, float gain){
  vec3 p=d*scale;
  vec3 c=floor(p);
  vec3 f=fract(p);
  float h=hash13(c);
  if(h<thr) return vec3(0.0);
  vec3 o=hash33(c)*0.7+0.15;
  float dist=length(f-o);
  float b=pow(hash13(c+11.7),4.0)*gain+0.15*gain;
  return starTint(hash13(c+3.1))*b*exp(-dist*dist*90.0);
}
// céu real: Via Láctea e estrelas da NASA (Deep Star Maps 2020), em coordenadas equatoriais
uniform mat3 uSkyM;
uniform sampler2D uMilky;
uniform sampler2D uStarMap;
uniform float uStarK;
vec3 sky(vec3 d){
  vec3 m=uSkyM*d;
  vec2 uv=vec2(0.5-atan(m.y,m.x)/6.2831853,0.5+asin(clamp(m.z,-1.0,1.0))/3.14159265);
  vec3 mw=textureLod(uMilky,uv,0.0).rgb;
  float l=dot(mw,vec3(0.3,0.59,0.11));
  // leve realce de cor; o preto do espaço continua preto
  vec3 col=max(mix(vec3(l),mw,1.35),0.0)*(0.30+0.45*l);
  if(uStarK>0.0) col+=textureLod(uStarMap,uv,0.0).rgb*uStarK;
  // poeira de estrelas fracas demais para o catálogo, mais densa onde a Via Láctea brilha
  col+=starLayer(m,420.0,0.94-l*0.30,0.34);
  col+=starLayer(m,950.0,0.80-l*0.55,0.26)*(0.25+l*2.5);
  return col;
}
`;

export const skyVert = /* glsl */`
varying vec3 vDir;
void main(){
  vDir=normalize(position);
  vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.0);
  gl_Position=p.xyww;
}`;
// estrelas de catálogo: tamanho em pixels, no infinito
export const starsVert = /* glsl */`
attribute float mag;
attribute vec3 tint;
uniform float uPx;
varying vec3 vC;
void main(){
  vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.0);
  gl_Position=p.xyww;
  float s=(1.7+5.6*pow(mag,2.6))*uPx;
  gl_PointSize=max(s,1.5)*2.0;
  // cor mais saturada nas brilhantes, como em foto de longa exposição
  vec3 c=pow(tint,vec3(2.2));
  vC=c*(0.16+0.95*pow(mag,1.7))*min(1.0,s/1.5);
}`;
export const starsFrag = /* glsl */`
varying vec3 vC;
void main(){
  float d=length(gl_PointCoord-0.5)*2.0;
  float a=exp(-d*d*9.0)+0.10*exp(-d*3.5)*(1.0-smoothstep(0.7,1.0,d));
  if(d>1.0) discard;
  gl_FragColor=vec4(vC*a,1.0);
}`;
export const skyFrag = NOISE + SKY + /* glsl */`
varying vec3 vDir;
// teto de brilho: uma estrela de um pixel só, muito intensa, vira um quadrado no bloom
void main(){ gl_FragColor=vec4(min(sky(normalize(vDir)),vec3(1.5)),1.0); }`;

// --------- Buraco negro (Schwarzschild, unidades: raio do horizonte = 1) ---------
export const bhVert = /* glsl */`
varying vec3 vWorld;
void main(){
  vec4 w=modelMatrix*vec4(position,1.0);
  vWorld=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;

export const bhFrag = NOISE + SKY + /* glsl */`
uniform vec3 uCenter;
uniform float uScale;
uniform float uRadius;
uniform float uTime;
varying vec3 vWorld;

const float DISK_IN=3.0;
const float DISK_OUT=13.0;

vec3 heat(float x){
  // rampa de cor de corpo negro aproximada
  x=clamp(x,0.0,2.0);
  vec3 c=mix(vec3(0.35,0.03,0.0),vec3(1.0,0.32,0.05),smoothstep(0.0,0.35,x));
  c=mix(c,vec3(1.0,0.78,0.45),smoothstep(0.3,0.75,x));
  c=mix(c,vec3(1.0,0.97,0.9),smoothstep(0.7,1.1,x));
  c=mix(c,vec3(0.72,0.84,1.0),smoothstep(1.1,1.7,x));
  return c;
}

// gás turbulento em coordenadas de espiral logarítmica: redemoinhos alongados pelo cisalhamento
float gas(vec3 hit, float r, float ang, float seed){
  float lr=log(r);
  float A=ang+lr*1.7;
  vec3 q=vec3(cos(A)*1.5,sin(A)*1.5,lr*3.6+seed);
  vec3 w=vec3(fbm3(q*0.9+seed),fbm3(q*0.9+4.7),fbm3(q*0.9+9.1));
  q+=w*0.85;
  float n=fbm(q*1.15)*0.5+0.5;
  float fil=1.0-abs(snoise(q*vec3(2.3,2.3,3.4)+w*1.6));
  float fine=1.0-abs(snoise(q*vec3(5.5,5.5,9.0)+w*3.0));
  return clamp(n*1.0+fil*fil*0.30+fine*fine*0.07-0.17,0.0,1.3);
}

vec4 disk(vec3 hit, float r, vec3 dir){
  float a=atan(hit.z,hit.x);
  float omega=1.6*pow(r,-1.5);
  // o gás interno gira mais rápido e enrolaria o desenho em listras sem fim;
  // duas camadas se renovam alternadas, então ele cisalha sem nunca virar anel
  const float T=15.0;
  float p0=fract(uTime/T), p1=fract(uTime/T+0.5);
  float s0=floor(uTime/T), s1=floor(uTime/T+0.5);
  float base=a+uTime*0.09;
  float g0=gas(hit,r,base+omega*(p0-0.5)*T,mod(s0,29.0)*3.7);
  float g1=gas(hit,r,base+omega*(p1-0.5)*T,mod(s1,29.0)*3.7+51.0);
  float k=abs(1.0-2.0*p0);
  float g=mix(g0,g1,smoothstep(0.0,1.0,k));
  // a mistura das camadas perde contraste no meio; compensa
  float tex=pow(clamp(0.5+(g-0.5)*(1.12+0.5*(1.0-abs(2.0*k-1.0))),0.0,1.5),1.75)*1.75+0.06;

  float prof=pow(r/DISK_IN,-0.75)*pow(max(1.0-sqrt(DISK_IN/r),0.0),0.25)*2.6;
  // Doppler relativístico + desvio gravitacional
  vec3 vdir=normalize(vec3(hit.z,0.0,-hit.x));
  float beta=sqrt(0.5/(r-1.0));
  float gamma=1.0/sqrt(1.0-beta*beta);
  float delta=1.0/(gamma*(1.0+beta*dot(vdir,dir)));
  float shift=delta*sqrt(1.0-1.0/r);
  float I=prof*pow(shift,3.0)*tex;
  vec3 col=heat(prof*0.56*shift*(0.72+0.36*min(tex,1.6))+0.04)*I*0.6;
  float ro=r+(0.55-g)*4.5;
  float edge=smoothstep(DISK_IN,DISK_IN+0.6,r)*(1.0-smoothstep(DISK_OUT-5.5,DISK_OUT-0.6,ro))*(1.0-smoothstep(DISK_OUT-1.0,DISK_OUT,r));
  float alpha=clamp((0.12+tex*0.95)*edge,0.0,1.0);
  return vec4(col*edge,alpha);
}

void main(){
  vec3 ro=(cameraPosition-uCenter)/uScale;
  vec3 rd=normalize(vWorld-cameraPosition);
  float R=uRadius;
  float b=dot(ro,rd);
  float c=dot(ro,ro)-R*R;
  float h=b*b-c;
  vec3 p=ro;
  if(c>0.0){
    if(h<0.0){ gl_FragColor=vec4(sky(rd),1.0); return; }
    p=ro+rd*max(-b-sqrt(h),0.0);
  }
  vec3 v=rd;
  vec3 hv=cross(p,v);
  float h2=dot(hv,hv);
  vec3 col=vec3(0.0);
  float trans=1.0;
  bool captured=false;
  for(int i=0;i<STEPS;i++){
    float r=length(p);
    float dt=clamp(STEPK*r,0.04,1.4);
    vec3 acc=-1.5*h2*p/pow(r,5.0);
    vec3 prev=p;
    v+=acc*dt;
    p+=v*dt;
    if(prev.y*p.y<0.0){
      float f=prev.y/(prev.y-p.y);
      vec3 hit=mix(prev,p,f);
      float rr=length(hit.xz);
      if(rr>DISK_IN&&rr<DISK_OUT){
        vec4 d=disk(hit,rr,normalize(v));
        col+=trans*d.rgb*d.a;
        trans*=1.0-d.a;
      }
    }
    float rn=length(p);
    if(rn<1.0){captured=true;break;}
    if(rn>R&&dot(p,v)>0.0)break;
    if(trans<0.02)break;
  }
  if(!captured) col+=trans*sky(normalize(v));
  gl_FragColor=vec4(col,1.0);
}`;

// --------- Partículas suaves ---------
export const pointsVert = /* glsl */`
attribute float size;
attribute vec3 color;
attribute float seed;
uniform float uTime;
uniform float uPx;
uniform float uSpin;
uniform float uMax;
varying vec3 vColor;
varying float vTw;
void main(){
  vec3 pos=position;
  if(uSpin>0.0){
    float r=length(pos.xz);
    float a=-uTime*uSpin*18.0/(r+25.0);
    float cs=cos(a), sn=sin(a);
    pos.xz=mat2(cs,-sn,sn,cs)*pos.xz;
  }
  vec4 mv=modelViewMatrix*vec4(pos,1.0);
  gl_PointSize=clamp(min(size*uPx*(300.0/-mv.z),uMax*uPx),0.0,256.0);
  vColor=color;
  vTw=0.75+0.25*sin(uTime*(0.6+seed*2.0)+seed*40.0);
  gl_Position=projectionMatrix*mv;
}`;
export const pointsFrag = /* glsl */`
uniform float uAlpha;
uniform float uSharp;
varying vec3 vColor;
varying float vTw;
void main(){
  vec2 c=gl_PointCoord-0.5;
  float d=dot(c,c);
  float a=exp(-d*uSharp);
  if(a<0.01) discard;
  gl_FragColor=vec4(vColor*vTw*a, a*uAlpha);
}`;

// --------- Estrela com superfície turbulenta (Betelgeuse / anã branca / pulsar) ---------
export const starVert = /* glsl */`
varying vec3 vPos;
varying vec3 vN;
varying vec3 vW;
void main(){
  vPos=position;
  vN=normalize(mat3(modelMatrix)*normal);
  vec4 w=modelMatrix*vec4(position,1.0);
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
export const starFrag = NOISE + /* glsl */`
uniform float uTime;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform float uScaleN;
uniform float uGain;
uniform float uLimb;
varying vec3 vPos;
varying vec3 vN;
varying vec3 vW;
void main(){
  vec3 d=normalize(vPos);
  float t=uTime;
  vec3 warp=vec3(fbm3(d*1.5+t*0.015),fbm3(d*1.5+5.0-t*0.012),fbm3(d*1.5+9.0))*0.6;
  float big=fbm(d*uScaleN+warp+t*0.01);
  float fine=fbm3(d*uScaleN*4.0-t*0.03);
  float cells=1.0-abs(snoise(d*uScaleN*1.6+warp*2.0+t*0.02));
  float x=clamp(0.5+big*0.8+fine*0.25+cells*0.25,0.0,1.4);
  vec3 col=mix(uC1,uC2,smoothstep(0.2,0.75,x));
  col=mix(col,uC3,smoothstep(0.8,1.25,x));
  vec3 V=normalize(cameraPosition-vW);
  float mu=clamp(dot(normalize(vN),V),0.0,1.0);
  float limb=pow(mu,uLimb);
  col*=mix(0.25,1.0,limb);
  col+=uC2*pow(1.0-mu,3.0)*0.6;
  gl_FragColor=vec4(col*uGain,1.0);
}`;

// --------- Brilho volumétrico ao redor de esferas ---------
export const glowVert = /* glsl */`
varying vec3 vW;
void main(){
  vec4 w=modelMatrix*vec4(position,1.0);
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
export const glowFrag = /* glsl */`
uniform vec3 uCenter;
uniform float uR;
uniform float uW;
uniform vec3 uColor;
uniform float uPow;
varying vec3 vW;
void main(){
  vec3 rd=normalize(vW-cameraPosition);
  vec3 oc=uCenter-cameraPosition;
  float t=dot(oc,rd);
  float d=length(oc-rd*t);
  float x=max(d-uR,0.0)/uW;
  float g=pow(clamp(1.0-x,0.0,1.0),uPow);
  if(t<0.0) g=0.0;
  gl_FragColor=vec4(uColor*g,1.0);
}`;

// --------- Feixe do pulsar ---------
export const beamVert = /* glsl */`
varying vec2 vUv;
varying vec3 vN;
varying vec3 vW;
void main(){
  vUv=uv;
  vN=normalize(mat3(modelMatrix)*normal);
  vec4 w=modelMatrix*vec4(position,1.0);
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
export const beamFrag = NOISE + /* glsl */`
uniform float uTime;
uniform vec3 uColor;
uniform float uSoft;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vW;
void main(){
  vec3 V=normalize(cameraPosition-vW);
  float facing=abs(dot(normalize(vN),V));
  float along=vUv.y; // 1 = ponta próxima à estrela
  float fade=pow(along,1.8)*smoothstep(1.0,0.97,along);
  // pulsos de partículas viajando para fora ao longo do feixe
  float pulse=clamp(snoise(vec3(along*16.0+uTime*3.5,0.0,0.0))*0.5+0.5,0.0,1.0);
  float fil=clamp(snoise(vec3(along*3.0,vW.x*0.05,vW.z*0.05))*0.5+0.5,0.0,1.0);
  float a=pow(facing,uSoft)*fade*(0.45+0.4*pulse+0.15*fil);
  gl_FragColor=vec4(max(uColor*a,vec3(0.0)),1.0);
}`;

// remove pixels inválidos (NaN/negativos) antes do bloom, que os espalharia em cruz
export const sanitizeShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); if(any(isnan(c))||any(isinf(c))) c=vec4(0.0,0.0,0.0,1.0); gl_FragColor=vec4(clamp(c.rgb,0.0,60.0),1.0); }'
};

// --------- Linhas de campo ---------
export const lineVert = /* glsl */`
attribute float prog;
varying float vP;
void main(){ vP=prog; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
export const lineFrag = /* glsl */`
uniform float uTime;
uniform vec3 uColor;
varying float vP;
void main(){
  float pulse=pow(fract(vP*3.0-uTime*0.6),8.0);
  float a=0.22+pulse*1.2;
  gl_FragColor=vec4(uColor*a,1.0);
}`;

// --------- Terra ao lado da anã branca (mesmos mapas do sistema solar) ---------
export const earthVert = /* glsl */`
varying vec2 vUv;
varying vec3 vN;
varying vec3 vW;
void main(){
  vUv=uv;
  vN=normalize(mat3(modelMatrix)*normal);
  vec4 w=modelMatrix*vec4(position,1.0);
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
export const earthFrag = /* glsl */`
uniform sampler2D uMap;
uniform sampler2D uData;
uniform vec3 uLight;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vW;
void main(){
  // uData: nuvens no vermelho, luzes das cidades no verde
  vec3 data=texture2D(uData,vUv).rgb;
  vec3 col=mix(texture2D(uMap,vUv).rgb,vec3(0.92),data.r*0.9);
  vec3 N=normalize(vN);
  vec3 L=normalize(uLight-vW);
  float nl=dot(N,L);
  float diff=clamp(nl,0.0,1.0);
  float rim=pow(1.0-clamp(dot(N,normalize(cameraPosition-vW)),0.0,1.0),3.0);
  vec3 outc=col*diff*vec3(1.15,1.25,1.5)*1.2+vec3(0.3,0.55,1.0)*rim*smoothstep(-0.15,0.6,nl)*0.9;
  outc+=vec3(1.0,0.72,0.38)*data.g*(1.0-smoothstep(-0.2,0.05,nl))*(1.0-data.r*0.8);
  gl_FragColor=vec4(outc,1.0);
}`;

// --------- Nebulosa volumétrica (emissão + absorção, pilares de poeira) ---------
export const nebulaFrag = NOISE + /* glsl */`
uniform vec3 uCenter;
uniform float uR;
uniform float uTime;
uniform float uSteps;
varying vec3 vWorld;

float capsule(vec3 p, vec3 a, vec3 b, float ra, float rb){
  vec3 ba=b-a; float h=clamp(dot(p-a,ba)/dot(ba,ba),0.0,1.0);
  return length(p-a-ba*h)-mix(ra,rb,h);
}
float pillars(vec3 p){
  vec3 q=p; q.x-=sin((p.y+95.0)*0.022)*6.0; q.z+=sin(p.y*0.035)*4.0;
  float d=capsule(q,vec3(-52.0,-130.0,0.0),vec3(-31.0,44.0,8.0),24.0,7.5);
  d=min(d,capsule(q,vec3(-31.0,34.0,8.0),vec3(-17.0,52.0,10.0),7.0,2.5));
  d=min(d,capsule(q,vec3(16.0,-130.0,-12.0),vec3(13.0,4.0,-6.0),17.0,6.0));
  d=min(d,capsule(q,vec3(13.0,-4.0,-6.0),vec3(24.0,13.0,-4.0),5.5,2.0));
  d=min(d,capsule(q,vec3(64.0,-130.0,6.0),vec3(54.0,-30.0,2.0),13.0,4.5));
  if(d>26.0) return d-9.0;
  // relevo estirado na vertical: a radiação que vem de cima esculpe dedos e franjas
  vec3 e=p*vec3(1.0,0.55,1.0);
  float n=snoise(e*0.055)*5.6+snoise(e*0.13+4.0)*2.8+(1.0-abs(snoise(e*0.24)))*1.6-0.8;
  return d+n;
}
void main(){
  vec3 ro=cameraPosition-uCenter;
  vec3 rd=normalize(vWorld-cameraPosition);
  float b=dot(ro,rd), c=dot(ro,ro)-uR*uR, h=b*b-c;
  if(h<0.0) discard;
  h=sqrt(h);
  float t0=max(-b-h,0.0), t1=-b+h;
  if(t1<=0.0) discard;
  float base=2.0*uR/uSteps;
  float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));
  float t=t0+base*ign;
  vec3 star=vec3(-10.0,95.0,45.0);
  vec3 col=vec3(0.0); float trans=1.0;
  for(int i=0;i<200;i++){
    if(t>t1||trans<0.02) break;
    vec3 p=ro+rd*t;
    float rr=length(p*vec3(1.0,1.25,1.45))/uR;
    float dt=base;
    if(rr<1.05){
      float pd=pillars(p);
      // passo curto perto dos pilares, longo no gás difuso
      dt=clamp(abs(pd)*0.6,base*0.2,base);
      vec3 w=vec3(snoise(p*0.012+2.0),snoise(p*0.012+7.0),snoise(p*0.012+13.0));
      vec3 g=p+w*16.0;
      float n=fbm3(g*0.011+vec3(0.0,uTime*0.004,0.0))*0.5+0.5;
      float fall=smoothstep(1.0,0.25,rr+(0.5-n)*0.5);
      float dust=smoothstep(1.2,-1.6,pd);
      if(fall>0.0||dust>0.0){
        float fil=1.0-abs(snoise(g*0.028));
        float fine=1.0-abs(snoise(g*0.075+w));
        float gas=pow(max(n*0.92+fil*fil*0.30+fine*fine*0.13-0.60,0.0),1.35)*fall;
        // azul-petróleo do oxigênio no alto, tons de âmbar e rosa perto da poeira
        float m=smoothstep(-70.0,75.0,p.y+w.x*45.0);
        vec3 ec=mix(vec3(0.78,0.30,0.16),vec3(0.06,0.34,0.56),m);
        ec=mix(ec,vec3(0.70,0.16,0.30),smoothstep(0.15,0.75,w.y)*0.55);
        ec=mix(ec,vec3(0.32,0.58,0.72),fine*fine*0.28*m);
        vec3 toS=star-p; float ds=length(toS); toS/=ds;
        vec3 emit=ec*gas*0.105*(0.75+1.1*exp(-ds*0.016));
        float near=exp(-max(pd,0.0)*0.42);
        if(near>0.03){
          // luz das estrelas jovens rasando a superfície dos pilares
          float ahead=pillars(p+toS*6.0);
          float open=smoothstep(-2.5,6.5,ahead-pd+2.0*step(0.0,pd));
          float tex=0.55+0.45*(1.0-abs(snoise(p*vec3(0.21,0.11,0.21))));
          float up=smoothstep(-125.0,45.0,p.y);
          emit+=vec3(1.0,0.60,0.30)*near*(1.0-dust)*open*(0.018+0.082*up)*tex;
          emit+=vec3(0.55,0.26,0.12)*dust*(0.05+0.34*open)*tex*(0.12+0.75*up);
        }
        col+=trans*emit*dt;
        trans*=exp(-(dust*0.55+gas*0.013)*dt);
      }
    }
    t+=dt;
  }
  gl_FragColor=vec4(col,1.0-trans);
}`;

// --------- Disco da galáxia: luz contínua dos braços, poeira e regiões HII ---------
export const galaxyVert = /* glsl */`
varying vec2 vP;
varying vec3 vW;
void main(){
  vP=position.xz;
  vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
export const galaxyFrag = NOISE + /* glsl */`
uniform float uTime;
uniform float uR;
uniform float uK;
uniform float uSpin;
varying vec2 vP;
const float PI=3.14159265;
float armDist(float th, float r, float off){
  float a=mod(th-uK*log(1.0+r/22.0)-off, PI);
  return min(a, PI-a);
}
void main(){
  float r=length(vP);
  if(r>uR*1.2) discard;
  float rot=-uTime*uSpin*18.0/(r+25.0);
  float th=atan(vP.y,vP.x)-rot;
  vec2 q=vec2(cos(th),sin(th))*r;
  // braços irregulares: a espiral ideal é entortada por ruído de larga escala
  float wob=fbm3(vec3(q*0.011,3.1))*0.42;
  float t2=th+wob*smoothstep(20.0,90.0,r);
  float a=t2-uK*log(1.0+r/22.0);
  // coordenadas ao longo dos braços: filamentos e poeira seguem a espiral
  float lr=log(r+12.0);
  vec3 s=vec3(cos(a)*4.6,sin(a)*4.6,lr*4.2);
  float clump=fbm(vec3(q*0.045,4.2))*0.5+0.5;
  float fil=fbm(s*1.3)*0.5+0.5;
  float fine=fbm3(vec3(q*0.17,2.0))*0.5+0.5;
  float d=armDist(t2,r,0.0), d2=armDist(t2,r,PI*0.5);
  float open=smoothstep(12.0,55.0,r);
  float arm=exp(-d*d/(0.42*0.42))*open;
  float spur=exp(-d2*d2/(0.34*0.34))*smoothstep(50.0,130.0,r)*0.42;
  float A=arm+spur;
  float disk=exp(-r/(uR*0.36))*1.25;
  float bulge=exp(-r/11.0)*1.5+exp(-r*r/(2.0*30.0*30.0))*0.42;
  float lum=0.20+A*(0.42+1.9*pow(clump,1.5)*(0.6+0.7*fil));
  lum*=0.72+0.56*fine;
  vec3 warm=vec3(1.0,0.76,0.50), blue=vec3(0.42,0.60,1.0), old=vec3(0.95,0.72,0.52);
  float age=clamp(A*1.15*smoothstep(25.0,110.0,r)*(0.45+clump),0.0,1.0);
  vec3 col=warm*bulge;
  col+=mix(old,blue,age)*disk*lum*1.25*smoothstep(0.0,30.0,r+8.0);
  // aglomerados jovens e regiões de hidrogênio, em nós ao longo dos braços
  float knot=snoise(vec3(q*0.12,6.0))*0.6+snoise(vec3(q*0.27,1.0))*0.4;
  float on=A*smoothstep(38.0,80.0,r)*disk;
  col+=vec3(1.0,0.22,0.38)*smoothstep(0.34,0.72,knot)*on*2.6;
  col+=vec3(0.55,0.75,1.25)*smoothstep(0.42,0.8,snoise(vec3(q*0.15,17.0))*0.65+snoise(vec3(q*0.4,9.0))*0.35)*on*2.6;
  // poeira: faixa escura na borda interna dos braços e filamentos que se ramificam
  float dl=armDist(t2,r,-0.24);
  float ridge=1.0-abs(snoise(s*vec3(1.7,1.7,1.5)+fbm3(s*2.0)));
  float ridge2=1.0-abs(snoise(vec3(q*0.05,12.0)+fbm3(vec3(q*0.03,5.0))));
  float dust=exp(-dl*dl/(0.13*0.13))*(0.25+1.0*fil)*smoothstep(14.0,45.0,r);
  dust+=(pow(ridge,5.0)*0.55+pow(ridge2,6.0)*0.45)*smoothstep(18.0,60.0,r)*(0.35+A);
  dust*=smoothstep(uR*1.0,uR*0.45,r);
  col*=exp(-dust*vec3(1.15,1.65,2.3));
  col*=smoothstep(uR*1.15,uR*0.62,r+(clump-0.5)*70.0);
  gl_FragColor=vec4(max(col,vec3(0.0)),1.0);
}`;
