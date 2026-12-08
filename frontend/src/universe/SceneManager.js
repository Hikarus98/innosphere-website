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
 * Generates a procedural HDR-like studio environment texture for realistic PBR reflections
 * on glass, brushed gold, titanium, and obsidian materials.
 */
function createProceduralEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#060d24');

  const keyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 14),
    new THREE.MeshBasicMaterial({ color: '#7dd3fc', side: THREE.DoubleSide })
  );
  keyPanel.position.set(12, 10, 12);
  keyPanel.lookAt(0, 0, 0);

  const warmPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 12),
    new THREE.MeshBasicMaterial({ color: '#fbbf24', side: THREE.DoubleSide })
  );
  warmPanel.position.set(-14, 4, -8);
  warmPanel.lookAt(0, 0, 0);

  const violetPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 12),
    new THREE.MeshBasicMaterial({ color: '#a855f7', side: THREE.DoubleSide })
  );
  violetPanel.position.set(0, -10, -10);
  violetPanel.lookAt(0, 0, 0);

  envScene.add(keyPanel, warmPanel, violetPanel);
  const renderTarget = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  keyPanel.geometry.dispose();
  keyPanel.material.dispose();
  warmPanel.geometry.dispose();
  warmPanel.material.dispose();
  violetPanel.geometry.dispose();
  violetPanel.material.dispose();

  return renderTarget;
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
    this.hasVideoBackdrop = options.hasVideoBackdrop ?? false;
    this.scene.background = this.hasVideoBackdrop ? null : new THREE.Color('#030712');
    this.scene.fog = new THREE.FogExp2('#030712', this.hasVideoBackdrop ? 0.009 : 0.015);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !this.isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });

    const maxDpr = this.isMobile ? 1.5 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.setClearColor('#030712', this.hasVideoBackdrop ? 0 : 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.envTarget = createProceduralEnvironment(this.renderer);
    this.scene.environment = this.envTarget.texture;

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

  setVideoBackdrop(hasVideo) {
    this.hasVideoBackdrop = hasVideo;
    this.scene.background = hasVideo ? null : new THREE.Color('#030712');
    if (this.scene.fog) {
      this.scene.fog.density = hasVideo ? 0.009 : 0.015;
    }
    this.renderer.setClearColor('#030712', hasVideo ? 0 : 1);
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

    if (this.envTarget) {
      this.envTarget.dispose();
    }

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
