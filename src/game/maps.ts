import { GameMap, TileType, MapTheme } from './types';

export const TILE_SIZE = 40;

const ROAD = 0 as TileType;
const GRASS = 1 as TileType;
const BUILDING = 2 as TileType;
const PARK = 3 as TileType;
const WATER = 4 as TileType;
const SAND = 5 as TileType;
const SNOW = 6 as TileType;

function makeGrid(w: number, h: number, fill: TileType): TileType[][] {
  return Array.from({ length: h }, () => new Array(w).fill(fill) as TileType[]);
}

function buildCityTiles(
  w: number,
  h: number,
  hRoadRows: number[],
  vRoadCols: number[],
  parks: { x1: number; y1: number; x2: number; y2: number }[],
  waters: { x1: number; y1: number; x2: number; y2: number }[],
  sands: { x1: number; y1: number; x2: number; y2: number }[],
  snows: { x1: number; y1: number; x2: number; y2: number }[],
  grassBorderH: number,
  grassBorderW: number
): TileType[][] {
  const tiles = makeGrid(w, h, BUILDING);

  // Grass borders
  for (let x = 0; x < w; x++) {
    for (let i = 0; i < grassBorderH; i++) {
      tiles[i][x] = GRASS;
      tiles[h - 1 - i][x] = GRASS;
    }
  }
  for (let y = 0; y < h; y++) {
    for (let i = 0; i < grassBorderW; i++) {
      tiles[y][i] = GRASS;
      tiles[y][w - 1 - i] = GRASS;
    }
  }

  // Roads
  for (const row of hRoadRows) {
    for (let x = 0; x < w; x++) tiles[row][x] = ROAD;
  }
  for (const col of vRoadCols) {
    for (let y = 0; y < h; y++) tiles[y][col] = ROAD;
  }

  // Parks
  for (const p of parks) {
    for (let y = p.y1; y <= p.y2; y++)
      for (let x = p.x1; x <= p.x2; x++) tiles[y][x] = PARK;
  }

  // Waters
  for (const p of waters) {
    for (let y = p.y1; y <= p.y2; y++)
      for (let x = p.x1; x <= p.x2; x++) tiles[y][x] = WATER;
  }

  // Sands
  for (const p of sands) {
    for (let y = p.y1; y <= p.y2; y++)
      for (let x = p.x1; x <= p.x2; x++) tiles[y][x] = SAND;
  }

  // Snows (overwrite grass with snow)
  for (const p of snows) {
    for (let y = p.y1; y <= p.y2; y++)
      for (let x = p.x1; x <= p.x2; x++)
        if (tiles[y][x] === GRASS || tiles[y][x] === PARK) tiles[y][x] = SNOW;
  }

  return tiles;
}

// ─── MAP 1: SUNNY CITY ───────────────────────────────────────────────────────

const sunnyTheme: MapTheme = {
  bg: '#7ec850',
  grass: '#6dbf45',
  road: '#555566',
  roadMark: '#ffee55',
  park: '#52b236',
  water: '#3ab8d4',
  sand: '#e8d87a',
  snow: '#e8f4fc',
  buildingPalette: ['#e85d4a', '#f0a030', '#e8d84a', '#4ab8e8', '#b86cd8', '#e87840', '#50c878', '#e84888'],
  buildingOutline: '#00000044',
  skyColor: '#87ceeb',
};

const sunnyTiles = buildCityTiles(
  32, 24,
  [3, 4, 11, 12, 19, 20],      // H roads
  [4, 5, 12, 13, 20, 21, 28, 29], // V roads
  [
    { x1: 14, y1: 5, x2: 19, y2: 9 },   // central park
    { x1: 22, y1: 13, x2: 27, y2: 17 }, // second park
  ],
  [],
  [],
  [],
  1, 1
);

