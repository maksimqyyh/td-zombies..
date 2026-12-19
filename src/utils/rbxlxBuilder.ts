import {
  GAME_MODES,
  TD_LUAU_SCRIPTS,
  TD_WAYPOINTS,
  ZOMBIE_DEFINITIONS,
} from '../data/tdUnitsAndLuau';
import { UnitDefinition, ZombieTypeId } from '../types/td';

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function hexToColor3Uint8(hex: string): number {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return ((255 << 24) | (r << 16) | (g << 8) | b) >>> 0;
}

let refCounter = 10;
function nextRef(prefix: string): string {
  refCounter += 1;
  return `RBX_${prefix}_${refCounter}`;
}

function xmlPart(opts: {
  name: string;
  size: [number, number, number];
  pos: [number, number, number];
  color: string;
  material?: number;
  anchored?: boolean;
  canCollide?: boolean;
  canQuery?: boolean;
  shape?: number;
  transparency?: number;
  rotXDeg?: number;
  rotYDeg?: number;
  rotZDeg?: number;
  ref?: string;
  childrenXml?: string;
}): string {
  const ref = opts.ref ?? nextRef('P');
  const uint8 = hexToColor3Uint8(opts.color);
  const rx = ((opts.rotXDeg ?? 0) * Math.PI) / 180;
  const ry = ((opts.rotYDeg ?? 0) * Math.PI) / 180;
  const rz = ((opts.rotZDeg ?? 0) * Math.PI) / 180;
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);

  const r00 = cy * cz + sy * sx * sz;
  const r01 = -cy * sz + sy * sx * cz;
  const r02 = sy * cx;
  const r10 = cx * sz;
  const r11 = cx * cz;
  const r12 = -sx;
  const r20 = -sy * cz + cy * sx * sz;
  const r21 = sy * sz + cy * sx * cz;
  const r22 = cy * cx;

  return `      <Item class="Part" referent="${ref}">
        <Properties>
          <string name="Name">${esc(opts.name)}</string>
          <bool name="Anchored">${opts.anchored ?? true}</bool>
          <bool name="CanCollide">${opts.canCollide ?? true}</bool>
          <bool name="CanQuery">${opts.canQuery ?? true}</bool>
          <float name="Transparency">${opts.transparency ?? 0}</float>
          <token name="Material">${opts.material ?? 256}</token>
          <token name="shape">${opts.shape ?? 1}</token>
          <Color3uint8 name="Color3uint8">${uint8}</Color3uint8>
          <Vector3 name="size">
            <X>${opts.size[0]}</X>
            <Y>${opts.size[1]}</Y>
            <Z>${opts.size[2]}</Z>
          </Vector3>
          <CoordinateFrame name="CFrame">
            <X>${opts.pos[0]}</X>
            <Y>${opts.pos[1]}</Y>
            <Z>${opts.pos[2]}</Z>
            <R00>${r00.toFixed(4)}</R00><R01>${r01.toFixed(4)}</R01><R02>${r02.toFixed(4)}</R02>
            <R10>${r10.toFixed(4)}</R10><R11>${r11.toFixed(4)}</R11><R12>${r12.toFixed(4)}</R12>
            <R20>${r20.toFixed(4)}</R20><R21>${r21.toFixed(4)}</R21><R22>${r22.toFixed(4)}</R22>
          </CoordinateFrame>
        </Properties>
${opts.childrenXml ?? ''}
      </Item>`;
}

function xmlWeld(part0Ref: string, part1Ref: string, name: string): string {
  return `      <Item class="WeldConstraint" referent="${nextRef('WELD')}">
        <Properties>
          <string name="Name">${esc(name)}</string>
          <Ref name="Part0">${part0Ref}</Ref>
          <Ref name="Part1">${part1Ref}</Ref>
        </Properties>
      </Item>`;
}

function xmlMotor6D(
  part0Ref: string,
  part1Ref: string,
  name: string,
  c0: [number, number, number],
  c1: [number, number, number] = [0, 0, 0]
): string {
  return `      <Item class="Motor6D" referent="${nextRef('M6D')}">
        <Properties>
          <string name="Name">${esc(name)}</string>
          <Ref name="Part0">${part0Ref}</Ref>
          <Ref name="Part1">${part1Ref}</Ref>
          <CoordinateFrame name="C0">
            <X>${c0[0].toFixed(3)}</X><Y>${c0[1].toFixed(3)}</Y><Z>${c0[2].toFixed(3)}</Z>
            <R00>1</R00><R01>0</R01><R02>0</R02>
            <R10>0</R10><R11>1</R11><R12>0</R12>
            <R20>0</R20><R21>0</R21><R22>1</R22>
          </CoordinateFrame>
          <CoordinateFrame name="C1">
            <X>${c1[0].toFixed(3)}</X><Y>${c1[1].toFixed(3)}</Y><Z>${c1[2].toFixed(3)}</Z>
            <R00>1</R00><R01>0</R01><R02>0</R02>
            <R10>0</R10><R11>1</R11><R12>0</R12>
            <R20>0</R20><R21>0</R21><R22>1</R22>
          </CoordinateFrame>
        </Properties>
      </Item>`;
}

function xmlPadSign(title: string, subtitle: string, hexColor: string): string {
  return `        <Item class="BillboardGui" referent="${nextRef('BB')}">
          <Properties>
            <string name="Name">PadBillboard</string>
            <bool name="AlwaysOnTop">true</bool>
            <UDim2 name="Size">
              <XS>9</XS><XO>0</XO>
              <YS>3.2</YS><YO>0</YO>
            </UDim2>
            <Vector3 name="StudsOffset"><X>0</X><Y>4.5</Y><Z>0</Z></Vector3>
          </Properties>
          <Item class="Frame" referent="${nextRef('FRM')}">
            <Properties>
              <string name="Name">Card</string>
              <Color3uint8 name="BackgroundColor3">${hexToColor3Uint8('#141821')}</Color3uint8>
              <float name="BackgroundTransparency">0.15</float>
              <UDim2 name="Size"><XS>1</XS><XO>0</XO><YS>1</YS><YO>0</YO></UDim2>
            </Properties>
            <Item class="TextLabel" referent="${nextRef('LBL')}">
              <Properties>
                <string name="Name">Title</string>
                <string name="Text">${esc(title)}</string>
                <Color3uint8 name="TextColor3">${hexToColor3Uint8(hexColor)}</Color3uint8>
                <float name="BackgroundTransparency">1</float>
                <bool name="TextScaled">true</bool>
                <UDim2 name="Size"><XS>1</XS><XO>0</XO><YS>0.55</YS><YO>0</YO></UDim2>
              </Properties>
            </Item>
            <Item class="TextLabel" referent="${nextRef('LBL2')}">
              <Properties>
                <string name="Name">Sub</string>
                <string name="Text">${esc(subtitle)}</string>
                <Color3uint8 name="TextColor3">${hexToColor3Uint8('#e2e8f0')}</Color3uint8>
                <float name="BackgroundTransparency">1</float>
                <bool name="TextScaled">true</bool>
                <UDim2 name="Position"><XS>0</XS><XO>0</XO><YS>0.55</YS><YO>0</YO></UDim2>
                <UDim2 name="Size"><XS>1</XS><XO>0</XO><YS>0.4</YS><YO>0</YO></UDim2>
              </Properties>
            </Item>
          </Item>
        </Item>`;
}

