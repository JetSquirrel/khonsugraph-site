// The homepage flight: the hero illustration is unprojected into real 3D space, and
// scrolling flies through it along the gold route, node by node, to a moon made of graph.
//
// Every painted pixel sits somewhere along its own ray from the resting camera, so from
// that one viewpoint the scene is exactly the painting, whatever depths are chosen.
// Move the camera and the depths show. No libraries; plain WebGL2.
//
// The page works without this file: html.fly is set in <head> only when WebGL2 is there
// and reduced motion is not requested, and removed again here if anything fails.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('fly')) return;
  const flight = document.querySelector('.flight'), canvas = flight.querySelector('canvas');
  const art = flight.querySelector('.hero-art'), img = flight.querySelector('.hero-illustration');
  const beats = [...flight.querySelectorAll('.beat')], skip = flight.querySelector('.flight-skip');
  const nodeLabels = [...flight.querySelectorAll('.fl-node')], relLabels = [...flight.querySelectorAll('.fl-rel')];
  const giveUp = () => root.still(); // defined in <head>

  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) return giveUp();

  // ---------------------------------------------------------------- small maths
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
  const sub = (a, b) => add(a, b, -1);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = a => Math.hypot(a[0], a[1], a[2]);
  const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const seeded = seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  // Long work gives the page a turn whenever it has held it for some milliseconds.
  const breathe = () => new Promise(done => setTimeout(done));
  let held = 0;
  const pause = async () => { if (performance.now() - held > 6) { await breathe(); held = performance.now(); } };
  // A growing list of floats, ready to hand to the graphics card.
  const floats = (room = 4096) => {
    let data = new Float32Array(room), used = 0;
    return {
      push(...values) {
        if (used + values.length > data.length) { const bigger = new Float32Array(data.length * 2); bigger.set(data); data = bigger; }
        for (let i = 0; i < values.length; i++) data[used++] = values[i];
      },
      get length() { return used; },
      get data() { return data.subarray(0, used); }
    };
  };

  // Indices of the n points of list[from..to) nearest to list[i], nearest first.
  const nearest = (list, i, n, from = 0, to = list.length) => {
    const p = list[i], best = [];
    for (let j = Math.max(0, from); j < Math.min(list.length, to); j++) {
      if (j === i) continue;
      const q = list[j], d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
      if (best.length === n && d >= best[n - 1][0]) continue;
      let at = best.length; while (at && best[at - 1][0] > d) at--;
      best.splice(at, 0, [d, j]); if (best.length > n) best.pop();
    }
    return best.map(b => b[1]);
  };
  const spline = (p, t) => {
    const i = clamp(Math.floor(t), 0, p.length - 2), f = t - i;
    const a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], d = p[Math.min(i + 2, p.length - 1)];
    return b.map((_, n) => .5 * (2 * b[n] + (c[n] - a[n]) * f + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * f * f + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * f * f * f));
  };

  // ---------------------------------------------------------------- the painting, in depth
  const IW = 1536, IH = 1024;
  // The gold route in image pixels, with the depth given to each point. Same points as scripts/art.mjs.
  const route = [[372, 674, 9], [402, 659, 9.6], [470, 634, 11], [527, 620, 12.4], [565, 607, 13.6], [587, 590, 14.6], [577, 568, 15.4], [603, 549, 16.2], [649, 527, 17.5], [708, 526, 18.6], [760, 505, 20], [801, 466, 21.4], [862, 475, 23.7], [927, 481, 26.9], [1020, 440, 31.1], [1094, 358, 35.2], [1160, 364, 39.4], [1222, 360, 43.5], [1282, 320, 48.1], [1343, 239, 53.1]];
  const stopIndex = [8, 13, 15, 19];
  const painted = [[504, 137], [569, 273], [587, 376], [613, 314], [716, 323], [710, 347], [765, 217], [815, 256], [889, 314], [708, 452], [881, 583], [1006, 387], [1051, 537], [1111, 575], [1105, 262], [1246, 163], [1187, 450], [1255, 299], [1325, 463], [1381, 122], [1463, 228], [1469, 307], [1345, 400], [1398, 556]];
  const routeDepth = x => { for (let i = 1; i < route.length; i++) if (x < route[i][0]) return mix(route[i - 1][2], route[i][2], clamp((x - route[i - 1][0]) / (route[i][0] - route[i - 1][0] || 1))); return route.at(-1)[2]; };
  const depthRandom = seeded(9);
  const anchors = [...route, ...painted.map(([x, y]) => [x, y, routeDepth(x) * (.7 + depthRandom() * .85)])];
  const MOON = [1018, 138], MOON_R = 57, MOON_DEPTH = 170;

  // The sky takes its depth from the nodes around each pixel, so painted lines stay unbroken.
  const GX = 96, GY = 64, sky = new Float32Array((GX + 1) * (GY + 1));
  for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++) {
    const x = i / GX * IW, y = j / GY * IH;
    let sum = 0, weight = 0;
    for (const [ax, ay, d] of anchors) { const w = 1 / (((x - ax) ** 2 + (y - ay) ** 2) ** 1.6 + 1); sum += w * Math.log(d); weight += w; }
    sky[j * (GX + 1) + i] = Math.exp(sum / weight);
  }
  const skyDepth = (x, y) => {
    const u = clamp(x / IW) * GX, v = clamp(y / IH) * GY, i = Math.min(u | 0, GX - 1), j = Math.min(v | 0, GY - 1), r = GX + 1;
    return mix(mix(sky[j * r + i], sky[j * r + i + 1], u - i), mix(sky[(j + 1) * r + i], sky[(j + 1) * r + i + 1], u - i), v - j);
  };
  const edgeLine = [[0, 588], [130, 592], [195, 640], [214, 600], [222, 548], [344, 548], [350, 684], [465, 698], [522, 850], [640, 880], [720, 930], [780, 975], [850, 1024], [1536, 1100]];
  const cliffTop = x => { for (let i = 1; i < edgeLine.length; i++) if (x <= edgeLine[i][0]) return mix(edgeLine[i - 1][1], edgeLine[i][1], (x - edgeLine[i - 1][0]) / (edgeLine[i][0] - edgeLine[i - 1][0])); return 1100; };
  const depthAt = (x, y) => {
    if (y > cliffTop(x)) return y < 690 ? 9.4 : 9.4 / (1 + (y - 690) / 190);
    const land = y > 768 ? Math.min(130, 14 * 276 / (y - 748)) : 130;
    return Math.exp(mix(Math.log(skyDepth(x, y)), Math.log(land), step(610, 690, y) * step(480, 640, x)));
  };

  // ---------------------------------------------------------------- shaders
  const common = `#version 300 es
precision highp float;
uniform mat4 uView, uProj; uniform vec3 uCam, uMoon; uniform vec2 uRes, uMouse; uniform float uTime, uSpin;
`;
  const spin = `
vec3 spin(vec3 p){ float c=cos(uSpin), s=sin(uSpin); p-=uMoon; return uMoon+vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z); }
float lantern(vec4 clip){ vec2 d=(clip.xy/clip.w-uMouse)*vec2(uRes.x/uRes.y,1.); return exp(-dot(d,d)*14.); }`;
  const unproject = `
uniform vec4 uRect; uniform vec2 uTan; uniform vec4 uMask;
vec3 ray(vec2 uv){ vec2 s=uRect.xy+uv*uRect.zw; return vec3((s.x*2.-1.)*uTan.x,(1.-s.y*2.)*uTan.y,-1.); }
float edgeMask(vec2 uv){ float h=uMask.x>0.?clamp(uv.x/uMask.x,0.,1.):1.; return h*clamp(uv.y/uMask.y,0.,1.)*pow(clamp((1.-uv.y)/uMask.z,0.,1.),1.6)*(uMask.w>0.?clamp((1.-uv.x)/uMask.w,0.,1.):1.); }`;

  const shaders = {
    // The illustration itself, on a grid bent to its depths. Crisp, for when the camera is at rest.
    mesh: [common + unproject + `
in vec3 aUv; out vec2 vUv; out vec4 vClip;
void main(){ vUv=aUv.xy; gl_Position=uProj*uView*vec4(ray(aUv.xy)*aUv.z,1.); vClip=gl_Position; }`, common + spin + unproject + `
uniform sampler2D uTex; uniform float uAlpha; in vec2 vUv; in vec4 vClip; out vec4 o;
void main(){ vec3 c=texture(uTex,vUv).rgb; c*=1.+lantern(vClip)*.55; c*=1.+1.1*smoothstep(.2,.42,c.r-c.b)*smoothstep(.69,.64,vUv.y);  o=vec4(c,uAlpha*edgeMask(vUv)); }`],
    // The same picture as a few hundred thousand grains, which is what the camera flies through.
    grain: [common + spin + unproject + `
in vec4 aUv; in vec3 aCol; uniform float uAlpha, uScatter, uCell; uniform vec2 uFade; out vec3 vCol;
void main(){
  vec3 p=ray(aUv.xy)*aUv.z*exp((aUv.w-.5)*uScatter*2.6);
  vec4 v=uView*vec4(p,1.); gl_Position=uProj*v; float d=-v.z;
  float s=uCell*aUv.z/max(d,.01);
  gl_PointSize=clamp(s*1.3,1.,9.);
  float near=smoothstep(.7,2.8,d);
  vCol=aCol*uAlpha*edgeMask(aUv.xy)*near*min(1.,s*1.3)*mix(1.,.5,smoothstep(2.5,8.,s))*(aUv.z>10.?(aUv.y<.665?uFade.x:uFade.y):1.)*(1.+lantern(gl_Position)*.6);
}`, `#version 300 es
precision highp float; in vec3 vCol; out vec4 o;
void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; o=vec4(vCol*(1.-r*r*.6),0.); }`],
    // Graph nodes: aPos.w is the radius; aCol.a the strength; aKind 0 graph, 1 moon surface, 2 star, 3 crescent.
    node: [common + spin + `
in vec4 aPos, aCol; in vec2 aKind; uniform float uGraph, uMoonOn, uRest; out vec4 vCol; out float vSoft;
void main(){
  vec3 p=aPos.xyz; float k=aKind.x, a=aCol.a;
  bool moon=k==1.; if(moon) p=spin(p);
  vec4 v=uView*vec4(p,1.); gl_Position=uProj*v; float d=-v.z;
  float s=aPos.w*uRes.y*uProj[1][1]/max(d,.01);
  if(k==0.) a*=uGraph*exp(-d/70.)*smoothstep(1.6,4.6,d);
  else if(moon) a*=uMoonOn*smoothstep(-.02,.3,dot(normalize(p-uMoon),normalize(uCam-p)));
  else if(k==3.) a*=uMoonOn;
  else a*=(.65+.35*sin(uTime*(.6+aKind.y*2.)+aKind.y*60.))*mix(1.,smoothstep(-.3,.05,gl_Position.y/gl_Position.w),uRest);
  if(k!=2.) a*=1.+lantern(gl_Position)*1.6;
  float m=k==2.||k==1.?1.5:2.; a*=min(1.,s/m); float big=uRes.y*(aCol.a>1.2?.15:.075); if(s>big) a*=pow(big/s,1.5); s=clamp(s,m,big);
  gl_PointSize=s; vSoft=k==0.?1.:0.; vCol=vec4(aCol.rgb,a);
}`, `#version 300 es
precision highp float; in vec4 vCol; in float vSoft; out vec4 o;
void main(){ float r=length(gl_PointCoord*2.-1.); if(r>1.) discard;
  float core=smoothstep(.42,.3,r), halo=pow(1.-r,2.4)*.5, ring=smoothstep(.05,.0,abs(r-.72))*.22;
  float flat_=smoothstep(1.,.55,r); o=vec4(vCol.rgb*vCol.a*mix(flat_,core+halo+ring,vSoft),0.); }`],
    // Relationships and the route: camera-facing ribbons, one instance per segment.
    edge: [common + spin + `
in vec2 aCorner; in vec3 aA, aB; in vec4 aCol; in vec4 aInfo; // t0, t1, kind, phase
uniform float uGraph, uMoonOn, uHead, uRoute, uWidth, uRest; out vec4 vCol; out float vSide; out float vT; out float vPhase; out float vKind;
void main(){
  vec3 a=aA,b=aB; if(aInfo.z==1.){a=spin(a);b=spin(b);}
  vec4 va=uView*vec4(a,1.), vb=uView*vec4(b,1.); float n=-.12; float ta=aInfo.x,tb=aInfo.y;
  if(va.z>n&&vb.z>n){ gl_Position=vec4(2.,2.,2.,1.); return; }
  if(va.z>n){ float f=(n-va.z)/(vb.z-va.z); va=mix(va,vb,f); ta=mix(ta,tb,f); }
  else if(vb.z>n){ float f=(n-vb.z)/(va.z-vb.z); vb=mix(vb,va,f); tb=mix(tb,ta,f); }
  vec4 ca=uProj*va, cb=uProj*vb; vec2 sa=ca.xy/ca.w*uRes*.5, sb=cb.xy/cb.w*uRes*.5;
  vec2 dir=sb-sa; float l=length(dir); dir=l>.001?dir/l:vec2(1.,0.); vec2 nrm=vec2(-dir.y,dir.x);
  vec4 c=mix(ca,cb,aCorner.x); float d=-mix(va.z,vb.z,aCorner.x);
  float w=uWidth*(uRoute>.5?clamp(9./d,.6,1.7):1.);
  c.xy+=(nrm*aCorner.y*(w+1.)+dir*(aCorner.x*2.-1.)*.12)/(uRes*.5)*c.w; gl_Position=c;
  float al=aCol.a;
  if(uRoute<.5){
    if(aInfo.z==0.) al*=uGraph*exp(-d/50.)*smoothstep(1.4,4.4,d);
    else { al*=uMoonOn; if(aInfo.z==1.){ vec3 p=mix(a,b,aCorner.x); al*=smoothstep(.0,.5,dot(normalize(p-uMoon),normalize(uCam-p))); } }
    al*=1.+lantern(c)*2.4;
  }
  vCol=vec4(aCol.rgb,al); vSide=aCorner.y*(w+1.)/max(w,.01); vT=mix(ta,tb,aCorner.x); vPhase=aInfo.w; vKind=aInfo.z;
}`, common + `
uniform float uRoute, uHead, uRest, uWidth; in vec4 vCol; in float vSide, vT, vPhase, vKind; out vec4 o;
void main(){
  float body=smoothstep(1.+1./max(uWidth,.5),.35,abs(vSide)); vec3 c=vCol.rgb; float a=vCol.a;
  if(uRoute>.5){
    float lit=smoothstep(uHead+.0015,uHead-.0015,vT), comet=exp(-pow((vT-uHead)*150.,2.))+.8*lit*exp((vT-uHead)*38.);
    float dash=step(.5,fract(vT*260.))*.2;
    float run=exp(-pow((fract(uTime*.12)*.62-.03-vT)*60.,2.));
    a*=mix(max(lit,dash)+comet*1.8+run*lit*1.4, run*.85, uRest);
  } else {
    float go=step(.8,vPhase); a*=1.+go*8.*exp(-pow((fract(uTime*(.16+vPhase*.12)+vPhase*37.)-vT)*9.,2.));
  }
  o=vec4(c*a*body,0.);
}`],
    down: [`#version 300 es
in vec2 aQ; out vec2 vUv; void main(){ vUv=aQ*.5+.5; gl_Position=vec4(aQ,0.,1.); }`, `#version 300 es
precision highp float; uniform sampler2D uTex; uniform vec2 uStep; uniform float uCut; in vec2 vUv; out vec4 o;
void main(){ vec3 c=vec3(0.); float w=0.;
  for(int i=-4;i<=4;i++){ float g=exp(-float(i*i)/7.); c+=texture(uTex,vUv+uStep*float(i)).rgb*g; w+=g; }
  c/=w; float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uCut,uCut+.45,l+step(uCut,0.)); o=vec4(min(c,vec3(6.)),1.); }`],
    post: [`#version 300 es
in vec2 aQ; out vec2 vUv; void main(){ vUv=aQ*.5+.5; gl_Position=vec4(aQ,0.,1.); }`, `#version 300 es
precision highp float; uniform sampler2D uTex, uB1, uB2; uniform vec2 uCentre, uRes, uScrim; uniform float uTravel, uVeil, uPaper, uTime, uGlow; in vec2 vUv; out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec3 c; vec2 away=vUv-uCentre;
  c=texture(uTex,vUv).rgb;
  c+=(texture(uB1,vUv).rgb*.55+texture(uB2,vUv).rgb*.75)*uGlow;
  float l=max(c.r,max(c.g,c.b));
  if(l>.7){ float t=.7+.3*(1.-exp((.7-l)*2.2)); c*=t/l; c=mix(c,vec3(1.,.97,.9)*t,smoothstep(1.,3.2,l)*.75); }
  c*=1.-uScrim.x*smoothstep(.56,.12,vUv.x)*smoothstep(.0,.3,vUv.y)*smoothstep(1.,.7,vUv.y); c*=1.-uScrim.y*smoothstep(.5,.3,vUv.y);
  float asp=uRes.x/uRes.y; vec2 q=(vUv-.5)*vec2(min(asp,1.6),1.); c*=1.-dot(q,q)*.28; c*=1.-uTravel*smoothstep(.16,.62,length(away*vec2(min(asp,1.6),1.))); c*=1.-uVeil;
  c+=(hash(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.022;
  float d=length(away*vec2(asp,1.))/length(vec2(asp,1.)); float r=uPaper*1.75;
  c=mix(c,vec3(1.,.9,.66),smoothstep(r,r-.5,d)*step(.0001,uPaper)*.9);
  c=mix(c,vec3(.9647,.9529,.9137),smoothstep(r-.32,r-.75,d));
  o=vec4(c,1.); }`]
  };
  // All programs are handed to the driver first and only then asked for, so it can compile them side by side.
  const compile = ([vs, fs]) => {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, 'aQ'); // full-screen passes share one quad
    gl.linkProgram(program);
    return program;
  };
  const finish = program => {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error([gl.getProgramInfoLog(program), ...gl.getAttachedShaders(program).map(s => gl.getShaderInfoLog(s))].join('\n'));
    const uniforms = {}, count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) { const { name } = gl.getActiveUniform(program, i); uniforms[name] = gl.getUniformLocation(program, name); }
    return { program, uniforms };
  };
  const set = (p, values) => {
    gl.useProgram(p.program);
    for (const name in values) {
      const at = p.uniforms[name], v = values[name];
      if (!at) continue;
      if (v.length === 16) gl.uniformMatrix4fv(at, false, v);
      else if (v.length) gl[`uniform${v.length}fv`](at, v);
      else gl.uniform1f(at, v);
    }
  };
  // layout: [attribute, size, type, normalised], tightly packed in one buffer.
  const vao = (p, data, layout, instanced, index) => {
    const array = gl.createVertexArray(), buffer = gl.createBuffer();
    gl.bindVertexArray(array);
    if (instanced) {
      gl.bindBuffer(gl.ARRAY_BUFFER, corners);
      const at = gl.getAttribLocation(p.program, 'aCorner');
      gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const stride = layout.reduce((n, l) => n + l[1], 0) * 4;
    let offset = 0;
    for (const [name, size] of layout) {
      const at = gl.getAttribLocation(p.program, name);
      if (at >= 0) { gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset); if (instanced) gl.vertexAttribDivisor(at, 1); }
      offset += size * 4;
    }
    if (index) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); }
    gl.bindVertexArray(null);
    return { array, buffer, count: index ? index.length : data.length / (stride / 4) };
  };
  let corners, quad, P;

  // ---------------------------------------------------------------- geometry that depends only on the image
  const small = matchMedia('(max-width: 1000px), (pointer: coarse)').matches;
  let mesh, grain, cells = small ? 560 : 860;
  const loadPainting = async () => {
    const w = cells, h = Math.round(cells * IH / IW), c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    const px = ctx.getImageData(0, 0, w, h).data, next = seeded(3), rows = new Float32Array(w * h * 7);
    let n = 0;
    for (let j = 0; j < h; j++, await pause()) for (let i = 0; i < w; i++) {
      const o = (j * w + i) * 4, r = px[o] / 255, g = px[o + 1] / 255, b = px[o + 2] / 255, l = r * .3 + g * .59 + b * .11;
      if (l < .085 && next() > l * 3) continue;
      const x = (i + next()) / w * IW, y = (j + next()) / h * IH;
      if (l < .2 && y < 690 && y > cliffTop(x)) continue; // sky caught in the outline around the traveler
      if (Math.hypot(x - 1017, y - 150) < 92) continue; // the moon is geometry of its own
      rows[n++] = x / IW; rows[n++] = y / IH; rows[n++] = depthAt(x, y); rows[n++] = next();
      rows[n++] = Math.max(0, r - .05); rows[n++] = Math.max(0, g - .055); rows[n++] = Math.max(0, b - .05);
    }
    // Shuffled, so that drawing only the first part thins the picture evenly.
    const order = Uint32Array.from({ length: n / 7 }, (_, i) => i), grains = new Float32Array(n);
    for (let i = order.length - 1; i > 0; i--) { const j = next() * (i + 1) | 0, o = order[i]; order[i] = order[j]; order[j] = o; }
    await pause();
    for (let i = 0; i < order.length; i++) for (let j = 0, from = order[i] * 7; j < 7; j++) grains[i * 7 + j] = rows[from + j];
    await pause();
    grain = vao(P.grain, grains, [['aUv', 4], ['aCol', 3]]);
    await pause();
    const nx = 240, ny = 160, verts = [], index = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) verts.push(i / nx, j / ny, Math.hypot(i / nx * IW - 1017, j / ny * IH - 150) < 100 ? 95 : depthAt(i / nx * IW, j / ny * IH));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
    mesh = vao(P.mesh, new Float32Array(verts), [['aUv', 3]], false, new Uint32Array(index));
    await pause();
    painting = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, painting);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
  };
  let painting;

  // ---------------------------------------------------------------- geometry that depends on the layout
  const GOLD = [.945, .773, .42], BRIGHT = [1, .88, .62], IVORY = [.937, .89, .77];
  let view = {}, world = null, nodes, edges, line, layouts = 0;
  const setView = v => { view = v; };
  const layout = async () => {
    const run = ++layouts; // a newer layout replaces one still being worked out
    const vw = canvas.clientWidth, vh = canvas.clientHeight, box = art.getBoundingClientRect(), top = flight.getBoundingClientRect().top;
    const portrait = vw / vh < .9, tanY = Math.tan((portrait ? 60 : 50) * Math.PI / 360), stacked = vw <= 1000;
    const y = box.top - top;
    const view = {
      vw, vh, portrait, stacked, tan: [tanY * vw / vh, tanY], rect: [box.left / vw, y / vh, box.width / vw, box.height / vh],
      mask: stacked ? [0, .12] : [vw > 1240 ? .16 : .24, .06],
      hold: Math.max(0, y + box.height - vh * .94) // on short or stacked screens the art first scrolls into view
    };
    const unproject = (x, py, d) => [((view.rect[0] + x / IW * view.rect[2]) * 2 - 1) * view.tan[0] * d, (1 - (view.rect[1] + py / IH * view.rect[3]) * 2) * view.tan[1] * d, -d];
    const next = seeded(21), gauss = () => (next() + next() + next() - 1.5) * 1.6;
    const path = route.map(p => unproject(...p)), stops = stopIndex.map(i => path[i]);
    const moon = unproject(MOON[0], MOON[1], MOON_DEPTH), R = len(sub(unproject(MOON[0] + MOON_R, MOON[1], MOON_DEPTH), moon));

    // The gold line: the painted route, then on to the moon.
    const last = path.at(-1), before = path.at(-2), out = norm(sub(last, before)), reach = len(sub(moon, last));
    const facing = norm(sub(moon, add(last, [0, 1, 0], 6))), side0 = norm(cross(facing, [0, 1, 0])), landing = add(moon, norm(add(add([0, -.62, 0], facing, -1), side0, .42)), R * 1.01);
    const curve = [];
    for (let i = 0; i < (path.length - 1) * 16; i++) curve.push(spline(path, i / 16));
    for (let i = 0; i <= 90; i++) {
      const t = i / 90, a = add(last, out, reach * .3), b = add(landing, [0, -.3 * reach, .3 * reach]);
      curve.push(lerp3(lerp3(lerp3(last, a, t), lerp3(a, b, t), t), lerp3(lerp3(a, b, t), lerp3(b, landing, t), t), t));
    }
    const along = [0];
    for (let i = 1; i < curve.length; i++) along.push(along[i - 1] + len(sub(curve[i], curve[i - 1])));
    const total = along.at(-1), lineData = [];
    for (let i = 1; i < curve.length; i++) lineData.push(...curve[i - 1], ...curve[i], ...GOLD, .95, along[i - 1] / total, along[i] / total, 0, 0);
    const heads = stopIndex.map(i => along[i * 16] / total);

    // Camera keys: rest, over the cliff edge, the four stops, the moon, inside the moon.
    const up = [0, 1, 0], eye = [[0, 0, 0]], aim = [[0, 0, -30]];
    const edge = unproject(470, 560, 7.2);
    // For comfort the camera turns once, on the way up, and then only travels: every stop is seen
    // from the same side, so the moon hangs still in the sky as a fixed point to look at.
    const heading = norm(sub(moon, add(stops[1], up, 1))), turn = norm(lerp3([0, 0, -1], heading, .55)), side = norm(cross(heading, up));
    eye.push(edge); aim.push(add(edge, turn, 30));
    stops.forEach(stop => { const e = add(add(add(stop, heading, -5.4), side, -.5), up, .75); eye.push(e); aim.push(add(e, heading, 30)); });
    eye.push(add(moon, facing, -R * (portrait ? 5.4 : 4.6)), add(moon, facing, -R * (portrait ? 4.2 : 3.4)));
    aim.push(moon, moon);

    // The surrounding graph, shaped the way real ones are: hubs with their neighbours
    // around them, a few neighbours with neighbours of their own, and links between hubs.
    const nodeData = floats(1 << 17), edgeData = floats(1 << 16), hubs = [];
    const node = (p, size, colour, a, kind = 0) => nodeData.push(...p, size, ...colour, a, kind, next());
    const link = (a, b, colour, alpha, kind) => edgeData.push(...a, ...b, ...colour, alpha, 0, 1, kind, next());
    const clear = (p, d) => eye.slice(1, -1).every((e, i) => len(sub(p, e)) > d && len(sub(p, lerp3(e, eye[i + 2], .5))) > d);
    const burst = (centre, radius, count, tint, alpha, depth = 0) => {
      const turn = next() * 6.28;
      for (let n = 0; n < count; n++) {
        const h = 1 - 2 * (n + .5) / count, w = Math.sqrt(1 - h * h), a = n * 2.399963 + turn;
        const p = add(centre, [Math.cos(a) * w, h, Math.sin(a) * w], radius * (.55 + next() * .5));
        if (!clear(p, 2.4)) continue;
        const twig = !depth && next() > .9;
        node(p, (twig ? .16 : .05 + next() ** 3 * .09) * (.7 + radius * .12), next() > .55 ? tint : IVORY, .5 + next() * .4);
        link(centre, p, tint, alpha * (twig ? 1.5 : 1), 0);
        if (twig) burst(p, radius * .42, 9, tint, alpha * .8, 1);
      }
    };
    stops.forEach((stop, i) => { node(stop, .5 + i * .07, BRIGHT, 1.25); burst(stop, 2.5 + i * .2, 54, GOLD, .3); hubs.push(stop); });
    for (let n = 0, tries = 0; n < (small ? 90 : 230) && tries < 3000; tries++, await pause()) {
      const t = .75 + next() ** .85 * (eye.length - 3.1), c = spline(eye, t), spread = 9 + t * 8;
      const p = add(c, [gauss() * spread, gauss() * spread * .8, gauss() * spread]), radius = 1.3 + next() ** 2 * 5.5;
      if (p[2] > -6 || !clear(p, radius * .8 + 4.5) || hubs.some(h => len(sub(h, p)) < radius + 3)) continue;
      const tint = next() > .62 ? GOLD : lerp3(IVORY, [.62, .7, .66], next());
      node(p, .16 + radius * .07, tint, .9); burst(p, radius, 10 + radius * 9 | 0, tint, .16); hubs.push(p); n++;
    }
    hubs.forEach((p, i) => nearest(hubs, i, 3).forEach(j => { if (len(sub(p, hubs[j])) < 34) link(p, hubs[j], GOLD, .3, 0); }));
    // The constellation in the painting, as nodes in the same places.
    const drawn = anchors.map(([x, y, d]) => ({ x, y, p: unproject(x, y, d), d })), find = (x, y) => drawn.reduce((a, b) => Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) ? b : a);
    drawn.slice(route.length).forEach(({ p, d }) => node(p, d * .011, IVORY, .9));
    for (const [a, b, c, d] of [[889, 314, 801, 466], [889, 314, 815, 256], [815, 256, 765, 217], [765, 217, 716, 323], [815, 256, 716, 323], [710, 347, 801, 466], [710, 347, 708, 452], [708, 452, 801, 466], [587, 376, 708, 452], [889, 314, 1006, 387], [801, 466, 881, 583], [881, 583, 927, 481], [927, 481, 1051, 537], [1051, 537, 1111, 575], [1111, 575, 1187, 450], [1187, 450, 1222, 360], [1094, 358, 1105, 262], [1105, 262, 1246, 163], [1105, 262, 1222, 360], [1246, 163, 1381, 122], [1381, 122, 1343, 239], [1343, 239, 1469, 307], [1222, 360, 1325, 463], [1325, 463, 1398, 556], [1343, 239, 1345, 400], [1345, 400, 1469, 307]]) link(find(a, b).p, find(c, d).p, IVORY, .4, 0);

    const graphNodes = nodeData.length / 10, graphEdges = edgeData.length / 14; // what follows is the moon
    // Khonsu's moon: a sphere of nodes joined to their neighbours, held in a crescent.
    const noise = p => Math.sin(p[0] * 3.1 + 1) * Math.sin(p[1] * 2.7 + 2) * Math.sin(p[2] * 3.3 + .5) + .5 * Math.sin(p[0] * 7 + p[1] * 5) * Math.sin(p[2] * 6 - p[1] * 4);
    const N = small ? 2200 : 4200, ball = [];
    for (let i = 0; i < N; i++) {
      const h = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - h * h), a = i * 2.399963 + next() * .05, p = [Math.cos(a) * r, h + (next() - .5) * .02, Math.sin(a) * r];
      const v = clamp(.62 + noise(p) * .6, .16, 1.1); ball.push(p);
      nodeData.push(...add(moon, p, R), R * (.006 + next() ** 6 * .022), ...lerp3([.86, .56, .2], [1, .85, .52], v), .5 + v * .6, 1, next());
    }
    for (let i = 0; i < ball.length; i++) {
      const p = ball[i];
      nearest(ball, i, 3, i - 150, i + 150).forEach(j => { if (j > i) link(add(moon, p, R), add(moon, ball[j], R), GOLD, .2 + .3 * clamp(.5 + noise(p)), 1); });
      if (i % 64 === 0) await pause();
    }
    for (let i = 0, count = small ? 30000 : 90000; i < count; i++) { // gold leaf between the nodes
      const h = next() * 2 - 1, a = next() * 6.2832, r = Math.sqrt(1 - h * h), p = [Math.cos(a) * r, h, Math.sin(a) * r], v = clamp(.55 + noise(p) * .75, .1, 1);
      nodeData.push(...add(moon, p, R * .995), R * .0046, ...lerp3([.66, .4, .13], [1, .78, .4], v), .3 + v * .6, 1, next());
      if (i % 1024 === 0) await pause();
    }
    const face = norm(lerp3(facing, norm(moon), .4)), sideM = norm(cross(face, up)), upM = cross(sideM, face), horn = [];
    for (let i = 0; horn.length < (small ? 5200 : 11000) && i < 9e4; i++) {
      const a = next() * 6.2832, r = Math.sqrt(next()) * 1.36, x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i % 1024 === 0) await pause();
      if (Math.hypot(x, y - .24) < 1.27 || y > .32) continue;
      const p = add(add(add(moon, sideM, x * R), upM, (y - .16) * R), face, (next() - .5) * R * .1), big = next() > .93;
      horn.push([p, big]);
      nodeData.push(...p, R * (big ? .011 : .0048), ...[.96, .88, .7], big ? .8 : .34, 3, next());
    }
    const joints = horn.filter(h => h[1]).map(h => h[0]);
    await pause();
    joints.forEach((p, i) => nearest(joints, i, 3).forEach(j => { if (j > i) link(p, joints[j], IVORY, .34, 2); }));

    const moonNodes = nodeData.length / 10;
    for (let i = 0; i < (small ? 1500 : 3600); i++) { // plain stars, far out on every side
      const q = norm([gauss(), gauss(), gauss() - .5]), d = 150 + next() * 420;
      nodeData.push(...add([20, 20, -100], q, d), .1 + next() ** 5 * .55, ...(next() > .8 ? GOLD : IVORY), .25 + next() * .6, 2, next());
    }

    await pause();
    if (run !== layouts) return;
    for (const old of [nodes, edges, line]) if (old) { gl.deleteBuffer(old.buffer); gl.deleteVertexArray(old.array); }
    const ribbon = [['aA', 3], ['aB', 3], ['aCol', 4], ['aInfo', 4]];
    nodes = vao(P.node, nodeData.data, [['aPos', 4], ['aCol', 4], ['aKind', 2]]);
    edges = vao(P.edge, edgeData.data, ribbon, true);
    line = vao(P.edge, new Float32Array(lineData), ribbon, true);
    const middles = heads.slice(1).map((h, i) => curve[along.findIndex(a => a / total > mix(heads[i], h, .7))]);
    setView(view);
    world = { eye, aim, moon, stops, heads, middles, graphNodes, moonNodes, graphEdges };
    measure();
  };

  // Scroll positions at which the camera reaches each key.
  let marks = [];
  const measure = () => {
    const top = flight.getBoundingClientRect().top, vh = innerHeight;
    marks = [view.hold, ...beats.map(b => { const r = b.firstElementChild.getBoundingClientRect(); return r.top - top + r.height / 2 - vh * (view.stacked ? .74 : .5); }), flight.offsetHeight - vh];
  };
  // Scroll to journey: 0 is rest, 1–4 the stops, 5 the moon, 6 the page beyond. It lingers at each stop.
  const journey = y => {
    if (y <= marks[0]) return 0;
    for (let i = 1; i < marks.length; i++) if (y < marks[i]) {
      const t = (y - marks[i - 1]) / (marks[i] - marks[i - 1]), s = t * t * (3 - 2 * t);
      return i - 1 + (i === marks.length - 1 ? t : mix(t, s, .85));
    }
    return marks.length - 1;
  };
  const keyed = (list, k) => spline(list, k < 1 ? k * 2 : k + 1);

  // ---------------------------------------------------------------- render targets
  let targets = null, scale = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75), float = false;
  const target = (w, h) => {
    const texture = gl.createTexture(), frame = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, float ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, float ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return { texture, frame, w, h };
  };
  const size = () => {
    const w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale);
    if (targets && canvas.width === w && canvas.height === h) return;
    canvas.width = w; canvas.height = h;
    if (targets) targets.forEach(t => { gl.deleteTexture(t.texture); gl.deleteFramebuffer(t.frame); });
    const q = n => [Math.max(2, w / n | 0), Math.max(2, h / n | 0)];
    targets = [target(w, h), target(...q(4)), target(...q(4)), target(...q(12)), target(...q(12))];
  };
  const blit = (from, to, stepX, stepY, cut) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.frame); gl.viewport(0, 0, to.w, to.h);
    set(P.down, { uStep: [stepX, stepY], uCut: cut });
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from.texture);
    gl.bindVertexArray(quad.array); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  // ---------------------------------------------------------------- frame
  let running = false, k = 0, speed = 0, veil = 0, jump = false, paper = 0, last = 0, born = 0, thin = 1, slow = 0, seen = 0, touched = 0, rested = false;
  const mouse = [9, 9], sway = [0, 0], aimAt = [0, 0];
  const project = (p, m) => {
    const v = [0, 1, 2, 3].map(i => m.view[i] * p[0] + m.view[i + 4] * p[1] + m.view[i + 8] * p[2] + m.view[i + 12]);
    return { x: (m.proj[0] * v[0] + m.proj[8] * v[2]) / -v[2], y: (m.proj[5] * v[1] + m.proj[9] * v[2]) / -v[2], d: -v[2] };
  };
  const put = (el, p, m, alpha) => {
    const s = alpha > .01 ? project(p, m) : null, show = s && s.d > .3 ? alpha : 0;
    el.style.opacity = show.toFixed(3);
    if (show) el.style.transform = `translate3d(${((s.x * .5 + .5) * view.vw).toFixed(1)}px,${((.5 - s.y * .5) * view.vh).toFixed(1)}px,0)`;
  };

  const frame = now => {
    if (!running) return;
    requestAnimationFrame(frame);
    if (!born) born = now;
    const scroll = -flight.getBoundingClientRect().top, goal = journey(scroll), was = k, time = (now - born) / 1000;
    // With nobody scrolling or pointing, all that moves is slow enough for half the frames.
    const idle = time > 4 && k === goal && speed < .001 && !veil && now - touched > 1500;
    if (idle && now - last < 30) return;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (!idle && !rested) adapt(dt, time);
    rested = idle;
    size();

    // Follow the scroll closely, but never faster than is comfortable. A long jump is not flown
    // at all: the picture dims, the camera is moved, and the picture comes back.
    const gap = goal - k;
    if (Math.abs(gap) > 1.5) jump = true;
    if (jump) { veil = Math.min(1, veil + dt * 5); if (veil === 1) { k = goal; jump = false; } }
    else {
      veil = Math.max(0, veil - dt * 2.5);
      k += clamp(gap * (1 - Math.exp(-dt * 10)), -dt * 1.1, dt * 1.1);
      if (Math.abs(gap) < .0002) k = goal;
    }
    paper += (step(5.12, 5.62, k) - paper) * (1 - Math.exp(-dt * 12));
    if (k === marks.length - 1 && paper > .995) paper = 1;
    speed = mix(speed, jump || veil ? 0 : Math.abs(k - was) / dt, 1 - Math.exp(-dt * 4));
    sway[0] += (aimAt[0] - sway[0]) * (1 - Math.exp(-dt * 3)); sway[1] += (aimAt[1] - sway[1]) * (1 - Math.exp(-dt * 3));

    // Arrival: grains hang at the wrong depths, seen from the side. Then the one viewpoint lines them up.
    const intro = clamp((time - .15) / 2.7), settle = 1 - (1 - intro) ** 4, scatter = (1 - settle) * (1 - step(0, .3, k));
    const rest = 1 - step(.015, .15, k), sharp = rest * step(.8, 1, intro);
    let eye = keyed(world.eye, k), aim = keyed(world.aim, k);
    const ahead = norm(sub(aim, eye)), right = norm(cross(ahead, [0, 1, 0])), over = cross(right, ahead);
    const drift = .1 * (1 - step(0, .35, k)); // the pointer moves the still picture a little, never the flight
    eye = add(add(eye, right, sway[0] * drift + Math.sin(time * .31) * drift * .22), over, sway[1] * drift * .6 + Math.sin(time * .23) * drift * .16);
    if (scatter > .0005) { // swing in around the middle of the scene
      const a = scatter * .3, c = [0, 0, -15], r = sub(eye, c);
      eye = add(c, [r[0] * Math.cos(a) + r[2] * Math.sin(a), r[1], -r[0] * Math.sin(a) + r[2] * Math.cos(a)]);
      aim = lerp3(aim, c, clamp(scatter * 3));
    }
    const f = norm(sub(aim, eye)), s = norm(cross(f, [0, 1, 0])), u = cross(s, f), far = 900, near = .1;
    const m = { view: [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1] };
    // Captions sit left, or below on narrow screens; the picture makes room for them.
    const room = step(.35, 1, k), ox = view.stacked ? 0 : .3 * room;
    const oy = view.stacked ? .3 * room + (1 - step(0, .5, k)) * 2 * Math.min(Math.max(scroll, 0), view.hold) / view.vh : 0;
    m.proj = [1 / view.tan[0], 0, 0, 0, 0, 1 / view.tan[1], 0, 0, -ox, -oy, -(far + near) / (far - near), -1, 0, 0, -2 * far * near / (far - near), 0];

    const i = Math.floor(k), t = k - i, h = world.heads, headAt = [0, ...h, 1, 1];
    const head = k < 1 ? mix(0, h[0], step(.25, .95, k)) : mix(headAt[i], headAt[Math.min(i + 1, 6)], 1 - (1 - step(.02, .8, t)) ** 1.6);
    const shared = { uView: m.view, uProj: m.proj, uCam: eye, uMoon: world.moon, uRes: [targets[0].w, targets[0].h], uMouse: mouse, uTime: time, uSpin: time * .02, uRect: view.rect, uTan: view.tan, uMask: [...view.mask, mix(view.stacked ? .2 : .34, .14, step(0, .22, k)), .16 * step(0, .2, k)], uGraph: step(.12, .8, k) * (1 - step(4.75, 5, k) * .55), uMoonOn: 1 - sharp, uHead: head, uRest: rest };

    gl.bindFramebuffer(gl.FRAMEBUFFER, targets[0].frame); gl.viewport(0, 0, targets[0].w, targets[0].h);
    gl.clearColor(17 / 255, 20 / 255, 17 / 255, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND);
    if (sharp > 0) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      set(P.mesh, { ...shared, uAlpha: sharp });
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, painting);
      gl.bindVertexArray(mesh.array); gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_INT, 0);
    }
    gl.blendFunc(gl.ONE, gl.ONE);
    if (sharp < 1 && k < 2) {
      set(P.grain, { ...shared, uAlpha: (1 - sharp) * step(0, .25, intro) / Math.sqrt(thin), uScatter: scatter, uFade: [1 - step(.4, .9, k), 1 - step(1.1, 2, k)], uCell: view.rect[2] * targets[0].w / cells });
      gl.bindVertexArray(grain.array); gl.drawArrays(gl.POINTS, 0, grain.count * thin | 0);
    }
    // The graph comes first in both buffers and the moon after it; whichever is dark is not drawn.
    const graphOn = shared.uGraph > 0, moonOn = shared.uMoonOn > 0;
    gl.bindVertexArray(edges.array);
    if (graphOn || moonOn) { set(P.edge, { ...shared, uRoute: 0, uWidth: .55 * scale }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, moonOn ? edges.count : world.graphEdges); }
    if (intro > .9) {
      set(P.edge, { ...shared, uRoute: 1, uWidth: 1.25 * scale });
      gl.bindVertexArray(line.array); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, line.count);
    }
    set(P.node, shared); gl.bindVertexArray(nodes.array);
    const from = graphOn ? 0 : world.graphNodes, stars = world.moonNodes;
    if (moonOn) gl.drawArrays(gl.POINTS, from, nodes.count - from);
    else { if (graphOn) gl.drawArrays(gl.POINTS, 0, world.graphNodes); gl.drawArrays(gl.POINTS, stars, nodes.count - stars); }

    gl.disable(gl.BLEND);
    const [scene, a, b, c, d] = targets;
    blit(scene, b, 1 / b.w / 2, 0, .42); blit(b, a, 0, 1 / a.h, 0); blit(a, b, 1.5 / b.w, 0, 0); blit(b, a, 0, 1.5 / a.h, 0);
    blit(a, d, 1 / d.w, 0, 0); blit(d, c, 0, 1 / c.h, 0); blit(c, d, 2 / d.w, 0, 0); blit(d, c, 0, 2 / c.h, 0);
    const goalPoint = project(k > 4.4 ? world.moon : aim, m), centre = [goalPoint.x * .5 + .5, goalPoint.y * .5 + .5];
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
    set(P.post, { uCentre: centre, uRes: [canvas.width, canvas.height], uTravel: clamp((speed - .08) * 1.3, 0, .78), uVeil: veil, uPaper: paper, uScrim: view.stacked ? [0, .75 * room] : [.72 * room, 0], uTime: time, uGlow: mix(.55, .8, step(0, 1, k)) });
    [scene, a, c].forEach((t2, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t2.texture); });
    gl.uniform1i(P.post.uniforms.uTex, 0); gl.uniform1i(P.post.uniforms.uB1, 1); gl.uniform1i(P.post.uniforms.uB2, 2);
    gl.bindVertexArray(quad.array); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    nodeLabels.forEach((el, n) => put(el, world.stops[n], m, 1 - step(.2, .4, Math.abs(k - n - 1))));
    relLabels.forEach((el, n) => put(el, world.middles[n], m, 1 - step(.14, .32, Math.abs(k - n - 1.5))));
    beats.at(-1).style.opacity = 1 - step(5.03, 5.22, k); // gone before the moon grows behind it
    skip.classList.toggle('on', k > .25 && goal < 5.2);
    if (!seen) { seen = 1; root.classList.add('fly-ready'); }
  };
  // Lower the resolution, then the grain count, on machines that cannot keep up.
  const adapt = (dt, time) => {
    if (time < 1.2) return;
    slow = mix(slow, dt, .03);
    if (slow > .027) { slow = .016; if (scale > .8) scale *= .8; else if (thin > .3) thin *= .6; }
  };
  const settle = () => { k = journey(-flight.getBoundingClientRect().top); paper = step(5.12, 5.62, k); veil = 0; jump = false; };
  const play = on => { if (on === running) return; running = on; if (on) { settle(); last = performance.now(); requestAnimationFrame(frame); } };

  // ---------------------------------------------------------------- start
  const start = async () => {
    float = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    const programs = Object.entries(shaders).map(([name, source]) => [name, compile(source)]);
    await img.decode();
    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    while (parallel && !gl.isContextLost() && !programs.every(([, p]) => gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR))) await breathe();
    P = Object.fromEntries(programs.map(([name, program]) => [name, finish(program)]));
    corners = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, corners); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 0, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    quad = vao(P.post, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [['aQ', 2]]);
    await pause(); await loadPainting(); await layout(); await breathe();

    let visible = false;
    const update = () => play(visible && !document.hidden);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(flight);
    document.addEventListener('visibilitychange', update);
    let w = innerWidth, h = innerHeight, wait;
    addEventListener('resize', () => {
      clearTimeout(wait);
      wait = setTimeout(() => { // a phone's address bar changes only the height, and only a little
        if (innerWidth === w && Math.abs(innerHeight - h) < 130) return measure();
        w = innerWidth; h = innerHeight; layout();
      }, 120);
    });
    if (matchMedia('(hover: hover)').matches) {
      addEventListener('pointermove', e => { touched = performance.now(); mouse[0] = aimAt[0] = e.clientX / innerWidth * 2 - 1; mouse[1] = aimAt[1] = 1 - e.clientY / innerHeight * 2; }, { passive: true });
      root.addEventListener('pointerleave', () => { touched = performance.now(); mouse[0] = mouse[1] = 9; aimAt[0] = aimAt[1] = 0; });
    }
    canvas.addEventListener('webglcontextlost', () => { play(false); giveUp(); });
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => { if (e.matches) { play(false); giveUp(); } });
    // Links that lead past the flight should not play it at full speed on the way.
    document.addEventListener('click', e => {
      const link = e.target.closest('a[href^="#"]'), to = link && link.hash.length > 1 && document.getElementById(link.hash.slice(1));
      if (!to || flight.contains(to)) return;
      e.preventDefault(); history.pushState(null, '', link.hash);
      to.scrollIntoView({ behavior: 'instant' });
      to.setAttribute('tabindex', '-1'); to.focus({ preventScroll: true });
    });
  };
  start().catch(error => { console.warn('KhonsuGraph flight disabled:', error); giveUp(); });
})();
