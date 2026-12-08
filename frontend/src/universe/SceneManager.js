import * as THREE from 'three';

/**
 * Checks whether WebGL is available in the current browser context.
 */
export function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Core Three.js renderer, scene, resize, and lifecycle manager.
 */
export class SceneManager {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.isMobile = options.isMobile ?? window.innerWidth < 768;
    this.reducedMotion =
      options.reducedMotion ??
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#030712');
    this.scene.fog = new THREE.FogExp2('#030712', 0.018);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !this.isMobile,
      alpha: false,
      powerPreference: 'high-performance',
    });

    const maxDpr = this.isMobile ? 1.5 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.clock = new THREE.Clock();
    this.rafId = null;
    this.isRunning = false;
    this.updateCallback = null;
    this.camera = null;

    this.handleResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.handleResize, { passive: true });
  }

  setCamera(camera) {
    this.camera = camera;
    this.handleResize();
  }

  onUpdate(callback) {
    this.updateCallback = callback;
  }

  handleResize() {
    if (!this.renderer || !this.camera) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.isMobile = width < 768;
    const maxDpr = this.isMobile ? 1.5 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / Math.max(height, 1);
    this.camera.updateProjectionMatrix();
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.clock.start();

    const tick = () => {
      if (!this.isRunning) return;
      const elapsed = this.clock.getElapsedTime();
      const delta = Math.min(this.clock.getDelta(), 0.05);
      if (this.updateCallback) {
        this.updateCallback(elapsed, delta);
      }
      if (this.camera) {
        this.renderer.render(this.scene, this.camera);
      }
      if (!this.reducedMotion) {
        this.rafId = window.requestAnimationFrame(tick);
      }
    };

    tick();
  }

  renderOnce() {
    if (this.camera && this.renderer) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  stop() {
    this.isRunning = false;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  dispose() {
    this.stop();
    window.removeEventListener('resize', this.handleResize);

    this.scene.traverse((obj) => {
      if (obj.geometry) {
        obj.geometry.dispose();
      }
      if (obj.material) {
        const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
        materials.forEach((mat) => {
          if (mat.map) mat.map.dispose();
          mat.dispose();
        });
      }
    });

    this.renderer.dispose();
  }
}
