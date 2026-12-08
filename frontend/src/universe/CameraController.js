import * as THREE from 'three';

/**
 * Controls the 3D museum camera along the Z-corridor with smooth inertia and pointer parallax.
 */
export class CameraController {
  constructor(options = {}) {
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    this.camera = new THREE.PerspectiveCamera(52, aspect, 0.1, 240);
    this.startZ = options.startZ ?? 18;
    this.endZ = options.endZ ?? -102;
    this.targetZ = this.startZ;
    this.currentZ = this.startZ;

    this.pointerX = 0;
    this.pointerY = 0;
    this.currentPointerX = 0;
    this.currentPointerY = 0;
    this.reducedMotion = options.reducedMotion ?? false;

    this.camera.position.set(0, 0.6, this.startZ);
  }

  setScrollProgress(progress) {
    const clamped = Math.max(0, Math.min(1, progress));
    this.targetZ = THREE.MathUtils.lerp(this.startZ, this.endZ, clamped);
  }

  setPointer(normX, normY) {
    this.pointerX = Math.max(-1, Math.min(1, normX));
    this.pointerY = Math.max(-1, Math.min(1, normY));
  }

  update(elapsed) {
    const damping = this.reducedMotion ? 1 : 0.08;
    this.currentZ = THREE.MathUtils.lerp(this.currentZ, this.targetZ, damping);
    this.currentPointerX = THREE.MathUtils.lerp(this.currentPointerX, this.pointerX, 0.06);
    this.currentPointerY = THREE.MathUtils.lerp(this.currentPointerY, this.pointerY, 0.06);

    const idleSwayX = this.reducedMotion ? 0 : Math.sin(elapsed * 0.35) * 0.18;
    const idleSwayY = this.reducedMotion ? 0 : Math.cos(elapsed * 0.28) * 0.12;

    this.camera.position.x = this.currentPointerX * 1.15 + idleSwayX;
    this.camera.position.y = 0.6 - this.currentPointerY * 0.65 + idleSwayY;
    this.camera.position.z = this.currentZ;

    this.camera.lookAt(
      this.currentPointerX * 0.35,
      0.35 - this.currentPointerY * 0.2,
      this.currentZ - 18
    );
  }
}