export const MAP_SUNNY: GameMap = {
  id: 1,
  name: 'Sunny City',
  emoji: '🌞',
  subtitle: 'A cheerful city that needs your help!',
  tiles: sunnyTiles,
  w: 32,
  h: 24,
  spawnTx: 4,
  spawnTy: 3,
  unlockCost: 0,
  theme: sunnyTheme,
  npcs: [
    {
      id: 'chef',
      name: 'Chef Mario',
      emoji: '👨‍🍳',
      tx: 5, ty: 6,
      color: '#e85d4a',
      missionIds: ['pizza1', 'pizza2'],
    },
    {
      id: 'mayor',
      name: 'Mayor Pat',
      emoji: '🏛️',
      tx: 13, ty: 3,
      color: '#4a78e8',
      missionIds: ['pothole1', 'pothole2'],
    },
    {
      id: 'postman',
      name: 'Postie Sam',
      emoji: '📬',
      tx: 20, ty: 12,
      color: '#e87840',
      missionIds: ['mail1', 'mail2'],
    },
    {
      id: 'vet',
      name: 'Dr. Paws',
      emoji: '🐾',
      tx: 28, ty: 11,
      color: '#50c878',
      missionIds: ['pet1', 'pet2'],
    },
    {
      id: 'teacher',
      name: 'Ms. Bright',
      emoji: '🎒',
      tx: 12, ty: 19,
      color: '#b86cd8',
      missionIds: ['school1'],
    },
  ],
  missions: [
    {
      id: 'pizza1',
      type: 'deliver',
      npcId: 'chef',
      title: 'Hot Pizza Delivery!',
      story: 'Chef Mario made a pizza for the Mayor. Deliver it before it gets cold!',
      goalEmoji: '🍕',
      destTx: 13, destTy: 4,
      reward: 15,
      timeLimit: 45,
    },
    {
      id: 'pizza2',
      type: 'deliver',
      npcId: 'chef',
      title: 'Pizza Party!',
      story: 'The school kids are hungry! Rush the pizza to school.',
      goalEmoji: '🍕',
      destTx: 20, destTy: 19,
      reward: 20,
      timeLimit: 50,
    },
    {
      id: 'pothole1',
      type: 'collect',
      npcId: 'mayor',
      title: 'Fix the Potholes!',
      story: 'There are potholes all over! Drive over the cones to fix them.',
      goalEmoji: '🚧',
      destTx: 13, destTy: 3,
      reward: 25,
      collectibles: [
        { tx: 4, ty: 11, emoji: '🚧' },
        { tx: 20, ty: 3, emoji: '🚧' },
        { tx: 28, ty: 19, emoji: '🚧' },
        { tx: 12, ty: 19, emoji: '🚧' },
      ],
    },
    {
      id: 'pothole2',
      type: 'collect',
      npcId: 'mayor',
      title: 'Pick Up Litter!',
      story: 'The city is messy! Drive over the trash bags to clean up.',
      goalEmoji: '🗑️',
      destTx: 13, destTy: 12,
      reward: 20,
      collectibles: [
        { tx: 5, ty: 19, emoji: '🗑️' },
        { tx: 21, ty: 3, emoji: '🗑️' },
        { tx: 29, ty: 11, emoji: '🗑️' },
        { tx: 4, ty: 19, emoji: '🗑️' },
        { tx: 20, ty: 11, emoji: '🗑️' },
      ],
    },
    {
      id: 'mail1',
      type: 'collect',
      npcId: 'postman',
      title: 'Mail Round!',
      story: 'Help Postie Sam deliver letters around the city! Collect the mailboxes.',
      goalEmoji: '📮',
      destTx: 20, destTy: 11,
      reward: 20,
      collectibles: [
        { tx: 4, ty: 4, emoji: '📮' },
        { tx: 12, ty: 11, emoji: '📮' },
        { tx: 28, ty: 3, emoji: '📮' },
        { tx: 20, ty: 19, emoji: '📮' },
      ],
    },
    {
      id: 'mail2',
      type: 'deliver',
      npcId: 'postman',
      title: 'Special Parcel!',
      story: 'There\'s a birthday parcel to deliver to the vet\'s office!',
      goalEmoji: '📦',
      destTx: 28, destTy: 12,
      reward: 15,
      timeLimit: 40,
    },
    {
      id: 'pet1',
      type: 'collect',
      npcId: 'vet',
      title: 'Find the Lost Puppies!',
      story: 'Three puppies escaped! Drive to each one to bring them home.',
      goalEmoji: '🐶',
      destTx: 28, destTy: 12,
      reward: 25,
      collectibles: [
        { tx: 4, ty: 19, emoji: '🐶' },
        { tx: 20, ty: 3, emoji: '🐶' },
        { tx: 12, ty: 11, emoji: '🐶' },
      ],
    },
    {
      id: 'pet2',
      type: 'deliver',
      npcId: 'vet',
      title: 'Emergency Medicine!',
      story: 'A pet needs medicine from the pharmacy. Hurry!',
      goalEmoji: '💊',
      destTx: 5, destTy: 11,
      reward: 20,
      timeLimit: 35,
    },
    {
      id: 'school1',
      type: 'deliver',
      npcId: 'teacher',
      title: 'Art Supplies Needed!',
      story: 'Ms. Bright needs art supplies from the shop. Can you fetch them?',
      goalEmoji: '🎨',
      destTx: 20, destTy: 3,
      reward: 15,
    },
  ],
};

