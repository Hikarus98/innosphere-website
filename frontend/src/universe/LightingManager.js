import * as THREE from 'three';

const ZONE_PALETTES = [
  { progress: 0.0, fog: '#04091a', key: '#38bdf8', fill: '#7c3aed', ambient: '#1e3a8a' },
  { progress: 0.25, fog: '#17100a', key: '#f59e0b', fill: '#fde68a', ambient: '#78350f' },
  { progress: 0.52, fog: '#041229', key: '#38bdf8', fill: '#2563eb', ambient: '#0f294d' },
  { progress: 0.78, fog: '#110826', key: '#a855f7', fill: '#38bdf8', ambient: '#3b0764' },
  { progress: 1.0, fog: '#050c24', key: '#22d3ee', fill: '#c084fc', ambient: '#1e1b4b' },
];

/**
 * Manages atmospheric lighting & fog color transitions across ResearchVerse eras.
 */
export class LightingManager {
  constructor(scene) {
    this.scene = scene;
    this.ambient = new THREE.AmbientLight('#1e3a8a', 0.9);
    this.hemisphere = new THREE.HemisphereLight('#93c5fd', '#030712', 0.85);

    this.keyLight = new THREE.DirectionalLight('#38bdf8', 2.1);
    this.keyLight.position.set(8, 12, 14);

    this.fillLight = new THREE.PointLight('#7c3aed', 3.2, 65, 1.4);
    this.fillLight.position.set(-8, 3, 4);

    this.scene.add(this.ambient, this.hemisphere, this.keyLight, this.fillLight);

    this._cFog = new THREE.Color();
    this._cKey = new THREE.Color();
    this._cFill = new THREE.Color();
    this._cAmb = new THREE.Color();
    this._targetColor = new THREE.Color();
  }

  update(scrollProgress, cameraZ) {
    let lower = ZONE_PALETTES[0];
    let upper = ZONE_PALETTES[ZONE_PALETTES.length - 1];

    for (let i = 0; i < ZONE_PALETTES.length - 1; i += 1) {
      if (scrollProgress >= ZONE_PALETTES[i].progress && scrollProgress <= ZONE_PALETTES[i + 1].progress) {
        lower = ZONE_PALETTES[i];
        upper = ZONE_PALETTES[i + 1];
        break;
      }
    }

    const span = Math.max(upper.progress - lower.progress, 0.0001);
    const t = Math.max(0, Math.min(1, (scrollProgress - lower.progress) / span));

    this._cFog.set(lower.fog).lerp(this._targetColor.set(upper.fog), t);
    this._cKey.set(lower.key).lerp(this._targetColor.set(upper.key), t);
    this._cFill.set(lower.fill).lerp(this._targetColor.set(upper.fill), t);
    this._cAmb.set(lower.ambient).lerp(this._targetColor.set(upper.ambient), t);

    if (this.scene.fog) {
      this.scene.fog.color.copy(this._cFog);
    }
    if (this.scene.background) {
      this.scene.background.copy(this._cFog);
    }
    this.keyLight.color.copy(this._cKey);
    this.fillLight.color.copy(this._cFill);
    this.ambient.color.copy(this._cAmb);

    this.keyLight.position.z = cameraZ + 10;
    this.fillLight.position.z = cameraZ - 8;
  }
}
