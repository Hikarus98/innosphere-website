import * as THREE from 'three';

/**
 * Generates a soft circular glowing star/bokeh sprite texture so particles
 * render as realistic luminous points rather than sharp squares.
 */
function createGlowSpriteTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.2, 'rgba(224, 242, 254, 0.85)');
  grad.addColorStop(0.5, 'rgba(125, 211, 252, 0.25)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a soft volumetric nebula cloud texture for atmospheric depth.
 */
function createNebulaCloudTexture(innerColor, outerColor) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.45, outerColor);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Realistic multi-layered starfield, drifting research motes, and volumetric nebula clouds.
 */
export class ParticleSystem {
  constructor(scene, options = {}) {
    this.isMobile = options.isMobile ?? false;
    this.reducedMotion = options.reducedMotion ?? false;
    this.group = new THREE.Group();
    this.clouds = [];

    const starTexture = createGlowSpriteTexture();
    const count = this.isMobile ? 550 : 1600;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#e0f2fe'),
      new THREE.Color('#7dd3fc'),
      new THREE.Color('#a5b4fc'),
      new THREE.Color('#d8b4fe'),
      new THREE.Color('#fde68a'),
    ];

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      const radius = 3 + Math.random() * 28;
      const angle = Math.random() * Math.PI * 2;
      positions[i3] = Math.cos(angle) * radius;
      positions[i3 + 1] = Math.sin(angle) * radius * 0.58;
      positions[i3 + 2] = 26 - Math.random() * 150;

      const color = palette[i % palette.length];
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: this.isMobile ? 0.34 : 0.42,
      map: starTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geometry, material);
    this.group.add(this.points);

    // Volumetric nebula clouds distributed along the 5 eras
    const cloudConfigs = [
      { z: 0, x: -7, y: 3, scale: 26, inner: 'rgba(56, 189, 248, 0.16)', outer: 'rgba(124, 58, 237, 0.06)' },
      { z: -20, x: 8, y: 2, scale: 28, inner: 'rgba(245, 158, 11, 0.16)', outer: 'rgba(180, 83, 9, 0.05)' },
      { z: -46, x: -8, y: -1, scale: 30, inner: 'rgba(37, 99, 235, 0.18)', outer: 'rgba(56, 189, 248, 0.06)' },
      { z: -72, x: 7, y: 3, scale: 30, inner: 'rgba(168, 85, 247, 0.2)', outer: 'rgba(76, 29, 149, 0.07)' },
      { z: -98, x: 0, y: 1, scale: 34, inner: 'rgba(34, 211, 238, 0.18)', outer: 'rgba(168, 85, 247, 0.08)' },
    ];

    const cloudGeo = new THREE.PlaneGeometry(1, 1);
    cloudConfigs.forEach((cfg, idx) => {
      const mat = new THREE.MeshBasicMaterial({
        map: createNebulaCloudTexture(cfg.inner, cfg.outer),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(cloudGeo, mat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      mesh.scale.set(cfg.scale, cfg.scale * 0.72, 1);
      this.clouds.push({ mesh, baseX: cfg.x, speed: 0.12 + idx * 0.02 });
      this.group.add(mesh);
    });

    scene.add(this.group);
  }

  update(elapsed) {
    if (this.reducedMotion) return;
    this.points.rotation.z = elapsed * 0.008;
    this.points.position.y = Math.sin(elapsed * 0.18) * 0.25;

    for (const cloud of this.clouds) {
      cloud.mesh.position.x = cloud.baseX + Math.sin(elapsed * cloud.speed) * 1.2;
    }
  }
}
