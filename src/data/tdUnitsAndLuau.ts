import { UNIT_BUFFS_100 } from './tdBuffs';
import {
  ContractDefinition,
  CrateDefinition,
  CrateDropResult,
  CrateId,
  GameModeDefinition,
  UnitDefinition,
  UnitTypeId,
  WaveModifierDef,
  ZombieDefinition,
  ZombieTypeId,
} from '../types/td';

export const GAME_MODES: GameModeDefinition[] = [
  {
    id: 'easy',
    nameRu: 'Лёгкий режим',
    robloxName: 'Easy',
    subtitleRu: 'Больше стартовых денег и ослабленные зомби для тренировки',
    startCash: 400,
    maxWaves: 10,
    zombieHpMult: 0.85,
    zombieSpeedMult: 0.92,
    rewardMult: 1.15,
    accentColor: '#22c55e',
  },
  {
    id: 'normal',
    nameRu: 'Нормальный режим',
    robloxName: 'Normal',
    subtitleRu: 'Сбалансированные волны с разными видами зомби и боссами',
    startCash: 300,
    maxWaves: 15,
    zombieHpMult: 1.0,
    zombieSpeedMult: 1.0,
    rewardMult: 1.0,
    accentColor: '#0ea5e9',
  },
  {
    id: 'hardcore',
    nameRu: 'Хардкор режим',
    robloxName: 'Hardcore',
    subtitleRu: 'Усиленная броня, быстрые толпы и 20 волн до победы',
    startCash: 250,
    maxWaves: 20,
    zombieHpMult: 1.35,
    zombieSpeedMult: 1.14,
    rewardMult: 0.95,
    accentColor: '#ef4444',
  },
];

export const ZOMBIE_DEFINITIONS: Record<ZombieTypeId, ZombieDefinition> = {
  walker: {
    id: 'walker',
    robloxName: 'Walker',
    nameRu: 'Обычный зомби',
    hp: 80,
    speedWeb: 4.6,
    walkSpeedRoblox: 12,
    reward: 20,
    baseDamage: 10,
    scale: 1.0,
    skinColor: '#65a30d',
    shirtColor: '#7c4a2d',
    accentColor: '#84cc16',
  },
  runner: {
    id: 'runner',
    robloxName: 'Runner',
    nameRu: 'Бегун',
    hp: 55,
    speedWeb: 7.8,
    walkSpeedRoblox: 21,
    reward: 25,
    baseDamage: 8,
    scale: 0.9,
    skinColor: '#4ade80',
    shirtColor: '#1e293b',
    accentColor: '#22d3ee',
  },
  armored: {
    id: 'armored',
    robloxName: 'Armored',
    nameRu: 'Бронированный',
    hp: 195,
    speedWeb: 3.7,
    walkSpeedRoblox: 10,
    reward: 45,
    baseDamage: 15,
    scale: 1.12,
    skinColor: '#4d7c0f',
    shirtColor: '#334155',
    accentColor: '#94a3b8',
  },
  toxic: {
    id: 'toxic',
    robloxName: 'Toxic',
    nameRu: 'Токсичный мутант',
    hp: 140,
    speedWeb: 5.9,
    walkSpeedRoblox: 16,
    reward: 40,
    baseDamage: 14,
    scale: 1.05,
    skinColor: '#a3e635',
    shirtColor: '#14532d',
    accentColor: '#bef264',
  },
  tank: {
    id: 'tank',
    robloxName: 'Tank',
    nameRu: 'Танк',
    hp: 360,
    speedWeb: 3.1,
    walkSpeedRoblox: 8,
    reward: 80,
    baseDamage: 25,
    scale: 1.4,
    skinColor: '#3f6212',
    shirtColor: '#1f2937',
    accentColor: '#f97316',
  },
  boss: {
    id: 'boss',
    robloxName: 'Boss',
    nameRu: 'Босс Титан',
    hp: 1100,
    speedWeb: 2.5,
    walkSpeedRoblox: 6.5,
    reward: 250,
    baseDamage: 50,
    scale: 1.8,
    skinColor: '#4c1d95',
    shirtColor: '#18181b',
    accentColor: '#ef4444',
  },
  giantBoss: {
    id: 'giantBoss',
    robloxName: 'GiantBoss',
    nameRu: 'Гигантский Босс',
    hp: 5500,
    speedWeb: 1.9,
    walkSpeedRoblox: 5.5,
    reward: 1200,
    baseDamage: 100,
    scale: 2.85,
    skinColor: '#581c87',
    shirtColor: '#090d16',
    accentColor: '#f43f5e',
  },
};

export const DEFAULT_MILITARY_UNITS: UnitDefinition[] = [
  {
    id: 'pistol',
    nameRu: 'Пистолетчик',
    robloxName: 'PistolSoldier',
    roleRu: 'Стартовый боец',
    requiredLevel: 1,
    unlockCost: 0,
    cost: 100,
    damage: 16,
    range: 13.5,
    fireRate: 1.6,
    aoeRadius: 0,
    uniformColor: '#4a5d3f',
    vestColor: '#2f3b28',
    helmetColor: '#3b4a32',
    accentColor: '#94a3b8',
    descriptionRu:
      'Базовый солдат в полевой форме с тактическим пистолетом. Доступен с 1 уровня.',
  },
  {
    id: 'rifle',
    nameRu: 'Автоматчик',
    robloxName: 'RifleSoldier',
    roleRu: 'Штурмовик',
    requiredLevel: 1,
    unlockCost: 120,
    cost: 240,
    damage: 18,
    range: 17,
    fireRate: 4.5,
    aoeRadius: 0,
    uniformColor: '#3f5336',
    vestColor: '#263322',
    helmetColor: '#34442c',
    accentColor: '#38bdf8',
    descriptionRu:
      'Автоматическая штурмовая винтовка с коллиматором и быстрой очередью. Доступен с 1 уровня.',
  },
  {
    id: 'shotgun',
    nameRu: 'Дробовик',
    robloxName: 'Shotgunner',
    roleRu: 'Ближний залп (AoE)',
    requiredLevel: 1,
    unlockCost: 160,
    cost: 280,
    damage: 38,
    range: 9.5,
    fireRate: 1.15,
    aoeRadius: 2.8,
    uniformColor: '#4d573d',
    vestColor: '#2c3323',
    helmetColor: '#3d4631',
    accentColor: '#f59e0b',
    descriptionRu:
      'Помповое ружьё ближнего боя. Накрывает плотной дробью сразу несколько зомби.',
  },
  {
    id: 'sniper',
    nameRu: 'Снайпер',
    robloxName: 'Sniper',
    roleRu: 'Дальний урон',
    requiredLevel: 2,
    unlockCost: 260,
    cost: 600,
    damage: 145,
    range: 34,
    fireRate: 0.45,
    aoeRadius: 0,
    uniformColor: '#344734',
    vestColor: '#212e21',
    helmetColor: '#2c3d2c',
    accentColor: '#facc15',
    descriptionRu:
      'Дальнобойная снайперская винтовка с оптикой и огромным уроном по броне.',
  },
  {
    id: 'minigun',
    nameRu: 'Пулемётчик (Миниган)',
    robloxName: 'Minigunner',
    roleRu: 'Тяжёлый пулемётчик',
    requiredLevel: 2,
    unlockCost: 340,
    cost: 1150,
    damage: 16,
    range: 19,
    fireRate: 11.5,
    aoeRadius: 0,
    uniformColor: '#2e382e',
    vestColor: '#1b221b',
    helmetColor: '#232b23',
    accentColor: '#ef4444',
    descriptionRu:
      'Штурмовик в тяжёлой броне со скорострельным 6-ствольным миниганом.',
  },
  {
    id: 'smg',
    nameRu: 'Боец ПП',
    robloxName: 'SmgTrooper',
    roleRu: 'Скорострельный',
    requiredLevel: 2,
    unlockCost: 220,
    cost: 320,
    damage: 13,
    range: 14.5,
    fireRate: 6.8,
    aoeRadius: 0,
    uniformColor: '#3b4a42',
    vestColor: '#1e2924',
    helmetColor: '#2f3c35',
    accentColor: '#2dd4bf',
    descriptionRu:
      'Манёвренный разведчик с глушёным пистолетом-пулемётом и высокой плотностью огня.',
  },
  {
    id: 'flamethrower',
    nameRu: 'Огнемётчик',
    robloxName: 'Flamethrower',
    roleRu: 'Огненный AoE',
    requiredLevel: 3,
    unlockCost: 300,
    cost: 360,
    damage: 15,
    range: 12,
    fireRate: 5.5,
    aoeRadius: 4.5,
    uniformColor: '#44403c',
    vestColor: '#7c2d12',
    helmetColor: '#292524',
    accentColor: '#fb923c',
    descriptionRu:
      'Боец с баллонами топлива за спиной и огнемётом. Сжигает плотные толпы зомби.',
  },
  {
    id: 'cryo',
    nameRu: 'Крио-стрелок',
    robloxName: 'CryoGunner',
    roleRu: 'Замедление + AoE',
    requiredLevel: 3,
    unlockCost: 320,
    cost: 400,
    damage: 14,
    range: 14.5,
    fireRate: 3.4,
    aoeRadius: 4.2,
    uniformColor: '#334155',
    vestColor: '#0c4a6e',
    helmetColor: '#1e293b',
    accentColor: '#38bdf8',
    descriptionRu:
      'Крио-пушка замораживает область и замедляет зомби на 45% по пути к базе.',
  },
  {
    id: 'grenadier',
    nameRu: 'Гранатомётчик',
    robloxName: 'Grenadier',
    roleRu: 'РПГ по области',
    requiredLevel: 4,
    unlockCost: 380,
    cost: 450,
    damage: 62,
    range: 18,
    fireRate: 0.65,
    aoeRadius: 6,
    uniformColor: '#545b3b',
    vestColor: '#383d27',
    helmetColor: '#484f32',
    accentColor: '#f97316',
    descriptionRu:
      'Боец с ручным гранатомётом РПГ. Взрыв накрывает всю толпу зомби.',
  },
  {
    id: 'mortar',
    nameRu: 'Миномётчик',
    robloxName: 'MortarTeam',
    roleRu: 'Дальняя артиллерия',
    requiredLevel: 4,
    unlockCost: 440,
    cost: 580,
    damage: 98,
    range: 29,
    fireRate: 0.42,
    aoeRadius: 7.5,
    uniformColor: '#465239',
    vestColor: '#2d3624',
    helmetColor: '#3a452e',
    accentColor: '#fbbf24',
    descriptionRu:
      'Тяжёлый полевой миномёт с огромным радиусом взрыва по всей карте.',
  },
  {
    id: 'tesla',
    nameRu: 'Тесла-боец',
    robloxName: 'TeslaTrooper',
    roleRu: 'Электро-дуга (AoE)',
    requiredLevel: 5,
    unlockCost: 500,
    cost: 650,
    damage: 44,
    range: 16,
    fireRate: 1.65,
    aoeRadius: 5.5,
    uniformColor: '#1e293b',
    vestColor: '#0369a1',
    helmetColor: '#0f172a',
    accentColor: '#00d2ff',
    descriptionRu:
      'Боец с ранцевым генератором Тесла. Бьёт молнией по группе зомби.',
  },
  {
    id: 'commando',
    nameRu: 'Коммандос',
    robloxName: 'Commando',
    roleRu: 'Парные ПП',
    requiredLevel: 5,
    unlockCost: 560,
    cost: 720,
    damage: 21,
    range: 16.5,
    fireRate: 7.5,
    aoeRadius: 0,
    uniformColor: '#27272a',
    vestColor: '#3f3f46',
    helmetColor: '#991b1b',
    accentColor: '#f43f5e',
    descriptionRu:
      'Элитный спецназовец в красном берете с двумя ПП. Ураганный огонь по цели.',
  },
  {
    id: 'fpv',
    nameRu: 'FPV-дрон',
    robloxName: 'FpvDroneOperator',
    roleRu: 'Дрон-камикадзе (AoE)',
    requiredLevel: 6,
    unlockCost: 620,
    cost: 750,
    damage: 98,
    range: 28,
    fireRate: 0.75,
    aoeRadius: 5.2,
    uniformColor: '#334155',
    vestColor: '#1e293b',
    helmetColor: '#0f172a',
    accentColor: '#22d3ee',
    descriptionRu:
      'Оператор в FPV-очках с пультом. Запускает боевой квадрокоптер прямо в толпу зомби.',
  },
  {
    id: 'antiair',
    nameRu: 'Зенитчик',
    robloxName: 'AntiAirGunner',
    roleRu: 'Спаренная пушка (AoE)',
    requiredLevel: 6,
    unlockCost: 700,
    cost: 860,
    damage: 32,
    range: 26,
    fireRate: 5.2,
    aoeRadius: 2.4,
    uniformColor: '#3f4a32',
    vestColor: '#242b1d',
    helmetColor: '#303926',
    accentColor: '#a3e635',
    descriptionRu:
      'Спаренная зенитная установка с бронещитком для шквального огня на дальние дистанции.',
  },
  {
    id: 'pickup',
    nameRu: 'Пикап с пулемётом',
    robloxName: 'TechnicalPickup',
    roleRu: 'Бронепикап + стрелок',
    requiredLevel: 7,
    unlockCost: 780,
    cost: 920,
    damage: 24,
    range: 22,
    fireRate: 7.5,
    aoeRadius: 0,
    uniformColor: '#4a5d3f',
    vestColor: '#273022',
    helmetColor: '#3f4a32',
    accentColor: '#eab308',
    descriptionRu:
      'Военный пикап с турелью и пулемётчиком в кузове. Огонь на 360 градусов.',
  },
  {
    id: 'railgun',
    nameRu: 'Рельсотронщик',
    robloxName: 'Railgunner',
    roleRu: 'Гипер-снайпер',
    requiredLevel: 7,
    unlockCost: 900,
    cost: 1250,
    damage: 245,
    range: 36,
    fireRate: 0.52,
    aoeRadius: 0,
    uniformColor: '#1e293b',
    vestColor: '#0f172a',
    helmetColor: '#0284c7',
    accentColor: '#22d3ee',
    descriptionRu:
      'Экспериментальный электромагнитный рельсотрон. Пробивает даже боссов за считанные выстрелы.',
  },
  {
    id: 'apc',
    nameRu: 'БТР с автопушкой',
    robloxName: 'ArmoredAPC',
    roleRu: 'Бронетранспортёр (AoE)',
    requiredLevel: 8,
    unlockCost: 1100,
    cost: 1450,
    damage: 54,
    range: 25,
    fireRate: 4.8,
    aoeRadius: 3.6,
    uniformColor: '#3f5138',
    vestColor: '#1f2937',
    helmetColor: '#334155',
    accentColor: '#4ade80',
    descriptionRu:
      '6-колёсный бронетранспортёр с 30-мм автопушкой и фугасными снарядами.',
  },
  {
    id: 'robot',
    nameRu: 'Боевой Робот',
    robloxName: 'CombatRobot',
    roleRu: 'Ракеты + Пулемёт + Удар',
    requiredLevel: 9,
    unlockCost: 1450,
    cost: 1850,
    damage: 34,
    range: 24,
    fireRate: 7.2,
    aoeRadius: 5.8,
    uniformColor: '#334155',
    vestColor: '#0f172a',
    helmetColor: '#f59e0b',
    accentColor: '#f43f5e',
    descriptionRu:
      'Тяжёлый боевой мех: поливает из минигана, бьёт ракетами с плеча и сокрушает ближних зомби ударным кулаком!',
  },
];

export const UNIT_CRATES: CrateDefinition[] = [
  {
    id: 'basic',
    robloxName: 'BasicCrate',
    nameRu: 'Базовый кейс',
    costCredits: 150,
    accentColor: '#38bdf8',
    descriptionRu: 'Пехотный ящик снабжения. Можно выбить штурмовиков, огнемётчика и крио-стрелка.',
    pool: [
      { unitId: 'rifle', weight: 28 },
      { unitId: 'shotgun', weight: 26 },
      { unitId: 'smg', weight: 22 },
      { unitId: 'flamethrower', weight: 14 },
      { unitId: 'cryo', weight: 10 },
    ],
  },
  {
    id: 'tactical',
    robloxName: 'TacticalCrate',
    nameRu: 'Тактический кейс',
    costCredits: 350,
    accentColor: '#a855f7',
    descriptionRu: 'Усиленный арсенал: Снайпер, Миниган, Миномёт, Тесла и Коммандос даже раньше нужного уровня!',
    pool: [
      { unitId: 'sniper', weight: 24 },
      { unitId: 'grenadier', weight: 22 },
      { unitId: 'minigun', weight: 18 },
      { unitId: 'mortar', weight: 15 },
      { unitId: 'tesla', weight: 12 },
      { unitId: 'commando', weight: 9 },
    ],
  },
  {
    id: 'mech',
    robloxName: 'MechCrate',
    nameRu: 'Элитный Мех-кейс',
    costCredits: 680,
    accentColor: '#f59e0b',
    descriptionRu: 'Спецтехника и мехи! Шанс выбить FPV-дрон, Пикап, Рельсотрон, БТР и Боевого Робота!',
    pool: [
      { unitId: 'fpv', weight: 24 },
      { unitId: 'antiair', weight: 22 },
      { unitId: 'pickup', weight: 18 },
      { unitId: 'railgun', weight: 15 },
      { unitId: 'apc', weight: 12 },
      { unitId: 'robot', weight: 9 },
    ],
  },
];

export function getXpForNextLevel(level: number): number {
  return 100 + Math.max(1, level) * 60;
}

