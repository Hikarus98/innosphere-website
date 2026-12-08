import * as THREE from 'three';

function createBrushedMetalBumpTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 2) {
    const v = 112 + Math.floor(Math.random() * 32);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, size, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

function createPlanetTexture(baseHex, bandHex, accentHex) {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, baseHex);
  grad.addColorStop(0.32, bandHex);
  grad.addColorStop(0.52, accentHex);
  grad.addColorStop(0.74, bandHex);
  grad.addColorStop(1, baseHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 48; i += 1) {
    const y = Math.random() * height;
    const h = 2 + Math.random() * 10;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(0, y, width, h);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Builds realistic, multi-part 3D mechanical/architectural/scientific assemblies
 * across 3 depth-separated parallax layers for all 5 ResearchVerse scenes.
 */
export class ParallaxLayers {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.isMobile = options.isMobile ?? false;
    this.reducedMotion = options.reducedMotion ?? false;
    this.preset = options.preset ?? 'observatory';

    this.bgGroup = new THREE.Group();
    this.midGroup = new THREE.Group();
    this.fgGroup = new THREE.Group();
    this.animatedObjects = [];
    this.metalBump = createBrushedMetalBumpTexture();

    this.scene.add(this.bgGroup, this.midGroup, this.fgGroup);
    this._buildPreset(this.preset);
  }

  setPreset(nextPreset) {
    if (nextPreset === this.preset) return;
    this.preset = nextPreset;
    this._clearGroups();
    this._buildPreset(nextPreset);
  }

  _clearGroups() {
    [this.bgGroup, this.midGroup, this.fgGroup].forEach((group) => {
      while (group.children.length > 0) {
        group.remove(group.children[0]);
      }
    });
    this.animatedObjects = [];
  }

  _sharedMaterials() {
    return {
      brushedGold: new THREE.MeshStandardMaterial({
        color: '#eab308',
        metalness: 0.9,
        roughness: 0.22,
        bumpMap: this.metalBump,
        bumpScale: 0.015,
        envMapIntensity: 1.5,
      }),
      brushedTitanium: new THREE.MeshStandardMaterial({
        color: '#cbd5e1',
        metalness: 0.92,
        roughness: 0.24,
        bumpMap: this.metalBump,
        bumpScale: 0.012,
        envMapIntensity: 1.4,
      }),
      obsidianGlass: new THREE.MeshPhysicalMaterial({
        color: '#0f172a',
        metalness: 0.4,
        roughness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.7,
      }),
      crystalLens: new THREE.MeshPhysicalMaterial({
        color: '#e0f2fe',
        emissive: '#0284c7',
        emissiveIntensity: 0.22,
        metalness: 0.05,
        roughness: 0.04,
        transmission: this.isMobile ? 0 : 0.78,
        thickness: 1.6,
        ior: 1.52,
        transparent: true,
        opacity: 0.92,
      }),
      classicalMarble: new THREE.MeshStandardMaterial({
        color: '#d6c3a5',
        roughness: 0.65,
        metalness: 0.05,
        bumpMap: this.metalBump,
        bumpScale: 0.02,
      }),
      cyanEnergy: new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0ea5e9',
        emissiveIntensity: 1.35,
        roughness: 0.2,
        metalness: 0.5,
      }),
      violetEnergy: new THREE.MeshStandardMaterial({
        color: '#c084fc',
        emissive: '#7c3aed',
        emissiveIntensity: 1.25,
        roughness: 0.2,
        metalness: 0.6,
      }),
    };
  }

  _buildPreset(preset) {
    const mats = this._sharedMaterials();
    if (preset === 'neural') {
      this._buildNeuralLattice(mats);
      return;
    }
    if (preset === 'corridor') {
      this._buildMuseumCorridor(mats);
      return;
    }
    if (preset === 'warp') {
      this._buildWarpTunnel(mats);
      return;
    }
    this._buildObservatory(mats);
  }

  _buildObservatory(mats) {
    // LAYER 1: Distant Textured Planet with Atmospheric Rings
    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(8.8, this.isMobile ? 28 : 48, this.isMobile ? 20 : 36),
      new THREE.MeshStandardMaterial({
        map: createPlanetTexture('#0f172a', '#1d4ed8', '#38bdf8'),
        roughness: 0.68,
        metalness: 0.14,
      })
    );
    planet.position.set(11.5, -3.5, -18);
    const planetRing = new THREE.Mesh(
      new THREE.RingGeometry(11.0, 14.5, 64),
      new THREE.MeshStandardMaterial({
        color: '#7dd3fc',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.28,
        roughness: 0.5,
      })
    );
    planetRing.position.copy(planet.position);
    planetRing.rotation.set(Math.PI * 0.42, 0.2, 0.15);
    this.bgGroup.add(planet, planetRing);
    this.animatedObjects.push({ mesh: planet, speedY: 0.025 });

    // SCENE 1 (HERO, z ~ 6): Precision Armillary Gyroscope & Optical Lens Assembly
    const heroAssembly = new THREE.Group();
    heroAssembly.position.set(3.8, 0.35, 6.2);

    const lensSphere = new THREE.Mesh(new THREE.SphereGeometry(0.88, 36, 28), mats.crystalLens);
    const innerCollar = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.045, 16, 64), mats.brushedGold);
    const gimbalRingA = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.055, 16, 72), mats.brushedGold);
    const gimbalRingB = new THREE.Mesh(new THREE.TorusGeometry(2.22, 0.065, 16, 72), mats.brushedTitanium);
    const meridianRing = new THREE.Mesh(new THREE.TorusGeometry(2.58, 0.04, 14, 72), mats.obsidianGlass);

    // Axis pins connecting the gimbals realistically
    const pinGeo = new THREE.CylinderGeometry(0.04, 0.04, 5.15, 12);
    const axisPin = new THREE.Mesh(pinGeo, mats.brushedTitanium);
    axisPin.rotation.z = Math.PI / 6;

    // 8 calibration rivets around the outer ring
    const rivetGeo = new THREE.SphereGeometry(0.065, 10, 10);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const rivet = new THREE.Mesh(rivetGeo, mats.brushedGold);
      rivet.position.set(Math.cos(a) * 2.22, Math.sin(a) * 2.22, 0);
      gimbalRingB.add(rivet);
    }

    gimbalRingA.rotation.x = Math.PI / 3;
    gimbalRingB.rotation.y = Math.PI / 5;
    meridianRing.rotation.x = -Math.PI / 5;

    heroAssembly.add(lensSphere, innerCollar, gimbalRingA, gimbalRingB, meridianRing, axisPin);
    this.fgGroup.add(heroAssembly);
    this.animatedObjects.push({ mesh: gimbalRingA, speedY: 0.24, speedX: 0.1 });
    this.animatedObjects.push({ mesh: gimbalRingB, speedY: -0.16, speedZ: 0.08 });
    this.animatedObjects.push({ mesh: innerCollar, speedX: 0.3, speedZ: 0.14 });

    // SCENE 2 (THE PAST, z ~ -16.5): Classical Colonnade & Mechanical Brass Orrery
    const colShaftGeo = new THREE.CylinderGeometry(0.42, 0.5, 6.8, 20);
    const colBaseGeo = new THREE.BoxGeometry(1.35, 0.45, 1.35);
    [-6.6, 6.6].forEach((xPos) => {
      const shaft = new THREE.Mesh(colShaftGeo, mats.classicalMarble);
      shaft.position.set(xPos, -1.0, -19.5);
      const base = new THREE.Mesh(colBaseGeo, mats.classicalMarble);
      base.position.set(xPos, -4.5, -19.5);
      const cap = new THREE.Mesh(colBaseGeo, mats.classicalMarble);
      cap.position.set(xPos, 2.55, -19.5);
      this.midGroup.add(shaft, base, cap);
    });

    const orrery = new THREE.Group();
    orrery.position.set(-3.4, 0.45, -16.2);
    const sunCore = new THREE.Mesh(new THREE.SphereGeometry(0.55, 28, 20), mats.brushedGold);
    const orbitTrack1 = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.028, 12, 64), mats.brushedGold);
    const orbitTrack2 = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.032, 12, 64), mats.brushedTitanium);
    orbitTrack1.rotation.x = Math.PI * 0.44;
    orbitTrack2.rotation.x = Math.PI * 0.4;

    const planetA = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), mats.obsidianGlass);
    planetA.position.set(1.25, 0, 0);
    orbitTrack1.add(planetA);

    const planetB = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 18), mats.crystalLens);
    planetB.position.set(-1.9, 0, 0);
    orbitTrack2.add(planetB);

    orrery.add(sunCore, orbitTrack1, orbitTrack2);
    this.fgGroup.add(orrery);
    this.animatedObjects.push({ mesh: orbitTrack1, speedZ: 0.35 });
    this.animatedObjects.push({ mesh: orbitTrack2, speedZ: -0.22 });

    // SCENE 3 (THE PRESENT, z ~ -42.5): Quantum Processor Cryostat Chandelier
    const cryostat = new THREE.Group();
    cryostat.position.set(3.4, 0.55, -42.5);
    const tierRadii = [1.4, 1.15, 0.9, 0.65];
    tierRadii.forEach((r, idx) => {
      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, 0.07, 32),
        idx % 2 === 0 ? mats.brushedGold : mats.brushedTitanium
      );
      plate.position.y = 1.1 - idx * 0.68;
      cryostat.add(plate);
    });
    // Coaxial vertical cryo rods
    const rodGeo = new THREE.CylinderGeometry(0.03, 0.03, 2.2, 10);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const rod = new THREE.Mesh(rodGeo, mats.brushedTitanium);
      rod.position.set(Math.cos(a) * 0.58, 0.1, Math.sin(a) * 0.58);
      cryostat.add(rod);
    }
    const cryoCore = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), mats.cyanEnergy);
    cryoCore.position.y = -1.15;
    cryostat.add(cryoCore);
    this.fgGroup.add(cryostat);
    this.animatedObjects.push({ mesh: cryostat, speedY: 0.22 });

    // SCENE 4 (THE FUTURE, z ~ -68.5): Orbital Ring Habitat & Fusion Containment Core
    const habitat = new THREE.Group();
    habitat.position.set(-3.2, 0.6, -68.5);
    const habWheel = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.18, 16, 64), mats.brushedTitanium);
    const habViewport = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.06, 12, 64), mats.cyanEnergy);
    const fusionCore = new THREE.Mesh(new THREE.SphereGeometry(0.58, 28, 20), mats.violetEnergy);
    const spokeGeo = new THREE.CylinderGeometry(0.04, 0.04, 3.6, 10);
    const spokeA = new THREE.Mesh(spokeGeo, mats.obsidianGlass);
    const spokeB = new THREE.Mesh(spokeGeo, mats.obsidianGlass);
    spokeB.rotation.z = Math.PI / 2;
    habitat.add(habWheel, habViewport, fusionCore, spokeA, spokeB);
    habitat.rotation.x = Math.PI * 0.22;
    this.fgGroup.add(habitat);
    this.animatedObjects.push({ mesh: habitat, speedZ: 0.18, speedY: 0.12 });

    // SCENE 5 (SPECIAL RESEARCH, z ~ -96): Multi-Lens Optical Prism Chamber
    const chamber = new THREE.Group();
    chamber.position.set(0, 0.6, -96);
    const prism = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.2, 6), mats.crystalLens);
    const calRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.055, 16, 72), mats.brushedTitanium);
    const calRing2 = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.04, 16, 72), mats.cyanEnergy);
    calRing1.rotation.x = Math.PI * 0.36;
    calRing2.rotation.y = Math.PI * 0.34;
    chamber.add(prism, calRing1, calRing2);
    this.fgGroup.add(chamber);
    this.animatedObjects.push({ mesh: prism, speedY: 0.28, speedX: 0.1 });
    this.animatedObjects.push({ mesh: calRing1, speedZ: 0.2 });
    this.animatedObjects.push({ mesh: calRing2, speedX: -0.18 });
  }

  _buildNeuralLattice(mats) {
    const nodeGeo = new THREE.SphereGeometry(0.24, 16, 16);
    const lineMat = new THREE.LineBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.42,
    });
    const nodeCount = this.isMobile ? 28 : 48;
    const nodes = [];

    for (let i = 0; i < nodeCount; i += 1) {
      const mesh = new THREE.Mesh(nodeGeo, i % 3 === 0 ? mats.violetEnergy : mats.cyanEnergy);
      mesh.position.set(
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 10,
        10 - (i / nodeCount) * 116
      );
      nodes.push(mesh.position);
      this.fgGroup.add(mesh);
      this.animatedObjects.push({ mesh, speedY: 0.4 });
    }

    const linePositions = [];
    for (let i = 0; i < nodes.length - 1; i += 1) {
      linePositions.push(nodes[i].x, nodes[i].y, nodes[i].z);
      linePositions.push(nodes[i + 1].x, nodes[i + 1].y, nodes[i + 1].z);
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const web = new THREE.LineSegments(lineGeo, lineMat);
    this.midGroup.add(web);
  }

  _buildMuseumCorridor(mats) {
    const colGeo = new THREE.CylinderGeometry(0.45, 0.55, 7.6, 18);
    const neonArchGeo = new THREE.TorusGeometry(6.5, 0.08, 12, 64, Math.PI);

    for (let i = 0; i < 10; i += 1) {
      const z = 8 - i * 12;
      const mat = i < 4 ? mats.classicalMarble : i < 7 ? mats.brushedTitanium : mats.obsidianGlass;
      const leftCol = new THREE.Mesh(colGeo, mat);
      leftCol.position.set(-6.4, -0.6, z);
      const rightCol = new THREE.Mesh(colGeo, mat);
      rightCol.position.set(6.4, -0.6, z);
      this.midGroup.add(leftCol, rightCol);

      const arch = new THREE.Mesh(neonArchGeo, i < 4 ? mats.brushedGold : mats.cyanEnergy);
      arch.position.set(0, 2.8, z);
      this.bgGroup.add(arch);
    }
  }

  _buildWarpTunnel(mats) {
    const ringGeo = new THREE.TorusGeometry(5.8, 0.06, 14, 72);
    for (let i = 0; i < 16; i += 1) {
      const z = 10 - i * 7.5;
      const mat = i % 2 === 0 ? mats.cyanEnergy : mats.violetEnergy;
      const ring = new THREE.Mesh(ringGeo, mat);
      ring.position.set(0, 0.4, z);
      ring.rotation.z = i * 0.25;
      this.midGroup.add(ring);
      this.animatedObjects.push({ mesh: ring, speedZ: i % 2 === 0 ? 0.25 : -0.22 });
    }
  }

  update(elapsed, pointerX = 0, pointerY = 0) {
    this.bgGroup.position.x = pointerX * 0.35;
    this.bgGroup.position.y = -pointerY * 0.2;

    this.midGroup.position.x = pointerX * 0.8;
    this.midGroup.position.y = -pointerY * 0.45;

    this.fgGroup.position.x = pointerX * 1.4;
    this.fgGroup.position.y = -pointerY * 0.75;

    if (this.reducedMotion) return;

    for (const item of this.animatedObjects) {
      if (item.speedY) item.mesh.rotation.y = elapsed * item.speedY;
      if (item.speedX) item.mesh.rotation.x = elapsed * item.speedX;
      if (item.speedZ) item.mesh.rotation.z = elapsed * item.speedZ;
    }
  }
}