// ─── MAP 2: BEACH TOWN ───────────────────────────────────────────────────────

const beachTheme: MapTheme = {
  bg: '#3ab8d4',
  grass: '#7ec88a',
  road: '#c8b878',
  roadMark: '#ffffff',
  park: '#5caa66',
  water: '#20a8d0',
  sand: '#f0dc80',
  snow: '#e8f4fc',
  buildingPalette: ['#40c8e0', '#f060a0', '#50e890', '#e0a030', '#8060e8', '#f07840', '#40b8d0', '#e06090'],
  buildingOutline: '#00000033',
  skyColor: '#40c8ff',
};

const beachTiles = buildCityTiles(
  32, 24,
  [3, 4, 11, 12, 19, 20],
  [4, 5, 12, 13, 21, 22],    // only 3 V-road pairs (right side is beach)
  [
    { x1: 6, y1: 5, x2: 11, y2: 9 }, // palm park
  ],
  [
    { x1: 27, y1: 0, x2: 31, y2: 23 }, // ocean
    { x1: 26, y1: 3, x2: 26, y2: 20 }, // more ocean
  ],
  [
    { x1: 23, y1: 1, x2: 25, y2: 22 }, // sand beach
    { x1: 22, y1: 1, x2: 22, y2: 22 }, // sand
  ],
  [],
  1, 1
);

export const MAP_BEACH: GameMap = {
  id: 2,
  name: 'Beach Town',
  emoji: '🏖️',
  subtitle: 'Tropical missions by the sea!',
  tiles: beachTiles,
  w: 32,
  h: 24,
  spawnTx: 4,
  spawnTy: 3,
  unlockCost: 60,
  theme: beachTheme,
  npcs: [
    {
      id: 'icecream',
      name: 'Icy Carl',
      emoji: '🍦',
      tx: 5, ty: 4,
      color: '#f060a0',
      missionIds: ['ice1', 'ice2'],
    },
    {
      id: 'lifeguard',
      name: 'Lifeguard Liz',
      emoji: '🏄',
      tx: 12, ty: 11,
      color: '#e05020',
      missionIds: ['surf1', 'surf2'],
    },
    {
      id: 'fisherman',
      name: 'Fisher Fred',
      emoji: '🎣',
      tx: 22, ty: 11,
      color: '#4060a8',
      missionIds: ['fish1'],
    },
    {
      id: 'cafemgr',
      name: 'Cafe Rosa',
      emoji: '☕',
      tx: 13, ty: 4,
      color: '#c06030',
      missionIds: ['cafe1', 'cafe2'],
    },
    {
      id: 'sailor',
      name: 'Captain Jo',
      emoji: '⚓',
      tx: 21, ty: 3,
      color: '#2040a0',
      missionIds: ['ship1'],
    },
  ],
  missions: [
    {
      id: 'ice1',
      type: 'deliver',
      npcId: 'icecream',
      title: 'Ice Cream Delivery!',
      story: 'Icy Carl\'s ice cream is melting! Rush it to the beach cafe!',
      goalEmoji: '🍦',
      destTx: 13, destTy: 4,
      reward: 20,
      timeLimit: 30,
    },
    {
      id: 'ice2',
      type: 'deliver',
      npcId: 'icecream',
      title: 'Popsicle Run!',
      story: 'Deliver popsicles to the kids at the playground!',
      goalEmoji: '🍡',
      destTx: 12, destTy: 19,
      reward: 15,
      timeLimit: 35,
    },
    {
      id: 'surf1',
      type: 'collect',
      npcId: 'lifeguard',
      title: 'Rescue Equipment!',
      story: 'Find the rescue rings scattered around town and bring them back!',
      goalEmoji: '🛟',
      destTx: 12, destTy: 12,
      reward: 25,
      collectibles: [
        { tx: 4, ty: 19, emoji: '🛟' },
        { tx: 5, ty: 11, emoji: '🛟' },
        { tx: 13, ty: 19, emoji: '🛟' },
        { tx: 21, ty: 11, emoji: '🛟' },
      ],
    },
    {
      id: 'surf2',
      type: 'deliver',
      npcId: 'lifeguard',
      title: 'First Aid Kit!',
      story: 'Someone got a scraped knee at the beach! Deliver the first aid kit!',
      goalEmoji: '🩺',
      destTx: 22, destTy: 4,
      reward: 20,
      timeLimit: 40,
    },
    {
      id: 'fish1',
      type: 'collect',
      npcId: 'fisherman',
      title: 'Collect the Catch!',
      story: 'Help Fred collect the fish barrels from around the docks!',
      goalEmoji: '🐟',
      destTx: 22, destTy: 12,
      reward: 20,
      collectibles: [
        { tx: 4, ty: 4, emoji: '🐟' },
        { tx: 12, ty: 4, emoji: '🐟' },
        { tx: 22, ty: 19, emoji: '🐟' },
        { tx: 4, ty: 11, emoji: '🐟' },
      ],
    },
    {
      id: 'cafe1',
      type: 'deliver',
      npcId: 'cafemgr',
      title: 'Morning Supplies!',
      story: 'Rosa needs fresh supplies from the market for her cafe!',
      goalEmoji: '🧺',
      destTx: 5, destTy: 11,
      reward: 15,
    },
    {
      id: 'cafe2',
      type: 'deliver',
      npcId: 'cafemgr',
      title: 'Festival Decorations!',
      story: 'The beach festival is today! Deliver decorations to the square.',
      goalEmoji: '🎉',
      destTx: 21, destTy: 19,
      reward: 25,
      timeLimit: 45,
    },
    {
      id: 'ship1',
      type: 'collect',
      npcId: 'sailor',
      title: 'Treasure Hunt!',
      story: 'Captain Jo lost treasure chests around town. Find them all!',
      goalEmoji: '💎',
      destTx: 21, destTy: 4,
      reward: 30,
      collectibles: [
        { tx: 4, ty: 3, emoji: '💎' },
        { tx: 5, ty: 19, emoji: '💎' },
        { tx: 12, ty: 11, emoji: '💎' },
        { tx: 13, ty: 19, emoji: '💎' },
        { tx: 22, ty: 3, emoji: '💎' },
      ],
    },
  ],
};