export function applyPlayerXp(
  currentLevel: number,
  currentXp: number,
  gainedXp: number
): { level: number; xp: number; xpToNext: number; leveledUp: boolean } {
  let level = Math.max(1, currentLevel);
  let xp = Math.max(0, currentXp) + Math.max(0, gainedXp);
  let xpToNext = getXpForNextLevel(level);
  let leveledUp = false;
  while (xp >= xpToNext) {
    xp -= xpToNext;
    level += 1;
    xpToNext = getXpForNextLevel(level);
    leveledUp = true;
  }
  return { level, xp, xpToNext, leveledUp };
}

export function rollCrateDrop(
  crateId: CrateId,
  units: UnitDefinition[],
  unlockedUnitIds: UnitTypeId[]
): CrateDropResult | null {
  const crate = UNIT_CRATES.find((c) => c.id === crateId);
  if (!crate) return null;
  const totalWeight = crate.pool.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = Math.random() * totalWeight;
  let pickedId: UnitTypeId = crate.pool[0].unitId;
  for (const entry of crate.pool) {
    roll -= entry.weight;
    if (roll <= 0) {
      pickedId = entry.unitId;
      break;
    }
  }
  const unit = units.find((u) => u.id === pickedId) ?? units[0];
  const isDuplicate = unlockedUnitIds.includes(unit.id);
  return {
    crateName: crate.nameRu,
    unit,
    isDuplicate,
    bonusCredits: isDuplicate ? Math.round(crate.costCredits * 0.45) : 0,
    bonusXp: isDuplicate ? Math.round(crate.costCredits * 0.35) : 40,
  };
}

export const TD_WAYPOINTS: { x: number; z: number }[] = [
  { x: -48, z: -22 },
  { x: -24, z: -22 },
  { x: -24, z: 18 },
  { x: -2, z: 18 },
  { x: -2, z: -20 },
  { x: 20, z: -20 },
  { x: 20, z: 20 },
  { x: 42, z: 20 },
  { x: 42, z: -4 },
];

export const CONTRACTS_DEFINITIONS: ContractDefinition[] = [
  {
    id: 'kill-30',
    titleRu: 'Охотник на нежить: уничтожить 30 зомби',
    target: 30,
    metric: 'kills',
    rewardCredits: 180,
    rewardXp: 95,
  },
  {
    id: 'place-6',
    titleRu: 'Командир гарнизона: выставить 6 бойцов на поле',
    target: 6,
    metric: 'towersPlaced',
    rewardCredits: 140,
    rewardXp: 80,
  },
  {
    id: 'upgrade-5',
    titleRu: 'Элитный отряд: прокачать любого бойца до 5 уровня',
    target: 5,
    metric: 'maxTowerLevel',
    rewardCredits: 240,
    rewardXp: 130,
  },
  {
    id: 'waves-5',
    titleRu: 'Несокрушимая оборона: отбить 5 волн',
    target: 5,
    metric: 'wavesCleared',
    rewardCredits: 300,
    rewardXp: 160,
  },
  {
    id: 'crates-2',
    titleRu: 'Счастливчик: открыть 2 кейса с юнитами',
    target: 2,
    metric: 'cratesOpened',
    rewardCredits: 220,
    rewardXp: 120,
  },
];

export const WAVE_MODIFIERS: WaveModifierDef[] = [
  {
    id: 'standard',
    nameRu: 'Обычный штурм',
    descRu: 'Стандартные параметры орды зомби',
    color: '#94a3b8',
    hpMult: 1,
    speedMult: 1,
    rewardMult: 1,
  },
  {
    id: 'sprint',
    nameRu: 'Спринтерская атака',
    descRu: 'Зомби бегут на 22% быстрее, но награда +20%',
    color: '#facc15',
    hpMult: 0.95,
    speedMult: 1.22,
    rewardMult: 1.2,
  },
  {
    id: 'armored',
    nameRu: 'Бронированный вал',
    descRu: 'Здоровье зомби +25%, награда +35%',
    color: '#38bdf8',
    hpMult: 1.25,
    speedMult: 0.94,
    rewardMult: 1.35,
  },
  {
    id: 'goldrush',
    nameRu: 'Золотая лихорадка',
    descRu: 'Двойные деньги и +50% кредитов за убийства!',
    color: '#f59e0b',
    hpMult: 1.05,
    speedMult: 1.05,
    rewardMult: 1.65,
  },
  {
    id: 'rage',
    nameRu: 'Кровавая ярость',
    descRu: 'Опасная волна: +15% HP и +15% скорость, награда +45%',
    color: '#f43f5e',
    hpMult: 1.15,
    speedMult: 1.15,
    rewardMult: 1.45,
  },
];

export interface LuauScriptFile {
  id: string;
  name: string;
  className: 'ModuleScript' | 'Script' | 'LocalScript';
  location: string;
  description: string;
  buildSource: (units: UnitDefinition[]) => string;
}

