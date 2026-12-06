var e=matchMedia(`(prefers-reduced-motion: reduce)`).matches,t=navigator.connection?.saveData===!0,n=matchMedia(`(pointer: coarse)`).matches,r=e=>{let t=()=>`requestIdleCallback`in window?window.requestIdleCallback(e,{timeout:2500}):setTimeout(e,600);document.readyState===`complete`?t():window.addEventListener(`load`,t,{once:!0})},i=e=>{let t=e.querySelector(`canvas`),r=t.getContext(`webgl`,{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:`low-power`,failIfMajorPerformanceCaveat:!0});if(!r)return;let i=r.getExtension(`WEBGL_debug_renderer_info`),a=i?String(r.getParameter(i.UNMASKED_RENDERER_WEBGL)):``;if(/swiftshader|llvmpipe|software|basic render/i.test(a)){r.getExtension(`WEBGL_lose_context`)?.loseContext();return}let o=(e,t)=>{let n=r.createShader(e);return r.shaderSource(n,t),r.compileShader(n),n},s=r.createProgram();if(r.attachShader(s,o(r.VERTEX_SHADER,`attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`)),r.attachShader(s,o(r.FRAGMENT_SHADER,`
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uInt;
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float v=0., a=.5; mat2 r=mat2(.8,.6,-.6,.8); for(int i=0;i<4;i++){ v+=a*noise(p); p=r*p*2.02; a*=.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes.xy;
  vec2 p = (gl_FragCoord.xy - .5*uRes.xy) / uRes.y;
  float t = uTime * .06;
  vec2 m = (uMouse - .5) * vec2(uRes.x/uRes.y, 1.);
  // Domain-Warping -> fließendes Lichtfeld
  vec2 q = vec2(fbm(p*1.4 + t), fbm(p*1.4 - t + 3.1));
  vec2 r = vec2(fbm(p*1.8 + 2.*q + vec2(1.7,9.2) + t*1.3), fbm(p*1.8 + 2.*q + vec2(8.3,2.8) - t));
  float f = fbm(p*1.2 + 2.5*r);
  // Energiebänder
  float bands = pow(sin(f*9. + p.y*2.2 - uTime*.22)*.5+.5, 6.);
  float glow = smoothstep(.35, 1.05, f);
  float md = length(p - m);
  float mouseLight = exp(-md*md*6.) * .5;
  vec3 ink = vec3(.024,.043,.086);
  vec3 electric = vec3(.31,.553,1.);
  vec3 deep = vec3(.13,.37,.9);
  vec3 soft = vec3(.545,.722,1.);
  vec3 gold = vec3(.85,.72,.47);
  vec3 col = ink;
  col += deep * glow * .75;
  col += electric * bands * glow * 1.5;
  col += soft * pow(clamp(r.x*r.y*1.7,0.,1.), 5.) * .55;
  col += electric * mouseLight * (.35 + glow);
  col += gold * pow(clamp(q.y,0.,1.), 10.) * .3;
  // Feine Rasterlinien, vom Feld verzerrt
  vec2 g = abs(fract((p + r*.04) * 9.) - .5);
  float grid = smoothstep(.49, .5, max(g.x, g.y));
  col += electric * grid * .05 * (glow + .2);
  // Vignette + Fade nach unten
  float vig = smoothstep(1.35, .15, length((p - vec2(.35,.05))*vec2(.75,1.05)));
  col = mix(ink, col, vig * uInt);
  col = mix(col, ink, smoothstep(.35, .0, uv.y));
  gl_FragColor = vec4(col, 1.);
}`)),r.linkProgram(s),!r.getProgramParameter(s,r.LINK_STATUS))return;r.useProgram(s);let c=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,c),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),r.STATIC_DRAW);let l=r.getAttribLocation(s,`a`);r.enableVertexAttribArray(l),r.vertexAttribPointer(l,2,r.FLOAT,!1,0,0);let u=r.getUniformLocation(s,`uRes`),d=r.getUniformLocation(s,`uTime`),f=r.getUniformLocation(s,`uMouse`),p=r.getUniformLocation(s,`uInt`);r.uniform1f(p,parseFloat(e.dataset.intensity||`1`));let m=Math.min(window.devicePixelRatio,1.5)*(window.innerWidth<768?.4:.55),h=()=>{let n=Math.max(1,Math.floor(e.clientWidth*m)),i=Math.max(1,Math.floor(e.clientHeight*m));(t.width!==n||t.height!==i)&&(t.width=n,t.height=i,r.viewport(0,0,n,i),r.uniform2f(u,n,i))};new ResizeObserver(h).observe(e),h();let g={x:.7,y:.6,tx:.7,ty:.6};n||window.addEventListener(`pointermove`,t=>{let n=e.getBoundingClientRect();g.tx=(t.clientX-n.left)/n.width,g.ty=1-(t.clientY-n.top)/n.height},{passive:!0});let _=n?1e3/31:1e3/61,v=!0,y=0,b=performance.now(),x=0,S=!1,C=0,w=e=>{y=v&&!document.hidden?requestAnimationFrame(w):0;let n=e-x;n<_||(x&&n>70&&++C>20&&m>.25&&(m*=.75,C=0,h()),x=e,g.x+=(g.tx-g.x)*.06,g.y+=(g.ty-g.y)*.06,r.uniform1f(d,(e-b)/1e3+20),r.uniform2f(f,g.x,g.y),r.drawArrays(r.TRIANGLES,0,3),S||(S=!0,t.style.opacity=`1`))},T=()=>{!y&&v&&!document.hidden&&(x=0,y=requestAnimationFrame(w))};new IntersectionObserver(([e])=>{v=e.isIntersecting,T()}).observe(e),document.addEventListener(`visibilitychange`,T),T()};!e&&!t&&r(()=>document.querySelectorAll(`.shader-wrap`).forEach(i));