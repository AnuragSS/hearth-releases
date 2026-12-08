import * as THREE from "three";

const canvas = document.getElementById("scene");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x07070a, 0.045);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0.4, 9);

// ---- gold wireframe core ----
const coreGeo = new THREE.IcosahedronGeometry(2.1, 1);
const coreMat = new THREE.MeshBasicMaterial({
  color: 0xd4af37,
  wireframe: true,
  transparent: true,
  opacity: 0.35,
});
const core = new THREE.Mesh(coreGeo, coreMat);
scene.add(core);

const coreInnerGeo = new THREE.IcosahedronGeometry(1.5, 0);
const coreInnerMat = new THREE.MeshBasicMaterial({
  color: 0xf3d675,
  wireframe: true,
  transparent: true,
  opacity: 0.18,
});
const coreInner = new THREE.Mesh(coreInnerGeo, coreInnerMat);
scene.add(coreInner);

// ---- rising embers (points) ----
const EMBER_COUNT = prefersReducedMotion ? 0 : window.innerWidth < 760 ? 450 : 1100;
const emberGeo = new THREE.BufferGeometry();
const positions = new Float32Array(EMBER_COUNT * 3);
const speeds = new Float32Array(EMBER_COUNT);
const flick = new Float32Array(EMBER_COUNT);

for (let i = 0; i < EMBER_COUNT; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 22;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 14 - 4;
  positions[i * 3 + 2] = (Math.random() - 0.5) * 16;
  speeds[i] = 0.004 + Math.random() * 0.012;
  flick[i] = Math.random() * Math.PI * 2;
}
emberGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const emberMat = new THREE.PointsMaterial({
  color: 0xd4af37,
  size: 0.045,
  transparent: true,
  opacity: 0.75,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const embers = new THREE.Points(emberGeo, emberMat);
scene.add(embers);

// ---- pointer parallax ----
let targetX = 0, targetY = 0;
window.addEventListener("pointermove", (e) => {
  targetX = (e.clientX / window.innerWidth - 0.5) * 0.6;
  targetY = (e.clientY / window.innerHeight - 0.5) * 0.4;
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  core.rotation.y = t * 0.06;
  core.rotation.x = t * 0.03;
  coreInner.rotation.y = -t * 0.09;
  coreInner.rotation.x = t * 0.05;

  if (EMBER_COUNT > 0) {
    const pos = emberGeo.attributes.position.array;
    for (let i = 0; i < EMBER_COUNT; i++) {
      pos[i * 3 + 1] += speeds[i];
      pos[i * 3] += Math.sin(t * 0.5 + flick[i]) * 0.0015;
      if (pos[i * 3 + 1] > 8) {
        pos[i * 3 + 1] = -8;
        pos[i * 3] = (Math.random() - 0.5) * 22;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 16;
      }
    }
    emberGeo.attributes.position.needsUpdate = true;
  }

  camera.position.x += (targetX - camera.position.x) * 0.02;
  camera.position.y += (0.4 - targetY - camera.position.y) * 0.02;
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);
}

animate();
