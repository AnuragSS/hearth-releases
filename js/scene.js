import * as THREE from "three";

const canvas = document.getElementById("scene");
if (canvas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 6);

  const geo = new THREE.IcosahedronGeometry(1.6, 1);
  const mat = new THREE.MeshBasicMaterial({ color: 0xcda349, wireframe: true, transparent: true, opacity: 0.55 });
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  function fit() {
    const rect = canvas.getBoundingClientRect();
    const w = rect.width || 480;
    const h = rect.height || 320;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  fit();
  window.addEventListener("resize", fit);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    mesh.rotation.y = t * 0.15;
    mesh.rotation.x = t * 0.08;
    renderer.render(scene, camera);
  }
  animate();
}