function buildMilitaryUnitModelXml(u: UnitDefinition): string {
  const rootRef = nextRef('UNIT');
  const torsoRef = nextRef('TORSO');

  // Special Vehicle + Gunner Model: Technical Pickup Truck with Mounted Machine Gun
  if (u.id === 'pickup') {
    const pickupParts: string[] = [
      xmlPart({
        name: 'RankRing',
        size: [0.22, 8.2, 8.2],
        pos: [0, 0.12, 0],
        color: '#64748b',
        material: 288,
        shape: 2,
        rotZDeg: 90,
        canCollide: false,
        canQuery: false,
      }),
      // Stationary Armored Military Pickup Chassis
      xmlPart({ name: 'PickupChassis', size: [4.2, 1.1, 8.4], pos: [0, 1.4, 0], color: '#3f4d35', material: 1088, ref: torsoRef }),
      xmlPart({ name: 'PickupHood', size: [3.9, 1.1, 2.5], pos: [0, 2.25, -2.8], color: '#4a5d3f', material: 1088, canQuery: false }),
      xmlPart({ name: 'PickupGrille', size: [3.4, 0.85, 0.3], pos: [0, 2.15, -4.15], color: '#18181b', material: 1088, canQuery: false }),
      xmlPart({ name: 'PickupHeadlightL', size: [0.55, 0.35, 0.25], pos: [-1.35, 2.25, -4.18], color: '#fef08a', material: 288, canQuery: false }),
      xmlPart({ name: 'PickupHeadlightR', size: [0.55, 0.35, 0.25], pos: [1.35, 2.25, -4.18], color: '#fef08a', material: 288, canQuery: false }),
      xmlPart({ name: 'PickupCab', size: [4.0, 2.0, 2.6], pos: [0, 3.05, -0.5], color: '#4a5d3f', material: 1088, canQuery: true }),
      xmlPart({ name: 'PickupWindshield', size: [3.5, 1.1, 0.25], pos: [0, 3.25, -1.78], color: '#0ea5e9', material: 1568, rotXDeg: -14, canQuery: false }),
      xmlPart({ name: 'PickupBedSideL', size: [0.35, 1.2, 3.6], pos: [-1.92, 2.45, 2.4], color: '#37442e', material: 1088, canQuery: false }),
      xmlPart({ name: 'PickupBedSideR', size: [0.35, 1.2, 3.6], pos: [1.92, 2.45, 2.4], color: '#37442e', material: 1088, canQuery: false }),
      xmlPart({ name: 'PickupTailgate', size: [4.0, 1.1, 0.35], pos: [0, 2.4, 4.1], color: '#37442e', material: 1088, canQuery: false }),
      // 4 Wheels
      xmlPart({ name: 'Wheel_FL', size: [0.85, 1.8, 1.8], pos: [-2.15, 0.9, -2.55], color: '#18181b', material: 816, shape: 2, canQuery: false }),
      xmlPart({ name: 'Wheel_FR', size: [0.85, 1.8, 1.8], pos: [2.15, 0.9, -2.55], color: '#18181b', material: 816, shape: 2, canQuery: false }),
      xmlPart({ name: 'Wheel_RL', size: [0.85, 1.8, 1.8], pos: [-2.15, 0.9, 2.55], color: '#18181b', material: 816, shape: 2, canQuery: false }),
      xmlPart({ name: 'Wheel_RR', size: [0.85, 1.8, 1.8], pos: [2.15, 0.9, 2.55], color: '#18181b', material: 816, shape: 2, canQuery: false }),
      // Turret Post + Gunner Standing in Pickup Bed + Mounted Heavy Machine Gun
      xmlPart({ name: 'MGTripod', size: [0.35, 2.2, 0.35], pos: [0, 3.05, 1.7], color: '#1f2937', material: 1088, canQuery: false }),
      xmlPart({ name: 'GunnerTorso', size: [1.8, 1.8, 0.9], pos: [0, 3.3, 2.95], color: u.uniformColor, canQuery: false }),
      xmlPart({ name: 'GunnerVest', size: [1.95, 1.35, 1.1], color: u.vestColor, pos: [0, 3.35, 2.95], material: 1280, canQuery: false }),
      xmlPart({ name: 'Head', size: [1.1, 1.1, 1.1], pos: [0, 4.75, 2.95], color: '#ecc592', canQuery: true }),
      xmlPart({ name: 'GunnerHelmet', size: [1.32, 0.65, 1.38], pos: [0, 5.15, 2.95], color: u.helmetColor, material: 1088, canQuery: false }),
      xmlPart({ name: 'GunnerArmL', size: [0.75, 1.75, 0.75], pos: [-1.15, 3.65, 2.35], color: u.uniformColor, rotXDeg: 65, canQuery: false }),
      xmlPart({ name: 'GunnerArmR', size: [0.75, 1.75, 0.75], pos: [1.15, 3.65, 2.35], color: u.uniformColor, rotXDeg: 65, canQuery: false }),
      xmlPart({ name: 'MGReceiver', size: [0.65, 0.65, 2.1], pos: [0, 4.15, 1.25], color: '#111827', material: 1088, canQuery: false }),
      xmlPart({ name: 'MGAmmoBox', size: [0.7, 0.75, 0.95], pos: [-0.65, 4.05, 1.3], color: '#854d0e', material: 1088, canQuery: false }),
      xmlPart({ name: 'MGBarrel', size: [0.24, 0.24, 2.85], pos: [0, 4.2, -1.1], color: '#475569', material: 1088, canQuery: false }),
    ];

    return `    <Item class="Model" referent="${rootRef}">
      <Properties>
        <string name="Name">${esc(u.robloxName)}</string>
        <Ref name="PrimaryPart">${torsoRef}</Ref>
        <CoordinateFrame name="WorldPivot">
          <X>0</X><Y>3</Y><Z>0</Z>
          <R00>1</R00><R01>0</R01><R02>0</R02>
          <R10>0</R10><R11>1</R11><R12>0</R12>
          <R20>0</R20><R21>0</R21><R22>1</R22>
        </CoordinateFrame>
      </Properties>
${pickupParts.join('\n')}
    </Item>`;
  }

  // Special 6-Wheel Military Armored Personnel Carrier (APC)
  if (u.id === 'apc') {
    const apcParts: string[] = [
      xmlPart({ name: 'RankRing', size: [0.22, 9.2, 9.2], pos: [0, 0.12, 0], color: '#64748b', material: 288, shape: 2, rotZDeg: 90, canCollide: false, canQuery: false }),
      xmlPart({ name: 'APCHullLower', size: [5.2, 1.5, 9.8], pos: [0, 1.85, 0], color: '#18181b', material: 1088, ref: torsoRef }),
      xmlPart({ name: 'APCHullUpper', size: [5.0, 1.9, 9.2], pos: [0, 3.35, 0.15], color: '#3f5138', material: 1088, canQuery: true }),
      xmlPart({ name: 'APCHullGlacis', size: [4.8, 1.5, 2.1], pos: [0, 3.05, -4.4], color: '#4a5d3f', material: 1088, rotXDeg: 24, canQuery: false }),
      xmlPart({ name: 'Wheel_FL', size: [0.95, 2.0, 2.0], pos: [-2.65, 1.0, -3.2], color: '#18181b', material: 816, shape: 2, canQuery: false }),
      xmlPart({ name: 'Wheel_FR', size: [0.95, 2.0, 2.0], pos: [2.65, 1.0, -3.2], color: '#18181b', material: 816, shape: 2, canQuery: false }),
      xmlPart({ name: 'Wheel_ML', size: [0.95, 2.0, 2.0], pos: [-2.65, 1.0, 0], color: '#18181b', material: 816, shape: 2, canQuery: false }),
      xmlPart({ name: 'Wheel_MR', size: [0.95, 2.0, 2.0], pos: [2.65, 1.0, 0], color: '#18181b', material: 816, shape: 2, canQuery: false }),
      xmlPart({ name: 'Wheel_RL', size: [0.95, 2.0, 2.0], pos: [-2.65, 1.0, 3.2], color: '#18181b', material: 816, shape: 2, canQuery: false }),
      xmlPart({ name: 'Wheel_RR', size: [0.95, 2.0, 2.0], pos: [2.65, 1.0, 3.2], color: '#18181b', material: 816, shape: 2, canQuery: false }),
      xmlPart({ name: 'APCTurret', size: [3.1, 1.35, 3.4], pos: [0, 4.9, -0.2], color: '#4a5d3f', material: 1088, canQuery: true }),
      xmlPart({ name: 'APCMantlet', size: [1.3, 0.9, 1.2], pos: [0, 4.95, -2.1], color: '#1f2937', material: 1088, canQuery: false }),
      xmlPart({ name: 'APCBarrel', size: [0.38, 0.38, 4.4], pos: [0, 4.95, -4.4], color: '#111827', material: 1088, canQuery: false }),
      xmlPart({ name: 'APCMuzzleBrake', size: [0.56, 0.52, 0.65], pos: [0, 4.95, -6.6], color: '#475569', material: 1088, canQuery: false }),
    ];
    return `    <Item class="Model" referent="${rootRef}">
      <Properties>
        <string name="Name">${esc(u.robloxName)}</string>
        <Ref name="PrimaryPart">${torsoRef}</Ref>
        <CoordinateFrame name="WorldPivot">
          <X>0</X><Y>3</Y><Z>0</Z>
          <R00>1</R00><R01>0</R01><R02>0</R02>
          <R10>0</R10><R11>1</R11><R12>0</R12>
          <R20>0</R20><R21>0</R21><R22>1</R22>
        </CoordinateFrame>
      </Properties>
${apcParts.join('\n')}
    </Item>`;
  }

  // Special Heavy Combat Mech Robot (Minigun + Shoulder Rockets + Smash Fist)
  if (u.id === 'robot') {
    const robotParts: string[] = [
      xmlPart({ name: 'RankRing', size: [0.24, 7.2, 7.2], pos: [0, 0.12, 0], color: '#64748b', material: 288, shape: 2, rotZDeg: 90, canCollide: false, canQuery: false }),
      xmlPart({ name: 'RobotFootL', size: [1.8, 0.65, 2.5], pos: [-1.35, 0.55, -0.2], color: '#0f172a', material: 1088, canQuery: false }),
      xmlPart({ name: 'RobotFootR', size: [1.8, 0.65, 2.5], pos: [1.35, 0.55, -0.2], color: '#0f172a', material: 1088, canQuery: false }),
      xmlPart({ name: 'RobotShinL', size: [1.3, 2.5, 1.4], pos: [-1.35, 2.0, 0], color: '#334155', material: 1088, canQuery: false }),
      xmlPart({ name: 'RobotShinR', size: [1.3, 2.5, 1.4], pos: [1.35, 2.0, 0], color: '#334155', material: 1088, canQuery: false }),
      xmlPart({ name: 'RobotKneeL', size: [1.45, 0.85, 0.6], pos: [-1.35, 2.9, -0.65], color: '#f59e0b', material: 1088, canQuery: false }),
      xmlPart({ name: 'RobotKneeR', size: [1.45, 0.85, 0.6], pos: [1.35, 2.9, -0.65], color: '#f59e0b', material: 1088, canQuery: false }),
      xmlPart({ name: 'RobotThighL', size: [1.35, 1.8, 1.35], pos: [-1.35, 3.85, 0], color: '#0f172a', material: 1088, canQuery: false }),
      xmlPart({ name: 'RobotThighR', size: [1.35, 1.8, 1.35], pos: [1.35, 3.85, 0], color: '#0f172a', material: 1088, canQuery: false }),
      xmlPart({ name: 'RobotPelvis', size: [3.6, 1.0, 2.3], pos: [0, 4.8, 0], color: '#1e293b', material: 1088, canQuery: false }),
      xmlPart({ name: 'Torso', size: [4.4, 3.4, 2.8], pos: [0, 6.8, 0], color: '#334155', material: 1088, ref: torsoRef }),
      xmlPart({ name: 'ChestReactor', size: [1.2, 1.2, 0.45], pos: [0, 6.9, -1.55], color: '#38bdf8', material: 288, shape: 2, rotYDeg: 90, canQuery: false }),
      xmlPart({ name: 'Head', size: [2.1, 1.45, 1.9], pos: [0, 9.1, -0.1], color: '#334155', material: 1088, canQuery: true }),
      xmlPart({ name: 'RobotVisor', size: [1.75, 0.44, 0.3], pos: [0, 9.15, -1.0], color: '#ef4444', material: 288, canQuery: false }),
      xmlPart({ name: 'RocketPod', size: [1.75, 1.55, 2.45], pos: [-2.1, 8.95, -0.1], color: '#0f172a', material: 1088, canQuery: false }),
      xmlPart({ name: 'WarheadPod', size: [1.4, 1.15, 0.4], pos: [-2.1, 8.95, -1.4], color: '#f97316', material: 288, canQuery: false }),
      xmlPart({ name: 'MinigunShoulderR', size: [1.35, 1.35, 1.65], pos: [2.75, 7.5, -0.15], color: '#f59e0b', material: 1088, canQuery: false }),
      xmlPart({ name: 'MinigunHousing', size: [1.15, 1.15, 2.3], pos: [2.85, 6.9, -1.7], color: '#0f172a', material: 1088, canQuery: false }),
      xmlPart({ name: 'SmashShoulderL', size: [1.4, 1.35, 1.6], pos: [-2.8, 7.4, -0.1], color: '#f59e0b', material: 1088, canQuery: false }),
      xmlPart({ name: 'SmashForearmL', size: [1.25, 2.15, 1.45], pos: [-2.8, 5.95, -0.75], color: '#334155', material: 1088, rotXDeg: 25, canQuery: false }),
      xmlPart({ name: 'SmashFistL', size: [1.75, 1.7, 1.95], pos: [-2.8, 4.95, -1.55], color: '#0f172a', material: 1088, canQuery: false }),
      xmlPart({ name: 'SmashKnuckleL', size: [1.8, 0.6, 0.65], pos: [-2.8, 4.85, -2.4], color: '#f59e0b', material: 1088, canQuery: false }),
    ];
    for (let b = 0; b < 6; b++) {
      const a = (b / 6) * Math.PI * 2;
      robotParts.push(
        xmlPart({
          name: `MinigunBarrel_${b + 1}`,
          size: [0.22, 0.22, 2.75],
          pos: [Number((2.85 + Math.cos(a) * 0.34).toFixed(3)), Number((6.9 + Math.sin(a) * 0.34).toFixed(3)), -3.8],
          color: '#64748b',
          material: 1088,
          canQuery: false,
        })
      );
    }
    return `    <Item class="Model" referent="${rootRef}">
      <Properties>
        <string name="Name">${esc(u.robloxName)}</string>
        <Ref name="PrimaryPart">${torsoRef}</Ref>
        <CoordinateFrame name="WorldPivot">
          <X>0</X><Y>3</Y><Z>0</Z>
          <R00>1</R00><R01>0</R01><R02>0</R02>
          <R10>0</R10><R11>1</R11><R12>0</R12>
          <R20>0</R20><R21>0</R21><R22>1</R22>
        </CoordinateFrame>
      </Properties>
${robotParts.join('\n')}
    </Item>`;
  }

  const gearParts: string[] = [
    xmlPart({
      name: 'RankRing',
      size: [0.22, 3.6, 3.6],
      pos: [0, 0.12, 0],
      color: '#64748b',
      material: 288,
      shape: 2,
      rotZDeg: 90,
      canCollide: false,
      canQuery: false,
    }),
    xmlPart({ name: 'LeftBoot', size: [1.08, 0.55, 1.24], pos: [-0.5, 0.28, -0.08], color: '#18181b', material: 816, canQuery: false }),
    xmlPart({ name: 'RightBoot', size: [1.08, 0.55, 1.24], pos: [0.5, 0.28, -0.08], color: '#18181b', material: 816, canQuery: false }),
    xmlPart({ name: 'LeftKneePad', size: [1.06, 0.42, 0.28], pos: [-0.5, 1.15, -0.45], color: '#27272a', canQuery: false }),
    xmlPart({ name: 'RightKneePad', size: [1.06, 0.42, 0.28], pos: [0.5, 1.15, -0.45], color: '#27272a', canQuery: false }),
    xmlPart({ name: 'TacticalVest', size: [2.16, 1.48, 1.24], pos: [0, 3.05, 0], color: u.vestColor, material: 1280, canQuery: false }),
    xmlPart({ name: 'TacticalBelt', size: [2.14, 0.32, 1.18], pos: [0, 2.15, 0], color: '#1f2937', canQuery: false }),
    xmlPart({ name: 'ChestPouchL', size: [0.55, 0.65, 0.28], pos: [-0.55, 2.85, -0.68], color: u.helmetColor, canQuery: false }),
    xmlPart({ name: 'ChestPouchR', size: [0.55, 0.65, 0.28], pos: [0.55, 2.85, -0.68], color: u.helmetColor, canQuery: false }),
    xmlPart({ name: 'LeftGlove', size: [1.04, 0.45, 1.04], pos: [-1.5, 2.2, -0.45], color: '#18181b', canQuery: false }),
    xmlPart({ name: 'RightGlove', size: [1.04, 0.45, 1.04], pos: [1.5, 2.55, -0.95], color: '#18181b', canQuery: false }),
    xmlPart({ name: 'Helmet', size: [1.46, 0.72, 1.52], pos: [0, 5.05, 0.04], color: u.helmetColor, material: 1088, canQuery: false }),
    xmlPart({ name: 'HelmetRim', size: [1.54, 0.16, 1.58], pos: [0, 4.76, 0.04], color: '#1f2937', material: 1088, canQuery: false }),
    xmlPart({
      name: 'Goggles',
      size: [1.26, 0.34, 0.22],
      pos: [0, 4.65, -0.64],
      color: u.id === 'sniper' ? '#0ea5e9' : u.id === 'fpv' ? '#22d3ee' : u.id === 'flamethrower' ? '#fb923c' : '#334155',
      material: u.id === 'fpv' || u.id === 'flamethrower' ? 288 : 1568,
      canQuery: false,
    }),
    xmlPart({ name: 'NVGMount', size: [0.36, 0.32, 0.25], pos: [0, 5.05, -0.78], color: '#0f172a', material: 1088, canQuery: false }),
  ];

  if (u.id === 'minigun') {
    gearParts.push(
      xmlPart({ name: 'AmmoBackpack', size: [1.65, 1.75, 0.95], pos: [0, 3.1, 0.92], color: '#1f2937', material: 1088, canQuery: false }),
      xmlPart({ name: 'ShoulderArmorL', size: [1.2, 0.55, 1.25], pos: [-1.55, 3.85, 0], color: '#27272a', material: 1088, canQuery: false }),
      xmlPart({ name: 'ShoulderArmorR', size: [1.2, 0.55, 1.25], pos: [1.55, 3.85, 0], color: '#27272a', material: 1088, canQuery: false })
    );
  } else if (u.id === 'sniper') {
    gearParts.push(
      xmlPart({ name: 'GhillieHood', size: [1.62, 0.9, 1.65], pos: [0, 4.95, 0.1], color: '#365314', material: 1280, canQuery: false }),
      xmlPart({ name: 'CamoCloak', size: [2.2, 1.6, 0.45], pos: [0, 3.1, 0.72], color: '#3f6212', material: 1280, canQuery: false })
    );
  } else if (u.id === 'grenadier') {
    gearParts.push(
      xmlPart({ name: 'RocketPack', size: [1.3, 1.6, 0.75], pos: [0, 3.15, 0.85], color: '#3f4a32', material: 1088, canQuery: false })
    );
  } else if (u.id === 'flamethrower' || u.id === 'cryo') {
    const tankHex = u.id === 'cryo' ? '#0284c7' : '#dc2626';
    const tankMat = u.id === 'cryo' ? 288 : 1088;
    gearParts.push(
      xmlPart({ name: 'FuelTankL', size: [0.68, 1.75, 0.68], pos: [-0.48, 3.15, 0.88], color: tankHex, material: tankMat, shape: 2, rotZDeg: 90, canQuery: false }),
      xmlPart({ name: 'FuelTankR', size: [0.68, 1.75, 0.68], pos: [0.48, 3.15, 0.88], color: tankHex, material: tankMat, shape: 2, rotZDeg: 90, canQuery: false }),
      xmlPart({ name: 'GasMask', size: [0.85, 0.52, 0.5], pos: [0, 4.35, -0.68], color: '#18181b', material: 1088, canQuery: false })
    );
  } else if (u.id === 'tesla') {
    gearParts.push(
      xmlPart({ name: 'TeslaCoilPack', size: [1.1, 1.9, 1.1], pos: [0, 3.35, 1.05], color: '#0f172a', material: 1088, shape: 2, rotZDeg: 90, canQuery: false }),
      xmlPart({ name: 'TeslaOrb', size: [1.0, 1.0, 1.0], pos: [0, 4.55, 1.05], color: '#38bdf8', material: 288, shape: 0, canQuery: false })
    );
  } else if (u.id === 'fpv') {
    gearParts.push(
      xmlPart({ name: 'FPVAntennaL', size: [0.14, 0.85, 0.14], pos: [-0.55, 5.45, -0.2], color: '#0f172a', material: 1088, canQuery: false }),
      xmlPart({ name: 'FPVAntennaR', size: [0.14, 0.85, 0.14], pos: [0.55, 5.45, -0.2], color: '#0f172a', material: 1088, canQuery: false })
    );
  }

  const weaponParts: string[] = [];
  if (u.id === 'pistol') {
    weaponParts.push(
      xmlPart({ name: 'PistolSlide', size: [0.24, 0.28, 1.35], pos: [1.5, 2.95, -1.68], color: '#1e293b', material: 1088, canQuery: false }),
      xmlPart({ name: 'PistolFrame', size: [0.22, 0.2, 1.12], pos: [1.5, 2.75, -1.55], color: '#334155', material: 1088, canQuery: false }),
      xmlPart({ name: 'PistolGrip', size: [0.22, 0.58, 0.3], pos: [1.5, 2.48, -1.2], color: '#0f172a', rotXDeg: 14, canQuery: false }),
      xmlPart({ name: 'PistolSuppressor', size: [0.22, 0.22, 0.72], pos: [1.5, 2.94, -2.62], color: '#0f172a', material: 1088, shape: 2, rotYDeg: 90, canQuery: false }),
      xmlPart({ name: 'PistolReflexSight', size: [0.2, 0.16, 0.34], pos: [1.5, 3.16, -1.55], color: '#0ea5e9', material: 1568, canQuery: false }),
      xmlPart({ name: 'PistolLaser', size: [0.16, 0.16, 0.45], pos: [1.5, 2.64, -1.85], color: '#ef4444', material: 288, canQuery: false })
    );
  } else if (u.id === 'rifle') {
    weaponParts.push(
      xmlPart({ name: 'RifleReceiver', size: [0.3, 0.44, 1.75], pos: [1.1, 2.85, -1.55], color: '#1f2937', material: 1088, canQuery: false }),
      xmlPart({ name: 'RifleRailHandguard', size: [0.3, 0.36, 1.28], pos: [1.1, 2.88, -2.88], color: '#334155', material: 1088, canQuery: false }),
      xmlPart({ name: 'RifleBarrel', size: [0.14, 0.14, 1.15], pos: [1.1, 2.9, -3.9], color: '#475569', material: 1088, shape: 2, rotYDeg: 90, canQuery: false }),
      xmlPart({ name: 'RifleFlashHider', size: [0.22, 0.22, 0.35], pos: [1.1, 2.9, -4.55], color: '#0f172a', material: 1088, shape: 2, rotYDeg: 90, canQuery: false }),
      xmlPart({ name: 'RifleStock', size: [0.26, 0.5, 1.05], pos: [1.1, 2.78, -0.35], color: '#111827', canQuery: false }),
      xmlPart({ name: 'RifleForegrip', size: [0.18, 0.42, 0.22], pos: [1.1, 2.52, -2.75], color: '#0f172a', canQuery: false }),
      xmlPart({ name: 'RifleMag', size: [0.22, 0.9, 0.36], pos: [1.1, 2.26, -1.75], color: '#27272a', material: 1088, rotXDeg: -16, canQuery: false }),
      xmlPart({ name: 'RifleHoloOptic', size: [0.24, 0.3, 0.62], pos: [1.1, 3.2, -1.45], color: '#0f172a', material: 1088, canQuery: false })
    );
  } else if (u.id === 'flamethrower') {
    weaponParts.push(
      xmlPart({ name: 'FlamerBody', size: [0.42, 0.46, 1.75], pos: [1.1, 2.8, -1.75], color: '#27272a', material: 1088, canQuery: false }),
      xmlPart({ name: 'FlamerNozzle', size: [0.28, 0.28, 1.25], pos: [1.1, 2.85, -3.15], color: '#ea580c', material: 1088, shape: 2, rotYDeg: 90, canQuery: false }),
      xmlPart({ name: 'FlamerFuelDrum', size: [0.36, 0.65, 0.45], pos: [1.1, 2.35, -1.85], color: '#dc2626', material: 1088, canQuery: false }),
      xmlPart({ name: 'FlamerPilotSpark', size: [0.26, 0.26, 0.32], pos: [1.1, 2.9, -3.88], color: '#fde047', material: 288, canQuery: false })
    );
  } else if (u.id === 'grenadier') {
    weaponParts.push(
      xmlPart({ name: 'RPGTubing', size: [0.55, 0.55, 3.6], pos: [1.45, 3.45, -1.1], color: '#3f4a32', material: 1088, shape: 2, rotYDeg: 90, canQuery: false }),
      xmlPart({ name: 'RPGHeatguard', size: [0.64, 0.64, 1.3], pos: [1.45, 3.45, -0.6], color: '#78350f', material: 512, canQuery: false }),
      xmlPart({ name: 'RPGExhaustCone', size: [0.72, 0.72, 0.6], pos: [1.45, 3.45, 0.9], color: '#1f2937', material: 1088, canQuery: false }),
      xmlPart({ name: 'RPGGrip1', size: [0.24, 0.6, 0.28], pos: [1.45, 2.95, -1.55], color: '#18181b', canQuery: false }),
      xmlPart({ name: 'RPGGrip2', size: [0.24, 0.55, 0.28], pos: [1.45, 2.98, -2.35], color: '#18181b', canQuery: false }),
      xmlPart({ name: 'RPGWarheadCone', size: [0.68, 0.68, 0.95], pos: [1.45, 3.45, -3.25], color: '#f97316', material: 1088, canQuery: false }),
      xmlPart({ name: 'RPGWarheadTip', size: [0.36, 0.36, 0.45], pos: [1.45, 3.45, -3.85], color: '#facc15', material: 1088, canQuery: false })
    );
  } else if (u.id === 'sniper') {
    weaponParts.push(
      xmlPart({ name: 'SniperStock', size: [0.26, 0.45, 1.95], pos: [1.05, 2.85, -1.0], color: '#3f4a32', material: 1280, canQuery: false }),
      xmlPart({ name: 'SniperReceiver', size: [0.28, 0.38, 1.35], pos: [1.05, 2.92, -1.9], color: '#18181b', material: 1088, canQuery: false }),
      xmlPart({ name: 'SniperLongBarrel', size: [0.16, 0.16, 2.85], pos: [1.05, 2.98, -3.95], color: '#334155', material: 1088, shape: 2, rotYDeg: 90, canQuery: false }),
      xmlPart({ name: 'SniperMuzzleBrake', size: [0.32, 0.26, 0.55], pos: [1.05, 2.98, -5.45], color: '#0f172a', material: 1088, canQuery: false }),
      xmlPart({ name: 'SniperScopeTube', size: [0.28, 0.28, 1.55], pos: [1.05, 3.3, -1.95], color: '#0f172a', material: 1088, shape: 2, rotYDeg: 90, canQuery: false }),
      xmlPart({ name: 'SniperScopeLens', size: [0.34, 0.34, 0.28], pos: [1.05, 3.3, -2.72], color: '#0ea5e9', material: 1568, canQuery: false }),
      xmlPart({ name: 'SniperBipod', size: [0.75, 0.58, 0.22], pos: [1.05, 2.55, -3.2], color: '#27272a', material: 1088, canQuery: false })
    );
  } else if (u.id === 'shotgun') {
    weaponParts.push(
      xmlPart({ name: 'ShotgunBody', size: [0.38, 0.44, 1.95], pos: [1.1, 2.82, -1.6], color: '#1e293b', material: 1088, canQuery: false }),
      xmlPart({ name: 'ShotgunPump', size: [0.42, 0.34, 0.95], pos: [1.1, 2.66, -2.65], color: '#78350f', material: 512, canQuery: false }),
      xmlPart({ name: 'ShotgunBarrel', size: [0.22, 0.22, 1.75], pos: [1.1, 2.94, -3.15], color: '#475569', material: 1088, shape: 2, rotYDeg: 90, canQuery: false }),
      xmlPart({ name: 'ShotgunUnderTube', size: [0.18, 0.18, 1.5], pos: [1.1, 2.74, -3.0], color: '#334155', material: 1088, shape: 2, rotYDeg: 90, canQuery: false })
    );
  } else if (u.id === 'smg' || u.id === 'commando') {
    weaponParts.push(
      xmlPart({ name: 'SMGBodyR', size: [0.28, 0.38, 1.45], pos: [1.15, 2.82, -1.55], color: '#1e293b', material: 1088, canQuery: false }),
      xmlPart({ name: 'SMGBarrelR', size: [0.16, 0.16, 0.85], pos: [1.15, 2.86, -2.55], color: '#0f172a', material: 1088, canQuery: false }),
      xmlPart({ name: 'SMGMagR', size: [0.18, 0.72, 0.24], pos: [1.15, 2.34, -1.7], color: '#475569', material: 1088, canQuery: false })
    );
    if (u.id === 'commando') {
      weaponParts.push(
        xmlPart({ name: 'SMGBodyL', size: [0.28, 0.38, 1.45], pos: [-1.15, 2.82, -1.55], color: '#1e293b', material: 1088, canQuery: false }),
        xmlPart({ name: 'SMGBarrelL', size: [0.16, 0.16, 0.85], pos: [-1.15, 2.86, -2.55], color: '#0f172a', material: 1088, canQuery: false })
      );
    }
  } else if (u.id === 'cryo') {
    weaponParts.push(
      xmlPart({ name: 'CryoBody', size: [0.42, 0.46, 1.75], pos: [1.1, 2.8, -1.75], color: '#0f172a', material: 1088, canQuery: false }),
      xmlPart({ name: 'CryoNozzle', size: [0.3, 0.3, 1.3], pos: [1.1, 2.85, -3.15], color: '#0284c7', material: 1088, canQuery: false }),
      xmlPart({ name: 'CryoTip', size: [0.34, 0.34, 0.35], pos: [1.1, 2.9, -3.88], color: '#bae6fd', material: 288, canQuery: false })
    );
  } else if (u.id === 'mortar') {
    weaponParts.push(
      xmlPart({ name: 'MortarBasePlate', size: [1.75, 0.28, 1.75], pos: [0, 0.25, -1.75], color: '#1e293b', material: 1088, canQuery: false }),
      xmlPart({ name: 'MortarTube', size: [0.68, 2.85, 0.68], pos: [0, 1.65, -2.1], color: '#3f4a32', material: 1088, rotXDeg: 26, canQuery: false })
    );
  } else if (u.id === 'tesla') {
    weaponParts.push(
      xmlPart({ name: 'TeslaGunBody', size: [0.4, 0.48, 1.75], pos: [1.1, 2.82, -1.7], color: '#1e293b', material: 1088, canQuery: false }),
      xmlPart({ name: 'TeslaGunProng', size: [0.55, 0.55, 0.55], pos: [1.1, 2.86, -2.85], color: '#38bdf8', material: 288, shape: 0, canQuery: false })
    );
  } else if (u.id === 'antiair') {
    weaponParts.push(
      xmlPart({ name: 'AAShield', size: [1.9, 1.35, 0.2], pos: [0, 2.9, -1.85], color: '#3f4a32', material: 1088, canQuery: false }),
      xmlPart({ name: 'AABarrelL', size: [0.22, 0.22, 2.95], pos: [-0.42, 2.95, -3.1], color: '#1f2937', material: 1088, canQuery: false }),
      xmlPart({ name: 'AABarrelR', size: [0.22, 0.22, 2.95], pos: [0.42, 2.95, -3.1], color: '#1f2937', material: 1088, canQuery: false })
    );
  } else if (u.id === 'railgun') {
    weaponParts.push(
      xmlPart({ name: 'RailBody', size: [0.42, 0.55, 2.25], pos: [1.05, 2.92, -1.65], color: '#1e293b', material: 1088, canQuery: false }),
      xmlPart({ name: 'RailUpper', size: [0.22, 0.16, 3.25], pos: [1.05, 3.12, -3.65], color: '#475569', material: 1088, canQuery: false }),
      xmlPart({ name: 'RailLower', size: [0.22, 0.16, 3.25], pos: [1.05, 2.78, -3.65], color: '#475569', material: 1088, canQuery: false }),
      xmlPart({ name: 'RailCore', size: [0.16, 0.16, 3.1], pos: [1.05, 2.95, -3.65], color: '#22d3ee', material: 288, canQuery: false })
    );
  } else if (u.id === 'fpv') {
    weaponParts.push(
      // RC Controller in operator hands
      xmlPart({ name: 'ControllerBody', size: [1.15, 0.28, 0.72], pos: [0, 2.85, -1.35], color: '#1e293b', material: 1088, canQuery: false }),
      xmlPart({ name: 'ControllerAntenna', size: [0.12, 0.8, 0.12], pos: [0, 3.35, -1.65], color: '#38bdf8', material: 288, canQuery: false }),
      // Hovering FPV Combat Quadcopter Drone above operator
      xmlPart({ name: 'DroneBody', size: [0.9, 0.36, 1.1], pos: [0, 7.2, -1.4], color: '#0f172a', material: 1088, canQuery: false }),
      xmlPart({ name: 'DroneCharge', size: [0.45, 0.32, 0.75], pos: [0, 6.82, -1.4], color: '#f97316', material: 1088, canQuery: false }),
      xmlPart({ name: 'DroneArm1', size: [2.2, 0.14, 0.16], pos: [0, 7.25, -1.4], color: '#334155', rotYDeg: 45, canQuery: false }),
      xmlPart({ name: 'DroneArm2', size: [2.2, 0.14, 0.16], pos: [0, 7.25, -1.4], color: '#334155', rotYDeg: -45, canQuery: false }),
      xmlPart({ name: 'DroneRotor1', size: [0.85, 0.08, 0.85], pos: [-0.8, 7.36, -0.6], color: '#22d3ee', material: 288, transparency: 0.35, canQuery: false }),
      xmlPart({ name: 'DroneRotor2', size: [0.85, 0.08, 0.85], pos: [0.8, 7.36, -0.6], color: '#22d3ee', material: 288, transparency: 0.35, canQuery: false }),
      xmlPart({ name: 'DroneRotor3', size: [0.85, 0.08, 0.85], pos: [-0.8, 7.36, -2.2], color: '#22d3ee', material: 288, transparency: 0.35, canQuery: false }),
      xmlPart({ name: 'DroneRotor4', size: [0.85, 0.08, 0.85], pos: [0.8, 7.36, -2.2], color: '#22d3ee', material: 288, transparency: 0.35, canQuery: false })
    );
  } else {
    weaponParts.push(
      xmlPart({ name: 'MinigunMotor', size: [0.85, 0.85, 1.55], pos: [1.25, 2.45, -1.35], color: '#1e293b', material: 1088, canQuery: false }),
      xmlPart({ name: 'MinigunHandle', size: [0.75, 0.42, 0.26], pos: [1.25, 3.05, -1.35], color: '#0f172a', material: 1088, canQuery: false }),
      xmlPart({ name: 'MinigunClamp', size: [0.68, 0.68, 0.22], pos: [1.25, 2.45, -3.35], color: '#334155', material: 1088, canQuery: false }),
      xmlPart({ name: 'MinigunAmmoChute', size: [0.42, 0.42, 1.6], pos: [1.1, 2.65, -0.15], color: '#b45309', material: 1088, canQuery: false })
    );
    for (let b = 0; b < 6; b++) {
      const a = (b / 6) * Math.PI * 2;
      const bx = 1.25 + Math.cos(a) * 0.2;
      const by = 2.45 + Math.sin(a) * 0.2;
      weaponParts.push(
        xmlPart({
          name: `MinigunBarrel_${b + 1}`,
          size: [0.12, 0.12, 2.35],
          pos: [Number(bx.toFixed(3)), Number(by.toFixed(3)), -3.25],
          color: '#64748b',
          material: 1088,
          canQuery: false,
        })
      );
    }
  }

  return `    <Item class="Model" referent="${rootRef}">
      <Properties>
        <string name="Name">${esc(u.robloxName)}</string>
        <Ref name="PrimaryPart">${torsoRef}</Ref>
        <CoordinateFrame name="WorldPivot">
          <X>0</X><Y>3</Y><Z>0</Z>
          <R00>1</R00><R01>0</R01><R02>0</R02>
          <R10>0</R10><R11>1</R11><R12>0</R12>
          <R20>0</R20><R21>0</R21><R22>1</R22>
        </CoordinateFrame>
      </Properties>
${xmlPart({ name: 'Torso', size: [2, 2, 1], pos: [0, 3, 0], color: u.uniformColor, ref: torsoRef })}
${xmlPart({ name: 'Head', size: [1.2, 1.2, 1.2], pos: [0, 4.6, 0], color: '#ecc592', canQuery: true })}
${xmlPart({ name: 'LeftArm', size: [1, 2, 1], pos: [-1.5, 3, -0.2], color: u.uniformColor, rotXDeg: 20, canQuery: false })}
${xmlPart({ name: 'RightArm', size: [1, 2, 1], pos: [1.5, 3, -0.55], color: u.uniformColor, rotXDeg: 55, canQuery: false })}
${xmlPart({ name: 'LeftLeg', size: [1, 2, 1], pos: [-0.5, 1, 0], color: u.uniformColor, canQuery: true })}
${xmlPart({ name: 'RightLeg', size: [1, 2, 1], pos: [0.5, 1, 0], color: u.uniformColor, canQuery: true })}
${gearParts.join('\n')}
${weaponParts.join('\n')}
    </Item>`;
}

