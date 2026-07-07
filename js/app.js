import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

const canvas = document.getElementById('c');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080b14);
scene.fog = new THREE.FogExp2(0x080b14, 0.025);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 40);
camera.position.z = 13;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.5;

const ambient = new THREE.AmbientLight(0x222244, 0.4);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0x6366f1, 1.8);
keyLight.position.set(6, 10, 8);
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0x06b6d4, 0.8);
fillLight.position.set(-6, -4, 6);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0xa855f7, 0.6, 20);
rimLight.position.set(0, -2, 8);
scene.add(rimLight);

const accentLight = new THREE.PointLight(0x6366f1, 0.4, 15);
accentLight.position.set(3, 3, -4);
scene.add(accentLight);

function createGradientTex() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, c.width, 0);
  g.addColorStop(0, '#6366f1');
  g.addColorStop(0.35, '#818cf8');
  g.addColorStop(0.65, '#06b6d4');
  g.addColorStop(1, '#a855f7');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  return new THREE.CanvasTexture(c);
}
const gradientTex = createGradientTex();

const textGroup = new THREE.Group();
scene.add(textGroup);

const fontLoader = new FontLoader();
fontLoader.load(
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/fonts/helvetiker_bold.typeface.json',
  (font) => {
    const geo = new TextGeometry('PROXIMAMENTE', {
      font,
      size: 0.75,
      height: 0.22,
      curveSegments: 8,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.02,
      bevelSegments: 4,
    });
    geo.computeBoundingBox();
    const box = geo.boundingBox;
    geo.translate(
      -(box.max.x + box.min.x) / 2,
      -(box.max.y + box.min.y) / 2,
      -(box.max.z + box.min.z) / 2
    );

    const mat = new THREE.MeshPhysicalMaterial({
      map: gradientTex,
      metalness: 0.2,
      roughness: 0.15,
      clearcoat: 0.6,
      clearcoatRoughness: 0.25,
      emissive: new THREE.Color(0x6366f1),
      emissiveIntensity: 0.12,
      emissiveMap: gradientTex,
      envMapIntensity: 1.2,
    });
    const mesh = new THREE.Mesh(geo, mat);
    textGroup.add(mesh);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x818cf8,
      wireframe: true,
      transparent: true,
      opacity: 0.06,
    });
    const wire = new THREE.Mesh(geo.clone(), wireMat);
    wire.scale.setScalar(1.015);
    textGroup.add(wire);

    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.12,
    });
    const edges = new THREE.EdgesGeometry(geo);
    const line = new THREE.LineSegments(edges, edgeMat);
    textGroup.add(line);

    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.04,
      side: THREE.BackSide,
    });
    const glow = new THREE.Mesh(geo.clone(), glowMat);
    glow.scale.setScalar(1.08);
    textGroup.add(glow);

    document.getElementById('loader').classList.add('hidden');
  }
);

const starCount = 600;
const starPos = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const r = 6 + Math.random() * 20;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPos[i*3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i*3+1] = r * Math.cos(phi);
  starPos[i*3+2] = r * Math.sin(phi) * Math.sin(theta) - 6;
  const hue = 0.6 + Math.random() * 0.25;
  const col = new THREE.Color().setHSL(hue, 0.7, 0.4 + Math.random() * 0.5);
  starColors[i*3] = col.r;
  starColors[i*3+1] = col.g;
  starColors[i*3+2] = col.b;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
const starMat = new THREE.PointsMaterial({
  size: 0.07,
  vertexColors: true,
  transparent: true,
  opacity: 0.7,
  blending: THREE.AdditiveBlending,
  sizeAttenuation: true,
});
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

const floaters = [];
function createFloater(geo, color, x, y, z, scale) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.9,
    roughness: 0.1,
    transparent: true,
    opacity: 0.15,
    wireframe: true,
    emissive: color,
    emissiveIntensity: 0.05,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.setScalar(scale);
  group.add(mesh);
  group.userData = {
    rotSpeed: { x: (Math.random() - 0.5) * 0.01, y: (Math.random() - 0.5) * 0.01 },
    orbitSpeed: 0.05 + Math.random() * 0.08,
    orbitPhase: Math.atan2(z, x),
    floatSpeed: 0.3 + Math.random() * 0.4,
    floatAmp: 0.2 + Math.random() * 0.3,
    initY: y,
    initX: x,
    initZ: z,
  };
  scene.add(group);
  floaters.push(group);
  return group;
}

