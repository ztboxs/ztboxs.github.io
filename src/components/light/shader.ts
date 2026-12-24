// One fragment shader paints the whole backdrop of the reading page: a dark
// room with one door, and the four places it can open onto. Pixels are y-down
// in here. Each takes its colour from the centre of the brush dab on top of it.
export const fragment = /* glsl */ `
precision highp float;
uniform vec2 uSize; uniform float uTime; uniform float uPlace; uniform vec4 uDoor;
uniform float uSwing; uniform vec2 uEdge; uniform vec3 uAbove; uniform vec3 uBelow;
uniform float uRoom; uniform vec2 uLook; uniform float uUnit; uniform float uEye;

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+17.1; a*=.5; } return s; }
vec3 hex(float r,float g,float b){ return vec3(r,g,b)/255.; }

// --- The places. v.x is centred, v.y runs 0 (bottom) to 1 (top).
vec3 harbor(vec2 v){
  float h=.40; vec3 c;
  if(v.y>h){ float t=(v.y-h)/(1.-h);
    c=mix(hex(250.,231.,190.),hex(158.,204.,208.),smoothstep(0.,.38,t));
    c=mix(c,hex(72.,140.,172.),smoothstep(.3,1.05,t));
    float cl=fbm(vec2(v.x*2.1+uTime*.004,v.y*6.5));
    c=mix(c,hex(255.,246.,226.),smoothstep(.5,.72,cl)*.85*smoothstep(0.,.2,t));
    float land=h+.035+.05*fbm(vec2(v.x*2.4+3.,1.))*smoothstep(-.1,-.75,v.x)+.02*smoothstep(-.05,-.5,v.x);
    if(v.y<land&&v.x<-.02) c=mix(hex(126.,166.,170.),hex(98.,146.,150.),noise(v*30.));
  } else { float t=(h-v.y)/h;
    c=mix(hex(156.,205.,202.),hex(44.,116.,134.),smoothstep(0.,.55,t));
    c=mix(c,hex(22.,78.,98.),smoothstep(.45,1.1,t));
    float w=noise(vec2(v.x*(9.-5.*t),(h-v.y)*(70.-40.*t)-uTime*.25));
    c=mix(c,hex(120.,186.,186.),smoothstep(.62,.8,w)*.5);
    float path=exp(-pow((v.x-.12)/(.07+.28*t),2.));
    c=mix(c,hex(255.,238.,200.),smoothstep(.5,.72,w)*path*.9);
  } return c; }
vec3 meadow(vec2 v){
  float t=v.y; vec3 c=mix(hex(184.,224.,226.),hex(44.,128.,190.),smoothstep(.35,1.,t));
  vec2 q=vec2(v.x*1.5+uTime*.004,v.y*2.6); float cl=fbm(q+vec2(0.,fbm(q*2.)*.5));
  float body=smoothstep(.47,.56,cl+.16*smoothstep(.95,.5,v.y)-.05);
  float under=smoothstep(.0,.13,fbm(q+vec2(.04,.13))-cl+.05);
  c=mix(c,mix(hex(255.,252.,240.),hex(160.,190.,212.),under),body*smoothstep(.3,.42,v.y));
  float a=.42+.05*sin(v.x*2.3+.6)+.03*fbm(vec2(v.x*4.,2.));
  if(v.y<a) c=mix(hex(136.,184.,150.),hex(112.,168.,120.),noise(v*18.));
  a=.33+.06*sin(v.x*1.7+3.4)+.02*fbm(vec2(v.x*6.,5.));
  if(v.y<a) c=mix(hex(142.,184.,84.),hex(108.,160.,72.),smoothstep(a,a-.16,v.y)+.3*noise(v*24.)-.15);
  a=.2+.05*sin(v.x*2.6+1.2);
  if(v.y<a){ c=mix(hex(118.,168.,62.),hex(56.,112.,52.),smoothstep(a,a-.24,v.y)+.35*noise(vec2(v.x*40.,v.y*16.))-.17);
    float f=hash(floor(v*vec2(70.,95.))); float k=hash(floor(v*vec2(70.,95.))+9.);
    if(f>.972) c=k<.4?hex(255.,250.,236.):(k<.75?hex(250.,206.,84.):hex(236.,140.,150.)); }
  return c; }
vec3 hearth(vec2 v){
  vec2 p=vec2(v.x,v.y+.06); float d=length(p*vec2(1.,.92));
  vec3 c=mix(hex(122.,46.,26.),hex(43.,23.,20.),smoothstep(.12,.86,d+.1*fbm(v*5.)));
  float n=fbm(vec2(v.x*4.6,v.y*2.4-uTime*.55)); float m=fbm(vec2(v.x*9.+4.,v.y*4.-uTime*.9));
  float fl=(1.-smoothstep(.0,.42,abs(v.x+(n-.5)*.22)))*1.05+n*.55+m*.25-v.y*2.05-.5*smoothstep(.34,.6,abs(v.x));
  c=mix(c,hex(196.,66.,30.),smoothstep(.28,.5,fl)); c=mix(c,hex(242.,132.,44.),smoothstep(.5,.78,fl));
  c=mix(c,hex(255.,212.,122.),smoothstep(.82,1.12,fl)); return c; }
vec3 night(vec2 v){
  vec3 c=mix(hex(108.,112.,170.),hex(40.,52.,112.),smoothstep(.18,.55,v.y)); c=mix(c,hex(16.,22.,56.),smoothstep(.45,1.,v.y));
  float b=fbm(vec2(v.x*2.+v.y*2.2,v.y*3.-v.x*1.2)); float band=exp(-pow((v.y-.68-v.x*.34)/.17,2.));
  c=mix(c,hex(126.,132.,196.),smoothstep(.42,.75,b)*band*.75);
  float a=.24+.06*sin(v.x*2.1+.4)+.05*fbm(vec2(v.x*3.,7.));
  if(v.y<a) c=mix(hex(48.,56.,108.),hex(30.,38.,82.),noise(v*14.));
  a=.13+.05*sin(v.x*1.6+2.4); if(v.y<a) c=hex(19.,26.,60.);
  return c; }
vec3 place(vec2 px){
  vec2 v=vec2((px.x-uEye)/uSize.y,1.-px.y/uSize.y)+uLook*vec2(.012,.008);
  if(uPlace<.5) return harbor(v); if(uPlace<1.5) return meadow(v); if(uPlace<2.5) return hearth(v); return night(v); }
vec3 glow(){ if(uPlace<.5) return hex(236.,232.,206.); if(uPlace<1.5) return hex(214.,232.,196.); if(uPlace<2.5) return hex(244.,142.,62.); return hex(128.,138.,206.); }

// --- The room. px in pixels, y down.
float inDoor(vec2 px){ return step(uDoor.x,px.x)*step(px.x,uDoor.z)*step(uDoor.y,px.y)*step(px.y,uDoor.w); }
vec3 room(vec2 px){
  float open=sin(clamp(uSwing,0.,1.)*1.5708); vec3 g=glow(); float w=uDoor.z-uDoor.x,h=uDoor.w-uDoor.y;
  float fy=uDoor.w; vec3 c;
  if(px.y<fy){ c=mix(hex(27.,52.,56.),hex(35.,64.,66.),fbm(px/uSize.y*5.)); c*=.86+.2*smoothstep(uSize.y,0.,px.y);
    vec2 q=max(vec2(uDoor.x-px.x,uDoor.y-px.y),vec2(px.x-uDoor.z,0.)); float d=length(max(q,0.));
    c+=g*.20*open*exp(-d/(w*.42)); }
  else { float t=(px.y-fy)/max(uSize.y-fy,1.); c=mix(hex(30.,40.,38.),hex(20.,30.,31.),t);
    c*=.92+.16*noise(vec2((px.x-uSize.x*.5)/(1.+t*1.2)/uUnit/9.,1.));
    float l=mix(uDoor.x,uDoor.x-w*1.5,t),r=mix(uDoor.z,uDoor.z-w*.1,t);
    float s=smoothstep(l-w*.12*t-2.,l+w*.12*t,px.x)*smoothstep(r+w*.12*t+2.,r-w*.12*t,px.x);
    c=mix(c,g*vec3(.86,.84,.8),s*open*(uSize.x<uSize.y*.95?max(0.,.8-3.4*t):.82-.55*t)); }
  return c; }

// --- Strokes: each pixel takes its colour from the centre of the topmost dab.
vec2 dab(vec2 px,float size,float tilt,float seed){
  vec2 g=px/size,id=floor(g),best=px; float top=-1.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 c=id+vec2(float(x),float(y)); float r=hash(c+seed);
    vec2 at=c+vec2(hash(c+seed+3.1),hash(c+seed+7.7)); float a=tilt+(r-.5)*.9; vec2 d=g-at;
    d=vec2(d.x*cos(a)+d.y*sin(a),-d.x*sin(a)+d.y*cos(a));
    float e=length(d*vec2(.78,2.1)); if(e<1.&&r>top){ top=r; best=at*size; } }
  return best; }
vec3 vista(vec2 px){
  if(px.y<uEdge.x) return uAbove; if(px.y>uEdge.y) return uBelow; return place(px); }

void main(){
  vec2 px=vec2(gl_FragCoord.x,uSize.y-gl_FragCoord.y);
  float near=min(abs(px.y-uEdge.x),abs(px.y-uEdge.y));
  float tilt=uPlace>1.5&&uPlace<2.5&&near>uUnit*50.&&(uRoom<.5||inDoor(px)>.5)?1.35:.12;
  vec2 big=dab(px,uUnit*30.,tilt,1.),small=dab(px,uUnit*11.,tilt+.1,5.);
  float wob=(noise(px/uUnit/14.)-.5)*uUnit*3.; vec2 qx=px+vec2(wob,wob*.7);
  float inside=uRoom>.5?inDoor(qx):1.;
  vec2 pick=hash(floor(small)+2.)>.42?small:big; vec3 c;
  if(inside>.5){ c=mix(vista(pick),vista(small),.45);
    if(uPlace>2.5){ vec2 k=px/uUnit/26.,id=floor(k); float s=hash(id+4.); vec2 at=vec2(hash(id+1.),hash(id+2.))*.7+.15;
      float tw=.7+.3*sin(uTime*(.6+s)+s*40.); float y=1.-px.y/uSize.y;
      if(s>.8&&px.y>uEdge.x&&px.y<uEdge.y) c+=hex(255.,240.,206.)*tw*smoothstep(.10+.05*s,.0,length(fract(k)-at))*smoothstep(.3,.42,y); }
  } else {
    c=mix(room(pick),room(px),.55); float w=uDoor.z-uDoor.x,open=clamp(uSwing,0.,1.);
    vec2 o=max(vec2(uDoor.x-qx.x,uDoor.y-qx.y),vec2(qx.x-uDoor.z,0.)); float f=max(max(o.x,o.y),0.);
    if(qx.y<uDoor.w&&f<uUnit*11.) c=mix(hex(70.,72.,62.),glow()*.75,open*smoothstep(uUnit*11.,0.,f)*.8);
  }
  if(uRoom>.5&&uSwing<1.4){ // The door leaf, hinged on the right and swinging into the room.
    float th=uSwing*1.92,w=uDoor.z-uDoor.x,k=1./(1.-.26*sin(th)); float eye=mix(uDoor.y,uDoor.w,.46);
    float xf=uDoor.z-w*cos(th)*mix(1.,k,.4); float t=(qx.x-uDoor.z)/(xf-uDoor.z);
    if(t>0.&&t<1.){ float s=mix(1.,k,t); float y0=eye+(uDoor.y-eye)*s,y1=eye+(uDoor.w-eye)*s;
      if(qx.y>y0&&qx.y<y1){ float v=(qx.y-y0)/(y1-y0); vec3 wood=mix(hex(74.,58.,44.),hex(58.,46.,38.),noise(vec2(t*9.,v*2.5)));
        float pt=abs(t-.5),pv=min(abs(v-.27),abs(v-.73)); float panel=step(pt,.33)*step(pv,.17); float rim=panel*(1.-step(pt,.30)*step(pv,.155));
        wood*=1.-.16*panel; wood*=1.-.3*rim; wood=mix(wood,glow()*.62,smoothstep(.55,1.05,uSwing)*(.10+.22*(1.-t)));
        wood=mix(wood,glow(),smoothstep(.965,.985,t)*.55*min(uSwing,1.)); c=wood; } } }
  c+=(hash(px+fract(uTime))-.5)*.018; gl_FragColor=vec4(c,1.); }
`
