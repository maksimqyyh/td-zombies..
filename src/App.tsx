import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpCircle,
  Award,
  Bomb,
  Bot,
  Box,
  Check,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Download,
  Eye,
  FastForward,
  Flame,
  FolderOpen,
  Gauge,
  Gift,
  Home,
  Lock,
  Maximize2,
  Monitor,
  Moon,
  Plane,
  Play,
  Power,
  Radio,
  RotateCcw,
  Shield,
  ShoppingBag,
  Smartphone,
  Snowflake,
  Sparkles,
  Sun,
  Sunset,
  Target,
  Trash2,
  Truck,
  Video,
  Volume2,
  VolumeX,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { AndroidApkModal } from './components/AndroidApkModal';
import { CrateRouletteModal } from './components/CrateRouletteModal';
import { DesktopExeModal } from './components/DesktopExeModal';
import { LoadingScreen, MainMenuOverlay } from './components/LoadingAndMenu';
import {
  MobileFpsControls,
  MobileInputState,
} from './components/MobileFpsControls';
import { RobloxStudioKitDrawer } from './components/RobloxStudioKitDrawer';
import { TowerDefenseViewport } from './components/TowerDefenseViewport';
import {
  getBuffById,
  getUpgradeCost,
  MAX_UNIT_LEVEL,
  rollRandomBuffId,
  UNIT_BUFFS_100,
} from './data/tdBuffs';
import {
  applyPlayerXp,
  CONTRACTS_DEFINITIONS,
  DEFAULT_MILITARY_UNITS,
  GAME_MODES,
  getXpForNextLevel,
  rollCrateDrop,
  UNIT_CRATES,
} from './data/tdUnitsAndLuau';
import { generateUnitPortraits } from './three/unitThumbnails';
import {
  AbilityId,
  CameraViewMode,
  CrateDefinition,
  CrateDropResult,
  GameModeId,
  GraphicsQuality,
  PlacedTower,
  RoadTrapType,
  TargetPriority,
  TdHudState,
  TimeOfDay,
  UnitDefinition,
  UnitTypeId,
} from './types/td';
import { buildTowerDefenseRbxlx } from './utils/rbxlxBuilder';
import { playStudioSound, unlockStudioAudio } from './utils/studioAudio';

const TD_SAVE_KEY = 'td_military_vs_zombies_v1';

interface ContractProgressState {
  kills: number;
  towersPlaced: number;
  maxTowerLevel: number;
  wavesCleared: number;
  cratesOpened: number;
  claimedIds: string[];
}

interface SavedProfileData {
  playerLevel: number;
  playerXp: number;
  lobbyCredits: number;
  totalKills?: number;
  unlockedUnits: UnitTypeId[];
  timeOfDay: TimeOfDay;
  graphicsQuality?: GraphicsQuality;
  contractStats: ContractProgressState;
}

const DEFAULT_CONTRACTS_STATE: ContractProgressState = {
  kills: 0,
  towersPlaced: 0,
  maxTowerLevel: 1,
  wavesCleared: 0,
  cratesOpened: 0,
  claimedIds: [],
};

function sanitizeSavedProfile(
  parsed: Partial<SavedProfileData> | null | undefined
): SavedProfileData {
  const fallback: SavedProfileData = {
    playerLevel: 1,
    playerXp: 0,
    lobbyCredits: 0,
    totalKills: 0,
    unlockedUnits: ['pistol'],
    timeOfDay: 'day',
    graphicsQuality: 'balanced',
    contractStats: { ...DEFAULT_CONTRACTS_STATE },
  };
  if (!parsed || typeof parsed !== 'object') return fallback;
  const unlocked = Array.isArray(parsed.unlockedUnits)
    ? Array.from(new Set<UnitTypeId>(['pistol', ...parsed.unlockedUnits]))
    : ['pistol' as UnitTypeId];
  const tod: TimeOfDay =
    parsed.timeOfDay === 'sunset' || parsed.timeOfDay === 'night'
      ? parsed.timeOfDay
      : 'day';
  const gq: GraphicsQuality =
    parsed.graphicsQuality === 'turbo' ? 'turbo' : 'balanced';
  const cs = parsed.contractStats;
  const killsSaved = Math.max(0, Number(cs?.kills) || 0);
  return {
    playerLevel: Math.max(1, Number(parsed.playerLevel) || 1),
    playerXp: Math.max(0, Number(parsed.playerXp) || 0),
    lobbyCredits: Math.max(0, Number(parsed.lobbyCredits) || 0),
    totalKills: Math.max(killsSaved, Number(parsed.totalKills) || 0),
    unlockedUnits: unlocked,
    timeOfDay: tod,
    graphicsQuality: gq,
    contractStats: {
      kills: killsSaved,
      towersPlaced: Math.max(0, Number(cs?.towersPlaced) || 0),
      maxTowerLevel: Math.max(1, Number(cs?.maxTowerLevel) || 1),
      wavesCleared: Math.max(0, Number(cs?.wavesCleared) || 0),
      cratesOpened: Math.max(0, Number(cs?.cratesOpened) || 0),
      claimedIds: Array.isArray(cs?.claimedIds) ? cs.claimedIds : [],
    },
  };
}

function loadSavedProfile(): SavedProfileData {
  try {
    const raw = window.localStorage.getItem(TD_SAVE_KEY);
    if (!raw) return sanitizeSavedProfile(null);
    return sanitizeSavedProfile(JSON.parse(raw) as Partial<SavedProfileData>);
  } catch {
    return sanitizeSavedProfile(null);
  }
}

const ABILITY_META: Record<
  AbilityId,
  { keyLabel: string; nameRu: string; cost: number; cooldown: number; descRu: string }
> = {
  airstrike: {
    keyLabel: 'Z',
    nameRu: 'Авиаудар',
    cost: 180,
    cooldown: 35,
    descRu: 'Бомбардировка передовых зомби (320 AoE урона)',
  },
  cryoStorm: {
    keyLabel: 'X',
    nameRu: 'Крио-шторм',
    cost: 120,
    cooldown: 28,
    descRu: 'Замораживает всех зомби на 4.5с (-45 HP)',
  },
  repairBase: {
    keyLabel: 'C',
    nameRu: 'Ремонт HQ',
    cost: 150,
    cooldown: 32,
    descRu: 'Восстанавливает +25 HP Базы HQ',
  },
};

const TRAP_META: Record<
  RoadTrapType,
  { nameRu: string; cost: number; descRu: string }
> = {
  mine: {
    nameRu: 'Мина',
    cost: 85,
    descRu: 'Ставится на дорогу: взрыв 260 AoE урона при наезде зомби',
  },
  barricade: {
    nameRu: 'Баррикада',
    cost: 110,
    descRu: 'Ставится на дорогу: замедляет зомби на 52% на 35с',
  },
};

const PRIORITY_OPTIONS: { id: TargetPriority; label: string }[] = [
  { id: 'first', label: 'Первый' },
  { id: 'strongest', label: 'Крепкий' },
  { id: 'closest', label: 'Ближний' },
];

const TIME_OF_DAY_META: Record<TimeOfDay, { label: string; next: TimeOfDay }> = {
  day: { label: 'День', next: 'sunset' },
  sunset: { label: 'Закат', next: 'night' },
  night: { label: 'Ночь', next: 'day' },
};

const INITIAL_TOWERS: PlacedTower[] = [
  {
    id: 'starter-pistol',
    unitId: 'pistol',
    x: -19,
    z: -16,
    level: 1,
    totalSpent: 100,
    kills: 0,
  },
];

function createInitialHud(
  modeId: GameModeId,
  lobbyCredits = 0,
  playerLevel = 1,
  playerXp = 0,
  totalKills = 0
): TdHudState {
  const mode = GAME_MODES.find((m) => m.id === modeId) ?? GAME_MODES[1];
  return {
    modeId: mode.id,
    cash: mode.startCash,
    lobbyCredits,
    totalKills,
    playerLevel,
    playerXp,
    playerXpToNext: getXpForNextLevel(playerLevel),
    baseHp: 100,
    maxBaseHp: 100,
    wave: 0,
    maxWaves: mode.maxWaves,
    waveActive: false,
    zombiesRemaining: 0,
    gameOver: false,
    victory: false,
    speedMultiplier: 1,
    autoWave: false,
  };
}

let towerUid = 10;

function getUnitIcon(id: UnitTypeId) {
  switch (id) {
    case 'pistol':
      return <Crosshair className="w-4 h-4 text-slate-300 shrink-0" />;
    case 'rifle':
    case 'smg':
    case 'commando':
      return <Target className="w-4 h-4 text-sky-400 shrink-0" />;
    case 'shotgun':
      return <Flame className="w-4 h-4 text-amber-400 shrink-0" />;
    case 'flamethrower':
      return <Flame className="w-4 h-4 text-orange-400 shrink-0" />;
    case 'cryo':
      return <Snowflake className="w-4 h-4 text-sky-300 shrink-0" />;
    case 'grenadier':
    case 'mortar':
      return <Bomb className="w-4 h-4 text-amber-500 shrink-0" />;
    case 'sniper':
    case 'railgun':
      return <Crosshair className="w-4 h-4 text-yellow-400 shrink-0" />;
    case 'tesla':
      return <Zap className="w-4 h-4 text-cyan-300 shrink-0" />;
    case 'fpv':
      return <Radio className="w-4 h-4 text-cyan-400 shrink-0" />;
    case 'antiair':
      return <Shield className="w-4 h-4 text-lime-400 shrink-0" />;
    case 'pickup':
    case 'apc':
      return <Truck className="w-4 h-4 text-yellow-500 shrink-0" />;
    case 'robot':
      return <Bot className="w-4 h-4 text-rose-400 shrink-0" />;
    case 'minigun':
    default:
      return <Zap className="w-4 h-4 text-red-400 shrink-0" />;
  }
}

