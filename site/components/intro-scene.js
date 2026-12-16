// Perspective 07.2 — original gallery, brush field, shaders and camera path.
// Lazy-loaded on the homepage only. The DOM controls belong to the hero.
import * as T from 'three';
export function mountPerspective(
  root,
  setOpening,
  onFailure,
  signal,
  startAtProfile,
) {
  const el = (id) => root.querySelector('[data-intro="' + id + '"]');
  const stage = el('stage'),
    tip = el('tip');
  const on = (node, event, fn, options = {}) =>
    node.addEventListener(event, fn, { ...options, signal });
  const fail = () => {
    if (!signal.aborted) onFailure();
  };
  const timeout = setTimeout(fail, 12000);
  signal.addEventListener('abort', () => clearTimeout(timeout), { once: true });
  function loaded() {
    if (!ready || stage.dataset.art !== 'loaded') return;
    clearTimeout(timeout);
    sceneReady = true;
    last = 0;
    wake();
  }
  const gl = stage.getContext('webgl2', { antialias: true, alpha: true });
  if (!gl) {
    fail();
    return;
  }
  const r = new T.WebGLRenderer({
    canvas: stage,
    context: gl,
    antialias: true,
    alpha: true,
  });
  let innerWidth, innerHeight;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(58, 1, 0.04, 220),
    PI = Math.PI,
    clamp = (x) => Math.max(0, Math.min(1, x));
  function sm(a, b, t) {
    const x = clamp((t - a) / (b - a));
    return x * x * (3 - 2 * x);
  }
  let seed = 410019;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const attrs = (g, n, p, s = 3) =>
    g.setAttribute(n, new T.Float32BufferAttribute(p, s));
  // The brush is a screen-space trail. The same field erodes solids and moves their point samples.

  const D = 192,
    bytes = new Uint8Array(D * D * 4),
    power = new Float32Array(D * D),
    brush = new T.DataTexture(bytes, D, D, T.RGBAFormat);
  brush.magFilter = brush.minFilter = T.LinearFilter;
  brush.needsUpdate = true;
  const U = {
    trailMap: { value: brush },
    viewport: { value: new T.Vector2() },
    pxRatio: { value: 1 },
    radius: { value: 90 },
    pulse: { value: 0 },
    swept: { value: 0 },
    flowT: { value: 0 },
  };
  let pen = null,
    oldPen = null,
    swipe = [],
    intensity = 0,
    prevTime = 0,
    brushEnd = 0;
  function point(e) {
    if (!e.isPrimary) return;
    const here = [
      e.clientX,
      innerHeight - e.clientY + stage.getBoundingClientRect().top,
    ];
    if (pen) swipe.push(pen);
    pen = here;
    if (e.type === 'pointerdown' && e.pointerType !== 'mouse') {
      intensity = 0.95;
      brushTick();
    }
    wake();
  }
  function leave() {
    pen = oldPen = null;
    swipe = [];
    wake();
  }
  on(stage, 'pointermove', point);
  on(stage, 'pointerdown', point);
  on(stage, 'pointerleave', leave);
  on(stage, 'pointercancel', leave);
  on(stage, 'pointerup', (e) => {
    if (e.pointerType !== 'mouse') leave();
  });
  on(window, 'blur', leave);
  function resetField() {
    pen = oldPen = null;
    swipe = [];
    intensity = 0;
    prevTime = 0;
    brushEnd = 0;
    power.fill(0);
    bytes.fill(0);
    brush.needsUpdate = true;
    U.swept.value = 0;
  }
  function stamp(x, y, r, pressure) {
    const w = D / innerWidth,
      h = D / innerHeight;
    for (
      let j = Math.max(0, Math.floor((y - r) * h)),
        hi = Math.min(D, Math.ceil((y + r) * h));
      j < hi;
      j++
    ) {
      const vy = ((j + 0.5) / h - y) / r;
      for (
        let i = Math.max(0, Math.floor((x - r) * w)),
          end = Math.min(D, Math.ceil((x + r) * w));
        i < end;
        i++
      ) {
        const vx = ((i + 0.5) / w - x) / r,
          d = Math.hypot(vx, vy);
        if (d >= 1) continue;
        const p = (1 - d * d) * (1 - d * d) * pressure,
          k = j * D + i;
        if (p < power[k]) continue;
        power[k] = p;
        bytes[k * 4 + 1] = 128 + (124 * vx) / (d + 0.04);
        bytes[k * 4 + 2] = 128 + (124 * vy) / (d + 0.04);
      }
    }
  }
  function brushTick() {
    const now = performance.now(),
      dt = prevTime ? Math.min(110, now - prevTime) : 17;
    prevTime = now;
    if (!pen && now > brushEnd && !U.swept.value) return;
    U.pulse.value = now * 0.001;
    const radius = (U.radius.value = Math.max(
      51,
      Math.min(140, innerWidth * 0.142, innerHeight * 0.15),
    ));
    const dec = Math.exp(-dt / 305);
    for (let i = 0; i < power.length; i++) power[i] *= dec;
    if (pen) {
      brushEnd = now + 1500;
      intensity += (1 - intensity) * (1 - Math.exp(-dt / 85));
      swipe.push(pen);
      for (let i = Math.max(0, swipe.length - 18); i < swipe.length; i++) {
        const b = swipe[i],
          a = oldPen || b;
        const n = Math.min(
          36,
          Math.max(
            1,
            Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / (radius * 0.2)),
          ),
        );
        for (let k = 1; k <= n; k++)
          stamp(
            a[0] + ((b[0] - a[0]) * k) / n,
            a[1] + ((b[1] - a[1]) * k) / n,
            radius,
            intensity,
          );
        oldPen = b;
      }
      swipe.length = 0;
    } else intensity = 0;
    U.swept.value = now <= brushEnd ? 1 : 0;
    for (let i = 0; i < power.length; i++)
      bytes[4 * i] = Math.round(power[i] * 255);
    brush.needsUpdate = true;
  }
  const influence = `
uniform sampler2D trailMap;
uniform vec2 viewport;
uniform float pxRatio,radius,pulse,swept,flowT;
float scatterAt(inout vec4 clip,vec3 grain,float loose){
 if(swept<.5||clip.w<=.02)return 0.;
 vec2 uv=clip.xy/clip.w*.5+.5;
 if(any(greaterThan(abs(uv-.5),vec2(.5))))return 0.;
 vec3 field=texture2D(trailMap,uv).rgb;
 float pressure=field.x;
 if(pressure<.004)return 0.;
 // Vary displacement independently of direction so the brush leaves a soft silhouette.
 float lift=fract(dot(grain,vec3(17.3,39.7,23.1)));
 pressure*=max(loose,smoothstep(.11,.80,lift));
 vec2 n=(field.yz-.502)*2.;
 float a=grain.z*6.283185+pressure*2.3+pulse*(.5+grain.x*1.3);
 vec2 chaos=vec2(cos(a),sin(a));
 vec2 curl=vec2(-n.y,n.x);
 vec2 impulse=n*(.42+.95*grain.x)+curl*(grain.z-.23)+chaos*(.19+1.5*grain.y*grain.y);
 clip.xy+=impulse*radius*pressure*2./viewport*clip.w;
 return pressure;
}
`;
  scene.add(cam);
  for (const key of [
    'white',
    'openAmount',
    'lightUp',
    'speed',
    'reveal',
    'passage',
    'frost',
    'elapsed',
    'hallVis',
    'endScale',
  ])
    U[key] = { value: 0 };
  U.subject = { value: new T.Vector2(0.5, 0.5) };
  const quad = new T.PlaneGeometry(2, 2);
  const screen = `varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}`;
  const util = `
uniform float white,openAmount,lightUp,speed,reveal,passage,frost,elapsed,hallVis,endScale,flowT;
uniform vec2 viewport,subject;
float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005838))));}
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
vec3 graphite=vec3(.09,.12,.155),steel=vec3(.43,.51,.6),sky=vec3(.78,.91,1.);
`;
  const sky = new T.Mesh(
    quad,
    new T.ShaderMaterial({
      uniforms: U,
      vertexShader: screen,
      depthTest: false,
      depthWrite: false,
      fragmentShader:
        util +
        `
varying vec2 v;
void main(){
 float aspect=viewport.x/viewport.y;
 vec2 p=(v-vec2(.5,.51))*vec2(aspect,1.);
 float x=p.x,y=p.y;
 float falloff=smoothstep(.22,1.1,length(p));
 vec3 cold=vec3(.78,.816,.86);
 vec3 bg=mix(cold,vec3(.993,.993,1.),.92-.47*falloff-.64*smoothstep(.03,.72,y-.13*x));
 bg+=vec3(.033,.029,.022)*exp(-6.*length(p-vec2(-.33,.19)));
 float h=abs(y+.089);
 bg-=vec3(.063,.056,.051)*exp(-h*6.);
 bg+=.08*exp(-sq((y+.13)*12.));
 bg=mix(bg,vec3(1.),white*.57);
 vec2 q=(v-subject)*vec2(aspect,1.)/endScale;
 float e=exp(-12.*sq(q.x)-27.*sq(q.y));
 float sh=exp(-sq(q.x*5.)-sq((q.y+.327)*26.))*.32+exp(-sq(q.x*2.55)-sq((q.y+.34)*12.))*.14;
 
 float ring=length((q+vec2(0.,.314))*vec2(1.,7.6));
 float platform=(1.-smoothstep(.29,.298,ring))*(.098-.069*smoothstep(.244,.286,ring));
 float stripes=sin(52.*log(1.+abs(x)*2.1)+y*.31);
 bg-=reveal*(.036+.026*stripes+.05*pow(.5+.5*stripes,7.))*smoothstep(.3,.8,abs(x))*smoothstep(-.28,-.04,y);
 bg+=e*vec3(.17,.21,.31)*lightUp;
 bg-=sh*vec3(.72,.68,.6)*reveal;
 vec2 fp=vec2(x/(.46+.1*openAmount),y+.194+.16*openAmount);
 bg-=vec3(.13,.113,.104)*exp(-1.31*fp.x*fp.x-sq(fp.y*26.))*(1.-smoothstep(.11,.32,flowT));
 bg=mix(bg,vec3(.975,.978,.988),.26*(1.-reveal));
 bg+=.045*exp(-sq((y+.04)*6.))*hallVis;
 bg+=reveal*(platform+.022*exp(-sq((ring-.32)*300.)));
 bg+=.012*(grain(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(bg,1.);
}`,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -9;
  scene.add(sky);
  function mesh(parent, g, m) {
    const o = new T.Mesh(g, m);
    parent.add(o);
    return o;
  }
  const pass = new T.Scene(),
    eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const buffer = new T.WebGLRenderTarget(1, 1, {
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    depthBuffer: true,
  });
  const lens = mesh(
    pass,
    quad,
    new T.ShaderMaterial({
      uniforms: { ...U, frame: { value: buffer.texture } },
      depthWrite: false,
      depthTest: false,
      vertexShader: screen,
      fragmentShader:
        util +
        `
 varying vec2 v;uniform sampler2D frame;
 void main(){
  vec2 p=v-.5;
  float radial=length(p);
  float noise=grain(gl_FragCoord.xy+vec2(floor(24.*elapsed)));
  float veil=frost*smoothstep(.01,.57,radial);
  vec2 st=v-p*dot(p,p)*.21*speed;
  float cuts=grain(vec2(ceil(st.y*85.),floor(elapsed*16.)))-.5;
  st+=veil*vec2(.022*cuts+.014*(noise-.5),.017*(grain(gl_FragCoord.yx)-.5));
  float c=(.009*speed+.031*frost)*radial;
  vec2 delta=p*c;
  vec3 color=vec3(0.);
  for(int j=0;j<5;j++){
   vec2 q=st-p*(.054*speed+.04*veil)*(float(j)*.25+noise*.19);
   color+=vec3(texture2D(frame,q+delta).r,texture2D(frame,q).g,texture2D(frame,q-delta).b)*.2;
  }
  color=mix(color,vec3(.89,.94,1.),veil*.69);
  color+=frost*.11+.018*(noise-.5);
  gl_FragColor=vec4(color,1.);
 }`,
    }),
  );
  lens.frustumCulled = false;

  const sources = [
      '/intro/panel-1.webp',
      '/intro/panel-2.webp',
      '/intro/panel-3.webp',
      '/intro/panel-4.webp',
      '/intro/panel-5.webp',
      '/intro/panel-6.webp',
      '/intro/panel-7.webp',
    ],
    lines = [
      'void main(){',
      'vec2 p=v-.5;',
      'float radial=length(p);',
      'float noise=grain(gl_FragCoord.xy+vec2(floor(24.*elapsed)));',
      'float veil=frost*smoothstep(.01,.57,radial);',
      'vec2 st=v-p*dot(p,p)*.21*speed;',
      'float cuts=grain(vec2(ceil(st.y*85.),floor(elapsed*16.)))-.5;',
      'st+=veil*vec2(.022*cuts+.014*(noise-.5),.017*(grain(gl_FragCoord.yx)-.5));',
      'float c=(.009*speed+.031*frost)*radial;',
      'vec2 delta=p*c;',
      'vec3 color=vec3(0.);',
      'for(int j=0;j<5;j++){',
      'vec2 q=st-p*(.054*speed+.04*veil)*(float(j)*.25+noise*.19);',
      'color+=vec3(texture2D(frame,q+delta).r,texture2D(frame,q).g,texture2D(frame,q-delta).b)*.2;',
      '}',
      'color=mix(color,vec3(.89,.94,1.),veil*.69);',
      'color+=frost*.11+.018*(noise-.5);',
      'gl_FragColor=vec4(color,1.);',
    ],
    fragments = [
      'scene.add(cam)',
      "for(const key of ['white','openAmount','lightUp','speed','reveal','passage','frost','elapsed','hallVis','endScale'])U[key]={value:0}",
      'U.subject={value:new T.Vector2(.5,.5)}',
      'const quad=new T.PlaneGeometry(2,2)',
      'uniform float white,openAmount,lightUp,speed,reveal,passage,frost,elapsed,hallVis,endScale,flowT;',
      'uniform vec2 viewport,subject;',
      'float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005838))));}',
      'float sq(float x){return x*x;}',
      'float sat(float x){return clamp(x,0.,1.);}',
      'vec3 graphite=vec3(.09,.12,.155),steel=vec3(.43,.51,.6),sky=vec3(.78,.91,1.);',
      'varying vec2 v;',
      'float aspect=viewport.x/viewport.y;',
      'vec2 p=(v-vec2(.5,.51))*vec2(aspect,1.);',
      'float x=p.x,y=p.y;',
      'float falloff=smoothstep(.22,1.1,length(p));',
      'vec3 cold=vec3(.78,.816,.86);',
      'vec3 bg=mix(cold,vec3(.993,.993,1.),.92-.47*falloff-.64*smoothstep(.03,.72,y-.13*x));',
      'bg+=vec3(.033,.029,.022)*exp(-6.*length(p-vec2(-.33,.19)));',
      'float h=abs(y+.089);',
      'bg-=vec3(.063,.056,.051)*exp(-h*6.);',
      'bg+=.08*exp(-sq((y+.13)*12.));',
      'bg=mix(bg,vec3(1.),white*.57);',
      'vec2 q=(v-subject)*vec2(aspect,1.)/endScale;',
      'float e=exp(-12.*sq(q.x)-27.*sq(q.y));',
      'float sh=exp(-sq(q.x*5.)-sq((q.y+.327)*26.))*.32+exp(-sq(q.x*2.55)-sq((q.y+.34)*12.))*.14;',
      'float ring=length((q+vec2(0.,.314))*vec2(1.,7.6));',
      'float platform=(1.-smoothstep(.29,.298,ring))*(.098-.069*smoothstep(.244,.286,ring));',
      'float stripes=sin(52.*log(1.+abs(x)*2.1)+y*.31);',
      'bg-=reveal*(.036+.026*stripes+.05*pow(.5+.5*stripes,7.))*smoothstep(.3,.8,abs(x))*smoothstep(-.28,-.04,y);',
      'bg+=e*vec3(.17,.21,.31)*lightUp;',
      'bg-=sh*vec3(.72,.68,.6)*reveal;',
      'vec2 fp=vec2(x/(.46+.1*openAmount),y+.194+.16*openAmount);',
      'bg-=vec3(.13,.113,.104)*exp(-1.31*fp.x*fp.x-sq(fp.y*26.))*(1.-smoothstep(.11,.32,flowT));',
      'bg=mix(bg,vec3(.975,.978,.988),.26*(1.-reveal));',
      'bg+=.045*exp(-sq((y+.04)*6.))*hallVis;',
      'bg+=reveal*(platform+.022*exp(-sq((ring-.32)*300.)));',
      'bg+=.012*(grain(gl_FragCoord.xy)-.5);',
      'gl_FragColor=vec4(bg,1.);',
      'sky.frustumCulled=false;sky.renderOrder=-9;scene.add(sky)',
      'function mesh(parent,g,m){const o=new T.Mesh(g,m);parent.add(o);return o}',
      'const pass=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1)',
      'const buffer=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true})',
      'const lens=mesh(pass,quad,new T.ShaderMaterial({',
      'uniforms:{...U,frame:{value:buffer.texture}},depthWrite:false,depthTest:false,vertexShader:screen,',
      'varying vec2 v;uniform sampler2D frame;',
      'float radial=length(p);',
      'float noise=grain(gl_FragCoord.xy+vec2(floor(24.*elapsed)));',
      'float veil=frost*smoothstep(.01,.57,radial);',
      'vec2 st=v-p*dot(p,p)*.21*speed;',
      'float cuts=grain(vec2(ceil(st.y*85.),floor(elapsed*16.)))-.5;',
      'st+=veil*vec2(.022*cuts+.014*(noise-.5),.017*(grain(gl_FragCoord.yx)-.5));',
      'float c=(.009*speed+.031*frost)*radial;',
      'vec2 delta=p*c;',
      'vec3 color=vec3(0.);',
      'for(int j=0;j<5;j++){',
      'vec2 q=st-p*(.054*speed+.04*veil)*(float(j)*.25+noise*.19);',
      'color+=vec3(texture2D(frame,q+delta).r,texture2D(frame,q).g,texture2D(frame,q-delta).b)*.2;',
      'color=mix(color,vec3(.89,.94,1.),veil*.69);',
      'color+=frost*.11+.018*(noise-.5);',
      'gl_FragColor=vec4(color,1.);',
      'lens.frustumCulled=false',
      "function sheet(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})}",
      'const type=sheet(3072,640)',
      'type.font=\'900 504px "Arial Black","Helvetica Neue",Arial,sans-serif\'',
      "type.textBaseline='alphabetic'",
      "const ink=type.measureText('JINWOO')",
      'type.translate(1536,320);type.scale(2980/ink.width,1.33)',
      "type.fillStyle=type.strokeStyle='#fff';type.lineWidth=13;type.lineJoin='round'",
      "type.textAlign='center'",
      'const baseY=(ink.actualBoundingBoxAscent-ink.actualBoundingBoxDescent)*.5',
      "type.fillText('JINWOO',0,baseY);type.strokeText('JINWOO',0,baseY)",
      'const stencil=type.getImageData(0,0,3072,640).data',
      'const mask=new T.CanvasTexture(type.canvas)',
      'const W=736,atlas=sheet(4*W,4*W)',
      'const atlasMap=new T.CanvasTexture(atlas.canvas);atlasMap.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())',
      'const ratios=[.752,16/9,.462,1.54,.90,.62,.965,.84,1]',
      'const art=Promise.all(sources.map(src=>new Promise((ok,fail)=>{',
      'const img=new Image();img.onload=()=>ok(img);img.onerror=fail;img.src=src',
      '}))).then(images=>{',
      'for(let i=0;i<ratios.length;i++){',
      'const g=atlas',
      'g.translate(i%4*W,Math.floor(i/4)*W);g.beginPath();g.rect(0,0,W,W);g.clip()',
      'if(i<8&&i!==3){',
      'g.drawImage(images[i>3?i-1:i],0,0,W,W)',
      '}else if(i===3){',
      "g.fillStyle='#192736';g.fillRect(0,0,W,W)",
      "g.scale(1,ratios[i]);g.fillStyle='#9aa8bd';g.font='bold 18px monospace'",
      "g.fillText('PERSPECTIVE    /    LENS.GLSL',29,36)",
      "g.font='15px monospace'",
      'for(let j=0;j<18;j++){',
      "g.fillStyle='#727888';g.fillText(String(j+1).padStart(2,'0'),28,81+j*21)",
      "g.fillStyle=['#b9ccdb','#80c6fc','#8bddce','#bea8ec'][j%4]",
      'g.fillText(lines[j],69,81+j*21)',
      "g.fillStyle='#e1e9f2';g.fillRect(0,0,W,W)",
      "g.strokeStyle='#3c4959';g.lineWidth=1.3",
      'for(let k=0;k<22;k++){',
      'g.beginPath();g.ellipse(368,368,313,103,k*.105,0,PI*2);g.stroke()',
      "atlasMap.needsUpdate=true;document.body.dataset.art='loaded';wake()",
      "}).catch(()=>{el('warning').textContent='작업 화면을 불러오지 못했습니다. 최신 브라우저에서 다시 열어 주세요.'})",
      'const tiles=[],paths=[]',
      'function cut(x,y,w,h){',
      'for(let j=y;j<y+h;j+=4)for(let i=x;i<x+w;i+=4)if(stencil[(j*3072+i)*4+3]>32)filled++',
      'if(!filled)return',
      'const X=(x+w*.5)/3072-.5,Y=(320-y-h*.5)/3072',
      'const ratio=.55+rand()*1.22',
      'tiles.push({X,Y,sx:w/3072,sy:h/3072,ratio,depth:((.5-X) * 12.5 - 6.25) + (Math.floor(rand()*3)-1)*1.15 + Math.sin(24*X+.7)*.65,filled,seed:rand()})',
      'for(let y=0;y<640;){',
      'const dh=Math.min(640-y,Math.floor(31+rand()*44))',
      'for(let x=0;x<3072;){',
      'const dw=Math.min(3072-x,Math.floor(29+rand()*91))',
      'cut(x,y,dw,dh);x+=dw',
      'const total=tiles.length',
      'const highlights=[',
      '[0,-2.65,.08,2.45,2.37],       // Toki',
      '[1,2.85,.43,1.25,4.14],        // Village backdrop',
      '[4,1.92,-.99,2.25,.99],        // Rabbit layer',
      '[8,-5.4,2.27,.02,2.24],        // Geometric study',
      '[2,-1.64,-.12,-4.18,1.79],     // Porta',
      '[5,2.52,.16,-6.06,1.74],       // Character layer',
      '[7,4.56,.86,-9.02,2.4],        // Memo board',
      '[3,-3.12,.61,-11.75,4.37],     // The actual lens shader',
      '[6,2.85,-.69,-15.47,2.08],     // Chest',
      "if(new Set(highlights.map(([art])=>art)).size!==highlights.length)throw Error('중복된 작업 이미지가 있습니다.')",
      'tiles.sort((a,b)=>b.filled-a.filled)',
      'const bearing=1.17',
      'for(let i=0;i<tiles.length;i++){',
      'const item=tiles[i],s=i%2?-1:1',
      'const isHero=i<highlights.length',
      'const d=rand(),wide=rand()',
      'let z=.21-30*d',
      'const x=s*(4.7+rand()*6.4),y=(rand()-.5)*12',
      'const wideTile=i%13===0',
      'let w=wideTile?1.33+rand()*.73:.34+wide*.95',
      'const [tex,px,py,pz,pw]=isHero?highlights[i]:[16+i-highlights.length,x,y,z,w]',
      'Object.assign(item,{material:tex,px,py,pz,pw,hero:isHero,spin:(rand()-.5)*1.4})',
      'const count=total-highlights.length',
      'const cols=Math.ceil(Math.sqrt(count/4))',
      'const step=W/cols',
      "const layerColors=['#172537','#202731','#334656','#527280','#9fb5c3','#b6cae1','#cfdae8','#e9f2f8','#e4e7eb','#b9c5c8','#ddd4bf','#aec7b4']",
      'for(let i=0;i<count;i++){',
      'const item=tiles[i+highlights.length],g=atlas',
      'const n=item.seed,k=(n*19)%1',
      'g.save();g.translate((i%(4*cols))*step,3*W+Math.floor(i/(4*cols))*step)',
      'g.scale(step/100,step/100)',
      'g.beginPath();g.rect(0,0,100.3,100.3);g.clip()',
      'const grad=g.createLinearGradient(0,100*k,100,100*(1-k))',
      'const base=Math.floor(n*layerColors.length)',
      'grad.addColorStop(0,layerColors[base]);grad.addColorStop(1,layerColors[Math.min(base+1,layerColors.length-1)])',
      'g.fillStyle=grad;g.fillRect(0,0,101,101)',
      "g.strokeStyle=g.fillStyle=base<4?'#e3f4ffab':'#20395866'",
      'g.lineWidth=1.1',
      "g.font='8px monospace'",
      'for(let j=0;j<8;j++)g.fillText(fragments[(i*8+j*(1+i%7))%fragments.length].slice(0,21),4,10+j*12)',
      '}else if(k<.68){',
      'g.translate(50,50);g.rotate(item.spin*2)',
      'for(let j=0;j<11;j++){',
      'g.beginPath();g.ellipse(95*n-47,26*Math.sin(i),11+j*5,7+18*k+j,2*n+j*k*.19,0,Math.PI*2);g.stroke()',
      'g.globalAlpha=.57;g.beginPath()',
      'for(let j=0;j<7;j++){',
      'g.moveTo(0,j*19);g.lineTo(100,24*n+j*14)',
      'g.moveTo(6+j*16,0);g.lineTo(24*k+j*13,100)',
      "g.globalAlpha=.95;g.font='bold 15px monospace';g.fillText(String(i+1).padStart(3,'0'),8,89)",
      'document.body.dataset.distinct=String(highlights.length)',
      'U.columns={value:cols}',
      'const geo=new T.InstancedBufferGeometry()',
      'const base=new T.PlaneGeometry(1,1)',
      'geo.index=base.index;geo.attributes.position=base.attributes.position;geo.attributes.uv=base.attributes.uv',
      'function field(label,fn){const vals=tiles.flatMap(fn);geo.setAttribute(label,new T.InstancedBufferAttribute(new Float32Array(vals),4))}',
      "field('source',e=>[e.X,e.Y,e.sx,e.sy])",
      "field('path',e=>[e.px,e.py,e.pz,e.pw])",
      "field('params',e=>[e.material,e.seed,e.depth,e.spin])",
      "field('details',e=>[e.hero?1:0,e.hero?ratios[e.material]:e.ratio,rand(),rand()])",
      'geo.instanceCount=tiles.length',
      'document.body.dataset.count=tiles.length',
      'U.atlas={value:atlasMap};U.mask={value:mask};U.gallery={value:0};U.gaze={value:new T.Vector2()};U.pull={value:0}',
      'vec3 yaw(vec3 p,float a){',
      'return vec3(p.x*cos(a)+p.z*sin(a),p.y,p.z*cos(a)-p.x*sin(a));',
      'const float angle=1.17;',
      'uniform float gallery;',
      'uniform vec2 gaze;uniform float pull;',
      'const paper=mesh(scene,geo,new T.ShaderMaterial({',
      'uniforms:U,side:T.DoubleSide,',
      'attribute vec4 source,path,params,details;',
      'varying vec2 coord,letter;',
      'varying float id,opacity,front,distanceV,detail,inkLevel;',
      'vec2 pixel=position.xy;',
      'letter=vec2(.5)+vec2(1.,4.8)*(source.xy+pixel*source.zw);',
      'id=params.x;detail=details.x;',
      'float depth=params.z;',
      'float k=(14.-depth)/14.;',
      'vec3 anchor=vec3(source.xy*12.*k,depth);',
      'vec2 size=source.zw*12.*k;',
      'float hero=details.x;',
      'float seq=details.z;',
      'float a=smoothstep(.126+seq*.079,.36+seq*.08,flowT);',
      'float featured=smoothstep(.122+seq*.024,.31+seq*.026,flowT);',
      'float join=mix(a,featured,hero);',
      'float display=smoothstep(.082+params.y*.057,.174+params.y*.057,flowT);',
      'float hover=pull*exp(-dot(source.xy-gaze,source.xy-gaze)*240.)*(1.-smoothstep(.002,.092,flowT));',
      'anchor.z+=hover*(.3+params.y*.72);',
      'anchor.y+=hover*params.w*.19;',
      'float angleTile=join*(angle+params.w*.54-atan(path.x*.12))+display*(1.-join)*(.48+params.w);',
      'angleTile=mix(angleTile,angle-atan(path.x*.155),hero*join);',
      'vec3 seat=path.xyz;',
      'float mobile=smoothstep(.8,1.85,viewport.y/viewport.x);',
      'float side=sign(seat.x);',
      'seat.x*=mix(1.,mix(.57,.48,hero),mobile);',
      'seat.y+=mobile*side*mix(2.6,1.42,hero);',
      'float fieldPhase=smoothstep(.12,.24,flowT)*(1.-smoothstep(.245,.368,flowT));',
      'anchor.y+=fieldPhase*(params.w*2.3+sin(anchor.x*1.15)*.49);',
      'anchor.z+=fieldPhase*(details.z-.43)*6.;',
      'seat.y+=sin(elapsed*.61+params.y*20.)*(.045+.13*(1.-hero));',
      'vec3 center=mix(anchor,yaw(seat,angle),join);',
      'vec2 endSize=vec2(path.w,path.w/details.y);',
      'endSize*=1.-.29*mobile;',
      'size=mix(size*(1.004-.079*display+fieldPhase*.76),endSize,mix(join*join,join,hero));',
      'if(hero>.5 && pull>.1){',
      'vec4 vp=projectionMatrix*modelViewMatrix*vec4(center,1.);',
      'vec2 dr=(vp.xy/max(.13,vp.w)*.5)*vec2(viewport.x/viewport.y,1.)-gaze*min(.742*viewport.x/viewport.y,1.2243);',
      'float focus=exp(-dot(dr,dr)*34.)*pull*join*(1.-speed);',
      'size*=1.+.112*focus;',
      'angleTile+=.115*focus;',
      'float twist=params.w*(.23-.17*hero)*display;',
      'vec2 q=mat2(cos(twist),sin(twist),-sin(twist),cos(twist))*(pixel*size);',
      'vec3 pos=center+yaw(vec3(q,q.y*params.w*(.27-.21*hero)*display),angleTile);',
      'vec4 view=modelViewMatrix*vec4(pos,1.);',
      'gl_Position=projectionMatrix*view;',
      'distanceV=-view.z;',
      'front=1.-display;',
      'inkLevel=(1.-min(1.,display*1.26+hover*.69))*(.98+params.y*.02);',
      'opacity=smoothstep(.15,.87,distanceV)*(1.-smoothstep(.61,.738,flowT));',
      'uniform sampler2D atlas,mask;uniform float columns;',
      'float tile=floor(id+.5);',
      'float a=texture2D(mask,letter).a;',
      'float cut=mix(1.,a,front);',
      'if(cut<.45||opacity<.004)discard;',
      'vec2 st=gl_FrontFacing?coord:vec2(1.-coord.x,coord.y);',
      'vec2 cell=vec2(mod(tile,4.),3.-floor(tile*.25));',
      'vec2 at=(cell+.002+.996*st)*.25;',
      'if(detail<.5){',
      'float idx=tile-16.;',
      'vec2 subCell=vec2(mod(idx,4.*columns),columns-1.-floor(idx/(4.*columns)));',
      'at=(subCell+.043+.914*st)/(4.*columns);',
      'vec4 art=texture2D(atlas,at);',
      'float margin=min(min(st.x,st.y),min(1.-st.x,1.-st.y));',
      'float exposure=1.-front;',
      'float chars=step(3.9,id)*(1.-step(7.5,id));',
      'if(art.a<.42&&chars>.5&&front<.45)discard;',
      'float corner=length(max(vec2(0.),abs(st-.5)-vec2(.461)));',
      'if(exposure>.52&&corner>.039)discard;',
      'float shade=gl_FrontFacing?1.:.90;',
      'vec3 c=art.rgb*shade;',
      'c+=vec3(.071,.08,.11)*pow(st.y,5.);',
      'c=mix(c,vec3(.77,.838,.935),.85*(1.-smoothstep(.001,.006,margin))*(1.-chars));',
      'float mist=smoothstep(2.,22.,distanceV)*(.71-.39*detail);',
      'c=mix(c,vec3(.933,.946,.972),((.09+.16*smoothstep(.18,.32,flowT))*(1.-detail)+mist)*exposure);',
      'c=mix(c,vec3(.046,.058,.077)+.023*letter.y,inkLevel);',
      'if(front>.52)c=mix(vec3(.952,.96,.975),c,smoothstep(.45,.93,cut));',
      'c=mix(vec3(.964,.97,.99),c,opacity);',
      'gl_FragColor=vec4(c,1.);',
      'paper.frustumCulled=false',
      'let t=0,goal=0,auto=false,drag=null,from=0,start=0,last=0,raf=0',
      'cloudObj.renderOrder=9',
      "const tip=el('tip')",
      "tip.textContent=matchMedia('(hover:hover)').matches?'스크롤해서 시점 바꾸기  ↓':'위로 밀어 시점 바꾸기  ↑'",
      'function palette(white){',
      "el('light').setAttribute('aria-pressed',String(!white))",
      "el('dark').setAttribute('aria-pressed',String(white))",
      "stage.style.background=white?'#ffffff':'#f5f5f7';U.white.value=+white",
      'function resize(){',
      'cam.aspect=innerWidth/innerHeight',
      'r.setPixelRatio(Math.min(1.85,devicePixelRatio,1960/innerWidth));r.setSize(innerWidth,innerHeight)',
      'buffer.setSize(r.domElement.width,r.domElement.height)',
      'U.viewport.value.set(innerWidth,innerHeight);U.pxRatio.value=r.getPixelRatio();resetField()',
      'pm.uniforms.dpi.value=innerHeight*r.getPixelRatio()',
      'const ramp=(a,b,c,d)=>sm(a,b,t)*(1-sm(c,d,t))',
      'function draw(){',
      'const column=portraitMode.matches,w=innerWidth,h=innerHeight,short=h<=690&&column',
      'const ease=sm(.778,.982,t),settle=sm(.655,.795,t),show=sm(.828,.97,t)',
      'const time=still?0:performance.now()*.001',
      'const tall=column?Math.min(h*(short?.262:.294),w*.945,414):Math.min(h*.476,w*.438,530)',
      'const left=w*.5-(column?0:Math.min(.19*w,295)*ease)',
      'const up=column?h*(.493-(short?.205:.198)*ease):h*.47',
      'const floatY=still?0:Math.sin(time*1.65)*settle*Math.min(4,.005*h)',
      'const scale=tall/h*7.75/5.26',
      'mx+=((pen?aimX:0)-mx)*.08;my+=((pen?aimY:0)-my)*.08',
      'const open=sm(.016,.255,t),speed=ramp(.416,.57,.635,.746)',
      'const rush=sm(.431,.748,t),lit=ramp(.05,.20,.314,.42),reveal=sm(.642,.772,t)',
      'const vis=ramp(.073,.223,.615,.746),frost=.25*ramp(.457,.51,.53,.585)+.63*ramp(.603,.661,.669,.729)',
      'U.flowT.value=t;U.elapsed.value=time;U.openAmount.value=open;U.lightUp.value=lit;U.speed.value=speed;U.frost.value=frost;U.hallVis.value=vis;U.reveal.value=reveal',
      'const focus=sm(.047,.346,t),turnIn=sm(.05,.395,t)',
      'const f0=2*Math.atan(6/(.742*Math.min(1.65,w/h)*14))*180/PI',
      'const small=sm(.7,1.9,h/w)',
      'const f1=47+small*20',
      'const z=14-4.12*turnIn-4.7*sm(.363,.528,t)-35*rush',
      'const tilt=.221*ramp(.055,.21,.246,.39)',
      'const yaw=bearing*focus+mx*(.015+.057*open)*(1.-reveal)',
      'const dx=(Math.sin(8.*rush)*.67+.25*mx)*speed',
      'const dy=Math.cos(5.*rush)*.29*speed',
      'cam.position.set(z*Math.sin(yaw)+dx*Math.cos(yaw),z*tilt+dy,z*Math.cos(yaw)-dx*Math.sin(yaw))',
      'cam.fov=f0+(f1-f0)*turnIn+speed*(22-small*11)+(54-f1)*sm(.617,.752,t)',
      "cam.rotation.set(-Math.atan(tilt)-my*(.023+.043*open)*(1-reveal)-.04*speed*Math.sin(6*rush),yaw-.061*speed*Math.cos(7*rush),-.093*ramp(.063,.23,.289,.46)+speed*(.195*Math.sin(rush*5.4)-.13),'YXZ')",
      'cam.updateProjectionMatrix()',
      'U.subject.value.set(left/w,1-up/h)',
      'U.endScale.value=(1-reveal)*(Math.min(1,w/h*1.35)+open*.27)+reveal*tall/h*2.05',
      'const cover=12/(2*14*Math.tan(f0*PI/360))',
      'if(pen&&!still)U.gaze.value.set((pen[0]-w/2)/h/cover,(pen[1]-h/2)/h/cover)',
      'U.pull.value+=((pen&&!still?1:0)-U.pull.value)*.22',
      'tracks.visible=t>.235&&t<.72;paper.visible=t<.74',
      'target.visible=t>.554&&ready',
      'target.position.set((left-w/2)*7.75/h,(h/2-up+floatY)*7.75/h,-7.6-Math.max(0,z+29.82)*.96)',
      'target.rotation.set(my*.10*settle,-.37*(1-settle)+mx*.23*settle+.045*ease,.17*(1-settle))',
      'target.scale.setScalar(scale*(1+.11*Math.sin(settle*PI)))',
      'pm.uniforms.ratio.value=scale;pm.uniforms.phase.value=(.83+.17*sm(.611,.79,t));pm.uniforms.clock.value=time',
      "profile.style.opacity=show;profile.style.translate='0 '+((1-show)*13)+'px'",
      'const active=show>.89',
      "if(profile.inert===active){profile.inert=!active;profile.dataset.ready=active?'1':'0'}",
      "jump.textContent=active?'처음으로 ↺':'프로필 바로 보기 ↘'",
      "document.body.style.setProperty('--wash',String(.03+.81*vis))",
      'tip.style.opacity=1-sm(.027,.125,t)',
      "btn.classList.toggle(\"running\",auto);seek.style.setProperty('--done',(t*100)+'%')",
      "seek.value=Math.round(t*1000);el('pct').textContent=String(Math.round(t*100)).padStart(3,'0')+'%'",
      "btn.textContent=auto?'일시 정지':t>.999?'다시 보기':t>.01?'이어 보기':'자동 재생'",
      'if(speed+frost>.001){',
      'r.setRenderTarget(buffer);r.render(scene,cam)',
      'r.setRenderTarget(null);r.render(pass,eye)',
      '}else r.render(scene,cam)',
      'const guides=[],shade=[],vertices=[]',
      'for(let i=0;i<1180;i++){',
      'const s=i%2?-1:1,b=rand(),z=5.8-rand()*40',
      'const x=(rand()-.5)*19,y=s*(2.9+rand()*4.6)',
      'const c=rand(),l=rand()*3.4+.24',
      'const X=(i%3===0?s*(2.+rand()*5.):x)',
      'const Y=i%3===0?(rand()-.5)*8.7:y',
      'for(let j=0;j<2;j++){',
      'guides.push(X,Y,z-j*l);shade.push(c,b,j)',
      'for(let side of [-1,1])for(let j=0;j<24;j++){',
      'const x=side*(1.7+j*.46)',
      'for(let k=0;k<2;k++){',
      'guides.push(x,-2.53,k===0?6:-34);shade.push(.85,.7,k)',
      "const track=new T.BufferGeometry();attrs(track,'position',guides);attrs(track,'tint',shade)",
      'const tracks=new T.LineSegments(track,new T.ShaderMaterial({',
      'uniforms:U,transparent:true,depthWrite:false,',
      'attribute vec3 tint;varying float alpha;',
      'vec3 p=position;p.z-=tint.z*3.8*speed*tint.x;',
      'vec4 eye=modelViewMatrix*vec4(yaw(p,angle),1.);',
      'gl_Position=projectionMatrix*eye;',
      'float a=smoothstep(.235,.35,flowT)*(1.-smoothstep(.60,.72,flowT));',
      'alpha=a*(.147+.27*speed)*(1.-tint.z*.86)*(.19+tint.x*.96);',
      'tracks.frustumCulled=false;scene.add(tracks)',
    ];

  // Cut the lettering into pieces of varying sizes. Every piece is positioned
  // along its original sight line, so projection from the first camera is exact.
  function sheet(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c.getContext('2d', { willReadFrequently: true });
  }
  const type = sheet(3072, 640);
  type.font = '900 504px "Arial Black","Helvetica Neue",Arial,sans-serif';
  type.textBaseline = 'alphabetic';
  const ink = type.measureText('JINWOO');
  type.translate(1536, 320);
  type.scale(2980 / ink.width, 1.33);
  type.fillStyle = type.strokeStyle = '#fff';
  type.lineWidth = 13;
  type.lineJoin = 'round';
  type.textAlign = 'center';
  const baseY =
    (ink.actualBoundingBoxAscent - ink.actualBoundingBoxDescent) * 0.5;
  type.fillText('JINWOO', 0, baseY);
  type.strokeText('JINWOO', 0, baseY);
  const stencil = type.getImageData(0, 0, 3072, 640).data;
  const mask = new T.CanvasTexture(type.canvas);
  const W = 736,
    atlas = sheet(4 * W, 4 * W);
  const atlasMap = new T.CanvasTexture(atlas.canvas);
  atlasMap.anisotropy = Math.min(4, r.capabilities.getMaxAnisotropy());
  const ratios = [0.752, 16 / 9, 0.462, 1.54, 0.9, 0.62, 0.965, 0.84, 1];
  Promise.all(
    sources.map(
      (src) =>
        new Promise((ok, fail) => {
          const img = new Image();
          img.onload = () => ok(img);
          img.onerror = fail;
          img.src = src;
        }),
    ),
  )
    .then((images) => {
      if (signal.aborted) return;
      for (let i = 0; i < ratios.length; i++) {
        const g = atlas;
        g.save();
        g.translate((i % 4) * W, Math.floor(i / 4) * W);
        g.beginPath();
        g.rect(0, 0, W, W);
        g.clip();
        if (i < 8 && i !== 3) {
          g.drawImage(images[i > 3 ? i - 1 : i], 0, 0, W, W);
        } else if (i === 3) {
          g.fillStyle = '#192736';
          g.fillRect(0, 0, W, W);
          g.scale(1, ratios[i]);
          g.fillStyle = '#9aa8bd';
          g.font = 'bold 18px monospace';
          g.fillText('PERSPECTIVE    /    LENS.GLSL', 29, 36);
          g.font = '15px monospace';
          for (let j = 0; j < 18; j++) {
            g.fillStyle = '#727888';
            g.fillText(String(j + 1).padStart(2, '0'), 28, 81 + j * 21);
            g.fillStyle = ['#b9ccdb', '#80c6fc', '#8bddce', '#bea8ec'][j % 4];
            g.fillText(lines[j], 69, 81 + j * 21);
          }
        } else {
          g.fillStyle = '#e1e9f2';
          g.fillRect(0, 0, W, W);
          g.strokeStyle = '#3c4959';
          g.lineWidth = 1.3;
          for (let k = 0; k < 22; k++) {
            g.beginPath();
            g.ellipse(368, 368, 313, 103, k * 0.105, 0, PI * 2);
            g.stroke();
          }
        }
        g.restore();
      }
      atlasMap.needsUpdate = true;
      stage.dataset.art = 'loaded';
      loaded();
      wake();
    })
    .catch(fail);
  const tiles = [];
  function cut(x, y, w, h) {
    let filled = 0;
    for (let j = y; j < y + h; j += 4)
      for (let i = x; i < x + w; i += 4)
        if (stencil[(j * 3072 + i) * 4 + 3] > 32) filled++;
    if (!filled) return;
    const X = (x + w * 0.5) / 3072 - 0.5,
      Y = (320 - y - h * 0.5) / 3072;
    const ratio = 0.55 + rand() * 1.22;
    tiles.push({
      X,
      Y,
      sx: w / 3072,
      sy: h / 3072,
      ratio,
      depth:
        (0.5 - X) * 12.5 -
        6.25 +
        (Math.floor(rand() * 3) - 1) * 1.15 +
        Math.sin(24 * X + 0.7) * 0.65,
      filled,
      seed: rand(),
    });
  }
  for (let y = 0; y < 640;) {
    const dh = Math.min(640 - y, Math.floor(31 + rand() * 44));
    for (let x = 0; x < 3072;) {
      const dw = Math.min(3072 - x, Math.floor(29 + rand() * 91));
      cut(x, y, dw, dh);
      x += dw;
    }
    y += dh;
  }
  const total = tiles.length;
  // Each project view or game layer has one position in the flight.
  const highlights = [
    [0, -2.65, 0.08, 2.45, 2.37], // Toki
    [1, 2.85, 0.43, 1.25, 4.14], // Village backdrop
    [4, 1.92, -0.99, 2.25, 0.99], // Rabbit layer
    [8, -5.4, 2.27, 0.02, 2.24], // Geometric study
    [2, -1.64, -0.12, -4.18, 1.79], // Porta
    [5, 2.52, 0.16, -6.06, 1.74], // Character layer
    [7, 4.56, 0.86, -9.02, 2.4], // Memo board
    [3, -3.12, 0.61, -11.75, 4.37], // The actual lens shader
    [6, 2.85, -0.69, -15.47, 2.08], // Chest
  ];
  if (new Set(highlights.map(([art]) => art)).size !== highlights.length)
    throw Error('중복된 작업 이미지가 있습니다.');
  tiles.sort((a, b) => b.filled - a.filled);
  const bearing = 1.17;
  for (let i = 0; i < tiles.length; i++) {
    const item = tiles[i],
      s = i % 2 ? -1 : 1;
    const isHero = i < highlights.length;
    const d = rand(),
      wide = rand();
    const z = 0.21 - 30 * d;
    const x = s * (4.7 + rand() * 6.4),
      y = (rand() - 0.5) * 12;
    const wideTile = i % 13 === 0;
    const w = wideTile ? 1.33 + rand() * 0.73 : 0.34 + wide * 0.95;
    const [tex, px, py, pz, pw] = isHero
      ? highlights[i]
      : [16 + i - highlights.length, x, y, z, w];
    Object.assign(item, {
      material: tex,
      px,
      py,
      pz,
      pw,
      hero: isHero,
      spin: (rand() - 0.5) * 1.4,
    });
  }
  const count = total - highlights.length;
  const cols = Math.ceil(Math.sqrt(count / 4));
  const step = W / cols;
  const layerColors = [
    '#172537',
    '#202731',
    '#334656',
    '#527280',
    '#9fb5c3',
    '#b6cae1',
    '#cfdae8',
    '#e9f2f8',
    '#e4e7eb',
    '#b9c5c8',
    '#ddd4bf',
    '#aec7b4',
  ];
  // A separate bottom strip of the atlas holds non-overlapping fragments.
  // No project image is sampled for these small pieces.
  for (let i = 0; i < count; i++) {
    const item = tiles[i + highlights.length],
      g = atlas;
    const n = item.seed,
      k = (n * 19) % 1;
    g.save();
    g.translate(
      (i % (4 * cols)) * step,
      3 * W + Math.floor(i / (4 * cols)) * step,
    );
    g.scale(step / 100, step / 100);
    g.beginPath();
    g.rect(0, 0, 100.3, 100.3);
    g.clip();
    const grad = g.createLinearGradient(0, 100 * k, 100, 100 * (1 - k));
    const base = Math.floor(n * layerColors.length);
    grad.addColorStop(0, layerColors[base]);
    grad.addColorStop(
      1,
      layerColors[Math.min(base + 1, layerColors.length - 1)],
    );
    g.fillStyle = grad;
    g.fillRect(0, 0, 101, 101);
    g.strokeStyle = g.fillStyle = base < 4 ? '#e3f4ffab' : '#20395866';
    g.lineWidth = 1.1;
    if (k < 0.34) {
      g.font = '8px monospace';
      for (let j = 0; j < 8; j++)
        g.fillText(
          fragments[(i * 8 + j * (1 + (i % 7))) % fragments.length].slice(
            0,
            21,
          ),
          4,
          10 + j * 12,
        );
    } else if (k < 0.68) {
      g.translate(50, 50);
      g.rotate(item.spin * 2);
      for (let j = 0; j < 11; j++) {
        g.beginPath();
        g.ellipse(
          95 * n - 47,
          26 * Math.sin(i),
          11 + j * 5,
          7 + 18 * k + j,
          2 * n + j * k * 0.19,
          0,
          Math.PI * 2,
        );
        g.stroke();
      }
    } else {
      g.globalAlpha = 0.57;
      g.beginPath();
      for (let j = 0; j < 7; j++) {
        g.moveTo(0, j * 19);
        g.lineTo(100, 24 * n + j * 14);
        g.moveTo(6 + j * 16, 0);
        g.lineTo(24 * k + j * 13, 100);
      }
      g.stroke();
      g.globalAlpha = 0.95;
      g.font = 'bold 15px monospace';
      g.fillText(String(i + 1).padStart(3, '0'), 8, 89);
    }
    g.restore();
  }
  stage.dataset.distinct = String(highlights.length);
  U.columns = { value: cols };

  const geo = new T.InstancedBufferGeometry();
  const base = new T.PlaneGeometry(1, 1);
  geo.index = base.index;
  geo.attributes.position = base.attributes.position;
  geo.attributes.uv = base.attributes.uv;
  function field(label, fn) {
    const vals = tiles.flatMap(fn);
    geo.setAttribute(
      label,
      new T.InstancedBufferAttribute(new Float32Array(vals), 4),
    );
  }
  field('source', (e) => [e.X, e.Y, e.sx, e.sy]);
  field('path', (e) => [e.px, e.py, e.pz, e.pw]);
  field('params', (e) => [e.material, e.seed, e.depth, e.spin]);
  field('details', (e) => [
    e.hero ? 1 : 0,
    e.hero ? ratios[e.material] : e.ratio,
    rand(),
    rand(),
  ]);
  geo.instanceCount = tiles.length;
  stage.dataset.count = tiles.length;
  U.atlas = { value: atlasMap };
  U.mask = { value: mask };
  U.gallery = { value: 0 };
  U.gaze = { value: new T.Vector2() };
  U.pull = { value: 0 };
  const turn = `
vec3 yaw(vec3 p,float a){
 return vec3(p.x*cos(a)+p.z*sin(a),p.y,p.z*cos(a)-p.x*sin(a));
}
const float angle=1.17;
uniform float gallery;
uniform vec2 gaze;uniform float pull;
`;
  const paper = mesh(
    scene,
    geo,
    new T.ShaderMaterial({
      uniforms: U,
      side: T.DoubleSide,
      vertexShader:
        util +
        turn +
        `
 attribute vec4 source,path,params,details;
 varying vec2 coord,letter;
 varying float id,opacity,front,distanceV,detail,inkLevel;
 void main(){
  vec2 pixel=position.xy;
  coord=uv;
  letter=vec2(.5)+vec2(1.,4.8)*(source.xy+pixel*source.zw);
  id=params.x;detail=details.x;
  float depth=params.z;
  float k=(14.-depth)/14.;
  vec3 anchor=vec3(source.xy*12.*k,depth);
  vec2 size=source.zw*12.*k;
  float hero=details.x;
  float seq=details.z;
  float a=smoothstep(.126+seq*.079,.36+seq*.08,flowT);
  float featured=smoothstep(.122+seq*.024,.31+seq*.026,flowT);
  float join=mix(a,featured,hero);
  float display=smoothstep(.082+params.y*.057,.174+params.y*.057,flowT);
  float hover=pull*exp(-dot(source.xy-gaze,source.xy-gaze)*240.)*(1.-smoothstep(.002,.092,flowT));
  anchor.z+=hover*(.3+params.y*.72);
  anchor.y+=hover*params.w*.19;
  float angleTile=join*(angle+params.w*.54-atan(path.x*.12))+display*(1.-join)*(.48+params.w);
  angleTile=mix(angleTile,angle-atan(path.x*.155),hero*join);
  vec3 seat=path.xyz;
  float mobile=smoothstep(.8,1.85,viewport.y/viewport.x);
  float side=sign(seat.x);
  seat.x*=mix(1.,mix(.57,.48,hero),mobile);
  seat.y+=mobile*side*mix(2.6,1.42,hero);
  float fieldPhase=smoothstep(.12,.24,flowT)*(1.-smoothstep(.245,.368,flowT));
  anchor.y+=fieldPhase*(params.w*2.3+sin(anchor.x*1.15)*.49);
  anchor.z+=fieldPhase*(details.z-.43)*6.;
  seat.y+=sin(elapsed*.61+params.y*20.)*(.045+.13*(1.-hero));
  vec3 center=mix(anchor,yaw(seat,angle),join);
  vec2 endSize=vec2(path.w,path.w/details.y);
  endSize*=1.-.29*mobile;
  size=mix(size*(1.004-.079*display+fieldPhase*.76),endSize,mix(join*join,join,hero));
  if(hero>.5 && pull>.1){
    vec4 vp=projectionMatrix*modelViewMatrix*vec4(center,1.);
    vec2 dr=(vp.xy/max(.13,vp.w)*.5)*vec2(viewport.x/viewport.y,1.)-gaze*min(.742*viewport.x/viewport.y,1.2243);
    float focus=exp(-dot(dr,dr)*34.)*pull*join*(1.-speed);
    size*=1.+.112*focus;
    angleTile+=.115*focus;
  }
  float twist=params.w*(.23-.17*hero)*display;
  vec2 q=mat2(cos(twist),sin(twist),-sin(twist),cos(twist))*(pixel*size);
  vec3 pos=center+yaw(vec3(q,q.y*params.w*(.27-.21*hero)*display),angleTile);
  vec4 view=modelViewMatrix*vec4(pos,1.);
  gl_Position=projectionMatrix*view;
  distanceV=-view.z;
  front=1.-display;
  inkLevel=(1.-min(1.,display*1.26+hover*.69))*(.98+params.y*.02);
  opacity=smoothstep(.15,.87,distanceV)*(1.-smoothstep(.61,.738,flowT));
 }`,
      fragmentShader:
        util +
        `
 uniform sampler2D atlas,mask;uniform float columns;
 varying vec2 coord,letter;
 varying float id,opacity,front,distanceV,detail,inkLevel;
 void main(){
  float tile=floor(id+.5);
  float a=texture2D(mask,letter).a;
  float cut=mix(1.,a,front);
  if(cut<.45||opacity<.004)discard;
  vec2 st=gl_FrontFacing?coord:vec2(1.-coord.x,coord.y);
  vec2 cell=vec2(mod(tile,4.),3.-floor(tile*.25));
  vec2 at=(cell+.002+.996*st)*.25;
  if(detail<.5){
   float idx=tile-16.;
   vec2 subCell=vec2(mod(idx,4.*columns),columns-1.-floor(idx/(4.*columns)));
   at=(subCell+.043+.914*st)/(4.*columns);
  }
  vec4 art=texture2D(atlas,at);
  float margin=min(min(st.x,st.y),min(1.-st.x,1.-st.y));
  float exposure=1.-front;
  float chars=step(3.9,id)*(1.-step(7.5,id));
  if(art.a<.42&&chars>.5&&front<.45)discard;
  float corner=length(max(vec2(0.),abs(st-.5)-vec2(.461)));
  if(exposure>.52&&corner>.039)discard;
  float shade=gl_FrontFacing?1.:.90;
  vec3 c=art.rgb*shade;
  c+=vec3(.071,.08,.11)*pow(st.y,5.);
  c=mix(c,vec3(.77,.838,.935),.85*(1.-smoothstep(.001,.006,margin))*(1.-chars));
  float mist=smoothstep(2.,22.,distanceV)*(.71-.39*detail);
  c=mix(c,vec3(.933,.946,.972),((.09+.16*smoothstep(.18,.32,flowT))*(1.-detail)+mist)*exposure);
  c=mix(c,vec3(.046,.058,.077)+.023*letter.y,inkLevel);
  if(front>.52)c=mix(vec3(.952,.96,.975),c,smoothstep(.45,.93,cut));
  c=mix(vec3(.964,.97,.99),c,opacity);
  gl_FragColor=vec4(c,1.);
 }`,
    }),
  );
  paper.frustumCulled = false;

  // Fine rails follow the camera's physical route through the gallery.
  const guides = [],
    shade = [];
  for (let i = 0; i < 1180; i++) {
    const s = i % 2 ? -1 : 1,
      b = rand(),
      z = 5.8 - rand() * 40;
    const x = (rand() - 0.5) * 19,
      y = s * (2.9 + rand() * 4.6);
    const c = rand(),
      l = rand() * 3.4 + 0.24;
    const X = i % 3 === 0 ? s * (2 + rand() * 5) : x;
    const Y = i % 3 === 0 ? (rand() - 0.5) * 8.7 : y;
    for (let j = 0; j < 2; j++) {
      guides.push(X, Y, z - j * l);
      shade.push(c, b, j);
    }
  }
  for (const side of [-1, 1])
    for (let j = 0; j < 24; j++) {
      const x = side * (1.7 + j * 0.46);
      for (let k = 0; k < 2; k++) {
        guides.push(x, -2.53, k === 0 ? 6 : -34);
        shade.push(0.85, 0.7, k);
      }
    }
  const track = new T.BufferGeometry();
  attrs(track, 'position', guides);
  attrs(track, 'tint', shade);
  const tracks = new T.LineSegments(
    track,
    new T.ShaderMaterial({
      uniforms: U,
      transparent: true,
      depthWrite: false,
      vertexShader:
        util +
        turn +
        `
 attribute vec3 tint;varying float alpha;
 void main(){
 vec3 p=position;p.z-=tint.z*3.8*speed*tint.x;
 vec4 eye=modelViewMatrix*vec4(yaw(p,angle),1.);
 gl_Position=projectionMatrix*eye;
 float a=smoothstep(.235,.35,flowT)*(1.-smoothstep(.60,.72,flowT));
 alpha=a*(.147+.27*speed)*(1.-tint.z*.86)*(.19+tint.x*.96);
 }`,
      fragmentShader: `varying float alpha;void main(){gl_FragColor=vec4(.28,.40,.56,alpha);}`,
    }),
  );
  tracks.frustumCulled = false;
  scene.add(tracks);

  const target = new T.Group();
  cam.add(target);
  const cloud = new T.BufferGeometry(),
    pm = new T.ShaderMaterial({
      uniforms: {
        ...U,
        phase: { value: 0 },
        dpi: { value: 1 },
        clock: { value: 0 },
        ratio: { value: 1 },
      },
      transparent: true,
      depthWrite: false,
      vertexShader:
        influence +
        `
 attribute vec3 tint;attribute vec3 seed;attribute float loose;
 uniform float phase,dpi,clock,ratio;varying vec3 col;varying float opacity;
 void main(){
 float k=smoothstep(.04+seed.x*.28,.83+.165*seed.z,phase);
 float stay=1.-k;
 float R=seed.y*3.+.1;
 float a=seed.z*6.283185+stay*3.2+phase*2.;
 vec3 start=vec3(cos(a)*R,sin(a)*R,(seed.x-.5)*5.);
 vec3 pp=mix(start,position,k);
 pp+=vec3(sin(a*2.),cos(a*4.),cos(a*2.))*(.16+.6*seed.z)*sin(3.14159*k);
 float floaty=loose*phase;
 vec3 drift=vec3(sin(seed.z*80.+clock*.94),cos(seed.z*50.+clock),cos(seed.z*70.+clock*.3));
 pp+=drift*(.002+floaty*.13);
 pp+=floaty*vec3((seed.x-.5)*1.6,(seed.y-.5)*1.4,seed.z-0.5);
 vec4 v=modelViewMatrix*vec4(pp,1.);
 // Keep the source silhouette when the portrait settles off the camera axis.
 // Retain the depth of each particle for rotation, flight and depth testing.
 gl_Position=projectionMatrix*v;
 float settled=smoothstep(.65,.77,flowT);
 float centerDepth=-modelViewMatrix[3].z;
 gl_Position.xy*=mix(1.,gl_Position.w/centerDepth,settled);
 float disturbed=scatterAt(gl_Position,seed,loose);
 gl_PointSize=clamp(dpi*ratio*(.032+.012*seed.x-.010*stay+.002*loose)/max(.01,-v.z),.65,8.);
 col=mix(vec3(.19,.24,.3),tint,smoothstep(.4,1.,k));
 opacity=smoothstep(.554,.695,flowT)*(1.-.23*disturbed)*(.09+.91*k)*(.88+.12*seed.y)*(1.-.55*loose)*(1.-smoothstep(15.,40.,-v.z));
 }`,
      fragmentShader: `varying vec3 col;varying float opacity;void main(){
 float d=length(gl_PointCoord-vec2(.5));if(d>.5)discard;
 gl_FragColor=vec4(col,opacity*(1.-smoothstep(.28,.5,d)));
 }`,
    });
  const cloudObj = new T.Points(cloud, pm);
  cloudObj.frustumCulled = false;
  target.add(cloudObj);
  const img = new Image();
  img.src = '/intro/avatar.png';
  let ready = false;
  img.onload = () => {
    if (signal.aborted) return;
    const s = img.naturalWidth,
      ctx = document
        .createElement('canvas')
        .getContext('2d', { willReadFrequently: true });
    ctx.canvas.width = s;
    ctx.canvas.height = s;
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, s, s).data;
    const pos = [],
      colors = [],
      ss = [],
      ls = [];
    const old = seed;
    seed = 70215;
    for (let j = 0; j < 460; j++)
      for (let i = 0; i < s; i++) {
        const idx = (j * s + i) * 4;
        if (data[idx + 3] < 140 || rand() > 0.94) continue;
        const loose = rand() < 0.022 || (j > 435 && rand() < (j - 435) / 18);
        const x = (i - 240 + rand() - 0.5) * 0.014,
          y = (276 - j + rand() - 0.5) * 0.014;
        const skin = Math.sqrt(
          Math.max(0, 1 - (x / 1.62) ** 2 - ((y - 0.52) / 1.92) ** 2),
        );
        const isMac = j >= 295 && Math.abs(x) < 1.82 - (j - 295) * 0.00084;
        let z = isMac ? 0.87 - (0.1 * (j - 295)) / 155 : skin * 1.24 - 0.57;
        if (j > 295 && !isMac) z = 0.78;
        if (j > 242 && j < 290 && Math.abs(x) < 1.28 && !isMac) z += 0.1;
        z += (rand() - 0.5) * 0.042;
        pos.push(x, y, z);
        const tone =
          (0.26 * data[idx] + 0.6 * data[idx + 1] + 0.14 * data[idx + 2]) / 255;
        const m = Math.min(0.88, 0.068 + 0.78 * tone + (rand() - 0.51) * 0.2);
        colors.push(
          m * 0.28 + (0.72 * data[idx]) / 255,
          m * 0.31 + (0.69 * data[idx + 1]) / 255,
          m * 0.35 + (0.65 * data[idx + 2]) / 255 + 0.019,
        );
        ss.push(rand(), rand(), rand());
        ls.push(loose ? 1 : 0);
      }
    seed = old;
    attrs(cloud, 'position', pos);
    attrs(cloud, 'tint', colors);
    attrs(cloud, 'seed', ss);
    attrs(cloud, 'loose', ls, 1);
    ready = true;
    loaded();
    wake();
  };
  img.onerror = fail;
  let mx = 0,
    my = 0,
    aimX = 0,
    aimY = 0;
  on(window, 'pointermove', (ev) => {
    if (ev.pointerType === 'mouse') {
      aimX = ev.clientX / innerWidth - 0.5;
      aimY = ev.clientY / innerHeight - 0.5;
      wake();
    }
  });
  const portraitMode = matchMedia('(max-width:760px)');
  let t = startAtProfile ? 1 : 0,
    goal = t,
    playing = true,
    rewinding = false,
    sceneReady = false,
    drag = null,
    last = 0,
    raf = 0;
  cloudObj.renderOrder = 9;
  function resize() {
    innerWidth = stage.clientWidth;
    innerHeight = stage.clientHeight;
    cam.aspect = innerWidth / innerHeight;
    r.setPixelRatio(Math.min(1.85, devicePixelRatio, 1960 / innerWidth));
    r.setSize(innerWidth, innerHeight, false);
    buffer.setSize(r.domElement.width, r.domElement.height);
    U.viewport.value.set(innerWidth, innerHeight);
    U.pxRatio.value = r.getPixelRatio();
    resetField();
    pm.uniforms.dpi.value = innerHeight * r.getPixelRatio();
  }
  const ramp = (a, b, c, d) => sm(a, b, t) * (1 - sm(c, d, t));
  function draw() {
    const column = portraitMode.matches,
      w = innerWidth,
      h = innerHeight,
      short = h <= 690 && column;
    const ease = sm(0.778, 0.982, t),
      settle = sm(0.655, 0.795, t),
      show = sm(0.828, 0.97, t);
    const time = performance.now() * 0.001;
    const tall = column
      ? Math.min(h * (short ? 0.262 : 0.294), w * 0.945, 414)
      : Math.min(h * 0.476, w * 0.438, 530);
    const left = w * 0.5 - (column ? 0 : Math.min(0.19 * w, 295) * ease);
    const up = column ? h * (0.493 - (short ? 0.205 : 0.198) * ease) : h * 0.47;
    const floatY = Math.sin(time * 1.65) * settle * Math.min(4, 0.005 * h);
    const scale = ((tall / h) * 7.75) / 5.26;
    mx += ((pen ? aimX : 0) - mx) * 0.08;
    my += ((pen ? aimY : 0) - my) * 0.08;
    const open = sm(0.016, 0.255, t),
      speed = ramp(0.416, 0.57, 0.635, 0.746);
    const rush = sm(0.431, 0.748, t),
      lit = ramp(0.05, 0.2, 0.314, 0.42),
      reveal = sm(0.642, 0.772, t);
    const vis = ramp(0.073, 0.223, 0.615, 0.746),
      frost =
        0.25 * ramp(0.457, 0.51, 0.53, 0.585) +
        0.63 * ramp(0.603, 0.661, 0.669, 0.729);
    U.flowT.value = t;
    U.elapsed.value = time;
    U.openAmount.value = open;
    U.lightUp.value = lit;
    U.speed.value = speed;
    U.frost.value = frost;
    U.hallVis.value = vis;
    U.reveal.value = reveal;
    brushTick();
    const focus = sm(0.047, 0.346, t),
      turnIn = sm(0.05, 0.395, t);
    const f0 =
      (2 * Math.atan(6 / (0.742 * Math.min(1.65, w / h) * 14)) * 180) / PI;
    const small = sm(0.7, 1.9, h / w);
    const f1 = 47 + small * 20;
    const z = 14 - 4.12 * turnIn - 4.7 * sm(0.363, 0.528, t) - 35 * rush;
    const tilt = 0.221 * ramp(0.055, 0.21, 0.246, 0.39);
    const yaw = bearing * focus + mx * (0.015 + 0.057 * open) * (1 - reveal);
    const dx = (Math.sin(8 * rush) * 0.67 + 0.25 * mx) * speed;
    const dy = Math.cos(5 * rush) * 0.29 * speed;
    cam.position.set(
      z * Math.sin(yaw) + dx * Math.cos(yaw),
      z * tilt + dy,
      z * Math.cos(yaw) - dx * Math.sin(yaw),
    );
    cam.fov =
      f0 +
      (f1 - f0) * turnIn +
      speed * (22 - small * 11) +
      (54 - f1) * sm(0.617, 0.752, t);
    cam.rotation.set(
      -Math.atan(tilt) -
        my * (0.023 + 0.043 * open) * (1 - reveal) -
        0.04 * speed * Math.sin(6 * rush),
      yaw - 0.061 * speed * Math.cos(7 * rush),
      -0.093 * ramp(0.063, 0.23, 0.289, 0.46) +
        speed * (0.195 * Math.sin(rush * 5.4) - 0.13),
      'YXZ',
    );
    cam.updateProjectionMatrix();
    U.subject.value.set(left / w, 1 - up / h);
    U.endScale.value =
      (1 - reveal) * (Math.min(1, (w / h) * 1.35) + open * 0.27) +
      ((reveal * tall) / h) * 2.05;
    const cover = 12 / (2 * 14 * Math.tan((f0 * PI) / 360));
    if (pen)
      U.gaze.value.set(
        (pen[0] - w / 2) / h / cover,
        (pen[1] - h / 2) / h / cover,
      );
    U.pull.value += ((pen ? 1 : 0) - U.pull.value) * 0.22;
    tracks.visible = t > 0.235 && t < 0.72;
    paper.visible = t < 0.74;

    target.visible = t > 0.554 && ready;
    target.position.set(
      ((left - w / 2) * 7.75) / h,
      ((h / 2 - up + floatY) * 7.75) / h,
      -7.6 - Math.max(0, z + 29.82) * 0.96,
    );
    target.rotation.set(
      my * 0.1 * settle,
      -0.37 * (1 - settle) + mx * 0.23 * settle + 0.045 * ease,
      0.17 * (1 - settle),
    );
    target.scale.setScalar(scale * (1 + 0.11 * Math.sin(settle * PI)));
    pm.uniforms.ratio.value = scale;
    pm.uniforms.phase.value = 0.83 + 0.17 * sm(0.611, 0.79, t);
    pm.uniforms.clock.value = time;
    if (!finished) {
      root.style.setProperty('--wash', String(0.03 + 0.81 * vis));
      root.style.setProperty('--profile-show', String(show));
      tip.style.opacity = rewinding ? 1 - sm(0.027, 0.125, t) : 0;
      stage.dataset.progress = String(Math.round(t * 1000));
    }
    if (speed + frost > 0.001) {
      r.setRenderTarget(buffer);
      r.render(scene, cam);
      r.setRenderTarget(null);
      r.render(pass, eye);
    } else r.render(scene, cam);
    if (!stage.dataset.live && (t !== 1 || ready)) stage.dataset.live = 'true';
    if (t === 1 && ready && !finished && !rewinding) {
      finished = true;
      setOpening(false);
    }
  }

  let finished = startAtProfile,
    visible = true;
  function tick(now) {
    raf = 0;
    if (!visible || document.hidden || signal.aborted) return;
    const elapsed = last ? Math.max(0, now - last) : 0;
    last = now;
    // Move both positions so a wheel or drag can steer the camera without
    // switching playback off or snapping back to the original timeline.
    if (rewinding && playing && drag === null) {
      t = goal = clamp(t - elapsed / 2600);
      if (t === 0) playing = false;
    } else if (playing && sceneReady && !finished && drag === null) {
      const step = elapsed / 9200;
      t = clamp(t + step);
      goal = clamp(goal + step);
    }
    if (goal !== t) {
      const dt = Math.min(85, elapsed);
      t += (goal - t) * (1 - Math.exp(-dt / 118));
      if (Math.abs(t - goal) < 0.0001) t = goal;
    }
    draw();
    if (
      (playing && sceneReady && !finished) ||
      goal !== t ||
      t > 0.1 ||
      pen ||
      U.swept.value ||
      Math.abs(mx) > 0.001 ||
      Math.abs(my) > 0.001 ||
      U.pull.value > 0.001
    )
      wake();
  }
  function wake() {
    if (!raf && visible && !signal.aborted) raf = requestAnimationFrame(tick);
  }
  function togglePlayback() {
    if (t === 0) rewinding = false;
    playing = !playing;
    goal = t;
    last = 0;
    wake();
  }
  function go(n) {
    if (rewinding && n > goal) {
      rewinding = false;
      playing = true;
      last = 0;
    }
    goal = clamp(n);
    wake();
  }
  function skip() {
    if (finished) return;
    resetField();
    rewinding = false;
    go(1);
    t = goal;
    draw();
  }
  function rewind() {
    resetField();
    finished = false;
    rewinding = true;
    playing = true;
    last = 0;
    setOpening(true);
    wake();
  }

  // Do not treat the tail of a trackpad gesture that reached the top as replay.
  let lastUp = 0,
    returningToTop = false,
    upward = 0;
  on(
    window,
    'wheel',
    (e) => {
      if (
        e.defaultPrevented ||
        e.ctrlKey ||
        e.metaKey ||
        !e.deltaY ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY)
      )
        return;
      const delta =
        e.deltaY *
        (e.deltaMode === 1 ? 14 : e.deltaMode === 2 ? innerHeight : 1);
      if (finished) {
        const now = performance.now();
        if (delta > 0 || now - lastUp > 160) {
          upward = 0;
          returningToTop = false;
        }
        lastUp = now;
        if (delta > 0) return;
        if (window.scrollY > 1) {
          returningToTop = true;
          return;
        }
        if (e.cancelable) e.preventDefault();
        if (returningToTop) return;
        upward -= delta;
        if (upward >= 30) {
          upward = 0;
          rewind();
        }
        return;
      }
      if (!e.cancelable || window.scrollY > 1) return;
      e.preventDefault();
      go(goal + Math.max(-0.12, Math.min(0.12, delta / 2650)));
    },
    { passive: false },
  );
  let touchStart;
  on(
    root,
    'touchstart',
    (e) => {
      touchStart =
        finished && window.scrollY <= 1 && e.touches.length === 1
          ? e.touches[0]
          : undefined;
    },
    { passive: true },
  );
  on(
    root,
    'touchmove',
    (e) => {
      if (
        !finished ||
        !touchStart ||
        e.touches.length !== 1 ||
        window.scrollY > 1
      )
        return;
      const dy = e.touches[0].clientY - touchStart.clientY;
      const dx = e.touches[0].clientX - touchStart.clientX;
      if (dy <= Math.abs(dx)) return;
      if (e.cancelable) e.preventDefault();
      if (dy >= 44) {
        touchStart = undefined;
        rewind();
      }
    },
    { passive: false },
  );
  on(stage, 'pointerdown', (e) => {
    if (finished || !e.isPrimary || e.button !== 0) return;
    stage.setPointerCapture(e.pointerId);
    drag = e.clientY;
    go(t);
  });
  on(stage, 'pointermove', (e) => {
    if (!finished && drag !== null && e.isPrimary) {
      go(goal + (drag - e.clientY) / (innerHeight * 1.3));
      drag = e.clientY;
    }
  });
  on(stage, 'lostpointercapture', () => {
    drag = null;
    last = 0;
    wake();
  });
  on(window, 'keydown', (e) => {
    if (e.target !== document.body || e.altKey || e.ctrlKey || e.metaKey)
      return;
    if (finished) {
      if (e.key === 'ArrowUp' && window.scrollY <= 1 && !e.repeat) {
        e.preventDefault();
        rewind();
      }
      return;
    }
    if (e.key === ' ') togglePlayback();
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') skip();
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') go(goal + 0.05);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') go(goal - 0.05);
    else return;
    e.preventDefault();
  });
  on(document, 'visibilitychange', () => {
    last = 0;
    wake();
  });
  on(window, 'resize', () => {
    resize();
    wake();
  });
  on(stage, 'webglcontextlost', fail);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    if (visible) wake();
  });
  observer.observe(stage);
  signal.addEventListener(
    'abort',
    () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      for (const group of [scene, pass])
        group.traverse((obj) => {
          obj.geometry?.dispose();
          obj.material?.dispose();
        });
      for (const resource of [brush, mask, atlasMap, buffer, r])
        resource.dispose();
    },
    { once: true },
  );
  resize();
  draw();
  wake();
  return skip;
}
