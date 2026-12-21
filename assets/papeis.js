/* Cena da abertura: folhas soltas que entram em ordem e viram os elos de uma corrente.
   WebGL2 puro, sem biblioteca. Sem WebGL2 a abertura fica só com o fundo.
   Uso: var cena = LSPapeis(canvas); cena.estado(0..2); cena.desenhar(segundos). */
(function () {
  'use strict';

  var VERT = [
    '#version 300 es',
    'precision highp float;',
    'layout(location=0) in vec2 canto;',
    'layout(location=1) in vec4 sorte;',
    'layout(location=2) in vec4 sorte2;',
    'layout(location=3) in vec4 lugar;',   // coluna, linha, elo, posição no elo
    'uniform float tempo, estado, aspecto, foco;',
    'uniform vec2 ponteiro, desvio;',
    'out vec2 uv; out float luz, longe, cor;',
    'const float TAU = 6.2831853;',
    'mat3 giro(vec3 a){vec3 s=sin(a),c=cos(a);',
    ' return mat3(c.y*c.z,c.y*s.z,-s.y, s.x*s.y*c.z-c.x*s.z,s.x*s.y*s.z+c.x*c.z,s.x*c.y, c.x*s.y*c.z+s.x*s.z,c.x*s.y*s.z-s.x*c.z,c.x*c.y);}',
    'void main(){',
    ' float ordem=smoothstep(0.,1.,clamp((estado*1.55-sorte.w*.55),0.,1.));',
    ' float elo=smoothstep(0.,1.,clamp(((estado-1.)*1.55-lugar.w*.35-lugar.z*.02),0.,1.));',
    // solto
    ' vec3 p0=vec3((sorte.x-.5)*24.,(sorte.y-.5)*14.,-5.-sorte.z*17.);',
    ' p0+=vec3(sin(tempo*.21+sorte.w*40.),cos(tempo*.17+sorte.x*40.),sin(tempo*.13+sorte.y*40.))*.75;',
    ' p0.y=mod(p0.y-tempo*(.1+.16*sorte.w)+7.5,15.)-7.5;',
    ' mat3 g0=giro(sorte2.xyz*TAU+tempo*(sorte2.yzx-.5)*.5);',
    // em ordem: parede curva
    ' float a=(lugar.x-.5)*1.9;',
    ' vec3 p1=vec3(sin(a)*7.+1.6*step(1.,aspecto),(lugar.y-.5)*12.,-18.+(1.-cos(a))*7.);',
    ' p1.z+=sin(lugar.x*9.+tempo*.6+lugar.y*4.)*.16;',
    ' mat3 g1=giro(vec3(0.,-a*.75,0.));',
    // corrente: elos alternados, cada um feito de folhas
    ' float t=lugar.w*TAU+tempo*.12*(mod(lugar.z,2.)*2.-1.);',
    ' vec3 c=vec3(cos(t)*2.05,sin(t)*1.12,0.);',
    ' vec3 tg=normalize(vec3(-sin(t)*2.05,cos(t)*1.12,0.));',
    ' vec3 nm=vec3(0.,0.,1.);',
    ' float torce=mod(lugar.z,2.)*1.5708+.55+tempo*.1;',
    ' mat3 gx=giro(vec3(torce,0.,0.));',
    ' vec3 p2=gx*(c+nm*(sorte.x-.5)*.5+vec3(cos(t),sin(t),0.)*(sorte.y-.5)*.34);',
    ' p2.x+=(lugar.z-3.)*2.75;',
    ' mat3 inc=giro(vec3(0.,-.42,.34));',
    ' p2=inc*p2; p2.z-=13.;',
    ' vec3 fora=cross(tg,nm);',
    ' mat3 g2=inc*gx*mat3(nm,tg,fora);',
    ' vec3 p=mix(mix(p0,p1,ordem),p2,elo);',
    ' p.x+=desvio.x*max(ordem,elo); p.y+=desvio.y*max(ordem,elo);',
    ' vec3 e1=mix(mix(g0[0],g1[0],ordem),g2[0],elo);',
    ' vec3 e2=mix(mix(g0[1],g1[1],ordem),g2[1],elo);',
    ' vec3 x=normalize(e1+vec3(1e-4)); vec3 n=normalize(cross(x,e2+vec3(0.,1e-4,0.))); vec3 y=cross(n,x);',
    ' float tam=mix(mix(.92,.6,ordem),.62,elo);',
    ' p+=(x*canto.x*.72+y*canto.y)*tam;',
    ' p.xy+=ponteiro*(p.z+13.)*.045;',
    ' gl_Position=vec4(p.x*foco/aspecto,p.y*foco,-p.z*1.007-.2007,-p.z);',
    ' uv=canto+.5; longe=smoothstep(5.,29.,-p.z);',
    ' luz=.34+.66*abs(dot(n,normalize(vec3(.35,.6,.72))));',
    ' cor=sorte2.w;',
    '}'
  ].join('\n');

  var FRAG = [
    '#version 300 es',
    'precision highp float;',
    'in vec2 uv; in float luz, longe, cor;',
    'uniform vec3 fundo;',
    'out vec4 saida;',
    'void main(){',
    ' vec3 papel=cor<.5?vec3(.90,.93,.95):cor<1.5?vec3(.42,.63,.98):cor<2.5?vec3(.26,.80,.68):cor<3.5?vec3(.96,.80,.52):vec3(.64,.86,.94);',
    ' vec2 m=step(vec2(.13,.1),uv)*step(uv,vec2(.87,.9));',
    ' float l=uv.y*15.; float w=fwidth(l);',
    ' float traco=(1.-smoothstep(.30,.30+w,abs(fract(l)-.5)))*m.x*m.y;',
    ' traco*=step(uv.x,.5+.37*fract(sin(floor(l)*91.7+cor)*43.7));',
    ' if(uv.y>.77) traco=m.x*m.y*step(uv.x,.5)*step(.81,uv.y);',
    ' traco*=1.-smoothstep(.5,1.4,w);',
    ' vec3 c=papel*luz; c=mix(c,c*.42+fundo*.25,traco*.62);',
    ' c=mix(c,fundo,longe*.93);',
    ' saida=vec4(c,1.);',
    '}'
  ].join('\n');

  function compilar(gl, tipo, fonte) {
    var s = gl.createShader(tipo);
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  window.LSPapeis = function (tela, quantas) {
    var gl = tela.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
    if (!gl) return null;
    var pr, u = {};
    var N = quantas, ELOS = 7;

    // Sorteio com semente fixa: a cena abre sempre igual.
    var sem = 7;
    function acaso() { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }

    function preparar() {
      pr = gl.createProgram();
      gl.attachShader(pr, compilar(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(pr, compilar(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      ['tempo', 'estado', 'aspecto', 'foco', 'ponteiro', 'desvio', 'fundo'].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });

      sem = 7;
      var colunas = Math.round(Math.sqrt(N * 1.9)), linhas = Math.ceil(N / colunas), porElo = Math.ceil(N / ELOS);
      // 78 folhas coloridas, uma por solução do mapa: 30 órgão, 16 licitante, 3 jurídico, 29 empresa.
      var salto = Math.floor(N / 78);
      var dados = new Float32Array(N * 12);
      for (var i = 0; i < N; i++) {
        var s = i % salto === 0 && i / salto < 78 ? (i / salto * 31) % 78 : -1;
        var cor = s < 0 ? 0 : s < 30 ? 1 : s < 46 ? 2 : s < 49 ? 3 : 4;
        dados.set([
          acaso(), acaso(), acaso(), acaso(),
          acaso(), acaso(), acaso(), cor,
          (i % colunas + .5) / colunas, (Math.floor(i / colunas) + .5) / linhas,
          Math.floor(i / porElo), (i % porElo) / porElo
        ], i * 12);
      }
      gl.bindVertexArray(gl.createVertexArray());
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, -.5, .5, -.5, -.5, .5, .5, .5]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW);
      [1, 2, 3].forEach(function (a, k) {
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 48, k * 16);
        gl.vertexAttribDivisor(a, 1);
      });
      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(FUNDO[0], FUNDO[1], FUNDO[2], 1);
    }

    var FUNDO = [8 / 255, 22 / 255, 43 / 255]; // --noite-funda
    var estado = 0, px = 0, py = 0, ax = 0, ay = 0;
    try { preparar(); } catch (e) { console.warn('cena desligada:', e.message); return null; }
    tela.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
    tela.addEventListener('webglcontextrestored', preparar);

    return {
      estado: function (v) { estado = v; },
      ponteiro: function (x, y) { ax = x; ay = y; },
      desenhar: function (tempo) {
        if (gl.isContextLost()) return;
        var d = Math.min(window.devicePixelRatio || 1, 1.75);
        var L = Math.round(tela.clientWidth * d), A = Math.round(tela.clientHeight * d);
        if (!L || !A) return;
        if (tela.width !== L || tela.height !== A) { tela.width = L; tela.height = A; }
        gl.viewport(0, 0, L, A);
        px += (ax - px) * .06; py += (ay - py) * .06;
        var asp = L / A, largo = asp > 1;
        gl.uniform1f(u.tempo, tempo);
        gl.uniform1f(u.estado, estado);
        gl.uniform1f(u.aspecto, asp);
        gl.uniform1f(u.foco, largo ? 1.75 : 1.5);
        gl.uniform2f(u.ponteiro, px, py);
        // Em tela larga a ordem e a corrente ficam à direita; no celular, em cima.
        gl.uniform2f(u.desvio, largo ? 3.6 : 0, largo ? 0 : 3.2);
        gl.uniform3fv(u.fundo, FUNDO);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
      }
    };
  };
})();
