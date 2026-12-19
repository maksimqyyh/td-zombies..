import * as THREE from 'three';
import { ZOMBIE_DEFINITIONS } from '../data/tdUnitsAndLuau';
import { UnitDefinition, ZombieTypeId } from '../types/td';

export interface TdTextureSet {
  camoMap: THREE.CanvasTexture;
  grassMap: THREE.CanvasTexture;
  roadMap: THREE.CanvasTexture;
  soldierFaceMap: THREE.CanvasTexture;
  zombieFaceMap: THREE.CanvasTexture;
  zombieLabelMaps: Record<ZombieTypeId, THREE.CanvasTexture>;
  hpGreenMat: THREE.MeshBasicMaterial;
  hpYellowMat: THREE.MeshBasicMaterial;
  hpRedMat: THREE.MeshBasicMaterial;
  getGeo: (key: string, factory: () => THREE.BufferGeometry) => THREE.BufferGeometry;
  getMat: <T extends THREE.Material>(key: string, factory: () => T) => T;
  dispose: () => void;
}

function createZombieLabelTexture(
  label: string,
  accentColor: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(4, 6, 248, 52);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 6, 248, 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 25px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 33);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createTdTextures(maxAnisotropy: number): TdTextureSet {
  // 1. High-detail MultiCam Military Fabric Texture (256x256)
  const camoCanvas = document.createElement('canvas');
  camoCanvas.width = 256;
  camoCanvas.height = 256;
  const cCtx = camoCanvas.getContext('2d')!;
  cCtx.fillStyle = '#4e5d42';
  cCtx.fillRect(0, 0, 256, 256);
  const patches = [
    { color: '#323f29', x: 34, y: 38, rx: 46, ry: 24, a: 0.3 },
    { color: '#6b754e', x: 148, y: 46, rx: 52, ry: 28, a: -0.2 },
    { color: '#273120', x: 192, y: 164, rx: 48, ry: 32, a: 0.5 },
    { color: '#787b56', x: 66, y: 174, rx: 42, ry: 26, a: -0.4 },
    { color: '#3b4a32', x: 126, y: 118, rx: 38, ry: 22, a: 0.15 },
    { color: '#5c543c', x: 210, y: 82, rx: 28, ry: 18, a: 0.7 },
    { color: '#2b3322', x: 22, y: 110, rx: 32, ry: 18, a: -0.5 },
  ];
  patches.forEach((p) => {
    cCtx.fillStyle = p.color;
    cCtx.beginPath();
    cCtx.ellipse(p.x, p.y, p.rx, p.ry, p.a, 0, Math.PI * 2);
    cCtx.fill();
  });
  // Subtle ripstop fabric weave
  cCtx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let y = 0; y < 256; y += 4) {
    cCtx.fillRect(0, y, 256, 1);
  }
  for (let x = 0; x < 256; x += 4) {
    cCtx.fillRect(x, 0, 1, 256);
  }
  const camoMap = new THREE.CanvasTexture(camoCanvas);
  camoMap.colorSpace = THREE.SRGBColorSpace;
  camoMap.wrapS = THREE.RepeatWrapping;
  camoMap.wrapT = THREE.RepeatWrapping;
  camoMap.anisotropy = maxAnisotropy;

  // 2. Lush Battlefield Grass Texture (512x512)
  const grassCanvas = document.createElement('canvas');
  grassCanvas.width = 512;
  grassCanvas.height = 512;
  const gCtx = grassCanvas.getContext('2d')!;
  gCtx.fillStyle = '#3b6838';
  gCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) {
    gCtx.fillStyle =
      i % 3 === 0
        ? 'rgba(54, 78, 42, 0.25)'
        : i % 3 === 1
        ? 'rgba(72, 118, 56, 0.22)'
        : 'rgba(88, 76, 48, 0.14)';
    gCtx.beginPath();
    gCtx.ellipse(
      (i * 137) % 512,
      (i * 211) % 512,
      26 + (i % 4) * 14,
      18 + (i % 3) * 10,
      i * 0.5,
      0,
      Math.PI * 2
    );
    gCtx.fill();
  }
  for (let i = 0; i < 2400; i++) {
    const x = (i * 179) % 512;
    const y = (i * 313) % 512;
    gCtx.fillStyle =
      i % 2 === 0 ? 'rgba(22, 48, 22, 0.28)' : 'rgba(136, 198, 98, 0.18)';
    gCtx.fillRect(x, y, 2, 6);
  }
  const grassMap = new THREE.CanvasTexture(grassCanvas);
  grassMap.colorSpace = THREE.SRGBColorSpace;
  grassMap.wrapS = THREE.RepeatWrapping;
  grassMap.wrapT = THREE.RepeatWrapping;
  grassMap.repeat.set(28, 22);
  grassMap.anisotropy = maxAnisotropy;

  // 3. Weathered Asphalt Road Texture (256x256)
  const roadCanvas = document.createElement('canvas');
  roadCanvas.width = 256;
  roadCanvas.height = 256;
  const rCtx = roadCanvas.getContext('2d')!;
  rCtx.fillStyle = '#2a2e35';
  rCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    rCtx.fillStyle =
      i % 3 === 0
        ? 'rgba(255,255,255,0.05)'
        : i % 3 === 1
        ? 'rgba(0,0,0,0.16)'
        : 'rgba(148,163,184,0.04)';
    rCtx.fillRect((i * 83) % 256, (i * 149) % 256, 2, 2);
  }
  const roadMap = new THREE.CanvasTexture(roadCanvas);
  roadMap.colorSpace = THREE.SRGBColorSpace;
  roadMap.wrapS = THREE.RepeatWrapping;
  roadMap.wrapT = THREE.RepeatWrapping;
  roadMap.anisotropy = maxAnisotropy;

  // 4. Detailed Soldier Face (256x256)
  const sFace = document.createElement('canvas');
  sFace.width = 256;
  sFace.height = 256;
  const sfCtx = sFace.getContext('2d')!;
  sfCtx.fillStyle = '#e8be8c';
  sfCtx.fillRect(0, 0, 256, 256);
  // Subtle jaw & cheek shading
  sfCtx.fillStyle = 'rgba(145, 96, 58, 0.16)';
  sfCtx.fillRect(0, 175, 256, 81);
  // Eyebrows
  sfCtx.fillStyle = '#1f2937';
  sfCtx.fillRect(64, 92, 38, 11);
  sfCtx.fillRect(154, 92, 38, 11);
  // Eyes
  sfCtx.fillStyle = '#f8fafc';
  sfCtx.fillRect(68, 108, 30, 16);
  sfCtx.fillRect(158, 108, 30, 16);
  sfCtx.fillStyle = '#0f172a';
  sfCtx.beginPath();
  sfCtx.arc(83, 116, 7.5, 0, Math.PI * 2);
  sfCtx.arc(173, 116, 7.5, 0, Math.PI * 2);
  sfCtx.fill();
  // Tactical camo face paint stripes
  sfCtx.fillStyle = 'rgba(38, 56, 28, 0.62)';
  sfCtx.fillRect(58, 140, 48, 12);
  sfCtx.fillRect(150, 140, 48, 12);
  // Nose shadow & determined mouth
  sfCtx.fillStyle = 'rgba(130, 82, 48, 0.3)';
  sfCtx.fillRect(120, 118, 16, 36);
  sfCtx.fillStyle = '#4b3629';
  sfCtx.fillRect(102, 178, 52, 8);
  const soldierFaceMap = new THREE.CanvasTexture(sFace);
  soldierFaceMap.colorSpace = THREE.SRGBColorSpace;
  soldierFaceMap.anisotropy = maxAnisotropy;

  // 5. Detailed Zombie Face (256x256)
  const zFace = document.createElement('canvas');
  zFace.width = 256;
  zFace.height = 256;
  const zfCtx = zFace.getContext('2d')!;
  zfCtx.fillStyle = '#65a30d';
  zfCtx.fillRect(0, 0, 256, 256);
  // Dark decay veins & scars
  zfCtx.fillStyle = 'rgba(26, 46, 5, 0.35)';
  zfCtx.fillRect(24, 30, 46, 28);
  zfCtx.fillRect(184, 150, 48, 36);
  // Eye sockets
  zfCtx.fillStyle = '#142204';
  zfCtx.fillRect(60, 88, 46, 34);
  zfCtx.fillRect(150, 88, 46, 34);
  // Glowing eyes
  zfCtx.fillStyle = '#ef4444';
  zfCtx.fillRect(74, 98, 18, 16);
  zfCtx.fillRect(164, 98, 18, 16);
  zfCtx.fillStyle = '#fef08a';
  zfCtx.fillRect(80, 103, 6, 6);
  zfCtx.fillRect(170, 103, 6, 6);
  // Snarling jaw & teeth
  zfCtx.fillStyle = '#142006';
  zfCtx.fillRect(72, 162, 112, 34);
  zfCtx.fillStyle = '#ecfccb';
  for (let tx = 80; tx <= 162; tx += 22) {
    zfCtx.fillRect(tx, 162, 13, 12);
    zfCtx.fillRect(tx + 4, 184, 11, 12);
  }
  const zombieFaceMap = new THREE.CanvasTexture(zFace);
  zombieFaceMap.colorSpace = THREE.SRGBColorSpace;
  zombieFaceMap.anisotropy = maxAnisotropy;

  // 6. Zombie Type Label Maps
  const zombieLabelMaps: Record<ZombieTypeId, THREE.CanvasTexture> = {
    walker: createZombieLabelTexture(
      ZOMBIE_DEFINITIONS.walker.nameRu,
      ZOMBIE_DEFINITIONS.walker.accentColor,
      maxAnisotropy
    ),
    runner: createZombieLabelTexture(
      ZOMBIE_DEFINITIONS.runner.nameRu,
      ZOMBIE_DEFINITIONS.runner.accentColor,
      maxAnisotropy
    ),
    armored: createZombieLabelTexture(
      ZOMBIE_DEFINITIONS.armored.nameRu,
      ZOMBIE_DEFINITIONS.armored.accentColor,
      maxAnisotropy
    ),
    toxic: createZombieLabelTexture(
      ZOMBIE_DEFINITIONS.toxic.nameRu,
      ZOMBIE_DEFINITIONS.toxic.accentColor,
      maxAnisotropy
    ),
    tank: createZombieLabelTexture(
      ZOMBIE_DEFINITIONS.tank.nameRu,
      ZOMBIE_DEFINITIONS.tank.accentColor,
      maxAnisotropy
    ),
    boss: createZombieLabelTexture(
      ZOMBIE_DEFINITIONS.boss.nameRu,
      ZOMBIE_DEFINITIONS.boss.accentColor,
      maxAnisotropy
    ),
    giantBoss: createZombieLabelTexture(
      ZOMBIE_DEFINITIONS.giantBoss.nameRu,
      ZOMBIE_DEFINITIONS.giantBoss.accentColor,
      maxAnisotropy
    ),
  };

  const geoCache = new Map<string, THREE.BufferGeometry>();
  const matCache = new Map<string, THREE.Material>();

  const getGeo = (
    key: string,
    factory: () => THREE.BufferGeometry
  ): THREE.BufferGeometry => {
    let g = geoCache.get(key);
    if (!g) {
      g = factory();
      g.userData.sharedAsset = true;
      geoCache.set(key, g);
    }
    return g;
  };

  const getMat = <T extends THREE.Material>(key: string, factory: () => T): T => {
    let m = matCache.get(key) as T | undefined;
    if (!m) {
      m = factory();
      m.userData.sharedAsset = true;
      matCache.set(key, m);
    }
    return m;
  };

  const hpGreenMat = new THREE.MeshBasicMaterial({
    color: '#22c55e',
    side: THREE.DoubleSide,
  });
  hpGreenMat.userData.sharedAsset = true;
  const hpYellowMat = new THREE.MeshBasicMaterial({
    color: '#facc15',
    side: THREE.DoubleSide,
  });
  hpYellowMat.userData.sharedAsset = true;
  const hpRedMat = new THREE.MeshBasicMaterial({
    color: '#ef4444',
    side: THREE.DoubleSide,
  });
  hpRedMat.userData.sharedAsset = true;

  return {
    camoMap,
    grassMap,
    roadMap,
    soldierFaceMap,
    zombieFaceMap,
    zombieLabelMaps,
    hpGreenMat,
    hpYellowMat,
    hpRedMat,
    getGeo,
    getMat,
    dispose: () => {
      camoMap.dispose();
      grassMap.dispose();
      roadMap.dispose();
      soldierFaceMap.dispose();
      zombieFaceMap.dispose();
      Object.values(zombieLabelMaps).forEach((t) => t.dispose());
      hpGreenMat.dispose();
      hpYellowMat.dispose();
      hpRedMat.dispose();
      geoCache.forEach((g) => g.dispose());
      geoCache.clear();
      matCache.forEach((m) => m.dispose());
      matCache.clear();
    },
  };
}

// ============================================================================
// BLENDER-STYLE SCULPTED PROCEDURAL GEOMETRY HELPERS
// ============================================================================

function makeBeveledProfileGeo(
  pts: [number, number][],
  depth: number,
  bevelSize = 0.025,
  bevelThickness = 0.025
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i][0], pts[i][1]);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevelSize > 0,
    bevelSize,
    bevelThickness,
    bevelSegments: 1,
    steps: 1,
  });
  geo.center();
  return geo;
}

