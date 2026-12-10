// The one 3D object on the site: the H mark from the logo, extruded.
// Built straight from the kit's SVG, so there is no model file. One fixed canvas, transparent.
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import gsap from 'gsap';
import markSvg from '../../../brand/kit/01-logo/hackrow-icon-mark.svg?raw';

const AMBER = 0xf2b33d;
const CAMERA_Z = 10;
const FOV = 30;
const VISIBLE_H = 2 * CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2)); // world height on screen

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{op:number, sc:number, rx:number, ry:number, px:number, py:number}} state
 *   op opacity, sc scale, rx/ry rotation (radians), px/py offset in screen widths/heights
 */
export function createH(canvas, state) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace; // brand hex in, the same hex out
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 100);
  camera.position.set(0, 0, CAMERA_Z);

  // Two brackets and the bar, each shape extruded from the SVG path.
  const flip = new THREE.Group();
  flip.scale.y = -1; // SVG y runs down
  const data = new SVGLoader().parse(markSvg);
  const depth = 78; // about 20% of the H's height, in SVG units
  for (const path of data.paths) {
    const fill = path.userData.style.fill;
    if (!fill || fill === 'none') continue;
    const color = new THREE.Color().setStyle(fill);
    const isBar = color.getHex() === AMBER;
    const material = new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0 });
    const d = isBar ? depth * 0.75 : depth;
    for (const shape of SVGLoader.createShapes(path)) {
      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: d,
        bevelEnabled: true,
        bevelThickness: 4,
        bevelSize: 3,
        bevelSegments: 2,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.z = (depth - d) / 2;
      flip.add(mesh);
    }
  }

  // Centre it and make it 2 world units tall, so scale 1 is a fixed fraction of the screen.
  const box = new THREE.Box3().setFromObject(flip);
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  flip.position.copy(centre).negate();
  const holder = new THREE.Group();
  holder.scale.setScalar(2 / size.y);
  holder.add(flip);
  const spinner = new THREE.Group();
  spinner.add(holder);
  scene.add(spinner);

  // Matte, no glow: one soft key, one fill, a paper-coloured sky.
  // Three.js lights are physical: a matte surface shows its own colour when the light
  // reaching it adds up to about pi. These add up to that on the faces turned to the
  // viewer, so they read as brand green #13805A and amber #F2B33D; the sides stay darker.
  scene.add(new THREE.HemisphereLight(0xffffff, 0xf3f6ee, 1.85));
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(2, 2.6, 4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, 0.45);
  fill.position.set(-3, -1, 2);
  scene.add(fill);

  let width = 0;
  let height = 0;
  let last = '';

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    last = '';
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  // The drawn values ease toward the scroll-driven ones, so the H stays smooth even when the scroll
  // arrives in small steps or the frame rate dips.
  const cur = { ...state };
  const KEYS = ['op', 'sc', 'rx', 'ry', 'px', 'py'];

  function frame(_time, deltaMs = 16.7) {
    const k = 1 - Math.exp(-(Math.min(deltaMs, 100) / 1000) * 9);
    for (const key of KEYS) {
      const d = state[key] - cur[key];
      cur[key] = Math.abs(d) > 0.0004 ? cur[key] + d * k : state[key];
    }
    // Off screen (or fully faded): draw nothing.
    if (cur.op < 0.01) {
      if (canvas.style.opacity !== '0') canvas.style.opacity = '0';
      return;
    }
    const narrow = width <= 700;
    const signature = `${cur.op}|${cur.sc}|${cur.rx}|${cur.ry}|${cur.px}|${cur.py}|${width}|${height}`;
    if (signature === last) return;
    last = signature;

    canvas.style.opacity = String(cur.op);
    spinner.scale.setScalar(cur.sc * (narrow ? 0.5 : 1)); // phones: a narrow screen, so the H is much smaller
    spinner.rotation.set(cur.rx, cur.ry, 0);
    spinner.position.set(cur.px * VISIBLE_H * camera.aspect, -(cur.py - (narrow ? 0.14 : 0)) * VISIBLE_H, 0);
    renderer.render(scene, camera);
  }
  gsap.ticker.add(frame); // GSAP's ticker pauses while the tab is hidden

  return {
    dispose() {
      gsap.ticker.remove(frame);
      renderer.dispose();
    },
  };
}
