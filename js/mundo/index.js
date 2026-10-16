// Escenario de keynote: fondo de pantalla (degradado azul Tata, sin geometría) + escalera de vidrio.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { crearEscalera, PELDANOS } from './escalera.js';

const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Vistas. 'vacio' mira al cielo: la escalera sale de cuadro en las láminas con mucho texto.
const CAMS = {
  hook:      { pos: [-4.1, 8.4, 16.3],  mira: [-1.5, 3.1, -1.5] },
  construye: { pos: [-4.6, 7, 17],      mira: [-1.6, 3.1, -1.5] },
  cima:      { pos: [-4.4, 7.6, 17.5],  mira: [-1.5, 3.4, -1.5] },
  vacio:     { pos: [-4.1, 8.4, 16.3],  mira: [-14, 9.5, -6] },
};
// Dónde brilla el resplandor del fondo (coordenadas de pantalla 0..1) y cuánto
const RESPLANDOR = {
  hook: { x: .74, y: .42, i: 1 }, construye: { x: .72, y: .45, i: 1.15 },
  cima: { x: .76, y: .3, i: 1.25 }, vacio: { x: .8, y: .35, i: .7 },
};

export function crearMundo(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  // ---------- Fondo en espacio de pantalla ----------
  const fondoU = { uCentro: { value: new THREE.Vector2(.74, .42) }, uI: { value: 1 }, uT: { value: 0 }, uAsp: { value: 16 / 9 } };
  const fondoEscena = new THREE.Scene();
  const fondoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  fondoEscena.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: fondoU, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 vUv; uniform vec2 uCentro; uniform float uI, uT, uAsp;
      void main(){
        vec2 p = vUv - uCentro; p.x *= uAsp;
        float d = length(p);
        vec2 q = vUv - (uCentro + vec2(.08 * sin(uT * .07), .06 * cos(uT * .05))); q.x *= uAsp;
        vec3 c = vec3(0., .19, .42) * exp(-d * d * 2.4) * .55
               + vec3(.06, .38, .58) * exp(-dot(q, q) * 7.) * .28
               + vec3(.0, .05, .14) * exp(-d * d * .5) * .5;
        c *= uI;
        c += vec3(.004, .008, .018);
        gl_FragColor = vec4(c, 1.);
      }`,
  })));

  // ---------- Escena 3D ----------
  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), .02).texture;
  escena.environmentIntensity = .85;
  const cam = new THREE.PerspectiveCamera(30, 16 / 9, .1, 300);

  escena.add(new THREE.AmbientLight(0x3d5fa8, .3));
  const foco = new THREE.SpotLight(0xd6ecff, 220, 50, .55, .7, 1.4);
  foco.position.set(2.5, 18, 2); foco.target.position.set(3.5, 3, -2);
  escena.add(foco, foco.target);
  const contra = new THREE.PointLight(0x3fc1e0, 60, 30, 1.6); contra.position.set(8, 7, -9); escena.add(contra);
  const relleno = new THREE.PointLight(0x486aae, 30, 30, 1.6); relleno.position.set(-6, 3, 6); escena.add(relleno);

  const esc = crearEscalera();
  esc.grupo.rotation.y = .55;
  escena.add(esc.grupo);

  const halo = texturaHalo();
  const junior = new THREE.Group();
  junior.add(new THREE.Mesh(new THREE.SphereGeometry(.1, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffffff })));
  const jHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: 0x9fdcff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .6 }));
  jHalo.scale.setScalar(.9); junior.add(jHalo);
  junior.visible = false; esc.grupo.add(junior);

  const chispa = new THREE.Group();
  chispa.add(new THREE.Mesh(new THREE.SphereGeometry(.13, 32, 32), new THREE.MeshBasicMaterial({ color: 0xe8fbff, toneMapped: false })));
  const cHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: 0x3fc1e0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  cHalo.scale.setScalar(2.4); chispa.add(cHalo, new THREE.PointLight(0x7fdcff, 18, 6, 2));
  chispa.visible = false; esc.grupo.add(chispa);

  const aro = new THREE.Mesh(new THREE.TorusGeometry(.8, .014, 16, 128), new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: .3 }));
  aro.rotation.x = Math.PI / 2;
  esc.pos(PELDANOS - 1, aro.position); aro.position.y += .6;
  esc.grupo.add(aro);

  // ---------- Postproceso ----------
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(fondoEscena, fondoCam));
  const pasoMundo = new RenderPass(escena, cam); pasoMundo.clear = false; pasoMundo.clearDepth = true;
  composer.addPass(pasoMundo);
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), .35, .5, .9));
  composer.addPass(new ShaderPass({
    uniforms: { tDiffuse: { value: null } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; vec2 d = vUv - .5; c *= mix(1., .6, smoothstep(.2, .8, dot(d,d) * 2.)); c += (h(gl_FragCoord.xy) - .5) / 200.; gl_FragColor = vec4(c, 1.); }`,
  }));
  composer.addPass(new OutputPass());

  // ---------- Estado ----------
  const camE = { px: 0, py: 0, pz: 0, mx: 0, my: 0, mz: 0 };
  const plano = (c) => ({ px: c.pos[0], py: c.pos[1], pz: c.pos[2], mx: c.mira[0], my: c.mira[1], mz: c.mira[2] });
  Object.assign(camE, plano(CAMS.hook));
  const raton = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', (e) => { raton.x = e.clientX / innerWidth - .5; raton.y = e.clientY / innerHeight - .5; });
  let juniorEn = -1;

  function aplicar(m, { instantaneo = false } = {}) {
    const d = instantaneo || reducido ? 0 : 1;
    gsap.to(camE, { ...plano(CAMS[m.cam] || CAMS.vacio), duration: d * 2.4, ease: 'expo.inOut', overwrite: true });
    const r = RESPLANDOR[m.cam] || RESPLANDOR.vacio;
    gsap.to(fondoU.uCentro.value, { x: r.x, y: r.y, duration: d * 2.4, ease: 'power3.inOut', overwrite: true });
    gsap.to(fondoU.uI, { value: r.i * (.75 + .25 * m.luz), duration: d * 2, overwrite: true });
    gsap.to(aro.material, { opacity: .12 + m.cima * .7, duration: d * 2, overwrite: true });

    if (m.construir && d) construir(m.junior);
    else {
      esc.poner(m.faltan, instantaneo);
      if (m.faltan === 0) esc.peldanos.forEach((p, i) => { if (p.losa.scale.x < .5) esc.encender(i); });
      moverJunior(m.junior, d);
    }
  }

  function moverJunior(destino, d, retardo = 0) {
    if (destino < 0) { junior.visible = false; juniorEn = -1; return; }
    const p = esc.pos(destino);
    if (!junior.visible || !d) { junior.visible = true; junior.position.copy(p); juniorEn = destino; return; }
    if (destino === juniorEn) return;
    const tl = gsap.timeline({ delay: retardo });
    const dir = destino > juniorEn ? 1 : -1;
    for (let s = juniorEn + dir; dir > 0 ? s <= destino : s >= destino; s += dir) {
      const q = esc.pos(s);
      tl.to(junior.position, { x: q.x, z: q.z, duration: .3, ease: 'none' })
        .to(junior.position, { y: q.y + .4, duration: .15, ease: 'power2.out' }, '<')
        .to(junior.position, { y: q.y, duration: .15, ease: 'power2.in' }, '>');
    }
    juniorEn = destino;
  }

  // Momento «wow» de la lámina 4: nace una luz abajo y sube encendiendo los peldaños que faltaban
  function construir(destinoJunior) {
    const faltantes = esc.peldanos.map((p, i) => (p.esta ? -1 : i)).filter((i) => i >= 0);
    if (!junior.visible) { junior.visible = true; esc.pos(faltantes.length, junior.position); juniorEn = faltantes.length; }
    chispa.visible = true;
    const inicio = esc.pos(0); inicio.y -= 1.2;
    chispa.position.copy(inicio); chispa.scale.setScalar(.01);
    const tl = gsap.timeline({ delay: .5 });
    tl.to(chispa.scale, { x: 1, y: 1, z: 1, duration: .7, ease: 'back.out(2.5)' });
    faltantes.forEach((i, n) => {
      const q = esc.pos(i);
      tl.to(chispa.position, { x: q.x, y: q.y - .05, z: q.z, duration: n ? .4 : .8, ease: 'power2.inOut', onComplete: () => esc.encender(i) });
    });
    const tope = esc.pos(PELDANOS - 1); tope.y += .6;
    tl.to(chispa.position, { x: tope.x, y: tope.y, z: tope.z, duration: 1.3, ease: 'power3.inOut' })
      .to(aro.scale, { x: 1.5, y: 1.5, z: 1.5, duration: .45, ease: 'power2.out', yoyo: true, repeat: 1 }, '-=.15')
      .to(chispa.scale, { x: .01, y: .01, z: .01, duration: .5, onComplete: () => (chispa.visible = false) }, '-=.3');
    moverJunior(destinoJunior, 1, 2.4);
  }

  // ---------- Bucle ----------
  const reloj = new THREE.Clock();
  let corriendo = true;
  function tamano() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); composer.setSize(w, h);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    fondoU.uAsp.value = w / h;
  }
  addEventListener('resize', tamano); tamano();

  function cuadro() {
    if (!corriendo) return;
    requestAnimationFrame(cuadro);
    const t = reloj.getElapsedTime();
    raton.sx += (raton.x - raton.sx) * .04; raton.sy += (raton.y - raton.sy) * .04;
    const v = reducido ? 0 : 1;
    cam.position.set(camE.px + raton.sx * .8 + Math.sin(t * .1) * .25 * v, camE.py - raton.sy * .45 + Math.sin(t * .13) * .12 * v, camE.pz);
    cam.lookAt(camE.mx, camE.my, camE.mz);
    fondoU.uT.value = t * v;
    esc.cuadro(t * v);
    aro.rotation.z = t * .2;
    composer.render();
  }
  cuadro();
  document.addEventListener('visibilitychange', () => {
    const vis = document.visibilityState === 'visible';
    if (vis && !corriendo) { corriendo = true; cuadro(); } else if (!vis) corriendo = false;
  });
  return { aplicar };
}

function texturaHalo() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.2, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