// ─── MAP 3: SNOW VILLAGE ─────────────────────────────────────────────────────

const snowTheme: MapTheme = {
  bg: '#b8d8f0',
  grass: '#c8e0f4',
  road: '#788890',
  roadMark: '#ffffff',
  park: '#a0d8b0',
  water: '#5890c0',
  sand: '#e8d87a',
  snow: '#ddeeff',
  buildingPalette: ['#4060a8', '#8060c8', '#306090', '#a04060', '#205090', '#507090', '#403880', '#5888b0'],
  buildingOutline: '#00000055',
  skyColor: '#b0c8e8',
};

// For snow map: build tiles then overwrite all grass with snow
const rawSnowTiles = buildCityTiles(
  32, 24,
  [4, 5, 13, 14, 21, 22],     // fewer H roads (bigger blocks)
  [5, 6, 14, 15, 24, 25],     // fewer V roads
  [
    { x1: 7, y1: 7, x2: 13, y2: 12 },  // big central snow park
  ],
  [
    { x1: 0, y1: 0, x2: 4, y2: 23 },   // frozen lake on left
  ],
  [],
  [{ x1: 0, y1: 0, x2: 31, y2: 23 }],
  1, 1
);

// Overwrite all grass in snow map with snow
for (let y = 0; y < 24; y++) {
  for (let x = 0; x < 32; x++) {
    if (rawSnowTiles[y][x] === GRASS) rawSnowTiles[y][x] = SNOW;
  }
}
// Overwrite frozen lake area as ice (use water type)
for (let y = 1; y <= 22; y++) {
  for (let x = 1; x <= 3; x++) {
    rawSnowTiles[y][x] = WATER;
  }
}
// Snow roads (roads stay as roads, but visually themed)

