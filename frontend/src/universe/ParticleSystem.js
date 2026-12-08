import * as THREE from 'three';

/**
 * GPU-friendly floating particle & starfield system distributed along the 2.5D Z-corridor.
 */
export class ParticleSystem {
  constructor(scene, options = {}) {
    this.isMobile = options.isMobile ?? false;
    this.reducedMotion = options.reducedMotion ?? false;

    const count = this.isMobile ? 420 : 1200;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#38bdf8'),
      new THREE.Color('#818cf8'),
      new THREE.Color('#c084fc'),
      new THREE.Color('#fde68a'),
      new THREE.Color('#e0f2fe'),
    ];

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 56;
      positions[i3 + 1] = (Math.random() - 0.5) * 28;
      positions[i3 + 2] = 24 - Math.random() * 145;

      const color = palette[i % palette.length];
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: this.isMobile ? 0.14 : 0.17,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geometry, material);
    scene.add(this.points);
  }

  update(elapsed) {
    if (this.reducedMotion) return;
    this.points.rotation.z = elapsed * 0.012;
    this.points.position.y = Math.sin(elapsed * 0.22) * 0.35;
  }
}
