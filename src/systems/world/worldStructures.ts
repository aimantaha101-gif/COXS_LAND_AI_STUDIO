// Single source of truth for solid architectural geometry and collision proxies:
// - Army Camp (5.6m concrete+fence+barbed-wire perimeter, controlled gate, checkpoint, 12 facilities)
// - Cox's Bazar Coastal District (Dolphin Mor, Kolatoli, Sugandha, Laboni, Jhau Bon)
// - Saint Martin-inspired offshore islet (bamboo/wood thatched huts, jetty, fishing boat)
// Pure TypeScript only: no React, DOM, or Three.js.

export type CollisionBox = {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY: number;
  maxY: number;
  tag: 'armyWall' | 'armyGate' | 'armyBuilding' | 'townBuilding' | 'isletHut' | 'vehicle' | 'bridgeRail' | 'prop';
  gateId?: string;
};

export type ArmyWallSegment = {
  id: string;
  cx: number;
  cz: number;
  width: number;
  depth: number;
  baseHeight: number;
  fenceHeight: number;
  hasBarbedWire: boolean;
};

export type BuildingDef = {
  id: string;
  district: 'armyCamp' | 'dolphinMor' | 'kolatoli' | 'sugandha' | 'laboni' | 'saintMartin';
  label: string;
  signBn?: string;
  signEn?: string;
  cx: number;
  cz: number;
  baseY: number;
  width: number;
  depth: number;
  floors: number;
  floorHeight: number;
  wallColor: number;
  trimColor: number;
  roofColor: number;
  style: 'military' | 'hotel' | 'restaurant' | 'shop' | 'policeBox' | 'thatchHut' | 'woodHut' | 'depot' | 'armory';
  enterable: boolean;
  doorSide: 'south' | 'north' | 'east' | 'west' | 'none';
  doorWidth?: number;
  hasBalconies?: boolean;
};

export type AbandonedVehicleDef = {
  id: string;
  kind: 'bus' | 'jeep' | 'car' | 'cng' | 'tank' | 'boat';
  cx: number;
  cz: number;
  baseY: number;
  yaw: number;
  color: number;
  operator?: 'HANIF' | 'SAUDIA' | 'BIPUL' | 'BRTC';
};

export type BeachFurnitureDef = {
  id: string;
  kind: 'umbrella' | 'lounger' | 'bench' | 'shelter';
  cx: number;
  cz: number;
  yaw: number;
  color: number;
};

export type StreetPropDef = {
  id: string;
  kind: 'streetlight' | 'pole' | 'checkpointBooth' | 'barrierArm' | 'searchlight' | 'warningSign';
  cx: number;
  cz: number;
  baseY: number;
  yaw: number;
};

export type DolphinMorDef = {
  cx: number;
  cz: number;
  innerRadius: number;
  outerRadius: number;
};

export type PavedRoadDef = {
  id: string;
  width: number;
  points: ReadonlyArray<{ x: number; z: number }>;
  hasSidewalks: boolean;
  hasCenterLine: boolean;
};

export type ArmyGuardDef = {
  id: string;
  cx: number;
  cz: number;
  baseY: number;
  yaw: number;
  patrolSpan: number;
  hp: number;
  maxHp: number;
};

export type WorldStructures = {
  armyWalls: ArmyWallSegment[];
  armyGate: {
    id: string;
    cx: number;
    cz: number;
    baseY: number;
    width: number;
    height: number;
    depth: number;
  };
  dolphinMor: DolphinMorDef;
  pavedRoads: PavedRoadDef[];
  armyGuards: ArmyGuardDef[];
  buildings: BuildingDef[];
  vehicles: AbandonedVehicleDef[];
  beachFurniture: BeachFurnitureDef[];
  streetProps: StreetPropDef[];
  collisionBoxes: CollisionBox[];
  /** Footprints where trees/grass/rocks must NOT spawn. */
  exclusionRects: Array<{ minX: number; maxX: number; minZ: number; maxZ: number }>;
  jetty: { cx: number; cz: number; baseY: number; length: number; width: number; yaw: number };
};