function makeLatheBarrelGeo(
  profileRZ: [number, number][],
  segments = 12
): THREE.LatheGeometry {
  const vecs = profileRZ.map(([r, z]) => new THREE.Vector2(r, z));
  const geo = new THREE.LatheGeometry(vecs, Math.min(12, segments));
  // Orient along +Z axis so weapons aim naturally forward
  geo.rotateX(Math.PI / 2);
  return geo;
}

function makeRoundedBoxGeo(
  w: number,
  h: number,
  d: number,
  bevel = 0.04
): THREE.ExtrudeGeometry {
  const hw = Math.max(0.02, w / 2 - bevel);
  const hh = Math.max(0.02, h / 2 - bevel);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, d - bevel * 2),
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 1,
  });
  geo.center();
  return geo;
}

function makeCurvedPipeGeo(
  points: [number, number, number][],
  radius: number,
  tubularSegments = 10
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z))
  );
  return new THREE.TubeGeometry(curve, Math.min(10, tubularSegments), radius, 6, false);
}

export interface SoldierRig {
  root: THREE.Group;
  upperBody: THREE.Group;
  weaponGroup: THREE.Group;
  muzzlePoint: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  minigunBarrels?: THREE.Group;
  droneGroup?: THREE.Group;
  droneRotors?: THREE.Mesh[];
  chassisGroup?: THREE.Group;
  rocketPodPoint?: THREE.Object3D;
  smashArm?: THREE.Group;
  levelRing: THREE.Mesh;
}

const RANK_COLORS = [
  '#64748b',
  '#38bdf8',
  '#a855f7',
  '#facc15',
  '#ef4444',
  '#22c55e',
  '#06b6d4',
  '#ec4899',
  '#f97316',
  '#fde047',
];

function createSculptedArm(
  side: -1 | 1,
  uniformMat: THREE.Material,
  padMat: THREE.Material,
  gloveMat: THREE.Material
): THREE.Group {
  const arm = new THREE.Group();
  const shoulder = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 8, 8),
    padMat
  );
  arm.add(shoulder);

  const upper = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.16, 0.28, 3, 8),
    uniformMat
  );
  upper.position.set(0, -0.24, 0.04);
  arm.add(upper);

  const elbow = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 6, 6),
    padMat
  );
  elbow.position.set(0, -0.46, 0.08);
  arm.add(elbow);

  const fore = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.145, 0.3, 3, 8),
    uniformMat
  );
  fore.position.set(side * -0.06, -0.64, 0.28);
  fore.rotation.x = -0.88;
  arm.add(fore);

  const glove = new THREE.Mesh(
    makeRoundedBoxGeo(0.22, 0.2, 0.26, 0.03),
    gloveMat
  );
  glove.position.set(side * -0.11, -0.78, 0.52);
  arm.add(glove);
  return arm;
}

