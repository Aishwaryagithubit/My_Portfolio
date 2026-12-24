import * as THREE from 'three';

/** Floating glossy 3D sparkles behind the hero portrait. Pauses when off-screen. */
export function mountHero3D(host: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 9);
  scene.add(new THREE.AmbientLight(0xffffff, 1.1));
  const dl = new THREE.DirectionalLight(0xffffff, 2.4);
  dl.position.set(4, 6, 6);
  scene.add(dl);
  const pl = new THREE.PointLight(0xf3b6c2, 40);
  pl.position.set(-5, -3, 4);
  scene.add(pl);

  const star = (points: number, inner: number) => {
    const s = new THREE.Shape();
    const n = points * 2;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / 2,
        r = i % 2 ? inner : 1;
      i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.25,
      bevelEnabled: true,
      bevelThickness: 0.22,
      bevelSize: 0.16,
      bevelSegments: 8,
      curveSegments: 6,
    });
    g.center();
    return g;
  };
  const g4 = star(4, 0.3),
    g5 = star(5, 0.5);
  const defs: [number, number, number, number, number, number][] = [
    // x, y, z, scale, color, points
    [-2.6, 2.4, 0, 0.75, 0xfbefe9, 4],
    [2.7, 2.9, -1, 0.55, 0xc99a4b, 4],
    [2.9, -0.6, 0.5, 0.42, 0xf3b6c2, 5],
    [-3, -1.2, -1.5, 0.5, 0xcf7f86, 5],
    [0.4, 3.6, -2, 0.35, 0xf8e3a3, 4],
    [-1.2, -3, -1, 0.3, 0xffffff, 4],
  ];
  const meshes = defs.map(([x, y, z, sc, color, p], i) => {
    const m = new THREE.Mesh(
      p === 4 ? g4 : g5,
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.25,
        metalness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.15,
        sheen: 0.6,
      }),
    );
    m.position.set(x, y, z);
    m.scale.setScalar(sc);
    m.userData = { y, phase: i * 1.3, speed: 0.6 + (i % 3) * 0.25 };
    scene.add(m);
    return m;
  });
  const bubble = new THREE.Mesh(
    new THREE.SphereGeometry(1, 48, 48),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      transmission: 0.6,
      thickness: 0.6,
      clearcoat: 1,
      transparent: true,
      opacity: 0.55,
    }),
  );
  bubble.position.set(-1.6, 0.6, -3);
  bubble.scale.setScalar(0.55);
  scene.add(bubble);

  const pointer = { x: 0, y: 0 };
  addEventListener(
    'pointermove',
    (e) => {
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / innerHeight) * 2 + 1;
    },
    { passive: true },
  );
  const resize = () => {
    const w = host.clientWidth,
      h = host.clientHeight;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(host);
  resize();

  let visible = true,
    raf = 0;
  const clock = new THREE.Clock();
  const frame = () => {
    const t = clock.getElapsedTime();
    meshes.forEach((m) => {
      const d = m.userData;
      m.position.y = d.y + Math.sin(t * d.speed + d.phase) * 0.25;
      m.rotation.z += 0.004 * d.speed;
      m.rotation.x = Math.sin(t * 0.5 + d.phase) * 0.35;
      m.rotation.y = Math.cos(t * 0.4 + d.phase) * 0.45;
    });
    bubble.position.y = 0.6 + Math.sin(t * 0.8) * 0.3;
    camera.position.x += (pointer.x * 0.8 - camera.position.x) * 0.04;
    camera.position.y += (pointer.y * 0.6 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    if (visible) raf = requestAnimationFrame(frame);
  };
  new IntersectionObserver(([e]) => {
    const was = visible;
    visible = e.isIntersecting;
    if (visible && !was) frame();
    if (!visible) cancelAnimationFrame(raf);
  }).observe(host);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    visible = false;
    renderer.render(scene, camera);
  } else frame();
}