function makeBuildingWalls(b: BuildingDef, boxes: CollisionBox[]): void {
  const totalH = b.floors * b.floorHeight + 0.6;
  const hw = b.width * 0.5;
  const hd = b.depth * 0.5;
  const tag: CollisionBox['tag'] =
    b.district === 'armyCamp' ? 'armyBuilding' : b.district === 'saintMartin' ? 'isletHut' : 'townBuilding';

  if (!b.enterable || b.doorSide === 'none') {
    boxes.push({
      id: `${b.id}-solid`,
      minX: b.cx - hw,
      maxX: b.cx + hw,
      minZ: b.cz - hd,
      maxZ: b.cz + hd,
      minY: b.baseY - 0.5,
      maxY: b.baseY + totalH,
      tag,
    });
    return;
  }

  // Enterable building: hollow perimeter walls with exact door opening so player can enter
  // through the doorway but CANNOT clip through any side, back, or front wall.
  const t = 0.55; // wall collision thickness
  const doorW = b.doorWidth ?? 2.4;
  const halfDoor = doorW * 0.5;

  const pushSide = (suffix: string, minX: number, maxX: number, minZ: number, maxZ: number) => {
    if (maxX <= minX || maxZ <= minZ) return;
    boxes.push({
      id: `${b.id}-${suffix}`,
      minX,
      maxX,
      minZ,
      maxZ,
      minY: b.baseY - 0.5,
      maxY: b.baseY + totalH,
      tag,
    });
  };

  // North wall (-Z)
  if (b.doorSide === 'north') {
    pushSide('n-l', b.cx - hw, b.cx - halfDoor, b.cz - hd, b.cz - hd + t);
    pushSide('n-r', b.cx + halfDoor, b.cx + hw, b.cz - hd, b.cz - hd + t);
  } else {
    pushSide('n', b.cx - hw, b.cx + hw, b.cz - hd, b.cz - hd + t);
  }

  // South wall (+Z)
  if (b.doorSide === 'south') {
    pushSide('s-l', b.cx - hw, b.cx - halfDoor, b.cz + hd - t, b.cz + hd);
    pushSide('s-r', b.cx + halfDoor, b.cx + hw, b.cz + hd - t, b.cz + hd);
  } else {
    pushSide('s', b.cx - hw, b.cx + hw, b.cz + hd - t, b.cz + hd);
  }

  // West wall (-X)
  if (b.doorSide === 'west') {
    pushSide('w-n', b.cx - hw, b.cx - hw + t, b.cz - hd, b.cz - halfDoor);
    pushSide('w-s', b.cx - hw, b.cx - hw + t, b.cz + halfDoor, b.cz + hd);
  } else {
    pushSide('w', b.cx - hw, b.cx - hw + t, b.cz - hd, b.cz + hd);
  }

  // East wall (+X)
  if (b.doorSide === 'east') {
    pushSide('e-n', b.cx + hw - t, b.cx + hw, b.cz - hd, b.cz - halfDoor);
    pushSide('e-s', b.cx + hw - t, b.cx + hw, b.cz + halfDoor, b.cz + hd);
  } else {
    pushSide('e', b.cx + hw - t, b.cx + hw, b.cz - hd, b.cz + hd);
  }
}

