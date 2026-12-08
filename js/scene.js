import * as THREE from "three";

const canvas = document.getElementById("scene");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x08070a, 0.05);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0.2, 9);

// ---- soft ember-glow core (radial gradient sprite, not a geometric shape) ----
function makeGlowTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(243, 214, 117, 0.9)");
  grad.addColorStop(0.25, "rgba(212, 175, 55, 0.5)");
  grad.addColorStop(0.6, "rgba(232, 121, 58, 0.12)");
  grad.addColorStop(1, "rgba(232, 121, 58, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

const glowTex = makeGlowTexture();
const glowMat = new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
const glow = new THREE.Sprite(glowMat);
glow.scale.set(6.5, 6.5, 1);
glow.position.set(0, -0.6, -2);
scene.add(glow);

// ---- rising embers (points) ----
const EMBER_COUNT = prefersReducedMotion ? 0 : window.innerWidth < 760 ? 420 : 950;
const emberGeo = new THREE.BufferGeometry();
const positions = new Float32Array(EMBER_COUNT * 3);
const speeds = new Float32Array(EMBER_COUNT);
const flick = new Float32Array(EMBER_COUNT);
const colors = new Float32Array(EMBER_COUNT * 3);

const warm = [
  new THREE.Color(0xd4af37),
  new THREE.Color(0xf3d675),
  new THREE.Color(0xe8793a),
];

for (let i = 0; i < EMBER_COUNT; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 22;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 14 - 4;
  positions[i * 3 + 2] = (Math.random() - 0.5) * 16;
  speeds[i] = 0.004 + Math.random() * 0.013;
  flick[i] = Math.random() * Math.PI * 2;
  const c = warm[Math.floor(Math.random() * warm.length)];
  colors[i * 3] = c.r;
  colors[i * 3 + 1] = c.g;
  colors[i * 3 + 2] = c.b;
}
emberGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
emberGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

const emberMat = new THREE.PointsMaterial({
  size: 0.05,
  vertexColors: true,
  transparent: true,
  opacity: 0.8,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const embers = new THREE.Points(emberGeo, emberMat);
scene.add(embers);

// ---- pointer parallax ----
let targetX = 0, targetY = 0;
window.addEventListener("pointermove", (e) => {
  targetX = (e.clientX / window.innerWidth - 0.5) * 0.5;
  targetY = (e.clientY / window.innerHeight - 0.5) * 0.3;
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

  const pulse = 1 + Math.sin(t * 0.7) * 0.06 + Math.sin(t * 2.1) * 0.02;
  glow.scale.set(6.5 * pulse, 6.5 * pulse, 1);
  glowMat.opacity = 0.75 + Math.sin(t * 1.3) * 0.08;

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
  camera.position.y += (0.2 - targetY - camera.position.y) * 0.02;
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);
}

animate();
