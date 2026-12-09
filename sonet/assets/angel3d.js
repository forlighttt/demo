/* Лёгкий 3D-просмотр статуи: свой WebGL, без внешних библиотек */
window.Angel3D = (function () {
  const VS = `attribute vec3 p;attribute vec3 n;uniform mat4 M,V,P;varying vec3 vn,vo,vw;
void main(){vec4 w=M*vec4(p,1.);vw=w.xyz;vo=p;vn=mat3(M)*n;gl_Position=P*V*w;}`;
  const FS = `precision highp float;varying vec3 vn,vo,vw;uniform vec3 cam,lig;uniform float mat,dark;
float h1(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p*=2.07;a*=.5;}return s;}
vec3 stone(vec3 p){
  if(mat<.5){float v=fbm(p*5.);float vein=smoothstep(.03,0.,abs(sin(p.x*6.+p.y*11.+v*7.)))*.28;
    return mix(vec3(.92,.91,.88),vec3(.6,.6,.62),vein)*(.95+.08*fbm(p*40.));}
  if(mat<1.5){float g=fbm(p*90.);float sp=step(.7,n3(p*260.));return mix(vec3(.5,.5,.51),vec3(.78,.77,.75),g)*(1.-sp*.5);}
  float sp=step(.82,n3(p*300.));return vec3(.05,.05,.055)+vec3(.13)*sp+.03*fbm(p*120.);}
void main(){
  vec3 N=normalize(vn);vec3 Vd=normalize(cam-vw);if(dot(N,Vd)<0.)N=-N;
  vec3 L=normalize(lig);vec3 H=normalize(L+Vd);
  vec3 alb=stone(vo);
  float dif=max(dot(N,L),0.);
  float wrap=max(dot(N,L)*.5+.5,0.);
  float spe=pow(max(dot(N,H),0.),mat>1.5?70.:30.)*(mat>1.5?.8:.3);
  float fre=pow(1.-max(dot(N,Vd),0.),3.);
  float sky=.5+.5*N.y;
  float occ=.55+.45*smoothstep(.0,.25,vo.y);
  vec3 col=alb*(dif*vec3(1.,.96,.9)*1.15+wrap*.18+sky*vec3(.3,.32,.36)*.5*occ);
  col+=spe*vec3(1.,.97,.92)+fre*alb*.25;
  col+=alb*pow(max(dot(N,normalize(vec3(-L.x,.2,-1.))),0.),3.)*.3;
  col=pow(col,vec3(.4545));
  gl_FragColor=vec4(col,1.);}`;

  function persp(f, a, n, fa) { const t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]; }
  function look(e, c) {
    const z = norm([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
  }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const b64 = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };

  function mount(cv, opts) {
    opts = opts || {};
    const A = window.ANGEL; if (!A) return null;
    const gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!gl) return null;
    const q = new Uint16Array(b64(A.pos)), nv = A.nv;
    const pos = new Float32Array(nv * 3), mn = A.min, mx = A.max;
    const cx = (mn[0] + mx[0]) / 2, cz = (mn[2] + mx[2]) / 2;
    for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = mn[k] + q[i * 3 + k] / 65535 * (mx[k] - mn[k]) - (k === 0 ? cx : k === 2 ? cz : 0);
    const idx = A.i32 ? new Uint32Array(b64(A.idx)) : new Uint16Array(b64(A.idx));
    if (A.i32) gl.getExtension('OES_element_index_uint');
    const nrm = new Float32Array(nv * 3);
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const e1 = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]], e2 = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]];
      const f = cross(e1, e2);
      for (const v of [a, b, c]) { nrm[v] += f[0]; nrm[v + 1] += f[1]; nrm[v + 2] += f[2]; }
    }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const buf = (d, loc) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, loc); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0); };
    buf(pos, 'p'); buf(nrm, 'n');
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    const U = {}; ['M', 'V', 'P', 'cam', 'lig', 'mat', 'dark'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    gl.enable(gl.DEPTH_TEST);
    const H = mx[1] - mn[1];
    const st = { ang: opts.angle || .25, vel: 0, auto: true, drag: false, lx: .4, ly: .3, tlx: .4, tly: .3, mat: opts.mat || 0, visible: false };
    const host = opts.track || cv;
    host.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); st.tlx = (e.clientX - r.left) / r.width * 2 - 1; st.tly = 1 - (e.clientY - r.top) / r.height * 2; });
    let px = 0;
    cv.addEventListener('pointerdown', e => { st.drag = true; px = e.clientX; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!st.drag) return; const d = (e.clientX - px) / cv.clientWidth * 4; st.ang += d; st.vel = d; px = e.clientX; });
    const up = () => { st.drag = false; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    new IntersectionObserver(es => es.forEach(e => st.visible = e.isIntersecting)).observe(cv);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let last = 0;
    function draw(ts) {
      requestAnimationFrame(draw);
      const dt = Math.min(.05, (ts - last) / 1000); last = ts;
      if (!st.visible) return;
      const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      if (!st.drag) { st.vel *= .94; st.ang += st.vel + (st.auto ? dt * .22 : 0); }
      st.lx += (st.tlx - st.lx) * .06; st.ly += (st.tly - st.ly) * .06;
      const c = Math.cos(st.ang), s = Math.sin(st.ang);
      const M = [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
      const asp = w / h, fov = .55;
      const dist = H * .64 / Math.tan(fov / 2) * Math.max(1, 1.05 / asp);
      const eye = [0, H * .55, dist], tgt = [0, H * .47, 0];
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(U.M, false, M); gl.uniformMatrix4fv(U.V, false, look(eye, tgt)); gl.uniformMatrix4fv(U.P, false, persp(fov, asp, .05, 20));
      gl.uniform3fv(U.cam, eye); gl.uniform3fv(U.lig, [st.lx * 2.2, 1.4 + st.ly, 1.2]); gl.uniform1f(U.mat, st.mat);
      gl.drawElements(gl.TRIANGLES, idx.length, A.i32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
    }
    requestAnimationFrame(draw);
    return { setMat: m => st.mat = m, st };
  }
  return { mount };
})();