export function buildWorldStructures(
  armyCenter: { x: number; z: number; elevation: number },
  isletCenter: { x: number; z: number },
  terrainHeightAt: (x: number, z: number) => number,
  bridgeInfo: { centerX: number; centerZ: number; lengthX: number; widthZ: number; deckY: number },
  offshoreBridgeInfo: { centerX: number; centerZ: number; lengthZ: number; widthX: number; deckY: number },
): WorldStructures {
  const ax = armyCenter.x;
  const az = armyCenter.z;
  const ay = armyCenter.elevation;

  const collisionBoxes: CollisionBox[] = [];
  const exclusionRects: Array<{ minX: number; maxX: number; minZ: number; maxZ: number }> = [];

  // ── 1. ARMY CAMP: 5.6m continuous perimeter wall + barbed wire + gate + 12 facilities ──
  const halfSpanX = 36; // 72m wide
  const halfSpanZ = 34; // 68m deep
  const wallT = 1.4;
  const gateWidth = 10.0; // Controlled main entrance at south center.
  const baseH = 2.4;
  const fenceH = 2.7; // Total wall height = 5.1m + 0.55m barbed wire = 5.65m!

  const armyWalls: ArmyWallSegment[] = [
    // North wall (continuous)
    { id: 'aw-north', cx: ax, cz: az - halfSpanZ, width: halfSpanX * 2 + wallT, depth: wallT, baseHeight: baseH, fenceHeight: fenceH, hasBarbedWire: true },
    // West wall (continuous)
    { id: 'aw-west', cx: ax - halfSpanX, cz: az, width: wallT, depth: halfSpanZ * 2 + wallT, baseHeight: baseH, fenceHeight: fenceH, hasBarbedWire: true },
    // East wall (continuous — no secret side escape!)
    { id: 'aw-east', cx: ax + halfSpanX, cz: az, width: wallT, depth: halfSpanZ * 2 + wallT, baseHeight: baseH, fenceHeight: fenceH, hasBarbedWire: true },
    // South-West wall (up to main gate west jamb)
    { id: 'aw-south-w', cx: ax - (halfSpanX + gateWidth * 0.5) * 0.5, cz: az + halfSpanZ, width: halfSpanX - gateWidth * 0.5 + wallT * 0.5, depth: wallT, baseHeight: baseH, fenceHeight: fenceH, hasBarbedWire: true },
    // South-East wall (from main gate east jamb)
    { id: 'aw-south-e', cx: ax + (halfSpanX + gateWidth * 0.5) * 0.5, cz: az + halfSpanZ, width: halfSpanX - gateWidth * 0.5 + wallT * 0.5, depth: wallT, baseHeight: baseH, fenceHeight: fenceH, hasBarbedWire: true },
  ];

  // Solid tall perimeter colliders (minY sinks 2m into foundation so player can NEVER slip under,
  // maxY = +8.5m so player can NEVER jump over!)
  for (const w of armyWalls) {
    collisionBoxes.push({
      id: w.id,
      minX: w.cx - w.width * 0.5,
      maxX: w.cx + w.width * 0.5,
      minZ: w.cz - w.depth * 0.5,
      maxZ: w.cz + w.depth * 0.5,
      minY: ay - 2.0,
      maxY: ay + baseH + fenceH + 3.4,
      tag: 'armyWall',
    });
  }

  const armyGate = {
    id: 'army-main-gate',
    cx: ax,
    cz: az + halfSpanZ,
    baseY: ay,
    width: gateWidth,
    height: baseH + fenceH,
    depth: 0.9,
  };

  collisionBoxes.push({
    id: armyGate.id,
    gateId: armyGate.id,
    minX: armyGate.cx - armyGate.width * 0.5,
    maxX: armyGate.cx + armyGate.width * 0.5,
    minZ: armyGate.cz - armyGate.depth * 0.5,
    maxZ: armyGate.cz + armyGate.depth * 0.5,
    minY: ay - 2.0,
    maxY: ay + armyGate.height + 3.4,
    tag: 'armyGate',
  });

  exclusionRects.push({
    minX: ax - halfSpanX - 10,
    maxX: ax + halfSpanX + 10,
    minZ: az - halfSpanZ - 10,
    maxZ: az + halfSpanZ + 18, // keep gate inspection apron clear
  });

  // Army Camp interior buildings (all enterable except reinforced Armory & Generator/Fuel hazard rooms).
  const buildings: BuildingDef[] = [
    {
      id: 'ac-barracks',
      district: 'armyCamp',
      label: 'Barracks',
      cx: ax - 19,
      cz: az - 17,
      baseY: ay,
      width: 18,
      depth: 10,
      floors: 1,
      floorHeight: 4.8,
      wallColor: 0x677061,
      trimColor: 0x454c41,
      roofColor: 0x3b4238,
      style: 'military',
      enterable: true,
      doorSide: 'south',
      doorWidth: 2.8,
    },
    {
      id: 'ac-command',
      district: 'armyCamp',
      label: 'Command Building',
      cx: ax + 14,
      cz: az - 17,
      baseY: ay,
      width: 16,
      depth: 12,
      floors: 2,
      floorHeight: 3.6,
      wallColor: 0x5c665a,
      trimColor: 0x3e463d,
      roofColor: 0x323931,
      style: 'military',
      enterable: true,
      doorSide: 'south',
      doorWidth: 2.8,
    },
    {
      id: 'ac-armory',
      district: 'armyCamp',
      label: 'Armory (Locked)',
      cx: ax - 20,
      cz: az + 6,
      baseY: ay,
      width: 11,
      depth: 9,
      floors: 1,
      floorHeight: 4.4,
      wallColor: 0x4c524a,
      trimColor: 0x313630,
      roofColor: 0x2a2f29,
      style: 'armory',
      enterable: false,
      doorSide: 'east',
    },
    {
      id: 'ac-food-depot',
      district: 'armyCamp',
      label: 'Supply Warehouse & Food Depot',
      cx: ax + 4,
      cz: az + 2,
      baseY: ay,
      width: 14,
      depth: 10,
      floors: 1,
      floorHeight: 4.6,
      wallColor: 0x6d6e60,
      trimColor: 0x4b4c41,
      roofColor: 0x45473c,
      style: 'depot',
      enterable: true,
      doorSide: 'south',
      doorWidth: 3.2,
    },
    {
      id: 'ac-medical',
      district: 'armyCamp',
      label: 'Medical Room',
      cx: ax + 22,
      cz: az + 4,
      baseY: ay,
      width: 10,
      depth: 9,
      floors: 1,
      floorHeight: 4.2,
      wallColor: 0xd0d3cc,
      trimColor: 0x9b3b36,
      roofColor: 0x4e524b,
      style: 'military',
      enterable: true,
      doorSide: 'west',
      doorWidth: 2.4,
    },
    {
      id: 'ac-fuel-depot',
      district: 'armyCamp',
      label: 'Fuel Depot',
      cx: ax + 22,
      cz: az + 21,
      baseY: ay,
      width: 10,
      depth: 8,
      floors: 1,
      floorHeight: 3.6,
      wallColor: 0x7c745c,
      trimColor: 0xc2922f,
      roofColor: 0x47453e,
      style: 'depot',
      enterable: false,
      doorSide: 'west',
    },
    {
      id: 'ac-generator',
      district: 'armyCamp',
      label: 'Generator Station',
      cx: ax - 24,
      cz: az + 22,
      baseY: ay,
      width: 7,
      depth: 6,
      floors: 1,
      floorHeight: 3.2,
      wallColor: 0x5c605c,
      trimColor: 0xc79532,
      roofColor: 0x3b3d3a,
      style: 'depot',
      enterable: false,
      doorSide: 'north',
    },
  ];

  // Checkpoint guard booths, barrier arm, searchlights, warning signage
  const streetProps: StreetPropDef[] = [
    { id: 'ac-booth-w', kind: 'checkpointBooth', cx: ax - 8.2, cz: az + halfSpanZ + 3.6, baseY: ay, yaw: 0 },
    { id: 'ac-booth-e', kind: 'checkpointBooth', cx: ax + 8.2, cz: az + halfSpanZ + 3.6, baseY: ay, yaw: 0 },
    { id: 'ac-barrier', kind: 'barrierArm', cx: ax - 5.8, cz: az + halfSpanZ + 7.2, baseY: ay, yaw: 0 },
    { id: 'ac-sign-w', kind: 'warningSign', cx: ax - 11.2, cz: az + halfSpanZ + 7.5, baseY: ay, yaw: 0 },
    { id: 'ac-light-w', kind: 'searchlight', cx: ax - 9.0, cz: az + halfSpanZ - 1.2, baseY: ay, yaw: 0 },
    { id: 'ac-light-e', kind: 'searchlight', cx: ax + 9.0, cz: az + halfSpanZ - 1.2, baseY: ay, yaw: 0 },
  ];

  // Watchtower base colliders so player can't walk through tower legs.
  for (const [ti, [tx, tz]] of [[-33, -31], [33, -31], [-33, 31], [33, 31]].entries()) {
    collisionBoxes.push({
      id: `ac-tower-${ti}`,
      minX: ax + tx - 1.9,
      maxX: ax + tx + 1.9,
      minZ: az + tz - 1.9,
      maxZ: az + tz + 1.9,
      minY: ay - 1.0,
      maxY: ay + 8.5,
      tag: 'armyBuilding',
    });
  }

  // ── 2. COX'S BAZAR COASTAL DISTRICT (Dolphin Mor roundabout, Kolatoli Road, Police Box) ──
  const dolphinMor: DolphinMorDef = { cx: -112, cz: 135, innerRadius: 6.4, outerRadius: 14.5 };

  // Continuous paved asphalt road network connecting Dolphin Mor, Kolatoli, Sugandha, Laboni, Bridge & Army Camp.
  const pavedRoads: PavedRoadDef[] = [
    {
      id: 'road-kolatoli-main',
      width: 9.2,
      hasSidewalks: true,
      hasCenterLine: true,
      points: [
        { x: -206, z: 135 },
        { x: -162, z: 135 },
        { x: -126, z: 135 },
        { x: -98, z: 135 },
        { x: -66, z: 132 },
        { x: -46, z: 112 },
        { x: bridgeInfo.centerX - bridgeInfo.lengthX * 0.5, z: bridgeInfo.centerZ },
      ],
    },
    // Four short paved coach lay-bys sit beside (not across) the main coastal road.
    // Their parallel alignment keeps the through-lane open for moving traffic.
    ...[-194, -164, -134, -84].map((cx, index): PavedRoadDef => ({
      id: `road-main-coach-bay-${index + 1}`,
      width: 4.2,
      hasSidewalks: false,
      hasCenterLine: false,
      points: [{ x: cx - 7, z: 145 }, { x: cx + 7, z: 145 }],
    })),
    {
      id: 'road-marine-drive',
      width: 8.6,
      hasSidewalks: true,
      hasCenterLine: true,
      points: [
        { x: -190, z: 54 },
        { x: -168, z: 86 },
        { x: -146, z: 108 },
        { x: -120, z: 125 },
        { x: -112, z: 150 },
        { x: -102, z: 172 },
      ],
    },
    {
      id: 'road-bridge-east',
      width: 7.4,
      hasSidewalks: false,
      hasCenterLine: true,
      points: [
        { x: bridgeInfo.centerX + bridgeInfo.lengthX * 0.5, z: bridgeInfo.centerZ },
        { x: ax, z: bridgeInfo.centerZ },
        { x: ax + 48, z: bridgeInfo.centerZ + 4 },
        { x: ax + 96, z: bridgeInfo.centerZ + 12 },
      ],
    },
    {
      id: 'road-army-access',
      width: 8.0,
      hasSidewalks: false,
      hasCenterLine: true,
      points: [
        { x: ax, z: bridgeInfo.centerZ },
        { x: ax + 6, z: 48 },
        { x: ax + 8, z: 8 },
        { x: ax + 2, z: -36 },
        { x: ax, z: az + halfSpanZ + 2 },
      ],
    },
    // Short paved tie-ins meet the west mainland shore and east island shore of the
    // separately modelled offshore bridge deck (z 490..600). The deck itself is built
    // by buildOffshoreRoadBridge so it is not duplicated as a terrain road mesh.
    {
      id: 'road-offshore-west-landing',
      width: 8.2,
      hasSidewalks: false,
      hasCenterLine: true,
      points: [
        { x: 0, z: 466 },
        { x: 0, z: 478 },
        { x: 0, z: offshoreBridgeInfo.centerZ - offshoreBridgeInfo.lengthZ * 0.5 },
      ],
    },
    {
      id: 'road-offshore-east-landing',
      width: 8.2,
      hasSidewalks: false,
      hasCenterLine: true,
      points: [
        { x: 0, z: offshoreBridgeInfo.centerZ + offshoreBridgeInfo.lengthZ * 0.5 },
        { x: 0, z: 612 },
        { x: 0, z: 630 },
      ],
    },
  ];

  // Armed military-style guards flanking the open Army Camp entrance gate & inner inspection yard.
  const armyGuards: ArmyGuardDef[] = [
    { id: 'guard-gate-w', cx: ax - 4.4, cz: az + halfSpanZ + 5.6, baseY: ay, yaw: 0, patrolSpan: 2.2, hp: 100, maxHp: 100 },
    { id: 'guard-gate-e', cx: ax + 4.4, cz: az + halfSpanZ + 5.6, baseY: ay, yaw: 0, patrolSpan: 2.2, hp: 100, maxHp: 100 },
    { id: 'guard-yard-c', cx: ax, cz: az + halfSpanZ - 8.5, baseY: ay, yaw: 0, patrolSpan: 6.5, hp: 120, maxHp: 120 },
  ];

  const townSpecs: Array<Omit<BuildingDef, 'baseY'>> = [
    // Dolphin Mor intersection (positioned cleanly outside the 14.5m roundabout outer curb!)
    { id: 'cb-hotel-1', district: 'dolphinMor', label: 'Sea Pearl Inn', signBn: 'সি পার্ল ইন', signEn: 'SEA PEARL INN', cx: -136, cz: 112, width: 18, depth: 12, floors: 4, floorHeight: 3.4, wallColor: 0xe6dfd3, trimColor: 0x2f6d8f, roofColor: 0x6f6c66, style: 'hotel', enterable: true, doorSide: 'south', hasBalconies: true },
    { id: 'cb-shop-1', district: 'dolphinMor', label: 'Dolphin Cafe', signBn: 'ডলফিন ক্যাফে', signEn: 'DOLPHIN CAFE', cx: -92, cz: 114, width: 12, depth: 10, floors: 2, floorHeight: 3.4, wallColor: 0xdccbb4, trimColor: 0x9b4d3a, roofColor: 0x695f56, style: 'restaurant', enterable: true, doorSide: 'south' },
    // Tourist Police Box on the NE sidewalk corner of Dolphin Mor roundabout (unobstructed!)
    { id: 'cb-police', district: 'dolphinMor', label: 'Tourist Police Box', signBn: 'ট্যুরিস্ট পুলিশ বক্স', signEn: 'TOURIST POLICE', cx: -93, cz: 126, width: 4.8, depth: 4.8, floors: 1, floorHeight: 3.2, wallColor: 0x255a9c, trimColor: 0xf4f7fb, roofColor: 0x1c3f6e, style: 'policeBox', enterable: false, doorSide: 'south' },
    // Kolatoli Road & Beachfront
    { id: 'cb-hotel-2', district: 'kolatoli', label: 'Kolatoli Grand', signBn: 'কলাতলী গ্র্যান্ড', signEn: 'KOLATOLI GRAND', cx: -152, cz: 156, width: 20, depth: 13, floors: 5, floorHeight: 3.3, wallColor: 0xdbe2e6, trimColor: 0x2c6e73, roofColor: 0x656c70, style: 'hotel', enterable: true, doorSide: 'east', hasBalconies: true },
    { id: 'cb-rest-1', district: 'kolatoli', label: 'Bay Bistro', signBn: 'বে বিস্ট্রো', signEn: 'BAY BISTRO', cx: -128, cz: 162, width: 13, depth: 9.5, floors: 2, floorHeight: 3.3, wallColor: 0xedd7bd, trimColor: 0xb35d3b, roofColor: 0x6c5e52, style: 'restaurant', enterable: true, doorSide: 'south' },
    // Sugandha Point
    { id: 'cb-hotel-3', district: 'sugandha', label: 'Sugandha Breeze', signBn: 'সুগন্ধা ব্রিজ', signEn: 'SUGANDHA HOTEL', cx: -182, cz: 108, width: 17, depth: 11.5, floors: 4, floorHeight: 3.3, wallColor: 0xf0e8da, trimColor: 0x3b7a57, roofColor: 0x6f6e68, style: 'hotel', enterable: false, doorSide: 'south', hasBalconies: true },
    { id: 'cb-shop-2', district: 'sugandha', label: 'Sugandha Market', signBn: 'সুগন্ধা মার্কেট', signEn: 'BEACH SHOP', cx: -158, cz: 112, width: 11, depth: 9, floors: 1, floorHeight: 3.5, wallColor: 0xd9cdb8, trimColor: 0x3c6991, roofColor: 0x5c5b55, style: 'shop', enterable: true, doorSide: 'south' },
    // Laboni Point
    { id: 'cb-hotel-4', district: 'laboni', label: 'Laboni Shore Suites', signBn: 'লাবনী স্যুটস', signEn: 'LABONI SUITES', cx: -196, cz: 64, width: 18, depth: 12, floors: 3, floorHeight: 3.5, wallColor: 0xe4e0d8, trimColor: 0x456e85, roofColor: 0x5d6266, style: 'hotel', enterable: true, doorSide: 'east', hasBalconies: true },
    { id: 'cb-rest-2', district: 'laboni', label: 'Laboni Tea House', signBn: 'লাবনী টি হাউস', signEn: 'TEA HOUSE', cx: -164, cz: 58, width: 11, depth: 8.5, floors: 1, floorHeight: 3.4, wallColor: 0xe8d9be, trimColor: 0x7c5c3e, roofColor: 0x5d4f42, style: 'restaurant', enterable: true, doorSide: 'south' },
  ];

  for (const spec of townSpecs) {
    const baseY = Math.max(2.0, terrainHeightAt(spec.cx, spec.cz));
    buildings.push({ ...spec, baseY });
    exclusionRects.push({
      minX: spec.cx - spec.width * 0.5 - 3.5,
      maxX: spec.cx + spec.width * 0.5 + 3.5,
      minZ: spec.cz - spec.depth * 0.5 - 3.5,
      maxZ: spec.cz + spec.depth * 0.5 + 3.5,
    });
  }

  // Streetlights & electric poles along Kolatoli coastal strip.
  for (let i = 0; i < 6; i++) {
    const lx = -182 + i * 24;
    const lz = 136;
    const ly = Math.max(1.8, terrainHeightAt(lx, lz));
    streetProps.push({
      id: `cb-light-${i}`,
      kind: i % 2 === 0 ? 'streetlight' : 'pole',
      cx: lx,
      cz: lz,
      baseY: ly,
      yaw: 0,
    });
  }

  // ── 3. SAINT MARTIN-INSPIRED OFFSHORE ISLET ──
  const ix = isletCenter.x;
  const iz = isletCenter.z;
  const hutSpecs: Array<{ dx: number; dz: number; w: number; d: number; style: 'thatchHut' | 'woodHut'; label: string }> = [
    { dx: -12, dz: -6, w: 6.4, d: 5.0, style: 'thatchHut', label: 'Bamboo Hut' },
    { dx: 8, dz: -10, w: 6.8, d: 5.2, style: 'woodHut', label: 'Wooden Cottage' },
    { dx: 12, dz: 10, w: 5.8, d: 4.8, style: 'thatchHut', label: 'Coastal Hut' },
  ];

  for (let i = 0; i < hutSpecs.length; i++) {
    const hs = hutSpecs[i];
    const cx = ix + hs.dx;
    const cz = iz + hs.dz;
    const baseY = Math.max(1.4, terrainHeightAt(cx, cz));
    buildings.push({
      id: `sm-hut-${i + 1}`,
      district: 'saintMartin',
      label: hs.label,
      cx,
      cz,
      baseY,
      width: hs.w,
      depth: hs.d,
      floors: 1,
      floorHeight: 3.1,
      wallColor: hs.style === 'thatchHut' ? 0xb89c6d : 0x8f6b47,
      trimColor: 0x6b5033,
      roofColor: 0xa1844c,
      style: hs.style,
      enterable: true,
      doorSide: 'south',
      doorWidth: 2.0,
    });
    exclusionRects.push({
      minX: cx - hs.w * 0.5 - 2.5,
      maxX: cx + hs.w * 0.5 + 2.5,
      minZ: cz - hs.d * 0.5 - 2.5,
      maxZ: cz + hs.d * 0.5 + 2.5,
    });
  }

  // Wooden jetty projecting from northwest shore of the islet toward the main beach.
  const jetty = {
    cx: ix - 52,
    cz: iz - 28,
    baseY: 1.05,
    length: 26,
    width: 3.4,
    yaw: 0.45,
  };

  // Build exact solid AABB colliders for all buildings.
  for (const b of buildings) {
    makeBuildingWalls(b, collisionBoxes);
  }

  // ── 4. ABANDONED VEHICLES (positioned cleanly on road shoulders outside Dolphin Mor roundabout) ──
  const vehicles: AbandonedVehicleDef[] = [
    // Tank inside Army Camp Vehicle Bay
    { id: 'veh-tank-1', kind: 'tank', cx: ax - 11, cz: az + 22, baseY: ay, yaw: 0.12, color: 0x45523b },
    // Cox's Bazar abandoned vehicles
    // Bangladesh intercity coaches are parked only in marked lay-bys beside the main road.
    { id: 'veh-bus-hanif', kind: 'bus', operator: 'HANIF', cx: -194, cz: 145, baseY: Math.max(1.8, terrainHeightAt(-194, 145)), yaw: Math.PI * 0.5, color: 0xc2543e },
    { id: 'veh-bus-saudia', kind: 'bus', operator: 'SAUDIA', cx: -164, cz: 145, baseY: Math.max(1.8, terrainHeightAt(-164, 145)), yaw: Math.PI * 0.5, color: 0x1e477a },
    { id: 'veh-bus-bipul', kind: 'bus', operator: 'BIPUL', cx: -134, cz: 145, baseY: Math.max(1.8, terrainHeightAt(-134, 145)), yaw: Math.PI * 0.5, color: 0xb82e32 },
    { id: 'veh-bus-brtc', kind: 'bus', operator: 'BRTC', cx: -84, cz: 145, baseY: Math.max(1.8, terrainHeightAt(-84, 145)), yaw: Math.PI * 0.5, color: 0x276342 },
    { id: 'veh-jeep-1', kind: 'jeep', cx: -136, cz: 139, baseY: Math.max(1.8, terrainHeightAt(-136, 139)), yaw: -0.18, color: 0x5c6852 },
    { id: 'veh-car-1', kind: 'car', cx: -86, cz: 139, baseY: Math.max(1.8, terrainHeightAt(-86, 139)), yaw: 0.25, color: 0x4c6882 },
    { id: 'veh-cng-1', kind: 'cng', cx: -119, cz: 152, baseY: Math.max(1.8, terrainHeightAt(-119, 152)), yaw: 1.35, color: 0x3b7a4b },
    // Small fishing boat beside Saint Martin jetty
    { id: 'veh-boat-1', kind: 'boat', cx: jetty.cx - 8, cz: jetty.cz - 10, baseY: 0.25, yaw: 0.8, color: 0x7c5333 },
  ];

  for (const v of vehicles) {
    if (v.kind === 'boat') continue;
    const hw = v.kind === 'bus' ? 1.58 : v.kind === 'tank' ? 2.6 : v.kind === 'cng' ? 1.15 : 1.5;
    const hd = v.kind === 'bus' ? 5.45 : v.kind === 'tank' ? 3.5 : v.kind === 'cng' ? 1.65 : 2.3;
    const alignedAlongX = Math.abs(Math.sin(v.yaw)) > Math.SQRT1_2;
    const halfX = alignedAlongX ? hd : hw;
    const halfZ = alignedAlongX ? hw : hd;
    collisionBoxes.push({
      id: v.id,
      minX: v.cx - halfX,
      maxX: v.cx + halfX,
      minZ: v.cz - halfZ,
      maxZ: v.cz + halfZ,
      minY: v.baseY - 0.5,
      maxY: v.baseY + (v.kind === 'bus' ? 3.65 : v.kind === 'tank' ? 2.6 : 1.9),
      tag: 'vehicle',
    });
  }

  // ── 5. BEACH FURNITURE (Kolatoli / Sugandha / Laboni coastal strip) ──
  const beachFurniture: BeachFurnitureDef[] = [
    { id: 'bf-u1', kind: 'umbrella', cx: -102, cz: 182, yaw: 0.2, color: 0xd95f43 },
    { id: 'bf-l1', kind: 'lounger', cx: -100, cz: 184, yaw: 0.2, color: 0xe6dcc8 },
    { id: 'bf-u2', kind: 'umbrella', cx: -116, cz: 186, yaw: 0.1, color: 0x2f88c2 },
    { id: 'bf-l2', kind: 'lounger', cx: -114, cz: 188, yaw: 0.1, color: 0xe6dcc8 },
    { id: 'bf-u3', kind: 'umbrella', cx: -134, cz: 184, yaw: -0.15, color: 0xd8a832 },
    { id: 'bf-l3', kind: 'lounger', cx: -132, cz: 186, yaw: -0.15, color: 0xe6dcc8 },
    { id: 'bf-sh1', kind: 'shelter', cx: -148, cz: 178, yaw: 0.05, color: 0x9c7b4d },
    { id: 'bf-b1', kind: 'bench', cx: -92, cz: 174, yaw: 0, color: 0x7c5a38 },
    { id: 'bf-b2', kind: 'bench', cx: -126, cz: 172, yaw: 0, color: 0x7c5a38 },
  ];

  // Paved offshore sea bridge: concrete side barriers with collision, while both landings stay open.
  for (const side of [-1, 1]) {
    const rx = offshoreBridgeInfo.centerX + side * (offshoreBridgeInfo.widthX * 0.5 - 0.22);
    collisionBoxes.push({
      id: `offshore-road-bridge-rail-${side > 0 ? 'east' : 'west'}`,
      minX: rx - 0.28,
      maxX: rx + 0.28,
      minZ: offshoreBridgeInfo.centerZ - offshoreBridgeInfo.lengthZ * 0.5,
      maxZ: offshoreBridgeInfo.centerZ + offshoreBridgeInfo.lengthZ * 0.5,
      minY: offshoreBridgeInfo.deckY - 0.2,
      maxY: offshoreBridgeInfo.deckY + 1.25,
      tag: 'bridgeRail',
    });
  }

  // Bridge guard rails prevent falling off bridge sides while keeping ends fully open & walkable.
  for (const side of [-1, 1]) {
    const rz = bridgeInfo.centerZ + side * (bridgeInfo.widthZ * 0.5 - 0.18);
    collisionBoxes.push({
      id: `bridge-rail-${side > 0 ? 's' : 'n'}`,
      minX: bridgeInfo.centerX - bridgeInfo.lengthX * 0.5,
      maxX: bridgeInfo.centerX + bridgeInfo.lengthX * 0.5,
      minZ: rz - 0.25,
      maxZ: rz + 0.25,
      minY: bridgeInfo.deckY - 0.2,
      maxY: bridgeInfo.deckY + 1.1,
      tag: 'bridgeRail',
    });
  }

  return {
    armyWalls,
    armyGate,
    dolphinMor,
    pavedRoads,
    armyGuards,
    buildings,
    vehicles,
    beachFurniture,
    streetProps,
    collisionBoxes,
    exclusionRects,
    jetty,
  };
}
