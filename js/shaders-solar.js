// GLSL do sistema solar. Todo o cálculo de luz é feito no espaço local de cada corpo (raio = 1).
import { NOISE } from './shaders.js?v=17';

export const bodyVert = /* glsl */`
uniform vec3 uSun;
varying vec2 vUv;
varying vec3 vP;
varying vec3 vW;
varying vec3 vSunL;
varying vec3 vCamL;
void main(){
  vUv=uv; vP=position;
  mat4 im=inverse(modelMatrix);
  vSunL=(im*vec4(uSun,1.0)).xyz;
  vCamL=(im*vec4(cameraPosition,1.0)).xyz;
  vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;

const HEAD = NOISE + /* glsl */`
uniform float uTime;
uniform vec3 uSun;
varying vec2 vUv;
varying vec3 vP;
varying vec3 vW;
varying vec3 vSunL;
varying vec3 vCamL;
`;

// --------- Planetas e luas ---------
// defines: GAS, EARTH, VENUS, MOON (sem mapa), NMAP, RINGS, OCC (sombras de luas)
export const planetFrag = HEAD + /* glsl */`
uniform sampler2D uMap;
uniform sampler2D uNormal;
uniform sampler2D uData;
uniform sampler2D uRing;
uniform vec2 uRingR;
uniform vec3 uTint;
uniform vec3 uTint2;
uniform vec3 uAtm;
uniform float uGain;
uniform float uBump;
#ifdef OCC
uniform vec4 uOcc[4];
#endif
void main(){
  vec3 N=normalize(vP);
  vec3 L=normalize(vSunL-vP);
  vec3 V=normalize(vCamL-vP);
  vec3 T=normalize(vec3(N.z,0.0,-N.x)+vec3(1e-5,0.0,0.0));
  vec3 B=cross(N,T);
  float mu=clamp(dot(N,V),0.0,1.0);
  float ndl0=dot(N,L);
  vec3 n=N;
  vec3 alb;
  // detalhe fino só quando a câmera está perto; de longe viraria cintilação
  float near=smoothstep(14.0,3.0,length(vCamL));
#ifdef GAS
  // turbulência: o mapa é arrastado por um campo de ruído alongado na direção dos ventos
  vec3 q=vec3(N.x*5.0,N.y*22.0,N.z*5.0);
  float w1=snoise(q+vec3(uTime*0.012,0.0,0.0)), w2=snoise(q*2.3+7.0-vec3(uTime*0.018,0.0,0.0));
  vec2 uv=vUv+vec2(w1*0.0022+w2*0.0012,w2*0.0011)*uBump;
  alb=texture2D(uMap,uv).rgb;
  float fine=fbm3(vec3(N.x*16.0,N.y*90.0,N.z*16.0)+w1*0.8);
  alb*=1.0+fine*0.16*uBump*near;
#endif
#ifdef VENUS
  // topo das nuvens: faixas em V, quase sem contraste na luz visível
  float lon=atan(N.x,N.z), lat=N.y;
  vec3 q=vec3(cos(lon+uTime*0.02+lat*lat*2.2)*1.6,lat*4.6,sin(lon+uTime*0.02+lat*lat*2.2)*1.6);
  float c=fbm(q+0.7*fbm3(q*1.3+3.0));
  float s=fbm3(q*vec3(3.0,6.0,3.0)+c*2.0);
  alb=mix(uTint2,uTint,smoothstep(-0.55,0.5,c+s*0.3));
#endif
#ifdef MOON
  float mn=fbm(N*2.6+uTint*9.0);
  alb=mix(uTint2,uTint,smoothstep(-0.35,0.35,mn))*(1.0+0.35*fbm3(N*11.0));
#endif
#ifdef ROCK
  alb=texture2D(uMap,vUv).rgb*uTint;
  alb*=1.0+(fbm(N*42.0)*0.22+snoise(N*190.0)*0.07)*near;
#endif
#ifdef NMAP
  vec3 nm=texture2D(uNormal,vUv).xyz*2.0-1.0;
  n=normalize(N+(T*nm.x+B*nm.y)*uBump);
#endif
  float diff;
  float spec=0.0; vec3 night=vec3(0.0);
#ifdef EARTH
  alb=texture2D(uMap,vUv).rgb;
  vec3 data=texture2D(uData,vUv).rgb;
  float drift=uTime*0.00025;
  vec2 cuv=vec2(vUv.x-drift,vUv.y);
  float cl=texture2D(uData,cuv).r;
  cl*=1.0+(fbm(N*34.0)*0.55+snoise(N*120.0)*0.12)*near*(1.0-cl*0.5);
  cl=clamp(cl*1.12,0.0,1.0);
  // sombra das nuvens: amostra o mapa deslocado na direção do Sol
  vec2 su=vec2(dot(L,T),dot(L,B))*0.0045;
  float csh=texture2D(uData,cuv+su).r;
  alb*=vec3(1.05,1.05,1.0);
  alb*=1.0-csh*0.5*(1.0-cl);
  vec3 H=normalize(L+V);
  float water=data.b*(1.0-cl);
  float rough=0.5+0.5*snoise(N*60.0+uTime*0.05);
  spec=pow(max(dot(N,H),0.0),90.0)*0.75*water*(0.8+0.2*rough)+pow(max(dot(N,H),0.0),14.0)*0.035*water;
  alb=mix(alb,vec3(0.86,0.88,0.92),cl);
  float nightK=smoothstep(0.06,-0.16,ndl0);
  float city=texture2D(uData,vUv).g;
  night=vec3(1.0,0.62,0.28)*pow(city,1.25)*2.4*nightK*(1.0-cl*0.75);
#endif
#if defined(GAS)||defined(VENUS)
  diff=clamp((ndl0+0.06)/1.06,0.0,1.0);
  diff*=mix(0.42,1.0,pow(mu,0.55));
#elif defined(EARTH)
  diff=clamp((ndl0+0.05)/1.05,0.0,1.0);
#else
  // superfície áspera: menos escurecimento na borda que Lambert puro
  float l=max(dot(n,L),0.0)*smoothstep(-0.02,0.06,ndl0);
  diff=l*mix(1.0,1.0/(l+mu+0.25),0.45);
#endif
#ifdef RINGS
  float tr=-vP.y/(abs(L.y)<1e-4?1e-4:L.y);
  if(tr>0.0){
    float rr=length(vP.xz+L.xz*tr);
    float x=(rr-uRingR.x)/(uRingR.y-uRingR.x);
    if(x>0.0&&x<1.0) diff*=1.0-texture2D(uRing,vec2(x,0.5)).a*0.88;
  }
#endif
#ifdef OCC
  vec3 S=normalize(uSun-vW);
  for(int i=0;i<4;i++){
    vec3 o=uOcc[i].xyz-vW; float t=dot(o,S);
    if(t>0.0&&uOcc[i].w>0.0) diff*=mix(0.08,1.0,smoothstep(0.72,1.12,length(o-S*t)/uOcc[i].w));
  }
#endif
  vec3 col=alb*(diff*uGain)+night;
  col+=vec3(1.0,0.9,0.75)*spec*smoothstep(0.0,0.25,ndl0);
  // véu da atmosfera na borda e tom quente no crepúsculo
  float rim=pow(1.0-mu,3.2);
  float day=smoothstep(-0.18,0.45,ndl0);
  col=mix(col,uAtm*day*uGain,clamp(rim*0.75,0.0,1.0)*step(0.001,dot(uAtm,vec3(1.0))));
#ifdef EARTH
  float tw=smoothstep(-0.12,0.05,ndl0)*smoothstep(0.32,0.05,ndl0);
  col+=vec3(0.9,0.34,0.1)*tw*(0.05+0.22*cl)*0.6;
#endif
  gl_FragColor=vec4(max(col,vec3(0.0)),1.0);
}`;

// --------- Halo da atmosfera, iluminado pelo Sol ---------
export const airFrag = HEAD + /* glsl */`
uniform vec3 uAtm;
uniform vec3 uDusk;
uniform float uH;
uniform float uGain;
void main(){
  vec3 rd=normalize(vP-vCamL);
  float t=dot(-vCamL,rd);
  if(t<0.0) discard;
  vec3 p=vCamL+rd*t;
  float d=length(p);
  float x=clamp((d-0.985)/(uH-0.985),0.0,1.0);
  float a=exp(-x*4.2)*(1.0-x);
  vec3 n=p/d;
  float s=dot(n,normalize(vSunL));
  float lit=smoothstep(-0.28,0.4,s);
  vec3 c=mix(uDusk,uAtm,smoothstep(-0.12,0.35,s));
  gl_FragColor=vec4(c*a*lit*uGain,1.0);
}`;

// --------- Anéis ---------
export const ringFrag = HEAD + /* glsl */`
uniform sampler2D uRing;
uniform vec2 uRingR;
uniform float uGain;
uniform float uObl;
void main(){
  float r=length(vP.xz);
  float x=(r-uRingR.x)/(uRingR.y-uRingR.x);
  vec4 c=texture2D(uRing,vec2(x,0.5));
  vec3 L=normalize(vSunL-vP), V=normalize(vCamL-vP);
  // espessura óptica maior quando os anéis são vistos de lado
  float a=1.0-pow(max(1.0-c.a,0.0),1.0/max(abs(V.y),0.12));
  float same=step(0.0,L.y*V.y);
  float fwd=pow(max(dot(-V,L),0.0),6.0);
  float light=mix(0.42*(1.0-c.a*0.72)+fwd*0.8*(1.0-c.a),0.92,same)*(0.55+0.45*smoothstep(0.0,0.35,abs(L.y)));
  // sombra do planeta (achatado) sobre os anéis
  vec3 p=vP/vec3(1.0,uObl,1.0), l=normalize(L/vec3(1.0,uObl,1.0));
  float b=dot(p,l);
  float d=length(p-l*b);
  if(b<0.0) light*=mix(0.015,1.0,smoothstep(0.975,1.02,d));
  gl_FragColor=vec4(c.rgb*light*uGain,a);
}`;

// --------- Sol ---------
export const sunFrag = HEAD + /* glsl */`
uniform sampler2D uMap;
void main(){
  vec3 N=normalize(vP), V=normalize(vCamL-vP);
  float mu=clamp(dot(N,V),0.0,1.0);
  float near=smoothstep(9.0,2.0,length(vCamL));
  float t=uTime;
  vec3 warp=vec3(fbm3(N*4.0+t*0.02),fbm3(N*4.0+5.0-t*0.017),fbm3(N*4.0+9.0))*0.35;
  // granulação: células brilhantes separadas por canais escuros
  float g1=1.0-abs(snoise(N*26.0+warp*5.0+t*0.05));
  float g2=1.0-abs(snoise(N*62.0+warp*9.0-t*0.09));
  float gran=mix(0.5,g1*0.55+g2*0.45,0.35+0.65*near);
  float big=fbm(N*3.0+warp+t*0.008)*0.5+0.5;
  float act=dot(texture2D(uMap,vUv+warp.xy*0.006).rgb,vec3(0.3,0.5,0.2));
  // manchas solares, só nas latitudes médias
  float belt=exp(-pow((abs(N.y)-0.32)/0.13,2.0));
  float sp=snoise(N*5.2+vec3(3.0,t*0.002,1.0))+0.22*snoise(N*21.0+warp*3.0);
  float pen=smoothstep(0.60,0.72,sp)*belt, umb=smoothstep(0.76,0.86,sp)*belt;
  float h=0.36+0.32*big*0.8+act*0.55+gran*0.34-0.1;
  vec3 c=mix(vec3(0.62,0.10,0.01),vec3(1.35,0.52,0.09),smoothstep(0.2,0.75,h));
  c=mix(c,vec3(2.1,1.35,0.55),smoothstep(0.78,1.3,h));
  c*=1.0-pen*0.55; c*=1.0-umb*0.75;
  c*=mix(vec3(0.34,0.15,0.06),vec3(1.0),pow(mu,0.75));
  c+=vec3(1.5,0.55,0.1)*pow(1.0-mu,4.0)*0.55;
  gl_FragColor=vec4(c*0.72,1.0);
}`;

export const coronaVert = /* glsl */`
varying vec2 vQ;
void main(){ vQ=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
export const coronaFrag = NOISE + /* glsl */`
uniform float uTime;
uniform float uGain;
varying vec2 vQ;
void main(){
  float r=length(vQ);
  if(r>5.0||r<0.9) discard;
  vec2 d=vQ/r;
  float x=r-1.0;
  float ray=fbm(vec3(d*2.2,x*0.35-uTime*0.02))*0.5+0.5;
  float fil=fbm3(vec3(d*9.0,x*0.6-uTime*0.035))*0.5+0.5;
  float inner=exp(-max(x,0.0)*7.5)*0.42;
  float outer=pow(max(r,1.0),-3.4)*(0.07+0.42*pow(ray,2.6)+0.16*fil*ray);
  // labaredas curtas rente à borda
  float fl=smoothstep(0.55,0.95,snoise(vec3(d*6.5,uTime*0.03))*0.5+0.5)*exp(-max(x,0.0)*16.0);
  float fade=smoothstep(5.0,2.4,r);
  vec3 c=vec3(1.5,0.62,0.18)*inner+vec3(1.0,0.60,0.30)*outer+vec3(2.0,0.45,0.08)*fl;
  gl_FragColor=vec4(c*fade*uGain,1.0);
}`;

// --------- Órbitas: rastro que se apaga atrás do planeta ---------
export const orbitVert = /* glsl */`
attribute float ang;
varying float vA;
void main(){ vA=ang; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
export const orbitFrag = /* glsl */`
uniform float uHead;
uniform float uAlpha;
uniform vec3 uColor;
varying float vA;
void main(){
  float b=fract((uHead-vA)/6.2831853);
  float a=0.16+0.84*pow(1.0-b,2.6);
  gl_FragColor=vec4(uColor*a*uAlpha,1.0);
}`;