export function buildMilitarySoldier(
  unit: UnitDefinition,
  textures: TdTextureSet,
  level: number,
  buffColor?: string
): SoldierRig {
  const root = new THREE.Group();

  const uniformMat = textures.getMat(
    `s:uni:${unit.uniformColor}`,
    () =>
      new THREE.MeshStandardMaterial({
        color: unit.uniformColor,
        map: textures.camoMap,
        roughness: 0.74,
        metalness: 0.05,
      })
  );
  const vestMat = textures.getMat(
    `s:vest:${unit.vestColor}`,
    () =>
      new THREE.MeshStandardMaterial({
        color: unit.vestColor,
        roughness: 0.56,
        metalness: 0.16,
      })
  );
  const helmetMat = textures.getMat(
    `s:helm:${unit.helmetColor}`,
    () =>
      new THREE.MeshStandardMaterial({
        color: unit.helmetColor,
        roughness: 0.4,
        metalness: 0.28,
      })
  );
  const bootMat = textures.getMat(
    's:boot',
    () =>
      new THREE.MeshStandardMaterial({
        color: '#17171b',
        roughness: 0.78,
        metalness: 0.12,
      })
  );
  const gunMetalMat = textures.getMat(
    's:gunMetal',
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1e2430',
        roughness: 0.24,
        metalness: 0.9,
      })
  );
  const gunAccentMat = textures.getMat(
    's:gunAccent',
    () =>
      new THREE.MeshStandardMaterial({
        color: '#475569',
        roughness: 0.28,
        metalness: 0.85,
      })
  );
  const polymerMat = textures.getMat(
    's:polymer',
    () =>
      new THREE.MeshStandardMaterial({
        color: '#27272a',
        roughness: 0.58,
        metalness: 0.12,
      })
  );
  const woodMat = textures.getMat(
    's:wood',
    () =>
      new THREE.MeshStandardMaterial({
        color: '#78350f',
        roughness: 0.7,
        metalness: 0.05,
      })
  );
  const brassMat = textures.getMat(
    's:brass',
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d97706',
        roughness: 0.25,
        metalness: 0.88,
      })
  );
  const lensMat = textures.getMat(
    's:lens',
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0ea5e9',
        emissive: '#0369a1',
        emissiveIntensity: 0.45,
        roughness: 0.08,
        metalness: 0.35,
      })
  );
  const skinMat = textures.getMat(
    's:skin',
    () =>
      new THREE.MeshStandardMaterial({
        color: '#e8be8c',
        roughness: 0.55,
        metalness: 0.02,
      })
  );
  const faceMat = textures.getMat(
    's:face',
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.soldierFaceMap,
        roughness: 0.5,
        metalness: 0.02,
      })
  );

  const levelColor =
    buffColor && level >= 10
      ? buffColor
      : RANK_COLORS[Math.min(RANK_COLORS.length - 1, Math.max(0, level - 1))];
  const ringRadius =
    unit.id === 'pickup' || unit.id === 'apc'
      ? 2.55
      : unit.id === 'robot'
      ? 1.95
      : 1.15;
  const levelRing = new THREE.Mesh(
    new THREE.CylinderGeometry(ringRadius, ringRadius + 0.14, 0.16, 32),
    new THREE.MeshStandardMaterial({
      color: levelColor,
      emissive: level === 1 ? '#000000' : levelColor,
      emissiveIntensity: level >= 10 ? 1.1 : level === 1 ? 0 : 0.45,
      roughness: 0.3,
      metalness: 0.55,
    })
  );
  levelRing.position.y = 0.08;
  levelRing.receiveShadow = true;
  root.add(levelRing);

  if (level >= 10) {
    const buffRing = new THREE.Mesh(
      new THREE.TorusGeometry(ringRadius + 0.25, 0.07, 10, 36),
      new THREE.MeshBasicMaterial({
        color: buffColor || '#fde047',
        transparent: true,
        opacity: 0.85,
      })
    );
    buffRing.rotation.x = Math.PI / 2;
    buffRing.position.y = 0.22;
    root.add(buffRing);
  }

  const upperBody = new THREE.Group();
  let chassisGroup: THREE.Group | undefined;
  let minigunBarrels: THREE.Group | undefined;
  let droneGroup: THREE.Group | undefined;
  let droneRotors: THREE.Mesh[] | undefined;
  let rocketPodPoint: THREE.Object3D | undefined;
  let smashArm: THREE.Group | undefined;
  const weaponGroup = new THREE.Group();
  const muzzlePoint = new THREE.Object3D();

  // ========== 1. HEAVY TITAN COMBAT ROBOT (BLENDER HARD-SURFACE MECH) ==========
  if (unit.id === 'robot') {
    const mechArmorMat = new THREE.MeshStandardMaterial({
      color: '#334155',
      roughness: 0.3,
      metalness: 0.84,
    });
    const mechDarkMat = new THREE.MeshStandardMaterial({
      color: '#0f172a',
      roughness: 0.45,
      metalness: 0.78,
    });
    const mechHazardMat = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      roughness: 0.36,
      metalness: 0.48,
    });
    const reactorMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 1.6,
      roughness: 0.18,
    });
    const visorMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#dc2626',
      emissiveIntensity: 1.7,
      roughness: 0.14,
    });

    // Articulated Hydraulic Mech Legs
    [-0.76, 0.76].forEach((lx) => {
      const footBase = new THREE.Mesh(
        makeBeveledProfileGeo(
          [
            [-0.48, -0.18],
            [0.48, -0.18],
            [0.38, 0.18],
            [-0.38, 0.18],
          ],
          1.35,
          0.05,
          0.05
        ),
        mechDarkMat
      );
      footBase.position.set(lx, 0.28, 0.16);
      footBase.castShadow = true;
      root.add(footBase);

      // Twin front toe claws
      [-0.24, 0.24].forEach((tx) => {
        const toe = new THREE.Mesh(
          makeRoundedBoxGeo(0.32, 0.24, 0.5, 0.04),
          mechHazardMat
        );
        toe.position.set(lx + tx, 0.22, 0.86);
        root.add(toe);
      });

      const ankleJoint = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.75, 14),
        gunAccentMat
      );
      ankleJoint.rotation.z = Math.PI / 2;
      ankleJoint.position.set(lx, 0.52, 0.02);
      root.add(ankleJoint);

      const shin = new THREE.Mesh(
        makeRoundedBoxGeo(0.72, 1.38, 0.8, 0.07),
        mechArmorMat
      );
      shin.position.set(lx, 1.18, 0);
      shin.castShadow = true;
      root.add(shin);

      // Rear hydraulic piston
      const piston = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 1.25, 10),
        gunAccentMat
      );
      piston.position.set(lx, 1.22, -0.46);
      piston.rotation.x = 0.18;
      root.add(piston);

      const kneePlate = new THREE.Mesh(
        makeRoundedBoxGeo(0.78, 0.5, 0.36, 0.05),
        mechHazardMat
      );
      kneePlate.position.set(lx, 1.65, 0.4);
      root.add(kneePlate);

      const thigh = new THREE.Mesh(
        makeRoundedBoxGeo(0.74, 0.96, 0.74, 0.07),
        mechDarkMat
      );
      thigh.position.set(lx, 2.15, 0);
      root.add(thigh);
    });

    const pelvis = new THREE.Mesh(
      makeRoundedBoxGeo(2.02, 0.58, 1.28, 0.07),
      mechDarkMat
    );
    pelvis.position.set(0, 2.6, 0);
    root.add(pelvis);

    upperBody.position.set(0, 2.86, 0);
    root.add(upperBody);

    // Beveled Mech Torso + Angled Chest Armor + Glowing Arc Reactor
    const chassis = new THREE.Mesh(
      makeBeveledProfileGeo(
        [
          [-1.18, -0.88],
          [1.18, -0.88],
          [1.32, 0.25],
          [0.95, 0.92],
          [-0.95, 0.92],
          [-1.32, 0.25],
        ],
        1.52,
        0.09,
        0.09
      ),
      mechArmorMat
    );
    chassis.position.y = 0.96;
    chassis.castShadow = true;
    upperBody.add(chassis);

    const chestPlate = new THREE.Mesh(
      makeRoundedBoxGeo(1.94, 1.22, 0.42, 0.06),
      mechDarkMat
    );
    chestPlate.position.set(0, 1.0, 0.8);
    upperBody.add(chestPlate);

    const coreRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.4, 0.08, 10, 20),
      mechHazardMat
    );
    coreRing.position.set(0, 1.02, 1.02);
    upperBody.add(coreRing);

    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.2, 18),
      reactorMat
    );
    core.rotation.x = Math.PI / 2;
    core.position.set(0, 1.02, 0.98);
    upperBody.add(core);

    // Back Thruster Vents
    [-0.55, 0.55].forEach((vx) => {
      const vent = new THREE.Mesh(
        makeLatheBarrelGeo(
          [
            [0.24, -0.25],
            [0.34, 0.25],
            [0.2, 0.25],
          ],
          12
        ),
        mechDarkMat
      );
      vent.position.set(vx, 1.05, -0.96);
      upperBody.add(vent);
    });

    // Sculpted Mech Head + Glowing Slit Visor + Twin Comms Antennae
    const mechHead = new THREE.Mesh(
      makeBeveledProfileGeo(
        [
          [-0.56, -0.36],
          [0.56, -0.36],
          [0.44, 0.36],
          [-0.44, 0.36],
        ],
        1.05,
        0.06,
        0.06
      ),
      mechArmorMat
    );
    mechHead.position.set(0, 2.22, 0.08);
    mechHead.castShadow = true;
    upperBody.add(mechHead);

    const visor = new THREE.Mesh(
      makeRoundedBoxGeo(0.9, 0.22, 0.18, 0.03),
      visorMat
    );
    visor.position.set(0, 2.24, 0.6);
    upperBody.add(visor);

    [-0.46, 0.46].forEach((ax) => {
      const ant = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.055, 0.72, 8),
        mechHazardMat
      );
      ant.position.set(ax, 2.8, -0.18);
      upperBody.add(ant);
    });

    // Left Shoulder MLRS 4-Tube Rocket Pod
    const pod = new THREE.Mesh(
      makeRoundedBoxGeo(0.98, 0.88, 1.38, 0.06),
      mechDarkMat
    );
    pod.position.set(-1.14, 2.08, 0.06);
    pod.castShadow = true;
    upperBody.add(pod);

    for (let ry = 0; ry < 2; ry++) {
      for (let rx = 0; rx < 2; rx++) {
        const tubeRing = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.18, 0.25, 12),
          gunAccentMat
        );
        tubeRing.rotation.x = Math.PI / 2;
        tubeRing.position.set(-1.34 + rx * 0.4, 1.9 + ry * 0.36, 0.72);
        upperBody.add(tubeRing);

        const warhead = new THREE.Mesh(
          makeLatheBarrelGeo(
            [
              [0.14, -0.16],
              [0.14, 0.02],
              [0.02, 0.2],
            ],
            10
          ),
          new THREE.MeshStandardMaterial({
            color: '#f97316',
            emissive: '#ea580c',
            emissiveIntensity: 0.5,
          })
        );
        warhead.position.set(-1.34 + rx * 0.4, 1.9 + ry * 0.36, 0.82);
        upperBody.add(warhead);
      }
    }
    rocketPodPoint = new THREE.Object3D();
    rocketPodPoint.position.set(-1.14, 2.08, 0.96);
    upperBody.add(rocketPodPoint);

    // Right Arm: Heavy 6-Barrel GAU Rotary Minigun
    upperBody.add(weaponGroup);
    const rShoulder = new THREE.Mesh(
      makeRoundedBoxGeo(0.76, 0.76, 0.92, 0.07),
      mechHazardMat
    );
    rShoulder.position.set(1.52, 1.35, 0.1);
    weaponGroup.add(rShoulder);

    const mgDrum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.64, 16),
      mechDarkMat
    );
    mgDrum.rotation.z = Math.PI / 2;
    mgDrum.position.set(1.55, 0.96, 0.55);
    weaponGroup.add(mgDrum);

    const mgHousing = new THREE.Mesh(
      makeRoundedBoxGeo(0.62, 0.62, 1.28, 0.06),
      gunMetalMat
    );
    mgHousing.position.set(1.55, 0.98, 1.02);
    weaponGroup.add(mgHousing);

    minigunBarrels = new THREE.Group();
    minigunBarrels.position.set(1.55, 0.98, 2.2);
    for (let b = 0; b < 6; b++) {
      const a = (b / 6) * Math.PI * 2;
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.052, 0.058, 1.65, 8),
        gunAccentMat
      );
      bar.rotation.x = Math.PI / 2;
      bar.position.set(Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0);
      minigunBarrels.add(bar);
    }
    [0.35, 0.72].forEach((cz) => {
      const clamp = new THREE.Mesh(
        new THREE.CylinderGeometry(0.27, 0.27, 0.12, 14),
        gunMetalMat
      );
      clamp.rotation.x = Math.PI / 2;
      clamp.position.z = cz;
      minigunBarrels!.add(clamp);
    });
    weaponGroup.add(minigunBarrels);
    muzzlePoint.position.set(1.55, 0.98, 3.08);

    // Left Arm: Hydraulic Power Smash Fist
    smashArm = new THREE.Group();
    smashArm.position.set(-1.56, 1.32, 0.05);
    upperBody.add(smashArm);

    const lShoulder = new THREE.Mesh(
      makeRoundedBoxGeo(0.76, 0.76, 0.9, 0.07),
      mechHazardMat
    );
    smashArm.add(lShoulder);

    const forearm = new THREE.Mesh(
      makeRoundedBoxGeo(0.7, 1.18, 0.8, 0.07),
      mechArmorMat
    );
    forearm.position.set(0, -0.78, 0.35);
    forearm.rotation.x = -0.45;
    smashArm.add(forearm);

    const pistonArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 0.95, 10),
      gunAccentMat
    );
    pistonArm.position.set(-0.34, -0.68, 0.28);
    pistonArm.rotation.x = -0.45;
    smashArm.add(pistonArm);

    const fist = new THREE.Mesh(
      makeRoundedBoxGeo(0.98, 0.94, 1.08, 0.08),
      mechDarkMat
    );
    fist.position.set(0, -1.34, 0.8);
    fist.castShadow = true;
    smashArm.add(fist);

    const knuckle = new THREE.Mesh(
      makeRoundedBoxGeo(1.02, 0.34, 0.36, 0.05),
      mechHazardMat
    );
    knuckle.position.set(0, -1.38, 1.28);
    smashArm.add(knuckle);

    const muzzleFlash = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 10, 10),
      new THREE.MeshBasicMaterial({
        color: '#fde047',
        transparent: true,
        opacity: 0.92,
      })
    );
    muzzleFlash.visible = false;
    muzzlePoint.add(muzzleFlash);
    weaponGroup.add(muzzlePoint);

    return {
      root,
      upperBody,
      weaponGroup,
      muzzlePoint,
      muzzleFlash,
      minigunBarrels,
      rocketPodPoint,
      smashArm,
      levelRing,
    };
  }

  // ========== 2. 6x6 STRYKER/BTR ARMORED PERSONNEL CARRIER ==========
  if (unit.id === 'apc') {
    const apc = new THREE.Group();
    chassisGroup = apc;
    root.add(apc);

    const hullMat = new THREE.MeshStandardMaterial({
      color: '#3f5138',
      map: textures.camoMap,
      roughness: 0.54,
      metalness: 0.38,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: '#17171b',
      roughness: 0.78,
      metalness: 0.35,
    });

    const lowerHull = new THREE.Mesh(
      makeRoundedBoxGeo(2.75, 0.85, 5.4, 0.06),
      frameMat
    );
    lowerHull.position.set(0, 0.96, 0);
    lowerHull.castShadow = true;
    apc.add(lowerHull);

    // Beveled angled upper armor hull
    const upperHull = new THREE.Mesh(
      makeBeveledProfileGeo(
        [
          [-1.36, -0.52],
          [1.36, -0.52],
          [1.14, 0.52],
          [-1.14, 0.52],
        ],
        5.05,
        0.08,
        0.08
      ),
      hullMat
    );
    upperHull.position.set(0, 1.76, -0.1);
    upperHull.castShadow = true;
    apc.add(upperHull);

    // Sloped Front Glacis + Driver Periscopes
    const glacis = new THREE.Mesh(
      makeRoundedBoxGeo(2.45, 0.76, 1.25, 0.06),
      hullMat
    );
    glacis.position.set(0, 1.56, 2.38);
    glacis.rotation.x = 0.48;
    apc.add(glacis);

    [-0.45, 0.45].forEach((px) => {
      const peri = new THREE.Mesh(
        makeRoundedBoxGeo(0.32, 0.16, 0.24, 0.02),
        lensMat
      );
      peri.position.set(px, 2.15, 1.75);
      apc.add(peri);
    });

    // Side applique armor skirts
    [-1.42, 1.42].forEach((sx) => {
      const skirt = new THREE.Mesh(
        makeRoundedBoxGeo(0.16, 0.62, 4.6, 0.03),
        vestMat
      );
      skirt.position.set(sx, 1.38, 0);
      apc.add(skirt);
    });

    // 6 Sculpted Off-road Wheels + Armored Hubs
    [-1.42, 1.42].forEach((wx) => {
      [-1.78, 0, 1.78].forEach((wz) => {
        const tire = new THREE.Mesh(
          makeLatheBarrelGeo(
            [
              [0.32, -0.22],
              [0.58, -0.18],
              [0.6, 0.0],
              [0.58, 0.18],
              [0.32, 0.22],
            ],
            16
          ),
          frameMat
        );
        tire.rotation.y = Math.PI / 2;
        tire.position.set(wx, 0.6, wz);
        tire.castShadow = true;
        apc.add(tire);

        const hub = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.32, 0.42, 12),
          helmetMat
        );
        hub.rotation.z = Math.PI / 2;
        hub.position.set(wx, 0.6, wz);
        apc.add(hub);
      });
    });

    upperBody.position.set(0, 2.32, 0.05);
    root.add(upperBody);
    upperBody.add(weaponGroup);

    const turret = new THREE.Mesh(
      makeBeveledProfileGeo(
        [
          [-0.86, -0.36],
          [0.86, -0.36],
          [0.68, 0.36],
          [-0.68, 0.36],
        ],
        1.85,
        0.06,
        0.06
      ),
      hullMat
    );
    turret.position.set(0, 0.4, 0);
    turret.castShadow = true;
    weaponGroup.add(turret);

    // Turret Smoke Dischargers
    [-0.82, 0.82].forEach((sx) => {
      const smokeBank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.42, 8),
        gunMetalMat
      );
      smokeBank.rotation.x = 0.65;
      smokeBank.rotation.z = sx < 0 ? 0.35 : -0.35;
      smokeBank.position.set(sx, 0.5, 0.62);
      weaponGroup.add(smokeBank);
    });

    const sightPod = new THREE.Mesh(
      makeRoundedBoxGeo(0.36, 0.34, 0.44, 0.03),
      gunMetalMat
    );
    sightPod.position.set(-0.56, 0.78, 0.45);
    weaponGroup.add(sightPod);

    const mantlet = new THREE.Mesh(
      makeRoundedBoxGeo(0.68, 0.48, 0.68, 0.05),
      gunMetalMat
    );
    mantlet.position.set(0, 0.42, 1.0);
    weaponGroup.add(mantlet);

    const barrel = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.14, 0],
          [0.12, 0.8],
          [0.1, 2.2],
          [0.15, 2.25],
          [0.15, 2.55],
          [0.1, 2.55],
        ],
        14
      ),
      gunMetalMat
    );
    barrel.position.set(0, 0.42, 1.25);
    weaponGroup.add(barrel);

    // Coaxial MG next to 30mm barrel
    const coax = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1.0, 8),
      gunAccentMat
    );
    coax.rotation.x = Math.PI / 2;
    coax.position.set(0.24, 0.42, 1.75);
    weaponGroup.add(coax);

    muzzlePoint.position.set(0, 0.42, 3.85);

    const muzzleFlash = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 10, 10),
      new THREE.MeshBasicMaterial({
        color: '#fde047',
        transparent: true,
        opacity: 0.9,
      })
    );
    muzzleFlash.visible = false;
    muzzlePoint.add(muzzleFlash);
    weaponGroup.add(muzzlePoint);

    return {
      root,
      upperBody,
      weaponGroup,
      muzzlePoint,
      muzzleFlash,
      chassisGroup,
      levelRing,
    };
  }

  // ========== 3. ARMORED TACTICAL PICKUP TRUCK ==========
  if (unit.id === 'pickup') {
    const truck = new THREE.Group();
    chassisGroup = truck;
    root.add(truck);

    const truckBodyMat = new THREE.MeshStandardMaterial({
      color: '#4a5d3f',
      map: textures.camoMap,
      roughness: 0.62,
      metalness: 0.25,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: '#17171b',
      roughness: 0.78,
      metalness: 0.35,
    });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: '#facc15',
      emissiveIntensity: 1.0,
      roughness: 0.2,
    });

    const frame = new THREE.Mesh(
      makeRoundedBoxGeo(2.35, 0.42, 4.95, 0.04),
      frameMat
    );
    frame.position.set(0, 0.6, 0);
    frame.castShadow = true;
    truck.add(frame);

    const hood = new THREE.Mesh(
      makeRoundedBoxGeo(2.26, 0.72, 1.58, 0.08),
      truckBodyMat
    );
    hood.position.set(0, 1.1, 1.6);
    hood.castShadow = true;
    truck.add(hood);

    const hoodScoop = new THREE.Mesh(
      makeRoundedBoxGeo(0.9, 0.16, 0.68, 0.03),
      frameMat
    );
    hoodScoop.position.set(0, 1.48, 1.55);
    truck.add(hoodScoop);

    const grille = new THREE.Mesh(
      makeRoundedBoxGeo(1.75, 0.48, 0.16, 0.02),
      gunMetalMat
    );
    grille.position.set(0, 1.06, 2.4);
    truck.add(grille);

    const bullbar = new THREE.Mesh(
      makeCurvedPipeGeo(
        [
          [-0.95, 0.74, 2.55],
          [-0.85, 1.32, 2.58],
          [0.85, 1.32, 2.58],
          [0.95, 0.74, 2.55],
        ],
        0.075,
        14
      ),
      frameMat
    );
    truck.add(bullbar);

    [-0.88, 0.88].forEach((hx) => {
      const lamp = new THREE.Mesh(
        makeRoundedBoxGeo(0.32, 0.2, 0.12, 0.02),
        headlightMat
      );
      lamp.position.set(hx, 1.14, 2.41);
      truck.add(lamp);
    });

    const bumper = new THREE.Mesh(
      makeRoundedBoxGeo(2.44, 0.28, 0.3, 0.04),
      frameMat
    );
    bumper.position.set(0, 0.7, 2.5);
    truck.add(bumper);

    const cab = new THREE.Mesh(
      makeRoundedBoxGeo(2.28, 1.34, 1.5, 0.08),
      truckBodyMat
    );
    cab.position.set(0, 1.54, 0.32);
    cab.castShadow = true;
    truck.add(cab);

    const lightbar = new THREE.Mesh(
      makeRoundedBoxGeo(1.5, 0.14, 0.24, 0.03),
      headlightMat
    );
    lightbar.position.set(0, 2.26, 0.92);
    truck.add(lightbar);

    const windshield = new THREE.Mesh(
      makeRoundedBoxGeo(1.94, 0.56, 0.14, 0.02),
      lensMat
    );
    windshield.position.set(0, 1.74, 1.08);
    windshield.rotation.x = -0.18;
    truck.add(windshield);

    const bedFloor = new THREE.Mesh(
      makeRoundedBoxGeo(2.24, 0.36, 2.15, 0.04),
      gunMetalMat
    );
    bedFloor.position.set(0, 0.96, -1.35);
    bedFloor.receiveShadow = true;
    truck.add(bedFloor);

    [-1.04, 1.04].forEach((bx) => {
      const sideWall = new THREE.Mesh(
        makeRoundedBoxGeo(0.18, 0.68, 2.15, 0.03),
        truckBodyMat
      );
      sideWall.position.set(bx, 1.4, -1.35);
      sideWall.castShadow = true;
      truck.add(sideWall);
    });

    const tailgate = new THREE.Mesh(
      makeRoundedBoxGeo(2.24, 0.68, 0.18, 0.03),
      truckBodyMat
    );
    tailgate.position.set(0, 1.4, -2.35);
    tailgate.castShadow = true;
    truck.add(tailgate);

    const rollBar = new THREE.Mesh(
      makeCurvedPipeGeo(
        [
          [-0.95, 1.7, -0.5],
          [-0.9, 2.38, -0.5],
          [0.9, 2.38, -0.5],
          [0.95, 1.7, -0.5],
        ],
        0.07,
        12
      ),
      frameMat
    );
    truck.add(rollBar);

    [
      [-1.18, 0.56, 1.52],
      [1.18, 0.56, 1.52],
      [-1.18, 0.56, -1.45],
      [1.18, 0.56, -1.45],
    ].forEach(([wx, wy, wz]) => {
      const wheel = new THREE.Mesh(
        makeLatheBarrelGeo(
          [
            [0.3, -0.18],
            [0.54, -0.15],
            [0.56, 0],
            [0.54, 0.15],
            [0.3, 0.18],
          ],
          16
        ),
        frameMat
      );
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(wx, wy, wz);
      wheel.castShadow = true;
      truck.add(wheel);

      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.39, 12),
        helmetMat
      );
      rim.rotation.z = Math.PI / 2;
      rim.position.set(wx, wy, wz);
      truck.add(rim);
    });

    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.3, 0.95, 12),
      gunMetalMat
    );
    pedestal.position.set(0, 1.54, -1.15);
    truck.add(pedestal);

    upperBody.position.set(0, 1.32, -1.32);
    root.add(upperBody);

    [-0.26, 0.26].forEach((lx) => {
      const leg = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.2, 0.42, 4, 8),
        uniformMat
      );
      leg.position.set(lx, 0.02, -0.25);
      upperBody.add(leg);
    });
  } else {
    // ========== SCULPTED HUMAN SOLDIER LEGS & COMBAT BOOTS ==========
    [-0.28, 0.28].forEach((lx) => {
      const thigh = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.22, 0.34, 5, 10),
        uniformMat
      );
      thigh.position.set(lx, 1.0, 0);
      thigh.castShadow = true;
      root.add(thigh);

      const shin = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.195, 0.36, 5, 10),
        uniformMat
      );
      shin.position.set(lx, 0.56, 0);
      shin.castShadow = true;
      root.add(shin);

      const kneePad = new THREE.Mesh(
        makeRoundedBoxGeo(0.42, 0.24, 0.18, 0.04),
        polymerMat
      );
      kneePad.position.set(lx, 0.78, 0.2);
      root.add(kneePad);

      const bootUpper = new THREE.Mesh(
        new THREE.CylinderGeometry(0.21, 0.23, 0.26, 12),
        bootMat
      );
      bootUpper.position.set(lx, 0.36, 0.02);
      root.add(bootUpper);

      const bootSole = new THREE.Mesh(
        makeRoundedBoxGeo(0.46, 0.22, 0.64, 0.05),
        bootMat
      );
      bootSole.position.set(lx, 0.24, 0.08);
      bootSole.castShadow = true;
      root.add(bootSole);
    });

    upperBody.position.set(0, 1.24, 0);
    root.add(upperBody);
  }

  // ========== SCULPTED SOLDIER TORSO, PLATE CARRIER & HEAD/HELMET ==========
  const torso = new THREE.Mesh(
    makeRoundedBoxGeo(1.12, 1.15, 0.64, 0.1),
    uniformMat
  );
  torso.position.y = 0.58;
  torso.castShadow = true;
  upperBody.add(torso);

  const vest = new THREE.Mesh(
    makeBeveledProfileGeo(
      [
        [-0.58, -0.44],
        [0.58, -0.44],
        [0.48, 0.44],
        [-0.48, 0.44],
      ],
      0.74,
      0.06,
      0.06
    ),
    vestMat
  );
  vest.position.y = 0.64;
  vest.castShadow = true;
  upperBody.add(vest);

  // Shoulder Vest Straps & Collar
  [-0.34, 0.34].forEach((sx) => {
    const strap = new THREE.Mesh(
      makeRoundedBoxGeo(0.24, 0.22, 0.76, 0.03),
      vestMat
    );
    strap.position.set(sx, 1.12, 0);
    upperBody.add(strap);
  });

  const belt = new THREE.Mesh(
    makeRoundedBoxGeo(1.18, 0.18, 0.7, 0.04),
    bootMat
  );
  belt.position.y = 0.14;
  upperBody.add(belt);

  const buckle = new THREE.Mesh(
    makeRoundedBoxGeo(0.22, 0.18, 0.1, 0.02),
    gunAccentMat
  );
  buckle.position.set(0, 0.14, 0.36);
  upperBody.add(buckle);

  [-0.32, 0, 0.32].forEach((px, idx) => {
    const pouch = new THREE.Mesh(
      makeRoundedBoxGeo(0.22, 0.32, 0.16, 0.03),
      idx === 1 ? vestMat : helmetMat
    );
    pouch.position.set(px, 0.48, 0.42);
    upperBody.add(pouch);
  });

  if (level >= 2) {
    const stripeMat = new THREE.MeshStandardMaterial({
      color: levelColor,
      emissive: levelColor,
      emissiveIntensity: 0.45,
      roughness: 0.28,
      metalness: 0.65,
    });
    for (let st = 0; st < Math.min(4, level - 1); st++) {
      const bar = new THREE.Mesh(
        makeRoundedBoxGeo(0.24, 0.055, 0.1, 0.015),
        stripeMat
      );
      bar.position.set(0, 0.84 + st * 0.085, 0.42);
      upperBody.add(bar);
    }
  }

  // Sculpted Neck + Rounded Head
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.26, 0.22, 12),
    skinMat
  );
  neck.position.set(0, 1.2, 0);
  upperBody.add(neck);

  const head = new THREE.Mesh(
    makeRoundedBoxGeo(0.76, 0.78, 0.76, 0.12),
    [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat]
  );
  head.position.set(0, 1.58, 0);
  head.castShadow = true;
  upperBody.add(head);

  // Sculpted Ballistic Helmet (FAST / Beret for Commando)
  if (unit.id === 'commando') {
    const beret = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.01, 0.26],
          [0.44, 0.22],
          [0.48, 0.02],
          [0.4, -0.14],
        ],
        18
      ),
      new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.62 })
    );
    beret.rotation.x = -Math.PI / 2;
    beret.rotation.z = 0.22;
    beret.position.set(0.06, 1.94, 0);
    beret.castShadow = true;
    upperBody.add(beret);
  } else {
    const helmetShell = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.01, 0.34],
          [0.34, 0.3],
          [0.49, 0.12],
          [0.52, -0.14],
          [0.46, -0.16],
        ],
        20
      ),
      helmetMat
    );
    helmetShell.rotation.x = -Math.PI / 2;
    helmetShell.position.set(0, 1.84, -0.02);
    helmetShell.castShadow = true;
    upperBody.add(helmetShell);

    // Side tactical ARC rails & Ear-pro Headset
    [-0.45, 0.45].forEach((ex) => {
      const earCup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12),
        polymerMat
      );
      earCup.rotation.z = Math.PI / 2;
      earCup.position.set(ex, 1.58, -0.02);
      upperBody.add(earCup);
    });
  }

  const nvgMount = new THREE.Mesh(
    makeRoundedBoxGeo(0.22, 0.18, 0.16, 0.02),
    gunMetalMat
  );
  nvgMount.position.set(0, 1.88, 0.48);
  upperBody.add(nvgMount);

  const goggles = new THREE.Mesh(
    makeRoundedBoxGeo(
      0.76,
      unit.id === 'fpv' ? 0.26 : 0.18,
      unit.id === 'fpv' ? 0.2 : 0.14,
      0.04
    ),
    new THREE.MeshStandardMaterial({
      color:
        unit.id === 'fpv' || unit.id === 'cryo' || unit.id === 'tesla'
          ? unit.accentColor
          : level >= 4
          ? levelColor
          : unit.id === 'sniper' || unit.id === 'railgun'
          ? '#0ea5e9'
          : '#334155',
      emissive:
        unit.id === 'fpv' ||
        unit.id === 'cryo' ||
        unit.id === 'tesla' ||
        unit.id === 'railgun'
          ? unit.accentColor
          : level >= 4
          ? levelColor
          : unit.id === 'sniper'
          ? '#0284c7'
          : '#000000',
      emissiveIntensity:
        unit.id === 'fpv' || unit.id === 'tesla' || unit.id === 'cryo'
          ? 0.85
          : 0.45,
      roughness: 0.1,
      metalness: 0.65,
    })
  );
  goggles.position.set(0, 1.66, 0.42);
  upperBody.add(goggles);

  // Class-specific Backpacks & Gear
  if (unit.id === 'sniper') {
    const cloak = new THREE.Mesh(
      makeRoundedBoxGeo(1.24, 1.05, 0.22, 0.05),
      uniformMat
    );
    cloak.position.set(0, 0.66, -0.45);
    upperBody.add(cloak);
  } else if (unit.id === 'minigun') {
    const pack = new THREE.Mesh(
      makeRoundedBoxGeo(0.98, 1.05, 0.58, 0.07),
      vestMat
    );
    pack.position.set(0, 0.64, -0.62);
    pack.castShadow = true;
    upperBody.add(pack);
    const ammoChute = new THREE.Mesh(
      makeCurvedPipeGeo(
        [
          [0.35, 0.45, -0.5],
          [0.72, 0.42, 0.1],
          [0.48, 0.52, 0.72],
        ],
        0.1,
        10
      ),
      brassMat
    );
    upperBody.add(ammoChute);
    [-0.78, 0.78].forEach((px) => {
      const pauldron = new THREE.Mesh(
        makeRoundedBoxGeo(0.46, 0.42, 0.7, 0.06),
        helmetMat
      );
      pauldron.position.set(px, 1.08, 0);
      upperBody.add(pauldron);
    });
  } else if (unit.id === 'grenadier' || unit.id === 'mortar') {
    const rocketPack = new THREE.Mesh(
      makeRoundedBoxGeo(0.76, 0.92, 0.44, 0.06),
      helmetMat
    );
    rocketPack.position.set(0, 0.68, -0.55);
    upperBody.add(rocketPack);
    [-0.18, 0.18].forEach((rx) => {
      const spareShell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.85, 10),
        woodMat
      );
      spareShell.position.set(rx, 0.92, -0.65);
      upperBody.add(spareShell);
    });
  } else if (unit.id === 'flamethrower' || unit.id === 'cryo') {
    const tankMat = new THREE.MeshStandardMaterial({
      color: unit.id === 'cryo' ? '#0284c7' : '#dc2626',
      emissive: unit.id === 'cryo' ? '#0ea5e9' : '#000000',
      emissiveIntensity: unit.id === 'cryo' ? 0.35 : 0,
      roughness: 0.28,
      metalness: 0.65,
    });
    const tankRack = new THREE.Mesh(
      makeRoundedBoxGeo(0.94, 0.88, 0.26, 0.04),
      gunMetalMat
    );
    tankRack.position.set(0, 0.68, -0.48);
    upperBody.add(tankRack);

    [-0.28, 0.28].forEach((tx) => {
      const fuelCyl = new THREE.Mesh(
        makeLatheBarrelGeo(
          [
            [0.01, -0.6],
            [0.21, -0.54],
            [0.22, 0.44],
            [0.14, 0.58],
            [0.01, 0.62],
          ],
          14
        ),
        tankMat
      );
      fuelCyl.rotation.x = -Math.PI / 2;
      fuelCyl.position.set(tx, 0.72, -0.72);
      fuelCyl.castShadow = true;
      upperBody.add(fuelCyl);
    });

    const hose = new THREE.Mesh(
      makeCurvedPipeGeo(
        [
          [0.28, 0.35, -0.72],
          [0.62, 0.35, 0.0],
          [0.36, 0.66, 0.85],
        ],
        0.055,
        12
      ),
      polymerMat
    );
    upperBody.add(hose);
  } else if (unit.id === 'tesla') {
    const coilBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.38, 1.15, 14),
      gunMetalMat
    );
    coilBase.position.set(0, 0.86, -0.62);
    upperBody.add(coilBase);

    [0.65, 0.9, 1.15].forEach((cy) => {
      const winding = new THREE.Mesh(
        new THREE.TorusGeometry(0.35, 0.045, 8, 20),
        brassMat
      );
      winding.rotation.x = Math.PI / 2;
      winding.position.set(0, cy, -0.62);
      upperBody.add(winding);
    });

    const coilOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 14, 14),
      new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0284c7',
        emissiveIntensity: 1.5,
        roughness: 0.15,
      })
    );
    coilOrb.position.set(0, 1.56, -0.62);
    upperBody.add(coilOrb);
  } else if (unit.id === 'fpv') {
    const radioPack = new THREE.Mesh(
      makeRoundedBoxGeo(0.84, 0.96, 0.42, 0.05),
      vestMat
    );
    radioPack.position.set(0, 0.68, -0.54);
    upperBody.add(radioPack);

    [-0.25, 0.25].forEach((ax) => {
      const ant = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.035, 0.9, 8),
        gunAccentMat
      );
      ant.position.set(ax, 1.56, -0.62);
      upperBody.add(ant);
    });
  }

  upperBody.add(weaponGroup);

  // ========== REALISTIC MULTI-PART WEAPONS FOR EVERY UNIT ==========
  if (unit.id === 'pistol') {
    const rArm = createSculptedArm(1, uniformMat, polymerMat, bootMat);
    rArm.position.set(0.72, 1.06, 0.06);
    rArm.rotation.x = -0.55;
    weaponGroup.add(rArm);

    const lArm = createSculptedArm(-1, uniformMat, polymerMat, bootMat);
    lArm.position.set(-0.72, 1.02, 0.04);
    lArm.rotation.x = 0.1;
    upperBody.add(lArm);

    // Sculpted Tactical Pistol (Slide + Frame + Grip + Red Dot + Suppressor/Compensator)
    const slide = new THREE.Mesh(
      makeRoundedBoxGeo(0.17, 0.18, 0.82, 0.025),
      gunMetalMat
    );
    slide.position.set(0.58, 0.92, 1.02);
    weaponGroup.add(slide);

    const frame = new THREE.Mesh(
      makeRoundedBoxGeo(0.15, 0.12, 0.68, 0.02),
      polymerMat
    );
    frame.position.set(0.58, 0.78, 0.98);
    weaponGroup.add(frame);

    const grip = new THREE.Mesh(
      makeRoundedBoxGeo(0.15, 0.36, 0.21, 0.025),
      polymerMat
    );
    grip.position.set(0.58, 0.62, 0.78);
    grip.rotation.x = -0.24;
    weaponGroup.add(grip);

    const suppressor = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.055, 0],
          [0.068, 0.08],
          [0.068, 0.48],
          [0.05, 0.52],
        ],
        12
      ),
      gunAccentMat
    );
    suppressor.position.set(0.58, 0.91, 1.42);
    weaponGroup.add(suppressor);

    const redDot = new THREE.Mesh(
      makeRoundedBoxGeo(0.12, 0.12, 0.18, 0.015),
      gunMetalMat
    );
    redDot.position.set(0.58, 1.05, 0.9);
    weaponGroup.add(redDot);

    const laser = new THREE.Mesh(
      makeRoundedBoxGeo(0.1, 0.1, 0.24, 0.015),
      new THREE.MeshStandardMaterial({
        color: '#ef4444',
        emissive: '#ef4444',
        emissiveIntensity: 0.9,
      })
    );
    laser.position.set(0.58, 0.69, 1.18);
    weaponGroup.add(laser);

    muzzlePoint.position.set(0.58, 0.91, 1.96);
  } else if (unit.id === 'commando') {
    [-0.7, 0.7].forEach((ax) => {
      const side: -1 | 1 = ax < 0 ? -1 : 1;
      const arm = createSculptedArm(side, uniformMat, polymerMat, bootMat);
      arm.position.set(ax, 1.06, 0.08);
      arm.rotation.x = -0.5;
      weaponGroup.add(arm);

      const gx = ax * 0.82;
      const smgBody = new THREE.Mesh(
        makeRoundedBoxGeo(0.19, 0.25, 0.95, 0.03),
        gunMetalMat
      );
      smgBody.position.set(gx, 0.86, 1.04);
      weaponGroup.add(smgBody);

      const smgSuppressor = new THREE.Mesh(
        makeLatheBarrelGeo(
          [
            [0.05, 0],
            [0.072, 0.06],
            [0.072, 0.56],
            [0.055, 0.6],
          ],
          12
        ),
        bootMat
      );
      smgSuppressor.position.set(gx, 0.88, 1.52);
      weaponGroup.add(smgSuppressor);

      const mag = new THREE.Mesh(
        makeRoundedBoxGeo(0.11, 0.44, 0.16, 0.02),
        gunAccentMat
      );
      mag.position.set(gx, 0.56, 1.24);
      mag.rotation.x = 0.22;
      weaponGroup.add(mag);
    });
    muzzlePoint.position.set(0.58, 0.88, 2.14);
  } else if (unit.id === 'shotgun') {
    [-0.72, 0.72].forEach((ax, i) => {
      const arm = createSculptedArm(
        i === 0 ? -1 : 1,
        uniformMat,
        polymerMat,
        bootMat
      );
      arm.position.set(ax, 1.04, 0.06);
      arm.rotation.x = i === 0 ? -0.62 : -0.42;
      arm.rotation.z = i === 0 ? -0.28 : 0.14;
      weaponGroup.add(arm);
    });

    const stock = new THREE.Mesh(
      makeBeveledProfileGeo(
        [
          [-0.36, -0.18],
          [0.24, -0.08],
          [0.24, 0.12],
          [-0.36, 0.1],
        ],
        0.16,
        0.02,
        0.02
      ),
      polymerMat
    );
    stock.rotation.y = Math.PI / 2;
    stock.position.set(0.32, 0.74, 0.35);
    weaponGroup.add(stock);

    const body = new THREE.Mesh(
      makeRoundedBoxGeo(0.24, 0.28, 1.12, 0.035),
      gunMetalMat
    );
    body.position.set(0.32, 0.78, 1.02);
    weaponGroup.add(body);

    const shellSaddle = new THREE.Mesh(
      makeRoundedBoxGeo(0.27, 0.16, 0.44, 0.015),
      new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.45 })
    );
    shellSaddle.position.set(0.32, 0.8, 1.02);
    weaponGroup.add(shellSaddle);

    const pump = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.09, 0],
          [0.125, 0.08],
          [0.125, 0.56],
          [0.09, 0.64],
        ],
        12
      ),
      woodMat
    );
    pump.position.set(0.32, 0.72, 1.56);
    weaponGroup.add(pump);

    const magTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 1.05, 10),
      gunAccentMat
    );
    magTube.rotation.x = Math.PI / 2;
    magTube.position.set(0.32, 0.72, 2.02);
    weaponGroup.add(magTube);

    const barrel = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.065, 0],
          [0.06, 1.0],
          [0.082, 1.05],
          [0.082, 1.18],
        ],
        12
      ),
      gunMetalMat
    );
    barrel.position.set(0.32, 0.87, 1.48);
    weaponGroup.add(barrel);

    muzzlePoint.position.set(0.32, 0.87, 2.68);
  } else if (unit.id === 'smg') {
    [-0.7, 0.7].forEach((ax, i) => {
      const arm = createSculptedArm(
        i === 0 ? -1 : 1,
        uniformMat,
        polymerMat,
        bootMat
      );
      arm.position.set(ax, 1.04, 0.06);
      arm.rotation.x = i === 0 ? -0.6 : -0.4;
      arm.rotation.z = i === 0 ? -0.26 : 0.14;
      weaponGroup.add(arm);
    });

    const body = new THREE.Mesh(
      makeRoundedBoxGeo(0.2, 0.26, 0.9, 0.03),
      gunMetalMat
    );
    body.position.set(0.28, 0.78, 0.98);
    weaponGroup.add(body);

    const optic = new THREE.Mesh(
      makeRoundedBoxGeo(0.14, 0.14, 0.24, 0.02),
      polymerMat
    );
    optic.position.set(0.28, 0.96, 1.0);
    weaponGroup.add(optic);

    const suppressor = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.052, 0],
          [0.075, 0.05],
          [0.075, 0.55],
          [0.055, 0.62],
        ],
        12
      ),
      bootMat
    );
    suppressor.position.set(0.28, 0.8, 1.44);
    weaponGroup.add(suppressor);

    const mag = new THREE.Mesh(
      makeRoundedBoxGeo(0.11, 0.48, 0.16, 0.02),
      gunAccentMat
    );
    mag.position.set(0.28, 0.46, 1.2);
    mag.rotation.x = 0.22;
    weaponGroup.add(mag);

    muzzlePoint.position.set(0.28, 0.8, 2.08);
  } else if (unit.id === 'mortar') {
    [-0.7, 0.7].forEach((ax) => {
      const arm = createSculptedArm(
        ax < 0 ? -1 : 1,
        uniformMat,
        polymerMat,
        bootMat
      );
      arm.position.set(ax, 1.0, 0.06);
      arm.rotation.x = -0.35;
      weaponGroup.add(arm);
    });

    const plate = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.01, -0.1],
          [0.64, -0.08],
          [0.56, 0.1],
          [0.2, 0.14],
        ],
        16
      ),
      gunMetalMat
    );
    plate.rotation.x = -Math.PI / 2;
    plate.position.set(0, -1.02, 1.15);
    weaponGroup.add(plate);

    // Bipod legs
    [-0.42, 0.42].forEach((bx) => {
      const bLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 1.28, 8),
        gunAccentMat
      );
      bLeg.position.set(bx, -0.42, 1.56);
      bLeg.rotation.z = bx < 0 ? -0.35 : 0.35;
      weaponGroup.add(bLeg);
    });

    const mortarTube = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.24, -0.95],
          [0.24, -0.6],
          [0.21, 0.75],
          [0.26, 0.85],
          [0.26, 0.95],
        ],
        16
      ),
      helmetMat
    );
    mortarTube.rotation.x = -Math.PI / 2 + 0.45;
    mortarTube.position.set(0, 0.08, 1.38);
    weaponGroup.add(mortarTube);

    muzzlePoint.position.set(0, 0.9, 1.82);
  } else if (unit.id === 'antiair') {
    [-0.72, 0.72].forEach((ax) => {
      const arm = createSculptedArm(
        ax < 0 ? -1 : 1,
        uniformMat,
        polymerMat,
        bootMat
      );
      arm.position.set(ax, 1.04, 0.08);
      arm.rotation.x = -0.5;
      weaponGroup.add(arm);
    });

    const shield = new THREE.Mesh(
      makeBeveledProfileGeo(
        [
          [-0.6, -0.44],
          [0.6, -0.44],
          [0.48, 0.44],
          [-0.48, 0.44],
        ],
        0.12,
        0.03,
        0.03
      ),
      helmetMat
    );
    shield.position.set(0, 0.82, 1.06);
    weaponGroup.add(shield);

    [-0.48, 0.48].forEach((dx) => {
      const ammoDrum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.22, 14),
        vestMat
      );
      ammoDrum.rotation.z = Math.PI / 2;
      ammoDrum.position.set(dx, 0.82, 1.3);
      weaponGroup.add(ammoDrum);
    });

    [-0.24, 0.24].forEach((bx) => {
      const barrel = new THREE.Mesh(
        makeLatheBarrelGeo(
          [
            [0.09, 0],
            [0.072, 1.4],
            [0.1, 1.46],
            [0.1, 1.78],
            [0.075, 1.78],
          ],
          12
        ),
        gunMetalMat
      );
      barrel.position.set(bx, 0.84, 1.05);
      weaponGroup.add(barrel);
    });
    muzzlePoint.position.set(0, 0.84, 2.86);
  } else if (unit.id === 'railgun') {
    [-0.74, 0.74].forEach((ax, i) => {
      const arm = createSculptedArm(
        i === 0 ? -1 : 1,
        uniformMat,
        polymerMat,
        bootMat
      );
      arm.position.set(ax, 1.04, 0.08);
      arm.rotation.x = i === 0 ? -0.6 : -0.42;
      arm.rotation.z = i === 0 ? -0.28 : 0.14;
      weaponGroup.add(arm);
    });

    const body = new THREE.Mesh(
      makeRoundedBoxGeo(0.32, 0.4, 1.48, 0.045),
      gunMetalMat
    );
    body.position.set(0.32, 0.82, 1.02);
    weaponGroup.add(body);

    // Heatsink cooling fins
    for (let f = 0; f < 5; f++) {
      const fin = new THREE.Mesh(
        makeRoundedBoxGeo(0.38, 0.28, 0.08, 0.015),
        gunAccentMat
      );
      fin.position.set(0.32, 0.84, 1.35 + f * 0.26);
      weaponGroup.add(fin);
    }

    [-0.1, 0.1].forEach((ry) => {
      const rail = new THREE.Mesh(
        makeRoundedBoxGeo(0.14, 0.09, 2.25, 0.02),
        gunAccentMat
      );
      rail.position.set(0.32, 0.82 + ry, 2.3);
      weaponGroup.add(rail);
    });

    const coreLine = new THREE.Mesh(
      makeRoundedBoxGeo(0.08, 0.08, 2.05, 0.015),
      new THREE.MeshStandardMaterial({
        color: '#22d3ee',
        emissive: '#06b6d4',
        emissiveIntensity: 1.6,
      })
    );
    coreLine.position.set(0.32, 0.82, 2.3);
    weaponGroup.add(coreLine);

    const holoSight = new THREE.Mesh(
      makeRoundedBoxGeo(0.18, 0.18, 0.42, 0.02),
      lensMat
    );
    holoSight.position.set(0.32, 1.1, 1.15);
    weaponGroup.add(holoSight);

    muzzlePoint.position.set(0.32, 0.82, 3.46);
  } else if (unit.id === 'tesla') {
    [-0.74, 0.74].forEach((ax, i) => {
      const arm = createSculptedArm(
        i === 0 ? -1 : 1,
        uniformMat,
        polymerMat,
        bootMat
      );
      arm.position.set(ax, 1.04, 0.06);
      arm.rotation.x = i === 0 ? -0.6 : -0.42;
      arm.rotation.z = i === 0 ? -0.28 : 0.14;
      weaponGroup.add(arm);
    });

    const body = new THREE.Mesh(
      makeRoundedBoxGeo(0.28, 0.34, 1.18, 0.04),
      gunMetalMat
    );
    body.position.set(0.32, 0.78, 1.0);
    weaponGroup.add(body);

    const coilRings = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.55, 12),
      brassMat
    );
    coilRings.rotation.x = Math.PI / 2;
    coilRings.position.set(0.32, 0.78, 1.55);
    weaponGroup.add(coilRings);

    const prong = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.045, 10, 20),
      new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0ea5e9',
        emissiveIntensity: 1.4,
      })
    );
    prong.position.set(0.32, 0.78, 1.9);
    weaponGroup.add(prong);

    muzzlePoint.position.set(0.32, 0.78, 2.08);
  } else if (unit.id === 'rifle') {
    [-0.72, 0.72].forEach((ax, i) => {
      const arm = createSculptedArm(
        i === 0 ? -1 : 1,
        uniformMat,
        polymerMat,
        bootMat
      );
      arm.position.set(ax, 1.04, 0.06);
      arm.rotation.x = i === 0 ? -0.62 : -0.42;
      arm.rotation.z = i === 0 ? -0.28 : 0.14;
      weaponGroup.add(arm);
    });

    // Tactical M4/AK Carbine: Receiver + M-LOK Handguard + Curved Mag + Stock + Holo Optic + Flash Hider
    const stock = new THREE.Mesh(
      makeBeveledProfileGeo(
        [
          [-0.32, -0.18],
          [0.24, -0.08],
          [0.24, 0.12],
          [-0.32, 0.12],
        ],
        0.16,
        0.02,
        0.02
      ),
      polymerMat
    );
    stock.rotation.y = Math.PI / 2;
    stock.position.set(0.32, 0.76, 0.25);
    weaponGroup.add(stock);

    const body = new THREE.Mesh(
      makeRoundedBoxGeo(0.21, 0.28, 1.08, 0.03),
      gunMetalMat
    );
    body.position.set(0.32, 0.78, 0.94);
    weaponGroup.add(body);

    const handguard = new THREE.Mesh(
      makeRoundedBoxGeo(0.19, 0.22, 0.78, 0.025),
      gunAccentMat
    );
    handguard.position.set(0.32, 0.8, 1.66);
    weaponGroup.add(handguard);

    const vertGrip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.055, 0.26, 10),
      polymerMat
    );
    vertGrip.position.set(0.32, 0.58, 1.72);
    weaponGroup.add(vertGrip);

    const barrel = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.048, 0],
          [0.045, 0.52],
          [0.068, 0.56],
          [0.068, 0.68],
          [0.045, 0.7],
        ],
        12
      ),
      gunMetalMat
    );
    barrel.position.set(0.32, 0.81, 2.02);
    weaponGroup.add(barrel);

    const optic = new THREE.Mesh(
      makeRoundedBoxGeo(0.15, 0.17, 0.34, 0.02),
      gunMetalMat
    );
    optic.position.set(0.32, 1.0, 0.98);
    weaponGroup.add(optic);

    const opticGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.36, 10),
      lensMat
    );
    opticGlass.rotation.x = Math.PI / 2;
    opticGlass.position.set(0.32, 1.0, 0.98);
    weaponGroup.add(opticGlass);

    // Curved Banana Magazine
    const mag = new THREE.Mesh(
      makeBeveledProfileGeo(
        [
          [-0.09, 0.22],
          [0.09, 0.22],
          [0.16, -0.24],
          [-0.02, -0.26],
        ],
        0.11,
        0.015,
        0.015
      ),
      gunAccentMat
    );
    mag.rotation.y = Math.PI / 2;
    mag.position.set(0.32, 0.44, 1.18);
    weaponGroup.add(mag);

    muzzlePoint.position.set(0.32, 0.81, 2.72);
  } else if (unit.id === 'flamethrower' || unit.id === 'cryo') {
    [-0.74, 0.74].forEach((ax, i) => {
      const arm = createSculptedArm(
        i === 0 ? -1 : 1,
        uniformMat,
        polymerMat,
        bootMat
      );
      arm.position.set(ax, 1.0, 0.06);
      arm.rotation.x = i === 0 ? -0.62 : -0.44;
      arm.rotation.z = i === 0 ? -0.28 : 0.14;
      weaponGroup.add(arm);
    });

    const body = new THREE.Mesh(
      makeRoundedBoxGeo(0.28, 0.32, 1.05, 0.04),
      gunMetalMat
    );
    body.position.set(0.35, 0.7, 0.95);
    weaponGroup.add(body);

    const nozzle = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.11, 0],
          [0.09, 0.8],
          [0.14, 0.92],
          [0.14, 1.12],
          [0.08, 1.12],
        ],
        12
      ),
      gunAccentMat
    );
    nozzle.position.set(0.35, 0.72, 1.44);
    weaponGroup.add(nozzle);

    const shroud = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.32, 12),
      new THREE.MeshStandardMaterial({
        color: unit.id === 'cryo' ? '#38bdf8' : '#ea580c',
        roughness: 0.38,
        metalness: 0.65,
      })
    );
    shroud.rotation.x = Math.PI / 2;
    shroud.position.set(0.35, 0.72, 2.38);
    weaponGroup.add(shroud);

    const pilotFlame = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshStandardMaterial({
        color: unit.id === 'cryo' ? '#bae6fd' : '#fb923c',
        emissive: unit.id === 'cryo' ? '#0284c7' : '#f97316',
        emissiveIntensity: 1.6,
      })
    );
    pilotFlame.position.set(0.35, 0.72, 2.6);
    weaponGroup.add(pilotFlame);

    muzzlePoint.position.set(0.35, 0.72, 2.6);
  } else if (unit.id === 'grenadier') {
    const rArm = createSculptedArm(1, uniformMat, polymerMat, bootMat);
    rArm.position.set(0.76, 1.1, 0.06);
    rArm.rotation.x = -0.68;
    weaponGroup.add(rArm);

    const lArm = createSculptedArm(-1, uniformMat, polymerMat, bootMat);
    lArm.position.set(-0.74, 1.04, 0.06);
    lArm.rotation.x = -0.45;
    lArm.rotation.z = -0.25;
    weaponGroup.add(lArm);

    // Sculpted RPG-7 Launcher Tube (Venturi flare + wooden heatguard + optical PGO sight + PG-7 Warhead)
    const tube = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.26, -1.18],
          [0.16, -0.95],
          [0.17, 0.6],
          [0.21, 0.92],
          [0.19, 1.15],
        ],
        16
      ),
      helmetMat
    );
    tube.position.set(0.76, 1.24, 0.55);
    weaponGroup.add(tube);

    const heatguard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.85, 14),
      woodMat
    );
    heatguard.rotation.x = Math.PI / 2;
    heatguard.position.set(0.76, 1.24, 0.35);
    weaponGroup.add(heatguard);

    const rpgSight = new THREE.Mesh(
      makeRoundedBoxGeo(0.14, 0.24, 0.32, 0.02),
      gunMetalMat
    );
    rpgSight.position.set(0.56, 1.38, 0.78);
    weaponGroup.add(rpgSight);

    const warhead = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.08, -0.15],
          [0.27, 0.14],
          [0.24, 0.3],
          [0.04, 0.62],
        ],
        14
      ),
      new THREE.MeshStandardMaterial({
        color: '#f97316',
        emissive: '#ea580c',
        emissiveIntensity: 0.4,
        roughness: 0.35,
        metalness: 0.5,
      })
    );
    warhead.position.set(0.76, 1.24, 1.78);
    weaponGroup.add(warhead);

    muzzlePoint.position.set(0.76, 1.24, 2.38);
  } else if (unit.id === 'sniper') {
    [-0.72, 0.72].forEach((ax, i) => {
      const arm = createSculptedArm(
        i === 0 ? -1 : 1,
        uniformMat,
        polymerMat,
        bootMat
      );
      arm.position.set(ax, 1.04, 0.06);
      arm.rotation.x = i === 0 ? -0.62 : -0.44;
      arm.rotation.z = i === 0 ? -0.28 : 0.14;
      weaponGroup.add(arm);
    });

    // Precision Anti-Materiel Sniper Rifle (Chassis Stock + Cheek Riser + Fluted Barrel + Muzzle Brake + Long Scope + Bipod)
    const stock = new THREE.Mesh(
      makeBeveledProfileGeo(
        [
          [-0.78, -0.16],
          [0.75, -0.12],
          [0.75, 0.14],
          [-0.25, 0.14],
          [-0.45, 0.22],
          [-0.78, 0.18],
        ],
        0.18,
        0.025,
        0.025
      ),
      vestMat
    );
    stock.rotation.y = Math.PI / 2;
    stock.position.set(0.28, 0.78, 0.92);
    weaponGroup.add(stock);

    const longBarrel = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.07, 0],
          [0.055, 1.65],
          [0.09, 1.7],
          [0.09, 1.94],
          [0.055, 1.94],
        ],
        14
      ),
      gunMetalMat
    );
    longBarrel.position.set(0.28, 0.84, 1.6);
    weaponGroup.add(longBarrel);

    const scope = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.08, -0.4],
          [0.075, -0.22],
          [0.06, -0.15],
          [0.06, 0.15],
          [0.105, 0.25],
          [0.105, 0.44],
        ],
        14
      ),
      gunMetalMat
    );
    scope.position.set(0.28, 1.04, 1.18);
    weaponGroup.add(scope);

    const scopeLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.04, 12),
      lensMat
    );
    scopeLens.rotation.x = Math.PI / 2;
    scopeLens.position.set(0.28, 1.04, 1.62);
    weaponGroup.add(scopeLens);

    [-0.18, 0.18].forEach((bx) => {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.035, 0.48, 8),
        gunAccentMat
      );
      leg.position.set(0.28 + bx, 0.56, 1.95);
      leg.rotation.z = bx < 0 ? 0.35 : -0.35;
      weaponGroup.add(leg);
    });

    muzzlePoint.position.set(0.28, 0.84, 3.55);
  } else if (unit.id === 'fpv') {
    [-0.68, 0.68].forEach((ax, i) => {
      const arm = createSculptedArm(
        i === 0 ? -1 : 1,
        uniformMat,
        polymerMat,
        bootMat
      );
      arm.position.set(ax, 1.04, 0.06);
      arm.rotation.x = -0.48;
      arm.rotation.z = i === 0 ? -0.22 : 0.22;
      weaponGroup.add(arm);
    });

    const controller = new THREE.Mesh(
      makeRoundedBoxGeo(0.86, 0.18, 0.54, 0.03),
      bootMat
    );
    controller.position.set(0, 0.78, 0.82);
    controller.rotation.x = -0.35;
    weaponGroup.add(controller);

    const screenMesh = new THREE.Mesh(
      makeRoundedBoxGeo(0.56, 0.06, 0.34, 0.015),
      new THREE.MeshStandardMaterial({
        color: '#22d3ee',
        emissive: '#0891b2',
        emissiveIntensity: 0.8,
      })
    );
    screenMesh.position.set(0, 0.88, 0.82);
    screenMesh.rotation.x = -0.35;
    weaponGroup.add(screenMesh);

    const rcAnt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.48, 8),
      gunAccentMat
    );
    rcAnt.position.set(0.28, 1.08, 0.95);
    weaponGroup.add(rcAnt);

    droneGroup = new THREE.Group();
    droneGroup.position.set(0, 4.1, 0.6);
    root.add(droneGroup);

    const dCore = new THREE.Mesh(
      makeRoundedBoxGeo(0.56, 0.2, 0.68, 0.04),
      gunMetalMat
    );
    dCore.castShadow = true;
    droneGroup.add(dCore);

    const dCam = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      lensMat
    );
    dCam.position.set(0, 0.02, 0.36);
    droneGroup.add(dCam);

    const payload = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.02, -0.28],
          [0.14, -0.2],
          [0.14, 0.16],
          [0.03, 0.3],
        ],
        12
      ),
      new THREE.MeshStandardMaterial({
        color: '#f97316',
        emissive: '#ea580c',
        emissiveIntensity: 0.5,
        roughness: 0.35,
      })
    );
    payload.position.set(0, -0.2, 0.05);
    droneGroup.add(payload);

    const armA = new THREE.Mesh(
      makeRoundedBoxGeo(1.48, 0.08, 0.12, 0.02),
      gunAccentMat
    );
    armA.rotation.y = Math.PI / 4;
    droneGroup.add(armA);

    const armB = new THREE.Mesh(
      makeRoundedBoxGeo(1.48, 0.08, 0.12, 0.02),
      gunAccentMat
    );
    armB.rotation.y = -Math.PI / 4;
    droneGroup.add(armB);

    droneRotors = [];
    const rotorMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
    });
    [
      [-0.5, 0.12, -0.5],
      [0.5, 0.12, -0.5],
      [-0.5, 0.12, 0.5],
      [0.5, 0.12, 0.5],
    ].forEach(([rx, ry, rz]) => {
      const guard = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.03, 6, 16),
        polymerMat
      );
      guard.rotation.x = Math.PI / 2;
      guard.position.set(rx, ry, rz);
      droneGroup!.add(guard);

      const motor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.14, 10),
        bootMat
      );
      motor.position.set(rx, ry - 0.05, rz);
      droneGroup!.add(motor);

      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.02, 0.09),
        rotorMat
      );
      blade.position.set(rx, ry + 0.03, rz);
      droneGroup!.add(blade);
      droneRotors!.push(blade);
    });

    muzzlePoint.position.set(0, 0.9, 1.0);
  } else if (unit.id === 'pickup') {
    [-0.68, 0.68].forEach((ax) => {
      const arm = createSculptedArm(
        ax < 0 ? -1 : 1,
        uniformMat,
        polymerMat,
        bootMat
      );
      arm.position.set(ax, 1.12, 0.08);
      arm.rotation.x = -0.52;
      arm.rotation.z = ax < 0 ? -0.25 : 0.25;
      weaponGroup.add(arm);
    });

    const gunShield = new THREE.Mesh(
      makeBeveledProfileGeo(
        [
          [-0.5, -0.36],
          [0.5, -0.36],
          [0.38, 0.36],
          [-0.38, 0.36],
        ],
        0.1,
        0.025,
        0.025
      ),
      helmetMat
    );
    gunShield.position.set(0, 1.14, 0.98);
    weaponGroup.add(gunShield);

    const receiver = new THREE.Mesh(
      makeRoundedBoxGeo(0.34, 0.36, 1.28, 0.04),
      gunMetalMat
    );
    receiver.position.set(0, 1.04, 0.94);
    weaponGroup.add(receiver);

    const ammoBox = new THREE.Mesh(
      makeRoundedBoxGeo(0.28, 0.34, 0.46, 0.03),
      vestMat
    );
    ammoBox.position.set(-0.34, 0.98, 1.06);
    weaponGroup.add(ammoBox);

    const heavyBarrel = new THREE.Mesh(
      makeLatheBarrelGeo(
        [
          [0.11, 0],
          [0.11, 0.5],
          [0.08, 0.54],
          [0.075, 1.82],
          [0.11, 1.88],
          [0.11, 2.08],
          [0.08, 2.08],
        ],
        12
      ),
      gunAccentMat
    );
    heavyBarrel.position.set(0, 1.06, 1.44);
    weaponGroup.add(heavyBarrel);

    muzzlePoint.position.set(0, 1.06, 3.55);
  } else {
    // Heavy 6-Barrel Minigun Unit
    [-0.78, 0.78].forEach((ax) => {
      const arm = createSculptedArm(
        ax < 0 ? -1 : 1,
        uniformMat,
        polymerMat,
        bootMat
      );
      arm.position.set(ax, 1.0, 0.06);
      arm.rotation.x = -0.32;
      weaponGroup.add(arm);
    });

    const housing = new THREE.Mesh(
      makeRoundedBoxGeo(0.56, 0.54, 0.98, 0.06),
      gunMetalMat
    );
    housing.position.set(0.45, 0.54, 0.88);
    weaponGroup.add(housing);

    const handle = new THREE.Mesh(
      makeCurvedPipeGeo(
        [
          [0.24, 0.65, 0.78],
          [0.24, 0.92, 0.78],
          [0.66, 0.92, 0.78],
          [0.66, 0.65, 0.78],
        ],
        0.045,
        12
      ),
      bootMat
    );
    weaponGroup.add(handle);

    minigunBarrels = new THREE.Group();
    minigunBarrels.position.set(0.45, 0.54, 1.9);
    for (let b = 0; b < 6; b++) {
      const angle = (b / 6) * Math.PI * 2;
      const bMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.045, 1.52, 8),
        gunAccentMat
      );
      bMesh.rotation.x = Math.PI / 2;
      bMesh.position.set(Math.cos(angle) * 0.145, Math.sin(angle) * 0.145, 0);
      minigunBarrels.add(bMesh);
    }
    [0.25, 0.55].forEach((cz) => {
      const clampRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.11, 14),
        gunMetalMat
      );
      clampRing.rotation.x = Math.PI / 2;
      clampRing.position.z = cz;
      minigunBarrels!.add(clampRing);
    });

    weaponGroup.add(minigunBarrels);
    muzzlePoint.position.set(0.45, 0.54, 2.68);
  }

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(
      unit.id === 'flamethrower' || unit.id === 'cryo' ? 0.44 : 0.28,
      10,
      10
    ),
    new THREE.MeshBasicMaterial({
      color:
        unit.id === 'flamethrower'
          ? '#fb923c'
          : unit.id === 'cryo' || unit.id === 'tesla' || unit.id === 'railgun'
          ? '#38bdf8'
          : '#fde047',
      transparent: true,
      opacity: 0.9,
    })
  );
  muzzleFlash.visible = false;
  muzzlePoint.add(muzzleFlash);
  weaponGroup.add(muzzlePoint);

  return {
    root,
    upperBody,
    weaponGroup,
    muzzlePoint,
    muzzleFlash,
    minigunBarrels,
    droneGroup,
    droneRotors,
    chassisGroup,
    rocketPodPoint,
    smashArm,
    levelRing,
  };
}

