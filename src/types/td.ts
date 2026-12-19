export type UnitTypeId =
  | 'pistol'
  | 'rifle'
  | 'shotgun'
  | 'smg'
  | 'sniper'
  | 'minigun'
  | 'flamethrower'
  | 'grenadier'
  | 'mortar'
  | 'cryo'
  | 'fpv'
  | 'tesla'
  | 'pickup'
  | 'railgun'
  | 'antiair'
  | 'commando'
  | 'apc'
  | 'robot';

export type ZombieTypeId =
  | 'walker'
  | 'runner'
  | 'armored'
  | 'toxic'
  | 'tank'
  | 'boss'
  | 'giantBoss';

export type GameModeId = 'easy' | 'normal' | 'hardcore';

export interface GameModeDefinition {
  id: GameModeId;
  nameRu: string;
  robloxName: 'Easy' | 'Normal' | 'Hardcore';
  subtitleRu: string;
  startCash: number;
  maxWaves: number;
  zombieHpMult: number;
  zombieSpeedMult: number;
  rewardMult: number;
  accentColor: string;
}

export interface ZombieDefinition {
  id: ZombieTypeId;
  robloxName: string;
  nameRu: string;
  hp: number;
  speedWeb: number;
  walkSpeedRoblox: number;
  reward: number;
  baseDamage: number;
  scale: number;
  skinColor: string;
  shirtColor: string;
  accentColor: string;
}

export interface UnitDefinition {
  id: UnitTypeId;
  nameRu: string;
  robloxName: string;
  roleRu: string;
  requiredLevel?: number; // Player level required to unlock in Shop
  unlockCost: number; // 0 = unlocked from start (PistolSoldier)
  cost: number; // in-match placement cost
  damage: number;
  range: number;
  fireRate: number; // shots per second
  aoeRadius: number; // 0 for single-target
  uniformColor: string;
  vestColor: string;
  helmetColor: string;
  accentColor: string;
  descriptionRu: string;
}

export type CrateId = 'basic' | 'tactical' | 'mech';

export interface CratePoolEntry {
  unitId: UnitTypeId;
  weight: number;
}

export interface CrateDefinition {
  id: CrateId;
  robloxName: string;
  nameRu: string;
  costCredits: number;
  accentColor: string;
  descriptionRu: string;
  pool: CratePoolEntry[];
}

export interface CrateDropResult {
  crateName: string;
  unit: UnitDefinition;
  isDuplicate: boolean;
  bonusCredits: number;
  bonusXp: number;
}

export type BuffRarity = 'Обычный' | 'Редкий' | 'Эпический' | 'Легендарный';

export interface UnitBuff {
  id: number; // 1..100
  nameRu: string;
  summaryRu: string;
  rarity: BuffRarity;
  accentColor: string;
  damagePct: number; // e.g., 30 means +30% damage
  fireRatePct: number; // e.g., 30 means +30% fire rate
  rangePct: number; // e.g., 20 means +20% range
  aoePct: number; // e.g., 30 means +30% AoE radius
  critChancePct: number; // e.g., 25 means 25% chance for 2x damage
}

export type TargetPriority = 'first' | 'strongest' | 'closest';
export type TimeOfDay = 'day' | 'sunset' | 'night';
export type RoadTrapType = 'mine' | 'barricade';
export type AbilityId = 'airstrike' | 'cryoStorm' | 'repairBase';

export interface PlacedTower {
  id: string;
  unitId: UnitTypeId;
  x: number;
  z: number;
  level: number; // 1..10
  totalSpent: number;
  kills: number;
  buffId?: number; // Granted upon reaching Level 10 (from 1..100)
  targetPriority?: TargetPriority;
}

export interface ContractDefinition {
  id: string;
  titleRu: string;
  target: number;
  metric: 'kills' | 'towersPlaced' | 'maxTowerLevel' | 'wavesCleared' | 'cratesOpened';
  rewardCredits: number;
  rewardXp: number;
}

export interface WaveModifierDef {
  id: string;
  nameRu: string;
  descRu: string;
  color: string;
  hpMult: number;
  speedMult: number;
  rewardMult: number;
}

export interface TdHudState {
  modeId: GameModeId;
  lobbyCredits: number;
  playerLevel?: number;
  playerXp?: number;
  playerXpToNext?: number;
  cash: number;
  baseHp: number;
  maxBaseHp: number;
  wave: number;
  maxWaves: number;
  waveActive: boolean;
  zombiesRemaining: number;
  gameOver: boolean;
  victory: boolean;
  speedMultiplier: 1 | 2;
  autoWave: boolean;
  comboCount?: number;
  waveModifier?: WaveModifierDef | null;
  totalKills?: number;
}

export type CameraViewMode = 'orbit' | 'fps';

export type GraphicsQuality = 'balanced' | 'turbo';

export interface DesktopAppBridge {
  isDesktop: boolean;
  platform: string;
  toggleFullscreen: () => Promise<boolean>;
  isFullscreen: () => Promise<boolean>;
  loadSave: () => Promise<Record<string, unknown> | null>;
  writeSave: (data: Record<string, unknown>) => Promise<boolean>;
  openSaveFolder: () => Promise<boolean>;
  quitApp: () => void;
}

declare global {
  interface Window {
    desktopApp?: DesktopAppBridge;
  }
}


