import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { getBuffById } from '../data/tdBuffs';
import {
  applyPlayerXp,
  DEFAULT_MILITARY_UNITS,
  GAME_MODES,
  TD_WAYPOINTS,
  WAVE_MODIFIERS,
  ZOMBIE_DEFINITIONS,
} from '../data/tdUnitsAndLuau';
import {
  buildFirstPersonRifle,
  buildMilitarySoldier,
  buildZombieRig,
  createTdTextures,
  FirstPersonWeaponRig,
  SoldierRig,
  TdTextureSet,
  ZombieRig,
} from '../three/tdModels';
import {
  AbilityId,
  CameraViewMode,
  GameModeId,
  GraphicsQuality,
  PlacedTower,
  RoadTrapType,
  TdHudState,
  TimeOfDay,
  UnitDefinition,
  UnitTypeId,
  ZombieTypeId,
} from '../types/td';
import { playStudioSound, unlockStudioAudio } from '../utils/studioAudio';
import type { MobileInputState } from './MobileFpsControls';

interface TowerDefenseViewportProps {
  screen: 'lobby' | 'arena';
  viewMode: CameraViewMode;
  graphicsQuality: GraphicsQuality;
  units: UnitDefinition[];
  towers: PlacedTower[];
  placingUnitId: UnitTypeId | null;
  placingTrap: RoadTrapType | null;
  selectedTowerId: string | null;
  hudState: TdHudState;
  timeOfDay: TimeOfDay;
  muted: boolean;
  startWaveSignal: number;
  resetSignal: number;
  abilitySignal: { id: AbilityId; seq: number } | null;
  mobileInputRef?: React.MutableRefObject<MobileInputState>;
  onPlaceTower: (unitId: UnitTypeId, x: number, z: number) => void;
  onPlaceTrap: (trapType: RoadTrapType, x: number, z: number) => void;
  onSelectTower: (towerId: string | null) => void;
  onTowerKill: (killsByTower: Record<string, number>) => void;
  onWaveCleared: () => void;
  onNotify: (msg: string) => void;
  onSelectLobbyMode: (modeId: GameModeId) => void;
  onOpenShop: () => void;
  onPointerLockChange?: (locked: boolean) => void;
  onHudUpdate: (patch: Partial<TdHudState> | ((prev: TdHudState) => TdHudState)) => void;
}

interface ActiveZombie {
  id: string;
  type: ZombieTypeId;
  hp: number;
  maxHp: number;
  speed: number;
  slowTimer: number;
  freezeTimer: number;
  reward: number;
  baseDamage: number;
  wpIndex: number;
  progress: number;
  x: number;
  z: number;
  rig: ZombieRig;
}

interface ActiveTracer {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  isExplosion: boolean;
  baseScale: number;
}

interface ActiveRoadTrap {
  id: string;
  type: RoadTrapType;
  x: number;
  z: number;
  life: number;
  group: THREE.Group;
}

interface ActiveSupplyDrop {
  id: string;
  x: number;
  z: number;
  life: number;
  group: THREE.Group;
}

interface ActiveDamagePopup {
  sprite: THREE.Sprite;
  life: number;
  maxLife: number;
}

const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _rayHit = new THREE.Vector3();
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _vD = new THREE.Vector3();
const _rocketPos = new THREE.Vector3();
const _spreadL = new THREE.Vector3();
const _spreadR = new THREE.Vector3();
const _center = new THREE.Vector3();
const _hitPt = new THREE.Vector3();
const _sphere = new THREE.Sphere();
const _dummy = new THREE.Object3D();

function distToSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): number {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const lenSq = vx * vx + vz * vz;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, (wx * vx + wz * vz) / lenSq)) : 0;
  const cx = ax + t * vx;
  const cz = az + t * vz;
  return Math.hypot(px - cx, pz - cz);
}

function isNearRoad(x: number, z: number): boolean {
  for (let i = 0; i < TD_WAYPOINTS.length - 1; i++) {
    const a = TD_WAYPOINTS[i];
    const b = TD_WAYPOINTS[i + 1];
    if (distToSegment(x, z, a.x, a.z, b.x, b.z) < 3.1) {
      return true;
    }
  }
  return false;
}

function drawBaseHpCanvas(
  ctx: CanvasRenderingContext2D,
  hp: number,
  maxHp: number
) {
  ctx.clearRect(0, 0, 512, 128);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fillRect(8, 8, 496, 112);

  const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  const color =
    ratio > 0.5 ? '#22c55e' : ratio > 0.25 ? '#facc15' : '#ef4444';

  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`БАЗА HQ: ${hp} / ${maxHp} HP`, 256, 44);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(36, 76, 440, 26);

  ctx.fillStyle = color;
  ctx.fillRect(36, 76, Math.max(0, Math.round(440 * ratio)), 26);
}

