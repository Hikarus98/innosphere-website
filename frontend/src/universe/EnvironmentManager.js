import { CameraController } from './CameraController';
import { LightingManager } from './LightingManager';
import { ParallaxLayers } from './ParallaxLayers';
import { ParticleSystem } from './ParticleSystem';

/**
 * Coordinates the 3D scene subsystems (Camera, Lighting, ParallaxLayers, Particles).
 */
export class EnvironmentManager {
  constructor(sceneManager, options = {}) {
    this.sceneManager = sceneManager;
    this.reducedMotion = sceneManager.reducedMotion;
    this.isMobile = sceneManager.isMobile;

    this.cameraController = new CameraController({
      reducedMotion: this.reducedMotion,
      startZ: options.startZ ?? 18,
      endZ: options.endZ ?? -102,
    });

    this.lightingManager = new LightingManager(sceneManager.scene);
    this.particleSystem = new ParticleSystem(sceneManager.scene, {
      isMobile: this.isMobile,
      reducedMotion: this.reducedMotion,
    });
    this.parallaxLayers = new ParallaxLayers(sceneManager.scene, {
      isMobile: this.isMobile,
      reducedMotion: this.reducedMotion,
      preset: options.preset ?? 'observatory',
    });

    this.scrollProgress = 0;
    this.pointerX = 0;
    this.pointerY = 0;

    sceneManager.setCamera(this.cameraController.camera);
    sceneManager.onUpdate((elapsed) => this.update(elapsed));
  }

  setScrollProgress(progress) {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
    this.cameraController.setScrollProgress(this.scrollProgress);
  }

  setPreset(preset) {
    this.parallaxLayers.setPreset(preset);
  }

  setPointer(normX, normY) {
    this.pointerX = normX;
    this.pointerY = normY;
    this.cameraController.setPointer(normX, normY);
  }

  update(elapsed) {
    this.cameraController.update(elapsed);
    this.lightingManager.update(this.scrollProgress, this.cameraController.currentZ);
    this.particleSystem.update(elapsed);
    this.parallaxLayers.update(elapsed, this.pointerX, this.pointerY);
  }
}