export default function App() {
  const [initialSave] = useState<SavedProfileData>(() => loadSavedProfile());
  const [appPhase, setAppPhase] = useState<'loading' | 'menu' | 'playing'>(
    'loading'
  );
  const [screen, setScreen] = useState<'lobby' | 'arena'>('lobby');
  const [units, setUnits] = useState<UnitDefinition[]>(() =>
    DEFAULT_MILITARY_UNITS.map((u) => ({ ...u }))
  );
  const [unlockedUnits, setUnlockedUnits] = useState<UnitTypeId[]>(
    () => initialSave.unlockedUnits
  );
  const [towers, setTowers] = useState<PlacedTower[]>(INITIAL_TOWERS);
  const [placingUnitId, setPlacingUnitId] = useState<UnitTypeId | null>(null);
  const [placingTrap, setPlacingTrap] = useState<RoadTrapType | null>(null);
  const [selectedTowerId, setSelectedTowerId] = useState<string | null>(null);
  const [hudState, setHudState] = useState<TdHudState>(() =>
    createInitialHud(
      'normal',
      initialSave.lobbyCredits,
      initialSave.playerLevel,
      initialSave.playerXp,
      initialSave.totalKills ?? 0
    )
  );
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(
    () => initialSave.timeOfDay
  );
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>(
    () => initialSave.graphicsQuality ?? 'balanced'
  );
  const [viewMode, setViewMode] = useState<CameraViewMode>('orbit');
  const [pointerLocked, setPointerLocked] = useState(false);
  const [muted, setMuted] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [shopTab, setShopTab] = useState<
    'units' | 'cases' | 'buffs' | 'contracts'
  >('units');
  const [crateResult, setCrateResult] = useState<CrateDropResult | null>(null);
  const [crateSpin, setCrateSpin] = useState<{
    seq: number;
    crate: CrateDefinition;
    drop: CrateDropResult;
    finalized: boolean;
  } | null>(null);
  const [kitOpen, setKitOpen] = useState(false);
  const [desktopModalOpen, setDesktopModalOpen] = useState(false);
  const [apkModalOpen, setApkModalOpen] = useState(false);
  const [touchModeOverride, setTouchModeOverride] = useState<boolean | null>(
    null
  );
  const [isTouchViewport, setIsTouchViewport] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(pointer: coarse)').matches ||
        window.innerWidth < 900
      : false
  );
  const mobileInputRef = useRef<MobileInputState>({
    moveX: 0,
    moveY: 0,
    lookDeltaX: 0,
    lookDeltaY: 0,
    firing: false,
    jumpQueued: false,
  });
  const [startWaveSignal, setStartWaveSignal] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [abilitySignal, setAbilitySignal] = useState<{
    id: AbilityId;
    seq: number;
  } | null>(null);
  const [abilityCooldowns, setAbilityCooldowns] = useState<
    Record<AbilityId, number>
  >({
    airstrike: 0,
    cryoStorm: 0,
    repairBase: 0,
  });
  const [notifyBanner, setNotifyBanner] = useState<string | null>(null);
  const [contractStats, setContractStats] = useState<ContractProgressState>(
    () => initialSave.contractStats
  );

  const pushNotify = useCallback((msg: string) => {
    setNotifyBanner(msg);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const update = () => {
      setIsTouchViewport(mq.matches || window.innerWidth < 900);
    };
    update();
    window.addEventListener('resize', update);
    mq.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('resize', update);
      mq.removeEventListener?.('change', update);
    };
  }, []);

  useEffect(() => {
    if (isTouchViewport && viewMode === 'fps') {
      setDockCollapsed(true);
    }
  }, [isTouchViewport, viewMode, screen]);

  useEffect(() => {
    if (!notifyBanner) return;
    const t = setTimeout(() => setNotifyBanner(null), 3500);
    return () => clearTimeout(t);
  }, [notifyBanner]);

  const lastKillHundredRef = useRef<number>(
    Math.floor((initialSave.totalKills ?? 0) / 100)
  );

  useEffect(() => {
    const kills = hudState.totalKills ?? 0;
    const hundredMilestone = Math.floor(kills / 100);
    if (hundredMilestone > lastKillHundredRef.current) {
      lastKillHundredRef.current = hundredMilestone;
      playStudioSound('levelUp', muted);
      pushNotify(`🏆 Уничтожено ${kills} зомби! Награда: +50 кредитов!`);
    }
  }, [hudState.totalKills, muted, pushNotify]);

  const desktopSaveHydratedRef = useRef<boolean>(
    !window.desktopApp?.isDesktop
  );

  useEffect(() => {
    if (!window.desktopApp?.isDesktop || !window.desktopApp.loadSave) {
      desktopSaveHydratedRef.current = true;
      return;
    }
    let cancelled = false;
    void window.desktopApp
      .loadSave()
      .then((diskRaw) => {
        if (cancelled) return;
        if (diskRaw) {
          const diskSave = sanitizeSavedProfile(
            diskRaw as Partial<SavedProfileData>
          );
          const diskScore =
            (diskSave.totalKills ?? 0) +
            diskSave.playerLevel * 100 +
            diskSave.unlockedUnits.length * 50;
          const localScore =
            (initialSave.totalKills ?? 0) +
            initialSave.playerLevel * 100 +
            initialSave.unlockedUnits.length * 50;
          if (diskScore >= localScore) {
            lastKillHundredRef.current = Math.floor(
              (diskSave.totalKills ?? 0) / 100
            );
            setUnlockedUnits(diskSave.unlockedUnits);
            setTimeOfDay(diskSave.timeOfDay);
            setGraphicsQuality(diskSave.graphicsQuality ?? 'balanced');
            setContractStats(diskSave.contractStats);
            setHudState((prev) => ({
              ...prev,
              playerLevel: diskSave.playerLevel,
              playerXp: diskSave.playerXp,
              playerXpToNext: getXpForNextLevel(diskSave.playerLevel),
              lobbyCredits: diskSave.lobbyCredits,
              totalKills: diskSave.totalKills ?? 0,
            }));
          }
        }
      })
      .finally(() => {
        desktopSaveHydratedRef.current = true;
      });
    return () => {
      cancelled = true;
    };
  }, [initialSave]);

  const latestPayloadRef = useRef<SavedProfileData>({
    playerLevel: initialSave.playerLevel,
    playerXp: initialSave.playerXp,
    lobbyCredits: initialSave.lobbyCredits,
    totalKills: initialSave.totalKills ?? 0,
    unlockedUnits: initialSave.unlockedUnits,
    timeOfDay: initialSave.timeOfDay,
    graphicsQuality: initialSave.graphicsQuality ?? 'balanced',
    contractStats: initialSave.contractStats,
  });

  useEffect(() => {
    const payload: SavedProfileData = {
      playerLevel: hudState.playerLevel ?? 1,
      playerXp: hudState.playerXp ?? 0,
      lobbyCredits: hudState.lobbyCredits,
      totalKills: hudState.totalKills ?? 0,
      unlockedUnits,
      timeOfDay,
      graphicsQuality,
      contractStats,
    };
    latestPayloadRef.current = payload;

    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(TD_SAVE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage quota errors
      }
      if (desktopSaveHydratedRef.current && window.desktopApp?.writeSave) {
        void window.desktopApp.writeSave(
          payload as unknown as Record<string, unknown>
        );
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [
    hudState.playerLevel,
    hudState.playerXp,
    hudState.lobbyCredits,
    hudState.totalKills,
    unlockedUnits,
    timeOfDay,
    graphicsQuality,
    contractStats,
  ]);

  useEffect(() => {
    const flushOnExit = () => {
      try {
        window.localStorage.setItem(
          TD_SAVE_KEY,
          JSON.stringify(latestPayloadRef.current)
        );
      } catch {
        // Ignore storage errors
      }
      if (desktopSaveHydratedRef.current && window.desktopApp?.writeSave) {
        void window.desktopApp.writeSave(
          latestPayloadRef.current as unknown as Record<string, unknown>
        );
      }
    };
    window.addEventListener('beforeunload', flushOnExit);
    return () => window.removeEventListener('beforeunload', flushOnExit);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setAbilityCooldowns((prev) => {
        if (
          prev.airstrike <= 0 &&
          prev.cryoStorm <= 0 &&
          prev.repairBase <= 0
        ) {
          return prev;
        }
        return {
          airstrike: Math.max(0, prev.airstrike - 1),
          cryoStorm: Math.max(0, prev.cryoStorm - 1),
          repairBase: Math.max(0, prev.repairBase - 1),
        };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const unitPortraits = useMemo(
    () => generateUnitPortraits(DEFAULT_MILITARY_UNITS),
    []
  );

  const selectedTower = useMemo(
    () => towers.find((t) => t.id === selectedTowerId) ?? null,
    [towers, selectedTowerId]
  );

  const selectedTowerUnit = useMemo(
    () =>
      selectedTower
        ? units.find((u) => u.id === selectedTower.unitId) ?? null
        : null,
    [selectedTower, units]
  );

  const selectedTowerBuff = useMemo(
    () => getBuffById(selectedTower?.buffId),
    [selectedTower?.buffId]
  );

  const currentModeDef = useMemo(
    () => GAME_MODES.find((m) => m.id === hudState.modeId) ?? GAME_MODES[1],
    [hudState.modeId]
  );

  const arenaUnits = useMemo(
    () => units.filter((u) => unlockedUnits.includes(u.id)),
    [units, unlockedUnits]
  );

  const claimableContractsCount = useMemo(
    () =>
      CONTRACTS_DEFINITIONS.filter((c) => {
        if (contractStats.claimedIds.includes(c.id)) return false;
        return contractStats[c.metric] >= c.target;
      }).length,
    [contractStats]
  );

  const handleEnterMode = useCallback((modeId: GameModeId) => {
    setTowers(INITIAL_TOWERS);
    setHudState((prev) =>
      createInitialHud(
        modeId,
        prev.lobbyCredits,
        prev.playerLevel ?? 1,
        prev.playerXp ?? 0,
        prev.totalKills ?? 0
      )
    );
    setPlacingUnitId(null);
    setPlacingTrap(null);
    setSelectedTowerId(null);
    setAbilityCooldowns({ airstrike: 0, cryoStorm: 0, repairBase: 0 });
    setShopOpen(false);
    setResetSignal((n) => n + 1);
    setScreen('arena');
  }, []);

  const handleReturnToLobby = useCallback(() => {
    setPlacingUnitId(null);
    setPlacingTrap(null);
    setSelectedTowerId(null);
    setShopOpen(false);
    setResetSignal((n) => n + 1);
    setScreen('lobby');
  }, []);

  const handleUnlockUnit = useCallback(
    (unit: UnitDefinition) => {
      if (unlockedUnits.includes(unit.id)) return;
      const playerLevel = hudState.playerLevel ?? 1;
      if (playerLevel < (unit.requiredLevel ?? 1)) return;
      if (hudState.lobbyCredits >= unit.unlockCost) {
        setHudState((prev) => ({
          ...prev,
          lobbyCredits: prev.lobbyCredits - unit.unlockCost,
        }));
        setUnlockedUnits((prev) => [...prev, unit.id]);
        playStudioSound('cash', muted);
        return;
      }
      if (screen === 'arena' && hudState.cash >= unit.unlockCost) {
        setHudState((prev) => ({ ...prev, cash: prev.cash - unit.unlockCost }));
        setUnlockedUnits((prev) => [...prev, unit.id]);
        playStudioSound('cash', muted);
      }
    },
    [unlockedUnits, hudState.playerLevel, hudState.lobbyCredits, hudState.cash, screen, muted]
  );

  const handleOpenCrate = useCallback(
    (crate: CrateDefinition) => {
      if (crateSpin && !crateSpin.finalized) return;
      const useCredits = hudState.lobbyCredits >= crate.costCredits;
      const useCash =
        !useCredits && screen === 'arena' && hudState.cash >= crate.costCredits;
      if (!useCredits && !useCash) return;

      const drop = rollCrateDrop(crate.id, units, unlockedUnits);
      if (!drop) return;

      setHudState((prev) => ({
        ...prev,
        lobbyCredits: useCredits
          ? prev.lobbyCredits - crate.costCredits
          : prev.lobbyCredits,
        cash: useCash ? prev.cash - crate.costCredits : prev.cash,
      }));

      setCrateSpin((prev) => ({
        seq: (prev?.seq ?? 0) + 1,
        crate,
        drop,
        finalized: false,
      }));
    },
    [
      crateSpin,
      hudState.lobbyCredits,
      hudState.cash,
      screen,
      units,
      unlockedUnits,
    ]
  );

  const finalizedSpinSeqRef = useRef<number>(0);

  const handleCompleteCrateSpin = useCallback(() => {
    if (!crateSpin || crateSpin.finalized) return;
    if (finalizedSpinSeqRef.current === crateSpin.seq) return;
    finalizedSpinSeqRef.current = crateSpin.seq;

    const { drop } = crateSpin;
    if (!drop.isDuplicate) {
      setUnlockedUnits((prev) =>
        prev.includes(drop.unit.id) ? prev : [...prev, drop.unit.id]
      );
    }

    const curXpRes = applyPlayerXp(
      hudState.playerLevel ?? 1,
      hudState.playerXp ?? 0,
      drop.bonusXp
    );

    setHudState((prev) => {
      const xpRes = applyPlayerXp(
        prev.playerLevel ?? 1,
        prev.playerXp ?? 0,
        drop.bonusXp
      );
      return {
        ...prev,
        lobbyCredits: prev.lobbyCredits + drop.bonusCredits,
        playerLevel: xpRes.level,
        playerXp: xpRes.xp,
        playerXpToNext: xpRes.xpToNext,
      };
    });

    setContractStats((prev) => ({
      ...prev,
      cratesOpened: prev.cratesOpened + 1,
    }));
    setCrateResult(drop);
    setCrateSpin((prev) => (prev ? { ...prev, finalized: true } : prev));
    playStudioSound(curXpRes.leveledUp ? 'levelUp' : 'crateOpen', muted);
  }, [crateSpin, hudState.playerLevel, hudState.playerXp, muted]);

  const handlePlaceTower = useCallback(
    (unitId: UnitTypeId, x: number, z: number) => {
      if (!unlockedUnits.includes(unitId)) return;
      const unit = units.find((u) => u.id === unitId);
      if (!unit) return;

      setHudState((prev) => {
        if (prev.cash < unit.cost) return prev;
        return { ...prev, cash: prev.cash - unit.cost };
      });

      towerUid += 1;
      const newTower: PlacedTower = {
        id: `tower-${towerUid}`,
        unitId,
        x,
        z,
        level: 1,
        totalSpent: unit.cost,
        kills: 0,
        targetPriority: 'first',
      };
      setTowers((prev) => [...prev, newTower]);
      setContractStats((prev) => ({
        ...prev,
        towersPlaced: prev.towersPlaced + 1,
      }));
      setPlacingUnitId(null);
      setPlacingTrap(null);
      setSelectedTowerId(newTower.id);
    },
    [units, unlockedUnits]
  );

  const handlePlaceTrap = useCallback(
    (trapType: RoadTrapType) => {
      const cost = TRAP_META[trapType].cost;
      setHudState((prev) => {
        if (prev.cash < cost) return prev;
        return { ...prev, cash: prev.cash - cost };
      });
      setPlacingTrap(null);
      pushNotify(
        trapType === 'mine'
          ? '💣 Противозомби-мина установлена на дорогу!'
          : '🚧 Баррикада установлена на дорогу!'
      );
    },
    [pushNotify]
  );

  const handleTriggerAbility = useCallback(
    (id: AbilityId) => {
      if (screen !== 'arena' || hudState.gameOver || hudState.victory) return;
      const meta = ABILITY_META[id];
      if (abilityCooldowns[id] > 0 || hudState.cash < meta.cost) return;
      if (id === 'repairBase' && hudState.baseHp >= hudState.maxBaseHp) {
        pushNotify('База HQ уже имеет полное здоровье!');
        return;
      }
      setHudState((prev) => ({ ...prev, cash: prev.cash - meta.cost }));
      setAbilityCooldowns((prev) => ({ ...prev, [id]: meta.cooldown }));
      setAbilitySignal((prev) => ({ id, seq: (prev?.seq ?? 0) + 1 }));
    },
    [
      screen,
      hudState.gameOver,
      hudState.victory,
      hudState.cash,
      hudState.baseHp,
      hudState.maxBaseHp,
      abilityCooldowns,
      pushNotify,
    ]
  );

  const handleUpgradeTower = useCallback(() => {
    if (
      !selectedTower ||
      !selectedTowerUnit ||
      selectedTower.level >= MAX_UNIT_LEVEL
    )
      return;
    const upgradeCost = getUpgradeCost(
      selectedTowerUnit.cost,
      selectedTower.level
    );
    if (hudState.cash < upgradeCost) return;

    playStudioSound('upgrade', muted);
    setHudState((prev) => ({ ...prev, cash: prev.cash - upgradeCost }));
    const nextLvl = selectedTower.level + 1;
    setTowers((prev) =>
      prev.map((t) =>
        t.id === selectedTower.id
          ? {
              ...t,
              level: nextLvl,
              totalSpent: t.totalSpent + upgradeCost,
              buffId:
                nextLvl >= MAX_UNIT_LEVEL && !t.buffId
                  ? rollRandomBuffId()
                  : t.buffId,
            }
          : t
      )
    );
    setContractStats((prev) => ({
      ...prev,
      maxTowerLevel: Math.max(prev.maxTowerLevel, nextLvl),
    }));
  }, [selectedTower, selectedTowerUnit, hudState.cash, muted]);

  const handleSetTowerPriority = useCallback(
    (priority: TargetPriority) => {
      if (!selectedTower) return;
      setTowers((prev) =>
        prev.map((t) =>
          t.id === selectedTower.id ? { ...t, targetPriority: priority } : t
        )
      );
    },
    [selectedTower]
  );

  const handleSellTower = useCallback(() => {
    if (!selectedTower) return;
    const refund = Math.round(selectedTower.totalSpent * 0.65);
    setHudState((prev) => ({ ...prev, cash: prev.cash + refund }));
    setTowers((prev) => prev.filter((t) => t.id !== selectedTower.id));
    setSelectedTowerId(null);
  }, [selectedTower]);

  const handleTowerKill = useCallback(
    (killsByTower: Record<string, number>) => {
      let totalAdded = 0;
      for (const k of Object.values(killsByTower)) {
        totalAdded += k;
      }
      if (totalAdded <= 0) return;
      setTowers((prev) =>
        prev.map((t) => {
          const add = killsByTower[t.id];
          return add ? { ...t, kills: t.kills + add } : t;
        })
      );
      setContractStats((prev) => ({
        ...prev,
        kills: prev.kills + totalAdded,
      }));
    },
    []
  );

  const handleWaveCleared = useCallback(() => {
    setContractStats((prev) => ({
      ...prev,
      wavesCleared: prev.wavesCleared + 1,
    }));
  }, []);

  const handleClaimContract = useCallback(
    (contractId: string) => {
      const def = CONTRACTS_DEFINITIONS.find((c) => c.id === contractId);
      if (!def || contractStats.claimedIds.includes(contractId)) return;
      if (contractStats[def.metric] < def.target) return;

      let leveled = false;
      setHudState((prev) => {
        const xpRes = applyPlayerXp(
          prev.playerLevel ?? 1,
          prev.playerXp ?? 0,
          def.rewardXp
        );
        leveled = xpRes.leveledUp;
        return {
          ...prev,
          lobbyCredits: prev.lobbyCredits + def.rewardCredits,
          playerLevel: xpRes.level,
          playerXp: xpRes.xp,
          playerXpToNext: xpRes.xpToNext,
        };
      });
      setContractStats((prev) => ({
        ...prev,
        claimedIds: [...prev.claimedIds, contractId],
      }));
      playStudioSound(leveled ? 'levelUp' : 'cash', muted);
      pushNotify(
        `🏅 Контракт выполнен! +${def.rewardCredits} кред. и +${def.rewardXp} XP!`
      );
    },
    [contractStats, muted, pushNotify]
  );

  const handleResetGame = useCallback(() => {
    setTowers(INITIAL_TOWERS);
    setHudState((prev) =>
      createInitialHud(
        prev.modeId,
        prev.lobbyCredits,
        prev.playerLevel ?? 1,
        prev.playerXp ?? 0,
        prev.totalKills ?? 0
      )
    );
    setPlacingUnitId(null);
    setPlacingTrap(null);
    setSelectedTowerId(null);
    setAbilityCooldowns({ airstrike: 0, cryoStorm: 0, repairBase: 0 });
    setResetSignal((n) => n + 1);
  }, []);

  const handleDownloadRbxlx = useCallback(() => {
    const xml = buildTowerDefenseRbxlx(units);
    const blob = new Blob([xml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'TowerDefense_MilitaryVsZombies.rbxlx';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [units]);

  useEffect(() => {
    if (
      screen === 'arena' &&
      hudState.autoWave &&
      !hudState.waveActive &&
      !hudState.gameOver &&
      !hudState.victory &&
      hudState.wave > 0 &&
      hudState.wave < hudState.maxWaves
    ) {
      const timer = setTimeout(() => {
        setStartWaveSignal((n) => n + 1);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [
    screen,
    hudState.autoWave,
    hudState.waveActive,
    hudState.gameOver,
    hudState.victory,
    hudState.wave,
    hudState.maxWaves,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (appPhase !== 'playing') return;

      if (
        e.code === 'KeyV' &&
        !kitOpen &&
        !shopOpen &&
        !desktopModalOpen &&
        !apkModalOpen
      ) {
        e.preventDefault();
        setViewMode((prev) => (prev === 'orbit' ? 'fps' : 'orbit'));
        return;
      }

      if (e.key === 'Escape' && (desktopModalOpen || apkModalOpen)) {
        setDesktopModalOpen(false);
        setApkModalOpen(false);
        return;
      }

      if (screen !== 'arena') return;

      const idx = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].indexOf(e.key);
      if (idx !== -1) {
        const u = arenaUnits[idx];
        if (u && hudState.cash >= u.cost) {
          setSelectedTowerId(null);
          setPlacingTrap(null);
          setPlacingUnitId(u.id);
        }
      } else if (e.key.toLowerCase() === 'z') {
        handleTriggerAbility('airstrike');
      } else if (e.key.toLowerCase() === 'x') {
        handleTriggerAbility('cryoStorm');
      } else if (e.key.toLowerCase() === 'c') {
        handleTriggerAbility('repairBase');
      } else if (e.key === 'Escape' || e.key.toLowerCase() === 'q') {
        setPlacingUnitId(null);
        setPlacingTrap(null);
        setSelectedTowerId(null);
        setShopOpen(false);
      } else if (
        e.key === ' ' &&
        viewMode !== 'fps' &&
        !hudState.waveActive &&
        !kitOpen &&
        !shopOpen &&
        !desktopModalOpen
      ) {
        e.preventDefault();
        setStartWaveSignal((n) => n + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    appPhase,
    screen,
    viewMode,
    arenaUnits,
    hudState.cash,
    hudState.waveActive,
    kitOpen,
    shopOpen,
    desktopModalOpen,
    apkModalOpen,
    handleTriggerAbility,
  ]);

  const baseHpPercent = Math.max(
    0,
    Math.min(100, Math.round((hudState.baseHp / hudState.maxBaseHp) * 100))
  );

  const showTouchControls = touchModeOverride ?? isTouchViewport;

  return (
    <div className="flex flex-col w-screen h-[100dvh] bg-[#141720] text-[#eef0f4] overflow-hidden">
      {/* Top Bar Contract: compact & non-overflowing on mobile phones */}
      <header className="h-12 px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-8 bg-[#1b1f2a] border-b border-white/10 shrink-0 z-30">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src="/icon.svg"
            alt="TD Zombies"
            className="w-6 h-6 rounded border border-amber-400/40 shrink-0"
          />
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              unlockStudioAudio();
              playStudioSound('uiClick', muted);
              setAppPhase('menu');
            }}
            className="text-xs sm:text-base font-bold tracking-tight text-white whitespace-nowrap truncate"
          >
            <span className="sm:hidden">TD Zombies</span>
            <span className="hidden sm:inline">
              Tower Defense · Военные vs Зомби
            </span>
          </a>
        </div>

        <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-slate-300">
          <button
            type="button"
            onClick={() => setAppPhase('menu')}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Меню
          </button>
          <button
            type="button"
            onClick={handleReturnToLobby}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Лобби и режимы
          </button>
          {screen === 'lobby' && (
            <button
              type="button"
              onClick={() => setShopOpen(true)}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Магазин юнитов
            </button>
          )}
          <button
            type="button"
            onClick={() => setKitOpen(true)}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Скрипты для Roblox Studio
          </button>
          <button
            type="button"
            onClick={handleResetGame}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Начать заново
          </button>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              unlockStudioAudio();
              playStudioSound('uiClick', muted);
              setAppPhase('menu');
            }}
            className="lg:hidden flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#252b3b] hover:bg-[#31384c] text-[11px] font-semibold text-slate-100 whitespace-nowrap shrink-0"
          >
            <Home className="w-3.5 h-3.5 text-amber-300" />
            <span>Меню</span>
          </button>

          {!window.desktopApp?.isDesktop && (
            <button
              type="button"
              onClick={() => {
                unlockStudioAudio();
                playStudioSound('uiClick', muted);
                setApkModalOpen(true);
              }}
              className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-[11px] sm:text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>APK</span>
            </button>
          )}

          {window.desktopApp?.isDesktop ? (
            <>
              <button
                type="button"
                onClick={() => void window.desktopApp?.toggleFullscreen()}
                title="Переключить полноэкранный режим (F11)"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#252b3b] hover:bg-[#31384c] text-xs font-semibold text-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                <Maximize2 className="w-3.5 h-3.5 text-sky-400" />
                <span>Экран (F11)</span>
              </button>
              <button
                type="button"
                onClick={() => void window.desktopApp?.openSaveFolder()}
                title="Открыть папку с сохранениями на ПК"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#252b3b] hover:bg-[#31384c] text-xs font-semibold text-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
                <span>Сохранения</span>
              </button>
              <button
                type="button"
                onClick={() => window.desktopApp?.quitApp()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-rose-600/80 hover:bg-rose-500 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              >
                <Power className="w-3.5 h-3.5" />
                <span>Выход</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setDesktopModalOpen(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#252b3b] hover:bg-[#31384c] text-xs font-semibold text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Monitor className="w-3.5 h-3.5 text-emerald-400" />
              <span>ПК (.exe)</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadRbxlx}
            className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-[#0078d4] hover:bg-[#0086ed] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>.rbxlx для Roblox</span>
          </button>
        </div>
      </header>

      {/* Main 3D Viewport */}
      <main className="relative flex-1 min-h-0">
        <TowerDefenseViewport
          screen={screen}
          viewMode={viewMode}
          units={units}
          towers={towers}
          placingUnitId={screen === 'arena' ? placingUnitId : null}
          placingTrap={screen === 'arena' ? placingTrap : null}
          selectedTowerId={screen === 'arena' ? selectedTowerId : null}
          hudState={hudState}
          timeOfDay={timeOfDay}
          graphicsQuality={graphicsQuality}
          muted={muted}
          startWaveSignal={startWaveSignal}
          resetSignal={resetSignal}
          abilitySignal={abilitySignal}
          mobileInputRef={mobileInputRef}
          onPlaceTower={handlePlaceTower}
          onPlaceTrap={handlePlaceTrap}
          onSelectTower={(id) => {
            setPlacingUnitId(null);
            setPlacingTrap(null);
            setSelectedTowerId(id);
          }}
          onTowerKill={handleTowerKill}
          onWaveCleared={handleWaveCleared}
          onNotify={pushNotify}
          onSelectLobbyMode={handleEnterMode}
          onOpenShop={() => setShopOpen(true)}
          onPointerLockChange={setPointerLocked}
          onHudUpdate={(patchOrFn) => {
            if (typeof patchOrFn === 'function') {
              setHudState(patchOrFn);
            } else {
              setHudState((prev) => ({ ...prev, ...patchOrFn }));
            }
          }}
        />

        {appPhase === 'playing' &&
          viewMode === 'fps' &&
          !shopOpen &&
          !kitOpen &&
          !desktopModalOpen &&
          !apkModalOpen &&
          !hudState.gameOver &&
          !hudState.victory && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30"
              >
                <div className="relative w-7 h-7 flex items-center justify-center">
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-0.5 bg-amber-300 shadow-[0_0_4px_rgba(0,0,0,0.9)]" />
                  <span className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-0.5 bg-amber-300 shadow-[0_0_4px_rgba(0,0,0,0.9)]" />
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-2 bg-amber-300 shadow-[0_0_4px_rgba(0,0,0,0.9)]" />
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0.5 h-2 bg-amber-300 shadow-[0_0_4px_rgba(0,0,0,0.9)]" />
                  <span className="w-1 h-1 rounded-full bg-red-500" />
                </div>
              </div>

              <div className="pointer-events-none hidden md:block absolute top-16 left-3 z-20 px-3 py-1.5 rounded-md bg-[#161a24]/92 border border-amber-400/40 text-[11px] text-slate-200 shadow-lg">
                <span className="font-semibold text-amber-300 mr-1.5">
                  1-е лицо{pointerLocked ? ' · Захват мыши' : ''}:
                </span>
                WASD — шаг · Shift — бег · Пробел — прыжок ·{' '}
                {screen === 'arena'
                  ? 'ЛКМ — огонь / поставить · E — выбрать башню · '
                  : 'Заходите на зоны или кликните · '}
                V — сменить вид
              </div>

              <MobileFpsControls
                inputRef={mobileInputRef}
                viewMode={viewMode}
                showControls={showTouchControls}
                onToggleView={() =>
                  setViewMode((v) => (v === 'orbit' ? 'fps' : 'orbit'))
                }
              />
            </>
          )}

        {notifyBanner && (
          <div className="pointer-events-none fixed top-16 right-4 z-40 px-4 py-2 rounded-md bg-[#161a24]/95 border border-amber-400/60 text-xs font-semibold text-amber-200 shadow-2xl">
            {notifyBanner}
          </div>
        )}

        {/* UNOBSTRUCTED 3D LOBBY HUD (Top bar + slim bottom dock, no blocking modal) */}
        {screen === 'lobby' && (
          <>
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-3 pointer-events-none z-20">
              <div className="pointer-events-auto flex flex-wrap items-center gap-3 px-4 py-2 rounded-md bg-[#161a24]/92 border border-white/12 text-xs">
                <span className="font-bold text-white">3D-Лобби</span>
                <span className="text-slate-600" aria-hidden="true">
                  /
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-sky-400">
                    Ур. {hudState.playerLevel ?? 1}
                  </span>
                  <div className="w-20 h-2 rounded-sm bg-[#272d3d] overflow-hidden" title={`Опыт: ${hudState.playerXp ?? 0} / ${hudState.playerXpToNext ?? 160}`}>
                    <div
                      className="h-full bg-sky-400 transition-all duration-200"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            ((hudState.playerXp ?? 0) /
                              Math.max(1, hudState.playerXpToNext ?? 160)) *
                              100
                          )
                        )}%`,
                      }}
                    />
                  </div>
                  <span className="font-mono text-[10px] tabular-nums text-slate-400">
                    {hudState.playerXp ?? 0}/{hudState.playerXpToNext ?? 160} XP
                  </span>
                </div>
                <span className="text-slate-600" aria-hidden="true">
                  /
                </span>
                <div>
                  <span className="text-slate-400 mr-1.5">Кредиты:</span>
                  <span className="font-mono font-bold tabular-nums text-amber-400">
                    {hudState.lobbyCredits}
                  </span>
                </div>
                <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
                  /
                </span>
                <span className="text-slate-300 hidden sm:inline">
                  Открыто юнитов: {unlockedUnits.length} из {units.length}
                </span>
                <span className="text-slate-600 hidden md:inline" aria-hidden="true">
                  /
                </span>
                <span className="font-mono text-[11px] tabular-nums text-emerald-300 hidden md:inline">
                  Охота: {(hudState.totalKills ?? 0) % 10}/10 (+1 кред.) · {(hudState.totalKills ?? 0) % 100}/100 (+50) · Всего: {hudState.totalKills ?? 0}
                </span>
              </div>

              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setViewMode((v) => (v === 'orbit' ? 'fps' : 'orbit'))
                  }
                  title="Переключить вид камеры (клавиша V)"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs font-semibold transition-colors whitespace-nowrap ${
                    viewMode === 'fps'
                      ? 'bg-amber-500/25 border-amber-400/60 text-amber-300'
                      : 'bg-[#161a24]/92 border-white/12 text-slate-200 hover:bg-[#1f2533]'
                  }`}
                >
                  {viewMode === 'fps' ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <Video className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {viewMode === 'fps' ? 'Вид: 1-е лицо (V)' : 'Вид: Обзор (V)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setGraphicsQuality((q) =>
                      q === 'balanced' ? 'turbo' : 'balanced'
                    )
                  }
                  title="Турбо FPS отключает тени и снижает разрешение для слабых ПК и ноутбуков"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs font-semibold transition-colors whitespace-nowrap ${
                    graphicsQuality === 'turbo'
                      ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                      : 'bg-[#161a24]/92 border-white/12 text-slate-200 hover:bg-[#1f2533]'
                  }`}
                >
                  <Gauge className="w-3.5 h-3.5" />
                  <span>
                    {graphicsQuality === 'turbo'
                      ? 'Графика: Турбо FPS'
                      : 'Графика: Норм'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setTimeOfDay((t) => TIME_OF_DAY_META[t].next)}
                  title="Сменить время суток на карте"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#161a24]/92 border border-white/12 text-xs font-semibold text-slate-200 hover:bg-[#1f2533]"
                >
                  {timeOfDay === 'day' ? (
                    <Sun className="w-3.5 h-3.5 text-amber-300" />
                  ) : timeOfDay === 'sunset' ? (
                    <Sunset className="w-3.5 h-3.5 text-orange-400" />
                  ) : (
                    <Moon className="w-3.5 h-3.5 text-sky-300" />
                  )}
                  <span>{TIME_OF_DAY_META[timeOfDay].label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTouchModeOverride((prev) => !(prev ?? isTouchViewport))}
                  title="Показать/скрыть сенсорные кнопки управления"
                  className={`hidden md:flex items-center gap-1.5 px-2.5 py-2 rounded-md border text-xs font-semibold transition-colors whitespace-nowrap ${
                    showTouchControls
                      ? 'bg-sky-500/20 border-sky-400/60 text-sky-300'
                      : 'bg-[#161a24]/92 border-white/12 text-slate-300 hover:bg-[#1f2533]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Тач</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  title={muted ? 'Включить звук' : 'Выключить звук'}
                  className="p-2 rounded-md bg-[#161a24]/92 border border-white/12 text-slate-200 hover:bg-[#1f2533]"
                >
                  {muted ? (
                    <VolumeX className="w-4 h-4 text-slate-400" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="absolute left-1/2 -translate-x-1/2 bottom-3 z-20 max-w-[96vw]">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-[#161a24]/95 border border-white/15 shadow-2xl overflow-x-auto no-scrollbar max-w-[96vw]">
                {GAME_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleEnterMode(m.id)}
                    className="px-3.5 sm:px-4 py-2.5 rounded-md text-xs font-bold text-white transition-transform hover:brightness-110 whitespace-nowrap shrink-0"
                    style={{ backgroundColor: m.accentColor }}
                  >
                    {m.nameRu} ({m.maxWaves} волн)
                  </button>
                ))}

                <div className="hidden sm:block h-8 w-px bg-white/10 mx-1" />

                <button
                  type="button"
                  onClick={() => {
                    setShopTab('units');
                    setShopOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white transition-colors whitespace-nowrap"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Магазин юнитов</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShopTab('cases');
                    setShopOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white transition-colors whitespace-nowrap"
                >
                  <Box className="w-4 h-4" />
                  <span>Кейсы</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShopTab('contracts');
                    setShopOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition-colors whitespace-nowrap"
                >
                  <Award className="w-4 h-4" />
                  <span>
                    Контракты
                    {claimableContractsCount > 0
                      ? ` (${claimableContractsCount})`
                      : ''}
                  </span>
                </button>
              </div>
            </div>
          </>
        )}

        {/* ARENA HUD */}
        {screen === 'arena' && (
          <>
            <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
              <div className="pointer-events-auto flex flex-wrap items-center gap-4 px-4 py-2 rounded-md bg-[#161a24]/92 border border-white/12 text-xs">
                {/* Base 100 HP Bar */}
                <div className="flex items-center gap-2.5">
                  <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div className="w-32 sm:w-40">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-slate-300 font-medium">База HQ</span>
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          hudState.baseHp > 50
                            ? 'text-emerald-400'
                            : hudState.baseHp > 25
                            ? 'text-amber-400'
                            : 'text-red-400'
                        }`}
                      >
                        {hudState.baseHp} / {hudState.maxBaseHp} HP
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-sm bg-[#272d3d] overflow-hidden">
                      <div
                        className={`h-full transition-all duration-150 ${
                          hudState.baseHp > 50
                            ? 'bg-emerald-500'
                            : hudState.baseHp > 25
                            ? 'bg-amber-400'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${baseHpPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <span className="text-slate-600" aria-hidden="true">
                  /
                </span>

                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-bold text-sky-400">
                    Ур. {hudState.playerLevel ?? 1}
                  </span>
                  <span className="font-mono text-[10px] tabular-nums text-slate-400">
                    ({hudState.playerXp ?? 0}/{hudState.playerXpToNext ?? 160} XP)
                  </span>
                </div>

                <span className="text-slate-600" aria-hidden="true">
                  /
                </span>

                <div>
                  <span className="text-slate-400 mr-1.5">Деньги:</span>
                  <span className="font-mono font-bold tabular-nums text-amber-400">
                    ${hudState.cash}
                  </span>
                </div>

                <span className="text-slate-600" aria-hidden="true">
                  /
                </span>

                <div title="1 кредит за каждые 10 зомби и +50 кредитов за каждые 100 зомби">
                  <span className="text-slate-400 mr-1.5">Убито:</span>
                  <span className="font-mono font-bold tabular-nums text-emerald-300">
                    {(hudState.totalKills ?? 0) % 10}/10
                  </span>
                  <span className="text-[10px] font-mono text-amber-300 ml-1">
                    (+1)
                  </span>
                  <span className="text-slate-500 mx-1">·</span>
                  <span className="font-mono font-bold tabular-nums text-emerald-300">
                    {(hudState.totalKills ?? 0) % 100}/100
                  </span>
                  <span className="text-[10px] font-mono text-amber-300 ml-1">
                    (+50 кред.)
                  </span>
                </div>

                <span className="text-slate-600" aria-hidden="true">
                  /
                </span>

                <div>
                  <span className="text-slate-400 mr-1.5">Волна:</span>
                  <span className="font-mono font-bold tabular-nums text-white">
                    {hudState.wave} / {hudState.maxWaves}
                  </span>
                </div>

                <span className="text-slate-600" aria-hidden="true">
                  /
                </span>

                <span
                  className="font-semibold"
                  style={{ color: currentModeDef.accentColor }}
                >
                  {currentModeDef.nameRu}
                </span>

                {hudState.waveActive && (
                  <>
                    <span className="text-slate-600" aria-hidden="true">
                      /
                    </span>
                    <div>
                      <span className="text-slate-400 mr-1.5">Зомби:</span>
                      <span className="font-mono font-semibold tabular-nums text-lime-400">
                        {hudState.zombiesRemaining}
                      </span>
                    </div>
                  </>
                )}

                {hudState.waveModifier && hudState.wave > 0 && (
                  <>
                    <span className="text-slate-600" aria-hidden="true">
                      /
                    </span>
                    <span
                      title={hudState.waveModifier.descRu}
                      className="font-semibold"
                      style={{ color: hudState.waveModifier.color }}
                    >
                      {hudState.waveModifier.nameRu}
                    </span>
                  </>
                )}

                {(hudState.comboCount ?? 0) >= 2 && (
                  <>
                    <span className="text-slate-600" aria-hidden="true">
                      /
                    </span>
                    <span className="font-mono font-bold text-orange-400">
                      Комбо x{hudState.comboCount}
                    </span>
                  </>
                )}
              </div>

              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setViewMode((v) => (v === 'orbit' ? 'fps' : 'orbit'))
                  }
                  title="Переключить вид камеры (клавиша V)"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs font-semibold transition-colors whitespace-nowrap ${
                    viewMode === 'fps'
                      ? 'bg-amber-500/25 border-amber-400/60 text-amber-300'
                      : 'bg-[#161a24]/92 border-white/12 text-slate-200 hover:bg-[#1f2533]'
                  }`}
                >
                  {viewMode === 'fps' ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <Video className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {viewMode === 'fps' ? '1-е лицо (V)' : 'Обзор (V)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShopTab('contracts');
                    setShopOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#161a24]/92 border border-white/12 text-xs font-semibold text-emerald-300 hover:bg-[#1f2533] whitespace-nowrap"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>
                    Контракты
                    {claimableContractsCount > 0
                      ? ` (${claimableContractsCount})`
                      : ''}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setGraphicsQuality((q) =>
                      q === 'balanced' ? 'turbo' : 'balanced'
                    )
                  }
                  title="Турбо FPS отключает тени и снижает разрешение для слабых ПК и ноутбуков"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs font-semibold transition-colors whitespace-nowrap ${
                    graphicsQuality === 'turbo'
                      ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                      : 'bg-[#161a24]/92 border-white/12 text-slate-200 hover:bg-[#1f2533]'
                  }`}
                >
                  <Gauge className="w-3.5 h-3.5" />
                  <span>
                    {graphicsQuality === 'turbo' ? 'Турбо FPS' : 'Графика'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setTimeOfDay((t) => TIME_OF_DAY_META[t].next)}
                  title="Сменить время суток"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#161a24]/92 border border-white/12 text-xs font-semibold text-slate-200 hover:bg-[#1f2533] whitespace-nowrap"
                >
                  {timeOfDay === 'day' ? (
                    <Sun className="w-3.5 h-3.5 text-amber-300" />
                  ) : timeOfDay === 'sunset' ? (
                    <Sunset className="w-3.5 h-3.5 text-orange-400" />
                  ) : (
                    <Moon className="w-3.5 h-3.5 text-sky-300" />
                  )}
                  <span>{TIME_OF_DAY_META[timeOfDay].label}</span>
                </button>

                <button
                  type="button"
                  onClick={handleReturnToLobby}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#161a24]/92 border border-white/12 text-xs font-semibold text-slate-200 hover:bg-[#1f2533] whitespace-nowrap"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>В лобби</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setHudState((p) => ({
                      ...p,
                      speedMultiplier: p.speedMultiplier === 1 ? 2 : 1,
                    }))
                  }
                  className={`flex items-center gap-1 px-3 py-2 rounded-md border text-xs font-semibold transition-colors whitespace-nowrap ${
                    hudState.speedMultiplier === 2
                      ? 'bg-amber-500/25 border-amber-400/50 text-amber-300'
                      : 'bg-[#161a24]/92 border-white/12 text-slate-200 hover:bg-[#1f2533]'
                  }`}
                >
                  <FastForward className="w-3.5 h-3.5" />
                  <span>{hudState.speedMultiplier}x</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  title={muted ? 'Включить звук' : 'Выключить звук'}
                  className="p-2 rounded-md bg-[#161a24]/92 border border-white/12 text-slate-200 hover:bg-[#1f2533]"
                >
                  {muted ? (
                    <VolumeX className="w-4 h-4 text-slate-400" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {hudState.waveActive &&
              (hudState.wave === 10 || hudState.wave === 20) && (
                <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 z-20 px-5 py-2 rounded-md bg-[#2a0d18]/95 border border-rose-500/75 text-xs font-bold text-rose-200 shadow-lg whitespace-nowrap">
                  СПЕЦВОЛНА {hudState.wave}: ГИГАНТСКИЙ БОСС (5x HP)!
                </div>
              )}

            {placingUnitId && (
              <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 px-4 py-2 rounded-md bg-[#161a24]/95 border border-[#00a2ff]/60 text-xs text-white">
                Кликните по зелёной траве рядом с дорогой, чтобы поставить бойца · Esc — отмена
              </div>
            )}

            {placingTrap && (
              <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 px-4 py-2 rounded-md bg-[#161a24]/95 border border-amber-400/70 text-xs text-amber-200">
                Кликните прямо по серой дороге, чтобы поставить:{' '}
                {TRAP_META[placingTrap].nameRu} · Esc — отмена
              </div>
            )}

            {/* Game Over / Victory Overlay */}
            {(hudState.gameOver || hudState.victory) && (
              <div className="absolute inset-0 z-30 bg-black/75 flex items-center justify-center p-4">
                <div className="w-full max-w-md p-6 rounded-lg bg-[#1e222d] border border-white/15 text-center space-y-4 shadow-2xl">
                  <h2 className="text-xl font-bold text-white">
                    {hudState.victory
                      ? 'Победа! Все волны зомби отбиты'
                      : 'База разрушена (0 HP)'}
                  </h2>
                  <p className="text-sm text-slate-300">
                    Режим: {currentModeDef.nameRu} · Пройдено волн: {hudState.wave} из {hudState.maxWaves}.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleResetGame}
                      className="flex items-center gap-2 px-4 py-2 rounded-md bg-[#0078d4] hover:bg-[#0086ed] text-xs font-semibold text-white"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Играть снова</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleReturnToLobby}
                      className="flex items-center gap-2 px-4 py-2 rounded-md bg-[#2a303f] hover:bg-[#343b4d] text-xs font-semibold text-slate-100"
                    >
                      <Home className="w-3.5 h-3.5" />
                      <span>В лобби</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Stacked Bottom Area: Selected Tower Panel + Tactical Abilities/Traps + Unit Dock */}
            <div
              className={`absolute left-1/2 -translate-x-1/2 bottom-3 z-20 flex flex-col items-center gap-2 transition-transform duration-200 max-w-[96vw] ${
                dockCollapsed
                  ? 'translate-y-[calc(100%-26px)]'
                  : 'translate-y-0'
              }`}
            >
              {/* Selected Tower Upgrade / Priority / Sell Strip */}
              {selectedTower && selectedTowerUnit && !dockCollapsed && (
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 px-4 py-2.5 rounded-md bg-[#161a24]/95 border border-amber-400/40 text-xs shadow-xl max-w-[94vw]">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-white">
                        {selectedTowerUnit.nameRu}
                      </span>
                      <span className="text-amber-400 font-mono font-semibold tabular-nums">
                        Ур. {selectedTower.level} / {MAX_UNIT_LEVEL}
                      </span>
                      <span className="text-slate-400 font-mono tabular-nums">
                        · Убийств: {selectedTower.kills}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-slate-300 mt-0.5">
                      {(() => {
                        const lvl = selectedTower.level;
                        const b = selectedTowerBuff;
                        const bDmg = b ? 1 + b.damagePct / 100 : 1;
                        const bRng = b ? 1 + b.rangePct / 100 : 1;
                        const bRate = b ? 1 + b.fireRatePct / 100 : 1;
                        const curDmg = Math.round(
                          selectedTowerUnit.damage *
                            (1 + (lvl - 1) * 0.25) *
                            bDmg
                        );
                        const curRange = (
                          selectedTowerUnit.range *
                          (1 + (lvl - 1) * 0.06) *
                          bRng
                        ).toFixed(1);
                        const curRate = (
                          selectedTowerUnit.fireRate *
                          (1 + (lvl - 1) * 0.11) *
                          bRate
                        ).toFixed(1);
                        if (lvl >= MAX_UNIT_LEVEL) {
                          return `Урон: ${curDmg} · Дальность: ${curRange} · Выстр/с: ${curRate}`;
                        }
                        const nextDmg = Math.round(
                          selectedTowerUnit.damage * (1 + lvl * 0.25)
                        );
                        const nextRange = (
                          selectedTowerUnit.range *
                          (1 + lvl * 0.06)
                        ).toFixed(1);
                        return `Урон: ${curDmg} → ${nextDmg} · Дальн: ${curRange} → ${nextRange} · Скорость: ${curRate}/с · На 10 ур. баф!`;
                      })()}
                    </div>
                    {selectedTowerBuff && (
                      <div
                        className="text-[11px] font-semibold mt-1"
                        style={{ color: selectedTowerBuff.accentColor }}
                      >
                        ⚡ Баф Ур.10 ({selectedTowerBuff.rarity}):{' '}
                        {selectedTowerBuff.nameRu} — {selectedTowerBuff.summaryRu}
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <span className="text-[11px] text-slate-400">Цель:</span>
                      {PRIORITY_OPTIONS.map((opt) => {
                        const active =
                          (selectedTower.targetPriority ?? 'first') === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSetTowerPriority(opt.id)}
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                              active
                                ? 'bg-sky-600 text-white'
                                : 'bg-[#232836] text-slate-300 hover:bg-[#2d3345]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {selectedTower.level < MAX_UNIT_LEVEL ? (
                    <button
                      type="button"
                      disabled={
                        hudState.cash <
                        getUpgradeCost(
                          selectedTowerUnit.cost,
                          selectedTower.level
                        )
                      }
                      onClick={handleUpgradeTower}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold whitespace-nowrap shrink-0"
                    >
                      <ArrowUpCircle className="w-3.5 h-3.5" />
                      <span>
                        Прокачать ($
                        {getUpgradeCost(
                          selectedTowerUnit.cost,
                          selectedTower.level
                        )}
                        )
                      </span>
                    </button>
                  ) : (
                    <span className="text-amber-400 font-semibold whitespace-nowrap shrink-0">
                      Макс. уровень (10/10)
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={handleSellTower}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-red-600/80 hover:bg-red-500 text-white font-medium whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>
                      Продать (+${Math.round(selectedTower.totalSpent * 0.65)})
                    </span>
                  </button>
                </div>
              )}

              {/* Dock Toggle + Tactical Abilities/Traps + Unit Strip */}
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setDockCollapsed((c) => !c)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-t-md bg-[#161a24]/95 border border-b-0 border-white/12 text-[11px] text-slate-300 hover:text-white"
                >
                  {dockCollapsed ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span>Показать панель юнитов</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" />
                      <span>Скрыть панель</span>
                    </>
                  )}
                </button>

                <div className="flex flex-col gap-1.5 p-2 rounded-lg bg-[#161a24]/95 border border-white/15 shadow-2xl max-w-[96vw] overflow-x-auto no-scrollbar">
                  {/* Tactical Abilities (Z/X/C) + Road Traps */}
                  <div className="flex items-center justify-between gap-2 px-1 pb-1 border-b border-white/10 overflow-x-auto no-scrollbar">
                    <div className="flex items-center gap-1.5 shrink-0">
                      {(['airstrike', 'cryoStorm', 'repairBase'] as AbilityId[]).map(
                        (abId) => {
                          const meta = ABILITY_META[abId];
                          const cd = abilityCooldowns[abId];
                          const canUse =
                            cd <= 0 &&
                            hudState.cash >= meta.cost &&
                            !hudState.gameOver &&
                            !hudState.victory &&
                            (abId !== 'repairBase' ||
                              hudState.baseHp < hudState.maxBaseHp);
                          return (
                            <button
                              key={abId}
                              type="button"
                              disabled={!canUse}
                              title={meta.descRu}
                              onClick={() => handleTriggerAbility(abId)}
                              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#212634] hover:bg-[#2a3142] disabled:opacity-45 border border-white/10 text-[11px] font-semibold text-slate-100 whitespace-nowrap"
                            >
                              {abId === 'airstrike' ? (
                                <Plane className="w-3.5 h-3.5 text-orange-400" />
                              ) : abId === 'cryoStorm' ? (
                                <Snowflake className="w-3.5 h-3.5 text-sky-300" />
                              ) : (
                                <Wrench className="w-3.5 h-3.5 text-emerald-400" />
                              )}
                              <span>
                                [{meta.keyLabel}] {meta.nameRu}
                              </span>
                              <span className="font-mono text-amber-400">
                                {cd > 0 ? `${cd}с` : `$${meta.cost}`}
                              </span>
                            </button>
                          );
                        }
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {(['mine', 'barricade'] as RoadTrapType[]).map(
                        (trapType) => {
                          const meta = TRAP_META[trapType];
                          const active = placingTrap === trapType;
                          const affordable = hudState.cash >= meta.cost;
                          return (
                            <button
                              key={trapType}
                              type="button"
                              disabled={!affordable}
                              title={meta.descRu}
                              onClick={() => {
                                setPlacingUnitId(null);
                                setSelectedTowerId(null);
                                setPlacingTrap(active ? null : trapType);
                              }}
                              className={`flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] font-semibold transition-colors disabled:opacity-45 whitespace-nowrap ${
                                active
                                  ? 'bg-amber-600 border-amber-300 text-white'
                                  : 'bg-[#212634] hover:bg-[#2a3142] border-white/10 text-slate-100'
                              }`}
                            >
                              {trapType === 'mine' ? (
                                <Bomb className="w-3.5 h-3.5 text-rose-400" />
                              ) : (
                                <Shield className="w-3.5 h-3.5 text-amber-400" />
                              )}
                              <span>{meta.nameRu}</span>
                              <span className="font-mono text-amber-300">
                                ${meta.cost}
                              </span>
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>

                  {/* Units + Start Wave Row */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-[62vw] sm:max-w-[66vw]">
                      {arenaUnits.map((u, index) => {
                        const isSelected = placingUnitId === u.id;
                        const affordable = hudState.cash >= u.cost;
                        const thumb = unitPortraits[u.id];
                        return (
                          <button
                            key={u.id}
                            type="button"
                            disabled={!affordable}
                            onClick={() => {
                              setSelectedTowerId(null);
                              setPlacingTrap(null);
                              setPlacingUnitId(isSelected ? null : u.id);
                            }}
                            title={u.descriptionRu}
                            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md border text-left transition-colors min-w-[144px] shrink-0 disabled:opacity-45 ${
                              isSelected
                                ? 'bg-[#0078d4] border-[#38bdf8] text-white'
                                : 'bg-[#212634] hover:bg-[#2a3142] border-white/10 text-slate-100'
                            }`}
                          >
                            {thumb ? (
                              <img
                                src={thumb}
                                alt={u.nameRu}
                                className="w-9 h-9 rounded object-cover bg-[#131722] border border-white/10 shrink-0"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded bg-[#131722] flex items-center justify-center shrink-0">
                                {getUnitIcon(u.id)}
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-semibold truncate">
                                  {u.nameRu}
                                </span>
                                <span className="font-mono text-[10px] opacity-70">
                                  [{index + 1}]
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums mt-0.5">
                                <span
                                  className={
                                    isSelected
                                      ? 'text-white font-bold'
                                      : 'text-amber-400 font-semibold'
                                  }
                                >
                                  ${u.cost}
                                </span>
                                <span className="opacity-75">
                                  {u.aoeRadius > 0
                                    ? `${u.damage} AoE`
                                    : `${u.damage} ур.`}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="hidden sm:block h-10 w-px bg-white/10 mx-1" />

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={
                          hudState.waveActive ||
                          hudState.gameOver ||
                          hudState.victory
                        }
                        onClick={() => setStartWaveSignal((n) => n + 1)}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:bg-[#262b38] disabled:text-slate-400 text-xs font-bold text-white transition-colors whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>
                          {hudState.waveActive
                            ? `Волна ${hudState.wave}...`
                            : `Старт волны ${hudState.wave + 1}`}
                        </span>
                      </button>

                      <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer px-1.5 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={hudState.autoWave}
                          onChange={(e) =>
                            setHudState((p) => ({
                              ...p,
                              autoWave: e.target.checked,
                            }))
                          }
                          className="accent-[#00a2ff]"
                        />
                        <span>Авто</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Unit Shop + Crates + 100 Level-10 Buffs Modal */}
      {shopOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setShopOpen(false)}
        >
          <div
            className="w-full max-w-3xl bg-[#1e212a] border border-white/15 rounded-lg overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 bg-[#252935] border-b border-white/10">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Магазин юнитов, уровни игрока и кейсы
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ваш уровень: {hudState.playerLevel ?? 1} ({hudState.playerXp ?? 0}/{hudState.playerXpToNext ?? 160} XP) · Из кейсов бойцы могут выпасть даже раньше нужного уровня!
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right font-mono text-xs tabular-nums">
                  <div className="font-bold text-amber-400">
                    Кредиты: {hudState.lobbyCredits}
                  </div>
                  {screen === 'arena' && (
                    <div className="text-[11px] text-emerald-400">
                      Деньги в бою: ${hudState.cash}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShopOpen(false)}
                  className="p-1.5 rounded hover:bg-white/10 text-slate-300"
                  aria-label="Закрыть магазин"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 px-5 py-2.5 bg-[#191c24] border-b border-white/10">
              <button
                type="button"
                onClick={() => setShopTab('units')}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                  shopTab === 'units'
                    ? 'bg-[#0078d4] text-white'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                Юниты ({units.length})
              </button>
              <button
                type="button"
                onClick={() => setShopTab('cases')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                  shopTab === 'cases'
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>Кейсы ({UNIT_CRATES.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setShopTab('contracts')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                  shopTab === 'contracts'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <Gift className="w-3.5 h-3.5" />
                <span>
                  Контракты ({CONTRACTS_DEFINITIONS.length})
                  {claimableContractsCount > 0
                    ? ` · +${claimableContractsCount}`
                    : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShopTab('buffs')}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                  shopTab === 'buffs'
                    ? 'bg-[#0078d4] text-white'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                100 бафов на 10 уровне
              </button>
            </div>

            {shopTab === 'units' ? (
              <div className="p-4 space-y-2.5 max-h-[68vh] overflow-y-auto">
                {units.map((u) => {
                  const isOpen = unlockedUnits.includes(u.id);
                  const reqLvl = u.requiredLevel ?? 1;
                  const levelMet = (hudState.playerLevel ?? 1) >= reqLvl;
                  const canBuy =
                    levelMet &&
                    (hudState.lobbyCredits >= u.unlockCost ||
                      (screen === 'arena' && hudState.cash >= u.unlockCost));
                  const thumb = unitPortraits[u.id];
                  return (
                    <div
                      key={u.id}
                      className="flex items-center justify-between gap-4 p-3 rounded-md bg-[#252935] border border-white/10"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={u.nameRu}
                            className="w-16 h-16 rounded-md object-cover bg-[#141822] border border-white/15 shrink-0"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-md bg-[#141822] border border-white/15 flex items-center justify-center shrink-0">
                            {getUnitIcon(u.id)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            {getUnitIcon(u.id)}
                            <span className="text-sm font-bold text-white">
                              {u.nameRu}
                            </span>
                            <span
                              className={`text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded ${
                                levelMet
                                  ? 'bg-sky-500/20 text-sky-300'
                                  : 'bg-rose-500/20 text-rose-300'
                              }`}
                            >
                              Ур. {reqLvl}
                            </span>
                            <span className="text-xs text-slate-400">
                              · {u.roleRu}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {u.descriptionRu}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[11px] font-mono tabular-nums text-amber-300">
                            <span>Урон: {u.damage}</span>
                            <span className="text-slate-500">|</span>
                            <span>Дальность: {u.range}</span>
                            <span className="text-slate-500">|</span>
                            <span>Скорость: {u.fireRate}/с</span>
                            {u.aoeRadius > 0 && (
                              <>
                                <span className="text-slate-500">|</span>
                                <span>AoE: {u.aoeRadius}</span>
                              </>
                            )}
                            <span className="text-slate-500">|</span>
                            <span className="text-emerald-400">
                              В бою: ${u.cost}
                            </span>
                          </div>
                        </div>
                      </div>

                      {isOpen ? (
                        <div className="flex items-center gap-1.5 px-3.5 py-2 rounded bg-emerald-600/20 text-emerald-400 text-xs font-semibold whitespace-nowrap shrink-0">
                          <Check className="w-3.5 h-3.5" />
                          <span>Открыт</span>
                        </div>
                      ) : !levelMet ? (
                        <div className="flex items-center gap-1.5 px-3 py-2 rounded bg-[#181b24] border border-white/10 text-slate-400 text-xs font-semibold whitespace-nowrap shrink-0">
                          <Lock className="w-3.5 h-3.5 text-rose-400" />
                          <span>Нужен Ур. {reqLvl}</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!canBuy}
                          onClick={() => handleUnlockUnit(u)}
                          className="px-4 py-2 rounded bg-[#0078d4] hover:bg-[#0086ed] disabled:bg-[#323746] disabled:text-slate-400 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                        >
                          Купить ({u.unlockCost})
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : shopTab === 'cases' ? (
              <div className="p-4 space-y-3 max-h-[68vh] overflow-y-auto">
                {crateResult && (
                  <div className="p-3.5 rounded-lg bg-gradient-to-r from-violet-900/50 to-amber-900/30 border border-amber-400/50 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      {unitPortraits[crateResult.unit.id] ? (
                        <img
                          src={unitPortraits[crateResult.unit.id]}
                          alt={crateResult.unit.nameRu}
                          className="w-14 h-14 rounded-md object-cover bg-[#141822] border border-amber-400/60 shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-md bg-[#141822] flex items-center justify-center shrink-0">
                          {getUnitIcon(crateResult.unit.id)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>
                            {crateResult.crateName} · Выпал: {crateResult.unit.nameRu}!
                          </span>
                        </div>
                        <p className="text-xs text-slate-200 mt-0.5">
                          {crateResult.isDuplicate
                            ? `Повторка! Компенсация: +${crateResult.bonusCredits} кредитов и +${crateResult.bonusXp} XP.`
                            : `Новый юнит открыт в отряд (Ур. ${crateResult.unit.requiredLevel ?? 1})! Бонус +${crateResult.bonusXp} XP.`}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCrateResult(null)}
                      className="p-1 rounded hover:bg-white/10 text-slate-300 shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {UNIT_CRATES.map((crate) => {
                  const canAfford =
                    hudState.lobbyCredits >= crate.costCredits ||
                    (screen === 'arena' && hudState.cash >= crate.costCredits);
                  const totalW = crate.pool.reduce((s, e) => s + e.weight, 0);
                  return (
                    <div
                      key={crate.id}
                      className="p-4 rounded-md bg-[#252935] border border-white/10 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-10 h-10 rounded-md flex items-center justify-center border border-white/15 shrink-0"
                            style={{ backgroundColor: `${crate.accentColor}22` }}
                          >
                            <Box
                              className="w-5 h-5"
                              style={{ color: crate.accentColor }}
                            />
                          </div>
                          <div>
                            <h3
                              className="text-sm font-bold"
                              style={{ color: crate.accentColor }}
                            >
                              {crate.nameRu}
                            </h3>
                            <p className="text-xs text-slate-400">
                              {crate.descriptionRu}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => handleOpenCrate(crate)}
                          className="px-4 py-2 rounded font-bold text-xs text-white transition-colors disabled:bg-[#323746] disabled:text-slate-400 whitespace-nowrap shrink-0"
                          style={
                            canAfford
                              ? { backgroundColor: crate.accentColor }
                              : undefined
                          }
                        >
                          Открыть ({crate.costCredits} кред.)
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {crate.pool.map((entry) => {
                          const u = units.find((it) => it.id === entry.unitId);
                          if (!u) return null;
                          const pct = Math.round((entry.weight / totalW) * 100);
                          const owned = unlockedUnits.includes(u.id);
                          return (
                            <div
                              key={entry.unitId}
                              className="flex items-center gap-2 p-2 rounded bg-[#1a1e28] border border-white/8 text-xs"
                            >
                              {unitPortraits[u.id] ? (
                                <img
                                  src={unitPortraits[u.id]}
                                  alt={u.nameRu}
                                  className="w-8 h-8 rounded object-cover shrink-0"
                                />
                              ) : (
                                getUnitIcon(u.id)
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="font-semibold text-slate-100 truncate">
                                  {u.nameRu}
                                </div>
                                <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-400">
                                  <span>{pct}%</span>
                                  {owned && (
                                    <span className="text-emerald-400">Есть</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : shopTab === 'contracts' ? (
              <div className="p-4 space-y-2.5 max-h-[68vh] overflow-y-auto">
                {CONTRACTS_DEFINITIONS.map((c) => {
                  const current = Math.min(c.target, contractStats[c.metric]);
                  const pct = Math.round((current / c.target) * 100);
                  const claimed = contractStats.claimedIds.includes(c.id);
                  const ready = !claimed && current >= c.target;
                  return (
                    <div
                      key={c.id}
                      className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 p-3.5 rounded-md bg-[#252935] border border-white/10"
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-white">
                            {c.titleRu}
                          </span>
                          <span className="font-mono text-xs tabular-nums text-sky-300 shrink-0">
                            {current} / {c.target}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-sm bg-[#161a24] overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${
                              claimed
                                ? 'bg-emerald-500'
                                : ready
                                ? 'bg-amber-400'
                                : 'bg-sky-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="text-xs font-mono text-amber-300">
                          Награда: +{c.rewardCredits} кредитов · +{c.rewardXp} XP
                        </div>
                      </div>

                      {claimed ? (
                        <div className="flex items-center gap-1.5 px-3 py-2 rounded bg-emerald-600/20 text-emerald-400 text-xs font-semibold whitespace-nowrap shrink-0">
                          <Check className="w-3.5 h-3.5" />
                          <span>Получено</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => handleClaimContract(c.id)}
                          className="px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-500 disabled:bg-[#323746] disabled:text-slate-400 text-xs font-bold text-white transition-colors whitespace-nowrap shrink-0"
                        >
                          {ready
                            ? `Забрать +${c.rewardCredits} кред.`
                            : 'В процессе'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[68vh] overflow-y-auto">
                {UNIT_BUFFS_100.map((b) => (
                  <div
                    key={b.id}
                    className="p-2.5 rounded-md bg-[#252935] border border-white/10 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div
                        className="font-semibold truncate"
                        style={{ color: b.accentColor }}
                      >
                        {b.nameRu}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-300 mt-0.5">
                        {b.summaryRu}
                      </div>
                    </div>
                    <span className="text-[10px] font-medium text-slate-400 shrink-0">
                      {b.rarity}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CS-Style Case Opening Roulette Modal */}
      {crateSpin && (
        <CrateRouletteModal
          key={crateSpin.seq}
          crate={crateSpin.crate}
          drop={crateSpin.drop}
          units={units}
          unitPortraits={unitPortraits}
          muted={muted}
          canSpinAgain={
            hudState.lobbyCredits >= crateSpin.crate.costCredits ||
            (screen === 'arena' && hudState.cash >= crateSpin.crate.costCredits)
          }
          onComplete={handleCompleteCrateSpin}
          onSpinAgain={() => handleOpenCrate(crateSpin.crate)}
          onClose={() => setCrateSpin(null)}
        />
      )}

      {/* Roblox Studio Export & Luau Scripts Drawer */}
      <RobloxStudioKitDrawer
        open={kitOpen}
        units={units}
        onClose={() => setKitOpen(false)}
        onUpdateUnit={(id, patch) =>
          setUnits((prev) =>
            prev.map((u) => (u.id === id ? { ...u, ...patch } : u))
          )
        }
      />

      {/* Desktop Windows .exe Packaging Modal */}
      <DesktopExeModal
        open={desktopModalOpen}
        onClose={() => setDesktopModalOpen(false)}
      />

      {/* Android APK / Phone Install Modal */}
      <AndroidApkModal
        open={apkModalOpen}
        onClose={() => setApkModalOpen(false)}
      />

      {/* Splash Loading Screen */}
      {appPhase === 'loading' && (
        <LoadingScreen onComplete={() => setAppPhase('menu')} />
      )}

      {/* Main Menu Overlay */}
      {appPhase === 'menu' && (
        <MainMenuOverlay
          playerLevel={hudState.playerLevel ?? 1}
          lobbyCredits={hudState.lobbyCredits}
          unlockedCount={unlockedUnits.length}
          totalUnits={units.length}
          claimableContractsCount={claimableContractsCount}
          muted={muted}
          onPlay={() => {
            setAppPhase('playing');
            if (isTouchViewport) {
              setViewMode('fps');
            }
          }}
          onSelectMode={(modeId) => {
            handleEnterMode(modeId);
            setAppPhase('playing');
            if (isTouchViewport) {
              setViewMode('fps');
            }
          }}
          onOpenShop={(tab) => {
            setShopTab(tab);
            setShopOpen(true);
            setAppPhase('playing');
          }}
          onOpenApkModal={() => {
            setApkModalOpen(true);
          }}
          onToggleMute={() => setMuted((m) => !m)}
        />
      )}
    </div>
  );
}
