/* Живой полированный гранит на WebGL */
window.Granite = (function () {
  const FS = `precision highp float;
uniform vec2 R;uniform float T;uniform vec2 M;uniform vec3 B,C1,C2,C3;uniform float S,L,G,D;
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+1.7;a*=.5;}return s;}
void vor(vec2 p,out vec2 id,out vec2 id2,out float e){vec2 i=floor(p),f=fract(p);float d=8.,d2=8.;id=i;id2=i;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=h2(i+g);vec2 r=g+o-f;float dd=dot(r,r);
if(dd<d){d2=d;id2=id;d=dd;id=i+g;}else if(dd<d2){d2=dd;id2=i+g;}}e=sqrt(d2)-sqrt(d);}
vec3 mn(vec2 id){float r=h1(id),v=h1(id+1.3),q=h1(id+7.7);
vec3 c=B*(.92+.16*v);
c=mix(c,C1*(.88+.24*v),step(1.-.34*D,r));
c=mix(c,C2*(.9+.2*v),step(1.-.07*D,r));
c=mix(c,C3,step(1.-.012*D,q));return c;}
void main(){vec2 uv=gl_FragCoord.xy;vec2 p=uv/S;
float cl=fbm(uv/(S*36.));
p+=(vec2(fbm(p*.08),fbm(p*.08+7.3))-.5)*1.8;
vec2 a,b;float e;vor(p,a,b,e);
vec3 col=mix(mn(b),mn(a),.5+.5*smoothstep(0.,.18,e));
vec2 a2,b2;float e2;vor(p*2.6+3.1,a2,b2,e2);
vec3 f=mix(mn(b2+40.),mn(a2+40.),.5+.5*smoothstep(0.,.2,e2));
col=mix(col,f,.32);
col*=.9+.2*cl;
col*=.965+.07*n(uv*.8);
vec2 d=(uv-M)/R.y;float q=dot(d,d);
float spot=exp(-q*2.2);float hot=exp(-q*26.);
float tw=fract(h1(a2*1.7)*13.+(M.x+M.y)/R.y*1.1+T*.03);
float sp=smoothstep(.993,1.,tw)*step(.6,h1(a2+11.))*(.25+.75*spot);
float band=smoothstep(.3,0.,abs(uv.x/R.x*.8+uv.y/R.y*.55-.98+.05*sin(T*.08)));
col+=G*vec3(1.,.985,.96)*(L*(spot*.045+hot*.05+band*.025)+sp*.35);
col+=G*L*.012*(uv.y/R.y);
gl_FragColor=vec4(col,1.);}`;
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const hx = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
  const PAL = {
    dark: ['#0b0b0c', '#18181a', '#252528', '#5e5d59', .9, 6, 1, 1],
    light: ['#c0bdb8', '#d2cfc9', '#3c3b3a', '#8f8c87', .75, 6, .6, .5],
    india: ['#070708', '#111113', '#1b1b1e', '#3c3c3f', .8, 5, 1, 1],
    ukraine: ['#262627', '#58575a', '#0e0e0f', '#b9b6b0', 1.9, 5, 1, 1],
    russia: ['#6e3a2c', '#9a5f47', '#1d1412', '#d1ab92', 1.9, 5, 1, 1]
  };
  const list = [];
  const coarse = window.matchMedia && matchMedia('(pointer:coarse)').matches;
  const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1 : 1.5);
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mount(cv, pal, opts) {
    opts = opts || {};
    let gl;
    try { gl = cv.getContext('webgl', { antialias: false }); } catch (e) {}
    if (!gl) { cv.classList.add('nogl'); return null; }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.classList.add('nogl'); return null; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['R', 'T', 'M', 'B', 'C1', 'C2', 'C3', 'S', 'L', 'G', 'D'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    const o = {
      cv, pal, visible: false, auto: !!opts.auto, idle: 0,
      mx: cv.clientWidth * .8, my: -100, tx: cv.clientWidth * .65, ty: cv.clientHeight * .32,
      last: -1, setPal(p) { this.pal = p; this.last = -1; },
      draw(t) {
        const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
        if (!w || !h) return;
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
        if (this.auto && performance.now() - this.idle > 4000) {
          this.tx = cv.clientWidth * (.55 + .25 * Math.sin(t * .25));
          this.ty = cv.clientHeight * (.33 + .12 * Math.sin(t * .37));
        }
        this.mx += (this.tx - this.mx) * .07; this.my += (this.ty - this.my) * .07;
        const P = PAL[this.pal], c = P.slice(0, 4).map(hx);
        gl.uniform2f(U.R, w, h); gl.uniform1f(U.T, t);
        gl.uniform2f(U.M, this.mx * dpr, (cv.clientHeight - this.my) * dpr);
        gl.uniform3fv(U.B, c[0]); gl.uniform3fv(U.C1, c[1]); gl.uniform3fv(U.C2, c[2]); gl.uniform3fv(U.C3, c[3]);
        gl.uniform1f(U.D, P[4]); gl.uniform1f(U.S, P[5] * dpr); gl.uniform1f(U.L, P[6]); gl.uniform1f(U.G, P[7]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };
    const target = opts.track || cv;
    const move = (x, y) => { const r = cv.getBoundingClientRect(); o.tx = x - r.left; o.ty = y - r.top; o.idle = performance.now(); };
    target.addEventListener('mousemove', e => move(e.clientX, e.clientY));
    target.addEventListener('touchmove', e => { const t = e.touches[0]; move(t.clientX, t.clientY); }, { passive: true });
    if (opts.tilt && window.DeviceOrientationEvent) {
      let b0 = null;
      const onTilt = e => {
        if (e.gamma == null) return;
        if (b0 === null) b0 = e.beta;
        const gx = Math.max(-1, Math.min(1, e.gamma / 30)), gy = Math.max(-1, Math.min(1, (e.beta - b0) / 30));
        o.tx = cv.clientWidth * (.5 + gx * .45); o.ty = cv.clientHeight * (.35 + gy * .35); o.idle = performance.now();
      };
      const ask = () => {
        if (typeof DeviceOrientationEvent.requestPermission === 'function')
          DeviceOrientationEvent.requestPermission().then(s => { if (s === 'granted') addEventListener('deviceorientation', onTilt); }).catch(() => {});
        window.removeEventListener('touchend', ask);
      };
      if (typeof DeviceOrientationEvent.requestPermission === 'function') window.addEventListener('touchend', ask);
      else addEventListener('deviceorientation', onTilt);
    }
    new IntersectionObserver(es => es.forEach(e => o.visible = e.isIntersecting)).observe(cv);
    list.push(o);
    return o;
  }

  let started = false, fr = 0;
  function start() {
    if (started) return; started = true;
    (function loop(ts) {
      const t = ts / 1000;
      fr++;
      list.forEach(o => {
        if (!o.visible) return;
        /* камень без движения перерисовываем редко: экономим батарею и GPU */
        const moving = Math.abs(o.tx - o.mx) + Math.abs(o.ty - o.my) > .5 || (o.auto && performance.now() - o.idle > 4000);
        if (o.last >= 0 && !moving && t - o.last < .3) return;
        if (coarse && o.last >= 0 && fr % 2) return; /* на телефонах 30 кадров в секунду */
        o.last = t; o.draw(reduce ? 0 : t);
      });
      requestAnimationFrame(loop);
    })(0);
  }
  /* статичная текстура камня (для плиток каталога) */
  function bake(pal, w, h) {
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:fixed;left:-9999px;top:0;width:' + w + 'px;height:' + h + 'px';
    document.body.appendChild(cv);
    const o = mount(cv, pal, {});
    let url = null;
    if (o) {
      o.mx = o.tx = -5000; o.my = o.ty = -5000;
      o.draw(7.3);
      try { url = cv.toDataURL('image/jpeg', .86); } catch (e) {}
      const gl = cv.getContext('webgl'); gl && gl.getExtension('WEBGL_lose_context') && gl.getExtension('WEBGL_lose_context').loseContext();
      const i = list.indexOf(o); if (i >= 0) list.splice(i, 1);
    }
    cv.remove();
    return url;
  }
  return { mount, start, bake, PAL };
})();