export interface ZombieRig {
  root: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  upperBody: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  coreMesh?: THREE.Mesh;
  shockwaveRing?: THREE.Mesh;
  hpBillboard: THREE.Group;
  hpBarFill: THREE.Mesh;
  hpBarWidth: number;
}

export function buildZombieRig(
  type: ZombieTypeId,
  textures: TdTextureSet
): ZombieRig {
  const def = ZOMBIE_DEFINITIONS[type];
  const s = def.scale;
  const root = new THREE.Group();

  const skinMat = textures.getMat(
    `z:skin:${def.skinColor}`,
    () =>
      new THREE.MeshStandardMaterial({
        color: def.skinColor,
        roughness: 0.72,
        metalness: 0.04,
      })
  );
  const shirtMat = textures.getMat(
    `z:shirt:${def.shirtColor}`,
    () =>
      new THREE.MeshStandardMaterial({
        color: def.shirtColor,
        roughness: 0.86,
        metalness: 0.04,
      })
  );
  const pantsMat = textures.getMat(
    'z:pants',
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1f2937',
        roughness: 0.85,
      })
  );
  const faceMat = textures.getMat(
    'z:face',
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.zombieFaceMap,
        roughness: 0.55,
      })
  );

  const legGeo = textures.getGeo(
    `z:leg:${type}`,
    () => new THREE.CapsuleGeometry(0.22 * s, 0.58 * s, 3, 6)
  );
  const footGeo = textures.getGeo(
    `z:foot:${type}`,
    () => makeRoundedBoxGeo(0.42 * s, 0.2 * s, 0.58 * s, 0.04 * s)
  );

  // Articulated Sculpted Zombie Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.28 * s, 1.06 * s, 0);
  const lLegMesh = new THREE.Mesh(legGeo, pantsMat);
  lLegMesh.position.y = -0.5 * s;
  leftLeg.add(lLegMesh);
  const lFoot = new THREE.Mesh(footGeo, pantsMat);
  lFoot.position.set(0, -0.94 * s, 0.08 * s);
  leftLeg.add(lFoot);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.28 * s, 1.06 * s, 0);
  const rLegMesh = new THREE.Mesh(legGeo, pantsMat);
  rLegMesh.position.y = -0.5 * s;
  rightLeg.add(rLegMesh);
  const rFoot = new THREE.Mesh(footGeo, pantsMat);
  rFoot.position.set(0, -0.94 * s, 0.08 * s);
  rightLeg.add(rFoot);
  root.add(rightLeg);

  const upperBody = new THREE.Group();
  root.add(upperBody);

  const torsoGeo = textures.getGeo(
    `z:torso:${type}`,
    () => makeRoundedBoxGeo(1.08 * s, 1.15 * s, 0.62 * s, 0.1 * s)
  );
  const torso = new THREE.Mesh(torsoGeo, shirtMat);
  torso.position.y = 1.62 * s;
  torso.castShadow = true;
  upperBody.add(torso);

  let coreMesh: THREE.Mesh | undefined;
  let shockwaveRing: THREE.Mesh | undefined;

  if (type === 'armored') {
    const steelMat = textures.getMat(
      'z:armored:steel',
      () =>
        new THREE.MeshStandardMaterial({
          color: '#475569',
          roughness: 0.28,
          metalness: 0.86,
        })
    );
    const vest = new THREE.Mesh(
      textures.getGeo(
        'z:armored:vest',
        () => makeRoundedBoxGeo(1.22 * s, 0.9 * s, 0.74 * s, 0.06 * s)
      ),
      steelMat
    );
    vest.position.y = 1.66 * s;
    upperBody.add(vest);

    const helm = new THREE.Mesh(
      textures.getGeo('z:armored:helm', () =>
        makeLatheBarrelGeo(
          [
            [0.01, 0.34 * s],
            [0.45 * s, 0.22 * s],
            [0.5 * s, -0.14 * s],
          ],
          12
        )
      ),
      steelMat
    );
    helm.rotation.x = -Math.PI / 2;
    helm.position.set(0, 2.86 * s, 0);
    upperBody.add(helm);

    const shieldMat = textures.getMat(
      'z:armored:shieldMat',
      () =>
        new THREE.MeshStandardMaterial({
          color: '#1e293b',
          roughness: 0.35,
          metalness: 0.78,
        })
    );
    const shield = new THREE.Mesh(
      textures.getGeo('z:armored:shield', () =>
        makeBeveledProfileGeo(
          [
            [-0.56 * s, -0.78 * s],
            [0.56 * s, -0.78 * s],
            [0.48 * s, 0.78 * s],
            [-0.48 * s, 0.78 * s],
          ],
          0.18 * s,
          0.04 * s,
          0.04 * s
        )
      ),
      shieldMat
    );
    shield.position.set(-0.48 * s, 1.62 * s, 0.74 * s);
    shield.castShadow = true;
    upperBody.add(shield);
  } else if (type === 'toxic') {
    const cryMat = textures.getMat(
      'z:toxic:cry',
      () =>
        new THREE.MeshStandardMaterial({
          color: '#bef264',
          emissive: '#84cc16',
          emissiveIntensity: 1.0,
          roughness: 0.22,
          metalness: 0.18,
        })
    );
    [-0.36 * s, 0, 0.36 * s].forEach((cx, idx) => {
      const crystal = new THREE.Mesh(
        textures.getGeo(
          `z:toxic:cone:${idx === 1 ? 'c' : 's'}`,
          () =>
            new THREE.ConeGeometry(
              (idx === 1 ? 0.28 : 0.2) * s,
              (idx === 1 ? 1.05 : 0.85) * s,
              6
            )
        ),
        cryMat
      );
      crystal.position.set(cx, 2.32 * s, -0.35 * s);
      crystal.rotation.z = idx === 0 ? 0.38 : idx === 2 ? -0.38 : 0;
      crystal.rotation.x = -0.32;
      upperBody.add(crystal);
    });
  } else if (type === 'tank') {
    const armorMat = textures.getMat(
      'z:tank:armor',
      () =>
        new THREE.MeshStandardMaterial({
          color: '#334155',
          roughness: 0.34,
          metalness: 0.82,
        })
    );
    const padGeo = textures.getGeo('z:tank:pad', () =>
      makeRoundedBoxGeo(0.48 * s, 0.48 * s, 0.78 * s, 0.06 * s)
    );
    [-0.76 * s, 0.76 * s].forEach((px) => {
      const pad = new THREE.Mesh(padGeo, armorMat);
      pad.position.set(px, 2.06 * s, 0);
      upperBody.add(pad);
    });
  } else if (type === 'boss') {
    const bossArmorMat = textures.getMat(
      'z:boss:armor',
      () =>
        new THREE.MeshStandardMaterial({
          color: '#7f1d1d',
          roughness: 0.28,
          metalness: 0.78,
        })
    );
    const goldMat = textures.getMat(
      'z:boss:gold',
      () =>
        new THREE.MeshStandardMaterial({
          color: '#eab308',
          roughness: 0.22,
          metalness: 0.9,
        })
    );
    const coreMat = textures.getMat(
      'z:boss:coreMat',
      () =>
        new THREE.MeshStandardMaterial({
          color: '#ef4444',
          emissive: '#dc2626',
          emissiveIntensity: 1.5,
        })
    );
    const core = new THREE.Mesh(
      textures.getGeo(
        'z:boss:core',
        () => new THREE.OctahedronGeometry(0.32 * s, 0)
      ),
      coreMat
    );
    core.position.set(0, 1.66 * s, 0.38 * s);
    upperBody.add(core);

    const crown = new THREE.Mesh(
      textures.getGeo('z:boss:crown', () =>
        makeRoundedBoxGeo(0.95 * s, 0.34 * s, 0.95 * s, 0.05 * s)
      ),
      goldMat
    );
    crown.position.set(0, 2.95 * s, 0);
    upperBody.add(crown);

    const padGeo = textures.getGeo('z:boss:pad', () =>
      makeRoundedBoxGeo(0.54 * s, 0.56 * s, 0.82 * s, 0.06 * s)
    );
    [-0.8 * s, 0.8 * s].forEach((px) => {
      const pad = new THREE.Mesh(padGeo, bossArmorMat);
      pad.position.set(px, 2.1 * s, 0);
      upperBody.add(pad);
    });
  } else if (type === 'giantBoss') {
    const obsidianMat = textures.getMat(
      'z:gb:obsidian',
      () =>
        new THREE.MeshStandardMaterial({
          color: '#1e1b4b',
          roughness: 0.26,
          metalness: 0.85,
        })
    );
    const crimsonNeonMat = textures.getMat(
      'z:gb:crimson',
      () =>
        new THREE.MeshStandardMaterial({
          color: '#fb7185',
          emissive: '#e11d48',
          emissiveIntensity: 1.85,
          roughness: 0.18,
        })
    );
    const goldSpikeMat = textures.getMat(
      'z:gb:gold',
      () =>
        new THREE.MeshStandardMaterial({
          color: '#f59e0b',
          roughness: 0.2,
          metalness: 0.92,
        })
    );

    const chestPlate = new THREE.Mesh(
      textures.getGeo('z:gb:chest', () =>
        makeBeveledProfileGeo(
          [
            [-0.64 * s, -0.46 * s],
            [0.64 * s, -0.46 * s],
            [0.54 * s, 0.48 * s],
            [-0.54 * s, 0.48 * s],
          ],
          0.78 * s,
          0.07 * s,
          0.07 * s
        )
      ),
      obsidianMat
    );
    chestPlate.position.set(0, 1.68 * s, 0);
    chestPlate.castShadow = true;
    upperBody.add(chestPlate);

    coreMesh = new THREE.Mesh(
      textures.getGeo(
        'z:gb:core',
        () => new THREE.OctahedronGeometry(0.38 * s, 0)
      ),
      crimsonNeonMat
    );
    coreMesh.position.set(0, 1.7 * s, 0.46 * s);
    upperBody.add(coreMesh);

    const crown = new THREE.Mesh(
      textures.getGeo('z:gb:crown', () =>
        makeRoundedBoxGeo(1.02 * s, 0.34 * s, 1.02 * s, 0.06 * s)
      ),
      goldSpikeMat
    );
    crown.position.set(0, 2.98 * s, 0);
    upperBody.add(crown);

    const hornGeo = textures.getGeo(
      'z:gb:horn',
      () => new THREE.ConeGeometry(0.16 * s, 0.88 * s, 8)
    );
    [-0.48 * s, 0.48 * s].forEach((hx, idx) => {
      const horn = new THREE.Mesh(hornGeo, crimsonNeonMat);
      horn.position.set(hx, 3.25 * s, 0.1 * s);
      horn.rotation.z = idx === 0 ? 0.35 : -0.35;
      upperBody.add(horn);
    });

    const padGeo = textures.getGeo('z:gb:pad', () =>
      makeRoundedBoxGeo(0.66 * s, 0.62 * s, 0.9 * s, 0.08 * s)
    );
    const spikeGeo = textures.getGeo(
      'z:gb:spike',
      () => new THREE.ConeGeometry(0.18 * s, 0.68 * s, 6)
    );
    [-0.92 * s, 0.92 * s].forEach((px, idx) => {
      const pad = new THREE.Mesh(padGeo, obsidianMat);
      pad.position.set(px, 2.15 * s, 0);
      upperBody.add(pad);

      const spike = new THREE.Mesh(spikeGeo, goldSpikeMat);
      spike.position.set(px + (idx === 0 ? -0.15 * s : 0.15 * s), 2.7 * s, 0);
      spike.rotation.z = idx === 0 ? 0.42 : -0.42;
      upperBody.add(spike);
    });

    shockwaveRing = new THREE.Mesh(
      textures.getGeo(
        'z:gb:ring',
        () => new THREE.RingGeometry(0.75 * s, 1.05 * s, 28)
      ),
      new THREE.MeshBasicMaterial({
        color: '#f43f5e',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7,
      })
    );
    shockwaveRing.rotation.x = -Math.PI / 2;
    shockwaveRing.position.y = 0.14;
    root.add(shockwaveRing);
  }

  // Articulated Zombie Arms
  const armR = (type === 'giantBoss' ? 0.24 : 0.19) * s;
  const armGeo = textures.getGeo(
    `z:arm:${type}`,
    () => new THREE.CapsuleGeometry(armR, 0.72 * s, 3, 6)
  );
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.78 * s, 2.1 * s, 0);
  const lArmMesh = new THREE.Mesh(armGeo, skinMat);
  lArmMesh.position.set(0, -0.4 * s, 0.28 * s);
  lArmMesh.rotation.x = -Math.PI / 2.2;
  leftArm.add(lArmMesh);
  upperBody.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.78 * s, 2.1 * s, 0);
  const rArmMesh = new THREE.Mesh(armGeo, skinMat);
  rArmMesh.position.set(0, -0.4 * s, 0.28 * s);
  rArmMesh.rotation.x = -Math.PI / 2.2;
  rightArm.add(rArmMesh);
  upperBody.add(rightArm);

  const head = new THREE.Mesh(
    textures.getGeo(
      `z:head:${type}`,
      () => makeRoundedBoxGeo(0.76 * s, 0.76 * s, 0.76 * s, 0.12 * s)
    ),
    [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat]
  );
  head.position.set(0, 2.58 * s, 0);
  head.castShadow = true;
  upperBody.add(head);

  // Overhead Zombie Name + Health Bar Billboard
  const hpBillboard = new THREE.Group();
  hpBillboard.position.set(0, 3.65 * s, 0);
  root.add(hpBillboard);

  const hpBarWidth = 1.65 * Math.min(1.85, s);
  const labelPlate = new THREE.Mesh(
    textures.getGeo(
      `z:lblGeo:${type}`,
      () => new THREE.PlaneGeometry(hpBarWidth + 0.35, 0.44)
    ),
    textures.getMat(
      `z:lblMat:${type}`,
      () =>
        new THREE.MeshBasicMaterial({
          map: textures.zombieLabelMaps[type],
          transparent: true,
          side: THREE.DoubleSide,
        })
    )
  );
  labelPlate.position.set(0, 0.36, 0);
  hpBillboard.add(labelPlate);

  const hpBg = new THREE.Mesh(
    textures.getGeo(
      `z:hpBgGeo:${type}`,
      () => new THREE.PlaneGeometry(hpBarWidth + 0.1, 0.24)
    ),
    textures.getMat(
      'z:hpBgMat',
      () =>
        new THREE.MeshBasicMaterial({
          color: '#0f172a',
          side: THREE.DoubleSide,
        })
    )
  );
  hpBillboard.add(hpBg);

  const hpBarFill = new THREE.Mesh(
    textures.getGeo(
      `z:hpFillGeo:${type}`,
      () => new THREE.PlaneGeometry(hpBarWidth, 0.16)
    ),
    textures.hpGreenMat
  );
  hpBarFill.position.set(0, 0, 0.02);
  hpBillboard.add(hpBarFill);

  return {
    root,
    leftLeg,
    rightLeg,
    upperBody,
    leftArm,
    rightArm,
    coreMesh,
    shockwaveRing,
    hpBillboard,
    hpBarFill,
    hpBarWidth,
  };
}