function buildZombieModelXml(id: ZombieTypeId): string {
  const z = ZOMBIE_DEFINITIONS[id];
  const s = z.scale;
  const rootRef = nextRef('ZOMBIE');
  const rootPartRef = nextRef('ZROOT');
  const torsoRef = nextRef('ZTORSO');
  const headRef = nextRef('ZHEAD');
  const lArmRef = nextRef('ZLARM');
  const rArmRef = nextRef('ZRARM');
  const lLegRef = nextRef('ZLLEG');
  const rLegRef = nextRef('ZRLEG');

  const extraParts: string[] = [];
  const extraWelds: string[] = [];

  if (id === 'armored') {
    const vestRef = nextRef('ZARMOR');
    const helmRef = nextRef('ZHELM');
    const shieldRef = nextRef('ZSHIELD');
    extraParts.push(
      xmlPart({ name: 'ArmorChest', size: [2.25 * s, 1.6 * s, 1.28 * s], pos: [0, 3.05 * s, 0], color: '#475569', material: 1088, anchored: false, canCollide: false, canQuery: false, ref: vestRef }),
      xmlPart({ name: 'ArmorHelmet', size: [1.45 * s, 0.72 * s, 1.48 * s], pos: [0, 5.0 * s, 0], color: '#334155', material: 1088, anchored: false, canCollide: false, canQuery: false, ref: helmRef }),
      xmlPart({ name: 'RiotShield', size: [2.1 * s, 2.8 * s, 0.35 * s], pos: [-0.9 * s, 3.0 * s, -1.2 * s], color: '#1e293b', material: 1088, anchored: false, canCollide: false, canQuery: false, ref: shieldRef })
    );
    extraWelds.push(
      xmlWeld(rootPartRef, vestRef, 'WeldArmor'),
      xmlWeld(rootPartRef, helmRef, 'WeldHelm'),
      xmlWeld(rootPartRef, shieldRef, 'WeldShield')
    );
  } else if (id === 'toxic') {
    const cry1Ref = nextRef('ZTOX1');
    const cry2Ref = nextRef('ZTOX2');
    extraParts.push(
      xmlPart({ name: 'ToxicCrystalL', size: [0.6 * s, 1.4 * s, 0.6 * s], pos: [-0.7 * s, 3.8 * s, 0.55 * s], color: '#a3e635', material: 288, anchored: false, canCollide: false, canQuery: false, rotZDeg: 22, ref: cry1Ref }),
      xmlPart({ name: 'ToxicCrystalR', size: [0.55 * s, 1.2 * s, 0.55 * s], pos: [0.65 * s, 3.7 * s, 0.65 * s], color: '#bef264', material: 288, anchored: false, canCollide: false, canQuery: false, rotZDeg: -18, ref: cry2Ref })
    );
    extraWelds.push(
      xmlWeld(rootPartRef, cry1Ref, 'WeldToxL'),
      xmlWeld(rootPartRef, cry2Ref, 'WeldToxR')
    );
  } else if (id === 'tank') {
    const padLRef = nextRef('ZTPADL');
    const padRRef = nextRef('ZTPADR');
    extraParts.push(
      xmlPart({ name: 'TankShoulderL', size: [1.35 * s, 0.9 * s, 1.35 * s], pos: [-1.5 * s, 3.85 * s, 0], color: '#334155', material: 1088, anchored: false, canCollide: false, canQuery: false, ref: padLRef }),
      xmlPart({ name: 'TankShoulderR', size: [1.35 * s, 0.9 * s, 1.35 * s], pos: [1.5 * s, 3.85 * s, 0], color: '#334155', material: 1088, anchored: false, canCollide: false, canQuery: false, ref: padRRef })
    );
    extraWelds.push(
      xmlWeld(rootPartRef, padLRef, 'WeldTankL'),
      xmlWeld(rootPartRef, padRRef, 'WeldTankR')
    );
  } else if (id === 'boss') {
    const crownRef = nextRef('ZBCROWN');
    const coreRef = nextRef('ZBCORE');
    const bossLRef = nextRef('ZBSL');
    const bossRRef = nextRef('ZBSR');
    extraParts.push(
      xmlPart({ name: 'BossCrown', size: [1.65 * s, 0.65 * s, 1.65 * s], pos: [0, 5.15 * s, 0], color: '#eab308', material: 1088, anchored: false, canCollide: false, canQuery: false, ref: crownRef }),
      xmlPart({ name: 'BossCore', size: [0.95 * s, 0.95 * s, 0.35 * s], pos: [0, 3.1 * s, -0.55 * s], color: '#ef4444', material: 288, anchored: false, canCollide: false, canQuery: false, ref: coreRef }),
      xmlPart({ name: 'BossPaudronL', size: [1.5 * s, 1.05 * s, 1.45 * s], pos: [-1.55 * s, 3.95 * s, 0], color: '#7f1d1d', material: 1088, anchored: false, canCollide: false, canQuery: false, ref: bossLRef }),
      xmlPart({ name: 'BossPaudronR', size: [1.5 * s, 1.05 * s, 1.45 * s], pos: [1.55 * s, 3.95 * s, 0], color: '#7f1d1d', material: 1088, anchored: false, canCollide: false, canQuery: false, ref: bossRRef })
    );
    extraWelds.push(
      xmlWeld(rootPartRef, crownRef, 'WeldCrown'),
      xmlWeld(rootPartRef, coreRef, 'WeldCore'),
      xmlWeld(rootPartRef, bossLRef, 'WeldBossL'),
      xmlWeld(rootPartRef, bossRRef, 'WeldBossR')
    );
  }

  if (id === 'giantBoss') {
    const chestRef = nextRef('ZGCHEST');
    const coreRef = nextRef('ZGCORE');
    const crownRef = nextRef('ZGCROWN');
    const hornLRef = nextRef('ZGHRL');
    const hornRRef = nextRef('ZGHRR');
    const padLRef = nextRef('ZGPADL');
    const padRRef = nextRef('ZGPADR');
    const ringRef = nextRef('ZGRING');

    return `    <Item class="Model" referent="${rootRef}">
      <Properties>
        <string name="Name">${esc(z.robloxName)}</string>
        <Ref name="PrimaryPart">${rootPartRef}</Ref>
      </Properties>
      <Item class="Humanoid" referent="${nextRef('HUM')}">
        <Properties>
          <string name="Name">Humanoid</string>
          <float name="MaxHealth">${z.hp}</float>
          <float name="Health">${z.hp}</float>
          <float name="WalkSpeed">${z.walkSpeedRoblox}</float>
          <float name="HipHeight">${2 * s}</float>
        </Properties>
      </Item>
${xmlPart({ name: 'HumanoidRootPart', size: [2 * s, 2 * s, 1 * s], pos: [0, 3 * s, 0], color: z.skinColor, anchored: false, canCollide: true, canQuery: false, transparency: 1, ref: rootPartRef })}
${xmlPart({ name: 'Torso', size: [2 * s, 2 * s, 1 * s], pos: [0, 3 * s, 0], color: z.shirtColor, anchored: false, canCollide: false, canQuery: false, ref: torsoRef })}
${xmlPart({ name: 'Head', size: [1.2 * s, 1.2 * s, 1.2 * s], pos: [0, 4.6 * s, 0], color: z.skinColor, anchored: false, canCollide: false, canQuery: false, ref: headRef })}
${xmlPart({ name: 'LeftArm', size: [1.15 * s, 2.1 * s, 1.15 * s], pos: [-1.58 * s, 3 * s, 0], color: z.skinColor, anchored: false, canCollide: false, canQuery: false, ref: lArmRef })}
${xmlPart({ name: 'RightArm', size: [1.15 * s, 2.1 * s, 1.15 * s], pos: [1.58 * s, 3 * s, 0], color: z.skinColor, anchored: false, canCollide: false, canQuery: false, ref: rArmRef })}
${xmlPart({ name: 'LeftLeg', size: [1.05 * s, 2 * s, 1.05 * s], pos: [-0.54 * s, 1 * s, 0], color: '#111827', anchored: false, canCollide: false, canQuery: false, ref: lLegRef })}
${xmlPart({ name: 'RightLeg', size: [1.05 * s, 2 * s, 1.05 * s], pos: [0.54 * s, 1 * s, 0], color: '#111827', anchored: false, canCollide: false, canQuery: false, ref: rLegRef })}
${xmlPart({ name: 'GiantChestPlate', size: [2.25 * s, 1.65 * s, 1.28 * s], pos: [0, 3.05 * s, 0], color: '#1e1b4b', material: 1088, anchored: false, canCollide: false, canQuery: false, ref: chestRef })}
${xmlPart({ name: 'GiantCore', size: [0.95 * s, 0.95 * s, 0.4 * s], pos: [0, 3.1 * s, -0.62 * s], color: '#f43f5e', material: 288, anchored: false, canCollide: false, canQuery: false, ref: coreRef })}
${xmlPart({ name: 'GiantCrown', size: [1.65 * s, 0.55 * s, 1.65 * s], pos: [0, 5.2 * s, 0], color: '#f59e0b', material: 1088, anchored: false, canCollide: false, canQuery: false, ref: crownRef })}
${xmlPart({ name: 'GiantHornL', size: [0.42 * s, 1.35 * s, 0.42 * s], pos: [-0.75 * s, 5.75 * s, -0.15 * s], color: '#f43f5e', material: 288, anchored: false, canCollide: false, canQuery: false, rotZDeg: 20, ref: hornLRef })}
${xmlPart({ name: 'GiantHornR', size: [0.42 * s, 1.35 * s, 0.42 * s], pos: [0.75 * s, 5.75 * s, -0.15 * s], color: '#f43f5e', material: 288, anchored: false, canCollide: false, canQuery: false, rotZDeg: -20, ref: hornRRef })}
${xmlPart({ name: 'GiantPaudronL', size: [1.55 * s, 1.15 * s, 1.55 * s], pos: [-1.62 * s, 4.05 * s, 0], color: '#1e1b4b', material: 1088, anchored: false, canCollide: false, canQuery: false, ref: padLRef })}
${xmlPart({ name: 'GiantPaudronR', size: [1.55 * s, 1.15 * s, 1.55 * s], pos: [1.62 * s, 4.05 * s, 0], color: '#1e1b4b', material: 1088, anchored: false, canCollide: false, canQuery: false, ref: padRRef })}
${xmlPart({ name: 'GiantShockwave', size: [0.35, 4.5 * s, 4.5 * s], pos: [0, 0.25, 0], color: '#f43f5e', material: 288, shape: 2, rotZDeg: 90, transparency: 0.45, anchored: false, canCollide: false, canQuery: false, ref: ringRef })}
${xmlMotor6D(rootPartRef, torsoRef, 'JointTorso', [0, 0, 0], [0, 0, 0])}
${xmlMotor6D(torsoRef, lArmRef, 'JointLArm', [-1.58 * s, 0.85 * s, 0], [0, 0.85 * s, 0])}
${xmlMotor6D(torsoRef, rArmRef, 'JointRArm', [1.58 * s, 0.85 * s, 0], [0, 0.85 * s, 0])}
${xmlMotor6D(rootPartRef, lLegRef, 'JointLLeg', [-0.54 * s, -1.0 * s, 0], [0, 1.0 * s, 0])}
${xmlMotor6D(rootPartRef, rLegRef, 'JointRLeg', [0.54 * s, -1.0 * s, 0], [0, 1.0 * s, 0])}
${xmlMotor6D(torsoRef, coreRef, 'JointCore', [0, 0.1 * s, -0.62 * s], [0, 0, 0])}
${xmlWeld(torsoRef, headRef, 'WeldHead')}
${xmlWeld(torsoRef, chestRef, 'WeldChest')}
${xmlWeld(torsoRef, crownRef, 'WeldCrown')}
${xmlWeld(torsoRef, hornLRef, 'WeldHornL')}
${xmlWeld(torsoRef, hornRRef, 'WeldHornR')}
${xmlWeld(torsoRef, padLRef, 'WeldPadL')}
${xmlWeld(torsoRef, padRRef, 'WeldPadR')}
${xmlWeld(rootPartRef, ringRef, 'WeldShockwave')}
      <Item class="IntValue" referent="${nextRef('REW')}">
        <Properties>
          <string name="Name">Reward</string>
          <int64 name="Value">${z.reward}</int64>
        </Properties>
      </Item>
      <Item class="IntValue" referent="${nextRef('BDMG')}">
        <Properties>
          <string name="Name">BaseDamage</string>
          <int64 name="Value">${z.baseDamage}</int64>
        </Properties>
      </Item>
    </Item>`;
  }

  return `    <Item class="Model" referent="${rootRef}">
      <Properties>
        <string name="Name">${esc(z.robloxName)}</string>
        <Ref name="PrimaryPart">${rootPartRef}</Ref>
      </Properties>
      <Item class="Humanoid" referent="${nextRef('HUM')}">
        <Properties>
          <string name="Name">Humanoid</string>
          <float name="MaxHealth">${z.hp}</float>
          <float name="Health">${z.hp}</float>
          <float name="WalkSpeed">${z.walkSpeedRoblox}</float>
          <float name="HipHeight">${2 * s}</float>
        </Properties>
      </Item>
${xmlPart({ name: 'HumanoidRootPart', size: [2 * s, 2 * s, 1 * s], pos: [0, 3 * s, 0], color: z.skinColor, anchored: false, canCollide: true, canQuery: false, transparency: 1, ref: rootPartRef })}
${xmlPart({ name: 'Torso', size: [2 * s, 2 * s, 1 * s], pos: [0, 3 * s, 0], color: z.shirtColor, anchored: false, canCollide: false, canQuery: false, ref: torsoRef })}
${xmlPart({ name: 'Head', size: [1.2 * s, 1.2 * s, 1.2 * s], pos: [0, 4.6 * s, 0], color: z.skinColor, anchored: false, canCollide: false, canQuery: false, ref: headRef })}
${xmlPart({ name: 'LeftArm', size: [1 * s, 2 * s, 1 * s], pos: [-1.5 * s, 3 * s, -0.75 * s], color: z.skinColor, anchored: false, canCollide: false, canQuery: false, rotXDeg: 75, ref: lArmRef })}
${xmlPart({ name: 'RightArm', size: [1 * s, 2 * s, 1 * s], pos: [1.5 * s, 3 * s, -0.75 * s], color: z.skinColor, anchored: false, canCollide: false, canQuery: false, rotXDeg: 75, ref: rArmRef })}
${xmlPart({ name: 'LeftLeg', size: [1 * s, 2 * s, 1 * s], pos: [-0.5 * s, 1 * s, 0], color: '#334155', anchored: false, canCollide: false, canQuery: false, ref: lLegRef })}
${xmlPart({ name: 'RightLeg', size: [1 * s, 2 * s, 1 * s], pos: [0.5 * s, 1 * s, 0], color: '#334155', anchored: false, canCollide: false, canQuery: false, ref: rLegRef })}
${extraParts.join('\n')}
${xmlWeld(rootPartRef, torsoRef, 'WeldTorso')}
${xmlWeld(rootPartRef, headRef, 'WeldHead')}
${xmlWeld(rootPartRef, lArmRef, 'WeldLArm')}
${xmlWeld(rootPartRef, rArmRef, 'WeldRArm')}
${xmlWeld(rootPartRef, lLegRef, 'WeldLLeg')}
${xmlWeld(rootPartRef, rLegRef, 'WeldRLeg')}
${extraWelds.join('\n')}
      <Item class="IntValue" referent="${nextRef('REW')}">
        <Properties>
          <string name="Name">Reward</string>
          <int64 name="Value">${z.reward}</int64>
        </Properties>
      </Item>
      <Item class="IntValue" referent="${nextRef('BDMG')}">
        <Properties>
          <string name="Name">BaseDamage</string>
          <int64 name="Value">${z.baseDamage}</int64>
        </Properties>
      </Item>
    </Item>`;
}

