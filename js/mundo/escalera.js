// Escalera de vidrio: peldaños con transmisión real y filo de luz fino.
// Los que faltan se ven solo como contorno punteado (lo que no está).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import gsap from 'gsap';

export const PELDANOS = 12;
const PASO_X = .78, PASO_Y = .56;

export function crearEscalera() {
  const grupo = new THREE.Group();
  const geo = new RoundedBoxGeometry(.92, .18, 2.6, 4, .05);
  const bordes = new THREE.EdgesGeometry(new THREE.BoxGeometry(.92, .18, 2.6));

  const peldanos = [];
  for (let i = 0; i < PELDANOS; i++) {
    const k = i / (PELDANOS - 1);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xd8ecff, transmission: 1, thickness: .55, roughness: .08, ior: 1.5,
      attenuationColor: new THREE.Color(0x2f73c8), attenuationDistance: 1.4,
      metalness: 0, clearcoat: 1, clearcoatRoughness: .05, specularIntensity: 1,
      emissive: new THREE.Color(0x3fc1e0), emissiveIntensity: 0,
    });
    const losa = new THREE.Mesh(geo, mat);
    const filo = new THREE.LineSegments(bordes, new THREE.LineBasicMaterial({ color: 0xbfeeff, transparent: true, opacity: .32 + k * .3, toneMapped: false }));
    const fantasma = new THREE.LineSegments(bordes, new THREE.LineDashedMaterial({ color: 0x9fb3d4, dashSize: .09, gapSize: .07, transparent: true, opacity: 0, toneMapped: false }));
    fantasma.computeLineDistances();
    const g = new THREE.Group();
    g.add(losa, filo, fantasma);
    g.position.set(i * PASO_X, i * PASO_Y, 0);
    grupo.add(g);
    peldanos.push({ g, losa, filo, fantasma, mat, k, esta: true });
  }

  function poner(faltan, instantaneo) {
    peldanos.forEach((p, i) => {
      const debe = i >= faltan;
      if (debe === p.esta) return;
      p.esta = debe;
      const d = instantaneo ? 0 : 1;
      if (!debe) {
        gsap.to(p.losa.scale, { x: .001, y: .001, z: .001, duration: d * .8, ease: 'power3.in', overwrite: true });
        gsap.to(p.filo.material, { opacity: 0, duration: d * .6, overwrite: true });
        gsap.to(p.fantasma.material, { opacity: .28, duration: d * 1, delay: d * .4, overwrite: true });
      }
    });
  }

  // reconstrucción en vivo: lo llama el orbe de luz al pasar
  function encender(i) {
    const p = peldanos[i];
    p.esta = true;
    gsap.to(p.fantasma.material, { opacity: 0, duration: .5, overwrite: true });
    gsap.fromTo(p.losa.scale, { x: .2, y: .2, z: .2 }, { x: 1, y: 1, z: 1, duration: 1.1, ease: 'expo.out', overwrite: true });
    gsap.fromTo(p.mat, { emissiveIntensity: 2.2 }, { emissiveIntensity: 0, duration: 1.8, ease: 'power2.out', overwrite: true });
    gsap.fromTo(p.filo.material, { opacity: 1 }, { opacity: .32 + p.k * .3, duration: 1.8, ease: 'power2.out', overwrite: true });
  }

  function cuadro(t) {
    peldanos.forEach((p, i) => { p.g.position.y = i * PASO_Y + Math.sin(t * .6 + i * .5) * .025; });
  }
  const pos = (i, v = new THREE.Vector3()) => v.set(Math.max(0, i) * PASO_X, Math.max(0, i) * PASO_Y + .32, 0);
  return { grupo, poner, encender, cuadro, pos, peldanos };
}