export interface FirstPersonWeaponRig {
  root: THREE.Group;
  weaponPivot: THREE.Group;
  muzzlePoint: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
}

export function buildFirstPersonRifle(
  textures: TdTextureSet
): FirstPersonWeaponRig {
  const root = new THREE.Group();
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.3, -0.26, -0.48);
  root.add(weaponPivot);

  const sleeveMat = new THREE.MeshStandardMaterial({
    color: '#3f4f38',
    map: textures.camoMap,
    roughness: 0.78,
    metalness: 0.05,
  });
  const gloveMat = new THREE.MeshStandardMaterial({
    color: '#1b1f27',
    roughness: 0.65,
    metalness: 0.12,
  });
  const gunMetalMat = new THREE.MeshStandardMaterial({
    color: '#222834',
    roughness: 0.34,
    metalness: 0.78,
  });
  const railMat = new THREE.MeshStandardMaterial({
    color: '#374151',
    roughness: 0.42,
    metalness: 0.65,
  });
  const polymerMat = new THREE.MeshStandardMaterial({
    color: '#14171e',
    roughness: 0.68,
    metalness: 0.18,
  });
  const opticGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#38bdf8',
    roughness: 0.1,
    metalness: 0.1,
    transparent: true,
    opacity: 0.35,
  });

  // Sculpted Upper + Lower Receiver (pointing down -Z)
  const receiver = new THREE.Mesh(
    makeRoundedBoxGeo(0.075, 0.095, 0.34, 0.012),
    gunMetalMat
  );
  receiver.position.set(0, 0.01, -0.02);
  weaponPivot.add(receiver);

  // Stock buffer tube extending back (+Z)
  const stockTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.22, 12),
    railMat
  );
  stockTube.rotation.x = Math.PI / 2;
  stockTube.position.set(0, 0.015, 0.23);
  weaponPivot.add(stockTube);

  // M-LOK Ventilated Handguard
  const handguard = new THREE.Mesh(
    makeRoundedBoxGeo(0.068, 0.078, 0.32, 0.014),
    railMat
  );
  handguard.position.set(0, 0.02, -0.34);
  weaponPivot.add(handguard);

  // Top Picatinny Rail
  const topRail = new THREE.Mesh(
    makeRoundedBoxGeo(0.036, 0.018, 0.54, 0.004),
    polymerMat
  );
  topRail.position.set(0, 0.065, -0.17);
  weaponPivot.add(topRail);

  // Contoured Barrel + Fluted Suppressor (LatheGeometry rotated to -Z)
  const barrel = new THREE.Mesh(
    makeLatheBarrelGeo(
      [
        [0.014, 0],
        [0.014, 0.18],
        [0.026, 0.19],
        [0.026, 0.36],
        [0.022, 0.37],
      ],
      16
    ),
    gunMetalMat
  );
  barrel.rotation.y = Math.PI;
  barrel.position.set(0, 0.024, -0.49);
  weaponPivot.add(barrel);

  // Curved Tactical Magazine
  const mag = new THREE.Mesh(
    makeBeveledProfileGeo(
      [
        [-0.035, 0.09],
        [0.035, 0.09],
        [0.055, -0.11],
        [-0.015, -0.11],
      ],
      0.044,
      0.008,
      0.008
    ),
    polymerMat
  );
  mag.rotation.y = Math.PI / 2;
  mag.position.set(0, -0.1, -0.1);
  weaponPivot.add(mag);

  // Pistol Grip + Angled Foregrip
  const grip = new THREE.Mesh(
    makeRoundedBoxGeo(0.048, 0.125, 0.06, 0.01),
    polymerMat
  );
  grip.position.set(0, -0.075, 0.075);
  grip.rotation.x = 0.28;
  weaponPivot.add(grip);

  const foregrip = new THREE.Mesh(
    makeRoundedBoxGeo(0.044, 0.09, 0.048, 0.008),
    polymerMat
  );
  foregrip.position.set(0, -0.055, -0.35);
  foregrip.rotation.x = -0.18;
  weaponPivot.add(foregrip);

  // Holographic Sight Housing + Glowing Reticle Dot
  const opticHousing = new THREE.Mesh(
    makeRoundedBoxGeo(0.064, 0.058, 0.09, 0.008),
    polymerMat
  );
  opticHousing.position.set(0, 0.102, -0.03);
  weaponPivot.add(opticHousing);

  const opticLens = new THREE.Mesh(
    new THREE.PlaneGeometry(0.044, 0.036),
    opticGlassMat
  );
  opticLens.position.set(0, 0.104, -0.077);
  weaponPivot.add(opticLens);

  const redDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.004, 8, 8),
    new THREE.MeshBasicMaterial({ color: '#fb7185' })
  );
  redDot.position.set(0, 0.104, -0.055);
  weaponPivot.add(redDot);

  // Right Forearm & Gloved Hand on Grip
  const rightArm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.052, 0.24, 6, 10),
    sleeveMat
  );
  rightArm.position.set(0.08, -0.14, 0.22);
  rightArm.rotation.set(1.15, 0, -0.22);
  weaponPivot.add(rightArm);

  const rightGlove = new THREE.Mesh(
    makeRoundedBoxGeo(0.075, 0.085, 0.095, 0.016),
    gloveMat
  );
  rightGlove.position.set(0.005, -0.068, 0.075);
  weaponPivot.add(rightGlove);

  // Left Forearm & Gloved Support Hand on Handguard
  const leftArm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.052, 0.28, 6, 10),
    sleeveMat
  );
  leftArm.position.set(-0.18, -0.14, -0.12);
  leftArm.rotation.set(1.22, -0.58, 0.25);
  weaponPivot.add(leftArm);

  const leftGlove = new THREE.Mesh(
    makeRoundedBoxGeo(0.078, 0.078, 0.095, 0.016),
    gloveMat
  );
  leftGlove.position.set(-0.01, -0.038, -0.35);
  weaponPivot.add(leftGlove);

  // Muzzle Point & Muzzle Flash
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.024, -0.87);
  weaponPivot.add(muzzlePoint);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 8, 8),
    new THREE.MeshBasicMaterial({
      color: '#fde047',
      transparent: true,
      opacity: 0.9,
    })
  );
  muzzleFlash.scale.set(1, 1, 2.2);
  muzzleFlash.position.set(0, 0.024, -0.9);
  muzzleFlash.visible = false;
  weaponPivot.add(muzzleFlash);

  return {
    root,
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
  };
}

