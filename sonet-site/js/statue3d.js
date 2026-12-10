/* 3D-просмотр статуи «Ангел памяти»: свой WebGL, без внешних библиотек */
window.Statue3D = (function () {
  const VS = `attribute vec3 p;attribute vec3 n;attribute float ao;uniform mat4 M,V,P;varying vec3 vn,vo,vw;varying float va;
void main(){vec4 w=M*vec4(p,1.);vw=w.xyz;vo=p;vn=mat3(M)*n;va=ao;gl_Position=P*V*w;}`;
  const FS = `precision highp float;varying vec3 vn,vo,vw;varying float va;uniform vec3 cam,lig;uniform float base,mat,lt;
float h1(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p*=2.07;a*=.5;}return s;}
void main(){
  vec3 N=normalize(vn);vec3 Vd=normalize(cam-vw);if(dot(N,Vd)<0.)N=-N;
  vec3 L=normalize(lig);vec3 H=normalize(L+Vd);
  vec3 alb;float spP,spK;
  if(base>.5){float sp=step(.8,n3(vo*260.));alb=vec3(.05,.05,.055)+vec3(.13)*sp+.03*fbm(vo*90.);spP=80.;spK=.9;}
  else{float v=fbm(vo*4.);float vein=smoothstep(.03,0.,abs(sin(vo.x*6.+vo.y*10.+v*7.)))*.2;
    alb=mix(vec3(.93,.915,.885),vec3(.64,.64,.66),vein)*(.96+.06*fbm(vo*45.));spP=28.;spK=.22;}
  if(lt>.5&&base<.5)alb*=vec3(.74,.73,.72);
  float occ=mix(lt>.5?.2:.35,1.,smoothstep(.5,1.,va));
  float dif=max(dot(N,L),0.),wrap=max(dot(N,L)*.5+.5,0.);
  float spe=pow(max(dot(N,H),0.),spP)*spK;
  float fre=pow(1.-max(dot(N,Vd),0.),3.);
  vec3 col=alb*(dif*vec3(1.,.96,.9)*.95*mix(.6,1.,occ)+wrap*.2*occ+(.5+.5*N.y)*vec3(.3,.32,.36)*.5*occ+fre*.12*occ);
  col+=spe*vec3(1.,.97,.92)*occ;
  col+=alb*pow(max(dot(N,normalize(vec3(-L.x,.25,-1.))),0.),3.)*.25*occ;
  col=pow(col,vec3(.4545));if(lt>.5)col=(col-.5)*1.12+.47;gl_FragColor=vec4(col,1.);}`;

  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  function persp(f, a, n, fa) { const t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]; }
  function look(e, c) { const z = norm([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; }

  async function decode(S) {
    const bin = atob(S.gz), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const ds = new DecompressionStream('gzip');
    const buf = await new Response(new Blob([u]).stream().pipeThrough(ds)).arrayBuffer();
    const nv = S.nv, ni = S.ni;
    return { q: new Uint16Array(buf, 0, nv * 3), ao: new Uint8Array(buf, nv * 6, nv), idx: new Uint16Array(buf.slice(nv * 7, nv * 7 + ni * 2)) };
  }

  async function mount(cv, opts) {
    opts = opts || {};
    const S = window.STATUE; if (!S || !window.DecompressionStream) return null;
    const gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!gl) return null;
    const D = await decode(S);
    const nv = S.nv, mn = S.min, mx = S.max;
    const cx = (mn[0] + mx[0]) / 2, cz = (mn[2] + mx[2]) / 2;
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), ao = new Float32Array(nv);
    for (let i = 0; i < nv; i++) {
      for (let k = 0; k < 3; k++) pos[i * 3 + k] = mn[k] + D.q[i * 3 + k] / 65535 * (mx[k] - mn[k]) - (k === 0 ? cx : k === 2 ? cz : 0);
      ao[i] = D.ao[i] / 255;
    }
    for (const [vs, , is, ic] of S.parts) {
      for (let t = is; t < is + ic; t += 3) {
        const a = (vs + D.idx[t]) * 3, b = (vs + D.idx[t + 1]) * 3, c = (vs + D.idx[t + 2]) * 3;
        const f = cross([pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]], [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]]);
        for (const v of [a, b, c]) { nrm[v] += f[0]; nrm[v + 1] += f[1]; nrm[v + 2] += f[2]; }
      }
    }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    const L = { p: gl.getAttribLocation(pr, 'p'), n: gl.getAttribLocation(pr, 'n'), ao: gl.getAttribLocation(pr, 'ao') };
    const mk = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
    const bp = mk(pos), bn = mk(nrm), ba = mk(ao);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, D.idx, gl.STATIC_DRAW);
    const U = {}; ['M', 'V', 'P', 'cam', 'lig', 'base', 'mat', 'lt'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    gl.enable(gl.DEPTH_TEST);
    const H = mx[1] - mn[1], W = mx[0] - mn[0];
    const st = { lt: opts.theme === 'light' ? 1 : 0, setTheme(t) { st.lt = t === 'light' ? 1 : 0; }, off: 0, vel: 0, lx: .4, ly: .3, tlx: .4, tly: .3, visible: false };
    const host = opts.track || cv;
    host.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); st.tlx = (e.clientX - r.left) / r.width * 2 - 1; st.tly = 1 - (e.clientY - r.top) / r.height * 2; });
    let px = 0, down = false;
    cv.addEventListener('pointerdown', e => { down = true; px = e.clientX; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!down) return; const d = (e.clientX - px) / cv.clientWidth * 4; st.off += d; st.vel = d; px = e.clientX; });
    const up = () => { down = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    new IntersectionObserver(es => es.forEach(e => st.visible = e.isIntersecting)).observe(cv);
    const dpr = Math.min(devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1.5 : 2);
    function draw(ts) {
      requestAnimationFrame(draw);
      if (!st.visible && !opts.still) return;
      const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
      if (!w || !h) return;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      if (!down) { st.vel *= .93; st.off += st.vel; }
      st.lx += (st.tlx - st.lx) * .06; st.ly += (st.tly - st.ly) * .06;
      const ang = (opts.angle != null ? opts.angle : .5 * Math.sin(ts / 1000 * .16)) + st.off + st.lx * .1;
      const c = Math.cos(ang), s = Math.sin(ang);
      const M = [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
      const asp = w / h, fov = .5;
      const fitH = H * .62 / Math.tan(fov / 2), fitW = W * .62 / Math.tan(fov / 2) / asp;
      const dist = Math.max(fitH, fitW);
      const eye = [0, H * .55, dist], tgt = [0, H * .48, 0];
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(U.M, false, M); gl.uniformMatrix4fv(U.V, false, look(eye, tgt)); gl.uniformMatrix4fv(U.P, false, persp(fov, asp, .05, 30));
      gl.uniform3fv(U.cam, eye); gl.uniform3fv(U.lig, [st.lx * 2, 1.5 + st.ly * .6, 1.3]);
      for (const [vs, , is, ic, plinth] of S.parts) {
        gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.enableVertexAttribArray(L.p); gl.vertexAttribPointer(L.p, 3, gl.FLOAT, false, 0, vs * 12);
        gl.bindBuffer(gl.ARRAY_BUFFER, bn); gl.enableVertexAttribArray(L.n); gl.vertexAttribPointer(L.n, 3, gl.FLOAT, false, 0, vs * 12);
        gl.bindBuffer(gl.ARRAY_BUFFER, ba); gl.enableVertexAttribArray(L.ao); gl.vertexAttribPointer(L.ao, 1, gl.FLOAT, false, 0, vs * 4);
        gl.uniform1f(U.base, plinth); gl.uniform1f(U.lt, st.lt);
        gl.drawElements(gl.TRIANGLES, ic, gl.UNSIGNED_SHORT, is * 2);
      }
    }
    requestAnimationFrame(draw);
    return st;
  }
  return { mount };
})();