export const TD_LUAU_SCRIPTS: LuauScriptFile[] = [
  {
    id: 'unit-stats',
    name: 'UnitStats',
    className: 'ModuleScript',
    location: 'ReplicatedStorage -> UnitStats',
    description:
      'Все 18 военных юнитов (включая Боевого Робота), уровни игрока, 3 кейса, 7 видов зомби, 10 уровней прокачки и 100 бафов.',
    buildSource: (units) => `-- ReplicatedStorage -> UnitStats (ModuleScript)
local UnitStats = {}

UnitStats.MaxLevel = 10
UnitStats.Order = { ${units.map((u) => `"${u.robloxName}"`).join(', ')} }

function UnitStats.GetXpForNextLevel(level)
\treturn 100 + math.max(1, tonumber(level) or 1) * 60
end

UnitStats.Units = {
${units
  .map((u) => {
    const cooldown = (1 / Math.max(0.1, u.fireRate)).toFixed(2);
    const safeDesc = u.descriptionRu.replace(/"/g, '\\"');
    return `\t${u.robloxName} = {
\t\tDisplayName = "${u.nameRu}",
\t\tRole = "${u.roleRu}",
\t\tDescription = "${safeDesc}",
\t\tRequiredLevel = ${u.requiredLevel ?? 1},
\t\tUnlockCost = ${u.unlockCost},
\t\tCost = ${u.cost},
\t\tDamage = ${u.damage},
\t\tRange = ${u.range * 2},
\t\tCooldown = ${cooldown},
\t\tFireRate = ${u.fireRate},
\t\tAoeRadius = ${u.aoeRadius * 2},
\t\tAccentColor = Color3.fromHex("${u.accentColor}"),
\t},`;
  })
  .join('\n')}
}

UnitStats.CrateOrder = { ${UNIT_CRATES.map((c) => `"${c.id}"`).join(', ')} }
UnitStats.Crates = {
${UNIT_CRATES.map((c) => {
  const safeDesc = c.descriptionRu.replace(/"/g, '\\"');
  const poolRows = c.pool
    .map((entry) => {
      const targetUnit = units.find((u) => u.id === entry.unitId);
      const rName = targetUnit ? targetUnit.robloxName : entry.unitId;
      return `\t\t\t{ UnitName = "${rName}", Weight = ${entry.weight} },`;
    })
    .join('\n');
  return `\t${c.id} = {
\t\tId = "${c.id}",
\t\tDisplayName = "${c.nameRu}",
\t\tDescription = "${safeDesc}",
\t\tCostCredits = ${c.costCredits},
\t\tColor = Color3.fromHex("${c.accentColor}"),
\t\tPool = {
${poolRows}
\t\t},
\t},`;
}).join('\n')}
}

UnitStats.Buffs = {
${UNIT_BUFFS_100.map(
  (b) => `\t{ Id = ${b.id}, Name = "${b.nameRu}", Summary = "${b.summaryRu}", Rarity = "${b.rarity}", DmgPct = ${b.damagePct}, RatePct = ${b.fireRatePct}, RangePct = ${b.rangePct}, AoePct = ${b.aoePct}, CritPct = ${b.critChancePct} },`
).join('\n')}
}

UnitStats.Modes = {
${GAME_MODES.map(
  (m) => `\t${m.robloxName} = {
\t\tDisplayName = "${m.nameRu}",
\t\tSubtitle = "${m.subtitleRu}",
\t\tStartCash = ${m.startCash},
\t\tMaxWaves = ${m.maxWaves},
\t\tZombieHpMult = ${m.zombieHpMult},
\t\tZombieSpeedMult = ${m.zombieSpeedMult},
\t\tRewardMult = ${m.rewardMult},
\t\tColor = Color3.fromHex("${m.accentColor}"),
\t},`
).join('\n')}
}

UnitStats.Zombies = {
${Object.values(ZOMBIE_DEFINITIONS)
  .map(
    (z) => `\t${z.robloxName} = {
\t\tDisplayName = "${z.nameRu}",
\t\tHealth = ${z.hp},
\t\tSpeed = ${z.walkSpeedRoblox},
\t\tReward = ${z.reward},
\t\tBaseDamage = ${z.baseDamage},
\t\tScale = ${z.scale},
\t\tColor = Color3.fromHex("${z.accentColor}"),
\t},`
  )
  .join('\n')}
}

return UnitStats`,
  },
  {
    id: 'td-server',
    name: 'TowerDefenseServer',
    className: 'Script',
    location: 'ServerScriptService -> TowerDefenseServer',
    description:
      'Свободный 3D-спавн в Лобби, уровни/опыт игрока, кейсы, 18 юнитов (включая Боевого Робота с ракетами/пулемётом/ударом).',
    buildSource: () => `-- ServerScriptService -> TowerDefenseServer (Script)
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local Debris = game:GetService("Debris")

local UnitStats = require(ReplicatedStorage:WaitForChild("UnitStats"))
local UnitModels = ReplicatedStorage:WaitForChild("UnitModels")
local ZombieModels = ReplicatedStorage:WaitForChild("ZombieModels")
local Remotes = ReplicatedStorage:WaitForChild("Remotes")

local PlaceTowerEvent = Remotes:WaitForChild("PlaceTower")
local UpgradeTowerEvent = Remotes:WaitForChild("UpgradeTower")
local SellTowerEvent = Remotes:WaitForChild("SellTower")
local BuyUnitEvent = Remotes:WaitForChild("BuyUnit")
local OpenCrateEvent = Remotes:WaitForChild("OpenCrate")
local StartWaveEvent = Remotes:WaitForChild("StartWave")
local SelectModeEvent = Remotes:WaitForChild("SelectMode")
local ReturnToLobbyEvent = Remotes:WaitForChild("ReturnToLobby")
local RestartMatchEvent = Remotes:WaitForChild("RestartMatch")

local Map = workspace:WaitForChild("Map")
local WaypointsFolder = Map:WaitForChild("Waypoints")
local BaseHQ = Map:WaitForChild("BaseHQ")
local ArenaSpawn = Map:WaitForChild("ArenaSpawn")
local TowersFolder = workspace:WaitForChild("Towers")
local ZombiesFolder = workspace:WaitForChild("Zombies")

local Lobby = workspace:WaitForChild("Lobby")
local LobbySpawn = Lobby:WaitForChild("SpawnLocation")
local LobbyPads = Lobby:WaitForChild("Pads")
local LobbyShopPad = Lobby:WaitForChild("LobbyShopPad")

local BaseHP = Instance.new("IntValue")
BaseHP.Name = "BaseHP"
BaseHP.Value = 100
BaseHP.Parent = ReplicatedStorage

local MaxBaseHP = Instance.new("IntValue")
MaxBaseHP.Name = "MaxBaseHP"
MaxBaseHP.Value = 100
MaxBaseHP.Parent = ReplicatedStorage

local WaveNumber = Instance.new("IntValue")
WaveNumber.Name = "WaveNumber"
WaveNumber.Value = 0
WaveNumber.Parent = ReplicatedStorage

local MaxWaves = Instance.new("IntValue")
MaxWaves.Name = "MaxWaves"
MaxWaves.Value = 15
MaxWaves.Parent = ReplicatedStorage

local CurrentMode = Instance.new("StringValue")
CurrentMode.Name = "CurrentMode"
CurrentMode.Value = "Normal"
CurrentMode.Parent = ReplicatedStorage

local WaveActive = Instance.new("BoolValue")
WaveActive.Name = "WaveActive"
WaveActive.Value = false
WaveActive.Parent = ReplicatedStorage

local MatchResult = Instance.new("StringValue")
MatchResult.Name = "MatchResult"
MatchResult.Value = ""
MatchResult.Parent = ReplicatedStorage

local BossBanner = Instance.new("StringValue")
BossBanner.Name = "BossBanner"
BossBanner.Value = ""
BossBanner.Parent = ReplicatedStorage

local OpenLobbyShopEvent = Remotes:WaitForChild("OpenLobbyShop")

local waveRunning = false
local matchInitialized = false
local towerData = {}

-- 3D-полоска здоровья 100 HP прямо над Базой HQ
local baseGui = Instance.new("BillboardGui")
baseGui.Name = "BaseHpBillboard"
baseGui.Adornee = BaseHQ
baseGui.AlwaysOnTop = true
baseGui.Size = UDim2.new(10, 0, 2.2, 0)
baseGui.StudsOffset = Vector3.new(0, 8.5, 0)
baseGui.MaxDistance = 260
baseGui.Parent = BaseHQ

local baseFrame = Instance.new("Frame")
baseFrame.Size = UDim2.fromScale(1, 1)
baseFrame.BackgroundColor3 = Color3.fromRGB(17, 24, 39)
baseFrame.BackgroundTransparency = 0.15
baseFrame.Parent = baseGui
Instance.new("UICorner", baseFrame).CornerRadius = UDim.new(0, 8)

local baseTitle = Instance.new("TextLabel")
baseTitle.Size = UDim2.new(1, -12, 0.48, 0)
baseTitle.Position = UDim2.fromOffset(6, 2)
baseTitle.BackgroundTransparency = 1
baseTitle.TextColor3 = Color3.new(1, 1, 1)
baseTitle.Font = Enum.Font.GothamBold
baseTitle.TextScaled = true
baseTitle.Parent = baseFrame

local baseBarBg = Instance.new("Frame")
baseBarBg.Size = UDim2.new(0.92, 0, 0.34, 0)
baseBarBg.Position = UDim2.new(0.04, 0, 0.56, 0)
baseBarBg.BackgroundColor3 = Color3.fromRGB(31, 41, 55)
baseBarBg.BorderSizePixel = 0
baseBarBg.Parent = baseFrame
Instance.new("UICorner", baseBarBg).CornerRadius = UDim.new(0, 5)

local baseBarFill = Instance.new("Frame")
baseBarFill.Size = UDim2.fromScale(1, 1)
baseBarFill.BackgroundColor3 = Color3.fromRGB(34, 197, 94)
baseBarFill.BorderSizePixel = 0
baseBarFill.Parent = baseBarBg
Instance.new("UICorner", baseBarFill).CornerRadius = UDim.new(0, 5)

local function updateBaseBillboard()
\tlocal hp = BaseHP.Value
\tlocal maxHp = math.max(1, MaxBaseHP.Value)
\tlocal ratio = math.clamp(hp / maxHp, 0, 1)
\tbaseTitle.Text = string.format("ВОЕННАЯ БАЗА HQ: %d / %d HP", hp, maxHp)
\tbaseBarFill.Size = UDim2.fromScale(ratio, 1)
\tif ratio > 0.5 then
\t\tbaseBarFill.BackgroundColor3 = Color3.fromRGB(34, 197, 94)
\telseif ratio > 0.25 then
\t\tbaseBarFill.BackgroundColor3 = Color3.fromRGB(250, 204, 21)
\telse
\t\tbaseBarFill.BackgroundColor3 = Color3.fromRGB(239, 68, 68)
\tend
end
BaseHP.Changed:Connect(updateBaseBillboard)
MaxBaseHP.Changed:Connect(updateBaseBillboard)
updateBaseBillboard()

local function resetMatchState(modeKey)
\tlocal mode = UnitStats.Modes[modeKey] or UnitStats.Modes.Normal
\tCurrentMode.Value = modeKey
\tMaxWaves.Value = mode.MaxWaves
\tWaveNumber.Value = 0
\tBaseHP.Value = 100
\tMaxBaseHP.Value = 100
\twaveRunning = false
\tWaveActive.Value = false
\tMatchResult.Value = ""
\tBossBanner.Value = ""

\tfor _, z in ipairs(ZombiesFolder:GetChildren()) do
\t\tz:Destroy()
\tend
\tfor _, t in ipairs(TowersFolder:GetChildren()) do
\t\ttowerData[t] = nil
\t\tt:Destroy()
\tend
\tfor _, plr in ipairs(Players:GetPlayers()) do
\t\tlocal ls = plr:FindFirstChild("leaderstats")
\t\tif ls and ls:FindFirstChild("Cash") then
\t\t\tls.Cash.Value = mode.StartCash
\t\tend
\tend
\tmatchInitialized = true
end

local function teleportPlayerTo(player, targetPart)
\tlocal char = player.Character
\tif char then
\t\tchar:PivotTo(targetPart.CFrame + Vector3.new(0, 4, 0))
\tend
end

local function enterArena(player, modeKey)
\tlocal mode = UnitStats.Modes[modeKey] or UnitStats.Modes.Normal
\tif not matchInitialized or MatchResult.Value ~= "" or (not waveRunning and WaveNumber.Value == 0 and CurrentMode.Value ~= modeKey) then
\t\tresetMatchState(modeKey)
\tend
\tlocal inArena = player:FindFirstChild("InArena")
\tif inArena then inArena.Value = true end
\tlocal ls = player:FindFirstChild("leaderstats")
\tif ls and ls:FindFirstChild("Cash") and WaveNumber.Value == 0 then
\t\tls.Cash.Value = mode.StartCash
\tend
\tteleportPlayerTo(player, ArenaSpawn)
end

Players.PlayerAdded:Connect(function(player)
\tlocal ls = Instance.new("Folder")
\tls.Name = "leaderstats"
\tls.Parent = player

\t-- Деньги для установки юнитов в бою
\tlocal cash = Instance.new("IntValue")
\tcash.Name = "Cash"
\tcash.Value = 300
\tcash.Parent = ls

\t-- Постоянные кредиты для покупки новых юнитов в Магазине Лобби
\tlocal credits = Instance.new("IntValue")
\tcredits.Name = "Credits"
\tcredits.Value = 0
\tcredits.Parent = ls

\t-- Счётчик убитых зомби (каждые 100 убийств дают +50 кредитов)
\tlocal kills = Instance.new("IntValue")
\tkills.Name = "Kills"
\tkills.Value = 0
\tkills.Parent = ls

\tlocal inArena = Instance.new("BoolValue")
\tinArena.Name = "InArena"
\tinArena.Value = false
\tinArena.Parent = player

\tlocal pLevel = Instance.new("IntValue")
\tpLevel.Name = "PlayerLevel"
\tpLevel.Value = 1
\tpLevel.Parent = player

\tlocal pXp = Instance.new("IntValue")
\tpXp.Name = "PlayerXP"
\tpXp.Value = 0
\tpXp.Parent = player

\tlocal pXpNext = Instance.new("IntValue")
\tpXpNext.Name = "PlayerXPToNext"
\tpXpNext.Value = UnitStats.GetXpForNextLevel(1)
\tpXpNext.Parent = player

\t-- Сначала открыт ТОЛЬКО Пистолетчик
\tlocal unlocked = Instance.new("Folder")
\tunlocked.Name = "UnlockedUnits"
\tunlocked.Parent = player

\tfor _, unitKey in ipairs(UnitStats.Order) do
\t\tlocal info = UnitStats.Units[unitKey]
\t\tlocal flag = Instance.new("BoolValue")
\t\tflag.Name = unitKey
\t\tflag.Value = (info.UnlockCost == 0)
\t\tflag.Parent = unlocked
\tend

\tplayer.CharacterAdded:Connect(function(char)
\t\ttask.wait(0.1)
\t\tif inArena.Value then
\t\t\tchar:PivotTo(ArenaSpawn.CFrame + Vector3.new(0, 4, 0))
\t\telse
\t\t\tchar:PivotTo(LobbySpawn.CFrame + Vector3.new(0, 4, 0))
\t\tend
\tend)
end)

local function addPlayerXp(plr, amount)
\tlocal pLevel = plr:FindFirstChild("PlayerLevel")
\tlocal pXp = plr:FindFirstChild("PlayerXP")
\tlocal pXpNext = plr:FindFirstChild("PlayerXPToNext")
\tif not pLevel or not pXp or not pXpNext then return end
\tpXp.Value += math.max(0, math.round(amount or 0))
\twhile pXp.Value >= pXpNext.Value do
\t\tpXp.Value -= pXpNext.Value
\t\tpLevel.Value += 1
\t\tpXpNext.Value = UnitStats.GetXpForNextLevel(pLevel.Value)
\tend
end

-- 3D пады выбора режима в Лобби (наступил и поехал в бой!)
for _, pad in ipairs(LobbyPads:GetChildren()) do
\tif pad:IsA("BasePart") then
\t\tlocal debounce = {}
\t\tpad.Touched:Connect(function(hit)
\t\t\tlocal plr = Players:GetPlayerFromCharacter(hit.Parent)
\t\t\tif not plr or debounce[plr] then return end
\t\t\tlocal inArena = plr:FindFirstChild("InArena")
\t\t\tif inArena and inArena.Value then return end
\t\t\tdebounce[plr] = true
\t\t\tlocal modeKey = string.gsub(pad.Name, "Pad_", "")
\t\t\tenterArena(plr, modeKey)
\t\t\ttask.delay(1.5, function() debounce[plr] = nil end)
\t\tend)
\tend
end

-- 3D пад Магазина в Лобби (наступил -> открылся Магазин юнитов)
local shopDebounce = {}
LobbyShopPad.Touched:Connect(function(hit)
\tlocal plr = Players:GetPlayerFromCharacter(hit.Parent)
\tif not plr or shopDebounce[plr] then return end
\tlocal inArena = plr:FindFirstChild("InArena")
\tif inArena and inArena.Value then return end
\tshopDebounce[plr] = true
\tOpenLobbyShopEvent:FireClient(plr)
\ttask.delay(2.0, function() shopDebounce[plr] = nil end)
end)

SelectModeEvent.OnServerEvent:Connect(function(player, modeKey)
\tenterArena(player, tostring(modeKey))
end)

ReturnToLobbyEvent.OnServerEvent:Connect(function(player)
\tlocal inArena = player:FindFirstChild("InArena")
\tif inArena then inArena.Value = false end
\tteleportPlayerTo(player, LobbySpawn)
end)

RestartMatchEvent.OnServerEvent:Connect(function(player)
\tresetMatchState(CurrentMode.Value)
\tlocal inArena = player:FindFirstChild("InArena")
\tif inArena then inArena.Value = true end
\tteleportPlayerTo(player, ArenaSpawn)
end)

local function getWaypoints()
\tlocal list = WaypointsFolder:GetChildren()
\ttable.sort(list, function(a, b)
\t\treturn (tonumber(a.Name) or 0) < (tonumber(b.Name) or 0)
\tend)
\treturn list
end

local function spawnAttackFx(unitName, muzzlePos, toPos, color)
\tlocal dist = (toPos - muzzlePos).Magnitude
\tif unitName == "Flamethrower" or unitName == "CryoTrooper" then
\t\tlocal flame = Instance.new("Part")
\t\tflame.Anchored = true
\t\tflame.CanCollide = false
\t\tflame.CanQuery = false
\t\tflame.Material = Enum.Material.Neon
\t\tflame.Color = unitName == "CryoTrooper" and Color3.fromRGB(56, 189, 248) or Color3.fromRGB(249, 115, 22)
\t\tflame.Transparency = 0.25
\t\tflame.Size = Vector3.new(1.4, 1.4, math.min(dist, 18))
\t\tflame.CFrame = CFrame.lookAt(muzzlePos, toPos) * CFrame.new(0, 0, -math.min(dist, 18) / 2)
\t\tflame.Parent = workspace
\t\tDebris:AddItem(flame, 0.14)
\t\treturn
\tend

\tlocal beamWidth = (unitName == "Railgunner" or unitName == "TeslaTrooper") and 0.34 or 0.16
\tlocal beam = Instance.new("Part")
\tbeam.Anchored = true
\tbeam.CanCollide = false
\tbeam.CanQuery = false
\tbeam.Material = Enum.Material.Neon
\tbeam.Color = color
\tbeam.Size = Vector3.new(beamWidth, beamWidth, dist)
\tbeam.CFrame = CFrame.lookAt(muzzlePos, toPos) * CFrame.new(0, 0, -dist / 2)
\tbeam.Parent = workspace
\tDebris:AddItem(beam, unitName == "Railgunner" and 0.18 or 0.08)

\tlocal flash = Instance.new("Part")
\tflash.Anchored = true
\tflash.CanCollide = false
\tflash.CanQuery = false
\tflash.Shape = Enum.PartType.Ball
\tflash.Material = Enum.Material.Neon
\tflash.Color = (unitName == "TeslaTrooper" or unitName == "Railgunner") and color or Color3.fromRGB(255, 220, 110)
\tflash.Size = Vector3.new(0.85, 0.85, 0.85)
\tflash.Position = muzzlePos
\tflash.Parent = workspace
\tDebris:AddItem(flash, 0.05)
end

local function attachZombieHealthBar(zombie, zStats)
\tlocal head = zombie:FindFirstChild("Head") or zombie.PrimaryPart
\tlocal hum = zombie:FindFirstChildOfClass("Humanoid")
\tif not head or not hum then return end

\tlocal bb = Instance.new("BillboardGui")
\tbb.Name = "ZombieHpBillboard"
\tbb.AlwaysOnTop = true
\tbb.Size = UDim2.new(3.8, 0, 0.9, 0)
\tbb.StudsOffset = Vector3.new(0, 2.3 * (zStats.Scale or 1), 0)
\tbb.MaxDistance = 180
\tbb.Parent = head

\tlocal bg = Instance.new("Frame")
\tbg.Size = UDim2.fromScale(1, 1)
\tbg.BackgroundColor3 = Color3.fromRGB(15, 23, 42)
\tbg.BackgroundTransparency = 0.2
\tbg.Parent = bb
\tInstance.new("UICorner", bg).CornerRadius = UDim.new(0, 5)

\tlocal nameLbl = Instance.new("TextLabel")
\tnameLbl.Size = UDim2.new(1, -6, 0.5, 0)
\tnameLbl.Position = UDim2.fromOffset(3, 1)
\tnameLbl.BackgroundTransparency = 1
\tnameLbl.TextColor3 = Color3.new(1, 1, 1)
\tnameLbl.Font = Enum.Font.GothamBold
\tnameLbl.TextScaled = true
\tnameLbl.Parent = bg

\tlocal barBg = Instance.new("Frame")
\tbarBg.Size = UDim2.new(0.9, 0, 0.32, 0)
\tbarBg.Position = UDim2.new(0.05, 0, 0.58, 0)
\tbarBg.BackgroundColor3 = Color3.fromRGB(30, 41, 59)
\tbarBg.BorderSizePixel = 0
\tbarBg.Parent = bg
\tInstance.new("UICorner", barBg).CornerRadius = UDim.new(0, 4)

\tlocal barFill = Instance.new("Frame")
\tbarFill.Size = UDim2.fromScale(1, 1)
\tbarFill.BackgroundColor3 = Color3.fromRGB(34, 197, 94)
\tbarFill.BorderSizePixel = 0
\tbarFill.Parent = barBg
\tInstance.new("UICorner", barFill).CornerRadius = UDim.new(0, 4)

\tlocal function refresh()
\t\tlocal cur = math.max(0, math.ceil(hum.Health))
\t\tlocal mx = math.max(1, math.ceil(hum.MaxHealth))
\t\tlocal r = math.clamp(hum.Health / hum.MaxHealth, 0, 1)
\t\tnameLbl.Text = string.format("%s · %d/%d", zStats.DisplayName, cur, mx)
\t\tbarFill.Size = UDim2.fromScale(r, 1)
\t\tif r > 0.5 then
\t\t\tbarFill.BackgroundColor3 = Color3.fromRGB(34, 197, 94)
\t\telseif r > 0.25 then
\t\t\tbarFill.BackgroundColor3 = Color3.fromRGB(250, 204, 21)
\t\telse
\t\t\tbarFill.BackgroundColor3 = Color3.fromRGB(239, 68, 68)
\t\tend
\tend
\thum.HealthChanged:Connect(refresh)
\trefresh()
end

local function updateTowerRankVisual(tower, level)
\tlocal head = tower:FindFirstChild("Head") or tower.PrimaryPart
\tif not head then return end
\tlocal bb = head:FindFirstChild("RankBillboard")
\tif not bb then
\t\tbb = Instance.new("BillboardGui")
\t\tbb.Name = "RankBillboard"
\t\tbb.AlwaysOnTop = true
\t\tbb.Size = UDim2.new(4.8, 0, 1.05, 0)
\t\tbb.StudsOffset = Vector3.new(0, 2.7, 0)
\t\tbb.MaxDistance = 140
\t\tbb.Parent = head

\t\tlocal lbl = Instance.new("TextLabel")
\t\tlbl.Name = "RankLabel"
\t\tlbl.Size = UDim2.fromScale(1, 1)
\t\tlbl.BackgroundColor3 = Color3.fromRGB(15, 23, 42)
\t\tlbl.BackgroundTransparency = 0.2
\t\tlbl.Font = Enum.Font.GothamBold
\t\tlbl.TextScaled = true
\t\tlbl.Parent = bb
\t\tInstance.new("UICorner", lbl).CornerRadius = UDim.new(0, 5)
\tend
\tlocal lbl = bb:FindFirstChild("RankLabel")
\tlocal rankColors = {
\t\tColor3.fromRGB(148, 163, 184),
\t\tColor3.fromRGB(56, 189, 248),
\t\tColor3.fromRGB(168, 85, 247),
\t\tColor3.fromRGB(250, 204, 21),
\t\tColor3.fromRGB(239, 68, 68),
\t\tColor3.fromRGB(34, 197, 94),
\t\tColor3.fromRGB(6, 182, 212),
\t\tColor3.fromRGB(236, 72, 153),
\t\tColor3.fromRGB(249, 115, 22),
\t\tColor3.fromRGB(253, 224, 71),
\t}
\tlocal col = rankColors[level] or rankColors[1]
\tlocal buffName = tower:GetAttribute("BuffName")
\tlocal buffSum = tower:GetAttribute("BuffSummary")
\tif lbl then
\t\tlbl.TextColor3 = col
\t\tif level >= 10 and buffName then
\t\t\tlbl.Text = string.format("★ Ур.10 MAX | ⚡ %s\\n(%s)", tostring(buffName), tostring(buffSum or ""))
\t\telse
\t\t\tlbl.Text = string.rep("★", math.min(level, 5)) .. " Ур." .. tostring(level) .. "/10"
\t\tend
\tend
\tlocal ring = tower:FindFirstChild("RankRing")
\tif ring and ring:IsA("BasePart") then
\t\tring.Color = col
\tend
end

local function damageZombie(zombie, amount, rewardMult)
\tlocal hum = zombie:FindFirstChildOfClass("Humanoid")
\tif not hum or hum.Health <= 0 then return end
\thum:TakeDamage(amount)
\tif hum.Health <= 0 then
\t\tlocal rewardVal = zombie:FindFirstChild("Reward")
\t\tlocal reward = math.round((rewardVal and rewardVal.Value or 20) * (rewardMult or 1))
\t\tlocal xpGain = math.max(8, math.round(reward * 0.45))
\t\tfor _, plr in ipairs(Players:GetPlayers()) do
\t\t\tlocal ls = plr:FindFirstChild("leaderstats")
\t\t\tif ls then
\t\t\t\tif ls:FindFirstChild("Cash") then ls.Cash.Value += reward end
\t\t\t\tlocal killsVal = ls:FindFirstChild("Kills")
\t\t\t\tlocal creditGain = 0
\t\t\t\tif killsVal then
\t\t\t\t\tkillsVal.Value += 1
\t\t\t\t\tif killsVal.Value % 10 == 0 then
\t\t\t\t\t\tcreditGain += 1
\t\t\t\t\tend
\t\t\t\t\tif killsVal.Value % 100 == 0 then
\t\t\t\t\t\tcreditGain += 50
\t\t\t\t\tend
\t\t\t\tend
\t\t\t\tif creditGain > 0 and ls:FindFirstChild("Credits") then
\t\t\t\t\tls.Credits.Value += creditGain
\t\t\t\tend
\t\t\tend
\t\t\taddPlayerXp(plr, xpGain)
\t\tend
\t\tDebris:AddItem(zombie, 0.35)
\tend
end

local function spawnZombie(zombieType, hpMult)
\tlocal mode = UnitStats.Modes[CurrentMode.Value] or UnitStats.Modes.Normal
\tlocal zStats = UnitStats.Zombies[zombieType] or UnitStats.Zombies.Walker
\tlocal template = ZombieModels:FindFirstChild(zombieType) or ZombieModels:FindFirstChild("Walker")
\tif not template then return end
\tlocal waypoints = getWaypoints()
\tif #waypoints < 2 then return end

\tlocal zombie = template:Clone()
\tlocal hum = zombie:FindFirstChildOfClass("Humanoid")
\tif hum then
\t\thum.MaxHealth = math.round(zStats.Health * hpMult * mode.ZombieHpMult)
\t\thum.Health = hum.MaxHealth
\t\tlocal baseSpeed = zStats.Speed * mode.ZombieSpeedMult
\t\thum.WalkSpeed = baseSpeed
\t\tzombie:SetAttribute("BaseWalkSpeed", baseSpeed)
\tend
\tzombie:PivotTo(waypoints[1].CFrame + Vector3.new(0, 3, 0))
\tzombie.Parent = ZombiesFolder
\tattachZombieHealthBar(zombie, zStats)

\ttask.spawn(function()
\t\tfor i = 2, #waypoints do
\t\t\tif not zombie.Parent or not hum or hum.Health <= 0 or BaseHP.Value <= 0 then return end
\t\t\thum:MoveTo(waypoints[i].Position)
\t\t\thum.MoveToFinished:Wait()
\t\tend
\t\tif hum and hum.Health > 0 and BaseHP.Value > 0 then
\t\t\tlocal dmgVal = zombie:FindFirstChild("BaseDamage")
\t\t\tlocal dmg = dmgVal and dmgVal.Value or 10
\t\t\tBaseHP.Value = math.max(0, BaseHP.Value - dmg)
\t\t\tif BaseHP.Value <= 0 then
\t\t\t\tMatchResult.Value = "Defeat"
\t\t\t\twaveRunning = false
\t\t\t\tWaveActive.Value = false
\t\t\tend
\t\t\tzombie:Destroy()
\t\tend
\tend)
end

local giantBaseC0 = setmetatable({}, { __mode = "k" })

local function animateGiantJoint(joint, offsetCf)
	if joint and joint:IsA("Motor6D") then
		if not giantBaseC0[joint] then
			giantBaseC0[joint] = joint.C0
		end
		joint.C0 = giantBaseC0[joint] * offsetCf
	end
end

-- Анимация Гигантского Босса, замедление и стрельба всех 18 военных юнитов
RunService.Heartbeat:Connect(function(dt)
\tlocal now = os.clock()
\tlocal mode = UnitStats.Modes[CurrentMode.Value] or UnitStats.Modes.Normal

\tfor _, z in ipairs(ZombiesFolder:GetChildren()) do
\t\tlocal zHum = z:FindFirstChildOfClass("Humanoid")
\t\tif zHum and zHum.Health > 0 then
\t\t\tlocal baseSpd = z:GetAttribute("BaseWalkSpeed")
\t\t\tif baseSpd then
\t\t\t\tlocal slowUntil = z:GetAttribute("SlowUntil") or 0
\t\t\t\tzHum.WalkSpeed = (now < slowUntil) and (baseSpd * 0.55) or baseSpd
\t\t\tend
\t\tend
\t\tif z.Name == "GiantBoss" then
\t\t\tif zHum and zHum.Health > 0 then
\t\t\t\tlocal phase = now * 3.8
\t\t\t\tlocal heave = math.abs(math.sin(phase)) * 0.9
\t\t\t\tanimateGiantJoint(z:FindFirstChild("JointTorso"), CFrame.new(0, heave, 0) * CFrame.Angles(-0.12 - heave * 0.14, 0, math.sin(phase) * 0.16))
\t\t\t\tanimateGiantJoint(z:FindFirstChild("JointLArm"), CFrame.Angles(0.95 + math.sin(phase * 2) * 1.15, 0, 0))
\t\t\t\tanimateGiantJoint(z:FindFirstChild("JointRArm"), CFrame.Angles(0.95 + math.cos(phase * 2) * 1.15, 0, 0))
\t\t\t\tanimateGiantJoint(z:FindFirstChild("JointLLeg"), CFrame.Angles(math.sin(phase) * 0.65, 0, 0))
\t\t\t\tanimateGiantJoint(z:FindFirstChild("JointRLeg"), CFrame.Angles(-math.sin(phase) * 0.65, 0, 0))
\t\t\t\tanimateGiantJoint(z:FindFirstChild("JointCore"), CFrame.Angles(0, now * 3.5, 0))
\t\t\t\tlocal ring = z:FindFirstChild("GiantShockwave")
\t\t\t\tif ring and ring:IsA("BasePart") then
\t\t\t\t\tring.Massless = true
\t\t\t\t\tlocal p = (now * 1.35) % 1
\t\t\t\t\tlocal rSize = 11 + p * 12
\t\t\t\t\tring.Size = Vector3.new(0.35, rSize, rSize)
\t\t\t\t\tring.Transparency = 0.25 + p * 0.65
\t\t\t\tend
\t\t\tend
\t\tend
\tend

\tfor _, tower in ipairs(TowersFolder:GetChildren()) do
\t\tlocal state = towerData[tower]
\t\tif not state then
\t\t\tlocal pivotPos = tower:GetPivot().Position
\t\t\tlocal offsets = {}
\t\t\tfor _, part in ipairs(tower:GetDescendants()) do
\t\t\t\tif part:IsA("BasePart") then
\t\t\t\t\toffsets[part] = tower:GetPivot():ToObjectSpace(part.CFrame)
\t\t\t\tend
\t\t\tend
\t\t\tstate = {
\t\t\t\torigin = pivotPos,
\t\t\t\tyaw = 0,
\t\t\t\trecoil = 0,
\t\t\t\tspin = 0,
\t\t\t\tdroneStrikeT = 0,
\t\t\t\tdroneTargetPos = pivotPos,
\t\t\t\tsmashT = 0,
\t\t\t\tlastSmash = 0,
\t\t\t\tshotCount = 0,
\t\t\t\tlastShot = 0,
\t\t\t\toffsets = offsets,
\t\t\t}
\t\t\ttowerData[tower] = state
\t\tend

\t\tlocal unitName = tower:GetAttribute("UnitType")
\t\tlocal level = tower:GetAttribute("Level") or 1
\t\tlocal buffId = tower:GetAttribute("BuffId")
\t\tlocal buff = buffId and UnitStats.Buffs[buffId] or nil
\t\tlocal stats = unitName and UnitStats.Units[unitName]
\t\tif not stats then continue end

\t\tlocal buffRangeMult = buff and (1 + buff.RangePct / 100) or 1
\t\tlocal buffRateMult = buff and (1 + buff.RatePct / 100) or 1
\t\tlocal buffDmgMult = buff and (1 + buff.DmgPct / 100) or 1
\t\tlocal buffAoeMult = buff and (1 + buff.AoePct / 100) or 1

\t\tlocal range = stats.Range * (1 + (level - 1) * 0.06) * buffRangeMult
\t\tlocal target, bestDist = nil, range
\t\tfor _, z in ipairs(ZombiesFolder:GetChildren()) do
\t\t\tlocal zHum = z:FindFirstChildOfClass("Humanoid")
\t\t\tlocal zRoot = z.PrimaryPart
\t\t\tif zHum and zHum.Health > 0 and zRoot then
\t\t\t\tlocal d = (zRoot.Position - state.origin).Magnitude
\t\t\t\tif d <= bestDist then
\t\t\t\t\tbestDist = d
\t\t\t\t\ttarget = z
\t\t\t\tend
\t\t\tend
\t\tend

\t\tif unitName == "FpvDroneOperator" then
\t\t\tstate.spin += dt * 32
\t\tend

\t\tif target and target.PrimaryPart and BaseHP.Value > 0 then
\t\t\tlocal dx = target.PrimaryPart.Position.X - state.origin.X
\t\t\tlocal dz = target.PrimaryPart.Position.Z - state.origin.Z
\t\t\tlocal desiredYaw = math.atan2(-dx, -dz)
\t\t\tlocal diff = (desiredYaw - state.yaw + math.pi) % (2 * math.pi) - math.pi
\t\t\tstate.yaw += diff * math.min(1, dt * 14)

\t\t\tif unitName == "Minigunner" or unitName == "CombatRobot" then
\t\t\t\tstate.spin += dt * 24
\t\t\tend

\t\t\tlocal cooldown = stats.Cooldown / ((1 + (level - 1) * 0.11) * buffRateMult)
\t\t\tif now - state.lastShot >= cooldown then
\t\t\t\tstate.lastShot = now
\t\t\t\tstate.shotCount += 1
\t\t\t\tstate.recoil = (unitName == "Sniper" or unitName == "Grenadier" or unitName == "Railgunner" or unitName == "Mortar") and 0.48 or 0.22

\t\t\t\tlocal dmg = math.round(stats.Damage * (1 + (level - 1) * 0.25) * buffDmgMult)
\t\t\t\tif buff and buff.CritPct > 0 and math.random(1, 100) <= buff.CritPct then
\t\t\t\t\tdmg *= 2
\t\t\t\tend
\t\t\t\tlocal baseCF = CFrame.new(state.origin) * CFrame.Angles(0, state.yaw, 0)
\t\t\t\tlocal muzzlePos = (baseCF * CFrame.new(1.3, 0.4, -3.2)).Position
\t\t\t\tlocal targetPos = target.PrimaryPart.Position

\t\t\t\tif unitName == "CombatRobot" then
\t\t\t\t\tlocal minigunMuzzle = (baseCF * CFrame.new(2.85, 6.9, -4.8)).Position
\t\t\t\t\tlocal rocketMuzzle = (baseCF * CFrame.new(-2.1, 8.95, -1.6)).Position
\t\t\t\t\tlocal aoe = stats.AoeRadius * (1 + (level - 1) * 0.05) * buffAoeMult
\t\t\t\t\tif bestDist <= 17.5 and now - state.lastSmash >= 2.2 then
\t\t\t\t\t\tstate.lastSmash = now
\t\t\t\t\t\tstate.smashT = 1.0
\t\t\t\t\t\tlocal exp = Instance.new("Explosion")
\t\t\t\t\t\texp.BlastPressure = 0
\t\t\t\t\t\texp.BlastRadius = aoe
\t\t\t\t\t\texp.DestroyJointRadiusPercent = 0
\t\t\t\t\t\texp.Position = targetPos
\t\t\t\t\t\texp.Parent = workspace

\t\t\t\t\t\tlocal ring = Instance.new("Part")
\t\t\t\t\t\tring.Anchored = true
\t\t\t\t\t\tring.CanCollide = false
\t\t\t\t\t\tring.CanQuery = false
\t\t\t\t\t\tring.Shape = Enum.PartType.Cylinder
\t\t\t\t\t\tring.Material = Enum.Material.Neon
\t\t\t\t\t\tring.Color = Color3.fromRGB(245, 158, 11)
\t\t\t\t\t\tring.Transparency = 0.25
\t\t\t\t\t\tring.Size = Vector3.new(0.4, aoe * 2, aoe * 2)
\t\t\t\t\t\tring.CFrame = CFrame.new(targetPos.X, 1.2, targetPos.Z) * CFrame.Angles(0, 0, math.rad(90))
\t\t\t\t\t\tring.Parent = workspace
\t\t\t\t\t\tDebris:AddItem(ring, 0.28)

\t\t\t\t\t\tlocal smashDmg = math.round(dmg * 3.1)
\t\t\t\t\t\tfor _, z in ipairs(ZombiesFolder:GetChildren()) do
\t\t\t\t\t\t\tif z.PrimaryPart and (z.PrimaryPart.Position - targetPos).Magnitude <= aoe then
\t\t\t\t\t\t\t\tdamageZombie(z, smashDmg, mode.RewardMult)
\t\t\t\t\t\t\tend
\t\t\t\t\t\tend
\t\t\t\t\telse
\t\t\t\t\t\tspawnAttackFx("Minigunner", minigunMuzzle, targetPos, Color3.fromRGB(250, 204, 21))
\t\t\t\t\t\tdamageZombie(target, dmg, mode.RewardMult)
\t\t\t\t\t\tif state.shotCount % 3 == 0 then
\t\t\t\t\t\t\tspawnAttackFx("Grenadier", rocketMuzzle, targetPos, Color3.fromRGB(244, 63, 94))
\t\t\t\t\t\t\tlocal exp = Instance.new("Explosion")
\t\t\t\t\t\t\texp.BlastPressure = 0
\t\t\t\t\t\t\texp.BlastRadius = aoe
\t\t\t\t\t\t\texp.DestroyJointRadiusPercent = 0
\t\t\t\t\t\t\texp.Position = targetPos
\t\t\t\t\t\t\texp.Parent = workspace
\t\t\t\t\t\t\tlocal rocketDmg = math.round(dmg * 2.2)
\t\t\t\t\t\t\tfor _, z in ipairs(ZombiesFolder:GetChildren()) do
\t\t\t\t\t\t\t\tif z.PrimaryPart and (z.PrimaryPart.Position - targetPos).Magnitude <= aoe then
\t\t\t\t\t\t\t\t\tdamageZombie(z, rocketDmg, mode.RewardMult)
\t\t\t\t\t\t\t\tend
\t\t\t\t\t\t\tend
\t\t\t\t\t\tend
\t\t\t\t\tend
\t\t\t\telse
\t\t\t\t\tif unitName == "FpvDroneOperator" then
\t\t\t\t\t\tstate.droneStrikeT = 1.0
\t\t\t\t\t\tstate.droneTargetPos = targetPos
\t\t\t\t\telse
\t\t\t\t\t\tspawnAttackFx(unitName, muzzlePos, targetPos, stats.AccentColor)
\t\t\t\t\tend

\t\t\t\t\tif stats.AoeRadius > 0 then
\t\t\t\t\t\tlocal aoe = stats.AoeRadius * (1 + (level - 1) * 0.05) * buffAoeMult
\t\t\t\t\t\tif unitName ~= "Flamethrower" and unitName ~= "CryoTrooper" and unitName ~= "Shotgunner" then
\t\t\t\t\t\t\tlocal exp = Instance.new("Explosion")
\t\t\t\t\t\t\texp.BlastPressure = 0
\t\t\t\t\t\t\texp.BlastRadius = aoe
\t\t\t\t\t\t\texp.DestroyJointRadiusPercent = 0
\t\t\t\t\t\t\texp.Position = targetPos
\t\t\t\t\t\t\texp.Parent = workspace
\t\t\t\t\t\tend
\t\t\t\t\t\tfor _, z in ipairs(ZombiesFolder:GetChildren()) do
\t\t\t\t\t\t\tif z.PrimaryPart and (z.PrimaryPart.Position - targetPos).Magnitude <= aoe then
\t\t\t\t\t\t\t\tif unitName == "CryoTrooper" then
\t\t\t\t\t\t\t\t\tz:SetAttribute("SlowUntil", now + 2.4)
\t\t\t\t\t\t\t\tend
\t\t\t\t\t\t\t\tdamageZombie(z, dmg, mode.RewardMult)
\t\t\t\t\t\t\tend
\t\t\t\t\t\tend
\t\t\t\t\telse
\t\t\t\t\t\tdamageZombie(target, dmg, mode.RewardMult)
\t\t\t\t\tend
\t\t\t\tend
\t\t\tend
\t\tend

\t\tstate.recoil = math.max(0, state.recoil - dt * 2.4)
\t\tstate.droneStrikeT = math.max(0, state.droneStrikeT - dt * 2.1)
\t\tstate.smashT = math.max(0, state.smashT - dt * 2.4)
\t\tlocal breath = math.sin(now * 2.4 + state.origin.X) * 0.05
\t\tlocal droneHover = math.sin(now * 4.5 + state.origin.Z) * 0.35
\t\tlocal smashAngle = state.smashT > 0 and math.sin(state.smashT * math.pi) * 1.15 or 0
\t\tlocal rootCF = CFrame.new(state.origin) * CFrame.Angles(0, state.yaw, 0)
\t\tlocal fixedCF = CFrame.new(state.origin)

\t\tfor part, relCF in pairs(state.offsets) do
\t\t\tif part and part.Parent then
\t\t\t\tlocal isChassis = string.find(part.Name, "Pickup") or string.find(part.Name, "APCHull") or string.find(part.Name, "Wheel") or part.Name == "RankRing"
\t\t\t\tlocal isLeg = part.Name == "LeftLeg" or part.Name == "RightLeg" or part.Name == "LeftBoot" or part.Name == "RightBoot" or string.find(part.Name, "RobotFoot") or string.find(part.Name, "RobotShin") or string.find(part.Name, "RobotKnee") or string.find(part.Name, "RobotThigh") or part.Name == "RobotPelvis"
\t\t\t\tlocal isDrone = string.find(part.Name, "Drone")
\t\t\t\tlocal isSmashArm = string.find(part.Name, "Smash")
\t\t\t\tlocal isWeapon = string.find(part.Name, "Gun") or string.find(part.Name, "Rifle") or string.find(part.Name, "Pistol") or string.find(part.Name, "RPG") or string.find(part.Name, "Scope") or string.find(part.Name, "Barrel") or string.find(part.Name, "Minigun") or string.find(part.Name, "Warhead") or string.find(part.Name, "Sniper") or string.find(part.Name, "Flamer") or string.find(part.Name, "MG") or string.find(part.Name, "APC") or string.find(part.Name, "RocketPod") or string.find(part.Name, "Mortar") or string.find(part.Name, "Tesla") or string.find(part.Name, "Rail") or string.find(part.Name, "Shotgun") or string.find(part.Name, "Cryo") or string.find(part.Name, "SMG")
\t\t\t\tif isChassis then
\t\t\t\t\tpart.CFrame = fixedCF * relCF
\t\t\t\telseif isDrone then
\t\t\t\t\tlocal homeCF = rootCF * relCF * CFrame.new(0, droneHover, 0)
\t\t\t\t\tif state.droneStrikeT > 0.05 then
\t\t\t\t\t\tlocal alpha = math.sin(state.droneStrikeT * math.pi)
\t\t\t\t\t\tlocal targetVec = state.droneTargetPos + Vector3.new(0, 2.5, 0)
\t\t\t\t\t\tlocal pos = homeCF.Position:Lerp(targetVec, alpha)
\t\t\t\t\t\tpart.CFrame = CFrame.new(pos) * (homeCF - homeCF.Position)
\t\t\t\t\telse
\t\t\t\t\t\tpart.CFrame = homeCF
\t\t\t\t\tend
\t\t\t\telseif isLeg then
\t\t\t\t\tpart.CFrame = rootCF * relCF
\t\t\t\telseif isSmashArm then
\t\t\t\t\tlocal pivotCF = rootCF * CFrame.new(-2.8, 7.4, -0.1) * CFrame.Angles(-smashAngle, 0, 0) * CFrame.new(2.8, -7.4, 0.1)
\t\t\t\t\tpart.CFrame = pivotCF * relCF * CFrame.new(0, breath, 0)
\t\t\t\telseif isWeapon then
\t\t\t\t\tlocal animCF = CFrame.new(0, breath, state.recoil)
\t\t\t\t\tif string.find(part.Name, "MinigunBarrel_") then
\t\t\t\t\t\tlocal clusterCF = rootCF * CFrame.new(2.85, 6.9, -3.8) * CFrame.Angles(0, 0, state.spin) * CFrame.new(-2.85, -6.9, 3.8)
\t\t\t\t\t\tpart.CFrame = clusterCF * relCF * animCF
\t\t\t\t\telseif string.find(part.Name, "Barrel") then
\t\t\t\t\t\tpart.CFrame = rootCF * relCF * animCF * CFrame.Angles(0, 0, state.spin)
\t\t\t\t\telse
\t\t\t\t\t\tpart.CFrame = rootCF * relCF * animCF
\t\t\t\t\tend
\t\t\t\telse
\t\t\t\t\tpart.CFrame = rootCF * relCF * CFrame.new(0, breath, 0)
\t\t\t\tend
\t\t\tend
\t\tend
\tend
end)

BuyUnitEvent.OnServerEvent:Connect(function(player, unitName)
\tlocal stats = UnitStats.Units[unitName]
\tlocal ls = player:FindFirstChild("leaderstats")
\tlocal credits = ls and ls:FindFirstChild("Credits")
\tlocal cash = ls and ls:FindFirstChild("Cash")
\tlocal pLevel = player:FindFirstChild("PlayerLevel")
\tlocal unlocked = player:FindFirstChild("UnlockedUnits")
\tlocal flag = unlocked and unlocked:FindFirstChild(unitName)
\tif not stats or not flag or flag.Value then return end
\tif (pLevel and pLevel.Value or 1) < (stats.RequiredLevel or 1) then return end
\t-- В Лобби тратим Кредиты (или Деньги в бою, если кредитов не хватает)
\tif credits and credits.Value >= stats.UnlockCost then
\t\tcredits.Value -= stats.UnlockCost
\t\tflag.Value = true
\telseif cash and cash.Value >= stats.UnlockCost then
\t\tcash.Value -= stats.UnlockCost
\t\tflag.Value = true
\tend
end)

OpenCrateEvent.OnServerEvent:Connect(function(player, crateId)
\tlocal crate = UnitStats.Crates[tostring(crateId)]
\tif not crate then return end
\tlocal ls = player:FindFirstChild("leaderstats")
\tlocal credits = ls and ls:FindFirstChild("Credits")
\tlocal unlocked = player:FindFirstChild("UnlockedUnits")
\tif not credits or not unlocked or credits.Value < crate.CostCredits then return end

\tcredits.Value -= crate.CostCredits
\tlocal totalWeight = 0
\tfor _, entry in ipairs(crate.Pool) do
\t\ttotalWeight += entry.Weight
\tend
\tlocal roll = math.random() * totalWeight
\tlocal pickedName = crate.Pool[1].UnitName
\tfor _, entry in ipairs(crate.Pool) do
\t\troll -= entry.Weight
\t\tif roll <= 0 then
\t\t\tpickedName = entry.UnitName
\t\t\tbreak
\t\tend
\tend

\tlocal flag = unlocked:FindFirstChild(pickedName)
\tlocal isDuplicate = (flag and flag.Value) == true
\tlocal bonusCredits = 0
\tlocal bonusXp = 40
\tif isDuplicate then
\t\tbonusCredits = math.round(crate.CostCredits * 0.45)
\t\tbonusXp = math.round(crate.CostCredits * 0.35)
\t\tcredits.Value += bonusCredits
\telseif flag then
\t\tflag.Value = true
\tend
\taddPlayerXp(player, bonusXp)

\tlocal uStats = UnitStats.Units[pickedName]
\tOpenCrateEvent:FireClient(player, {
\t\tCrateId = tostring(crateId),
\t\tCrateName = crate.DisplayName,
\t\tUnitName = pickedName,
\t\tDisplayName = uStats and uStats.DisplayName or pickedName,
\t\tRole = uStats and uStats.Role or "",
\t\tIsDuplicate = isDuplicate,
\t\tBonusCredits = bonusCredits,
\t\tBonusXp = bonusXp,
\t})
end)

PlaceTowerEvent.OnServerEvent:Connect(function(player, unitName, position)
\tif typeof(position) ~= "Vector3" or BaseHP.Value <= 0 then return end
\tlocal inArena = player:FindFirstChild("InArena")
\tif not inArena or not inArena.Value then return end

\tlocal stats = UnitStats.Units[unitName]
\tlocal template = UnitModels:FindFirstChild(unitName)
\tlocal cash = player:FindFirstChild("leaderstats") and player.leaderstats:FindFirstChild("Cash")
\tlocal unlocked = player:FindFirstChild("UnlockedUnits")
\tlocal flag = unlocked and unlocked:FindFirstChild(unitName)

\tif not stats or not template or not cash or not flag or not flag.Value then return end
\tif cash.Value < stats.Cost then return end

\tlocal groundPos = Vector3.new(position.X, 3, position.Z)
\tcash.Value -= stats.Cost
\tlocal tower = template:Clone()
\ttower:SetAttribute("UnitType", unitName)
\ttower:SetAttribute("Level", 1)
\ttower:SetAttribute("TotalSpent", stats.Cost)
\ttower:SetAttribute("Owner", player.UserId)
\ttower:PivotTo(CFrame.new(groundPos))
\ttower.Parent = TowersFolder
\tupdateTowerRankVisual(tower, 1)
end)

UpgradeTowerEvent.OnServerEvent:Connect(function(player, tower)
\tif not tower or tower.Parent ~= TowersFolder or BaseHP.Value <= 0 then return end
\tlocal lvl = tower:GetAttribute("Level") or 1
\tif lvl >= UnitStats.MaxLevel then return end
\tlocal unitName = tower:GetAttribute("UnitType")
\tlocal stats = UnitStats.Units[unitName]
\tif not stats then return end
\tlocal upgradeCost = math.round(stats.Cost * 0.55 * lvl)
\tlocal cash = player:FindFirstChild("leaderstats") and player.leaderstats:FindFirstChild("Cash")
\tif cash and cash.Value >= upgradeCost then
\t\tcash.Value -= upgradeCost
\t\tlocal nextLvl = lvl + 1
\t\ttower:SetAttribute("Level", nextLvl)
\t\ttower:SetAttribute("TotalSpent", (tower:GetAttribute("TotalSpent") or stats.Cost) + upgradeCost)
\t\tif nextLvl >= UnitStats.MaxLevel and not tower:GetAttribute("BuffId") then
\t\t\tlocal buffIdx = math.random(1, #UnitStats.Buffs)
\t\t\tlocal buff = UnitStats.Buffs[buffIdx]
\t\t\tif buff then
\t\t\t\ttower:SetAttribute("BuffId", buff.Id)
\t\t\t\ttower:SetAttribute("BuffName", buff.Name)
\t\t\t\ttower:SetAttribute("BuffSummary", buff.Summary)
\t\t\tend
\t\tend
\t\tupdateTowerRankVisual(tower, nextLvl)
\tend
end)

SellTowerEvent.OnServerEvent:Connect(function(player, tower)
\tif not tower or tower.Parent ~= TowersFolder then return end
\tlocal unitName = tower:GetAttribute("UnitType")
\tlocal stats = UnitStats.Units[unitName]
\tlocal spent = tower:GetAttribute("TotalSpent") or (stats and stats.Cost or 100)
\tlocal cash = player:FindFirstChild("leaderstats") and player.leaderstats:FindFirstChild("Cash")
\tif cash then
\t\tcash.Value += math.round(spent * 0.65)
\tend
\ttowerData[tower] = nil
\ttower:Destroy()
end)

StartWaveEvent.OnServerEvent:Connect(function()
\tif waveRunning or BaseHP.Value <= 0 or MatchResult.Value ~= "" then return end
\twaveRunning = true
\tWaveActive.Value = true
\tWaveNumber.Value += 1
\tlocal w = WaveNumber.Value
\tlocal count = 6 + w * 3
\tlocal hpMult = 1 + (w - 1) * 0.32
\tif w == 10 or w == 20 then
\t\tBossBanner.Value = string.format("⚠️ СПЕЦВОЛНА %d: ГИГАНТСКИЙ БОСС (5x HP)!", w)
\telse
\t\tBossBanner.Value = ""
\tend

\tfor i = 1, count do
\t\tif BaseHP.Value <= 0 then break end
\t\tlocal zType = "Walker"
\t\tif w == 1 and i >= count - 1 then
\t\t\tzType = "Runner"
\t\telseif w >= 2 and i % 4 == 0 then
\t\t\tzType = "Armored"
\t\telseif w >= 2 and i % 3 == 0 then
\t\t\tzType = "Runner"
\t\tend
\t\tif w >= 3 and i % 5 == 0 then zType = "Toxic" end
\t\tif w >= 3 and (i == count or (w >= 6 and i == math.floor(count / 2))) then zType = "Tank" end
\t\tif (w == 10 or w == 20) and i == count then
\t\t\tzType = "GiantBoss"
\t\t\ttask.wait(0.8)
\t\telseif w % 5 == 0 and i == count then
\t\t\tzType = "Boss"
\t\tend

\t\tspawnZombie(zType, hpMult)
\t\ttask.wait(math.max(0.45, 0.9 - w * 0.03))
\tend

\trepeat task.wait(0.4) until #ZombiesFolder:GetChildren() == 0 or BaseHP.Value <= 0
\twaveRunning = false
\tWaveActive.Value = false
\tBossBanner.Value = ""

\tif BaseHP.Value > 0 and WaveNumber.Value >= MaxWaves.Value then
\t\tfor _, plr in ipairs(Players:GetPlayers()) do
\t\t\taddPlayerXp(plr, 90 + WaveNumber.Value * 20)
\t\tend
\t\tMatchResult.Value = "Victory"
\telseif BaseHP.Value > 0 then
\t\tlocal bonus = 90 + WaveNumber.Value * 25
\t\tlocal creditBonus = 50 + WaveNumber.Value * 20
\t\tlocal xpBonus = 45 + WaveNumber.Value * 15
\t\tfor _, plr in ipairs(Players:GetPlayers()) do
\t\t\tlocal ls = plr:FindFirstChild("leaderstats")
\t\t\tif ls then
\t\t\t\tif ls:FindFirstChild("Cash") then ls.Cash.Value += bonus end
\t\t\t\tif ls:FindFirstChild("Credits") then ls.Credits.Value += creditBonus end
\t\t\tend
\t\t\taddPlayerXp(plr, xpBonus)
\t\tend
\tend
end)`,
  },
  {
    id: 'placement-client',
    name: 'PlacementClient',
    className: 'LocalScript',
    location: 'StarterPlayer -> StarterPlayerScripts -> PlacementClient',
    description:
      'Установка всех 18 юнитов по земле + выбор башни для прокачки.',
    buildSource: () => `-- StarterPlayerScripts -> PlacementClient (LocalScript)
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")
local RunService = game:GetService("RunService")

local UnitStats = require(ReplicatedStorage:WaitForChild("UnitStats"))
local Remotes = ReplicatedStorage:WaitForChild("Remotes")
local PlaceTowerEvent = Remotes:WaitForChild("PlaceTower")

local player = Players.LocalPlayer
local camera = workspace.CurrentCamera
local selectedUnit = nil

_G.SelectedTower = nil

_G.SelectTowerUnit = function(unitName)
\tlocal inArena = player:FindFirstChild("InArena")
\tif not inArena or not inArena.Value then return end
\tlocal unlocked = player:FindFirstChild("UnlockedUnits")
\tlocal flag = unlocked and unlocked:FindFirstChild(unitName)
\tif flag and flag.Value then
\t\t_G.SelectedTower = nil
\t\tselectedUnit = unitName
\telse
\t\twarn("Сначала откройте этого юнита в Магазине!")
\tend
end

local function getUnlockedUnitBySlot(slotIndex)
\tlocal unlocked = player:FindFirstChild("UnlockedUnits")
\tlocal idx = 0
\tfor _, uKey in ipairs(UnitStats.Order) do
\t\tlocal flag = unlocked and unlocked:FindFirstChild(uKey)
\t\tif flag and flag.Value then
\t\t\tidx += 1
\t\t\tif idx == slotIndex then
\t\t\t\treturn uKey
\t\t\tend
\t\tend
\tend
\treturn nil
end

UserInputService.InputBegan:Connect(function(input, processed)
\tif processed then return end
\tlocal slotMap = {
\t\t[Enum.KeyCode.One] = 1,
\t\t[Enum.KeyCode.Two] = 2,
\t\t[Enum.KeyCode.Three] = 3,
\t\t[Enum.KeyCode.Four] = 4,
\t\t[Enum.KeyCode.Five] = 5,
\t\t[Enum.KeyCode.Six] = 6,
\t\t[Enum.KeyCode.Seven] = 7,
\t\t[Enum.KeyCode.Eight] = 8,
\t\t[Enum.KeyCode.Nine] = 9,
\t\t[Enum.KeyCode.Zero] = 10,
\t}
\tlocal slot = slotMap[input.KeyCode]
\tif slot then
\t\tlocal unitKey = getUnlockedUnitBySlot(slot)
\t\tif unitKey then
\t\t\t_G.SelectTowerUnit(unitKey)
\t\tend
\telseif input.KeyCode == Enum.KeyCode.Q or input.KeyCode == Enum.KeyCode.Escape then
\t\tselectedUnit = nil
\t\t_G.SelectedTower = nil
\tend
end)

local previewRing = Instance.new("Part")
previewRing.Name = "TowerRangePreview"
previewRing.Anchored = true
previewRing.CanCollide = false
previewRing.CanQuery = false
previewRing.Shape = Enum.PartType.Cylinder
previewRing.Material = Enum.Material.ForceField
previewRing.Color = Color3.fromRGB(0, 170, 255)
previewRing.Transparency = 1
previewRing.Parent = workspace

local selectedRing = Instance.new("Part")
selectedRing.Name = "SelectedTowerRange"
selectedRing.Anchored = true
selectedRing.CanCollide = false
selectedRing.CanQuery = false
selectedRing.Shape = Enum.PartType.Cylinder
selectedRing.Material = Enum.Material.ForceField
selectedRing.Color = Color3.fromRGB(250, 204, 21)
selectedRing.Transparency = 1
selectedRing.Parent = workspace

local function raycastTarget(targets)
\tlocal mouseLoc = UserInputService:GetMouseLocation()
\tlocal unitRay = camera:ViewportPointToRay(mouseLoc.X, mouseLoc.Y)
\tlocal params = RaycastParams.new()
\tparams.FilterType = Enum.RaycastFilterType.Include
\tparams.FilterDescendantsInstances = targets
\treturn workspace:Raycast(unitRay.Origin, unitRay.Direction * 600, params)
end

RunService.RenderStepped:Connect(function()
\tlocal inArena = player:FindFirstChild("InArena")
\tif not inArena or not inArena.Value then
\t\tpreviewRing.Transparency = 1
\t\tselectedRing.Transparency = 1
\t\treturn
\tend

\tif selectedUnit then
\t\tselectedRing.Transparency = 1
\t\tlocal baseplate = workspace.Map:FindFirstChild("Baseplate")
\t\tlocal result = baseplate and raycastTarget({ baseplate }) or nil
\t\tlocal stats = UnitStats.Units[selectedUnit]
\t\tif not result or not stats then
\t\t\tpreviewRing.Transparency = 1
\t\t\treturn
\t\tend
\t\tpreviewRing.Transparency = 0.55
\t\tpreviewRing.Size = Vector3.new(0.2, stats.Range * 2, stats.Range * 2)
\t\tpreviewRing.CFrame = CFrame.new(result.Position + Vector3.new(0, 0.15, 0)) * CFrame.Angles(0, 0, math.rad(90))
\telse
\t\tpreviewRing.Transparency = 1
\t\tlocal sel = _G.SelectedTower
\t\tif sel and sel.Parent == workspace.Towers then
\t\t\tlocal unitName = sel:GetAttribute("UnitType")
\t\t\tlocal lvl = sel:GetAttribute("Level") or 1
\t\t\tlocal buffId = sel:GetAttribute("BuffId")
\t\t\tlocal buff = buffId and UnitStats.Buffs[buffId] or nil
\t\t\tlocal buffRangeMult = buff and (1 + buff.RangePct / 100) or 1
\t\t\tlocal stats = UnitStats.Units[unitName]
\t\t\tif stats then
\t\t\t\tlocal r = stats.Range * (1 + (lvl - 1) * 0.06) * buffRangeMult
\t\t\t\tlocal p = sel:GetPivot().Position
\t\t\t\tselectedRing.Transparency = 0.55
\t\t\t\tselectedRing.Size = Vector3.new(0.2, r * 2, r * 2)
\t\t\t\tselectedRing.CFrame = CFrame.new(Vector3.new(p.X, 0.16, p.Z)) * CFrame.Angles(0, 0, math.rad(90))
\t\t\t\treturn
\t\t\tend
\t\tend
\t\tselectedRing.Transparency = 1
\tend
end)

UserInputService.InputBegan:Connect(function(input, processed)
\tif processed or input.UserInputType ~= Enum.UserInputType.MouseButton1 then return end
\tlocal inArena = player:FindFirstChild("InArena")
\tif not inArena or not inArena.Value then return end

\tif selectedUnit then
\t\tlocal baseplate = workspace.Map:FindFirstChild("Baseplate")
\t\tlocal result = baseplate and raycastTarget({ baseplate }) or nil
\t\tif not result then return end
\t\tPlaceTowerEvent:FireServer(selectedUnit, result.Position)
\t\tselectedUnit = nil
\t\treturn
\tend

\tlocal towersHit = raycastTarget({ workspace.Towers })
\tif towersHit and towersHit.Instance then
\t\tlocal model = towersHit.Instance:FindFirstAncestorOfClass("Model")
\t\tif model and model.Parent == workspace.Towers then
\t\t\t_G.SelectedTower = model
\t\t\treturn
\t\tend
\tend
\t_G.SelectedTower = nil
end)`,
  },
  {
    id: 'shop-gui',
    name: 'TowerShopScript',
    className: 'LocalScript',
    location: 'StarterGui -> TowerShopGui -> TowerShopScript',
    description:
      'Чистое Лобби с уровнем игрока, опытом, Магазином 18 юнитов, вкладкой Кейсов и прокручиваемым хотбаром.',
    buildSource: () => `-- StarterGui -> TowerShopGui -> TowerShopScript (LocalScript)
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")

local UnitStats = require(ReplicatedStorage:WaitForChild("UnitStats"))
local UnitModels = ReplicatedStorage:WaitForChild("UnitModels")
local Remotes = ReplicatedStorage:WaitForChild("Remotes")
local StartWaveEvent = Remotes:WaitForChild("StartWave")
local BuyUnitEvent = Remotes:WaitForChild("BuyUnit")
local OpenCrateEvent = Remotes:WaitForChild("OpenCrate")
local UpgradeTowerEvent = Remotes:WaitForChild("UpgradeTower")
local SellTowerEvent = Remotes:WaitForChild("SellTower")
local ReturnToLobbyEvent = Remotes:WaitForChild("ReturnToLobby")
local RestartMatchEvent = Remotes:WaitForChild("RestartMatch")
local OpenLobbyShopEvent = Remotes:WaitForChild("OpenLobbyShop")

local player = Players.LocalPlayer
local gui = script.Parent

-- ========== 1. ЧИСТАЯ ПАНЕЛЬ ЛОББИ ==========
local lobbyBar = Instance.new("Frame")
lobbyBar.Size = UDim2.fromOffset(640, 46)
lobbyBar.Position = UDim2.new(0.5, -320, 0, 14)
lobbyBar.BackgroundColor3 = Color3.fromRGB(20, 24, 33)
lobbyBar.Parent = gui
Instance.new("UICorner", lobbyBar).CornerRadius = UDim.new(0, 10)

local lobbyBarText = Instance.new("TextLabel")
lobbyBarText.Size = UDim2.new(1, -16, 1, 0)
lobbyBarText.Position = UDim2.fromOffset(8, 0)
lobbyBarText.BackgroundTransparency = 1
lobbyBarText.TextColor3 = Color3.new(1, 1, 1)
lobbyBarText.Font = Enum.Font.GothamBold
lobbyBarText.TextSize = 13
lobbyBarText.Parent = lobbyBar

local lobbyShopBtn = Instance.new("TextButton")
lobbyShopBtn.Size = UDim2.fromOffset(186, 48)
lobbyShopBtn.Position = UDim2.new(0.5, -194, 1, -70)
lobbyShopBtn.BackgroundColor3 = Color3.fromRGB(217, 119, 6)
lobbyShopBtn.TextColor3 = Color3.new(1, 1, 1)
lobbyShopBtn.Font = Enum.Font.GothamBold
lobbyShopBtn.TextSize = 15
lobbyShopBtn.Text = "Магазин юнитов"
lobbyShopBtn.Parent = gui
Instance.new("UICorner", lobbyShopBtn).CornerRadius = UDim.new(0, 10)

local lobbyCrateBtn = Instance.new("TextButton")
lobbyCrateBtn.Size = UDim2.fromOffset(164, 48)
lobbyCrateBtn.Position = UDim2.new(0.5, 8, 1, -70)
lobbyCrateBtn.BackgroundColor3 = Color3.fromRGB(126, 34, 206)
lobbyCrateBtn.TextColor3 = Color3.new(1, 1, 1)
lobbyCrateBtn.Font = Enum.Font.GothamBold
lobbyCrateBtn.TextSize = 15
lobbyCrateBtn.Text = "Кейсы юнитов"
lobbyCrateBtn.Parent = gui
Instance.new("UICorner", lobbyCrateBtn).CornerRadius = UDim.new(0, 10)

-- ========== 2. АРЕНА HUD (ПОЛОСКА БАЗЫ 100 HP) ==========
local hudFrame = Instance.new("Frame")
hudFrame.Size = UDim2.fromOffset(660, 56)
hudFrame.Position = UDim2.new(0.5, -330, 0, 12)
hudFrame.BackgroundColor3 = Color3.fromRGB(20, 24, 33)
hudFrame.Visible = false
hudFrame.Parent = gui
Instance.new("UICorner", hudFrame).CornerRadius = UDim.new(0, 10)

local baseBarBg = Instance.new("Frame")
baseBarBg.Size = UDim2.fromOffset(180, 18)
baseBarBg.Position = UDim2.fromOffset(14, 28)
baseBarBg.BackgroundColor3 = Color3.fromRGB(38, 44, 58)
baseBarBg.Parent = hudFrame
Instance.new("UICorner", baseBarBg).CornerRadius = UDim.new(0, 5)

local baseBarFill = Instance.new("Frame")
baseBarFill.Size = UDim2.fromScale(1, 1)
baseBarFill.BackgroundColor3 = Color3.fromRGB(34, 197, 94)
baseBarFill.Parent = baseBarBg
Instance.new("UICorner", baseBarFill).CornerRadius = UDim.new(0, 5)

local baseHpText = Instance.new("TextLabel")
baseHpText.Size = UDim2.fromOffset(180, 20)
baseHpText.Position = UDim2.fromOffset(14, 6)
baseHpText.BackgroundTransparency = 1
baseHpText.TextXAlignment = Enum.TextXAlignment.Left
baseHpText.TextColor3 = Color3.new(1, 1, 1)
baseHpText.Font = Enum.Font.GothamBold
baseHpText.TextSize = 13
baseHpText.Parent = hudFrame

local statusLabel = Instance.new("TextLabel")
statusLabel.Size = UDim2.new(1, -295, 1, 0)
statusLabel.Position = UDim2.fromOffset(205, 0)
statusLabel.BackgroundTransparency = 1
statusLabel.TextXAlignment = Enum.TextXAlignment.Left
statusLabel.TextColor3 = Color3.new(1, 1, 1)
statusLabel.Font = Enum.Font.GothamBold
statusLabel.TextSize = 12
statusLabel.Parent = hudFrame

local toLobbyBtn = Instance.new("TextButton")
toLobbyBtn.Size = UDim2.fromOffset(82, 34)
toLobbyBtn.Position = UDim2.new(1, -92, 0.5, -17)
toLobbyBtn.BackgroundColor3 = Color3.fromRGB(51, 65, 85)
toLobbyBtn.TextColor3 = Color3.new(1, 1, 1)
toLobbyBtn.Font = Enum.Font.GothamSemibold
toLobbyBtn.TextSize = 12
toLobbyBtn.Text = "В лобби"
toLobbyBtn.Parent = hudFrame
Instance.new("UICorner", toLobbyBtn).CornerRadius = UDim.new(0, 6)
toLobbyBtn.MouseButton1Click:Connect(function()
\tReturnToLobbyEvent:FireServer()
end)

local bossBannerLbl = Instance.new("TextLabel")
bossBannerLbl.Size = UDim2.fromOffset(440, 34)
bossBannerLbl.Position = UDim2.new(0.5, -220, 0, 74)
bossBannerLbl.BackgroundColor3 = Color3.fromRGB(48, 12, 24)
bossBannerLbl.TextColor3 = Color3.fromRGB(254, 205, 211)
bossBannerLbl.Font = Enum.Font.GothamBold
bossBannerLbl.TextSize = 13
bossBannerLbl.Visible = false
bossBannerLbl.Parent = gui
Instance.new("UICorner", bossBannerLbl).CornerRadius = UDim.new(0, 8)

-- ========== 3. ПАНЕЛЬ ПРОКАЧКИ (ДО 10 УРОВНЯ + БАФ) ==========
local upgradeFrame = Instance.new("Frame")
upgradeFrame.Size = UDim2.fromOffset(630, 76)
upgradeFrame.Position = UDim2.new(0.5, -315, 1, -176)
upgradeFrame.BackgroundColor3 = Color3.fromRGB(22, 27, 38)
upgradeFrame.Visible = false
upgradeFrame.Parent = gui
Instance.new("UICorner", upgradeFrame).CornerRadius = UDim.new(0, 10)

local upgradeInfo = Instance.new("TextLabel")
upgradeInfo.Size = UDim2.new(1, -255, 1, -8)
upgradeInfo.Position = UDim2.fromOffset(14, 4)
upgradeInfo.BackgroundTransparency = 1
upgradeInfo.TextXAlignment = Enum.TextXAlignment.Left
upgradeInfo.TextColor3 = Color3.new(1, 1, 1)
upgradeInfo.Font = Enum.Font.GothamSemibold
upgradeInfo.TextSize = 12
upgradeInfo.TextWrapped = true
upgradeInfo.Parent = upgradeFrame

local upgradeBtn = Instance.new("TextButton")
upgradeBtn.Size = UDim2.fromOffset(132, 42)
upgradeBtn.Position = UDim2.new(1, -242, 0.5, -21)
upgradeBtn.BackgroundColor3 = Color3.fromRGB(22, 163, 74)
upgradeBtn.TextColor3 = Color3.new(1, 1, 1)
upgradeBtn.Font = Enum.Font.GothamBold
upgradeBtn.TextSize = 12
upgradeBtn.Parent = upgradeFrame
Instance.new("UICorner", upgradeBtn).CornerRadius = UDim.new(0, 7)
upgradeBtn.MouseButton1Click:Connect(function()
\tif _G.SelectedTower then UpgradeTowerEvent:FireServer(_G.SelectedTower) end
end)

local sellBtn = Instance.new("TextButton")
sellBtn.Size = UDim2.fromOffset(96, 42)
sellBtn.Position = UDim2.new(1, -104, 0.5, -21)
sellBtn.BackgroundColor3 = Color3.fromRGB(220, 38, 38)
sellBtn.TextColor3 = Color3.new(1, 1, 1)
sellBtn.Font = Enum.Font.GothamBold
sellBtn.TextSize = 12
sellBtn.Parent = upgradeFrame
Instance.new("UICorner", sellBtn).CornerRadius = UDim.new(0, 7)
sellBtn.MouseButton1Click:Connect(function()
\tif _G.SelectedTower then
\t\tSellTowerEvent:FireServer(_G.SelectedTower)
\t\t_G.SelectedTower = nil
\tend
end)

-- ========== 4. НИЖНЯЯ ПАНЕЛЬ ОТРЯДА (ПРОКРУТКА ДО 18 ЮНИТОВ) ==========
local dock = Instance.new("Frame")
dock.Size = UDim2.fromOffset(340, 74)
dock.Position = UDim2.new(0.5, -170, 1, -90)
dock.BackgroundColor3 = Color3.fromRGB(22, 25, 32)
dock.Visible = false
dock.Parent = gui
Instance.new("UICorner", dock).CornerRadius = UDim.new(0, 10)

local hotbarScroll = Instance.new("ScrollingFrame")
hotbarScroll.Size = UDim2.new(1, -124, 1, -8)
hotbarScroll.Position = UDim2.fromOffset(8, 4)
hotbarScroll.BackgroundTransparency = 1
hotbarScroll.BorderSizePixel = 0
hotbarScroll.ScrollBarThickness = 4
hotbarScroll.ScrollingDirection = Enum.ScrollingDirection.X
hotbarScroll.CanvasSize = UDim2.fromOffset(120, 0)
hotbarScroll.Parent = dock

local layout = Instance.new("UIListLayout")
layout.FillDirection = Enum.FillDirection.Horizontal
layout.SortOrder = Enum.SortOrder.LayoutOrder
layout.Padding = UDim.new(0, 8)
layout.HorizontalAlignment = Enum.HorizontalAlignment.Left
layout.VerticalAlignment = Enum.VerticalAlignment.Center
layout.Parent = hotbarScroll

-- ========== 5. МАГАЗИН ЮНИТОВ И КЕЙСЫ ==========
local shopFrame = Instance.new("Frame")
shopFrame.Size = UDim2.fromOffset(760, 520)
shopFrame.Position = UDim2.new(0.5, -380, 0.5, -260)
shopFrame.BackgroundColor3 = Color3.fromRGB(24, 28, 38)
shopFrame.Visible = false
shopFrame.Parent = gui
Instance.new("UICorner", shopFrame).CornerRadius = UDim.new(0, 12)

local shopTitle = Instance.new("TextLabel")
shopTitle.Size = UDim2.new(1, -280, 0, 44)
shopTitle.Position = UDim2.fromOffset(16, 6)
shopTitle.BackgroundTransparency = 1
shopTitle.TextXAlignment = Enum.TextXAlignment.Left
shopTitle.TextColor3 = Color3.new(1, 1, 1)
shopTitle.Font = Enum.Font.GothamBold
shopTitle.TextSize = 16
shopTitle.Text = "Магазин (18 юнитов) · Кейсы · Уровни"
shopTitle.Parent = shopFrame

local tabUnitsBtn = Instance.new("TextButton")
tabUnitsBtn.Size = UDim2.fromOffset(96, 30)
tabUnitsBtn.Position = UDim2.new(1, -252, 0, 12)
tabUnitsBtn.BackgroundColor3 = Color3.fromRGB(217, 119, 6)
tabUnitsBtn.TextColor3 = Color3.new(1, 1, 1)
tabUnitsBtn.Font = Enum.Font.GothamBold
tabUnitsBtn.TextSize = 12
tabUnitsBtn.Text = "Юниты (18)"
tabUnitsBtn.Parent = shopFrame
Instance.new("UICorner", tabUnitsBtn).CornerRadius = UDim.new(0, 6)

local tabCasesBtn = Instance.new("TextButton")
tabCasesBtn.Size = UDim2.fromOffset(96, 30)
tabCasesBtn.Position = UDim2.new(1, -148, 0, 12)
tabCasesBtn.BackgroundColor3 = Color3.fromRGB(51, 65, 85)
tabCasesBtn.TextColor3 = Color3.new(1, 1, 1)
tabCasesBtn.Font = Enum.Font.GothamBold
tabCasesBtn.TextSize = 12
tabCasesBtn.Text = "Кейсы (3)"
tabCasesBtn.Parent = shopFrame
Instance.new("UICorner", tabCasesBtn).CornerRadius = UDim.new(0, 6)

local shopClose = Instance.new("TextButton")
shopClose.Size = UDim2.fromOffset(32, 32)
shopClose.Position = UDim2.new(1, -44, 0, 10)
shopClose.BackgroundColor3 = Color3.fromRGB(51, 65, 85)
shopClose.TextColor3 = Color3.new(1, 1, 1)
shopClose.Font = Enum.Font.GothamBold
shopClose.TextSize = 14
shopClose.Text = "X"
shopClose.Parent = shopFrame
Instance.new("UICorner", shopClose).CornerRadius = UDim.new(0, 6)
shopClose.MouseButton1Click:Connect(function() shopFrame.Visible = false end)

local shopList = Instance.new("ScrollingFrame")
shopList.Size = UDim2.new(1, -24, 1, -64)
shopList.Position = UDim2.fromOffset(12, 54)
shopList.CanvasSize = UDim2.new(0, 0, 0, 1960)
shopList.ScrollBarThickness = 6
shopList.BackgroundTransparency = 1
shopList.Parent = shopFrame

local shopListLayout = Instance.new("UIListLayout")
shopListLayout.Padding = UDim.new(0, 10)
shopListLayout.Parent = shopList

local crateList = Instance.new("ScrollingFrame")
crateList.Size = UDim2.new(1, -24, 1, -112)
crateList.Position = UDim2.fromOffset(12, 54)
crateList.CanvasSize = UDim2.new(0, 0, 0, 480)
crateList.ScrollBarThickness = 6
crateList.BackgroundTransparency = 1
crateList.Visible = false
crateList.Parent = shopFrame

local crateListLayout = Instance.new("UIListLayout")
crateListLayout.Padding = UDim.new(0, 12)
crateListLayout.Parent = crateList

local crateResultLbl = Instance.new("TextLabel")
crateResultLbl.Size = UDim2.new(1, -24, 0, 42)
crateResultLbl.Position = UDim2.new(0, 12, 1, -50)
crateResultLbl.BackgroundColor3 = Color3.fromRGB(30, 27, 75)
crateResultLbl.TextColor3 = Color3.fromRGB(253, 224, 71)
crateResultLbl.Font = Enum.Font.GothamBold
crateResultLbl.TextSize = 13
crateResultLbl.TextWrapped = true
crateResultLbl.Text = "Откройте кейс за Кредиты, чтобы выбить редкого бойца или Боевого Робота!"
crateResultLbl.Visible = false
crateResultLbl.Parent = shopFrame
Instance.new("UICorner", crateResultLbl).CornerRadius = UDim.new(0, 8)

local function setShopTab(tabName)
\tlocal isCases = (tabName == "cases")
\tshopList.Visible = not isCases
\tcrateList.Visible = isCases
\tcrateResultLbl.Visible = isCases
\ttabUnitsBtn.BackgroundColor3 = isCases and Color3.fromRGB(51, 65, 85) or Color3.fromRGB(217, 119, 6)
\ttabCasesBtn.BackgroundColor3 = isCases and Color3.fromRGB(126, 34, 206) or Color3.fromRGB(51, 65, 85)
end

tabUnitsBtn.MouseButton1Click:Connect(function() setShopTab("units") end)
tabCasesBtn.MouseButton1Click:Connect(function() setShopTab("cases") end)

lobbyShopBtn.MouseButton1Click:Connect(function()
\tsetShopTab("units")
\tshopFrame.Visible = not shopFrame.Visible
end)

lobbyCrateBtn.MouseButton1Click:Connect(function()
\tsetShopTab("cases")
\tshopFrame.Visible = true
end)

OpenLobbyShopEvent.OnClientEvent:Connect(function()
\tsetShopTab("units")
\tshopFrame.Visible = true
end)

-- ========== 5B. CS-РУЛЕТКА ОТКРЫТИЯ КЕЙСОВ (АНИМАЦИЯ) ==========
local crateSpinOverlay = Instance.new("Frame")
crateSpinOverlay.Size = UDim2.fromOffset(720, 340)
crateSpinOverlay.Position = UDim2.new(0.5, -360, 0.5, -170)
crateSpinOverlay.BackgroundColor3 = Color3.fromRGB(16, 20, 30)
crateSpinOverlay.ZIndex = 20
crateSpinOverlay.Visible = false
crateSpinOverlay.Parent = gui
Instance.new("UICorner", crateSpinOverlay).CornerRadius = UDim.new(0, 14)

local spinStroke = Instance.new("UIStroke")
spinStroke.Color = Color3.fromRGB(168, 85, 247)
spinStroke.Thickness = 2
spinStroke.Parent = crateSpinOverlay

local spinHeader = Instance.new("TextLabel")
spinHeader.Size = UDim2.new(1, -140, 0, 36)
spinHeader.Position = UDim2.fromOffset(18, 10)
spinHeader.BackgroundTransparency = 1
spinHeader.TextXAlignment = Enum.TextXAlignment.Left
spinHeader.TextColor3 = Color3.fromRGB(250, 204, 21)
spinHeader.Font = Enum.Font.GothamBold
spinHeader.TextSize = 16
spinHeader.ZIndex = 21
spinHeader.Text = "ОТКРЫТИЕ КЕЙСА..."
spinHeader.Parent = crateSpinOverlay

local spinSkipBtn = Instance.new("TextButton")
spinSkipBtn.Size = UDim2.fromOffset(112, 30)
spinSkipBtn.Position = UDim2.new(1, -126, 0, 12)
spinSkipBtn.BackgroundColor3 = Color3.fromRGB(51, 65, 85)
spinSkipBtn.TextColor3 = Color3.new(1, 1, 1)
spinSkipBtn.Font = Enum.Font.GothamBold
spinSkipBtn.TextSize = 12
spinSkipBtn.ZIndex = 22
spinSkipBtn.Text = "Пропустить"
spinSkipBtn.Parent = crateSpinOverlay
Instance.new("UICorner", spinSkipBtn).CornerRadius = UDim.new(0, 6)

local spinViewport = Instance.new("Frame")
spinViewport.Size = UDim2.new(1, -36, 0, 156)
spinViewport.Position = UDim2.fromOffset(18, 54)
spinViewport.BackgroundColor3 = Color3.fromRGB(9, 12, 18)
spinViewport.ClipsDescendants = true
spinViewport.ZIndex = 21
spinViewport.Parent = crateSpinOverlay
Instance.new("UICorner", spinViewport).CornerRadius = UDim.new(0, 10)

local spinTrack = Instance.new("Frame")
spinTrack.Size = UDim2.fromOffset(6500, 136)
spinTrack.Position = UDim2.fromOffset(0, 10)
spinTrack.BackgroundTransparency = 1
spinTrack.ZIndex = 22
spinTrack.Parent = spinViewport

local spinNeedle = Instance.new("Frame")
spinNeedle.Size = UDim2.new(0, 3, 1, 0)
spinNeedle.Position = UDim2.new(0.5, -1, 0, 0)
spinNeedle.BackgroundColor3 = Color3.fromRGB(244, 63, 94)
spinNeedle.BorderSizePixel = 0
spinNeedle.ZIndex = 25
spinNeedle.Parent = spinViewport

local spinRevealLbl = Instance.new("TextLabel")
spinRevealLbl.Size = UDim2.new(1, -160, 0, 66)
spinRevealLbl.Position = UDim2.fromOffset(18, 228)
spinRevealLbl.BackgroundColor3 = Color3.fromRGB(25, 31, 46)
spinRevealLbl.TextColor3 = Color3.new(1, 1, 1)
spinRevealLbl.Font = Enum.Font.GothamBold
spinRevealLbl.TextSize = 14
spinRevealLbl.TextWrapped = true
spinRevealLbl.ZIndex = 21
spinRevealLbl.Text = "Рулетка крутится..."
spinRevealLbl.Parent = crateSpinOverlay
Instance.new("UICorner", spinRevealLbl).CornerRadius = UDim.new(0, 8)

local spinClaimBtn = Instance.new("TextButton")
spinClaimBtn.Size = UDim2.fromOffset(122, 46)
spinClaimBtn.Position = UDim2.new(1, -140, 0, 238)
spinClaimBtn.BackgroundColor3 = Color3.fromRGB(22, 163, 74)
spinClaimBtn.TextColor3 = Color3.new(1, 1, 1)
spinClaimBtn.Font = Enum.Font.GothamBold
spinClaimBtn.TextSize = 14
spinClaimBtn.ZIndex = 22
spinClaimBtn.Text = "Забрать"
spinClaimBtn.Visible = false
spinClaimBtn.Parent = crateSpinOverlay
Instance.new("UICorner", spinClaimBtn).CornerRadius = UDim.new(0, 8)

local spinTickSound = Instance.new("Sound")
spinTickSound.SoundId = "rbxassetid://9119713951"
spinTickSound.Volume = 0.25
spinTickSound.Parent = gui

local spinSkipRequested = false
local spinSeq = 0
spinSkipBtn.MouseButton1Click:Connect(function()
\tspinSkipRequested = true
end)
spinClaimBtn.MouseButton1Click:Connect(function()
\tcrateSpinOverlay.Visible = false
end)

local function getRarityColorByWeight(w)
\tif w <= 10 then return Color3.fromRGB(245, 158, 11), "Тайное"
\telseif w <= 16 then return Color3.fromRGB(236, 72, 153), "Засекреченное"
\telseif w <= 23 then return Color3.fromRGB(168, 85, 247), "Запрещённое"
\telse return Color3.fromRGB(59, 130, 246), "Армейское" end
end

local function pickPoolEntry(crate)
\tlocal totalW = 0
\tfor _, e in ipairs(crate.Pool) do totalW += e.Weight end
\tlocal r = math.random() * math.max(1, totalW)
\tfor _, e in ipairs(crate.Pool) do
\t\tr -= e.Weight
\t\tif r <= 0 then return e end
\tend
\treturn crate.Pool[1]
end

OpenCrateEvent.OnClientEvent:Connect(function(res)
\tif typeof(res) ~= "table" then return end
\tsetShopTab("cases")
\tshopFrame.Visible = true

\tspinSeq += 1
\tlocal mySeq = spinSeq
\tspinSkipRequested = false
\tcrateSpinOverlay.Visible = true
\tspinClaimBtn.Visible = false
\tspinSkipBtn.Visible = true
\tspinHeader.Text = string.format("🎁 %s — ПРОКРУТКА", tostring(res.CrateName))
\tspinRevealLbl.Text = "Выбираем бойца в рулетке..."

\tfor _, child in ipairs(spinTrack:GetChildren()) do
\t\tchild:Destroy()
\tend

\tlocal crate = UnitStats.Crates[tostring(res.CrateId or "starter")] or UnitStats.Crates[UnitStats.CrateOrder[1]]
\tlocal cardW = 122
\tlocal cardGap = 10
\tlocal stepPx = cardW + cardGap
\tlocal totalCards = 46
\tlocal winIdx = 36

\tlocal winWeight = 15
\tif crate then
\t\tfor _, e in ipairs(crate.Pool) do
\t\t\tif e.UnitName == res.UnitName then winWeight = e.Weight break end
\t\tend
\tend

\tfor i = 1, totalCards do
\t\tlocal uName = res.UnitName
\t\tlocal w = winWeight
\t\tif i ~= winIdx and crate then
\t\t\tlocal entry = pickPoolEntry(crate)
\t\t\tuName = entry.UnitName
\t\t\tw = entry.Weight
\t\tend
\t\tlocal uInfo = UnitStats.Units[uName]
\t\tlocal rColor, rName = getRarityColorByWeight(w)

\t\tlocal card = Instance.new("Frame")
\t\tcard.Size = UDim2.fromOffset(cardW, 134)
\t\tcard.Position = UDim2.fromOffset((i - 1) * stepPx, 0)
\t\tcard.BackgroundColor3 = Color3.fromRGB(27, 33, 48)
\t\tcard.ZIndex = 22
\t\tcard.Parent = spinTrack
\t\tInstance.new("UICorner", card).CornerRadius = UDim.new(0, 8)

\t\tlocal bar = Instance.new("Frame")
\t\tbar.Size = UDim2.new(1, 0, 0, 6)
\t\tbar.Position = UDim2.new(0, 0, 1, -6)
\t\tbar.BackgroundColor3 = rColor
\t\tbar.BorderSizePixel = 0
\t\tbar.ZIndex = 23
\t\tbar.Parent = card

\t\tlocal badge = Instance.new("TextLabel")
\t\tbadge.Size = UDim2.new(1, -10, 0, 22)
\t\tbadge.Position = UDim2.fromOffset(5, 10)
\t\tbadge.BackgroundTransparency = 1
\t\tbadge.TextColor3 = rColor
\t\tbadge.Font = Enum.Font.GothamBold
\t\tbadge.TextSize = 11
\t\tbadge.ZIndex = 23
\t\tbadge.Text = rName
\t\tbadge.Parent = card

\t\tlocal uLbl = Instance.new("TextLabel")
\t\tuLbl.Size = UDim2.new(1, -12, 0, 68)
\t\tuLbl.Position = UDim2.fromOffset(6, 36)
\t\tuLbl.BackgroundTransparency = 1
\t\tuLbl.TextColor3 = (uInfo and uInfo.AccentColor) or Color3.new(1, 1, 1)
\t\tuLbl.Font = Enum.Font.GothamBold
\t\tuLbl.TextSize = 13
\t\tuLbl.TextWrapped = true
\t\tuLbl.ZIndex = 23
\t\tuLbl.Text = uInfo and uInfo.DisplayName or uName
\t\tuLbl.Parent = card
\tend

\ttask.spawn(function()
\t\tlocal vpW = spinViewport.AbsoluteSize.X
\t\tif vpW <= 10 then vpW = 684 end
\t\tlocal centerPx = vpW / 2
\t\tlocal subOffset = (math.random() - 0.5) * (cardW * 0.55)
\t\tlocal startX = -stepPx * 1.5
\t\tlocal targetX = -((winIdx - 1) * stepPx + cardW / 2 + subOffset - centerPx)
\t\tlocal duration = 4.4
\t\tlocal t0 = os.clock()
\t\tlocal lastCard = -1

\t\twhile spinSeq == mySeq do
\t\t\tlocal elapsed = os.clock() - t0
\t\t\tlocal t = spinSkipRequested and 1 or math.clamp(elapsed / duration, 0, 1)
\t\t\tlocal eased = 1 - math.pow(1 - t, 4.1)
\t\t\tlocal curX = startX + (targetX - startX) * eased
\t\t\tspinTrack.Position = UDim2.fromOffset(math.round(curX), 10)

\t\t\tlocal under = math.floor((centerPx - curX) / stepPx)
\t\t\tif under ~= lastCard then
\t\t\t\tlastCard = under
\t\t\t\tif t < 0.995 then
\t\t\t\t\tspinTickSound:Play()
\t\t\t\tend
\t\t\tend

\t\t\tif t >= 1 then break end
\t\t\tRunService.RenderStepped:Wait()
\t\tend

\t\tif spinSeq ~= mySeq then return end
\t\tspinSkipBtn.Visible = false
\t\tspinClaimBtn.Visible = true
\t\tspinHeader.Text = string.format("🏆 %s — ВЫПАЛ: %s!", tostring(res.CrateName), tostring(res.DisplayName))

\t\tif res.IsDuplicate then
\t\t\tlocal msg = string.format("♻️ %s -> Дубликат: %s (+%d кред., +%d XP)", tostring(res.CrateName), tostring(res.DisplayName), tonumber(res.BonusCredits) or 0, tonumber(res.BonusXp) or 0)
\t\t\tspinRevealLbl.Text = msg
\t\t\tcrateResultLbl.Text = msg
\t\telse
\t\t\tlocal msg = string.format("🎁 %s -> НОВЫЙ ЮНИТ: %s (%s)! (+%d XP)", tostring(res.CrateName), tostring(res.DisplayName), tostring(res.Role), tonumber(res.BonusXp) or 40)
\t\t\tspinRevealLbl.Text = msg
\t\t\tcrateResultLbl.Text = msg
\t\tend
\tend)
end)

local hotbarButtons = {}
local shopBuyButtons = {}
local shopPreviewModels = {}

for index, unitKey in ipairs(UnitStats.Order) do
\tlocal info = UnitStats.Units[unitKey]
\tlocal btn = Instance.new("TextButton")
\tbtn.Size = UDim2.fromOffset(104, 58)
\tbtn.LayoutOrder = index
\tbtn.BackgroundColor3 = Color3.fromRGB(38, 43, 54)
\tbtn.TextColor3 = Color3.new(1, 1, 1)
\tbtn.Font = Enum.Font.GothamSemibold
\tbtn.TextSize = 11
\tbtn.TextWrapped = true
\tbtn.Visible = false
\tbtn.Parent = hotbarScroll
\tInstance.new("UICorner", btn).CornerRadius = UDim.new(0, 6)
\thotbarButtons[unitKey] = btn

\tbtn.MouseButton1Click:Connect(function()
\t\tlocal unlocked = player:FindFirstChild("UnlockedUnits")
\t\tlocal flag = unlocked and unlocked:FindFirstChild(unitKey)
\t\tif flag and flag.Value and _G.SelectTowerUnit then
\t\t\t_G.SelectTowerUnit(unitKey)
\t\tend
\tend)

\tlocal row = Instance.new("Frame")
\trow.Size = UDim2.new(1, -10, 0, 96)
\trow.BackgroundColor3 = Color3.fromRGB(34, 40, 54)
\trow.Parent = shopList
\tInstance.new("UICorner", row).CornerRadius = UDim.new(0, 8)

\t-- Живое 3D-изображение бойца (ViewportFrame)
\tlocal vp = Instance.new("ViewportFrame")
\tvp.Size = UDim2.fromOffset(82, 82)
\tvp.Position = UDim2.fromOffset(8, 7)
\tvp.BackgroundColor3 = Color3.fromRGB(18, 22, 31)
\tvp.Ambient = Color3.fromRGB(180, 195, 220)
\tvp.LightColor = Color3.fromRGB(255, 245, 225)
\tvp.LightDirection = Vector3.new(-1, -1, 1)
\tvp.Parent = row
\tInstance.new("UICorner", vp).CornerRadius = UDim.new(0, 6)

\ttask.spawn(function()
\t\tlocal template = UnitModels:WaitForChild(unitKey, 5)
\t\tif template then
\t\t\tlocal world = Instance.new("WorldModel")
\t\t\tworld.Parent = vp
\t\t\tlocal clone = template:Clone()
\t\t\tclone:PivotTo(CFrame.new(0, 0, 0))
\t\t\tclone.Parent = world
\t\t\tlocal cf, size = clone:GetBoundingBox()
\t\t\tlocal dist = math.max(size.X, size.Y, size.Z, 4) * 1.35
\t\t\tlocal cam = Instance.new("Camera")
\t\t\tcam.FieldOfView = 42
\t\t\tcam.CFrame = CFrame.lookAt(cf.Position + Vector3.new(dist * 0.45, dist * 0.28, -dist * 0.92), cf.Position)
\t\t\tcam.Parent = vp
\t\t\tvp.CurrentCamera = cam
\t\t\ttable.insert(shopPreviewModels, { model = clone, center = cf.Position })
\t\tend
\tend)

\tlocal titleLbl = Instance.new("TextLabel")
\ttitleLbl.Size = UDim2.new(1, -240, 0, 22)
\ttitleLbl.Position = UDim2.fromOffset(102, 8)
\ttitleLbl.BackgroundTransparency = 1
\ttitleLbl.TextXAlignment = Enum.TextXAlignment.Left
\ttitleLbl.TextColor3 = info.AccentColor
\ttitleLbl.Font = Enum.Font.GothamBold
\ttitleLbl.TextSize = 14
\ttitleLbl.Text = string.format("%s  ·  %s  ·  Нужен Ур.%d", info.DisplayName, info.Role, info.RequiredLevel or 1)
\ttitleLbl.Parent = row

\tlocal aoeStr = info.AoeRadius > 0 and string.format("  |  AoE: %d", info.AoeRadius) or ""
\tlocal statsLbl = Instance.new("TextLabel")
\tstatsLbl.Size = UDim2.new(1, -240, 0, 20)
\tstatsLbl.Position = UDim2.fromOffset(102, 31)
\tstatsLbl.BackgroundTransparency = 1
\tstatsLbl.TextXAlignment = Enum.TextXAlignment.Left
\tstatsLbl.TextColor3 = Color3.fromRGB(250, 204, 21)
\tstatsLbl.Font = Enum.Font.GothamSemibold
\tstatsLbl.TextSize = 12
\tstatsLbl.Text = string.format("Урон: %d  |  Дальность: %d  |  Скорость: %.1f/с%s  |  В бою: $%d", info.Damage, info.Range, info.FireRate or 1, aoeStr, info.Cost)
\tstatsLbl.Parent = row

\tlocal descLbl = Instance.new("TextLabel")
\tdescLbl.Size = UDim2.new(1, -240, 0, 34)
\tdescLbl.Position = UDim2.fromOffset(102, 52)
\tdescLbl.BackgroundTransparency = 1
\tdescLbl.TextXAlignment = Enum.TextXAlignment.Left
\tdescLbl.TextYAlignment = Enum.TextYAlignment.Top
\tdescLbl.TextColor3 = Color3.fromRGB(185, 195, 212)
\tdescLbl.Font = Enum.Font.Gotham
\tdescLbl.TextSize = 11
\tdescLbl.TextWrapped = true
\tdescLbl.Text = info.Description or ""
\tdescLbl.Parent = row

\tlocal buyBtn = Instance.new("TextButton")
\tbuyBtn.Size = UDim2.fromOffset(124, 40)
\tbuyBtn.Position = UDim2.new(1, -134, 0.5, -20)
\tbuyBtn.BackgroundColor3 = Color3.fromRGB(0, 120, 212)
\tbuyBtn.TextColor3 = Color3.new(1, 1, 1)
\tbuyBtn.Font = Enum.Font.GothamBold
\tbuyBtn.TextSize = 12
\tbuyBtn.Parent = row
\tInstance.new("UICorner", buyBtn).CornerRadius = UDim.new(0, 6)
\tshopBuyButtons[unitKey] = buyBtn

\tbuyBtn.MouseButton1Click:Connect(function()
\t\tBuyUnitEvent:FireServer(unitKey)
\tend)
end

for _, crateId in ipairs(UnitStats.CrateOrder) do
\tlocal crate = UnitStats.Crates[crateId]
\tif crate then
\t\tlocal cRow = Instance.new("Frame")
\t\tcRow.Size = UDim2.new(1, -10, 0, 122)
\t\tcRow.BackgroundColor3 = Color3.fromRGB(34, 40, 54)
\t\tcRow.Parent = crateList
\t\tInstance.new("UICorner", cRow).CornerRadius = UDim.new(0, 8)

\t\tlocal cTitle = Instance.new("TextLabel")
\t\tcTitle.Size = UDim2.new(1, -180, 0, 24)
\t\tcTitle.Position = UDim2.fromOffset(14, 10)
\t\tcTitle.BackgroundTransparency = 1
\t\tcTitle.TextXAlignment = Enum.TextXAlignment.Left
\t\tcTitle.TextColor3 = crate.Color
\t\tcTitle.Font = Enum.Font.GothamBold
\t\tcTitle.TextSize = 15
\t\tcTitle.Text = crate.DisplayName
\t\tcTitle.Parent = cRow

\t\tlocal totalW = 0
\t\tfor _, e in ipairs(crate.Pool) do totalW += e.Weight end
\t\tlocal poolStrParts = {}
\t\tfor _, e in ipairs(crate.Pool) do
\t\t\tlocal uInfo = UnitStats.Units[e.UnitName]
\t\t\tlocal pct = math.round((e.Weight / math.max(1, totalW)) * 100)
\t\t\ttable.insert(poolStrParts, string.format("%s (%d%%)", uInfo and uInfo.DisplayName or e.UnitName, pct))
\t\tend

\t\tlocal cDesc = Instance.new("TextLabel")
\t\tcDesc.Size = UDim2.new(1, -180, 0, 74)
\t\tcDesc.Position = UDim2.fromOffset(14, 36)
\t\tcDesc.BackgroundTransparency = 1
\t\tcDesc.TextXAlignment = Enum.TextXAlignment.Left
\t\tcDesc.TextYAlignment = Enum.TextYAlignment.Top
\t\tcDesc.TextWrapped = true
\t\tcDesc.TextColor3 = Color3.fromRGB(203, 213, 225)
\t\tcDesc.Font = Enum.Font.Gotham
\t\tcDesc.TextSize = 12
\t\tcDesc.Text = string.format("%s\\nШансы: %s", crate.Description, table.concat(poolStrParts, " · "))
\t\tcDesc.Parent = cRow

\t\tlocal openBtn = Instance.new("TextButton")
\t\topenBtn.Size = UDim2.fromOffset(148, 44)
\t\topenBtn.Position = UDim2.new(1, -162, 0.5, -22)
\t\topenBtn.BackgroundColor3 = Color3.fromRGB(126, 34, 206)
\t\topenBtn.TextColor3 = Color3.new(1, 1, 1)
\t\topenBtn.Font = Enum.Font.GothamBold
\t\topenBtn.TextSize = 13
\t\topenBtn.Text = string.format("Открыть (%d)", crate.CostCredits)
\t\topenBtn.Parent = cRow
\t\tInstance.new("UICorner", openBtn).CornerRadius = UDim.new(0, 8)
\t\topenBtn.MouseButton1Click:Connect(function()
\t\t\tOpenCrateEvent:FireServer(crateId)
\t\tend)
\tend
end

shopList.CanvasSize = UDim2.new(0, 0, 0, #UnitStats.Order * 106 + 12)
crateList.CanvasSize = UDim2.new(0, 0, 0, #UnitStats.CrateOrder * 134 + 12)

RunService.RenderStepped:Connect(function(dt)
\tif not shopFrame.Visible then return end
\tfor _, entry in ipairs(shopPreviewModels) do
\t\tif entry.model and entry.model.Parent then
\t\t\tentry.model:PivotTo(entry.model:GetPivot() * CFrame.Angles(0, dt * 0.9, 0))
\t\tend
\tend
end)

local waveBtn = Instance.new("TextButton")
waveBtn.Size = UDim2.fromOffset(104, 58)
waveBtn.Position = UDim2.new(1, -112, 0.5, -29)
waveBtn.BackgroundColor3 = Color3.fromRGB(22, 163, 74)
waveBtn.TextColor3 = Color3.new(1, 1, 1)
waveBtn.Font = Enum.Font.GothamBold
waveBtn.TextSize = 12
waveBtn.Text = "Старт\\nВолны"
waveBtn.Parent = dock
Instance.new("UICorner", waveBtn).CornerRadius = UDim.new(0, 6)
waveBtn.MouseButton1Click:Connect(function()
\tStartWaveEvent:FireServer()
end)

-- ========== 6. ЭКРАН ПОБЕДЫ / ПОРАЖЕНИЯ ==========
local resultFrame = Instance.new("Frame")
resultFrame.Size = UDim2.fromOffset(420, 180)
resultFrame.Position = UDim2.new(0.5, -210, 0.5, -90)
resultFrame.BackgroundColor3 = Color3.fromRGB(20, 24, 33)
resultFrame.Visible = false
resultFrame.Parent = gui
Instance.new("UICorner", resultFrame).CornerRadius = UDim.new(0, 12)

local resultTitle = Instance.new("TextLabel")
resultTitle.Size = UDim2.new(1, -24, 0, 48)
resultTitle.Position = UDim2.fromOffset(12, 18)
resultTitle.BackgroundTransparency = 1
resultTitle.TextColor3 = Color3.new(1, 1, 1)
resultTitle.Font = Enum.Font.GothamBold
resultTitle.TextSize = 20
resultTitle.Parent = resultFrame

local restartBtn = Instance.new("TextButton")
restartBtn.Size = UDim2.fromOffset(170, 42)
restartBtn.Position = UDim2.fromOffset(26, 110)
restartBtn.BackgroundColor3 = Color3.fromRGB(0, 120, 212)
restartBtn.TextColor3 = Color3.new(1, 1, 1)
restartBtn.Font = Enum.Font.GothamBold
restartBtn.TextSize = 14
restartBtn.Text = "Играть снова"
restartBtn.Parent = resultFrame
Instance.new("UICorner", restartBtn).CornerRadius = UDim.new(0, 8)
restartBtn.MouseButton1Click:Connect(function()
\tRestartMatchEvent:FireServer()
end)

local resultLobbyBtn = Instance.new("TextButton")
resultLobbyBtn.Size = UDim2.fromOffset(170, 42)
resultLobbyBtn.Position = UDim2.fromOffset(224, 110)
resultLobbyBtn.BackgroundColor3 = Color3.fromRGB(51, 65, 85)
resultLobbyBtn.TextColor3 = Color3.new(1, 1, 1)
resultLobbyBtn.Font = Enum.Font.GothamBold
resultLobbyBtn.TextSize = 14
resultLobbyBtn.Text = "В лобби"
resultLobbyBtn.Parent = resultFrame
Instance.new("UICorner", resultLobbyBtn).CornerRadius = UDim.new(0, 8)
resultLobbyBtn.MouseButton1Click:Connect(function()
\tReturnToLobbyEvent:FireServer()
end)

-- ========== 7. ОБНОВЛЕНИЕ ИНТЕРФЕЙСА ==========
task.spawn(function()
\twhile true do
\t\tlocal inArenaVal = player:FindFirstChild("InArena")
\t\tlocal inArena = (inArenaVal and inArenaVal.Value) == true
\t\tlocal ls = player:FindFirstChild("leaderstats")
\t\tlocal cash = ls and ls:FindFirstChild("Cash")
\t\tlocal credits = ls and ls:FindFirstChild("Credits")
\t\tlocal pLevelObj = player:FindFirstChild("PlayerLevel")
\t\tlocal pXpObj = player:FindFirstChild("PlayerXP")
\t\tlocal pXpNextObj = player:FindFirstChild("PlayerXPToNext")
\t\tlocal unlocked = player:FindFirstChild("UnlockedUnits")

\t\tlocal pLvl = pLevelObj and pLevelObj.Value or 1
\t\tlocal pXp = pXpObj and pXpObj.Value or 0
\t\tlocal pXpNext = pXpNextObj and pXpNextObj.Value or 160

\t\tlobbyBar.Visible = not inArena
\t\tlobbyShopBtn.Visible = not inArena
\t\tlobbyCrateBtn.Visible = not inArena
\t\thudFrame.Visible = inArena
\t\tdock.Visible = inArena
\t\tif inArena then
\t\t\tshopFrame.Visible = false
\t\tend

\t\tlocal credVal = credits and credits.Value or 0
\t\tlobbyBarText.Text = string.format("ЛОББИ · Ур.%d (%d/%d XP) · Кредиты: %d · Магазин и Кейсы внизу", pLvl, pXp, pXpNext, credVal)

\t\tlocal openSlot = 0
\t\tfor _, unitKey in ipairs(UnitStats.Order) do
\t\t\tlocal info = UnitStats.Units[unitKey]
\t\t\tlocal flag = unlocked and unlocked:FindFirstChild(unitKey)
\t\t\tlocal isOpen = (flag and flag.Value) == true
\t\t\tlocal reqLvl = info.RequiredLevel or 1
\t\t\tlocal hb = hotbarButtons[unitKey]
\t\t\tlocal sb = shopBuyButtons[unitKey]
\t\t\tif hb then
\t\t\t\thb.Visible = isOpen
\t\t\t\tif isOpen then
\t\t\t\t\topenSlot += 1
\t\t\t\t\thb.BackgroundColor3 = Color3.fromRGB(38, 43, 54)
\t\t\t\t\tlocal keyPrefix = openSlot <= 10 and string.format("[%d] ", openSlot % 10) or ""
\t\t\t\t\thb.Text = string.format("%s%s\\n$%d", keyPrefix, info.DisplayName, info.Cost)
\t\t\t\tend
\t\t\tend
\t\t\tif sb then
\t\t\t\tif isOpen then
\t\t\t\t\tsb.BackgroundColor3 = Color3.fromRGB(22, 163, 74)
\t\t\t\t\tsb.Text = "Открыт"
\t\t\t\telseif pLvl < reqLvl then
\t\t\t\t\tsb.BackgroundColor3 = Color3.fromRGB(51, 65, 85)
\t\t\t\t\tsb.Text = string.format("Нужен Ур.%d", reqLvl)
\t\t\t\telse
\t\t\t\t\tsb.BackgroundColor3 = Color3.fromRGB(0, 120, 212)
\t\t\t\t\tsb.Text = string.format("Купить (%d)", info.UnlockCost)
\t\t\t\tend
\t\t\tend
\t\tend
\t\thotbarScroll.CanvasSize = UDim2.fromOffset(math.max(100, openSlot * 112), 0)
\t\tlocal dockW = math.clamp(openSlot * 112 + 132, 240, 820)
\t\tdock.Size = UDim2.fromOffset(dockW, 74)
\t\tdock.Position = UDim2.new(0.5, -math.floor(dockW / 2), 1, -90)

\t\tif not inArena then
\t\t\tupgradeFrame.Visible = false
\t\t\tresultFrame.Visible = false
\t\t\tbossBannerLbl.Visible = false
\t\telse
\t\t\tlocal base = ReplicatedStorage:FindFirstChild("BaseHP")
\t\t\tlocal maxBase = ReplicatedStorage:FindFirstChild("MaxBaseHP")
\t\t\tlocal wave = ReplicatedStorage:FindFirstChild("WaveNumber")
\t\t\tlocal maxW = ReplicatedStorage:FindFirstChild("MaxWaves")
\t\t\tlocal resVal = ReplicatedStorage:FindFirstChild("MatchResult")
\t\t\tlocal bBanner = ReplicatedStorage:FindFirstChild("BossBanner")
\t\t\tif bBanner and bBanner.Value ~= "" then
\t\t\t\tbossBannerLbl.Visible = true
\t\t\t\tbossBannerLbl.Text = bBanner.Value
\t\t\telse
\t\t\t\tbossBannerLbl.Visible = false
\t\t\tend

\t\t\tlocal hp = base and base.Value or 100
\t\t\tlocal mHp = maxBase and maxBase.Value or 100
\t\t\tlocal ratio = math.clamp(hp / math.max(1, mHp), 0, 1)
\t\t\tbaseHpText.Text = string.format("База: %d / %d HP", hp, mHp)
\t\t\tbaseBarFill.Size = UDim2.fromScale(ratio, 1)
\t\t\tbaseBarFill.BackgroundColor3 = ratio > 0.5 and Color3.fromRGB(34, 197, 94) or (ratio > 0.25 and Color3.fromRGB(250, 204, 21) or Color3.fromRGB(239, 68, 68))

\t\t\tstatusLabel.Text = string.format("Ур.%d | Волна %d/%d | $%d | Кред %d", pLvl, wave and wave.Value or 0, maxW and maxW.Value or 15, cash and cash.Value or 0, credVal)

\t\t\tlocal sel = _G.SelectedTower
\t\t\tif sel and sel.Parent == workspace.Towers then
\t\t\t\tlocal uKey = sel:GetAttribute("UnitType")
\t\t\t\tlocal lvl = sel:GetAttribute("Level") or 1
\t\t\t\tlocal spent = sel:GetAttribute("TotalSpent") or 100
\t\t\t\tlocal buffId = sel:GetAttribute("BuffId")
\t\t\t\tlocal buff = buffId and UnitStats.Buffs[buffId] or nil
\t\t\t\tlocal buffDmg = buff and (1 + buff.DmgPct / 100) or 1
\t\t\t\tlocal buffRate = buff and (1 + buff.RatePct / 100) or 1
\t\t\t\tlocal buffRange = buff and (1 + buff.RangePct / 100) or 1
\t\t\t\tlocal stats = UnitStats.Units[uKey]
\t\t\t\tif stats then
\t\t\t\t\tupgradeFrame.Visible = true
\t\t\t\t\tlocal curDmg = math.round(stats.Damage * (1 + (lvl - 1) * 0.25) * buffDmg)
\t\t\t\t\tlocal curRng = math.round(stats.Range * (1 + (lvl - 1) * 0.06) * buffRange)
\t\t\t\t\tlocal curRate = (stats.FireRate or 1) * (1 + (lvl - 1) * 0.11) * buffRate
\t\t\t\t\tif lvl >= UnitStats.MaxLevel and buff then
\t\t\t\t\t\tupgradeInfo.Text = string.format("%s · Ур.%d/%d · Урон:%d Дальн:%d Скор:%.1f\\n⚡ БАФ #%d (%s): %s · %s", stats.DisplayName, lvl, UnitStats.MaxLevel, curDmg, curRng, curRate, buff.Id, buff.Rarity, buff.Name, buff.Summary)
\t\t\t\t\telse
\t\t\t\t\t\tupgradeInfo.Text = string.format("%s · Ур.%d/%d (На 10 ур. случайный баф из 100!)\\nУрон: %d  |  Дальность: %d  |  Скорость: %.1f/с", stats.DisplayName, lvl, UnitStats.MaxLevel, curDmg, curRng, curRate)
\t\t\t\t\tend
\t\t\t\t\tsellBtn.Text = string.format("Продать +$%d", math.round(spent * 0.65))
\t\t\t\t\tif lvl >= UnitStats.MaxLevel then
\t\t\t\t\t\tupgradeBtn.BackgroundColor3 = Color3.fromRGB(217, 119, 6)
\t\t\t\t\t\tupgradeBtn.Text = "МАКС Ур.10 ⚡"
\t\t\t\t\telse
\t\t\t\t\t\tlocal upCost = math.round(stats.Cost * 0.55 * lvl)
\t\t\t\t\t\tupgradeBtn.BackgroundColor3 = (cash and cash.Value >= upCost) and Color3.fromRGB(22, 163, 74) or Color3.fromRGB(51, 65, 85)
\t\t\t\t\t\tupgradeBtn.Text = string.format("Прокачать $%d", upCost)
\t\t\t\t\tend
\t\t\t\telse
\t\t\t\t\tupgradeFrame.Visible = false
\t\t\t\tend
\t\t\telse
\t\t\t\tupgradeFrame.Visible = false
\t\t\tend

\t\t\tif resVal and resVal.Value ~= "" then
\t\t\t\tresultFrame.Visible = true
\t\t\t\tresultTitle.Text = resVal.Value == "Victory" and "Победа! База защищена!" or "База разрушена (0 HP)"
\t\t\telse
\t\t\t\tresultFrame.Visible = false
\t\t\tend
\t\tend
\t\ttask.wait(0.15)
\tend
end)`,
  },
];