export function buildTowerDefenseRbxlx(units: UnitDefinition[]): string {
  const scale = 2;
  const roadSegments: string[] = [];
  const waypointParts: string[] = [];

  for (let i = 0; i < TD_WAYPOINTS.length; i++) {
    const wp = TD_WAYPOINTS[i];
    waypointParts.push(
      xmlPart({
        name: String(i + 1),
        size: [2, 1, 2],
        pos: [wp.x * scale, 0.5, wp.z * scale],
        color: '#facc15',
        canCollide: false,
        canQuery: false,
        transparency: 0.75,
      })
    );

    if (i < TD_WAYPOINTS.length - 1) {
      const next = TD_WAYPOINTS[i + 1];
      const dx = (next.x - wp.x) * scale;
      const dz = (next.z - wp.z) * scale;
      const len = Math.hypot(dx, dz) + 8;
      const cx = ((wp.x + next.x) / 2) * scale;
      const cz = ((wp.z + next.z) / 2) * scale;
      const isHorizontal = Math.abs(dx) >= Math.abs(dz);
      roadSegments.push(
        xmlPart({
          name: `RoadSeg_${i + 1}`,
          size: isHorizontal ? [len, 0.4, 9] : [9, 0.4, len],
          pos: [cx, 0.2, cz],
          color: '#3f3f46',
          material: 816,
          canQuery: false,
        })
      );
    }
  }

  const unitStatsScript = TD_LUAU_SCRIPTS[0].buildSource(units);
  const serverScript = TD_LUAU_SCRIPTS[1].buildSource(units);
  const clientScript = TD_LUAU_SCRIPTS[2].buildSource(units);
  const shopScript = TD_LUAU_SCRIPTS[3].buildSource(units);

  const lastWp = TD_WAYPOINTS[TD_WAYPOINTS.length - 1];
  const lobbyZ = -560;

  return `<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://www.roblox.com/roblox.xsd" version="4">
  <External>null</External>
  <External>nil</External>
  <Item class="Workspace" referent="${nextRef('WS')}">
    <Properties>
      <string name="Name">Workspace</string>
    </Properties>
    <Item class="Folder" referent="${nextRef('LOBBY')}">
      <Properties><string name="Name">Lobby</string></Properties>
${xmlPart({ name: 'LobbyFloor', size: [84, 2, 66], pos: [0, -1, lobbyZ], color: '#1e293b', material: 816 })}
${xmlPart({ name: 'LobbyWallNorth', size: [84, 14, 2], pos: [0, 7, lobbyZ - 32], color: '#334155', material: 816 })}
${xmlPart({ name: 'LobbyWallSouth', size: [84, 14, 2], pos: [0, 7, lobbyZ + 32], color: '#334155', material: 816 })}
${xmlPart({ name: 'LobbyWallLeft', size: [2, 14, 66], pos: [-41, 7, lobbyZ], color: '#334155', material: 816 })}
${xmlPart({ name: 'LobbyWallRight', size: [2, 14, 66], pos: [41, 7, lobbyZ], color: '#334155', material: 816 })}
${xmlPart({
  name: 'LobbySign',
  size: [30, 4, 1.5],
  pos: [0, 12, lobbyZ - 30],
  color: '#0f172a',
  material: 1088,
  childrenXml: xmlPadSign('ВОЕННЫЙ ШТАБ · ЛОББИ', 'Встаньте на платформу режима или зайдите в Магазин юнитов', '#38bdf8'),
})}
${xmlPart({
  name: 'LobbyShopPad',
  size: [14, 1.2, 14],
  pos: [27, 0.6, lobbyZ + 12],
  color: '#f59e0b',
  material: 288,
  childrenXml: xmlPadSign('МАГАЗИН ЮНИТОВ', 'Покупка новых солдат и техники', '#fbbf24'),
})}
      <Item class="SpawnLocation" referent="${nextRef('SPAWN')}">
        <Properties>
          <string name="Name">SpawnLocation</string>
          <bool name="Anchored">true</bool>
          <bool name="CanCollide">true</bool>
          <Color3uint8 name="Color3uint8">${hexToColor3Uint8('#38bdf8')}</Color3uint8>
          <Vector3 name="size"><X>10</X><Y>1</Y><Z>10</Z></Vector3>
          <CoordinateFrame name="CFrame">
            <X>-4</X><Y>0.5</Y><Z>${lobbyZ + 14}</Z>
            <R00>1</R00><R01>0</R01><R02>0</R02>
            <R10>0</R10><R11>1</R11><R12>0</R12>
            <R20>0</R20><R21>0</R21><R22>1</R22>
          </CoordinateFrame>
        </Properties>
      </Item>
      <Item class="Folder" referent="${nextRef('PADS')}">
        <Properties><string name="Name">Pads</string></Properties>
${GAME_MODES.map((m, idx) =>
  xmlPart({
    name: `Pad_${m.robloxName}`,
    size: [14, 1.2, 14],
    pos: [(idx - 1) * 20, 0.6, lobbyZ - 12],
    color: m.accentColor,
    material: 288,
    childrenXml: xmlPadSign(
      m.nameRu,
      `Старт: $${m.startCash} · ${m.maxWaves} волн`,
      m.accentColor
    ),
  })
).join('\n')}
      </Item>
    </Item>
    <Item class="Folder" referent="${nextRef('MAP')}">
      <Properties><string name="Name">Map</string></Properties>
${xmlPart({ name: 'Baseplate', size: [260, 2, 190], pos: [0, -1, 0], color: '#3b6e3c', material: 1280 })}
${xmlPart({ name: 'ArenaSpawn', size: [10, 0.6, 10], pos: [0, 0.3, 52], color: '#475569', material: 1088, canQuery: false })}
      <Item class="Folder" referent="${nextRef('ROAD')}">
        <Properties><string name="Name">Road</string></Properties>
${roadSegments.join('\n')}
      </Item>
      <Item class="Folder" referent="${nextRef('WPS')}">
        <Properties><string name="Name">Waypoints</string></Properties>
${waypointParts.join('\n')}
      </Item>
${xmlPart({ name: 'BaseHQ', size: [14, 10, 14], pos: [lastWp.x * scale + 8, 5, lastWp.z * scale], color: '#475569', material: 816 })}
${xmlPart({ name: 'BaseHQ_Roof', size: [15.5, 1.2, 15.5], pos: [lastWp.x * scale + 8, 10.6, lastWp.z * scale], color: '#1e293b', material: 1088 })}
    </Item>
    <Item class="Folder" referent="${nextRef('TOWERS')}">
      <Properties><string name="Name">Towers</string></Properties>
    </Item>
    <Item class="Folder" referent="${nextRef('ZOMBIES')}">
      <Properties><string name="Name">Zombies</string></Properties>
    </Item>
  </Item>
  <Item class="Lighting" referent="${nextRef('LGT')}">
    <Properties>
      <string name="Name">Lighting</string>
      <float name="ClockTime">14</float>
      <float name="Brightness">2</float>
    </Properties>
  </Item>
  <Item class="ReplicatedStorage" referent="${nextRef('RS')}">
    <Properties><string name="Name">ReplicatedStorage</string></Properties>
    <Item class="ModuleScript" referent="${nextRef('MOD')}">
      <Properties>
        <string name="Name">UnitStats</string>
        <ProtectedString name="Source"><![CDATA[${unitStatsScript}]]></ProtectedString>
      </Properties>
    </Item>
    <Item class="Folder" referent="${nextRef('UMOD')}">
      <Properties><string name="Name">UnitModels</string></Properties>
${units.map((u) => buildMilitaryUnitModelXml(u)).join('\n')}
    </Item>
    <Item class="Folder" referent="${nextRef('ZMOD')}">
      <Properties><string name="Name">ZombieModels</string></Properties>
${(['walker', 'runner', 'armored', 'toxic', 'tank', 'boss', 'giantBoss'] as ZombieTypeId[])
  .map((zid) => buildZombieModelXml(zid))
  .join('\n')}
    </Item>
    <Item class="Folder" referent="${nextRef('REM')}">
      <Properties><string name="Name">Remotes</string></Properties>
      <Item class="RemoteEvent" referent="${nextRef('RE1')}"><Properties><string name="Name">PlaceTower</string></Properties></Item>
      <Item class="RemoteEvent" referent="${nextRef('RE2')}"><Properties><string name="Name">UpgradeTower</string></Properties></Item>
      <Item class="RemoteEvent" referent="${nextRef('RE3')}"><Properties><string name="Name">SellTower</string></Properties></Item>
      <Item class="RemoteEvent" referent="${nextRef('RE4')}"><Properties><string name="Name">StartWave</string></Properties></Item>
      <Item class="RemoteEvent" referent="${nextRef('RE5')}"><Properties><string name="Name">BuyUnit</string></Properties></Item>
      <Item class="RemoteEvent" referent="${nextRef('RE6')}"><Properties><string name="Name">SelectMode</string></Properties></Item>
      <Item class="RemoteEvent" referent="${nextRef('RE7')}"><Properties><string name="Name">ReturnToLobby</string></Properties></Item>
      <Item class="RemoteEvent" referent="${nextRef('RE8')}"><Properties><string name="Name">RestartMatch</string></Properties></Item>
      <Item class="RemoteEvent" referent="${nextRef('RE9')}"><Properties><string name="Name">OpenLobbyShop</string></Properties></Item>
      <Item class="RemoteEvent" referent="${nextRef('RE10')}"><Properties><string name="Name">OpenCrate</string></Properties></Item>
    </Item>
  </Item>
  <Item class="ServerScriptService" referent="${nextRef('SSS')}">
    <Properties><string name="Name">ServerScriptService</string></Properties>
    <Item class="Script" referent="${nextRef('SRV')}">
      <Properties>
        <string name="Name">TowerDefenseServer</string>
        <ProtectedString name="Source"><![CDATA[${serverScript}]]></ProtectedString>
      </Properties>
    </Item>
  </Item>
  <Item class="StarterGui" referent="${nextRef('SGUI')}">
    <Properties><string name="Name">StarterGui</string></Properties>
    <Item class="ScreenGui" referent="${nextRef('GUI')}">
      <Properties><string name="Name">TowerShopGui</string></Properties>
      <Item class="LocalScript" referent="${nextRef('GUIL')}">
        <Properties>
          <string name="Name">TowerShopScript</string>
          <ProtectedString name="Source"><![CDATA[${shopScript}]]></ProtectedString>
        </Properties>
      </Item>
    </Item>
  </Item>
  <Item class="StarterPlayer" referent="${nextRef('SP')}">
    <Properties><string name="Name">StarterPlayer</string></Properties>
    <Item class="StarterPlayerScripts" referent="${nextRef('SPS')}">
      <Properties><string name="Name">StarterPlayerScripts</string></Properties>
      <Item class="LocalScript" referent="${nextRef('PLC')}">
        <Properties>
          <string name="Name">PlacementClient</string>
          <ProtectedString name="Source"><![CDATA[${clientScript}]]></ProtectedString>
        </Properties>
      </Item>
    </Item>
  </Item>
</roblox>`;
}