function createLobbyPadLabel(
  title: string,
  subtitle: string,
  accentColor: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fillRect(6, 6, 500, 132);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 132);

  ctx.fillStyle = accentColor;
  ctx.font = 'bold 38px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 52);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, 256, 100);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export const TowerDefenseViewport: React.FC<TowerDefenseViewportProps> = ({
  screen,
  viewMode,
  graphicsQuality,
  units,
  towers,
  placingUnitId,
  placingTrap,
  selectedTowerId,
  hudState,
  timeOfDay,
  muted,
  startWaveSignal,
  resetSignal,
  abilitySignal,
  mobileInputRef,
  onPlaceTower,
  onPlaceTrap,
  onSelectTower,
  onTowerKill,
  onWaveCleared,
  onNotify,
  onSelectLobbyMode,
  onOpenShop,
  onPointerLockChange,
  onHudUpdate,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  const screenRef = useRef(screen);
  const viewModeRef = useRef(viewMode);
  const graphicsQualityRef = useRef(graphicsQuality);
  const unitsRef = useRef(units);
  const towersRef = useRef(towers);
  const placingRef = useRef(placingUnitId);
  const placingTrapRef = useRef(placingTrap);
  const selectedTowerRef = useRef(selectedTowerId);
  const hudRef = useRef(hudState);
  const timeOfDayRef = useRef(timeOfDay);
  const mutedRef = useRef(muted);
  const mobileInputPropRef = useRef(mobileInputRef);
  const cbRef = useRef({
    onPlaceTower,
    onPlaceTrap,
    onSelectTower,
    onTowerKill,
    onWaveCleared,
    onNotify,
    onSelectLobbyMode,
    onOpenShop,
    onPointerLockChange,
    onHudUpdate,
  });

  screenRef.current = screen;
  viewModeRef.current = viewMode;
  graphicsQualityRef.current = graphicsQuality;
  unitsRef.current = units;
  towersRef.current = towers;
  placingRef.current = placingUnitId;
  placingTrapRef.current = placingTrap;
  selectedTowerRef.current = selectedTowerId;
  hudRef.current = hudState;
  timeOfDayRef.current = timeOfDay;
  mutedRef.current = muted;
  mobileInputPropRef.current = mobileInputRef;
  cbRef.current = {
    onPlaceTower,
    onPlaceTrap,
    onSelectTower,
    onTowerKill,
    onWaveCleared,
    onNotify,
    onSelectLobbyMode,
    onOpenShop,
    onPointerLockChange,
    onHudUpdate,
  };

  const engineRef = useRef<{
    rebuildTowers: () => void;
    updateRangeRing: () => void;
    updateBaseHpBillboard: (hp: number, maxHp: number) => void;
    setScreenView: (nextScreen: 'lobby' | 'arena') => void;
    setCameraViewMode: (nextMode: CameraViewMode) => void;
    setGraphicsQuality: (q: GraphicsQuality) => void;
    setAtmosphere: (tod: TimeOfDay) => void;
    triggerWave: () => void;
    triggerAbility: (id: AbilityId) => void;
    addRoadTrap: (type: RoadTrapType, x: number, z: number) => void;
    resetBattlefield: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(
      isSoftwareGl || graphicsQualityRef.current === 'turbo'
        ? 1
        : Math.min(window.devicePixelRatio, 1.35)
    );
    renderer.shadowMap.enabled =
      !isSoftwareGl && graphicsQualityRef.current !== 'turbo';
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setSize(
      container.clientWidth || 900,
      container.clientHeight || 600
    );

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => setWebglError(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      onContextRestored
    );

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1c2536');
    scene.fog = new THREE.FogExp2('#1c2536', 0.0042);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      viewModeRef.current === 'fps' ? 72 : 52,
      (container.clientWidth || 900) / (container.clientHeight || 600),
      0.08,
      500
    );
    camera.rotation.order = 'YXZ';
    camera.position.set(0, 56, 56);
    scene.add(camera);

    const orbit = new OrbitControls(camera, renderer.domElement);
    orbit.enableDamping = !isSoftwareGl;
    orbit.dampingFactor = 0.08;
    orbit.maxPolarAngle = Math.PI / 2.25;
    orbit.minDistance = 14;
    orbit.maxDistance = 130;
    orbit.target.set(0, 0, 0);
    orbit.enabled = viewModeRef.current !== 'fps';

    const hemi = new THREE.HemisphereLight('#b7d5ff', '#2b3829', 0.85);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#fff2db', 1.65);
    sun.position.set(42, 68, 36);
    sun.castShadow = !isSoftwareGl && graphicsQualityRef.current !== 'turbo';
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    const d = 62;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);

    const rim = new THREE.DirectionalLight('#7dd3fc', 0.45);
    rim.position.set(-28, 16, -26);
    scene.add(rim);

    const setAtmosphere = (tod: TimeOfDay) => {
      if (tod === 'day') {
        scene.background = new THREE.Color('#1c2536');
        (scene.fog as THREE.FogExp2).color.set('#1c2536');
        hemi.color.set('#b7d5ff');
        hemi.groundColor.set('#2b3829');
        hemi.intensity = 0.85;
        sun.color.set('#fff2db');
        sun.intensity = 1.65;
        sun.position.set(26, 44, 22);
        rim.color.set('#7dd3fc');
        rim.intensity = 0.45;
      } else if (tod === 'sunset') {
        scene.background = new THREE.Color('#2a1c28');
        (scene.fog as THREE.FogExp2).color.set('#2a1c28');
        hemi.color.set('#fda4af');
        hemi.groundColor.set('#2c1d18');
        hemi.intensity = 0.72;
        sun.color.set('#fb923c');
        sun.intensity = 1.5;
        sun.position.set(-34, 18, 24);
        rim.color.set('#c084fc');
        rim.intensity = 0.55;
      } else {
        scene.background = new THREE.Color('#090d16');
        (scene.fog as THREE.FogExp2).color.set('#090d16');
        hemi.color.set('#475569');
        hemi.groundColor.set('#0f172a');
        hemi.intensity = 0.42;
        sun.color.set('#93c5fd');
        sun.intensity = 0.9;
        sun.position.set(16, 36, -22);
        rim.color.set('#38bdf8');
        rim.intensity = 0.85;
      }
    };
    setAtmosphere(timeOfDayRef.current);

    const textures: TdTextureSet = createTdTextures(
      renderer.capabilities.getMaxAnisotropy()
    );

    const fpWeapon: FirstPersonWeaponRig = buildFirstPersonRifle(textures);
    fpWeapon.root.visible = viewModeRef.current === 'fps';
    camera.add(fpWeapon.root);

    const arenaGroup = new THREE.Group();
    const lobbyGroup = new THREE.Group();
    arenaGroup.visible = screenRef.current === 'arena';
    lobbyGroup.visible = screenRef.current === 'lobby';
    scene.add(arenaGroup);
    scene.add(lobbyGroup);

    const lobbyExtraTextures: THREE.CanvasTexture[] = [];
    const lobbyClickables: THREE.Object3D[] = [];

    // ---- 3D LOBBY COURTYARD (No blocking center menu!) ----
    const lobbyFloor = new THREE.Mesh(
      new THREE.BoxGeometry(72, 1.5, 58),
      new THREE.MeshStandardMaterial({
        color: '#262d3b',
        roughness: 0.85,
        metalness: 0.12,
      })
    );
    lobbyFloor.position.y = -0.75;
    lobbyFloor.receiveShadow = true;
    lobbyGroup.add(lobbyFloor);

    const helipadCircle = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 8.8, 0.14, 32),
      new THREE.MeshStandardMaterial({
        color: '#1e2430',
        roughness: 0.75,
      })
    );
    helipadCircle.position.set(0, 0.07, 4);
    lobbyGroup.add(helipadCircle);

    const lobbyWallMat = new THREE.MeshStandardMaterial({
      color: '#181c26',
      roughness: 0.85,
      metalness: 0.2,
    });
    [
      [0, 4.5, -28.5, 72, 9, 1.4],
      [-35.5, 4.5, 0, 1.4, 9, 58],
      [35.5, 4.5, 0, 1.4, 9, 58],
    ].forEach(([wx, wy, wz, sw, sh, sd]) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, sd), lobbyWallMat);
      wall.position.set(wx, wy, wz);
      wall.castShadow = true;
      wall.receiveShadow = true;
      lobbyGroup.add(wall);
    });

    // 3 Mode Pads + 1 Shop Pad in 3D Lobby
    const lobbyPadBillboards: THREE.Mesh[] = [];
    const modePadPositions: { id: GameModeId; x: number; z: number }[] = [
      { id: 'easy', x: -16, z: -9 },
      { id: 'normal', x: 0, z: -11 },
      { id: 'hardcore', x: 16, z: -9 },
    ];
    modePadPositions.forEach((mp) => {
      const mode = GAME_MODES.find((m) => m.id === mp.id)!;
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(8.5, 0.5, 6.2),
        new THREE.MeshStandardMaterial({
          color: mode.accentColor,
          emissive: mode.accentColor,
          emissiveIntensity: 0.35,
          roughness: 0.35,
          metalness: 0.4,
        })
      );
      pad.position.set(mp.x, 0.25, mp.z);
      pad.userData.lobbyModeId = mode.id;
      pad.castShadow = true;
      lobbyGroup.add(pad);
      lobbyClickables.push(pad);

      const labelTex = createLobbyPadLabel(
        mode.nameRu,
        `Кликните · Старт $${mode.startCash} · ${mode.maxWaves} волн`,
        mode.accentColor,
        renderer.capabilities.getMaxAnisotropy()
      );
      lobbyExtraTextures.push(labelTex);
      const board = new THREE.Mesh(
        new THREE.PlaneGeometry(9.6, 2.7),
        new THREE.MeshBasicMaterial({
          map: labelTex,
          transparent: true,
          side: THREE.DoubleSide,
        })
      );
      board.position.set(mp.x, 3.6, mp.z);
      board.userData.lobbyModeId = mode.id;
      lobbyGroup.add(board);
      lobbyPadBillboards.push(board);
      lobbyClickables.push(board);
    });

    // Amber Military Shop Pad in 3D Lobby
    const shopPad = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 0.55, 6.2),
      new THREE.MeshStandardMaterial({
        color: '#f59e0b',
        emissive: '#d97706',
        emissiveIntensity: 0.45,
        roughness: 0.3,
        metalness: 0.45,
      })
    );
    shopPad.position.set(-14, 0.28, 7.5);
    shopPad.userData.lobbyAction = 'shop';
    lobbyGroup.add(shopPad);
    lobbyClickables.push(shopPad);

    const shopTex = createLobbyPadLabel(
      'МАГАЗИН ЮНИТОВ',
      'Покупка бойцов за кредиты',
      '#f59e0b',
      renderer.capabilities.getMaxAnisotropy()
    );
    lobbyExtraTextures.push(shopTex);
    const shopBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(9.2, 2.6),
      new THREE.MeshBasicMaterial({
        map: shopTex,
        transparent: true,
        side: THREE.DoubleSide,
      })
    );
    shopBoard.position.set(-14, 3.6, 7.5);
    shopBoard.userData.lobbyAction = 'shop';
    lobbyGroup.add(shopBoard);
    lobbyPadBillboards.push(shopBoard);
    lobbyClickables.push(shopBoard);

    // Showcase Units standing inside 3D Lobby (Pickup + Flamethrower + FPV Operator + Pistol)
    const lobbyShowcaseRigs: SoldierRig[] = [];
    const showcaseSpecs: { id: UnitTypeId; x: number; z: number; rot: number }[] = [
      { id: 'robot', x: 14, z: 2.5, rot: -0.75 },
      { id: 'pickup', x: 8, z: 7.5, rot: -0.45 },
      { id: 'fpv', x: 2.5, z: 4.5, rot: -0.2 },
      { id: 'flamethrower', x: -3.5, z: 4.5, rot: 0.25 },
      { id: 'pistol', x: 0, z: 8.5, rot: 0 },
    ];
    showcaseSpecs.forEach((sc) => {
      const def = DEFAULT_MILITARY_UNITS.find((u) => u.id === sc.id);
      if (!def) return;
      const sRig = buildMilitarySoldier(def, textures, 1);
      sRig.root.position.set(sc.x, 0, sc.z);
      sRig.root.rotation.y = sc.rot;
      lobbyGroup.add(sRig.root);
      lobbyShowcaseRigs.push(sRig);
    });

    // ---- BATTLEFIELD ARENA (Large Battlefield + Outer Countryside Skirt) ----
    const groundMat = new THREE.MeshStandardMaterial({
      map: textures.grassMap,
      roughness: 0.92,
      metalness: 0.02,
    });
    textures.grassMap.repeat.set(16, 12);
    const ground = new THREE.Mesh(new THREE.BoxGeometry(190, 2, 145), groundMat);
    ground.position.y = -1;
    ground.receiveShadow = true;
    arenaGroup.add(ground);

    const outerTerrain = new THREE.Mesh(
      new THREE.PlaneGeometry(420, 340),
      new THREE.MeshStandardMaterial({
        color: '#1f3622',
        roughness: 0.96,
        metalness: 0.0,
      })
    );
    outerTerrain.rotation.x = -Math.PI / 2;
    outerTerrain.position.y = -1.95;
    outerTerrain.receiveShadow = true;
    arenaGroup.add(outerTerrain);

    const roadMat = new THREE.MeshStandardMaterial({
      map: textures.roadMap,
      roughness: 0.85,
      metalness: 0.05,
    });
    const curbMat = new THREE.MeshStandardMaterial({
      color: '#475569',
      roughness: 0.75,
    });

    for (let i = 0; i < TD_WAYPOINTS.length - 1; i++) {
      const a = TD_WAYPOINTS[i];
      const b = TD_WAYPOINTS[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz) + 4.2;
      const cx = (a.x + b.x) / 2;
      const cz = (a.z + b.z) / 2;
      const horiz = Math.abs(dx) >= Math.abs(dz);

      const seg = new THREE.Mesh(
        new THREE.BoxGeometry(horiz ? len : 4.2, 0.24, horiz ? 4.2 : len),
        roadMat
      );
      seg.position.set(cx, 0.12, cz);
      seg.receiveShadow = true;
      arenaGroup.add(seg);

      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(
          horiz ? len + 0.5 : 4.7,
          0.14,
          horiz ? 4.7 : len + 0.5
        ),
        curbMat
      );
      curb.position.set(cx, 0.07, cz);
      curb.receiveShadow = true;
      arenaGroup.add(curb);
    }

    // Zombie Spawn Gate
    const spawnWp = TD_WAYPOINTS[0];
    const gateGroup = new THREE.Group();
    gateGroup.position.set(spawnWp.x - 1.5, 0, spawnWp.z);
    const gateMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.45,
      metalness: 0.75,
    });
    const portalMat = new THREE.MeshStandardMaterial({
      color: '#22c55e',
      emissive: '#16a34a',
      emissiveIntensity: 1.3,
      roughness: 0.2,
    });
    [-2.4, 2.4].forEach((pz) => {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 5.2, 1.1),
        gateMat
      );
      pillar.position.set(0, 2.6, pz);
      pillar.castShadow = true;
      gateGroup.add(pillar);
    });
    const lintel = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 1.0, 6.2),
      gateMat
    );
    lintel.position.set(0, 5.4, 0);
    gateGroup.add(lintel);
    const portal = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 4.4, 4.2),
      portalMat
    );
    portal.position.set(-0.2, 2.2, 0);
    gateGroup.add(portal);
    arenaGroup.add(gateGroup);

    // Military HQ Bunker + Overhead 100 HP Billboard
    const hqWp = TD_WAYPOINTS[TD_WAYPOINTS.length - 1];
    const hqGroup = new THREE.Group();
    hqGroup.position.set(hqWp.x, 0, hqWp.z + 3.2);
    const concMat = new THREE.MeshStandardMaterial({
      color: '#475569',
      roughness: 0.8,
      metalness: 0.15,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.5,
      metalness: 0.65,
    });
    const sandMat = new THREE.MeshStandardMaterial({
      color: '#b89f6b',
      roughness: 0.9,
    });

    const bunkerBody = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 3.6, 5.8),
      concMat
    );
    bunkerBody.position.y = 1.8;
    bunkerBody.castShadow = true;
    bunkerBody.receiveShadow = true;
    hqGroup.add(bunkerBody);

    const bunkerRoof = new THREE.Mesh(
      new THREE.BoxGeometry(7.4, 0.6, 6.4),
      darkMat
    );
    bunkerRoof.position.y = 3.9;
    hqGroup.add(bunkerRoof);

    const radarPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 2.2, 8),
      darkMat
    );
    radarPole.position.set(1.5, 5.1, 0);
    hqGroup.add(radarPole);

    const radarDish = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 0.3, 0.5, 12),
      new THREE.MeshStandardMaterial({
        color: '#94a3b8',
        roughness: 0.3,
        metalness: 0.8,
      })
    );
    radarDish.position.set(1.5, 6.1, 0);
    radarDish.rotation.x = Math.PI / 3;
    hqGroup.add(radarDish);

    const bagInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1.0, 0.7, 0.8),
      sandMat,
      5
    );
    bagInst.castShadow = true;
    for (let i = 0; i < 5; i++) {
      _dummy.position.set(-2.4 + i * 1.2, 0.35, -3.4);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      bagInst.setMatrixAt(i, _dummy.matrix);
    }
    bagInst.instanceMatrix.needsUpdate = true;
    bagInst.computeBoundingSphere();
    hqGroup.add(bagInst);

    // 3D Base 100 HP Billboard above HQ
    const baseHpCanvas = document.createElement('canvas');
    baseHpCanvas.width = 512;
    baseHpCanvas.height = 128;
    const baseHpCtx = baseHpCanvas.getContext('2d')!;
    drawBaseHpCanvas(baseHpCtx, hudRef.current.baseHp, hudRef.current.maxBaseHp);
    const baseHpTex = new THREE.CanvasTexture(baseHpCanvas);
    baseHpTex.colorSpace = THREE.SRGBColorSpace;
    baseHpTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const baseHpBillboard = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 2.1),
      new THREE.MeshBasicMaterial({
        map: baseHpTex,
        transparent: true,
        side: THREE.DoubleSide,
      })
    );
    baseHpBillboard.position.set(0, 8.1, 0);
    hqGroup.add(baseHpBillboard);
    arenaGroup.add(hqGroup);

    const updateBaseHpBillboard = (hp: number, maxHp: number) => {
      drawBaseHpCanvas(baseHpCtx, hp, maxHp);
      baseHpTex.needsUpdate = true;
    };

    // Instanced Perimeter Conifer Trees & Boulders around expanded arena
    const treePositions: [number, number, number][] = [
      [-64, -44, 1.15],
      [-42, -45, 0.95],
      [-18, -46, 1.25],
      [8, -44, 1.05],
      [34, -45, 1.2],
      [60, -42, 1.1],
      [-66, -16, 1.05],
      [-65, 14, 1.2],
      [-62, 42, 1.15],
      [-34, 44, 1.0],
      [-6, 45, 1.22],
      [22, 44, 0.98],
      [52, 43, 1.18],
      [64, 24, 1.1],
      [66, -12, 1.25],
    ];
    const trunkMat = new THREE.MeshStandardMaterial({
      color: '#5c3a21',
      roughness: 0.9,
    });
    const leafMat = new THREE.MeshStandardMaterial({
      color: '#25522b',
      roughness: 0.78,
    });
    const leafTopMat = new THREE.MeshStandardMaterial({
      color: '#2f6b36',
      roughness: 0.72,
    });
    const trunkInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.32, 0.48, 2.8, 7),
      trunkMat,
      treePositions.length
    );
    trunkInst.castShadow = true;
    const crown1Inst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(2.2, 2.6, 7),
      leafMat,
      treePositions.length
    );
    crown1Inst.castShadow = true;
    const crown2Inst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(1.7, 2.3, 7),
      leafTopMat,
      treePositions.length
    );
    const crown3Inst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(1.1, 1.7, 7),
      leafTopMat,
      treePositions.length
    );
    treePositions.forEach(([tx, tz, sc], idx) => {
      _dummy.rotation.set(0, idx * 0.7, 0);
      _dummy.scale.setScalar(sc);
      _dummy.position.set(tx, 1.4 * sc, tz);
      _dummy.updateMatrix();
      trunkInst.setMatrixAt(idx, _dummy.matrix);

      _dummy.position.set(tx, 3.3 * sc, tz);
      _dummy.updateMatrix();
      crown1Inst.setMatrixAt(idx, _dummy.matrix);

      _dummy.position.set(tx, 4.6 * sc, tz);
      _dummy.updateMatrix();
      crown2Inst.setMatrixAt(idx, _dummy.matrix);

      _dummy.position.set(tx, 5.7 * sc, tz);
      _dummy.updateMatrix();
      crown3Inst.setMatrixAt(idx, _dummy.matrix);
    });
    [trunkInst, crown1Inst, crown2Inst, crown3Inst].forEach((inst) => {
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      arenaGroup.add(inst);
    });

    const rockMat = new THREE.MeshStandardMaterial({
      color: '#525866',
      roughness: 0.92,
      metalness: 0.08,
    });
    const rockSpecs: [number, number, number][] = [
      [-58, -32, 1.4],
      [-59, 30, 1.1],
      [58, -28, 1.3],
      [59, 34, 1.2],
      [10, -38, 1.0],
      [-14, 38, 1.15],
    ];
    const rockInst = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(1.4, 0),
      rockMat,
      rockSpecs.length
    );
    rockInst.castShadow = true;
    rockInst.receiveShadow = true;
    rockSpecs.forEach(([rx, rz, rsc], idx) => {
      _dummy.position.set(rx, 0.65 * rsc, rz);
      _dummy.scale.set(1.25 * rsc, 0.72 * rsc, 1.05 * rsc);
      _dummy.rotation.set(idx * 0.6, idx * 1.1, 0.2);
      _dummy.updateMatrix();
      rockInst.setMatrixAt(idx, _dummy.matrix);
    });
    rockInst.instanceMatrix.needsUpdate = true;
    rockInst.computeBoundingSphere();
    arenaGroup.add(rockInst);

    // Placement Preview
    const previewGroup = new THREE.Group();
    previewGroup.visible = false;
    const previewPad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 0.12, 24),
      new THREE.MeshBasicMaterial({
        color: '#22c55e',
        transparent: true,
        opacity: 0.65,
      })
    );
    previewPad.position.y = 0.08;
    previewGroup.add(previewPad);

    const previewRange = new THREE.Mesh(
      new THREE.RingGeometry(0.96, 1.0, 48),
      new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7,
      })
    );
    previewRange.rotation.x = -Math.PI / 2;
    previewRange.position.y = 0.14;
    previewGroup.add(previewRange);
    arenaGroup.add(previewGroup);

    const selectedRangeRing = new THREE.Mesh(
      new THREE.RingGeometry(0.97, 1.0, 48),
      new THREE.MeshBasicMaterial({
        color: '#facc15',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    selectedRangeRing.rotation.x = -Math.PI / 2;
    selectedRangeRing.position.y = 0.16;
    selectedRangeRing.visible = false;
    arenaGroup.add(selectedRangeRing);

    const towerRigs = new Map<
      string,
      {
        rig: SoldierRig;
        cooldown: number;
        yaw: number;
        recoil: number;
        flashTimer: number;
        baseUpperY: number;
        droneStrikeTimer: number;
        droneTargetLocal: THREE.Vector3;
        shotCount: number;
        smashCooldown: number;
        smashAnimTimer: number;
      }
    >();
    const activeZombies: ActiveZombie[] = [];
    const activeTracers: ActiveTracer[] = [];
    const activeTraps: ActiveRoadTrap[] = [];
    const activeDrops: ActiveSupplyDrop[] = [];
    const activePopups: ActiveDamagePopup[] = [];
    const spawnQueue: { type: ZombieTypeId; hpMult: number; delay: number }[] =
      [];
    let spawnTimer = 0;
    let supplyDropTimer = 16;
    let comboTimer = 0;
    let comboCount = 0;
    let zombieUid = 0;
    let trapUid = 0;
    let dropUid = 0;
    let activeSpeedMult = 1;
    let activeRewardMult = 1;

    const disposeObject = (obj: THREE.Object3D) => {
      obj.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          const m = c as THREE.Mesh;
          if (!m.geometry.userData?.sharedAsset) m.geometry.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mm) => {
              if (!mm.userData?.sharedAsset) mm.dispose();
            });
          } else if (m.material && !m.material.userData?.sharedAsset) {
            m.material.dispose();
          }
        }
      });
    };

    const rebuildTowers = () => {
      const currentIds = new Set(towersRef.current.map((t) => t.id));
      for (const [id, entry] of towerRigs.entries()) {
        if (!currentIds.has(id)) {
          arenaGroup.remove(entry.rig.root);
          disposeObject(entry.rig.root);
          towerRigs.delete(id);
        }
      }
      for (const t of towersRef.current) {
        const unit = unitsRef.current.find((u) => u.id === t.unitId);
        if (!unit) continue;
        const buff = getBuffById(t.buffId);
        const existing = towerRigs.get(t.id);
        if (
          !existing ||
          existing.rig.root.userData.level !== t.level ||
          existing.rig.root.userData.buffId !== t.buffId
        ) {
          if (existing) {
            arenaGroup.remove(existing.rig.root);
            disposeObject(existing.rig.root);
          }
          const rig = buildMilitarySoldier(
            unit,
            textures,
            t.level,
            buff?.accentColor
          );
          rig.root.position.set(t.x, 0, t.z);
          rig.root.userData.towerId = t.id;
          rig.root.userData.level = t.level;
          rig.root.userData.buffId = t.buffId;
          arenaGroup.add(rig.root);
          towerRigs.set(t.id, {
            rig,
            cooldown: existing ? existing.cooldown : 0,
            yaw: existing ? existing.yaw : 0,
            recoil: 0,
            flashTimer: 0,
            baseUpperY: rig.upperBody.position.y,
            droneStrikeTimer: 0,
            droneTargetLocal: new THREE.Vector3(0, 4.1, 0.6),
            shotCount: existing ? existing.shotCount : 0,
            smashCooldown: existing ? existing.smashCooldown : 0,
            smashAnimTimer: 0,
          });
        }
      }
      updateRangeRing();
    };

    const updateRangeRing = () => {
      const selId = selectedTowerRef.current;
      if (!selId) {
        selectedRangeRing.visible = false;
        return;
      }
      const tower = towersRef.current.find((t) => t.id === selId);
      const unit = tower
        ? unitsRef.current.find((u) => u.id === tower.unitId)
        : null;
      if (!tower || !unit) {
        selectedRangeRing.visible = false;
        return;
      }
      const buff = getBuffById(tower.buffId);
      const buffRangeMult = buff ? 1 + buff.rangePct / 100 : 1;
      const r = unit.range * (1 + (tower.level - 1) * 0.06) * buffRangeMult;
      selectedRangeRing.position.set(tower.x, 0.16, tower.z);
      selectedRangeRing.scale.set(r, r, 1);
      selectedRangeRing.visible = true;
    };

    const triggerWave = () => {
      const h = hudRef.current;
      if (h.waveActive || h.gameOver || h.victory) return;
      const mode =
        GAME_MODES.find((m) => m.id === h.modeId) ?? GAME_MODES[1];
      const nextWave = h.wave + 1;
      const waveMod =
        nextWave === 1
          ? WAVE_MODIFIERS[0]
          : WAVE_MODIFIERS[Math.floor(Math.random() * WAVE_MODIFIERS.length)];
      activeSpeedMult = waveMod.speedMult;
      activeRewardMult = waveMod.rewardMult;
      const totalZombies = 6 + nextWave * 3;
      const hpMult =
        (1 + (nextWave - 1) * 0.32) * mode.zombieHpMult * waveMod.hpMult;
      spawnQueue.length = 0;

      for (let i = 0; i < totalZombies; i++) {
        let zType: ZombieTypeId = 'walker';
        if (nextWave === 1 && i >= totalZombies - 2) {
          zType = 'runner';
        } else if (nextWave >= 2 && i % 4 === 3) {
          zType = 'armored';
        } else if (nextWave >= 2 && i % 3 === 2) {
          zType = 'runner';
        }
        if (nextWave >= 3 && i % 5 === 4) zType = 'toxic';
        if (
          nextWave >= 3 &&
          (i === totalZombies - 1 ||
            (nextWave >= 6 && i === Math.floor(totalZombies / 2)))
        ) {
          zType = 'tank';
        }
        if (
          (nextWave === 10 || nextWave === 20) &&
          i === totalZombies - 1
        ) {
          zType = 'giantBoss';
        } else if (nextWave % 5 === 0 && i === totalZombies - 1) {
          zType = 'boss';
        }

        spawnQueue.push({
          type: zType,
          hpMult,
          delay:
            zType === 'giantBoss'
              ? 1.5
              : i === 0
              ? 0.15
              : Math.max(0.42, 0.98 - nextWave * 0.03),
        });
      }
      spawnTimer = 0.1;
      cbRef.current.onHudUpdate({
        wave: nextWave,
        waveActive: true,
        zombiesRemaining: totalZombies,
        waveModifier: waveMod,
      });
    };

    const resetBattlefield = () => {
      spawnQueue.length = 0;
      supplyDropTimer = 16;
      comboTimer = 0;
      comboCount = 0;
      activeZombies.forEach((z) => {
        arenaGroup.remove(z.rig.root);
        disposeObject(z.rig.root);
      });
      activeZombies.length = 0;
      activeTracers.forEach((tr) => {
        arenaGroup.remove(tr.mesh);
        tr.mesh.geometry.dispose();
        (tr.mesh.material as THREE.Material).dispose();
      });
      activeTracers.length = 0;
      activeTraps.forEach((tr) => {
        arenaGroup.remove(tr.group);
        disposeObject(tr.group);
      });
      activeTraps.length = 0;
      activeDrops.forEach((dr) => {
        arenaGroup.remove(dr.group);
        disposeObject(dr.group);
      });
      activeDrops.length = 0;
      activePopups.forEach((p) => {
        arenaGroup.remove(p.sprite);
        (p.sprite.material as THREE.SpriteMaterial).map?.dispose();
        p.sprite.material.dispose();
      });
      activePopups.length = 0;
      updateBaseHpBillboard(100, 100);
    };

    const addRoadTrap = (type: RoadTrapType, x: number, z: number) => {
      trapUid += 1;
      const g = new THREE.Group();
      g.position.set(x, 0.25, z);
      if (type === 'mine') {
        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(0.7, 0.85, 0.25, 16),
          new THREE.MeshStandardMaterial({
            color: '#1e293b',
            metalness: 0.7,
            roughness: 0.3,
          })
        );
        g.add(body);
        const core = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 10, 10),
          new THREE.MeshBasicMaterial({ color: '#ef4444' })
        );
        core.position.y = 0.14;
        g.add(core);
      } else {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(3.2, 0.75, 0.7),
          new THREE.MeshStandardMaterial({
            color: '#b45309',
            roughness: 0.6,
            metalness: 0.4,
          })
        );
        bar.position.y = 0.35;
        g.add(bar);
        [-1.1, 0, 1.1].forEach((sx) => {
          const spike = new THREE.Mesh(
            new THREE.ConeGeometry(0.2, 0.7, 6),
            new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.8 })
          );
          spike.position.set(sx, 0.9, 0);
          g.add(spike);
        });
      }
      arenaGroup.add(g);
      activeTraps.push({
        id: `trap-${trapUid}`,
        type,
        x,
        z,
        life: type === 'barricade' ? 35 : 999,
        group: g,
      });
    };

    const spawnSupplyDrop = () => {
      let sx = 0;
      let sz = 0;
      for (let attempt = 0; attempt < 20; attempt++) {
        const tx = Math.round((Math.random() * 84 - 42) * 10) / 10;
        const tz = Math.round((Math.random() * 56 - 28) * 10) / 10;
        if (!isNearRoad(tx, tz)) {
          sx = tx;
          sz = tz;
          break;
        }
      }
      dropUid += 1;
      const dropId = `drop-${dropUid}`;
      const g = new THREE.Group();
      g.position.set(sx, 0, sz);
      g.userData.supplyDropId = dropId;

      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.5, 1.5),
        new THREE.MeshStandardMaterial({
          color: '#f59e0b',
          emissive: '#d97706',
          emissiveIntensity: 0.55,
          roughness: 0.35,
        })
      );
      crate.position.y = 0.85;
      crate.userData.supplyDropId = dropId;
      g.add(crate);

      const beacon = new THREE.Mesh(
        new THREE.RingGeometry(1.05, 1.35, 24),
        new THREE.MeshBasicMaterial({
          color: '#fde047',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        })
      );
      beacon.rotation.x = -Math.PI / 2;
      beacon.position.y = 0.14;
      beacon.userData.supplyDropId = dropId;
      g.add(beacon);

      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.45, 7, 10),
        new THREE.MeshBasicMaterial({
          color: '#fef08a',
          transparent: true,
          opacity: 0.28,
        })
      );
      beam.position.y = 4.2;
      beam.userData.supplyDropId = dropId;
      g.add(beam);

      arenaGroup.add(g);
      activeDrops.push({ id: dropId, x: sx, z: sz, life: 16, group: g });
      cbRef.current.onNotify('📦 На карту сброшен ящик снабжения — кликните по нему!');
    };

    let fpsYaw = 0;
    let fpsPitch = -0.05;
    const fpsPos = new THREE.Vector3(0, 3.1, 18);
    let fpsVelY = 0;
    let fpsOnGround = true;
    let fpsWasOnGround = true;
    let fpsWalkBob = 0;
    let fpsStepTimer = 0.08;
    let fpsRecoil = 0;
    let fpsFlashTimer = 0;
    let fpsFireCooldown = 0;
    let fpsPadCooldown = 0;
    let isDragLooking = false;
    let lastDragX = 0;
    let lastDragY = 0;
    let dragMovedDist = 0;
    const keysDown = new Set<string>();

    const resetFpsSpawn = (targetScreen: 'lobby' | 'arena') => {
      if (targetScreen === 'lobby') {
        fpsPos.set(0, 3.1, 18);
        fpsYaw = 0;
        fpsPitch = -0.05;
      } else {
        fpsPos.set(0, 3.2, 34);
        fpsYaw = 0;
        fpsPitch = -0.14;
      }
      fpsVelY = 0;
      fpsOnGround = true;
      fpsPadCooldown = 1.2;
    };

    const setScreenView = (nextScreen: 'lobby' | 'arena') => {
      const isLobby = nextScreen === 'lobby';
      lobbyGroup.visible = isLobby;
      arenaGroup.visible = !isLobby;
      previewGroup.visible = false;
      resetFpsSpawn(nextScreen);
      if (viewModeRef.current === 'fps') {
        orbit.enabled = false;
        fpWeapon.root.visible = true;
        camera.fov = 72;
        camera.updateProjectionMatrix();
        camera.position.copy(fpsPos);
        camera.rotation.set(fpsPitch, fpsYaw, 0);
      } else {
        orbit.enabled = true;
        fpWeapon.root.visible = false;
        camera.fov = 52;
        camera.updateProjectionMatrix();
        if (isLobby) {
          camera.position.set(0, 22, 32);
          orbit.target.set(0, 1.5, -2);
        } else {
          camera.position.set(0, 56, 56);
          orbit.target.set(0, 0, 0);
        }
        orbit.update();
      }
    };

    const setCameraViewMode = (nextMode: CameraViewMode) => {
      const isFps = nextMode === 'fps';
      fpWeapon.root.visible = isFps;
      orbit.enabled = !isFps;
      keysDown.clear();
      isDragLooking = false;
      if (isFps) {
        camera.fov = 72;
        camera.updateProjectionMatrix();
        camera.position.copy(fpsPos);
        camera.rotation.set(fpsPitch, fpsYaw, 0);
      } else {
        if (document.pointerLockElement === renderer.domElement) {
          document.exitPointerLock?.();
        }
        camera.fov = 52;
        camera.updateProjectionMatrix();
        camera.rotation.set(0, 0, 0);
        setScreenView(screenRef.current);
      }
    };

    setScreenView(screenRef.current);

    rebuildTowers();

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoverValid = false;
    let hoverX = 0;
    let hoverZ = 0;
    let downX = 0;
    let downY = 0;

    const updateMouse = (e?: PointerEvent) => {
      if (
        viewModeRef.current === 'fps' &&
        document.pointerLockElement === renderer.domElement
      ) {
        pointer.set(0, 0);
        return;
      }
      if (!e) {
        if (viewModeRef.current === 'fps') {
          pointer.set(0, 0);
        }
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const updatePlacementPreview = () => {
      if (screenRef.current !== 'arena') {
        previewGroup.visible = false;
        return;
      }
      const trapType = placingTrapRef.current;
      const placingId = placingRef.current;
      if (!placingId && !trapType) {
        previewGroup.visible = false;
        return;
      }
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.ray.intersectPlane(_groundPlane, _rayHit)) {
        hoverX = Number(_rayHit.x.toFixed(1));
        hoverZ = Number(_rayHit.z.toFixed(1));

        if (trapType) {
          const inBounds = Math.abs(hoverX) <= 56 && Math.abs(hoverZ) <= 38;
          const onRoad = isNearRoad(hoverX, hoverZ);
          const cost = trapType === 'mine' ? 85 : 110;
          hoverValid = inBounds && onRoad && hudRef.current.cash >= cost;
          previewGroup.visible = true;
          previewGroup.position.set(hoverX, 0, hoverZ);
          previewRange.scale.set(
            trapType === 'mine' ? 4.5 : 2.2,
            trapType === 'mine' ? 4.5 : 2.2,
            1
          );
          (previewPad.material as THREE.MeshBasicMaterial).color.set(
            hoverValid ? '#22c55e' : '#ef4444'
          );
          return;
        }

        if (!placingId) return;
        const unit = unitsRef.current.find((u) => u.id === placingId);
        if (!unit) return;

        const inBounds = Math.abs(hoverX) <= 56 && Math.abs(hoverZ) <= 38;
        const onRoad = isNearRoad(hoverX, hoverZ);
        const nearHqOrGate =
          Math.hypot(hoverX - hqWp.x, hoverZ - (hqWp.z + 3.2)) < 5.0 ||
          Math.hypot(hoverX - (spawnWp.x - 1.5), hoverZ - spawnWp.z) < 4.5;
        const overlapsTower = towersRef.current.some(
          (t) => Math.hypot(t.x - hoverX, t.z - hoverZ) < 2.4
        );
        const canAfford = hudRef.current.cash >= unit.cost;
        hoverValid =
          inBounds && !onRoad && !nearHqOrGate && !overlapsTower && canAfford;

        previewGroup.visible = true;
        previewGroup.position.set(hoverX, 0, hoverZ);
        previewRange.scale.set(unit.range, unit.range, 1);
        (previewPad.material as THREE.MeshBasicMaterial).color.set(
          hoverValid ? '#22c55e' : '#ef4444'
        );
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (viewModeRef.current === 'fps') {
        if (document.pointerLockElement === renderer.domElement) {
          fpsYaw -= e.movementX * 0.0022;
          fpsPitch = THREE.MathUtils.clamp(
            fpsPitch - e.movementY * 0.0022,
            -1.25,
            1.15
          );
        } else if (isDragLooking) {
          const dx = e.clientX - lastDragX;
          const dy = e.clientY - lastDragY;
          lastDragX = e.clientX;
          lastDragY = e.clientY;
          dragMovedDist += Math.hypot(dx, dy);
          fpsYaw -= dx * 0.0042;
          fpsPitch = THREE.MathUtils.clamp(
            fpsPitch - dy * 0.0042,
            -1.25,
            1.15
          );
        }
      }
      updateMouse(e);
      updatePlacementPreview();
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      if (
        viewModeRef.current === 'fps' &&
        document.pointerLockElement !== renderer.domElement &&
        (e.button === 0 || e.button === 2)
      ) {
        isDragLooking = true;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        dragMovedDist = 0;
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      if (viewModeRef.current === 'fps') {
        e.preventDefault();
      }
    };

    const fireFirstPersonWeapon = (aimRay: THREE.Ray) => {
      if (fpsFireCooldown > 0) return;
      if (hudRef.current.gameOver || hudRef.current.victory) return;
      fpsFireCooldown = 0.17;
      fpsRecoil = 0.14;
      fpsFlashTimer = 0.055;
      fpWeapon.muzzleFlash.visible = true;
      unlockStudioAudio();
      playStudioSound('playerShot', mutedRef.current);

      let closestZombie: ActiveZombie | null = null;
      let closestDist = Infinity;

      for (const z of activeZombies) {
        if (z.hp <= 0) continue;
        const centerY =
          z.type === 'giantBoss' ? 3.2 : z.type === 'boss' ? 2.2 : 1.45;
        const radius =
          z.type === 'giantBoss' ? 3.2 : z.type === 'boss' ? 2.2 : 1.45;
        _center.set(z.x, centerY, z.z);
        _sphere.set(_center, radius);
        if (aimRay.intersectSphere(_sphere, _hitPt)) {
          const d = aimRay.origin.distanceTo(_hitPt);
          if (d < closestDist) {
            closestDist = d;
            closestZombie = z;
          }
        }
      }

      fpWeapon.muzzlePoint.getWorldPosition(_vA);
      if (closestZombie) {
        _vB.copy(aimRay.origin).addScaledVector(aimRay.direction, closestDist);
        spawnBeam(_vA, _vB, '#fde047');
        damageZombie(closestZombie, 20, null, false, '-20', '#fde047', false);
        playStudioSound('hitMarker', mutedRef.current);
        flushKillBatch();
      } else {
        if (
          aimRay.intersectPlane(_groundPlane, _vB) &&
          aimRay.origin.distanceTo(_vB) <= 95
        ) {
          // hit ground within range
        } else {
          _vB.copy(aimRay.origin).addScaledVector(aimRay.direction, 75);
        }
        spawnBeam(_vA, _vB, '#fde047');
      }
    };

    const selectTowerUnderRay = () => {
      const towerObjects = Array.from(towerRigs.values()).map(
        (t) => t.rig.root
      );
      const hits = raycaster.intersectObjects(towerObjects, true);
      if (hits.length > 0) {
        let curr: THREE.Object3D | null = hits[0].object;
        while (curr && !curr.userData.towerId) {
          curr = curr.parent;
        }
        if (curr?.userData.towerId) {
          cbRef.current.onSelectTower(curr.userData.towerId);
          return true;
        }
      }
      return false;
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasFpsDrag = viewModeRef.current === 'fps' && dragMovedDist > 6;
      isDragLooking = false;
      if (e.button !== 0) return;
      if (wasFpsDrag) return;
      if (
        document.pointerLockElement !== renderer.domElement &&
        Math.hypot(e.clientX - downX, e.clientY - downY) > 6
      ) {
        return;
      }

      updateMouse(e);
      raycaster.setFromCamera(pointer, camera);

      if (screenRef.current === 'lobby') {
        const lobbyHits = raycaster.intersectObjects(lobbyClickables, false);
        if (lobbyHits.length > 0) {
          const hitObj = lobbyHits[0].object;
          if (hitObj.userData.lobbyAction === 'shop') {
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock?.();
            }
            cbRef.current.onOpenShop();
            return;
          } else if (hitObj.userData.lobbyModeId) {
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock?.();
            }
            cbRef.current.onSelectLobbyMode(
              hitObj.userData.lobbyModeId as GameModeId
            );
            return;
          }
        }
        if (
          viewModeRef.current === 'fps' &&
          document.pointerLockElement !== renderer.domElement
        ) {
          try {
            renderer.domElement.requestPointerLock?.();
          } catch {
            // PointerLock may be restricted in some embeds; drag-look remains active
          }
        }
        return;
      }

      // Check clicking 3D Supply Drop Crate first
      if (activeDrops.length > 0) {
        const dropObjects = activeDrops.map((d) => d.group);
        const dropHits = raycaster.intersectObjects(dropObjects, true);
        if (dropHits.length > 0) {
          let curr: THREE.Object3D | null = dropHits[0].object;
          while (curr && !curr.userData.supplyDropId) {
            curr = curr.parent;
          }
          const dId = curr?.userData.supplyDropId;
          const idx = activeDrops.findIndex((d) => d.id === dId);
          if (idx !== -1) {
            const picked = activeDrops[idx];
            arenaGroup.remove(picked.group);
            disposeObject(picked.group);
            activeDrops.splice(idx, 1);
            const bonusCash = 140 + hudRef.current.wave * 15;
            const bonusCredits = 35;
            const bonusXp = 30;
            playStudioSound('supplyDrop', mutedRef.current);
            cbRef.current.onHudUpdate((prev) => {
              const xpRes = applyPlayerXp(
                prev.playerLevel ?? 1,
                prev.playerXp ?? 0,
                bonusXp
              );
              return {
                ...prev,
                cash: prev.cash + bonusCash,
                lobbyCredits: prev.lobbyCredits + bonusCredits,
                playerLevel: xpRes.level,
                playerXp: xpRes.xp,
                playerXpToNext: xpRes.xpToNext,
              };
            });
            cbRef.current.onNotify(
              `📦 Подобран ящик: +$${bonusCash}, +${bonusCredits} кред., +${bonusXp} XP!`
            );
            return;
          }
        }
      }

      const trapType = placingTrapRef.current;
      if (trapType) {
        updatePlacementPreview();
        if (hoverValid) {
          playStudioSound('place', mutedRef.current);
          addRoadTrap(trapType, hoverX, hoverZ);
          cbRef.current.onPlaceTrap(trapType, hoverX, hoverZ);
          previewGroup.visible = false;
        }
        return;
      }

      const placingId = placingRef.current;
      if (placingId) {
        updatePlacementPreview();
        if (hoverValid) {
          playStudioSound('place', mutedRef.current);
          cbRef.current.onPlaceTower(placingId, hoverX, hoverZ);
          previewGroup.visible = false;
        }
        return;
      }

      if (viewModeRef.current === 'fps') {
        fireFirstPersonWeapon(raycaster.ray);
        if (document.pointerLockElement !== renderer.domElement) {
          try {
            renderer.domElement.requestPointerLock?.();
          } catch {
            // Drag-look fallback remains active
          }
        }
        return;
      }

      if (!selectTowerUnderRay()) {
        cbRef.current.onSelectTower(null);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (viewModeRef.current !== 'fps') return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      keysDown.add(e.code);
      if (e.code === 'Space' && fpsOnGround) {
        e.preventDefault();
        fpsVelY = 9.5;
        fpsOnGround = false;
        unlockStudioAudio();
        playStudioSound('jump', mutedRef.current);
      } else if (e.code === 'KeyE' && screenRef.current === 'arena') {
        pointer.set(0, 0);
        raycaster.setFromCamera(pointer, camera);
        const picked = selectTowerUnderRay();
        if (picked && document.pointerLockElement === renderer.domElement) {
          document.exitPointerLock?.();
        } else if (!picked) {
          cbRef.current.onSelectTower(null);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.code);
    };

    const onWindowBlur = () => {
      keysDown.clear();
      isDragLooking = false;
    };

    const onPointerLockChangeEvent = () => {
      const locked = document.pointerLockElement === renderer.domElement;
      cbRef.current.onPointerLockChange?.(locked);
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    document.addEventListener('pointerlockchange', onPointerLockChangeEvent);

    const resizeObs = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObs.observe(container);

    const sharedBeamGeo = new THREE.BoxGeometry(0.12, 0.12, 1);
    sharedBeamGeo.userData.sharedAsset = true;
    const sharedSphereGeo = new THREE.SphereGeometry(1, 8, 8);
    sharedSphereGeo.userData.sharedAsset = true;
    const popupTexCache = new Map<string, THREE.CanvasTexture>();

    const spawnBeam = (
      from: THREE.Vector3,
      to: THREE.Vector3,
      colorHex: string
    ) => {
      if (activeTracers.length >= 42) return;
      const dist = from.distanceTo(to);
      if (dist < 0.05) return;
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.9,
      });
      const mesh = new THREE.Mesh(sharedBeamGeo, mat);
      mesh.scale.set(1, 1, dist);
      mesh.position.copy(from).lerp(to, 0.5);
      mesh.lookAt(to);
      arenaGroup.add(mesh);
      activeTracers.push({
        mesh,
        life: 0.09,
        maxLife: 0.09,
        isExplosion: false,
        baseScale: 1,
      });
    };

    const spawnFlameJet = (from: THREE.Vector3, to: THREE.Vector3) => {
      if (activeTracers.length >= 40) return;
      [0.35, 0.65, 0.92].forEach((frac, idx) => {
        const radius = 0.25 + idx * 0.24;
        const mat = new THREE.MeshBasicMaterial({
          color: idx === 0 ? '#fde047' : idx === 1 ? '#fb923c' : '#ea580c',
          transparent: true,
          opacity: 0.85,
        });
        const mesh = new THREE.Mesh(sharedSphereGeo, mat);
        mesh.scale.setScalar(radius);
        mesh.position.copy(from).lerp(to, frac);
        arenaGroup.add(mesh);
        activeTracers.push({
          mesh,
          life: 0.16,
          maxLife: 0.16,
          isExplosion: true,
          baseScale: radius,
        });
      });
    };

    const spawnExplosion = (pos: THREE.Vector3, radius: number, color = '#f97316') => {
      if (activeTracers.length >= 42) return;
      const baseScale = radius * 0.45;
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.75,
      });
      const mesh = new THREE.Mesh(sharedSphereGeo, mat);
      mesh.scale.setScalar(baseScale);
      mesh.position.copy(pos).setY(1.2);
      arenaGroup.add(mesh);
      activeTracers.push({
        mesh,
        life: 0.28,
        maxLife: 0.28,
        isExplosion: true,
        baseScale,
      });
    };

    const getPopupTexture = (label: string, color: string, large: boolean) => {
      const key = `${label}|${color}|${large ? 1 : 0}`;
      let tex = popupTexCache.get(key);
      if (!tex) {
        if (popupTexCache.size >= 160) {
          const firstKey = popupTexCache.keys().next().value;
          if (firstKey) {
            popupTexCache.get(firstKey)?.dispose();
            popupTexCache.delete(firstKey);
          }
        }
        const c = document.createElement('canvas');
        c.width = 192;
        c.height = 64;
        const ctx = c.getContext('2d')!;
        ctx.font = `bold ${large ? 40 : 32}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.lineWidth = 7;
        ctx.strokeText(label, 96, 32);
        ctx.fillStyle = color;
        ctx.fillText(label, 96, 32);

        tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        popupTexCache.set(key, tex);
      }
      return tex;
    };

    const spawnDamagePopup = (
      x: number,
      z: number,
      label: string,
      color = '#ffffff',
      large = false
    ) => {
      const maxPopups = graphicsQualityRef.current === 'turbo' ? 6 : 14;
      if (activePopups.length >= maxPopups) return;
      const tex = getPopupTexture(label, color, large);
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthTest: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(
        x + (Math.random() - 0.5) * 0.8,
        2.9,
        z + (Math.random() - 0.5) * 0.8
      );
      sprite.scale.set(large ? 3.2 : 2.3, large ? 1.05 : 0.78, 1);
      arenaGroup.add(sprite);
      activePopups.push({ sprite, life: 0.65, maxLife: 0.65 });
    };

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    let batchKills = 0;
    let batchCash = 0;
    let batchXp = 0;
    let batchComboMilestone = 0;
    let batchTowerKills: Record<string, number> = {};

    const flushKillBatch = () => {
      if (batchKills === 0 && batchCash === 0 && batchXp === 0) return;
      const killsDelta = batchKills;
      const cashDelta = batchCash;
      const xpDelta = batchXp;
      const comboMilestone = batchComboMilestone;
      const latestCombo = comboCount;
      const towerKillsSnap = batchTowerKills;
      batchKills = 0;
      batchCash = 0;
      batchXp = 0;
      batchComboMilestone = 0;
      batchTowerKills = {};

      if (Object.keys(towerKillsSnap).length > 0) {
        cbRef.current.onTowerKill(towerKillsSnap);
      }

      let didLevelUp = false;
      cbRef.current.onHudUpdate((prev) => {
        const prevKills = prev.totalKills ?? 0;
        const nextKills = prevKills + killsDelta;
        const tenCredits =
          Math.floor(nextKills / 10) - Math.floor(prevKills / 10);
        const hundredBonus =
          (Math.floor(nextKills / 100) - Math.floor(prevKills / 100)) * 50;
        const xpRes = applyPlayerXp(
          prev.playerLevel ?? 1,
          prev.playerXp ?? 0,
          xpDelta
        );
        didLevelUp = xpRes.leveledUp;
        return {
          ...prev,
          cash: prev.cash + cashDelta,
          lobbyCredits: prev.lobbyCredits + tenCredits + hundredBonus,
          totalKills: nextKills,
          playerLevel: xpRes.level,
          playerXp: xpRes.xp,
          playerXpToNext: xpRes.xpToNext,
          comboCount: latestCombo,
        };
      });
      if (comboMilestone > 0) {
        cbRef.current.onNotify(
          `🔥 Комбо x${comboMilestone}! Бонус +$45!`
        );
      }
      playStudioSound(didLevelUp ? 'levelUp' : 'cash', mutedRef.current);
    };

    const damageZombie = (
      z: ActiveZombie,
      amount: number,
      shooterTowerId: string | null,
      applySlow = false,
      popupLabel?: string,
      popupColor = '#ffffff',
      largePopup = false
    ) => {
      if (z.hp <= 0) return;
      if (applySlow) {
        z.slowTimer = Math.max(z.slowTimer, 2.4);
      }
      z.hp -= amount;
      spawnDamagePopup(
        z.x,
        z.z,
        popupLabel ?? `-${amount}`,
        popupColor,
        largePopup
      );
      const ratio = Math.max(0, z.hp / z.maxHp);
      z.rig.hpBarFill.scale.x = Math.max(0.001, ratio);
      z.rig.hpBarFill.position.x = -((1 - ratio) * z.rig.hpBarWidth) / 2;
      z.rig.hpBarFill.material =
        ratio > 0.5
          ? textures.hpGreenMat
          : ratio > 0.25
          ? textures.hpYellowMat
          : textures.hpRedMat;
      if (z.hp <= 0) {
        if (shooterTowerId) {
          batchTowerKills[shooterTowerId] =
            (batchTowerKills[shooterTowerId] ?? 0) + 1;
        }
        comboCount += 1;
        comboTimer = 3.8;
        const comboBonusCash =
          comboCount >= 10 && comboCount % 10 === 0 ? 45 : 0;
        if (comboBonusCash > 0) batchComboMilestone = comboCount;
        batchKills += 1;
        batchCash += Math.round(z.reward * activeRewardMult) + comboBonusCash;
        batchXp += Math.max(8, Math.round(z.reward * 0.45));
      }
    };

    const triggerAbility = (id: AbilityId) => {
      if (id === 'airstrike') {
        const targetZ =
          activeZombies.length > 0
            ? activeZombies.reduce((best, z) => (z.progress > best.progress ? z : best), activeZombies[0])
            : null;
        const cx = targetZ ? targetZ.x : 0;
        const cz = targetZ ? targetZ.z : 0;
        const offsets = [
          [0, 0],
          [-2.8, 1.8],
          [2.8, -1.8],
          [0.5, 3.0],
        ];
        offsets.forEach(([ox, oz]) => {
          _vA.set(cx + ox, 16, cz + oz);
          _vB.set(cx + ox, 0.4, cz + oz);
          spawnBeam(_vA, _vB, '#fb923c');
          spawnExplosion(_vB, 6.2, '#f97316');
        });
        playStudioSound('airstrike', mutedRef.current);
        const rSq = 8.5 * 8.5;
        for (const z of activeZombies) {
          const dx = z.x - cx;
          const dz = z.z - cz;
          if (z.hp > 0 && dx * dx + dz * dz <= rSq) {
            damageZombie(z, 320, null, false, 'АВИА! -320', '#fb923c', true);
          }
        }
        flushKillBatch();
        cbRef.current.onNotify('✈️ Авиаудар накрыл позиции зомби!');
      } else if (id === 'cryoStorm') {
        playStudioSound('freeze', mutedRef.current);
        for (const z of activeZombies) {
          if (z.hp > 0) {
            z.freezeTimer = 4.5;
            _vB.set(z.x, 0.8, z.z);
            spawnExplosion(_vB, 2.5, '#38bdf8');
            damageZombie(z, 45, null, true, 'ЛЁД! -45', '#7dd3fc', false);
          }
        }
        flushKillBatch();
        cbRef.current.onNotify('❄️ Крио-шторм заморозил всю волну на 4.5с!');
      } else if (id === 'repairBase') {
        playStudioSound('repair', mutedRef.current);
        _vB.set(hqWp.x, 2.5, hqWp.z + 3.2);
        spawnExplosion(_vB, 6, '#22c55e');
        cbRef.current.onHudUpdate((prev) => {
          const nextHp = Math.min(prev.maxBaseHp, prev.baseHp + 25);
          updateBaseHpBillboard(nextHp, prev.maxBaseHp);
          return { ...prev, baseHp: nextHp };
        });
        cbRef.current.onNotify('🛠️ База HQ отремонтирована (+25 HP)!');
      }
    };

    const setGraphicsQuality = (q: GraphicsQuality) => {
      const isTurbo = isSoftwareGl || q === 'turbo';
      renderer.setPixelRatio(
        isTurbo ? 1 : Math.min(window.devicePixelRatio, 1.35)
      );
      renderer.shadowMap.enabled = !isTurbo;
      sun.castShadow = !isTurbo;
      renderer.shadowMap.needsUpdate = true;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) renderer.setSize(w, h);
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    engineRef.current = {
      rebuildTowers,
      updateRangeRing,
      updateBaseHpBillboard,
      setScreenView,
      setCameraViewMode,
      setGraphicsQuality,
      setAtmosphere,
      triggerWave,
      triggerAbility,
      addRoadTrap,
      resetBattlefield,
    };

    const tick = () => {
      if (disposed) return;
      const rawDt = Math.min(clock.getDelta(), 0.05);
      const simDt = rawDt * hudRef.current.speedMultiplier;
      const elapsed = clock.elapsedTime;

      if (screenRef.current === 'lobby') {
        lobbyPadBillboards.forEach((b) => b.quaternion.copy(camera.quaternion));
        lobbyShowcaseRigs.forEach((sRig, idx) => {
          if (sRig.droneRotors) {
            sRig.droneRotors.forEach((r) => {
              r.rotation.y += rawDt * 28;
            });
          }
          if (sRig.droneGroup) {
            sRig.droneGroup.position.y = 4.1 + Math.sin(elapsed * 3.1) * 0.22;
          }
          if (sRig.chassisGroup) {
            sRig.upperBody.rotation.y = Math.sin(elapsed * 0.7 + idx) * 0.55;
          }
        });
      } else {
        radarDish.rotation.y = elapsed * 0.9;
        baseHpBillboard.quaternion.copy(camera.quaternion);

        const mode =
          GAME_MODES.find((m) => m.id === hudRef.current.modeId) ?? GAME_MODES[1];

        if (!hudRef.current.gameOver && !hudRef.current.victory) {
          if (comboTimer > 0) {
            comboTimer -= simDt;
            if (comboTimer <= 0 && comboCount > 0) {
              comboCount = 0;
              cbRef.current.onHudUpdate({ comboCount: 0 });
            }
          }

          if (hudRef.current.waveActive) {
            supplyDropTimer -= simDt;
            if (supplyDropTimer <= 0) {
              supplyDropTimer = 21;
              if (activeDrops.length < 2) {
                spawnSupplyDrop();
              }
            }
          }

          for (let i = activeDrops.length - 1; i >= 0; i--) {
            const dr = activeDrops[i];
            dr.life -= simDt;
            dr.group.children[0].rotation.y += rawDt * 1.4;
            if (dr.life <= 0) {
              arenaGroup.remove(dr.group);
              disposeObject(dr.group);
              activeDrops.splice(i, 1);
            }
          }

          for (let i = activeTraps.length - 1; i >= 0; i--) {
            const tr = activeTraps[i];
            tr.life -= simDt;
            if (tr.life <= 0) {
              arenaGroup.remove(tr.group);
              disposeObject(tr.group);
              activeTraps.splice(i, 1);
            }
          }

          if (spawnQueue.length > 0) {
            spawnTimer -= simDt;
            if (spawnTimer <= 0) {
              const next = spawnQueue.shift()!;
              spawnTimer = spawnQueue.length > 0 ? spawnQueue[0].delay : 0;
              const zDef = ZOMBIE_DEFINITIONS[next.type];

              const rig = buildZombieRig(next.type, textures);
              rig.root.position.set(TD_WAYPOINTS[0].x, 0, TD_WAYPOINTS[0].z);
              arenaGroup.add(rig.root);

              zombieUid += 1;
              activeZombies.push({
                id: `z-${zombieUid}`,
                type: next.type,
                hp: Math.round(zDef.hp * next.hpMult),
                maxHp: Math.round(zDef.hp * next.hpMult),
                speed: zDef.speedWeb * mode.zombieSpeedMult * activeSpeedMult,
                slowTimer: 0,
                freezeTimer: 0,
                reward: Math.round(zDef.reward * mode.rewardMult),
                baseDamage: zDef.baseDamage,
                wpIndex: 1,
                progress: 0,
                x: TD_WAYPOINTS[0].x,
                z: TD_WAYPOINTS[0].z,
                rig,
              });
            }
          }

          let baseDmgTaken = 0;
          for (let i = activeZombies.length - 1; i >= 0; i--) {
            const z = activeZombies[i];
            if (z.hp <= 0) {
              arenaGroup.remove(z.rig.root);
              disposeObject(z.rig.root);
              activeZombies.splice(i, 1);
              continue;
            }

            const targetWp = TD_WAYPOINTS[z.wpIndex];
            if (!targetWp) {
              baseDmgTaken += z.baseDamage;
              arenaGroup.remove(z.rig.root);
              disposeObject(z.rig.root);
              activeZombies.splice(i, 1);
              continue;
            }

            if (z.slowTimer > 0) {
              z.slowTimer = Math.max(0, z.slowTimer - simDt);
            }
            if (z.freezeTimer > 0) {
              z.freezeTimer = Math.max(0, z.freezeTimer - simDt);
            }
            let trapSlow = 1;
            const trapR2 = 2.3 * 2.3;
            const mineR2 = 4.8 * 4.8;
            for (let ti = activeTraps.length - 1; ti >= 0; ti--) {
              const tr = activeTraps[ti];
              const tdx = tr.x - z.x;
              const tdz = tr.z - z.z;
              if (tdx * tdx + tdz * tdz <= trapR2) {
                if (tr.type === 'mine') {
                  playStudioSound('mine', mutedRef.current);
                  _vB.set(tr.x, 0.7, tr.z);
                  spawnExplosion(_vB, 5.2, '#ef4444');
                  for (const zz of activeZombies) {
                    const mdx = zz.x - tr.x;
                    const mdz = zz.z - tr.z;
                    if (zz.hp > 0 && mdx * mdx + mdz * mdz <= mineR2) {
                      damageZombie(zz, 260, null, false, 'МИНА! -260', '#f87171', true);
                    }
                  }
                  arenaGroup.remove(tr.group);
                  disposeObject(tr.group);
                  activeTraps.splice(ti, 1);
                } else if (tr.type === 'barricade') {
                  trapSlow = 0.48;
                }
              }
            }
            const slowMult =
              z.freezeTimer > 0 ? 0.25 : z.slowTimer > 0 ? 0.55 : trapSlow;

            const dx = targetWp.x - z.x;
            const dz = targetWp.z - z.z;
            const dist = Math.hypot(dx, dz);
            const step = z.speed * slowMult * simDt;

            if (dist <= step) {
              z.x = targetWp.x;
              z.z = targetWp.z;
              z.wpIndex += 1;
            } else {
              z.x += (dx / dist) * step;
              z.z += (dz / dist) * step;
              z.rig.root.rotation.y = Math.atan2(dx, dz);
            }
            z.progress += step;

            if (z.type === 'giantBoss') {
              const stompPhase = elapsed * 3.6 + z.progress * 0.35;
              const heave = Math.abs(Math.sin(stompPhase));
              z.rig.root.position.set(z.x, heave * 0.38, z.z);
              z.rig.leftLeg.rotation.x = Math.sin(stompPhase) * 0.65;
              z.rig.rightLeg.rotation.x = -Math.sin(stompPhase) * 0.65;
              z.rig.upperBody.rotation.z = Math.sin(stompPhase) * 0.15;
              z.rig.upperBody.rotation.x = 0.12 + heave * 0.14;
              z.rig.leftArm.rotation.x = -0.85 + Math.sin(stompPhase * 2) * 0.95;
              z.rig.rightArm.rotation.x = -0.85 + Math.cos(stompPhase * 2) * 0.95;
              if (z.rig.coreMesh) {
                z.rig.coreMesh.rotation.y += simDt * 3.5;
                z.rig.coreMesh.scale.setScalar(1 + Math.sin(elapsed * 6.5) * 0.24);
              }
              if (z.rig.shockwaveRing) {
                const wavePulse = (elapsed * 1.35) % 1;
                const ringScale = 0.85 + wavePulse * 1.15;
                z.rig.shockwaveRing.scale.set(ringScale, ringScale, 1);
                z.rig.shockwaveRing.position.y = 0.14 - heave * 0.38;
                (z.rig.shockwaveRing.material as THREE.MeshBasicMaterial).opacity =
                  (1 - wavePulse) * 0.78;
              }
            } else {
              z.rig.root.position.set(z.x, 0, z.z);
              const swing = Math.sin(elapsed * z.speed * 2.4) * 0.55;
              z.rig.leftLeg.rotation.x = swing;
              z.rig.rightLeg.rotation.x = -swing;
            }
            z.rig.hpBillboard.quaternion.copy(camera.quaternion);
          }

          if (baseDmgTaken > 0) {
            playStudioSound('baseHit', mutedRef.current);
            cbRef.current.onHudUpdate((prev) => {
              const nextHp = Math.max(0, prev.baseHp - baseDmgTaken);
              updateBaseHpBillboard(nextHp, prev.maxBaseHp);
              return {
                ...prev,
                baseHp: nextHp,
                gameOver: nextHp <= 0,
              };
            });
          }

          const unitLookup = new Map<string, UnitDefinition>();
          for (const u of unitsRef.current) unitLookup.set(u.id, u);

          for (const t of towersRef.current) {
            const unit = unitLookup.get(t.unitId);
            const entry = towerRigs.get(t.id);
            if (!unit || !entry) continue;

            entry.cooldown = Math.max(0, entry.cooldown - simDt);
            entry.smashCooldown = Math.max(0, entry.smashCooldown - simDt);
            entry.recoil = THREE.MathUtils.damp(entry.recoil, 0, 16, simDt);
            entry.rig.weaponGroup.position.z = -entry.recoil;
            entry.rig.upperBody.position.y =
              entry.baseUpperY + Math.sin(elapsed * 2.6 + t.x) * 0.025;

            if (entry.rig.smashArm) {
              if (entry.smashAnimTimer > 0) {
                entry.smashAnimTimer = Math.max(0, entry.smashAnimTimer - simDt);
                const p = 1 - entry.smashAnimTimer / 0.45;
                entry.rig.smashArm.rotation.x =
                  p < 0.35
                    ? -1.65 * (p / 0.35)
                    : -1.65 + 2.55 * ((p - 0.35) / 0.65);
              } else {
                entry.rig.smashArm.rotation.x = THREE.MathUtils.damp(
                  entry.rig.smashArm.rotation.x,
                  0,
                  10,
                  simDt
                );
              }
            }

            if (entry.flashTimer > 0) {
              entry.flashTimer -= simDt;
              entry.rig.muzzleFlash.visible = entry.flashTimer > 0;
            }

            if (entry.rig.droneRotors) {
              entry.rig.droneRotors.forEach((r) => {
                r.rotation.y += rawDt * 34;
              });
            }
            if (entry.rig.droneGroup) {
              if (entry.droneStrikeTimer > 0) {
                entry.droneStrikeTimer = Math.max(0, entry.droneStrikeTimer - simDt);
                const frac = 1 - Math.abs((entry.droneStrikeTimer / 0.36) * 2 - 1);
                entry.rig.droneGroup.position.set(
                  entry.droneTargetLocal.x * frac,
                  4.1 - 2.3 * frac,
                  0.6 + (entry.droneTargetLocal.z - 0.6) * frac
                );
              } else {
                entry.rig.droneGroup.position.set(
                  0,
                  4.1 + Math.sin(elapsed * 3.4 + t.x) * 0.18,
                  0.6
                );
              }
            }

            const buff = getBuffById(t.buffId);
            const buffRangeMult = buff ? 1 + buff.rangePct / 100 : 1;
            const buffRateMult = buff ? 1 + buff.fireRatePct / 100 : 1;
            const buffDmgMult = buff ? 1 + buff.damagePct / 100 : 1;
            const buffAoeMult = buff ? 1 + buff.aoePct / 100 : 1;

            const range =
              unit.range * (1 + (t.level - 1) * 0.06) * buffRangeMult;
            const rangeSq = range * range;
            const fireRate =
              unit.fireRate * (1 + (t.level - 1) * 0.11) * buffRateMult;
            let dmg = Math.round(
              unit.damage * (1 + (t.level - 1) * 0.25) * buffDmgMult
            );

            // Combat Robot Melee Smash ("долбануть зомби") when zombies get close!
            if (unit.id === 'robot' && entry.smashCooldown <= 0) {
              const smashSq = 8.8 * 8.8;
              let hasClose = false;
              for (const z of activeZombies) {
                if (z.hp <= 0) continue;
                const sdx = z.x - t.x;
                const sdz = z.z - t.z;
                if (sdx * sdx + sdz * sdz <= smashSq) {
                  hasClose = true;
                  break;
                }
              }
              if (hasClose) {
                entry.smashCooldown = 2.4;
                entry.smashAnimTimer = 0.45;
                const smashDmg = Math.round(dmg * 3.1);
                _vB.set(t.x, 0.6, t.z);
                spawnExplosion(_vB, 9.2, '#f43f5e');
                playStudioSound('robotSmash', mutedRef.current);
                for (const z of activeZombies) {
                  if (z.hp <= 0) continue;
                  const sdx = z.x - t.x;
                  const sdz = z.z - t.z;
                  if (sdx * sdx + sdz * sdz <= smashSq) {
                    damageZombie(z, smashDmg, t.id, false, `УДАР! -${smashDmg}`, '#fbbf24', true);
                  }
                }
              }
            }

            let bestZombie: ActiveZombie | null = null;
            let bestMetric = -Infinity;
            const prio = t.targetPriority ?? 'first';
            for (const z of activeZombies) {
              if (z.hp <= 0) continue;
              const zdx = z.x - t.x;
              const zdz = z.z - t.z;
              const distSq = zdx * zdx + zdz * zdz;
              if (distSq <= rangeSq) {
                const metric =
                  prio === 'strongest'
                    ? z.hp
                    : prio === 'closest'
                    ? -distSq
                    : z.progress;
                if (metric > bestMetric) {
                  bestMetric = metric;
                  bestZombie = z;
                }
              }
            }

            if (bestZombie) {
              const aimOriginX = t.x;
              const aimOriginZ = unit.id === 'pickup' ? t.z - 1.32 : t.z;
              const targetYaw = Math.atan2(
                bestZombie.x - aimOriginX,
                bestZombie.z - aimOriginZ
              );
              let diff = targetYaw - entry.yaw;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              entry.yaw += diff * Math.min(1, simDt * 14);
              entry.rig.upperBody.rotation.y = entry.yaw;

              if (entry.rig.minigunBarrels) {
                entry.rig.minigunBarrels.rotation.z += simDt * 24;
              }

              if (entry.cooldown <= 0) {
                const isCrit =
                  Boolean(buff && buff.critChancePct > 0) &&
                  Math.random() * 100 <= buff!.critChancePct;
                if (isCrit) dmg *= 2;

                entry.shotCount += 1;
                entry.cooldown = 1 / fireRate;
                entry.recoil =
                  unit.id === 'sniper' ||
                  unit.id === 'grenadier' ||
                  unit.id === 'mortar' ||
                  unit.id === 'railgun'
                    ? 0.34
                    : 0.16;
                entry.flashTimer = 0.055;
                entry.rig.muzzleFlash.visible = true;
                entry.rig.muzzlePoint.getWorldPosition(_vA);
                _vB.set(bestZombie.x, 1.5, bestZombie.z);

                const isRobotRocket =
                  unit.id === 'robot' && entry.shotCount % 3 === 0;

                if (unit.id === 'flamethrower') {
                  spawnFlameJet(_vA, _vB);
                  playStudioSound(unit.id, mutedRef.current);
                } else if (unit.id === 'fpv') {
                  entry.droneStrikeTimer = 0.36;
                  entry.droneTargetLocal.set(
                    bestZombie.x - t.x,
                    1.6,
                    bestZombie.z - t.z
                  );
                  if (entry.rig.droneGroup) {
                    entry.rig.droneGroup.lookAt(_vB);
                  }
                  playStudioSound(unit.id, mutedRef.current);
                } else if (isRobotRocket && entry.rig.rocketPodPoint) {
                  entry.rig.rocketPodPoint.getWorldPosition(_rocketPos);
                  spawnBeam(_rocketPos, _vB, '#f97316');
                  spawnExplosion(_vB, unit.aoeRadius, '#f97316');
                  playStudioSound('grenadier', mutedRef.current);
                } else {
                  spawnBeam(
                    _vA,
                    _vB,
                    isCrit ? '#facc15' : unit.accentColor
                  );
                  if (unit.id === 'shotgun') {
                    _spreadL.copy(_vB).add(_vC.set(-0.7, 0.2, 0.5));
                    _spreadR.copy(_vB).add(_vD.set(0.7, -0.2, -0.5));
                    spawnBeam(_vA, _spreadL, '#fbbf24');
                    spawnBeam(_vA, _spreadR, '#fbbf24');
                  }
                  playStudioSound(unit.id, mutedRef.current);
                }

                if (unit.id === 'robot') {
                  if (isRobotRocket) {
                    const rocketDmg = Math.round(dmg * 2.1);
                    const aoe =
                      unit.aoeRadius * (1 + (t.level - 1) * 0.05) * buffAoeMult;
                    const aoeSq = aoe * aoe;
                    for (const z of activeZombies) {
                      if (z.hp <= 0) continue;
                      const adx = z.x - bestZombie.x;
                      const adz = z.z - bestZombie.z;
                      if (adx * adx + adz * adz <= aoeSq) {
                        damageZombie(z, rocketDmg, t.id);
                      }
                    }
                  } else {
                    damageZombie(bestZombie, dmg, t.id);
                  }
                } else if (unit.aoeRadius > 0) {
                  const aoe =
                    unit.aoeRadius * (1 + (t.level - 1) * 0.05) * buffAoeMult;
                  const aoeSq = aoe * aoe;
                  if (unit.id !== 'flamethrower') {
                    spawnExplosion(
                      _vB,
                      aoe,
                      unit.id === 'fpv'
                        ? '#22d3ee'
                        : unit.id === 'cryo'
                        ? '#38bdf8'
                        : unit.id === 'tesla'
                        ? '#00d2ff'
                        : '#f97316'
                    );
                  }
                  for (const z of activeZombies) {
                    if (z.hp <= 0) continue;
                    const adx = z.x - bestZombie.x;
                    const adz = z.z - bestZombie.z;
                    if (adx * adx + adz * adz <= aoeSq) {
                      damageZombie(
                        z,
                        dmg,
                        t.id,
                        unit.id === 'cryo',
                        isCrit ? `КРИТ! -${dmg}` : undefined,
                        isCrit ? '#facc15' : unit.id === 'cryo' ? '#7dd3fc' : '#ffffff',
                        isCrit
                      );
                    }
                  }
                } else {
                  damageZombie(
                    bestZombie,
                    dmg,
                    t.id,
                    false,
                    isCrit ? `КРИТ! -${dmg}` : undefined,
                    isCrit ? '#facc15' : '#ffffff',
                    isCrit
                  );
                }
              }
            }
          }

          flushKillBatch();

          for (let i = activePopups.length - 1; i >= 0; i--) {
            const p = activePopups[i];
            p.life -= simDt;
            if (p.life <= 0) {
              arenaGroup.remove(p.sprite);
              p.sprite.material.dispose();
              activePopups.splice(i, 1);
              continue;
            }
            p.sprite.position.y += simDt * 1.9;
            (p.sprite.material as THREE.SpriteMaterial).opacity =
              p.life / p.maxLife;
          }

          for (let i = activeTracers.length - 1; i >= 0; i--) {
            const tr = activeTracers[i];
            tr.life -= simDt;
            if (tr.life <= 0) {
              arenaGroup.remove(tr.mesh);
              if (!tr.mesh.geometry.userData?.sharedAsset) {
                tr.mesh.geometry.dispose();
              }
              (tr.mesh.material as THREE.Material).dispose();
              activeTracers.splice(i, 1);
              continue;
            }
            const tNorm = tr.life / tr.maxLife;
            (tr.mesh.material as THREE.MeshBasicMaterial).opacity = tNorm * 0.85;
            if (tr.isExplosion) {
              const sc = tr.baseScale * (1 + (1 - tNorm) * 1.4);
              tr.mesh.scale.setScalar(sc);
            }
          }

          const aliveCount = spawnQueue.length + activeZombies.length;
          if (hudRef.current.waveActive && aliveCount === 0) {
            const clearedWave = hudRef.current.wave;
            const waveBonus = 90 + clearedWave * 25;
            const waveCreditsBonus = 15 + clearedWave * 5;
            const waveXpBonus = 45 + clearedWave * 15;
            const won = clearedWave >= hudRef.current.maxWaves;
            let waveLeveledUp = false;
            cbRef.current.onWaveCleared();
            cbRef.current.onHudUpdate((prev) => {
              const xpRes = applyPlayerXp(
                prev.playerLevel ?? 1,
                prev.playerXp ?? 0,
                waveXpBonus
              );
              waveLeveledUp = xpRes.leveledUp;
              return {
                ...prev,
                waveActive: false,
                zombiesRemaining: 0,
                cash: prev.cash + waveBonus,
                lobbyCredits: prev.lobbyCredits + waveCreditsBonus,
                playerLevel: xpRes.level,
                playerXp: xpRes.xp,
                playerXpToNext: xpRes.xpToNext,
                victory: won,
              };
            });
            if (waveLeveledUp) {
              playStudioSound('levelUp', mutedRef.current);
            }
          } else if (
            hudRef.current.waveActive &&
            aliveCount !== hudRef.current.zombiesRemaining
          ) {
            cbRef.current.onHudUpdate({ zombiesRemaining: aliveCount });
          }
        }
      }

      if (viewModeRef.current === 'fps') {
        const mIn = mobileInputPropRef.current?.current;
        if (mIn && (mIn.lookDeltaX !== 0 || mIn.lookDeltaY !== 0)) {
          fpsYaw -= mIn.lookDeltaX * 0.0055;
          fpsPitch = THREE.MathUtils.clamp(
            fpsPitch - mIn.lookDeltaY * 0.0055,
            -1.25,
            1.15
          );
          mIn.lookDeltaX = 0;
          mIn.lookDeltaY = 0;
        }

        const keyForward =
          (keysDown.has('KeyW') || keysDown.has('ArrowUp') ? 1 : 0) -
          (keysDown.has('KeyS') || keysDown.has('ArrowDown') ? 1 : 0);
        const keyRight =
          (keysDown.has('KeyD') || keysDown.has('ArrowRight') ? 1 : 0) -
          (keysDown.has('KeyA') || keysDown.has('ArrowLeft') ? 1 : 0);
        const moveForward = THREE.MathUtils.clamp(
          keyForward + (mIn ? mIn.moveY : 0),
          -1,
          1
        );
        const moveRight = THREE.MathUtils.clamp(
          keyRight + (mIn ? mIn.moveX : 0),
          -1,
          1
        );
        const touchMag = mIn ? Math.hypot(mIn.moveX, mIn.moveY) : 0;
        const sprint =
          keysDown.has('ShiftLeft') ||
          keysDown.has('ShiftRight') ||
          touchMag > 0.78;

        const fx = -Math.sin(fpsYaw);
        const fz = -Math.cos(fpsYaw);
        const rx = Math.cos(fpsYaw);
        const rz = -Math.sin(fpsYaw);

        let mx = fx * moveForward + rx * moveRight;
        let mz = fz * moveForward + rz * moveRight;
        const mLen = Math.hypot(mx, mz);
        const isMoving = mLen > 0.05;
        if (isMoving) {
          const norm = Math.max(1, mLen);
          mx /= norm;
          mz /= norm;
          const speed = sprint ? 21 : 13.5;
          fpsPos.x += mx * speed * rawDt;
          fpsPos.z += mz * speed * rawDt;
        }

        if (screenRef.current === 'lobby') {
          fpsPos.x = THREE.MathUtils.clamp(fpsPos.x, -33, 33);
          fpsPos.z = THREE.MathUtils.clamp(fpsPos.z, -26, 26);
        } else {
          fpsPos.x = THREE.MathUtils.clamp(fpsPos.x, -60, 60);
          fpsPos.z = THREE.MathUtils.clamp(fpsPos.z, -40, 40);
        }

        if (mIn?.jumpQueued) {
          mIn.jumpQueued = false;
          if (fpsOnGround) {
            fpsVelY = 9.5;
            fpsOnGround = false;
            unlockStudioAudio();
            playStudioSound('jump', mutedRef.current);
          }
        }

        const onRoadNow =
          screenRef.current !== 'lobby' && isNearRoad(fpsPos.x, fpsPos.z);
        const groundEyeH =
          screenRef.current === 'lobby' ? 3.1 : onRoadNow ? 3.44 : 3.2;
        fpsVelY -= 26 * rawDt;
        fpsPos.y += fpsVelY * rawDt;
        if (fpsPos.y <= groundEyeH) {
          fpsPos.y = groundEyeH;
          fpsVelY = 0;
          fpsOnGround = true;
        }

        if (!fpsWasOnGround && fpsOnGround) {
          playStudioSound('land', mutedRef.current);
          fpsStepTimer = 0.22;
        }
        fpsWasOnGround = fpsOnGround;

        camera.position.copy(fpsPos);
        camera.rotation.set(fpsPitch, fpsYaw, 0);

        fpsFireCooldown = Math.max(0, fpsFireCooldown - rawDt);
        if (mIn?.firing && fpsFireCooldown <= 0) {
          pointer.set(0, 0);
          raycaster.setFromCamera(pointer, camera);
          fireFirstPersonWeapon(raycaster.ray);
        }
        fpsRecoil = THREE.MathUtils.damp(fpsRecoil, 0, 18, rawDt);
        if (fpsFlashTimer > 0) {
          fpsFlashTimer -= rawDt;
          fpWeapon.muzzleFlash.visible = fpsFlashTimer > 0;
        }
        if (isMoving && fpsOnGround) {
          fpsWalkBob += rawDt * (sprint ? 14 : 9.5);
          fpsStepTimer -= rawDt;
          if (fpsStepTimer <= 0) {
            playStudioSound(
              onRoadNow || screenRef.current === 'lobby'
                ? 'stepRoad'
                : 'stepGrass',
              mutedRef.current
            );
            fpsStepTimer = sprint ? 0.28 : 0.42;
          }
        } else {
          fpsStepTimer = Math.min(fpsStepTimer, 0.1);
        }
        const bobX = isMoving && fpsOnGround ? Math.sin(fpsWalkBob) * 0.016 : 0;
        const bobY =
          isMoving && fpsOnGround
            ? Math.abs(Math.cos(fpsWalkBob)) * 0.014
            : Math.sin(elapsed * 2.1) * 0.004;
        fpWeapon.root.position.set(
          0.36 + bobX,
          -0.34 - bobY,
          -0.58 + fpsRecoil
        );
        fpWeapon.root.rotation.set(fpsRecoil * 0.65, 0, 0);

        if (screenRef.current === 'lobby') {
          fpsPadCooldown = Math.max(0, fpsPadCooldown - rawDt);
          if (fpsPadCooldown <= 0) {
            for (const mp of modePadPositions) {
              if (
                Math.abs(fpsPos.x - mp.x) < 4.0 &&
                Math.abs(fpsPos.z - mp.z) < 2.9
              ) {
                fpsPadCooldown = 1.8;
                if (document.pointerLockElement === renderer.domElement) {
                  document.exitPointerLock?.();
                }
                cbRef.current.onSelectLobbyMode(mp.id);
                break;
              }
            }
            if (
              fpsPadCooldown <= 0 &&
              Math.abs(fpsPos.x - -14) < 4.2 &&
              Math.abs(fpsPos.z - 7.5) < 2.9
            ) {
              fpsPadCooldown = 1.8;
              if (document.pointerLockElement === renderer.domElement) {
                document.exitPointerLock?.();
              }
              cbRef.current.onOpenShop();
            }
          }
        } else if (placingRef.current || placingTrapRef.current) {
          if (document.pointerLockElement === renderer.domElement) {
            pointer.set(0, 0);
          }
          updatePlacementPreview();
        }
      } else {
        orbit.update();
      }
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
          else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(tick, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      document.removeEventListener('pointerlockchange', onPointerLockChangeEvent);
      if (document.pointerLockElement === renderer.domElement) {
        document.exitPointerLock?.();
      }
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onContextRestored
      );

      resetBattlefield();
      towerRigs.forEach((e) => disposeObject(e.rig.root));
      towerRigs.clear();
      lobbyShowcaseRigs.forEach((s) => disposeObject(s.root));
      lobbyExtraTextures.forEach((t) => t.dispose());
      popupTexCache.forEach((t) => t.dispose());
      popupTexCache.clear();
      sharedBeamGeo.dispose();
      sharedSphereGeo.dispose();
      camera.remove(fpWeapon.root);
      disposeObject(fpWeapon.root);
      scene.remove(camera);
      disposeObject(lobbyGroup);
      disposeObject(arenaGroup);
      baseHpTex.dispose();
      textures.dispose();
      envTarget.dispose();
      orbit.dispose();
      renderer.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setScreenView(screen);
  }, [screen]);

  useEffect(() => {
    engineRef.current?.setCameraViewMode(viewMode);
  }, [viewMode]);

  useEffect(() => {
    engineRef.current?.setGraphicsQuality(graphicsQuality);
  }, [graphicsQuality]);

  useEffect(() => {
    engineRef.current?.rebuildTowers();
  }, [towers, units]);

  useEffect(() => {
    engineRef.current?.updateRangeRing();
  }, [selectedTowerId, towers, units]);

  useEffect(() => {
    engineRef.current?.updateBaseHpBillboard(hudState.baseHp, hudState.maxBaseHp);
  }, [hudState.baseHp, hudState.maxBaseHp]);

  useEffect(() => {
    engineRef.current?.setAtmosphere(timeOfDay);
  }, [timeOfDay]);

  useEffect(() => {
    if (startWaveSignal > 0) {
      engineRef.current?.triggerWave();
    }
  }, [startWaveSignal]);

  useEffect(() => {
    if (abilitySignal) {
      engineRef.current?.triggerAbility(abilitySignal.id);
    }
  }, [abilitySignal]);

  useEffect(() => {
    if (resetSignal > 0) {
      engineRef.current?.resetBattlefield();
    }
  }, [resetSignal]);

  if (webglError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#181c24] text-slate-300 p-6 text-center">
        <div>
          <p className="font-semibold text-white mb-1">WebGL недоступен</p>
          <p className="text-xs text-slate-400">
            Проверьте аппаратное ускорение браузера и перезагрузите страницу.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#181c24] touch-none">
      <div ref={mountRef} className="w-full h-full touch-none" />
    </div>
  );
};