createFloater(new THREE.TorusKnotGeometry(0.45, 0.14, 64, 8), 0x6366f1, 4.5, 2.0, -2, 0.9);
createFloater(new THREE.TorusKnotGeometry(0.38, 0.12, 64, 8), 0x06b6d4, -4.2, -2.2, -3, 0.8);
createFloater(new THREE.OctahedronGeometry(0.4), 0xa855f7, 3.2, -3.0, 2, 0.7);
createFloater(new THREE.IcosahedronGeometry(0.45), 0xf59e0b, -4.8, 2.5, 1, 0.7);
createFloater(new THREE.TorusGeometry(0.6, 0.2, 24, 48), 0x22d3ee, 0, 4.0, -4, 0.6);

const ringGroup = new THREE.Group();
scene.add(ringGroup);
const ringParticles = 120;
const ringPos = new Float32Array(ringParticles * 3);
for (let i = 0; i < ringParticles; i++) {
  const angle = (i / ringParticles) * Math.PI * 2;
  const radius = 3.8 + Math.random() * 0.3;
  ringPos[i*3] = Math.cos(angle) * radius;
  ringPos[i*3+1] = (Math.random() - 0.5) * 0.2;
  ringPos[i*3+2] = Math.sin(angle) * radius;
}
const ringGeo = new THREE.BufferGeometry();
ringGeo.setAttribute('position', new THREE.BufferAttribute(ringPos, 3));
const ringMat = new THREE.PointsMaterial({
  size: 0.03,
  color: 0x6366f1,
  transparent: true,
  opacity: 0.3,
  blending: THREE.AdditiveBlending,
  sizeAttenuation: true,
});
const ringPoints = new THREE.Points(ringGeo, ringMat);
ringGroup.add(ringPoints);

const ringParticles2 = 80;
const ringPos2 = new Float32Array(ringParticles2 * 3);
for (let i = 0; i < ringParticles2; i++) {
  const angle = (i / ringParticles2) * Math.PI * 2;
  const radius = 4.8 + Math.random() * 0.3;
  ringPos2[i*3] = Math.cos(angle) * radius;
  ringPos2[i*3+1] = (Math.random() - 0.5) * 0.15;
  ringPos2[i*3+2] = Math.sin(angle) * radius;
}
const ringGeo2 = new THREE.BufferGeometry();
ringGeo2.setAttribute('position', new THREE.BufferAttribute(ringPos2, 3));
const ringMat2 = new THREE.PointsMaterial({
  size: 0.025,
  color: 0x06b6d4,
  transparent: true,
  opacity: 0.2,
  blending: THREE.AdditiveBlending,
  sizeAttenuation: true,
});
const ringPoints2 = new THREE.Points(ringGeo2, ringMat2);
ringGroup.add(ringPoints2);

let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;
document.addEventListener('mousemove', (e) => {
  mouseX = (e.clientX / window.innerWidth) * 2 - 1;
  mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
});

const clock = new THREE.Clock();
function animate() {
  const t = clock.getElapsedTime();

  targetX += (mouseY * 0.4 - targetX) * 0.025;
  targetY += (mouseX * 0.4 - targetY) * 0.025;
  camera.position.x += (targetY * 1.2 - camera.position.x) * 0.015;
  camera.position.y += (targetX * 0.8 - camera.position.y) * 0.015;
  camera.lookAt(0, 0, 0);

  textGroup.rotation.y += 0.004;
  textGroup.position.y = Math.sin(t * 0.35) * 0.12;
  textGroup.position.x = Math.sin(t * 0.2) * 0.05;

  floaters.forEach((g) => {
    g.position.x = g.userData.initX + Math.sin(t * g.userData.orbitSpeed + g.userData.orbitPhase) * 0.5;
    g.position.z = g.userData.initZ + Math.cos(t * g.userData.orbitSpeed + g.userData.orbitPhase) * 0.5;
    g.position.y = g.userData.initY + Math.sin(t * g.userData.floatSpeed) * g.userData.floatAmp;
    g.children.forEach((child) => {
      if (child.isMesh) {
        child.rotation.x += g.userData.rotSpeed.x;
        child.rotation.y += g.userData.rotSpeed.y;
      }
    });
  });

  ringGroup.rotation.x = Math.sin(t * 0.1) * 0.2;
  ringGroup.rotation.y = t * 0.08;
  ringGroup.rotation.z = Math.cos(t * 0.08) * 0.1;

  stars.rotation.y += 0.0003;
  stars.rotation.x += 0.00015;

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  camera.position.z = w / h < 0.6 ? 16 : 13;
});
