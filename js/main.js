import { LAMINAS } from './guion.js';

const escenario = document.getElementById('escenario');
const laminas = [...document.querySelectorAll('.lamina')];
const segmentos = [...document.querySelectorAll('.progreso li')];
const nombre = document.getElementById('lamina-nombre');
const canal = 'BroadcastChannel' in window ? new BroadcastChannel('ascenso-deck') : null;
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const N = LAMINAS.length;

const leerHash = () => { const m = location.hash.match(/^#(\d)$/); return m ? Math.min(N - 1, Math.max(0, +m[1] - 1)) : 0; };
let actual = leerHash();
let mundo = null;
let salida = 0;

// Escala del lienzo 1920×1080
function escalar() { escenario.style.transform = `translate(-50%, -50%) scale(${Math.min(innerWidth / 1920, innerHeight / 1080)})`; }
addEventListener('resize', escalar); escalar();

// Tipografía cinética: separar en palabras con máscara
document.querySelectorAll('.kt').forEach((el) => {
  let i = 0;
  const partir = (nodo) => [...nodo.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((t) => {
        if (!t) return;
        if (/^\s+$/.test(t)) return frag.appendChild(document.createTextNode(' '));
        const w = document.createElement('span'); w.className = 'w';
        const wi = document.createElement('span'); wi.className = 'wi'; wi.textContent = t; wi.style.setProperty('--i', i++);
        w.appendChild(wi); frag.appendChild(w);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1 && n.tagName !== 'BR') partir(n);
  });
  partir(el);
});

// 14 días del piloto
const dias = document.querySelector('.dias');
for (let k = 0; k < 14; k++) { const d = document.createElement('i'); d.style.setProperty('--k', k); dias.appendChild(d); }

// Cifras que cuentan (arrancan cuando aparece su bloque)
function contar(el) {
  const meta = Math.abs(parseFloat(el.dataset.contar));
  const pre = el.dataset.prefijo || '', suf = el.dataset.sufijo || '';
  const bloque = el.closest('.a');
  const retardo = bloque ? parseFloat(getComputedStyle(bloque).getPropertyValue('--d')) * 1000 || 300 : 300;
  el.textContent = pre + '0' + suf;
  if (reducido) { el.textContent = pre + meta + suf; return; }
  const t0 = performance.now() + retardo + 200, dur = 1700;
  (function paso(t) {
    const k = Math.min(1, Math.max(0, (t - t0) / dur));
    el.textContent = pre + Math.round(meta * (1 - Math.pow(1 - k, 4))) + suf;
    if (k < 1) requestAnimationFrame(paso);
  })(performance.now());
}

function mostrar(i, { sinTransicion = false, desdeFuera = false } = {}) {
  const anterior = laminas.findIndex((l) => l.classList.contains('activa'));
  actual = i;
  document.body.dataset.l = i;
  nombre.textContent = `${String(i + 1).padStart(2, '0')} · ${LAMINAS[i].titulo}`;
  segmentos.forEach((s, k) => s.style.setProperty('--p', k <= i ? 1 : 0));

  clearTimeout(salida);
  const entrar = () => {
    laminas.forEach((l, k) => { l.classList.remove('saliendo'); l.classList.toggle('activa', k === i); });
    laminas[i].querySelectorAll('[data-contar]').forEach(contar);
  };
  if (anterior >= 0 && anterior !== i && !sinTransicion && !reducido) {
    laminas[anterior].classList.add('saliendo');
    laminas[anterior].classList.remove('activa');
    salida = setTimeout(entrar, i === 3 ? 900 : 650);
  } else {
    // reiniciar las animaciones CSS de la lámina
    laminas[i].classList.remove('activa'); void laminas[i].offsetWidth;
    entrar();
  }
  mundo?.aplicar(LAMINAS[i].mundo, { instantaneo: sinTransicion && anterior < 0 });
  history.replaceState(null, '', `#${i + 1}`);
  if (!desdeFuera) canal?.postMessage({ tipo: 'estado', l: i });
}

const avanzar = () => { if (actual < N - 1) mostrar(actual + 1); };
const volver = () => { if (actual > 0) mostrar(actual - 1, { sinTransicion: true }); };

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter'].includes(k)) { e.preventDefault(); avanzar(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); volver(); }
  else if (/^[1-6]$/.test(k)) mostrar(+k - 1, { sinTransicion: true });
  else if (k === 'r' || k === 'R') mostrar(actual, { sinTransicion: true });
  else if (k === 'f' || k === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); }
  else if (k === 'p' || k === 'P') open('presentador.html', 'ascenso-presentador', 'width=1280,height=760');
  else if (k === 'h' || k === 'H' || k === '?') { const a = document.getElementById('ayuda'); a.hidden = !a.hidden; }
});
addEventListener('click', (e) => { if (e.button === 0) avanzar(); });
addEventListener('contextmenu', (e) => { e.preventDefault(); volver(); });
let toque = null;
addEventListener('touchstart', (e) => { toque = e.touches[0].clientX; }, { passive: true });
addEventListener('touchend', (e) => { if (toque === null) return; const dx = e.changedTouches[0].clientX - toque; toque = null; if (dx < -40) avanzar(); else if (dx > 40) volver(); });
canal?.addEventListener('message', ({ data }) => {
  if (data.tipo !== 'cmd') return;
  if (data.cmd === 'avanzar') avanzar();
  else if (data.cmd === 'volver') volver();
  else if (data.cmd === 'ir') mostrar(data.l, { sinTransicion: true });
  else if (data.cmd === 'hola') canal.postMessage({ tipo: 'estado', l: actual });
});
addEventListener('hashchange', () => { const i = leerHash(); if (i !== actual) mostrar(i, { sinTransicion: true }); });

// Arranque: el texto aparece cuando cargan las fuentes; el 3D se suma apenas está listo
document.fonts.ready.then(async () => {
  try {
    const { crearMundo } = await import('./mundo/index.js');
    mundo = crearMundo(document.getElementById('mundo'));
  } catch (err) { console.warn('Sin WebGL: solo texto.', err); }
  mostrar(actual, { sinTransicion: true });
  if (!location.search.includes('limpio')) { const a = document.getElementById('ayuda'); a.hidden = false; setTimeout(() => (a.hidden = true), 4500); }
});