export const MAP_SNOW: GameMap = {
  id: 3,
  name: 'Snow Village',
  emoji: '❄️',
  subtitle: 'Snowy missions in the mountains!',
  tiles: rawSnowTiles,
  w: 32,
  h: 24,
  spawnTx: 5,
  spawnTy: 4,
  unlockCost: 150,
  theme: snowTheme,
  npcs: [
    {
      id: 'santa',
      name: 'Santa Nick',
      emoji: '🎅',
      tx: 6, ty: 5,
      color: '#c02020',
      missionIds: ['present1', 'present2'],
    },
    {
      id: 'doctor',
      name: 'Dr. Chill',
      emoji: '🩺',
      tx: 15, ty: 4,
      color: '#3080c0',
      missionIds: ['medic1', 'medic2'],
    },
    {
      id: 'cocoa',
      name: 'Mrs. Cozy',
      emoji: '☕',
      tx: 14, ty: 21,
      color: '#905030',
      missionIds: ['cocoa1', 'cocoa2'],
    },
    {
      id: 'rescue',
      name: 'Ranger Remy',
      emoji: '🔦',
      tx: 25, ty: 13,
      color: '#207040',
      missionIds: ['rescue1'],
    },
    {
      id: 'baker',
      name: 'Baker Belle',
      emoji: '🥐',
      tx: 5, ty: 21,
      color: '#c08030',
      missionIds: ['bake1', 'bake2'],
    },
  ],
  missions: [
    {
      id: 'present1',
      type: 'collect',
      npcId: 'santa',
      title: 'Deliver Presents!',
      story: 'Santa needs to deliver presents to all the kids! Collect the bags!',
      goalEmoji: '🎁',
      destTx: 6, destTy: 5,
      reward: 30,
      collectibles: [
        { tx: 14, ty: 13, emoji: '🎁' },
        { tx: 25, ty: 4, emoji: '🎁' },
        { tx: 15, ty: 21, emoji: '🎁' },
        { tx: 24, ty: 21, emoji: '🎁' },
        { tx: 6, ty: 13, emoji: '🎁' },
      ],
    },
    {
      id: 'present2',
      type: 'deliver',
      npcId: 'santa',
      title: 'Christmas Tree Delivery!',
      story: 'Deliver the Christmas tree to the village square before dark!',
      goalEmoji: '🎄',
      destTx: 14, destTy: 14,
      reward: 25,
      timeLimit: 40,
    },
    {
      id: 'medic1',
      type: 'deliver',
      npcId: 'doctor',
      title: 'Emergency Medicine!',
      story: 'A blizzard is coming! Rush medicine to the rescue station!',
      goalEmoji: '💊',
      destTx: 25, destTy: 13,
      reward: 30,
      timeLimit: 30,
    },
    {
      id: 'medic2',
      type: 'deliver',
      npcId: 'doctor',
      title: 'Warm Blankets!',
      story: 'Deliver warm blankets to the cozy cottage in the cold!',
      goalEmoji: '🛏️',
      destTx: 5, destTy: 21,
      reward: 20,
    },
    {
      id: 'cocoa1',
      type: 'collect',
      npcId: 'cocoa',
      title: 'Hot Cocoa Delivery!',
      story: 'Deliver hot cocoa to the kids! Find them around the village.',
      goalEmoji: '☕',
      destTx: 14, destTy: 22,
      reward: 20,
      collectibles: [
        { tx: 6, ty: 4, emoji: '☕' },
        { tx: 15, ty: 13, emoji: '☕' },
        { tx: 25, ty: 21, emoji: '☕' },
        { tx: 6, ty: 21, emoji: '☕' },
      ],
    },
    {
      id: 'cocoa2',
      type: 'deliver',
      npcId: 'cocoa',
      title: 'Marshmallows!',
      story: 'The hot cocoa needs marshmallows! Fetch them from the bakery.',
      goalEmoji: '🍥',
      destTx: 5, destTy: 22,
      reward: 15,
      timeLimit: 35,
    },
    {
      id: 'rescue1',
      type: 'collect',
      npcId: 'rescue',
      title: 'Find Lost Hikers!',
      story: 'Three hikers are lost in the snow! Find their signal flags.',
      goalEmoji: '🚩',
      destTx: 25, destTy: 14,
      reward: 35,
      collectibles: [
        { tx: 6, ty: 4, emoji: '🚩' },
        { tx: 14, ty: 4, emoji: '🚩' },
        { tx: 24, ty: 4, emoji: '🚩' },
      ],
    },
    {
      id: 'bake1',
      type: 'deliver',
      npcId: 'baker',
      title: 'Fresh Bread!',
      story: 'Deliver fresh bread to the doctor\'s clinic before it gets cold!',
      goalEmoji: '🥖',
      destTx: 15, destTy: 5,
      reward: 15,
      timeLimit: 30,
    },
    {
      id: 'bake2',
      type: 'collect',
      npcId: 'baker',
      title: 'Collect Ingredients!',
      story: 'Help Belle collect baking ingredients scattered around the village!',
      goalEmoji: '🧁',
      destTx: 5, destTy: 22,
      reward: 20,
      collectibles: [
        { tx: 14, ty: 5, emoji: '🧁' },
        { tx: 25, ty: 5, emoji: '🧁' },
        { tx: 24, ty: 13, emoji: '🧁' },
        { tx: 6, ty: 13, emoji: '🧁' },
      ],
    },
  ],
};

export const ALL_MAPS: GameMap[] = [MAP_SUNNY, MAP_BEACH, MAP_SNOW];
