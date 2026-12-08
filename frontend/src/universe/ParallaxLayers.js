import * as THREE from 'three';

/**
 * Builds the 3 depth-separated parallax layers (Background, Midground, Foreground)
 * across the 5 ResearchVerse scenes along the Z-axis.
 */
export class ParallaxLayers {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.isMobile = options.isMobile ?? false;
    this.reducedMotion = options.reducedMotion ?? false;

    this.bgGroup = new THREE.Group();
    this.midGroup = new THREE.Group();
    this.fgGroup = new THREE.Group();
    this.animatedObjects = [];

    this.scene.add(this.bgGroup, this.midGroup, this.fgGroup);
    this._buildZones();
  }

  _buildZones() {
    // Shared materials (reused across meshes for performance)
    const wireCyan = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.55,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#93c5fd',
      metalness: 0.25,
      roughness: 0.12,
      transmission: this.isMobile ? 0 : 0.55,
      transparent: true,
      opacity: 0.78,
    });
    const goldStoneMat = new THREE.MeshStandardMaterial({
      color: '#d97706',
      emissive: '#78350f',
      emissiveIntensity: 0.35,
      roughness: 0.65,
      metalness: 0.25,
    });
    const violetMetalMat = new THREE.MeshStandardMaterial({
      color: '#a855f7',
      emissive: '#6d28d9',
      emissiveIntensity: 0.65,
      metalness: 0.65,
      roughness: 0.25,
    });
    const darkHorizonMat = new THREE.MeshBasicMaterial({
      color: '#0b1536',
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });

    // LAYER 1: BACKGROUND — Distant atmospheric horizon arches & mountain silhouettes
    const horizonGeo = new THREE.TorusGeometry(22, 0.22, 8, 64);
    [-12, -38, -64, -90, -114].forEach((zPos, idx) => {
      const arch = new THREE.Mesh(horizonGeo, darkHorizonMat);
      arch.position.set(0, -3 + (idx % 2) * 1.4, zPos);
      arch.rotation.x = Math.PI * 0.08;
      this.bgGroup.add(arch);
    });

    // SCENE 1 (HERO, z ~ 6): Glowing central ResearchVerse artifact + orbital rings
    const heroCore = new THREE.Mesh(new THREE.OctahedronGeometry(1.75, 1), glassMat);
    heroCore.position.set(3.4, 0.4, 6.5);
    const heroRing = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.045, 12, 64), wireCyan);
    heroRing.position.copy(heroCore.position);
    heroRing.rotation.x = Math.PI / 3;
    this.fgGroup.add(heroCore, heroRing);
    this.animatedObjects.push({ mesh: heroCore, speedY: 0.35, speedX: 0.14 });
    this.animatedObjects.push({ mesh: heroRing, speedY: -0.22, speedZ: 0.18 });

    // SCENE 2 (THE PAST, z ~ -18): Classical columns & golden astrolabe sphere
    const colGeo = new THREE.CylinderGeometry(0.45, 0.55, 6.5, 12);
    [-6.5, 6.5].forEach((xPos) => {
      const col = new THREE.Mesh(colGeo, goldStoneMat);
      col.position.set(xPos, -1.2, -19);
      this.midGroup.add(col);
    });
    const astrolabe = new THREE.Mesh(new THREE.IcosahedronGeometry(1.45, 0), goldStoneMat);
    astrolabe.position.set(-3.2, 0.6, -16);
    const astrolabeRing = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.05, 10, 48), goldStoneMat);
    astrolabeRing.position.copy(astrolabe.position);
    astrolabeRing.rotation.y = Math.PI / 4;
    this.fgGroup.add(astrolabe, astrolabeRing);
    this.animatedObjects.push({ mesh: astrolabe, speedY: 0.25, speedX: 0.1 });
    this.animatedObjects.push({ mesh: astrolabeRing, speedZ: 0.2, speedX: 0.15 });

    // SCENE 3 (THE PRESENT, z ~ -44): AI lattice & laboratory data prism
    const labFrame = new THREE.Mesh(new THREE.BoxGeometry(5.8, 4.2, 0.2), wireCyan);
    labFrame.position.set(5.2, 0.2, -46);
    this.midGroup.add(labFrame);
    const aiCore = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5, 0), wireCyan);
    aiCore.position.set(3.1, 0.5, -42);
    this.fgGroup.add(aiCore);
    this.animatedObjects.push({ mesh: aiCore, speedY: 0.42, speedX: 0.2 });

    // SCENE 4 (THE FUTURE, z ~ -70): Futuristic monoliths & violet energy torus knot
    const monolithGeo = new THREE.BoxGeometry(0.9, 7.5, 0.9);
    [-6.8, 6.8].forEach((xPos, i) => {
      const monolith = new THREE.Mesh(monolithGeo, violetMetalMat);
      monolith.position.set(xPos, -0.8, -72 - i * 2);
      this.midGroup.add(monolith);
    });
    const futureKnot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.25, 0.34, this.isMobile ? 48 : 84, 14),
      violetMetalMat
    );
    futureKnot.position.set(-3.1, 0.7, -68);
    this.fgGroup.add(futureKnot);
    this.animatedObjects.push({ mesh: futureKnot, speedY: 0.3, speedZ: 0.22 });

    // SCENE 5 (SPECIAL RESEARCH, z ~ -96): Cosmic quantum prism & twin orbital rings
    const specialPrism = new THREE.Mesh(new THREE.OctahedronGeometry(1.85, 2), glassMat);
    specialPrism.position.set(0, 0.7, -96);
    const specialRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.05, 12, 72), wireCyan);
    specialRing.position.copy(specialPrism.position);
    specialRing.rotation.x = Math.PI * 0.42;
    this.fgGroup.add(specialPrism, specialRing);
    this.animatedObjects.push({ mesh: specialPrism, speedY: 0.28, speedX: 0.12 });
    this.animatedObjects.push({ mesh: specialRing, speedY: -0.32, speedZ: 0.16 });
  }

  update(elapsed, pointerX = 0, pointerY = 0) {
    // Distinct parallax speeds across the 3 depth layers
    this.bgGroup.position.x = pointerX * 0.35;
    this.bgGroup.position.y = -pointerY * 0.2;

    this.midGroup.position.x = pointerX * 0.75;
    this.midGroup.position.y = -pointerY * 0.45;

    this.fgGroup.position.x = pointerX * 1.25;
    this.fgGroup.position.y = -pointerY * 0.7;

    if (this.reducedMotion) return;

    for (const item of this.animatedObjects) {
      if (item.speedY) item.mesh.rotation.y = elapsed * item.speedY;
      if (item.speedX) item.mesh.rotation.x = elapsed * item.speedX;
      if (item.speedZ) item.mesh.rotation.z = elapsed * item.speedZ;
    }
  }
}
