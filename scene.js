// La maison bouge en profondeur avec le doigt ou la souris, et ses lumières s'allument. Sans bibliothèque.
(() => {
  const toile = document.querySelector('canvas'), debout = matchMedia('(max-aspect-ratio: 9/10)'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, fige = new URLSearchParams(location.search).get('t');
  if (calme && fige === null) return;
  const gl = toile.getContext('webgl', { antialias: false, powerPreference: 'low-power' }); if (!gl) return; const page = document.documentElement; page.classList.add('en-3d');
  const nuancer = (type, texte) => { const s = gl.createShader(type); gl.shaderSource(s, texte); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, nuancer(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(prog, nuancer(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D jour,soir,fond;uniform vec2 cadre,place,oeil;uniform float feu;
    void main(){vec2 u=(v-.5)*cadre+place;u.y=1.-u.y;vec2 p=u;for(int i=0;i<7;i++){p=u+oeil*(texture2D(fond,p).r-.27);}
    float k=smoothstep(0.,1.,feu*1.9-abs(p.x-.66)*1.5);vec3 c=mix(texture2D(jour,p).rgb,texture2D(soir,p).rgb,k);gl_FragColor=vec4(c,1.);}`));
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  const ou = (n) => gl.getUniformLocation(prog, n), image = (src) => new Promise((oui, non) => { const i = new Image(); i.onload = () => oui(i); i.onerror = non; i.src = src; });
  const vise = { x: 0, y: 0 }, oeil = { x: 0, y: 0 }; let ratio = 16 / 9, debut = 0, dernier = 0, format = null;
  addEventListener('pointermove', (e) => { vise.x = (e.clientX / innerWidth) * 2 - 1; vise.y = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  async function charger() {
    const f = debout.matches ? 'debout' : 'large'; format = f;
    const trois = await Promise.all(['jour', 'soir', 'fond'].map((n) => image(`${f}-${n}.webp`))); if (format !== f) return;
    trois.forEach((i, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.uniform1i(ou(['jour', 'soir', 'fond'][k]), k); });
    ratio = trois[0].naturalWidth / trois[0].naturalHeight; tailler();
  }
  function tailler() {
    const d = Math.min(devicePixelRatio, 1.75), l = (toile.width = Math.round(toile.clientWidth * d)), h = (toile.height = Math.round(toile.clientHeight * d)), r = l / h / ratio; gl.viewport(0, 0, l, h);
    const z = 0.955, cx = Math.min(1, r) * z, cy = Math.min(1, 1 / r) * z, px = debout.matches ? 0.5 : 0.62, marge = (1 - z) / 2, entre = (x, c) => Math.min(1 - c / 2 - marge, Math.max(c / 2 + marge, x));
    gl.uniform2f(ou('cadre'), cx, cy); gl.uniform2f(ou('place'), entre(px, cx), entre(0.5, cy));
  }
  function dessiner(t) {
    const a = debout.matches ? 0.02 : 0.017; gl.uniform2f(ou('oeil'), (oeil.x + Math.sin(t * 0.32) * 0.42) * a, (oeil.y * 0.5 + Math.cos(t * 0.27) * 0.18) * a); gl.uniform1f(ou('feu'), Math.min(1, Math.max(0, (t - 0.9) / 2.6))); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  charger().then(() => {
    if (fige !== null) { dessiner(+fige); toile.classList.add('la'); window.aLInstant = (t, x = 0, y = 0) => { oeil.x = x; oeil.y = y; dessiner(t); }; return; }
    addEventListener('resize', tailler); debout.addEventListener('change', charger);
    const tour = (ms) => { debut ||= ms; const k = 1 - Math.exp(-(ms - dernier) / 320); dernier = ms; oeil.x += (vise.x - oeil.x) * k; oeil.y += (vise.y - oeil.y) * k; dessiner((ms - debut) / 1000); toile.classList.add('la'); requestAnimationFrame(tour); };
    requestAnimationFrame(tour);
  }).catch(() => page.classList.remove('en-3d'));
})();
