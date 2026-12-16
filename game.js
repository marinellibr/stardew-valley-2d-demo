const game = document.querySelector("#game");
const canvas = document.querySelector("#player");
const context = canvas.getContext("2d");
const spriteSheet = new Image();
const characterSheets = {
  alex: spriteSheet,
  robin: new Image(),
  demetrius: new Image(),
  maru: new Image(),
};
let activeSpriteSheet = spriteSheet;
const tileGrid = document.querySelector("#tile-grid");
const houseRoom = document.querySelector("#house-room");
const houseTileGrid = document.querySelector("#house-tile-grid");
const outdoorMapLayer = document.querySelector("#outdoor-map-layer");
const houseMapLayer = document.querySelector("#house-map-layer");
const outdoorBuildingsLayer = document.querySelector("#outdoor-buildings-layer");
const houseBuildingsLayer = document.querySelector("#house-buildings-layer");
const outdoorAnimalsLayer = document.querySelector("#outdoor-animals-layer");
const houseAnimalsLayer = document.querySelector("#house-animals-layer");
const outdoorFurnitureLayer = document.querySelector("#outdoor-furniture-layer");
const outdoorForeground = document.querySelector("#outdoor-foreground");
const depthItems = [];
const houseFurnitureLayer = document.querySelector("#house-furniture-layer");
const mapEditor = document.querySelector("#map-editor");
const selectedTileLabel = document.querySelector("#selected-tile-label");
const toggleTileBlock = document.querySelector("#toggle-tile-block");
const replaceMatchingTilesButton = document.querySelector("#replace-matching-tiles");
const buildingLibrary = document.querySelector("#building-library");
const placedBuildingList = document.querySelector("#placed-building-list");
const placedBuildingsTitle = document.querySelector("#placed-buildings-title");
const mapLibraryElement = document.querySelector("#map-library");
const animalLibrary = document.querySelector("#animal-library");
const placedAnimalList = document.querySelector("#placed-animal-list");
const placedAnimalsTitle = document.querySelector("#placed-animals-title");
const furnitureLibrary = document.querySelector("#furniture-library");
const placedFurnitureList = document.querySelector("#placed-furniture-list");
const placedFurnitureTitle = document.querySelector("#placed-furniture-title");
const buildingSourceSheet = document.querySelector("#building-source-sheet");
const buildingSourceCells = document.querySelector("#building-source-cells");
const useBuildingSelection = document.querySelector("#use-building-selection");
const clearBuildingSelection = document.querySelector("#clear-building-selection");
const furnitureSourceSheet = document.querySelector("#furniture-source-sheet");
const furnitureSourceSelection = document.querySelector("#furniture-source-selection");
const eraseTileTool = document.querySelector("#erase-tile-tool");
const restoreTileTool = document.querySelector("#restore-tile-tool");
const collisionTileTool = document.querySelector("#collision-tile-tool");
const exportMapButton = document.querySelector("#export-map");
const importMapButton = document.querySelector("#import-map");
const mapFile = document.querySelector("#map-file");
const importStatus = document.querySelector("#map-import-status");

context.imageSmoothingEnabled = false;
characterSheets.alex.src = "assets/alex-sprites.png";
characterSheets.robin.src = "assets/characters/robin.png";
characterSheets.demetrius.src = "assets/characters/demetrius.png";
characterSheets.maru.src = "assets/characters/maru.png";

const FRAME_WIDTH = 16;
const FRAME_HEIGHT = 32;
const FRAMES_PER_DIRECTION = 4;
const MOBILE_GAME = window.matchMedia(
  "(max-width: 768px), (orientation: landscape) and (max-height: 500px)",
).matches;
const TILE_SIZE = MOBILE_GAME ? 16 : 32;
const STORAGE_KEY = "stardew-map-editor-v1";
const SHEET_SCALE = MOBILE_GAME ? 1 : 2;
const PICKER_SCALE = 2;
const DEFAULT_MAP_COLUMNS = 65;
const DEFAULT_MAP_ROWS = 30;

const FARM_BUILDING_RECTS = {
  "barn-01": { x: 0, y: 0, width: 112, height: 124 },
  "barn-02": { x: 128, y: 0, width: 112, height: 124 },
  "barn-03": { x: 256, y: 0, width: 116, height: 124 },
  silo: { x: 384, y: 0, width: 64, height: 128 },
  well: { x: 448, y: 16, width: 64, height: 96 },
  "special-building": { x: 600, y: 0, width: 184, height: 148 },
  "obelisk-01": { x: 800, y: 0, width: 56, height: 148 },
  "obelisk-02": { x: 864, y: 0, width: 55, height: 148 },
  "coop-01": { x: 0, y: 124, width: 116, height: 132 },
  "coop-02": { x: 128, y: 124, width: 116, height: 132 },
  "coop-03": { x: 256, y: 124, width: 116, height: 132 },
  shed: { x: 376, y: 128, width: 72, height: 112 },
  "construction-frame": { x: 480, y: 96, width: 120, height: 144 },
  "tree-huts": { x: 600, y: 160, width: 192, height: 80 },
  "farmhouse-01": { x: 0, y: 264, width: 148, height: 148 },
  "farmhouse-02": { x: 152, y: 264, width: 152, height: 148 },
  "farmhouse-03": { x: 304, y: 264, width: 156, height: 148 },
  greenhouse: { x: 480, y: 240, width: 120, height: 172 },
  windmill: { x: 600, y: 240, width: 232, height: 172 },
  clock: { x: 840, y: 152, width: 56, height: 88 },
};

function alignBuildingAsset(asset, rect) {
  if (!rect) return asset;
  const x = Math.floor(rect.x / 16) * 16;
  const y = Math.floor(rect.y / 16) * 16;
  const right = Math.ceil((rect.x + rect.width) / 16) * 16;
  const bottom = Math.ceil((rect.y + rect.height) / 16) * 16;
  return {
    ...asset,
    x,
    y,
    width: right - x,
    height: bottom - y,
    visibleWidth: rect.width,
    visibleHeight: rect.height,
    trimOffsetX: rect.x - x,
    trimOffsetY: rect.y - y,
    alignedFile: true,
    custom: true,
  };
}

const SHEETS = {
  "outdoors-spring": { file: "assets/tilesets/outdoors-spring.png", width: 656, height: 1664 },
  flooring: { file: "assets/tilesets/flooring.png", width: 512, height: 256 },
  "farm-buildings": { file: "assets/tilesets/farm-buildings.png", width: 919, height: 412 },
  cabins: { file: "assets/tilesets/cabins.png", width: 240, height: 784 },
  farmhouse: { file: "assets/tilesets/farmhouse.png", width: 192, height: 352 },
  "environment-crops": { file: "assets/tilesets/environment-crops.png", width: 256, height: 832 },
  "environment-bushes": { file: "assets/tilesets/environment-bushes.png", width: 128, height: 352 },
  "environment-fruit-trees": { file: "assets/tilesets/environment-fruit-trees.png", width: 432, height: 720 },
  "environment-grass": { file: "assets/tilesets/environment-grass.png", width: 66, height: 240 },
  "environment-forage": { file: "assets/tilesets/environment-forage.png", width: 160, height: 220 },
  fishermen: { file: "assets/characters/fishermen.png", width: 128, height: 256 },
  "misc-objects": { file: "assets/tilesets/misc-objects.png", width: 512, height: 624 },
  artifacts: { file: "assets/tilesets/artifacts.png", width: 404, height: 97 },
  "outdoors-winter": { file: "assets/tilesets/outdoors-winter.png", width: 656, height: 1664 },
  "beach-winter": { file: "assets/tilesets/beach-winter.png", width: 272, height: 496 },
  craftables: { file: "assets/tilesets/craftables.png", width: 128, height: 1408 },
  "island-winter": { file: "assets/tilesets/island-winter.png", width: 512, height: 640 },
  "flooring-1": { file: "assets/tilesets/flooring-1.png", width: 512, height: 256 },
  "walls-floors": { file: "assets/tilesets/walls-floors.png", width: 256, height: 848 },
  "town-interiors": { file: "assets/tilesets/town-interiors.png", width: 512, height: 1744 },
  "farmhouse-1": { file: "assets/tilesets/farmhouse-1.png", width: 192, height: 352 },
};

const BUILDING_ASSETS = [
  {
    name: "cabin-01",
    file: "assets/tiles/buildings/cabin-01.png",
    width: 80,
    height: 112,
    blockedTiles: [
      [1, 0], [2, 0], [3, 0],
      [0, 1], [1, 1], [2, 1], [3, 1], [4, 1],
      [0, 2], [1, 2], [2, 2], [3, 2], [4, 2],
      [0, 3], [1, 3], [2, 3], [3, 3], [4, 3],
      [0, 4], [1, 4], [3, 4], [4, 4],
      [0, 5], [1, 5], [3, 5], [4, 5],
    ],
  },
  { name: "barn-01", width: 112, height: 124 },
  { name: "barn-02", width: 112, height: 124 },
  { name: "barn-03", width: 116, height: 124 },
  { name: "silo", width: 64, height: 128 },
  { name: "well", width: 64, height: 96 },
  { name: "special-building", width: 184, height: 148 },
  { name: "obelisk-01", width: 56, height: 148 },
  { name: "obelisk-02", width: 55, height: 148 },
  { name: "coop-01", width: 116, height: 132 },
  { name: "coop-02", width: 116, height: 132 },
  { name: "coop-03", width: 116, height: 132 },
  { name: "shed", width: 72, height: 112 },
  { name: "construction-frame", width: 120, height: 144 },
  { name: "tree-huts", width: 192, height: 80 },
  { name: "farmhouse-01", width: 148, height: 148 },
  { name: "farmhouse-02", width: 152, height: 148 },
  { name: "farmhouse-03", width: 156, height: 148 },
  { name: "greenhouse", width: 120, height: 172 },
  { name: "windmill", width: 232, height: 172 },
  { name: "clock", width: 56, height: 88 },
].map((asset) => alignBuildingAsset(
  { ...asset, file: asset.file ?? `assets/tiles/buildings/farm/${asset.name}.png` },
  FARM_BUILDING_RECTS[asset.name],
));

const ANIMAL_ASSETS = [
  { name: "pig", label: "Porco", file: "assets/animals/pig.png", width: 128, height: 160, frame: 32, frames: 4 },
  { name: "horse", label: "Cavalo", file: "assets/animals/horse.png", width: 224, height: 128, frame: 32, frames: 4 },
  { name: "dog-grey", label: "Cachorro cinza", file: "assets/animals/dog-grey.png", width: 128, height: 288, frame: 32, frames: 4 },
  { name: "cow-white", label: "Vaca branca", file: "assets/animals/cow-white.png", width: 128, height: 160, frame: 32, frames: 4 },
  { name: "chicken-brown", label: "Galinha marrom", file: "assets/animals/chicken-brown.png", width: 64, height: 112, frame: 16, frames: 4 },
].map((asset) => {
  const image = new Image();
  image.src = asset.file;
  return { ...asset, image };
});

const furnitureSheet = new Image();
furnitureSheet.src = "assets/tilesets/furniture.png";
const decorationSheets = new Map();
function decorationSheet(id) {
  if (!id || !Object.hasOwn(SHEETS, id)) return furnitureSheet;
  if (!decorationSheets.has(id)) {
    const image = new Image();
    image.src = SHEETS[id].file;
    decorationSheets.set(id, image);
  }
  return decorationSheets.get(id);
}
const buildingSheet = new Image();
buildingSheet.src = "assets/tilesets/farm-buildings.png";
const cabinSheet = new Image();
cabinSheet.src = SHEETS.cabins.file;

// Cada entrada descreve o retângulo completo de um móvel, nunca um tile isolado.
const FURNITURE_ASSETS = [
  { name: "oak-chair", label: "Cadeira de carvalho", x: 0, y: 0, width: 16, height: 32 },
  { name: "mahogany-chair", label: "Cadeira de mogno", x: 128, y: 0, width: 16, height: 32 },
  { name: "blue-armchair", label: "Poltrona azul", x: 0, y: 144, width: 32, height: 32 },
  { name: "red-armchair", label: "Poltrona vermelha", x: 96, y: 144, width: 32, height: 32 },
  { name: "green-armchair", label: "Poltrona verde", x: 192, y: 144, width: 32, height: 32 },
  { name: "orange-armchair", label: "Poltrona laranja", x: 288, y: 144, width: 32, height: 32 },
  { name: "blue-armchair-side", label: "Poltrona azul lateral", x: 32, y: 144, width: 32, height: 32 },
  { name: "red-armchair-side", label: "Poltrona vermelha lateral", x: 128, y: 144, width: 32, height: 32 },
  { name: "green-armchair-side", label: "Poltrona verde lateral", x: 224, y: 144, width: 32, height: 32 },
  { name: "orange-armchair-side", label: "Poltrona laranja lateral", x: 320, y: 144, width: 32, height: 32 },
  { name: "brown-armchair", label: "Poltrona marrom", x: 384, y: 144, width: 32, height: 32 },
  { name: "pescador-lago", label: "Pescador de amarelo", sheet: "fishermen", x: 32, y: 0, width: 16, height: 64 },
  { name: "pescador-rio", label: "Pescador de verde", sheet: "fishermen", x: 0, y: 160, width: 32, height: 32 },
  { name: "pescador-mar", label: "Pescador de azul", sheet: "fishermen", x: 64, y: 0, width: 16, height: 64 },
  { name: "forage-vermelho", label: "Cogumelo vermelho", sheet: "environment-forage", x: 88, y: 98, width: 16, height: 16 },
  { name: "forage-chanterelle", label: "Cantarelo", sheet: "environment-forage", x: 64, y: 98, width: 16, height: 16 },
  { name: "forage-amora", label: "Amora", sheet: "environment-forage", x: 85, y: 36, width: 16, height: 16 },
  { name: "forage-framboesa", label: "Framboesas", sheet: "environment-forage", x: 60, y: 36, width: 16, height: 16 },
  { name: "forage-narciso", label: "Narciso", sheet: "environment-forage", x: 35, y: 68, width: 16, height: 16 },
  { name: "forage-violeta", label: "Violeta", sheet: "environment-forage", x: 87, y: 68, width: 16, height: 16 },
  { name: "forage-pinha", label: "Pinha", sheet: "environment-forage", x: 65, y: 158, width: 16, height: 16 },
  { name: "forage-flor", label: "Flor silvestre", sheet: "environment-forage", x: 8, y: 66, width: 16, height: 16 },
  { name: "forage-alho", label: "Alho silvestre", sheet: "environment-forage", x: 34, y: 6, width: 16, height: 16 },
  { name: "forage-morel", label: "Morchela", sheet: "environment-forage", x: 36, y: 97, width: 16, height: 16 },
  { name: "forage-dente", label: "Dente-de-leão", sheet: "environment-forage", x: 62, y: 66, width: 16, height: 16 },
  { name: "forage-samambaia", label: "Samambaia", sheet: "environment-forage", x: 134, y: 66, width: 16, height: 16 },
  { name: "forage-ameixa", label: "Ameixa", sheet: "environment-forage", x: 130, y: 37, width: 16, height: 16 },
  { name: "forage-uva", label: "Uvas", sheet: "environment-forage", x: 34, y: 37, width: 16, height: 16 },
  { name: "objeto-cesto", label: "Cesto de colheita", sheet: "misc-objects", x: 352, y: 512, width: 16, height: 16 },
  { name: "objeto-mel", label: "Pote de mel", sheet: "misc-objects", x: 64, y: 224, width: 16, height: 16 },
  { name: "objeto-madeira", label: "Lenha", sheet: "misc-objects", x: 336, y: 256, width: 16, height: 16 },
  { name: "objeto-trigo", label: "Feixe de trigo", sheet: "misc-objects", x: 352, y: 160, width: 16, height: 16 },
  { name: "objeto-peixe", label: "Peixe do lago", sheet: "misc-objects", x: 144, y: 80, width: 16, height: 16 },
  { name: "objeto-lanterna", label: "Lanterna", sheet: "misc-objects", x: 240, y: 480, width: 16, height: 16 },
  { name: "objeto-ancora", label: "Âncora", sheet: "artifacts", x: 344, y: 12, width: 16, height: 16 },
  { name: "objeto-concha", label: "Concha", sheet: "artifacts", x: 120, y: 68, width: 16, height: 16 },
  { name: "objeto-vaso", label: "Vaso de barro", sheet: "artifacts", x: 218, y: 42, width: 16, height: 16 },
  { name: "objeto-rocha", label: "Pedra pequena", sheet: "misc-objects", x: 112, y: 256, width: 16, height: 16 },
  { name: "objeto-galho", label: "Galho", sheet: "misc-objects", x: 64, y: 256, width: 16, height: 16 },
];

const LEGACY_CABIN_BLOCKED = [
  "2,1", "3,1", "4,1",
  "1,2", "2,2", "3,2", "4,2", "5,2",
  "1,3", "2,3", "3,3", "4,3", "5,3",
  "1,4", "2,4", "3,4", "4,4", "5,4",
  "1,5", "2,5", "4,5", "5,5",
  "1,6", "2,6", "4,6", "5,6",
];

const DEFAULT_MAP = {
  version: 6,
  tileSize: TILE_SIZE,
  dimensions: { columns: DEFAULT_MAP_COLUMNS, rows: DEFAULT_MAP_ROWS },
  maps: {
    outdoor: {
      defaultTile: { sheet: "outdoors-spring", x: 32, y: 208 },
      tiles: {},
      blocked: [],
      buildings: [{ id: "default-cabin-01", asset: "cabin-01", x: TILE_SIZE, y: TILE_SIZE }],
      animals: [],
      furniture: [],
    },
    house: { defaultTile: null, tiles: {}, blocked: [], buildings: [], animals: [], furniture: [] },
  },
};

function migrateSingleMap(parsed) {
  Object.values(parsed.maps).forEach((scene) => {
    scene.animals ??= [];
    scene.furniture ??= [];
  });
  if ((parsed.version ?? 1) < 2) {
    const legacyCollision = new Set(LEGACY_CABIN_BLOCKED);
    parsed.maps.outdoor.blocked = parsed.maps.outdoor.blocked.filter(
      (tile) => !legacyCollision.has(tile),
    );
    if (!parsed.maps.outdoor.buildings.some((building) => building.id === "default-cabin-01")) {
      parsed.maps.outdoor.buildings.unshift({
        id: "default-cabin-01",
        asset: "cabin-01",
        x: 64,
        y: 64,
      });
    }
    parsed.version = 2;
  }
  if (parsed.tileSize !== TILE_SIZE) {
    const scaleRatio = TILE_SIZE / (parsed.tileSize || 64);
    Object.values(parsed.maps).forEach((scene) => {
      scene.buildings.forEach((building) => {
        building.x *= scaleRatio;
        building.y *= scaleRatio;
      });
      scene.animals.forEach((animal) => {
        animal.x *= scaleRatio;
        animal.y *= scaleRatio;
      });
      scene.furniture.forEach((item) => {
        item.x *= scaleRatio;
        item.y *= scaleRatio;
      });
    });
    parsed.tileSize = TILE_SIZE;
    parsed.version = 6;
  }
  sprintCards.installDoors(parsed.maps.outdoor);
  parsed.dimensions = { columns: DEFAULT_MAP_COLUMNS, rows: DEFAULT_MAP_ROWS };
  parsed.version = 6;
  return parsed;
}

function loadMapLibrary() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.version === 3 && Array.isArray(parsed.mapList)) {
        parsed.mapList.forEach((entry) => migrateSingleMap(entry.data));
        return parsed;
      }
      return {
        version: 3,
        activeMapId: "initial-scene",
        mapList: [{ id: "initial-scene", name: "Cena inicial", data: migrateSingleMap(parsed) }],
      };
    }
  } catch (error) {
    console.warn("Não foi possível ler o mapa do localStorage.", error);
  }
  return {
    version: 3,
    activeMapId: "initial-scene",
    mapList: [{
      id: "initial-scene",
      name: "Cena inicial",
      data: JSON.parse(JSON.stringify(DEFAULT_MAP)),
    }],
  };
}

const mapLibrary = loadMapLibrary();
const sprintPreview = new URLSearchParams(location.search).get("sprint") === "1";
if (sprintPreview) {
  let village = mapLibrary.mapList.find(entry => entry.id === "sprint-demo");
  if (!village) {
    village = createVillageTemplate();
    village.name = uniqueMapName("Demo da sprint");
    village.id = "sprint-demo";
    migrateSingleMap(village.data);
    mapLibrary.mapList.push(village);
  }
  mapLibrary.activeMapId = village.id;
}
const initialMapEntry = mapLibrary.mapList.find((entry) => entry.id === mapLibrary.activeMapId)
  ?? mapLibrary.mapList[0];
let activeMapId = initialMapEntry.id;
let mapState = initialMapEntry.data;
let selectedMapTile = null;
let buildingPlacement = null;
let animalPlacement = null;
let furniturePlacement = null;
let furnitureCropSelection = null;
const buildingSelectedCells = new Set();
let buildingCellGesture = null;
let tilePaintMode = "brush";
let tilePaintLayer = "foreground";
let tileBrush = null;
let matchingTileReplacement = null;
let suppressNextTileClick = false;
let currentScene = "outdoor";

const outfitSourceX = {
  green: 0,
  red: 192,
};

// Primeiro grid 4x4: uma linha por direção e quatro passos por linha.
const directionRow = {
  down: 0,
  right: 1,
  up: 2,
  left: 3,
};

const keys = new Set();
const player = {
  x: 0,
  y: 0,
  speed: MOBILE_GAME ? 58 : 116,
  direction: "down",
  moving: false,
  frame: 0,
  animationTime: 0,
  outfit: "green",
  character: "alex",
  running: false,
};
const camera = { x: 0, y: 0 };
const animalRuntime = new Map();
let animalPersistTime = 0;

const controlKeys = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
]);

const zoomShortcutKeys = new Set(["+", "=", "-", "0"]);

function drawPlayer() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  if (!activeSpriteSheet.complete || !activeSpriteSheet.naturalWidth) return;

  context.drawImage(
    activeSpriteSheet,
    outfitSourceX[player.outfit] + player.frame * FRAME_WIDTH,
    directionRow[player.direction] * FRAME_HEIGHT,
    FRAME_WIDTH,
    FRAME_HEIGHT,
    0,
    0,
    canvas.width,
    canvas.height,
  );
}

function editorEnabled() {
  return !MOBILE_GAME;
}

function persistMap() {
  try {
    const activeEntry = mapLibrary.mapList.find((entry) => entry.id === activeMapId);
    if (activeEntry) activeEntry.data = mapState;
    mapLibrary.activeMapId = activeMapId;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mapLibrary));
    return true;
  } catch (error) {
    console.warn("Não foi possível salvar o mapa no localStorage.", error);
    return false;
  }
}

function emptyMapState() {
  const empty = JSON.parse(JSON.stringify(DEFAULT_MAP));
  empty.maps.outdoor.buildings = [];
  empty.maps.outdoor.animals = [];
  empty.maps.outdoor.furniture = [];
  empty.maps.outdoor.blocked = [];
  empty.maps.house.buildings = [];
  empty.maps.house.animals = [];
  empty.maps.house.furniture = [];
  empty.maps.house.blocked = [];
  return empty;
}

function renderMapLibrary() {
  importStatus.textContent = "";
  const fragment = document.createDocumentFragment();
  mapLibrary.mapList.forEach((entry) => {
    const card = document.createElement("div");
    const selectButton = document.createElement("button");
    const deleteButton = document.createElement("button");
    const copy = document.createElement("span");
    const name = document.createElement("strong");
    const summary = document.createElement("span");
    const outdoor = entry.data.maps.outdoor;
    const editedTileCount = Object.keys(outdoor.tiles).length;
    const buildingCount = outdoor.buildings.length;
    const animalCount = outdoor.animals.length;
    const furnitureCount = outdoor.furniture.length;

    card.className = "map-card";
    card.classList.toggle("is-active", entry.id === activeMapId);
    selectButton.className = "map-card-select";
    selectButton.type = "button";
    selectButton.setAttribute("aria-label", `Abrir ${entry.name}`);
    copy.className = "map-card-copy";
    name.textContent = entry.name;
    summary.textContent = `${editedTileCount} tiles · ${buildingCount} construções · ${furnitureCount} móveis · ${animalCount} animais`;
    copy.append(name, summary);
    deleteButton.className = "delete-map-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Excluir";
    deleteButton.disabled = mapLibrary.mapList.length === 1;
    deleteButton.setAttribute("aria-label", `Excluir ${entry.name}`);
    deleteButton.addEventListener("click", () => deleteMap(entry.id));
    card.append(selectButton, copy, deleteButton);
    selectButton.addEventListener("click", () => activateMap(entry.id));
    fragment.append(card);
  });
  mapLibraryElement.replaceChildren(fragment);
}

function activateMap(id, { saved = false } = {}) {
  if (id === activeMapId) return;
  if (!saved) persistMap();
  const entry = mapLibrary.mapList.find((candidate) => candidate.id === id);
  if (!entry) return;

  activeMapId = id;
  mapState = entry.data;
  selectedMapTile = null;
  buildTileGrid();
  buildHouseTileGrid();
  showScene("outdoor");
  centerPlayer();
  persistMap();
  renderMapLibrary();
  selectedTileLabel.textContent = entry.name;
  mapEditor.classList.add("is-open");
}

function createMap() {
  const number = mapLibrary.mapList.length + 1;
  const entry = {
    id: `map-${Date.now()}`,
    name: `Mapa ${number}`,
    data: emptyMapState(),
  };
  mapLibrary.mapList.push(entry);
  activateMap(entry.id);
}

function uniqueMapName(name) {
  let number = 2;
  let candidate = name;
  while (mapLibrary.mapList.some((map) => map.name === candidate)) {
    candidate = `${name} (${number++})`;
  }
  return candidate;
}

function createVillage() {
  const entry = createVillageTemplate();
  entry.name = uniqueMapName(entry.name);
  entry.id = `${entry.id}-${Date.now()}`;
  entry.data = migrateSingleMap(entry.data);
  mapLibrary.mapList.push(entry);
  activateMap(entry.id);
  mapEditor.classList.remove("is-open");
  hideDevOverlays();
}

function hideDevOverlays() {
  // Abre a paisagem limpa. Os controles DEV continuam disponíveis.
  document.querySelectorAll('.dev-layer-toggle[aria-pressed="true"]:not([data-dev-layer="selection"])')
    .forEach((button) => button.click());
}

function validMapScene(scene, columns, rows, tileSize) {
  const validKey = (key) => {
    if (typeof key !== "string" || !/^\d+,\d+$/.test(key)) return false;
    const [x, y] = key.split(",").map(Number);
    return x < columns && y < rows;
  };
  if (scene.interactions != null) {
    if (typeof scene.interactions !== "object" || Array.isArray(scene.interactions)) return false;
    for (const [key, message] of Object.entries(scene.interactions)) {
      if (!validKey(key) || typeof message?.text !== "string" || !message.text.trim() ||
          typeof message.panel !== "string" || !Object.hasOwn(MESSAGE_PANELS, message.panel) ||
          !sprintCards.valid(message)) return false;
    }
  }
  const validLayer = (layer) => {
    if (!layer || typeof layer.sheet !== "string" || !Object.hasOwn(SHEETS, layer.sheet)) return false;
    const { width, height } = SHEETS[layer.sheet];
    return Number.isInteger(layer.x) && layer.x >= 0 && layer.x < width &&
      Number.isInteger(layer.y) && layer.y >= 0 && layer.y < height;
  };
  if (!scene?.tiles || typeof scene.tiles !== "object" || Array.isArray(scene.tiles) ||
      (scene.defaultTile != null && !validLayer(scene.defaultTile)) ||
      !Array.isArray(scene.blocked) || !scene.blocked.every(validKey)) return false;
  for (const [key, tile] of Object.entries(scene.tiles)) {
    if (!validKey(key) || !tile || (tile.background != null && !validLayer(tile.background))) return false;
    if (tile.sheet != null ? !validLayer(tile) : !tile.background && tile.empty !== true) return false;
  }

  for (const [kind, catalog] of [
    ["buildings", BUILDING_ASSETS], ["animals", ANIMAL_ASSETS], ["furniture", FURNITURE_ASSETS],
  ]) {
    const items = scene[kind] ?? [];
    if (!Array.isArray(items)) return false;
    const ids = new Set();
    for (const item of items) {
      if (!item || typeof item.id !== "string" || ids.has(item.id) || typeof item.asset !== "string" ||
          !Number.isFinite(item.x) || !Number.isFinite(item.y) ||
          item.x < -tileSize || item.y < -tileSize || item.x >= columns * tileSize || item.y >= rows * tileSize) return false;
      ids.add(item.id);
      if (item.footprint && (!Array.isArray(item.footprint) || item.footprint.length !== 4 ||
          !item.footprint.every(Number.isInteger))) return false;
      if ((kind !== "furniture" || !item.source) && catalog.some((asset) => asset.name === item.asset)) continue;
      const source = item.source;
      if (kind === "animals" || !source) return false;
      const { x, y, width, height, cells, sheet } = source;
      const bounds = kind === "furniture"
        ? (Object.hasOwn(SHEETS, sheet) ? SHEETS[sheet] : { width: 980, height: 1488 })
        : SHEETS[sheet === "cabins" ? "cabins" : "farm-buildings"];
      if (![x, y, width, height].every(Number.isInteger) || x < 0 || y < 0 ||
          width <= 0 || height <= 0 || x + width > bounds.width || y + height > bounds.height) return false;
      if (cells != null && (!Array.isArray(cells) || !cells.every((cell) =>
        Number.isInteger(cell?.x) && Number.isInteger(cell.y) &&
        cell.x >= x && cell.x < x + width && cell.y >= y && cell.y < y + height))) return false;
      // Somente coordenadas da folha local podem ser usadas nos recortes importados.
      item.source = { x, y, width, height, cells, sheet };
    }
  }
  return true;
}

function parseMapFile(text, fileName) {
  const payload = JSON.parse(text);
  let entry;
  if (payload?.format === "stardew-2d-map" && payload.exportVersion === 1) {
    entry = payload.map;
  } else if (payload?.version === 3 && Array.isArray(payload.mapList)) {
    entry = payload.mapList.find((map) => map?.id === payload.activeMapId);
  } else if (payload?.maps) {
    entry = { data: payload };
  }
  const data = entry?.data;
  if (!data?.maps?.outdoor || !data.maps.house || !Number.isInteger(data.version) ||
      data.version < 1 || data.version > DEFAULT_MAP.version || ![16, 32, 64].includes(data.tileSize) ||
      data.dimensions?.columns !== DEFAULT_MAP_COLUMNS || data.dimensions.rows !== DEFAULT_MAP_ROWS ||
      !validMapScene(data.maps.outdoor, DEFAULT_MAP_COLUMNS, DEFAULT_MAP_ROWS, data.tileSize) ||
      !validMapScene(data.maps.house, 8, 6, data.tileSize)) {
    throw new Error("Mapa incompatível. Escolha um JSON de mapa exportado pelo editor.");
  }
  data.maps = { outdoor: data.maps.outdoor, house: data.maps.house };
  for (const scene of Object.values(data.maps)) scene.buildings ??= [];
  const name = (typeof entry.name === "string" && entry.name.trim()) || fileName.replace(/\.json$/i, "") || "Mapa";
  return { id: `import-${Date.now()}`, name: uniqueMapName(name), data: migrateSingleMap(data) };
}

async function importMapFile() {
  const [file] = mapFile.files;
  if (!file) return;
  mapFile.value = "";
  importMapButton.disabled = true;
  importStatus.classList.remove("is-error");
  importStatus.textContent = "Carregando mapa…";
  try {
    const entry = parseMapFile(await file.text(), file.name);
    mapLibrary.mapList.push(entry);
    if (!persistMap()) {
      mapLibrary.mapList.pop();
      throw new Error("Não foi possível salvar o mapa. Verifique o espaço disponível no navegador.");
    }
    activateMap(entry.id, { saved: true });
    importStatus.textContent = `Mapa carregado como “${entry.name}”.`;
  } catch (error) {
    importStatus.classList.add("is-error");
    importStatus.textContent = error instanceof SyntaxError ? "JSON inválido. Confira o arquivo e tente novamente." : error.message;
  } finally {
    importMapButton.disabled = false;
  }
}

function exportActiveMap() {
  persistMap();
  const entry = mapLibrary.mapList.find((candidate) => candidate.id === activeMapId);
  if (!entry) return;
  const payload = {
    format: "stardew-2d-map",
    exportVersion: 1,
    exportedAt: new Date().toISOString(),
    map: {
      id: entry.id,
      name: entry.name,
      data: entry.data,
    },
  };
  const safeName = entry.name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase() || "mapa";
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${safeName}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function deleteMap(id) {
  if (mapLibrary.mapList.length <= 1) return;
  const index = mapLibrary.mapList.findIndex((entry) => entry.id === id);
  if (index < 0) return;
  const entry = mapLibrary.mapList[index];
  if (!window.confirm(`Excluir o mapa “${entry.name}”? Esta ação não pode ser desfeita.`)) return;

  mapLibrary.mapList.splice(index, 1);
  if (id === activeMapId) {
    const nextEntry = mapLibrary.mapList[Math.min(index, mapLibrary.mapList.length - 1)];
    activeMapId = nextEntry.id;
    mapState = nextEntry.data;
    selectedMapTile = null;
    buildTileGrid();
    buildHouseTileGrid();
    showScene("outdoor");
    centerPlayer();
  }
  persistMap();
  renderMapLibrary();
}

function sceneMap(scene = currentScene) {
  return mapState.maps[scene];
}

function isMapTileBlocked(scene, x, y) {
  if (sceneMap(scene).tiles[`${x},${y}`]?.empty) return true;
  if (sceneMap(scene).blocked.includes(`${x},${y}`)) return true;

  return sceneMap(scene).buildings.some((building) => {
    if (building.footprint) {
      const [dx, dy, width, height] = building.footprint;
      const left = building.x / TILE_SIZE + dx;
      const top = building.y / TILE_SIZE + dy;
      return x >= left && x < left + width && y >= top && y < top + height;
    }
    const asset = BUILDING_ASSETS.find((candidate) => candidate.name === building.asset);
    if (!asset?.blockedTiles) return false;
    const originX = building.x / TILE_SIZE;
    const originY = building.y / TILE_SIZE;
    return asset.blockedTiles.some(
      ([offsetX, offsetY]) => originX + offsetX === x && originY + offsetY === y,
    );
  });
}

function applyTileStyle(element, tile, defaultTile = null) {
  element.classList.toggle("is-empty", Boolean(tile?.empty));
  if (tile?.empty) {
    element.removeAttribute("style");
    return;
  }

  const layers = [];
  if (tile?.sheet && SHEETS[tile.sheet]) layers.push(tile);
  if (tile?.background?.sheet && SHEETS[tile.background.sheet]) layers.push(tile.background);
  // A grama original já é repetida pelo CSS. Outros pisos pertencem ao próprio mapa.
  if (defaultTile && SHEETS[defaultTile.sheet] && !tileDefinitionsMatch(defaultTile, DEFAULT_MAP.maps.outdoor.defaultTile)) {
    layers.push(defaultTile);
  }
  if (!layers.length) {
    element.removeAttribute("style");
    return;
  }

  element.style.backgroundImage = layers
    .map((layer) => `url("${SHEETS[layer.sheet].file}")`)
    .join(", ");
  element.style.backgroundSize = layers
    .map((layer) => `${SHEETS[layer.sheet].width * SHEET_SCALE}px ${SHEETS[layer.sheet].height * SHEET_SCALE}px`)
    .join(", ");
  element.style.backgroundPosition = layers
    .map((layer) => `${-layer.x * SHEET_SCALE}px ${-layer.y * SHEET_SCALE}px`)
    .join(", ");
  element.style.backgroundRepeat = layers.map(() => "no-repeat").join(", ");
}

function mapDimensions(scene) {
  if (scene === "house") {
    return {
      columns: Math.ceil(houseRoom.clientWidth / TILE_SIZE),
      rows: Math.ceil(houseRoom.clientHeight / TILE_SIZE),
    };
  }
  return mapState.dimensions;
}

function outdoorWorldSize() {
  const { columns, rows } = mapDimensions("outdoor");
  return { width: columns * TILE_SIZE, height: rows * TILE_SIZE };
}

function renderMapLayer(scene) {
  const layer = scene === "house" ? houseMapLayer : outdoorMapLayer;
  const map = sceneMap(scene);
  if (scene === "outdoor") game.classList.toggle("water-surroundings", map.surroundings === "water");
  if (scene === "outdoor") game.classList.toggle("has-depth", map.depthSorting === true);
  const { columns, rows } = mapDimensions(scene);
  const fragment = document.createDocumentFragment();
  layer.replaceChildren();
  layer.style.gridTemplateColumns = `repeat(${columns}, ${TILE_SIZE}px)`;
  layer.style.gridTemplateRows = `repeat(${rows}, ${TILE_SIZE}px)`;
  layer.style.width = `${columns * TILE_SIZE}px`;
  layer.style.height = `${rows * TILE_SIZE}px`;

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      const cell = document.createElement("div");
      cell.className = "map-tile-cell";
      cell.dataset.x = String(x);
      cell.dataset.y = String(y);
      applyTileStyle(cell, map.tiles[`${x},${y}`], map.defaultTile);
      fragment.append(cell);
    }
  }

  layer.append(fragment);
}

function refreshGridState(scene) {
  const grid = scene === "house" ? houseTileGrid : tileGrid;
  grid.querySelectorAll(".tile-coordinate").forEach((tile) => {
    const x = Number(tile.dataset.x);
    const y = Number(tile.dataset.y);
    tile.classList.toggle("is-blocked", isMapTileBlocked(scene, x, y));
    tile.classList.toggle("has-message", Boolean(sceneMap(scene).interactions?.[x + "," + y]));
    tile.classList.toggle(
      "is-selected",
      selectedMapTile?.scene === scene && selectedMapTile.x === x && selectedMapTile.y === y,
    );
  });
}

function buildingAssetForItem(building) {
  return BUILDING_ASSETS.find((candidate) => candidate.name === building.asset)
    ?? (building.source ? { ...building.source, name: building.asset, label: building.label ?? "Recorte da folha", custom: true } : null);
}

function drawBuildingCrop(target, asset) {
  const drawingContext = target.getContext("2d");
  drawingContext.imageSmoothingEnabled = false;
  drawingContext.clearRect(0, 0, asset.width, asset.height);
  if (asset.alignedFile) {
    asset.image ??= new Image();
    const drawAlignedFile = () => {
      drawingContext.clearRect(0, 0, asset.width, asset.height);
      drawingContext.drawImage(
        asset.image,
        asset.trimOffsetX,
        asset.trimOffsetY,
        asset.visibleWidth,
        asset.visibleHeight,
      );
    };
    if (asset.image.complete && asset.image.naturalWidth) drawAlignedFile();
    else asset.image.addEventListener("load", drawAlignedFile, { once: true });
    if (!asset.image.src) asset.image.src = asset.file;
    return;
  }
  const sheet = asset.sheet === "cabins" ? cabinSheet : buildingSheet;
  if (!sheet.complete || !sheet.naturalWidth) return;
  if (asset.cells?.length) {
    asset.cells.forEach((cell) => {
      const cellWidth = Math.min(16, 919 - cell.x);
      const cellHeight = Math.min(16, 412 - cell.y);
      drawingContext.drawImage(
        sheet,
        cell.x,
        cell.y,
        cellWidth,
        cellHeight,
        cell.x - asset.x,
        cell.y - asset.y,
        cellWidth,
        cellHeight,
      );
    });
    return;
  }
  drawingContext.drawImage(
    sheet,
    asset.x,
    asset.y,
    asset.width,
    asset.height,
    0,
    0,
    asset.width,
    asset.height,
  );
}

function makeBuildingElement(asset, className = "placed-building") {
  if (!asset.custom) {
    const image = document.createElement("img");
    image.className = className;
    image.src = asset.file;
    image.alt = "";
    image.style.width = `${asset.width}px`;
    image.style.height = `${asset.height}px`;
    return image;
  }
  const cropCanvas = document.createElement("canvas");
  cropCanvas.className = className;
  cropCanvas.width = asset.width;
  cropCanvas.height = asset.height;
  cropCanvas.style.width = `${asset.width}px`;
  cropCanvas.style.height = `${asset.height}px`;
  drawBuildingCrop(cropCanvas, asset);
  const sheet = asset.sheet === "cabins" ? cabinSheet : buildingSheet;
  if (!sheet.complete) {
    sheet.addEventListener("load", () => drawBuildingCrop(cropCanvas, asset), { once: true });
  }
  return cropCanvas;
}

function renderPlacedBuildings(scene) {
  const layer = scene === "house" ? houseBuildingsLayer : outdoorBuildingsLayer;
  const fragment = document.createDocumentFragment();
  layer.replaceChildren();
  for (const building of sceneMap(scene).buildings) {
    const asset = buildingAssetForItem(building);
    if (!asset) continue;
    const image = makeBuildingElement(asset);
    image.style.left = `${building.x}px`;
    image.style.top = `${building.y}px`;
    image.style.transform = `scale(${SHEET_SCALE})`;
    fragment.append(image);
  }
  layer.append(fragment);
  renderPlacedBuildingList(scene);
}

function removePlacedBuilding(scene, id) {
  const buildings = sceneMap(scene).buildings;
  const buildingIndex = buildings.findIndex((building) => building.id === id);
  if (buildingIndex === -1) return;

  buildings.splice(buildingIndex, 1);
  persistMap();
  renderPlacedBuildings(scene);
  refreshGridState(scene);
}

function renderPlacedBuildingList(scene = currentScene) {
  placedBuildingsTitle.textContent = `Construções colocadas · ${scene === "house" ? "casa" : "exterior"}`;
  const buildings = sceneMap(scene).buildings;

  if (buildings.length === 0) {
    const empty = document.createElement("p");
    empty.className = "placed-building-empty";
    empty.textContent = "Nenhuma construção nesta camada.";
    placedBuildingList.replaceChildren(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  buildings.forEach((building) => {
    const asset = buildingAssetForItem(building);
    if (!asset) return;

    const row = document.createElement("div");
    const image = makeBuildingElement(asset, "");
    const info = document.createElement("div");
    const name = document.createElement("strong");
    const position = document.createElement("span");
    const removeButton = document.createElement("button");

    row.className = "placed-building-row";
    image.style.position = "static";
    image.style.transform = "none";
    info.className = "placed-building-info";
    name.textContent = asset.label ?? asset.name;
    position.textContent = `tile ${building.x / TILE_SIZE},${building.y / TILE_SIZE}`;
    removeButton.className = "remove-building-button";
    removeButton.type = "button";
    removeButton.textContent = "Remover";
    removeButton.setAttribute("aria-label", `Remover ${asset.name}`);
    removeButton.addEventListener("click", () => removePlacedBuilding(scene, building.id));

    info.append(name, position);
    row.append(image, info, removeButton);
    fragment.append(row);
  });

  placedBuildingList.replaceChildren(fragment);
}

// Interior em pixels nativos. A moldura e o vidro vêm da folha de móveis.
function drawAquariumWater(ctx) {
  const bands = ["#49e3ef", "#27a9dc", "#197bc2", "#1557a1", "#163d80"];
  bands.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(4, 13 + i * 5, 56, i === 4 ? 7 : 5);
  });
  ctx.fillStyle = "#a4f7fc";
  for (const [x, y, w] of [[6, 14, 10], [19, 15, 3], [30, 14, 8], [48, 15, 5],
    [16, 20, 1], [18, 17, 1], [40, 25, 2], [39, 22, 1], [41, 19, 1]]) {
    ctx.fillRect(x, y, w, 1);
  }
  ctx.fillStyle = "#b59a7b";
  ctx.fillRect(4, 38, 56, 2);
  ctx.fillStyle = "#ffe9a2";
  for (const x of [13, 15, 19, 26, 30, 40, 43, 47]) ctx.fillRect(x, 37, 2, 1);
}

function drawTankFish(ctx, x, y, direction, color) {
  const colors = { a: color, b: "#fff4bb", c: "#14223b", d: "#c34949" };
  const rows = ["   dd    ", "  aaabaa ", " acababaa", "  babaa a", "   dd    "];
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === " ") continue;
      ctx.fillStyle = colors[row[i]];
      ctx.fillRect(x + direction * i, y + j, 1, 1);
    }
  });
}

function drawFurniture(target, asset, sheet) {
  const drawingContext = target.getContext("2d");
  drawingContext.imageSmoothingEnabled = false;
  drawingContext.clearRect(0, 0, asset.width, asset.height);
  if (!sheet.complete || !sheet.naturalWidth) return;
  const aquarium = sheet === furnitureSheet && asset.x === 690 && asset.y === 208 &&
    asset.width === 64 && asset.height === 48;
  if (aquarium) drawAquariumWater(drawingContext);
  drawingContext.drawImage(
    sheet,
    asset.x,
    asset.y,
    asset.width,
    asset.height,
    0,
    0,
    asset.width,
    asset.height,
  );
  if (aquarium) {
    drawTankFish(drawingContext, 16, 22, 1, "#ffa32e");
    drawTankFish(drawingContext, 44, 27, -1, "#ff7378");
  }
}

function makeFurnitureCanvas(asset, className = "furniture-canvas") {
  const itemCanvas = document.createElement("canvas");
  itemCanvas.className = className;
  itemCanvas.width = asset.width;
  itemCanvas.height = asset.height;
  itemCanvas.style.width = `${asset.width}px`;
  itemCanvas.style.height = `${asset.height}px`;
  itemCanvas.style.transform = `scale(${SHEET_SCALE})`;
  itemCanvas.style.transformOrigin = "top left";
  const sheet = decorationSheet(asset.sheet);
  const draw = () => drawFurniture(itemCanvas, asset, sheet);
  if (sheet.complete) draw();
  else sheet.addEventListener("load", draw, { once: true });
  return itemCanvas;
}

function furnitureAssetForItem(item) {
  return FURNITURE_ASSETS.find((candidate) => candidate.name === item.asset)
    ?? (item.source ? { ...item.source, name: item.asset, label: item.label ?? "Recorte da folha" } : null);
}

function renderPlacedFurniture(scene) {
  const layer = scene === "house" ? houseFurnitureLayer : outdoorFurnitureLayer;
  if (scene === "outdoor") {
    outdoorForeground.replaceChildren();
    depthItems.length = 0;
  }
  const fragment = document.createDocumentFragment();
  layer.replaceChildren();
  sceneMap(scene).furniture.forEach((item) => {
    const asset = furnitureAssetForItem(item);
    if (!asset) return;
    const itemCanvas = makeFurnitureCanvas(asset);
    itemCanvas.style.left = `${item.x}px`;
    itemCanvas.style.top = `${item.y}px`;
    if (scene === "outdoor" && sceneMap(scene).depthSorting === true) {
      // A linha de pesca se estende além dos pés do personagem.
      const bodyHeight = asset.sheet === "fishermen" ? Math.min(32, asset.height) : asset.height;
      const bottom = item.y + bodyHeight * SHEET_SCALE;
      itemCanvas.style.zIndex = String(Math.round(bottom));
      depthItems.push({
        element: itemCanvas, left: item.x, top: item.y,
        right: item.x + asset.width * SHEET_SCALE, bottom,
      });
    }
    fragment.append(itemCanvas);
  });
  layer.append(fragment);
  renderPlacedFurnitureList(scene);
}

// A base do objeto define a ordem. Atenue só o objeto que encobre o jogador.
function updateFurnitureDepth(size) {
  const feet = player.y + size.height;
  for (const item of depthItems) {
    const behind = feet < item.bottom - 2 * SHEET_SCALE;
    const layer = behind ? outdoorForeground : outdoorFurnitureLayer;
    if (item.element.parentNode !== layer) layer.append(item.element);
    const covered = behind && feet > item.top && player.x < item.right &&
      player.x + size.width > item.left;
    item.element.classList.toggle("covers-player", covered);
  }
}

function removePlacedFurniture(scene, id) {
  const items = sceneMap(scene).furniture;
  const index = items.findIndex((item) => item.id === id);
  if (index < 0) return;
  items.splice(index, 1);
  persistMap();
  renderPlacedFurniture(scene);
}

function renderPlacedFurnitureList(scene = currentScene) {
  placedFurnitureTitle.textContent = `Móveis colocados · ${scene === "house" ? "casa" : "exterior"}`;
  const items = sceneMap(scene).furniture;
  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "placed-building-empty";
    empty.textContent = "Nenhum móvel nesta camada.";
    placedFurnitureList.replaceChildren(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  items.forEach((item) => {
    const asset = furnitureAssetForItem(item);
    if (!asset) return;
    const row = document.createElement("div");
    const thumbnail = makeFurnitureCanvas(asset);
    const info = document.createElement("div");
    const name = document.createElement("strong");
    const position = document.createElement("span");
    const removeButton = document.createElement("button");
    row.className = "placed-building-row";
    thumbnail.style.position = "static";
    thumbnail.style.transform = "none";
    info.className = "placed-building-info";
    name.textContent = asset.label;
    position.textContent = `tile ${item.x / TILE_SIZE},${item.y / TILE_SIZE}`;
    removeButton.className = "remove-building-button";
    removeButton.type = "button";
    removeButton.textContent = "Remover";
    removeButton.addEventListener("click", () => removePlacedFurniture(scene, item.id));
    info.append(name, position);
    row.append(thumbnail, info, removeButton);
    fragment.append(row);
  });
  placedFurnitureList.replaceChildren(fragment);
}

const ANIMAL_DIRECTIONS = ["down", "left", "up", "right"];
const DIRECTION_VECTORS = {
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  up: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
};
const ANIMAL_OPPOSITE = { down: "up", up: "down", left: "right", right: "left" };

function drawAnimalFrame(target, asset, direction = "down", frame = 0) {
  const drawingContext = target.getContext("2d");
  drawingContext.imageSmoothingEnabled = false;
  drawingContext.clearRect(0, 0, asset.frame, asset.frame);
  if (!asset.image.complete || !asset.image.naturalWidth) return;
  const row = direction === "down" ? 0 : direction === "up" ? 2 : 1;
  const sourceX = (frame % asset.frames) * asset.frame;
  const sourceY = row * asset.frame;
  drawingContext.save();
  if (direction === "left") {
    drawingContext.translate(asset.frame, 0);
    drawingContext.scale(-1, 1);
  }
  drawingContext.drawImage(
    asset.image,
    sourceX,
    sourceY,
    asset.frame,
    asset.frame,
    0,
    0,
    asset.frame,
    asset.frame,
  );
  drawingContext.restore();
}

function makeAnimalCanvas(asset, className = "animal-canvas") {
  const animalCanvas = document.createElement("canvas");
  animalCanvas.className = className;
  animalCanvas.width = asset.frame;
  animalCanvas.height = asset.frame;
  animalCanvas.style.width = `${asset.frame}px`;
  animalCanvas.style.height = `${asset.frame}px`;
  animalCanvas.style.transform = `scale(${SHEET_SCALE})`;
  animalCanvas.style.transformOrigin = "top left";
  drawAnimalFrame(animalCanvas, asset);
  if (!asset.image.complete) {
    asset.image.addEventListener("load", () => drawAnimalFrame(animalCanvas, asset), { once: true });
  }
  return animalCanvas;
}

function renderPlacedAnimals(scene) {
  const layer = scene === "house" ? houseAnimalsLayer : outdoorAnimalsLayer;
  const validIds = new Set();
  const fragment = document.createDocumentFragment();
  layer.replaceChildren();

  sceneMap(scene).animals.forEach((animal) => {
    const asset = ANIMAL_ASSETS.find((candidate) => candidate.name === animal.asset);
    if (!asset) return;
    validIds.add(animal.id);
    const animalCanvas = makeAnimalCanvas(asset);
    animalCanvas.style.left = `${animal.x}px`;
    animalCanvas.style.top = `${animal.y}px`;
    fragment.append(animalCanvas);
    const runtime = animalRuntime.get(animal.id) ?? {
      direction: ANIMAL_DIRECTIONS[Math.floor(Math.random() * ANIMAL_DIRECTIONS.length)],
      decisionTime: 0.5 + Math.random() * 2,
      animationTime: 0,
      frame: 0,
    };
    runtime.canvas = animalCanvas;
    runtime.asset = asset;
    runtime.scene = scene;
    animalRuntime.set(animal.id, runtime);
    drawAnimalFrame(animalCanvas, asset, runtime.direction, runtime.frame);
  });

  [...animalRuntime.entries()].forEach(([id, runtime]) => {
    if (runtime.scene === scene && !validIds.has(id)) animalRuntime.delete(id);
  });
  layer.append(fragment);
  renderPlacedAnimalList(scene);
}

function removePlacedAnimal(scene, id) {
  const animals = sceneMap(scene).animals;
  const index = animals.findIndex((animal) => animal.id === id);
  if (index === -1) return;
  animals.splice(index, 1);
  animalRuntime.delete(id);
  persistMap();
  renderPlacedAnimals(scene);
}

function renderPlacedAnimalList(scene = currentScene) {
  placedAnimalsTitle.textContent = `Animais colocados · ${scene === "house" ? "casa" : "exterior"}`;
  const animals = sceneMap(scene).animals;
  if (animals.length === 0) {
    const empty = document.createElement("p");
    empty.className = "placed-building-empty";
    empty.textContent = "Nenhum animal neste mapa.";
    placedAnimalList.replaceChildren(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  animals.forEach((animal) => {
    const asset = ANIMAL_ASSETS.find((candidate) => candidate.name === animal.asset);
    if (!asset) return;
    const row = document.createElement("div");
    const thumbnail = makeAnimalCanvas(asset);
    const info = document.createElement("div");
    const name = document.createElement("strong");
    const removeButton = document.createElement("button");
    row.className = "placed-building-row";
    thumbnail.style.position = "static";
    thumbnail.style.transform = "none";
    info.className = "placed-building-info";
    name.textContent = asset.label;
    info.append(name);
    removeButton.className = "remove-building-button";
    removeButton.type = "button";
    removeButton.textContent = "Remover";
    removeButton.addEventListener("click", () => removePlacedAnimal(scene, animal.id));
    row.append(thumbnail, info, removeButton);
    fragment.append(row);
  });
  placedAnimalList.replaceChildren(fragment);
}

function buildTileGrid() {
  const { columns, rows } = mapDimensions("outdoor");
  const fragment = document.createDocumentFragment();

  tileGrid.replaceChildren();
  tileGrid.style.gridTemplateColumns = `repeat(${columns}, ${TILE_SIZE}px)`;
  tileGrid.style.gridTemplateRows = `repeat(${rows}, ${TILE_SIZE}px)`;
  tileGrid.style.width = `${columns * TILE_SIZE}px`;
  tileGrid.style.height = `${rows * TILE_SIZE}px`;
  outdoorBuildingsLayer.style.width = `${columns * TILE_SIZE}px`;
  outdoorBuildingsLayer.style.height = `${rows * TILE_SIZE}px`;
  outdoorAnimalsLayer.style.width = `${columns * TILE_SIZE}px`;
  outdoorAnimalsLayer.style.height = `${rows * TILE_SIZE}px`;
  outdoorFurnitureLayer.style.width = `${columns * TILE_SIZE}px`;
  outdoorFurnitureLayer.style.height = `${rows * TILE_SIZE}px`;
  outdoorForeground.style.width = outdoorFurnitureLayer.style.width;
  outdoorForeground.style.height = outdoorFurnitureLayer.style.height;

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      const tile = document.createElement("div");
      tile.className = "tile-coordinate";
      tile.dataset.scene = "outdoor";
      tile.dataset.x = String(x);
      tile.dataset.y = String(y);
      fragment.append(tile);
    }
  }

  tileGrid.append(fragment);
  renderMapLayer("outdoor");
  refreshGridState("outdoor");
}

function buildHouseTileGrid() {
  const columns = Math.ceil(houseRoom.clientWidth / TILE_SIZE);
  const rows = Math.ceil(houseRoom.clientHeight / TILE_SIZE);
  const fragment = document.createDocumentFragment();

  houseTileGrid.replaceChildren();
  houseTileGrid.style.gridTemplateColumns = `repeat(${columns}, ${TILE_SIZE}px)`;
  houseTileGrid.style.gridTemplateRows = `repeat(${rows}, ${TILE_SIZE}px)`;

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      const tile = document.createElement("div");
      tile.className = "tile-coordinate";
      tile.dataset.scene = "house";
      tile.dataset.x = String(x);
      tile.dataset.y = String(y);
      fragment.append(tile);
    }
  }

  houseTileGrid.append(fragment);
  renderMapLayer("house");
  refreshGridState("house");
}

function playerSize() {
  const styles = getComputedStyle(canvas);
  return {
    width: Number.parseFloat(styles.width),
    height: Number.parseFloat(styles.height),
  };
}

function centerPlayer() {
  const size = playerSize();
  const world = outdoorWorldSize();
  player.x = (world.width - size.width) / 2;
  player.y = (world.height - size.height) / 2;

  if (currentScene === "outdoor" && positionTouchesBlockedTile(player.x, player.y)) {
    player.x = 0;
    player.y = 0;
  }

  renderPosition();
}

function renderPosition() {
  game.scrollLeft = 0;
  game.scrollTop = 0;
  if (currentScene === "house") {
    canvas.style.transform = `translate3d(${player.x}px, ${player.y}px, 0)`;
    return;
  }

  const size = playerSize();
  const world = outdoorWorldSize();
  const cameraAxis = (worldSize, viewportSize, playerCenter) => {
    if (worldSize <= viewportSize) return (worldSize - viewportSize) / 2;
    return Math.max(0, Math.min(worldSize - viewportSize, playerCenter - viewportSize / 2));
  };
  camera.x = cameraAxis(world.width, game.clientWidth, player.x + size.width / 2);
  camera.y = cameraAxis(world.height, game.clientHeight, player.y + size.height / 2);

  const worldTransform = `translate3d(${-camera.x}px, ${-camera.y}px, 0)`;
  outdoorMapLayer.style.transform = worldTransform;
  outdoorBuildingsLayer.style.transform = worldTransform;
  outdoorAnimalsLayer.style.transform = worldTransform;
  outdoorFurnitureLayer.style.transform = worldTransform;
  outdoorForeground.style.transform = worldTransform;
  updateFurnitureDepth(size);
  tileGrid.style.transform = worldTransform;
  canvas.style.transform = `translate3d(${player.x - camera.x}px, ${player.y - camera.y}px, 0)`;
  game.style.backgroundPosition = `${-camera.x}px ${-camera.y}px`;
}

function inputAxis() {
  const left = keys.has("ArrowLeft") || keys.has("KeyA");
  const right = keys.has("ArrowRight") || keys.has("KeyD");
  const up = keys.has("ArrowUp") || keys.has("KeyW");
  const down = keys.has("ArrowDown") || keys.has("KeyS");
  return { x: Number(right) - Number(left), y: Number(down) - Number(up) };
}

function playerHitbox(x, y) {
  const size = playerSize();
  return {
    left: x + size.width * 0.25,
    right: x + size.width * 0.75 - 1,
    top: y + size.height * 0.75,
    bottom: y + size.height - 1,
  };
}

function positionTouchesBlockedTile(x, y) {
  // Apenas a base do personagem colide, simulando a área dos pés.
  const hitbox = playerHitbox(x, y);
  const world = outdoorWorldSize();
  if (hitbox.left < 0 || hitbox.right >= world.width || hitbox.top < 0 || hitbox.bottom >= world.height) {
    return true;
  }

  const startTileX = Math.floor(hitbox.left / TILE_SIZE);
  const endTileX = Math.floor(hitbox.right / TILE_SIZE);
  const startTileY = Math.floor(hitbox.top / TILE_SIZE);
  const endTileY = Math.floor(hitbox.bottom / TILE_SIZE);

  for (let tileY = startTileY; tileY <= endTileY; tileY += 1) {
    for (let tileX = startTileX; tileX <= endTileX; tileX += 1) {
      if (isMapTileBlocked("outdoor", tileX, tileY)) {
        return true;
      }
    }
  }

  return false;
}

function headTouchesHouseDoor(x, y) {
  const cabinExists = sceneMap("outdoor").buildings.some(
    (building) => building.asset === "cabin-01" && building.x === TILE_SIZE && building.y === TILE_SIZE,
  );
  if (!cabinExists) return false;

  const size = playerSize();
  const head = {
    left: x + size.width * 0.125,
    right: x + size.width * 0.875 - 1,
    top: y,
    bottom: y + size.height * 0.5 - 1,
  };
  const doorTile = {
    left: 3 * TILE_SIZE,
    right: 4 * TILE_SIZE - 1,
    top: 4 * TILE_SIZE,
    bottom: 5 * TILE_SIZE - 1,
  };

  return (
    head.left <= doorTile.right &&
    head.right >= doorTile.left &&
    head.top <= doorTile.bottom &&
    head.bottom >= doorTile.top
  );
}

function houseWalkableBounds() {
  const room = houseRoom.getBoundingClientRect();
  return {
    left: room.left + TILE_SIZE,
    right: room.right - TILE_SIZE,
    top: room.top + TILE_SIZE,
    bottom: room.bottom - TILE_SIZE,
    centerX: room.left + room.width / 2,
  };
}

function positionTouchesHouseWall(x, y) {
  const hitbox = playerHitbox(x, y);
  const bounds = houseWalkableBounds();
  const touchesBoundary = (
    hitbox.left < bounds.left ||
    hitbox.right > bounds.right ||
    hitbox.top < bounds.top ||
    hitbox.bottom > bounds.bottom
  );
  if (touchesBoundary) return true;

  const room = houseRoom.getBoundingClientRect();
  const startTileX = Math.floor((hitbox.left - room.left) / TILE_SIZE);
  const endTileX = Math.floor((hitbox.right - room.left) / TILE_SIZE);
  const startTileY = Math.floor((hitbox.top - room.top) / TILE_SIZE);
  const endTileY = Math.floor((hitbox.bottom - room.top) / TILE_SIZE);

  for (let tileY = startTileY; tileY <= endTileY; tileY += 1) {
    for (let tileX = startTileX; tileX <= endTileX; tileX += 1) {
      if (isMapTileBlocked("house", tileX, tileY)) return true;
    }
  }
  return false;
}

function reachesHouseExit(x, y) {
  const hitbox = playerHitbox(x, y);
  const bounds = houseWalkableBounds();
  const playerCenterX = (hitbox.left + hitbox.right) / 2;
  return (
    hitbox.bottom > bounds.bottom &&
    Math.abs(playerCenterX - bounds.centerX) < TILE_SIZE / 2
  );
}

function routeIsHouse() {
  return location.pathname.endsWith("/house") || location.hash === "#/house";
}

function writeRoute(scene) {
  const path = scene === "house" ? "/house" : "/";
  const isStaticHost = location.protocol === "file:" || location.hostname.endsWith("github.io");
  if (isStaticHost) {
    location.hash = scene === "house" ? "/house" : "";
  } else {
    history.pushState({ scene }, "", path);
  }
}

function spawnPlayerInHouse() {
  const bounds = houseWalkableBounds();
  player.x = bounds.centerX - playerSize().width / 2;
  player.y = bounds.bottom - playerSize().height - 8;
  player.direction = "up";
  renderPosition();
}

function spawnPlayerOutsideDoor() {
  player.x = 3 * TILE_SIZE;
  // Mantém toda a cabeça abaixo do tile 3,4 ao retornar ao exterior.
  player.y = 5 * TILE_SIZE;
  player.direction = "down";
  renderPosition();
}

function showScene(scene, { pushRoute = true } = {}) {
  closeEmoteWheel();
  if (interactionDialog.open) interactionDialog.close();
  cancelBuildingPlacement();
  cancelAnimalPlacement();
  cancelFurniturePlacement();
  cancelTileBrush();
  cancelMatchingTileReplacement();
  selectedMapTile = null;
  loadTileMessage();
  updateBlockButton();
  mapEditor.classList.remove("is-open");
  currentScene = scene;
  document.body.classList.toggle("house-route", scene === "house");
  keys.clear();

  if (pushRoute) {
    writeRoute(scene);
  }

  if (scene === "house") {
    buildHouseTileGrid();
    renderPlacedBuildings("house");
    renderPlacedAnimals("house");
    renderPlacedFurniture("house");
    spawnPlayerInHouse();
  } else {
    renderPlacedBuildings("outdoor");
    renderPlacedAnimals("outdoor");
    renderPlacedFurniture("outdoor");
    spawnPlayerOutsideDoor();
  }
}

function updateBlockButton() {
  if (!selectedMapTile) {
    toggleTileBlock.disabled = true;
    toggleTileBlock.textContent = "Bloquear tile";
    toggleTileBlock.classList.remove("is-blocked");
    replaceMatchingTilesButton.disabled = true;
    return;
  }
  const blocked = isMapTileBlocked(
    selectedMapTile.scene,
    selectedMapTile.x,
    selectedMapTile.y,
  );
  toggleTileBlock.disabled = false;
  toggleTileBlock.textContent = blocked ? "Desbloquear tile" : "Bloquear tile";
  toggleTileBlock.classList.toggle("is-blocked", blocked);
  replaceMatchingTilesButton.disabled = false;
}

function selectMapTile(scene, x, y) {
  if (!editorEnabled() || buildingPlacement || animalPlacement || furniturePlacement) return;
  cancelMatchingTileReplacement();
  selectedMapTile = { scene, x, y };
  loadTileMessage();
  selectedTileLabel.textContent = `${scene} · ${x},${y}`;
  mapEditor.classList.add("is-open");
  refreshGridState("outdoor");
  refreshGridState("house");
  updateBlockButton();
  renderPlacedBuildingList(scene);
  renderPlacedAnimalList(scene);
  renderPlacedFurnitureList(scene);
}

function tileDefinitionsMatch(first, second) {
  if (!first || !second) return first === second;
  if (Boolean(first.empty) || Boolean(second.empty)) {
    return Boolean(first.empty) === Boolean(second.empty);
  }
  return first.sheet === second.sheet && first.x === second.x && first.y === second.y;
}

function tileLayerDefinition(tile, layer) {
  if (layer === "background") {
    return tile?.background ? { ...tile.background } : null;
  }
  if (!tile) return null;
  if (tile.empty) return { empty: true };
  if (tile.sheet) return { sheet: tile.sheet, x: tile.x, y: tile.y };
  return null;
}

function writeTileLayer(map, key, layer, definition) {
  const existing = Object.hasOwn(map.tiles, key) ? map.tiles[key] : null;

  if (layer === "background") {
    if (definition.restore) {
      if (!existing) return;
      const next = { ...existing };
      delete next.background;
      if (!next.sheet && !next.empty) delete map.tiles[key];
      else map.tiles[key] = next;
      return;
    }
    map.tiles[key] = {
      ...(existing ?? {}),
      background: { ...definition },
    };
    return;
  }

  const background = existing?.background ? { ...existing.background } : null;
  if (definition.restore) {
    if (background) map.tiles[key] = { background };
    else delete map.tiles[key];
    return;
  }
  map.tiles[key] = { ...definition };
  if (background) map.tiles[key].background = background;
}

function cancelMatchingTileReplacement() {
  matchingTileReplacement = null;
  replaceMatchingTilesButton.classList.remove("is-active");
  replaceMatchingTilesButton.setAttribute("aria-pressed", "false");
  replaceMatchingTilesButton.textContent = "Substituir todos os tiles iguais";
}

function armMatchingTileReplacement() {
  if (!selectedMapTile) return;
  if (matchingTileReplacement) {
    cancelMatchingTileReplacement();
    return;
  }

  cancelTileBrush();
  const map = sceneMap(selectedMapTile.scene);
  const key = `${selectedMapTile.x},${selectedMapTile.y}`;
  const currentTile = Object.hasOwn(map.tiles, key) ? map.tiles[key] : null;
  const sourceTile = tileLayerDefinition(currentTile, tilePaintLayer);
  matchingTileReplacement = { scene: selectedMapTile.scene, sourceTile, layer: tilePaintLayer };
  replaceMatchingTilesButton.classList.add("is-active");
  replaceMatchingTilesButton.setAttribute("aria-pressed", "true");
  replaceMatchingTilesButton.textContent = tilePaintLayer === "background"
    ? "Escolha o novo fundo…"
    : "Escolha o novo tile…";
}

function replaceAllMatchingTiles(replacement) {
  if (!matchingTileReplacement) return false;
  const { scene, sourceTile, layer } = matchingTileReplacement;
  const map = sceneMap(scene);
  const { columns, rows } = mapDimensions(scene);
  let replacementCount = 0;

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      const key = `${x},${y}`;
      const currentTile = Object.hasOwn(map.tiles, key) ? map.tiles[key] : null;
      const currentDefinition = tileLayerDefinition(currentTile, layer);
      if (!tileDefinitionsMatch(currentDefinition, sourceTile)) continue;
      writeTileLayer(map, key, layer, replacement);
      replacementCount += 1;
    }
  }

  cancelMatchingTileReplacement();
  renderMapLayer(scene);
  refreshGridState(scene);
  persistMap();
  selectedTileLabel.textContent = layer === "background"
    ? `${replacementCount} fundos substituídos`
    : `${replacementCount} tiles substituídos`;
  updateBlockButton();
  return true;
}

function chooseTileDefinition(tileDefinition, activeButton = null) {
  if (replaceAllMatchingTiles(tileDefinition)) return;
  beginTileBrush(tileDefinition, activeButton);
}

function cancelTileBrush() {
  tileBrush?.preview.remove();
  tileBrush = null;
  document.querySelectorAll(".tile-tool-option").forEach((button) => {
    button.classList.remove("is-active");
  });
}

function beginTileBrush(tileDefinition, activeButton = null) {
  cancelBuildingPlacement();
  cancelAnimalPlacement();
  cancelFurniturePlacement();
  cancelTileBrush();
  const preview = document.createElement("div");
  preview.className = "tile-brush-preview";
  preview.classList.toggle("is-collision-preview", Boolean(tileDefinition.collision));
  applyTileStyle(preview, tileDefinition);
  const container = currentScene === "house" ? houseRoom : game;
  container.append(preview);
  tileBrush = {
    tile: tileDefinition,
    layer: tilePaintLayer,
    preview,
    scene: currentScene,
    painting: false,
    lastKey: null,
    position: null,
  };
  activeButton?.classList.add("is-active");
}

function brushPositionFromPointer(event) {
  if (!tileBrush || tileBrush.scene !== currentScene) return null;
  const container = currentScene === "house" ? houseRoom : game;
  const rect = container.getBoundingClientRect();
  const offsetX = currentScene === "outdoor" ? camera.x : 0;
  const offsetY = currentScene === "outdoor" ? camera.y : 0;
  const worldX = event.clientX - rect.left + offsetX;
  const worldY = event.clientY - rect.top + offsetY;
  const x = Math.floor(worldX / TILE_SIZE);
  const y = Math.floor(worldY / TILE_SIZE);
  const { columns, rows } = mapDimensions(currentScene);
  if (x < 0 || y < 0 || x >= columns || y >= rows) return null;
  return { x, y, offsetX, offsetY };
}

function updateTileBrushPreview(event) {
  if (!tileBrush) return;
  const position = brushPositionFromPointer(event);
  tileBrush.position = position;
  tileBrush.preview.style.display = position ? "block" : "none";
  if (!position) return;
  tileBrush.preview.style.left = `${position.x * TILE_SIZE - position.offsetX}px`;
  tileBrush.preview.style.top = `${position.y * TILE_SIZE - position.offsetY}px`;
}

function paintWithTileBrush(position = tileBrush?.position) {
  if (!tileBrush || !position) return;
  const key = `${position.x},${position.y}`;
  if (tileBrush.lastKey === key) return;
  tileBrush.lastKey = key;
  const map = sceneMap(tileBrush.scene);
  if (tileBrush.tile.collision) {
    if (!map.blocked.includes(key)) map.blocked.push(key);
  } else {
    writeTileLayer(map, key, tileBrush.layer, tileBrush.tile);
  }
  const layer = tileBrush.scene === "house" ? houseMapLayer : outdoorMapLayer;
  const cell = layer.querySelector(`[data-x="${position.x}"][data-y="${position.y}"]`);
  if (cell && !tileBrush.tile.collision) applyTileStyle(cell, map.tiles[key], map.defaultTile);
  refreshGridState(tileBrush.scene);
  persistMap();
}

const sheetDialog = document.querySelector("#sheet-dialog");
const sheetViewport = document.querySelector("#sheet-viewport");
const sheetStage = document.querySelector("#sheet-stage");
const sheetSample = document.querySelector("#sheet-sample");
const sheetGrid = document.querySelector("#sheet-grid");
const sheetMinus = document.querySelector("#sheet-minus");
const sheetPlus = document.querySelector("#sheet-plus");
let sheetZoom = 3;
let sheetPointer = null;

// Converte o ponto visível para a grade original, inclusive nos recortes das bordas.
function sheetPoint(event, sheet, width, height) {
  const rect = sheet.getBoundingClientRect();
  const snap = (distance, size, pixels) => {
    const value = Math.max(0, Math.min(pixels - 1, distance * pixels / size));
    return Math.floor(value / 16) * 16;
  };
  return {
    x: snap(event.clientX - rect.left, rect.width, width),
    y: snap(event.clientY - rect.top, rect.height, height),
  };
}

function zoomSheet(zoom) {
  const sheet = sheetStage.firstElementChild;
  const scale = sheet.matches(".tileset-sheet") ? PICKER_SCALE : 1;
  const centerX = (sheetViewport.scrollLeft + Math.min(sheetStage.clientWidth, sheetViewport.clientWidth) / 2) / sheetZoom;
  const centerY = (sheetViewport.scrollTop + Math.min(sheetStage.clientHeight, sheetViewport.clientHeight) / 2) / sheetZoom;
  sheetZoom = zoom;
  sheetStage.style.width = `${sheet.offsetWidth * zoom / scale}px`;
  sheetStage.style.height = `${sheet.offsetHeight * zoom / scale}px`;
  sheetStage.style.setProperty("--cell", `${16 * zoom}px`);
  sheet.style.transform = `scale(${zoom / scale})`;
  sheetViewport.scrollLeft = centerX * zoom - sheetViewport.clientWidth / 2;
  sheetViewport.scrollTop = centerY * zoom - sheetViewport.clientHeight / 2;
  document.querySelector("#sheet-scale").value = `${zoom}×`;
  sheetMinus.disabled = zoom === 1;
  sheetPlus.disabled = zoom === 5;
  updateSheetSample();
}

function addSheetExpander(sheet, help) {
  const picker = sheet.parentElement;
  const image = sheet.querySelector("img");
  const title = image.getAttribute("src").split("/").pop();
  const scale = sheet.matches(".tileset-sheet") ? PICKER_SCALE : 1;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "expand-sheet";
  button.textContent = "⛶  Ampliar folha";
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-label", `Ampliar folha ${title}`);
  picker.before(button);

  button.addEventListener("click", () => {
    const { scrollLeft, scrollTop } = picker;
    const actions = sheet === buildingSourceSheet ? useBuildingSelection.parentElement : null;
    keys.clear();
    setRunning(false);
    document.querySelector("#sheet-title").textContent = title;
    document.querySelector("#sheet-help").textContent = help;
    sheetPointer = null;
    sheetSample.style.backgroundImage = `url("${image.src}")`;
    sheetSample.style.backgroundSize = `${sheet.offsetWidth * 4 / scale}px ${sheet.offsetHeight * 4 / scale}px`;
    sheetStage.classList.toggle("with-grid", sheetGrid.getAttribute("aria-pressed") === "true");
    // A própria folha mantém os eventos, a seleção e os controles do editor.
    const placeholder = document.createElement("div");
    placeholder.style.width = `${sheet.offsetWidth}px`;
    placeholder.style.height = `${sheet.offsetHeight}px`;
    sheet.replaceWith(placeholder);
    sheetStage.append(sheet);
    if (actions) document.querySelector("#sheet-actions").append(actions);
    sheetDialog.showModal();
    zoomSheet(sheetZoom);
    sheetViewport.scrollLeft = scrollLeft * sheetZoom / scale;
    sheetViewport.scrollTop = scrollTop * sheetZoom / scale;
    sheetDialog.addEventListener("close", () => {
      sheetPointer = null;
      sheet.style.removeProperty("transform");
      placeholder.replaceWith(sheet);
      if (actions) picker.after(actions);
      picker.scrollLeft = scrollLeft;
      picker.scrollTop = scrollTop;
      finishBuildingCellGesture();
      furnitureCropSelection = null;
      furnitureSourceSelection.style.display = "none";
    }, { once: true });
  });
}

sheetMinus.addEventListener("click", () => zoomSheet(sheetZoom - 1));
sheetPlus.addEventListener("click", () => zoomSheet(sheetZoom + 1));
sheetGrid.addEventListener("click", () => {
  sheetGrid.setAttribute("aria-pressed", String(sheetStage.classList.toggle("with-grid")));
});
document.querySelector("#sheet-close").addEventListener("click", () => sheetDialog.close());
sheetDialog.addEventListener("click", (event) => {
  if (event.target === sheetDialog) sheetDialog.close();
});
function updateSheetSample() {
  if (!sheetPointer) {
    sheetStage.style.removeProperty("--hover-x");
    sheetSample.style.backgroundPosition = "64px 64px";
    return;
  }
  const image = sheetStage.querySelector("img");
  if (!image?.naturalWidth) return;
  const { x, y } = sheetPoint(sheetPointer, sheetStage, image.naturalWidth, image.naturalHeight);
  sheetSample.style.backgroundPosition = `${-x * 4}px ${-y * 4}px`;
  sheetStage.style.setProperty("--hover-x", `${x * sheetZoom}px`);
  sheetStage.style.setProperty("--hover-y", `${y * sheetZoom}px`);
}

sheetStage.addEventListener("pointermove", (event) => {
  sheetPointer = { clientX: event.clientX, clientY: event.clientY };
  updateSheetSample();
});
sheetStage.addEventListener("pointerleave", () => {
  sheetPointer = null;
  updateSheetSample();
});
sheetViewport.addEventListener("scroll", updateSheetSample);

addSheetExpander(buildingSourceSheet, "Clique ou arraste para marcar e desmarcar quadrados.");
addSheetExpander(furnitureSourceSheet, "Arraste sobre o móvel e solte para recortar.");

function buildTilesetPicker(details) {
  if (details.dataset.ready === "true") return;
  const sheetId = details.dataset.sheet;
  const sheet = SHEETS[sheetId];
  const picker = details.querySelector(".tileset-picker");
  const wrapper = document.createElement("div");
  const image = document.createElement("img");
  const selection = document.createElement("span");
  wrapper.className = "tileset-sheet";
  selection.className = "tileset-sheet-selection";
  image.src = sheet.file;
  image.alt = sheetId;
  image.draggable = false;
  image.width = sheet.width * PICKER_SCALE;
  image.height = sheet.height * PICKER_SCALE;
  wrapper.append(image, selection);
  picker.append(wrapper);
  addSheetExpander(wrapper, "Clique em um tile para selecioná-lo e voltar ao mapa.");

  wrapper.addEventListener("click", (event) => {
    if (!selectedMapTile) return;
    const { x: sourceX, y: sourceY } = sheetPoint(event, wrapper, sheet.width, sheet.height);
    selection.style.display = "block";
    selection.style.left = `${sourceX * PICKER_SCALE}px`;
    selection.style.top = `${sourceY * PICKER_SCALE}px`;
    chooseTileDefinition({ sheet: sheetId, x: sourceX, y: sourceY });
    if (sheetDialog.open) sheetDialog.close();
  });

  details.dataset.ready = "true";
}

function cancelBuildingPlacement() {
  buildingPlacement?.preview.remove();
  buildingPlacement = null;
  buildingLibrary.querySelectorAll(".building-option").forEach((button) => {
    button.classList.remove("is-active");
  });
}

function beginBuildingPlacement(asset, button) {
  cancelBuildingPlacement();
  cancelAnimalPlacement();
  cancelFurniturePlacement();
  cancelTileBrush();
  const preview = makeBuildingElement(asset, "building-preview");
  preview.style.transform = `scale(${SHEET_SCALE})`;
  const container = currentScene === "house" ? houseRoom : game;
  container.append(preview);
  button?.classList.add("is-active");
  buildingPlacement = {
    asset,
    preview,
    scene: currentScene,
    x: 0,
    y: 0,
    valid: false,
  };
}

function renderBuildingLibrary() {
  const fragment = document.createDocumentFragment();
  for (const asset of BUILDING_ASSETS) {
    const button = document.createElement("button");
    const image = document.createElement("img");
    const label = document.createElement("span");
    button.className = "building-option";
    button.type = "button";
    image.src = asset.file;
    image.alt = "";
    label.textContent = asset.name;
    button.append(image, label);
    button.addEventListener("click", () => beginBuildingPlacement(asset, button));
    fragment.append(button);
  }
  buildingLibrary.replaceChildren(fragment);
}

function buildingSourcePoint(event) {
  return sheetPoint(event, buildingSourceSheet, 919, 412);
}

function renderBuildingSourceCells() {
  const fragment = document.createDocumentFragment();
  buildingSelectedCells.forEach((key) => {
    const [x, y] = key.split(",").map(Number);
    const cell = document.createElement("span");
    cell.className = "building-source-cell";
    cell.style.left = `${x}px`;
    cell.style.top = `${y}px`;
    fragment.append(cell);
  });
  buildingSourceCells.replaceChildren(fragment);
  const count = buildingSelectedCells.size;
  useBuildingSelection.disabled = count === 0;
  clearBuildingSelection.disabled = count === 0;
  useBuildingSelection.textContent = `Usar seleção (${count})`;
}

function applyBuildingCellGesture(event) {
  if (!buildingCellGesture) return;
  const point = buildingSourcePoint(event);
  const key = `${point.x},${point.y}`;
  if (buildingCellGesture.visited.has(key)) return;
  buildingCellGesture.visited.add(key);
  if (buildingCellGesture.mode === "add") buildingSelectedCells.add(key);
  else buildingSelectedCells.delete(key);
  renderBuildingSourceCells();
}

function finishBuildingCellGesture() {
  buildingCellGesture = null;
}

function clearBuildingSourceCells() {
  buildingSelectedCells.clear();
  renderBuildingSourceCells();
}

function useSelectedBuildingCells() {
  if (buildingSelectedCells.size === 0) return;
  const cells = [...buildingSelectedCells].map((key) => {
    const [x, y] = key.split(",").map(Number);
    return { x, y };
  });
  const x = Math.min(...cells.map((cell) => cell.x));
  const y = Math.min(...cells.map((cell) => cell.y));
  const right = Math.min(919, Math.max(...cells.map((cell) => cell.x)) + 16);
  const bottom = Math.min(412, Math.max(...cells.map((cell) => cell.y)) + 16);
  const width = right - x;
  const height = bottom - y;
  beginBuildingPlacement({
    name: `building-cells-${Date.now()}`,
    label: `Construção personalizada · ${cells.length} quadrados`,
    x,
    y,
    width,
    height,
    cells,
    custom: true,
    userCrop: true,
  });
  clearBuildingSourceCells();
  if (sheetDialog.open) sheetDialog.close();
}

function updateBuildingPreview(event) {
  if (!buildingPlacement || buildingPlacement.scene !== currentScene) return;
  const container = currentScene === "house" ? houseRoom : game;
  const rect = container.getBoundingClientRect();
  const width = buildingPlacement.asset.width * SHEET_SCALE;
  const height = buildingPlacement.asset.height * SHEET_SCALE;
  const isOutdoor = currentScene === "outdoor";
  const world = isOutdoor ? outdoorWorldSize() : { width: rect.width, height: rect.height };
  const rawX = event.clientX - rect.left + (isOutdoor ? camera.x : 0);
  const rawY = event.clientY - rect.top + (isOutdoor ? camera.y : 0);
  const maxX = Math.max(0, Math.floor((world.width - width) / TILE_SIZE) * TILE_SIZE);
  const maxY = Math.max(0, Math.floor((world.height - height) / TILE_SIZE) * TILE_SIZE);
  const x = Math.max(0, Math.min(maxX, Math.floor(rawX / TILE_SIZE) * TILE_SIZE));
  const y = Math.max(0, Math.min(maxY, Math.floor(rawY / TILE_SIZE) * TILE_SIZE));
  buildingPlacement.x = x;
  buildingPlacement.y = y;
  buildingPlacement.valid = (
    event.clientX >= rect.left && event.clientX <= rect.right &&
    event.clientY >= rect.top && event.clientY <= rect.bottom
  );
  buildingPlacement.preview.style.display = buildingPlacement.valid ? "block" : "none";
  buildingPlacement.preview.style.left = `${x - (isOutdoor ? camera.x : 0)}px`;
  buildingPlacement.preview.style.top = `${y - (isOutdoor ? camera.y : 0)}px`;
}

function confirmBuildingPlacement() {
  if (!buildingPlacement?.valid) return false;
  const building = {
    id: `${buildingPlacement.asset.name}-${Date.now()}`,
    asset: buildingPlacement.asset.name,
    x: buildingPlacement.x,
    y: buildingPlacement.y,
  };
  if (buildingPlacement.asset.userCrop) {
    building.label = buildingPlacement.asset.label;
    building.source = {
      x: buildingPlacement.asset.x,
      y: buildingPlacement.asset.y,
      width: buildingPlacement.asset.width,
      height: buildingPlacement.asset.height,
      ...(buildingPlacement.asset.cells ? { cells: buildingPlacement.asset.cells } : {}),
    };
  }
  sceneMap(buildingPlacement.scene).buildings.push(building);
  const scene = buildingPlacement.scene;
  persistMap();
  cancelBuildingPlacement();
  renderPlacedBuildings(scene);
  refreshGridState(scene);
  return true;
}

function cancelFurniturePlacement() {
  furniturePlacement?.preview.remove();
  furniturePlacement = null;
  document.querySelectorAll(".furniture-option.is-active").forEach((button) => {
    button.classList.remove("is-active");
  });
}

function beginFurniturePlacement(asset, button) {
  cancelBuildingPlacement();
  cancelAnimalPlacement();
  cancelFurniturePlacement();
  cancelTileBrush();
  const preview = makeFurnitureCanvas(asset, "furniture-preview");
  const container = currentScene === "house" ? houseRoom : game;
  container.append(preview);
  button?.classList.add("is-active");
  furniturePlacement = { asset, preview, scene: currentScene, x: 0, y: 0, valid: false };
}

function renderFurnitureLibrary() {
  const groups = new Map([
    ["fishermen", document.querySelector("#fishermen-library")],
    ["environment-forage", document.querySelector("#forage-library")],
    ["misc-objects", document.querySelector("#objects-library")],
    ["artifacts", document.querySelector("#objects-library")],
  ]);
  for (const group of new Set([furnitureLibrary, ...groups.values()])) group.replaceChildren();
  FURNITURE_ASSETS.forEach((asset) => {
    const button = document.createElement("button");
    const preview = makeFurnitureCanvas(asset);
    const label = document.createElement("span");
    const previewScale = Math.min(PICKER_SCALE, 96 / asset.width, 64 / asset.height);
    button.className = "furniture-option";
    button.type = "button";
    preview.style.position = "static";
    preview.style.width = `${asset.width * previewScale}px`;
    preview.style.height = `${asset.height * previewScale}px`;
    preview.style.transform = "none";
    label.textContent = asset.label;
    button.append(preview, label);
    button.addEventListener("click", () => beginFurniturePlacement(asset, button));
    (groups.get(asset.sheet) ?? furnitureLibrary).append(button);
  });
}

function furnitureSourcePoint(event) {
  return sheetPoint(event, furnitureSourceSheet, 980, 1488);
}

function updateFurnitureSourceSelection(event) {
  if (!furnitureCropSelection) return;
  const point = furnitureSourcePoint(event);
  const left = Math.min(furnitureCropSelection.startX, point.x);
  const top = Math.min(furnitureCropSelection.startY, point.y);
  const right = Math.min(980, Math.max(furnitureCropSelection.startX, point.x) + 16);
  const bottom = Math.min(1488, Math.max(furnitureCropSelection.startY, point.y) + 16);
  furnitureCropSelection = {
    ...furnitureCropSelection,
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
  };
  furnitureSourceSelection.style.display = "block";
  furnitureSourceSelection.style.left = `${left}px`;
  furnitureSourceSelection.style.top = `${top}px`;
  furnitureSourceSelection.style.width = `${right - left}px`;
  furnitureSourceSelection.style.height = `${bottom - top}px`;
}

function finishFurnitureSourceSelection(event) {
  if (!furnitureCropSelection) return;
  updateFurnitureSourceSelection(event);
  const { x, y, width, height } = furnitureCropSelection;
  furnitureCropSelection = null;
  furnitureSourceSelection.style.display = "none";
  const asset = {
    name: `furniture-${x}-${y}-${width}-${height}`,
    label: `Recorte ${x},${y} · ${width}×${height}`,
    x,
    y,
    width,
    height,
    custom: true,
  };
  beginFurniturePlacement(asset);
  if (sheetDialog.open) sheetDialog.close();
}

function updateFurniturePreview(event) {
  if (!furniturePlacement || furniturePlacement.scene !== currentScene) return;
  const container = currentScene === "house" ? houseRoom : game;
  const rect = container.getBoundingClientRect();
  const width = furniturePlacement.asset.width * SHEET_SCALE;
  const height = furniturePlacement.asset.height * SHEET_SCALE;
  const isOutdoor = currentScene === "outdoor";
  const world = isOutdoor ? outdoorWorldSize() : { width: rect.width, height: rect.height };
  const rawX = event.clientX - rect.left + (isOutdoor ? camera.x : 0);
  const rawY = event.clientY - rect.top + (isOutdoor ? camera.y : 0);
  const maxX = Math.max(0, Math.floor((world.width - width) / TILE_SIZE) * TILE_SIZE);
  const maxY = Math.max(0, Math.floor((world.height - height) / TILE_SIZE) * TILE_SIZE);
  const x = Math.max(0, Math.min(maxX, Math.floor(rawX / TILE_SIZE) * TILE_SIZE));
  const y = Math.max(0, Math.min(maxY, Math.floor(rawY / TILE_SIZE) * TILE_SIZE));
  furniturePlacement.x = x;
  furniturePlacement.y = y;
  furniturePlacement.valid = (
    event.clientX >= rect.left && event.clientX <= rect.right &&
    event.clientY >= rect.top && event.clientY <= rect.bottom
  );
  furniturePlacement.preview.style.display = furniturePlacement.valid ? "block" : "none";
  furniturePlacement.preview.style.left = `${x - (isOutdoor ? camera.x : 0)}px`;
  furniturePlacement.preview.style.top = `${y - (isOutdoor ? camera.y : 0)}px`;
}

function confirmFurniturePlacement() {
  if (!furniturePlacement?.valid) return false;
  const scene = furniturePlacement.scene;
  const item = {
    id: `${furniturePlacement.asset.name}-${Date.now()}`,
    asset: furniturePlacement.asset.name,
    x: furniturePlacement.x,
    y: furniturePlacement.y,
  };
  if (furniturePlacement.asset.custom) {
    item.label = furniturePlacement.asset.label;
    item.source = {
      x: furniturePlacement.asset.x,
      y: furniturePlacement.asset.y,
      width: furniturePlacement.asset.width,
      height: furniturePlacement.asset.height,
    };
  }
  sceneMap(scene).furniture.push(item);
  persistMap();
  cancelFurniturePlacement();
  renderPlacedFurniture(scene);
  return true;
}

function cancelAnimalPlacement() {
  animalPlacement?.preview.remove();
  animalPlacement = null;
  animalLibrary.querySelectorAll(".animal-option").forEach((button) => {
    button.classList.remove("is-active");
  });
}

function beginAnimalPlacement(asset, button) {
  cancelBuildingPlacement();
  cancelAnimalPlacement();
  cancelFurniturePlacement();
  cancelTileBrush();
  const preview = makeAnimalCanvas(asset, "animal-preview");
  const container = currentScene === "house" ? houseRoom : game;
  container.append(preview);
  button.classList.add("is-active");
  animalPlacement = {
    asset,
    preview,
    scene: currentScene,
    x: 0,
    y: 0,
    valid: false,
  };
}

function renderAnimalLibrary() {
  const fragment = document.createDocumentFragment();
  ANIMAL_ASSETS.forEach((asset) => {
    const button = document.createElement("button");
    const preview = makeAnimalCanvas(asset);
    const label = document.createElement("span");
    button.className = "animal-option";
    button.type = "button";
    preview.style.position = "static";
    preview.style.width = `${asset.frame * PICKER_SCALE}px`;
    preview.style.height = `${asset.frame * PICKER_SCALE}px`;
    preview.style.transform = "none";
    label.textContent = asset.label;
    button.append(preview, label);
    button.addEventListener("click", () => beginAnimalPlacement(asset, button));
    fragment.append(button);
  });
  animalLibrary.replaceChildren(fragment);
}

function updateAnimalPreview(event) {
  if (!animalPlacement || animalPlacement.scene !== currentScene) return;
  const container = currentScene === "house" ? houseRoom : game;
  const rect = container.getBoundingClientRect();
  const size = animalPlacement.asset.frame * SHEET_SCALE;
  const isOutdoor = currentScene === "outdoor";
  const world = isOutdoor ? outdoorWorldSize() : { width: rect.width, height: rect.height };
  const rawX = event.clientX - rect.left + (isOutdoor ? camera.x : 0);
  const rawY = event.clientY - rect.top + (isOutdoor ? camera.y : 0);
  const maxX = Math.max(0, Math.floor((world.width - size) / TILE_SIZE) * TILE_SIZE);
  const maxY = Math.max(0, Math.floor((world.height - size) / TILE_SIZE) * TILE_SIZE);
  const x = Math.max(0, Math.min(maxX, Math.floor(rawX / TILE_SIZE) * TILE_SIZE));
  const y = Math.max(0, Math.min(maxY, Math.floor(rawY / TILE_SIZE) * TILE_SIZE));
  animalPlacement.x = x;
  animalPlacement.y = y;
  animalPlacement.valid = (
    event.clientX >= rect.left && event.clientX <= rect.right &&
    event.clientY >= rect.top && event.clientY <= rect.bottom &&
    !animalPositionBlocked(currentScene, { x, y }, animalPlacement.asset, x, y)
  );
  animalPlacement.preview.style.display = animalPlacement.valid ? "block" : "none";
  animalPlacement.preview.style.left = `${x - (isOutdoor ? camera.x : 0)}px`;
  animalPlacement.preview.style.top = `${y - (isOutdoor ? camera.y : 0)}px`;
}

function confirmAnimalPlacement() {
  if (!animalPlacement?.valid) return false;
  const scene = animalPlacement.scene;
  sceneMap(scene).animals.push({
    id: `${animalPlacement.asset.name}-${Date.now()}`,
    asset: animalPlacement.asset.name,
    x: animalPlacement.x,
    y: animalPlacement.y,
  });
  persistMap();
  cancelAnimalPlacement();
  renderPlacedAnimals(scene);
  return true;
}

function animalPositionBlocked(scene, animal, asset, x, y) {
  const size = asset.frame * SHEET_SCALE;
  const sceneSize = scene === "outdoor"
    ? outdoorWorldSize()
    : { width: houseRoom.clientWidth, height: houseRoom.clientHeight };
  const margin = scene === "house" ? TILE_SIZE : 0;
  const left = x + size * 0.2;
  const right = x + size * 0.8 - 1;
  const top = y + size * 0.58;
  const bottom = y + size - 1;
  if (
    left < margin || right >= sceneSize.width - margin ||
    top < margin || bottom >= sceneSize.height - margin
  ) return true;

  const startX = Math.floor(left / TILE_SIZE);
  const endX = Math.floor(right / TILE_SIZE);
  const startY = Math.floor(top / TILE_SIZE);
  const endY = Math.floor(bottom / TILE_SIZE);
  for (let tileY = startY; tileY <= endY; tileY += 1) {
    for (let tileX = startX; tileX <= endX; tileX += 1) {
      if (isMapTileBlocked(scene, tileX, tileY)) return true;
    }
  }
  return false;
}

function updateAnimals(deltaTime) {
  const animals = sceneMap(currentScene).animals;
  animals.forEach((animal) => {
    const runtime = animalRuntime.get(animal.id);
    if (!runtime?.canvas || !runtime.asset) return;
    runtime.decisionTime -= deltaTime;
    if (runtime.decisionTime <= 0) {
      runtime.direction = ANIMAL_DIRECTIONS[Math.floor(Math.random() * ANIMAL_DIRECTIONS.length)];
      runtime.decisionTime = 0.8 + Math.random() * 2.4;
    }

    const vector = DIRECTION_VECTORS[runtime.direction];
    const speed = TILE_SIZE * 0.62;
    const nextX = animal.x + vector.x * speed * deltaTime;
    const nextY = animal.y + vector.y * speed * deltaTime;
    if (animalPositionBlocked(currentScene, animal, runtime.asset, nextX, nextY)) {
      runtime.direction = ANIMAL_OPPOSITE[runtime.direction];
      runtime.decisionTime = 0.5 + Math.random();
    } else {
      animal.x = nextX;
      animal.y = nextY;
    }

    runtime.animationTime += deltaTime;
    runtime.frame = Math.floor(runtime.animationTime / 0.18) % runtime.asset.frames;
    runtime.canvas.style.left = `${animal.x}px`;
    runtime.canvas.style.top = `${animal.y}px`;
    drawAnimalFrame(runtime.canvas, runtime.asset, runtime.direction, runtime.frame);
  });

  animalPersistTime += deltaTime;
  if (animalPersistTime >= 2 && animals.length > 0) {
    animalPersistTime = 0;
    persistMap();
  }
}

function update(deltaTime) {
  updateAnimals(deltaTime);
  const axis = inputAxis();
  const length = Math.hypot(axis.x, axis.y);
  player.moving = length > 0;

  if (player.moving) {
    const movementSpeed = player.speed * (player.running ? 1.85 : 1);
    const movementX = (axis.x / length) * movementSpeed * deltaTime;
    const movementY = (axis.y / length) * movementSpeed * deltaTime;
    const nextX = player.x + movementX;
    const nextY = player.y + movementY;

    if (currentScene === "outdoor" && axis.y < 0 && headTouchesHouseDoor(player.x, nextY)) {
      showScene("house");
      return;
    }

    if (currentScene === "house" && axis.y > 0 && reachesHouseExit(player.x, nextY)) {
      showScene("outdoor");
      return;
    }

    const touchesWall = currentScene === "house"
      ? positionTouchesHouseWall
      : positionTouchesBlockedTile;

    // Eixos separados permitem deslizar pela borda da construção.
    if (!touchesWall(nextX, player.y)) {
      player.x = nextX;
    }
    if (!touchesWall(player.x, nextY)) {
      player.y = nextY;
    }

    if (Math.abs(axis.x) > Math.abs(axis.y)) {
      player.direction = axis.x > 0 ? "right" : "left";
    } else {
      player.direction = axis.y > 0 ? "down" : "up";
    }

    player.animationTime += deltaTime;
    player.frame = Math.floor(player.animationTime / 0.13) % FRAMES_PER_DIRECTION;
  } else {
    player.animationTime = 0;
    player.frame = 0;
  }

  const size = playerSize();
  const movementBounds = currentScene === "outdoor"
    ? outdoorWorldSize()
    : { width: game.clientWidth, height: game.clientHeight };
  player.x = Math.max(0, Math.min(movementBounds.width - size.width, player.x));
  player.y = Math.max(0, Math.min(movementBounds.height - size.height, player.y));

  drawPlayer();
  renderPosition();
}

let previousTime = performance.now();

function gameLoop(time) {
  const deltaTime = Math.min((time - previousTime) / 1000, 0.05);
  previousTime = time;
  if (!interactionDialog.open) {
    update(deltaTime);
    updateMessageHint();
  }
  requestAnimationFrame(gameLoop);
}

function setRunning(active) {
  player.running = active;
  const button = document.querySelector("#run-button");
  button.classList.toggle("is-pressed", active);
  button.setAttribute("aria-pressed", String(active));
}

// Os cartões de encomenda são independentes, um de cada lado do mural.
const MESSAGE_PANELS = {
  letter: ["Carta", 0, 0],
  lined: ["Papel pautado", 0, 180],
  night: ["Céu estrelado", 0, 360, true],
  dusk: ["Noite", 0, 540, true],
  joja: ["Joja", 0, 720],
  notice: ["Aviso", 0, 0, false, true],
  note: ["Bilhete", 169, 0, false, true],
  flowers: ["Moldura florida", 0, 198, false, true],
  spring: ["Flores de primavera", 169, 198, false, true],
  crystal: ["Cristal", 0, 396, true, true],
  violet: ["Moldura violeta", 169, 396, true, true],
};

const interactionEditor = document.querySelector("#interaction-editor");
const interactionText = document.querySelector("#interaction-text");
const panelPicker = document.querySelector("#interaction-panels");
const previewMessage = document.querySelector("#interaction-preview");
const removeMessage = document.querySelector("#interaction-remove");
const interactionStatus = document.querySelector("#interaction-status");
const interactionDialog = document.querySelector("#interaction-dialog");
const messageContent = document.querySelector("#interaction-message");
const interactionHint = document.querySelector("#interaction-hint");
const playerEmote = document.querySelector("#player-emote");
const emoteOverlay = document.querySelector("#emote-overlay");
const emoteWheel = document.querySelector("#emote-wheel");
const emoteLabel = document.querySelector("#emote-label");
game.style.setProperty("--emote-size", TILE_SIZE + "px");
const panelImages = [new Image(), new Image()];
panelImages[0].src = "assets/ui/mail.png";
panelImages[1].src = "assets/ui/special-orders.png";
let chosenPanel = "letter";

function paintPanel(target, panel) {
  const [, x, y, dark, board] = MESSAGE_PANELS[panel];
  const image = panelImages[board ? 1 : 0];
  target.width = board ? 169 : 320;
  target.height = board ? 198 : 180;
  const ctx = target.getContext("2d");
  // A última moldura da folha tem um centro transparente.
  if (board && dark) {
    ctx.fillStyle = "#171232";
    ctx.fillRect(4, 4, 161, 190);
  }
  if (image.naturalWidth) {
    ctx.drawImage(image, x, y, target.width, target.height, 0, 0, target.width, target.height);
  }
}

function openMessage(message, preview = false) {
  const { text, panel } = message;
  if (!text.trim() || interactionDialog.open) return;
  resetControls();
  const [, , , dark, board] = MESSAGE_PANELS[panel];
  interactionDialog.classList.toggle("dark", Boolean(dark));
  interactionDialog.classList.toggle("board", Boolean(board) && !message.model);
  interactionDialog.dataset.panel = panel;
  interactionHint.hidden = true;
  playerEmote.hidden = true;
  sprintCards.show(message, preview);
  if (!message.model) {
    paintPanel(document.querySelector("#interaction-paper"), panel);
    messageContent.textContent = text;
  }
  interactionDialog.showModal();
  messageContent.scrollTop = 0;
}

function updateMessageEditor(saved = true) {
  const active = Boolean(interactionText.value.trim());
  previewMessage.disabled = removeMessage.disabled = !active;
  document.querySelector("#interaction-badge").textContent = active ? "Ativa" : "";
  for (const button of panelPicker.children) {
    button.setAttribute("aria-pressed", String(button.dataset.panel === chosenPanel));
  }
  interactionStatus.textContent = !saved ? "Não foi possível salvar no navegador. Exporte o mapa para guardar as alterações."
    : !selectedMapTile ? "Selecione um tile no mapa."
    : active ? "Salvo. Aproxime-se e use E, Enter ou o botão da mão."
    : "Digite para ativar. O mapa salva automaticamente.";
}

function loadTileMessage() {
  const tile = selectedMapTile;
  const message = tile && sceneMap(tile.scene).interactions?.[tile.x + "," + tile.y];
  interactionEditor.querySelector("fieldset").disabled = !tile;
  interactionText.value = message?.text ?? "";
  sprintCards.edit(message);
  chosenPanel = message?.panel ?? "letter";
  if (!tile || message) interactionEditor.open = Boolean(message);
  updateMessageEditor();
}

function saveTileMessage() {
  if (!selectedMapTile) return;
  const { scene, x, y } = selectedMapTile;
  const key = x + "," + y;
  const map = sceneMap(scene);
  const text = interactionText.value;
  if (text.trim()) {
    map.interactions ??= {};
    map.interactions[key] = sprintCards.read(text, chosenPanel);
  } else if (map.interactions) {
    delete map.interactions[key];
  }
  updateMessageEditor(persistMap());
  const grid = scene === "house" ? houseTileGrid : tileGrid;
  grid.querySelector(`[data-x="${x}"][data-y="${y}"]`)?.classList.toggle("has-message", Boolean(text.trim()));
}

for (const [id, [label]] of Object.entries(MESSAGE_PANELS)) {
  const button = document.createElement("button");
  button.type = "button";
  button.title = label;
  button.setAttribute("aria-label", label);
  button.dataset.panel = id;
  const sample = document.createElement("canvas");
  sample.setAttribute("aria-hidden", "true");
  button.append(sample);
  panelPicker.append(button);
  button.addEventListener("click", () => {
    chosenPanel = id;
    saveTileMessage();
  });
}
function refreshPanels() {
  for (const button of panelPicker.children) paintPanel(button.firstChild, button.dataset.panel);
  if (interactionDialog.open) paintPanel(document.querySelector("#interaction-paper"), interactionDialog.dataset.panel);
}
panelImages.forEach(image => image.addEventListener("load", refreshPanels));
refreshPanels();

interactionEditor.addEventListener("toggle", () => {
  if (interactionEditor.open) {
    cancelTileBrush();
    cancelMatchingTileReplacement();
  }
});
interactionText.addEventListener("focus", resetControls);
interactionText.addEventListener("input", saveTileMessage);
previewMessage.addEventListener("click", () => openMessage(sprintCards.read(interactionText.value, chosenPanel), true));
removeMessage.addEventListener("click", () => {
  interactionText.value = "";
  sprintCards.edit(null);
  saveTileMessage();
});
document.querySelector("#interaction-close").addEventListener("click", () => interactionDialog.close());
interactionDialog.addEventListener("pointerdown", (event) => {
  if (event.target === interactionDialog) interactionDialog.close();
});
interactionHint.addEventListener("click", attemptInteraction);

// A coordenada da casa é local. No exterior a posição já está em pixels do mundo.
function nearbyMessage() {
  const messages = sceneMap().interactions;
  if (!messages) return null;
  const room = currentScene === "house" ? houseRoom.getBoundingClientRect() : null;
  const feet = playerHitbox(player.x, player.y);
  const x = Math.floor(((feet.left + feet.right) / 2 - (room?.left ?? 0)) / TILE_SIZE);
  const y = Math.floor(((feet.top + feet.bottom) / 2 - (room?.top ?? 0)) / TILE_SIZE);
  const { x: dx, y: dy } = DIRECTION_VECTORS[player.direction];
  // Dê preferência ao que está à frente, depois ao próprio tile e aos vizinhos.
  const at = (a, b) => messages[a + "," + b];
  return at(x + dx, y + dy) ?? at(x, y) ??
    at(x - dy, y + dx) ?? at(x + dy, y - dx) ?? at(x - dx, y - dy);
}

// Coordenadas na folha de emotes em células de 16 px.
const emoteRings = [
  [[2, 0, "Amor"], [3, 3, "Alegria"], [0, 3, "Curtir"], [0, 1, "Música"],
   [1, 1, "Sono"], [1, 3, "Descurtir"], [0, 4, "Surpresa"], [0, 0, "Sorriso"]],
  [[3, 0, "Atenção"], [3, 1, "Dúvida"], [1, 0, "Suor"], [3, 2, "Irritação"],
   [3, 4, "Tristeza"], [1, 2, "Silêncio"], [0, 2, "Não"], [1, 4, "Olá"],
   [2, 4, "Risada"], [2, 2, "Sim"], [2, 3, "Bolhas"], [2, 1, "Controle"],
   [0, 5, "Melodia"], [1, 5, "Bebida"]],
];
let emoteUntil = 0;

function setEmoteSprite(element, [column, row, label]) {
  element.style.setProperty("--emote-x", -column);
  element.style.setProperty("--emote-y", -row);
  element.setAttribute("aria-label", label);
}

function closeEmoteWheel() {
  emoteOverlay.hidden = true;
  emoteLabel.textContent = "Emotes";
}

emoteRings.forEach((ring, index) => {
  const radius = index === 0 ? 24 : 40;
  ring.forEach((emote, i) => {
    const angle = i * 2 * Math.PI / ring.length;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "emote-option";
    setEmoteSprite(button, emote);
    button.style.left = (50 + radius * Math.sin(angle)) + "%";
    button.style.top = (50 - radius * Math.cos(angle)) + "%";
    button.addEventListener("pointerenter", () => { emoteLabel.textContent = emote[2]; });
    button.addEventListener("pointerleave", () => { emoteLabel.textContent = "Emotes"; });
    button.addEventListener("click", () => {
      setEmoteSprite(playerEmote, emote);
      emoteUntil = performance.now() + 3000;
      closeEmoteWheel();
      updateMessageHint();
    });
    emoteWheel.append(button);
  });
});

function updateMessageHint() {
  const available = Boolean(nearbyMessage());
  const showingEmote = performance.now() < emoteUntil;
  interactButton.classList.toggle("can-read", available);
  interactionHint.hidden = !available || showingEmote;
  playerEmote.hidden = !showingEmote;
  if (!available && !showingEmote) return;
  const bubble = showingEmote ? playerEmote : interactionHint;
  const outside = currentScene === "outdoor";
  const x = player.x + TILE_SIZE / 2 - (outside ? camera.x : 0);
  const y = player.y - (outside ? camera.y : 0);
  // Junto ao limite superior, desloque o balão para o lado livre da cabeça.
  const gap = 2 * SHEET_SCALE;
  const side = y < TILE_SIZE + gap ? (x < game.clientWidth / 2 ? 1 : -1) : 0;
  bubble.style.left = Math.round(x + side * TILE_SIZE) + "px";
  bubble.style.top = Math.round(side ? y + TILE_SIZE : y - gap) + "px";
}

function attemptInteraction() {
  if (interactionDialog.open) return;
  const message = nearbyMessage();
  if (message) {
    openMessage(message);
    return;
  }
  const hitbox = playerHitbox(player.x, player.y);
  const centerX = (hitbox.left + hitbox.right) / 2;
  const centerY = (hitbox.top + hitbox.bottom) / 2;

  if (currentScene === "outdoor") {
    const cabinExists = sceneMap("outdoor").buildings.some(
      (building) => building.asset === "cabin-01" && building.x === TILE_SIZE && building.y === TILE_SIZE,
    );
    const doorCenterX = 3.5 * TILE_SIZE;
    const doorCenterY = 5 * TILE_SIZE;
    if (cabinExists && Math.hypot(centerX - doorCenterX, centerY - doorCenterY) <= TILE_SIZE * 2) {
      showScene("house");
      return;
    }
  } else {
    const bounds = houseWalkableBounds();
    if (
      Math.abs(centerX - bounds.centerX) <= TILE_SIZE &&
      Math.abs(hitbox.bottom - bounds.bottom) <= TILE_SIZE * 1.5
    ) {
      showScene("outdoor");
      return;
    }
  }

  game.dispatchEvent(new CustomEvent("game-interaction", {
    detail: { scene: currentScene, x: player.x, y: player.y },
  }));
}

window.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && zoomShortcutKeys.has(event.key)) {
    event.preventDefault();
    return;
  }
  if (interactionDialog.open) {
    if (event.target.closest?.("#sprint-card button") && event.key === "Enter") return;
    if (["KeyE", "Enter", "NumpadEnter"].includes(event.code)) {
      event.preventDefault();
      if (!event.repeat) interactionDialog.close();
    }
    return;
  }
  if (event.target.closest?.("#interaction-editor input, #interaction-editor select, #interaction-text")) {
    if (event.key === "Escape") event.target.blur();
    return;
  }
  if (event.target.closest?.(".map-editor, .outfit-picker") && event.key === "Enter") return;
  if (sheetDialog.open) {
    return;
  }
  if (event.code === "KeyT" && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    if (!event.repeat) emoteOverlay.hidden = false;
    return;
  }
  if (!emoteOverlay.hidden && event.key === "Escape") {
    event.preventDefault();
    closeEmoteWheel();
    return;
  }
  if (!emoteOverlay.hidden && ["KeyE", "Enter", "NumpadEnter"].includes(event.code)) return;
  if (event.key === "Escape" && (buildingPlacement || animalPlacement || furniturePlacement || tileBrush || matchingTileReplacement)) {
    event.preventDefault();
    cancelBuildingPlacement();
    cancelAnimalPlacement();
    cancelFurniturePlacement();
    cancelTileBrush();
    cancelMatchingTileReplacement();
    return;
  }

  if (controlKeys.has(event.code)) {
    event.preventDefault();
    keys.add(event.code);
  }
  if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
    setRunning(true);
  }
  if (["KeyE", "Enter", "NumpadEnter"].includes(event.code) && !event.repeat) {
    event.preventDefault();
    attemptInteraction();
  }
});

window.addEventListener("keyup", (event) => {
  if (event.code === "KeyT") closeEmoteWheel();
  keys.delete(event.code);
  if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
    setRunning(false);
  }
});

function resetControls() {
  closeEmoteWheel();
  keys.clear();
  setRunning(false);
  document.querySelectorAll(".direction-button, .action-button").forEach((button) => {
    button.classList.remove("is-pressed");
  });
}
window.addEventListener("blur", resetControls);

window.addEventListener(
  "wheel",
  (event) => {
    if (event.ctrlKey || event.metaKey || !event.target.closest(".map-editor, #sheet-viewport, #interaction-message, #sprint-card")) event.preventDefault();
  },
  { passive: false },
);

document.addEventListener(
  "touchmove",
  (event) => {
    if (event.touches.length === 1 && event.target.closest("#interaction-message, #sprint-card")) return;
    event.preventDefault();
  },
  { passive: false },
);

["gesturestart", "gesturechange", "gestureend"].forEach((eventName) => {
  document.addEventListener(eventName, (event) => event.preventDefault());
});

let lastTouchEnd = 0;
document.addEventListener(
  "touchend",
  (event) => {
    if (event.target.closest("#interaction-dialog, .outfit-picker")) return;
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
      event.preventDefault();
    }
    lastTouchEnd = now;
  },
  { passive: false },
);

const outfitPicker = document.querySelector(".outfit-picker");
const outfitToggle = document.querySelector("#outfit-toggle");
const outfitPanel = document.querySelector("#outfit-panel");

function setOutfitOpen(open) {
  outfitPanel.hidden = !open;
  outfitToggle.setAttribute("aria-expanded", String(open));
}

outfitPicker.addEventListener("pointerenter", (event) => {
  if (event.pointerType === "mouse") setOutfitOpen(true);
});
outfitPicker.addEventListener("pointerleave", (event) => {
  if (event.pointerType === "mouse") setOutfitOpen(false);
});
outfitToggle.addEventListener("click", (event) => {
  if (event.detail === 0 || event.pointerType !== "mouse") setOutfitOpen(outfitPanel.hidden);
});
document.addEventListener("pointerdown", (event) => {
  if (!outfitPanel.hidden && !outfitPicker.contains(event.target)) setOutfitOpen(false);
});
outfitPicker.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !outfitPicker.contains(event.relatedTarget)) setOutfitOpen(false);
});
outfitPicker.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !outfitPanel.hidden) {
    event.stopPropagation();
    setOutfitOpen(false);
    outfitToggle.focus();
  }
});
window.addEventListener("blur", () => setOutfitOpen(false));

document.querySelectorAll(".outfit-button").forEach((button) => {
  button.addEventListener("click", () => {
    player.outfit = button.dataset.outfit;

    document.querySelectorAll(".outfit-button").forEach((option) => {
      const isActive = option === button;
      option.classList.toggle("is-active", isActive);
      option.setAttribute("aria-pressed", String(isActive));
    });

    drawPlayer();
  });
});

document.querySelectorAll(".character-button").forEach((button) => {
  button.addEventListener("click", () => {
    const nextSheet = characterSheets[button.dataset.character];
    if (!nextSheet) return;

    player.character = button.dataset.character;
    activeSpriteSheet = nextSheet;
    outfitToggle.querySelector("img").src = button.querySelector("img").src;
    outfitToggle.querySelector("span").textContent = player.character[0].toUpperCase() + player.character.slice(1);
    document.querySelectorAll(".character-button").forEach((option) => {
      const isActive = option === button;
      option.classList.toggle("is-active", isActive);
      option.setAttribute("aria-pressed", String(isActive));
    });

    if (nextSheet.complete && nextSheet.naturalWidth) drawPlayer();
    else nextSheet.addEventListener("load", drawPlayer, { once: true });
  });
});

document.querySelectorAll(".direction-button").forEach((button) => {
  const code = button.dataset.code;

  const pressDirection = (event) => {
    event.preventDefault();
    keys.add(code);
    button.classList.add("is-pressed");
    if (event.pointerId !== undefined) {
      button.setPointerCapture(event.pointerId);
    }
  };

  const releaseDirection = (event) => {
    event.preventDefault();
    keys.delete(code);
    button.classList.remove("is-pressed");
  };

  button.addEventListener("pointerdown", pressDirection);
  button.addEventListener("pointerup", releaseDirection);
  button.addEventListener("pointercancel", releaseDirection);
  button.addEventListener("lostpointercapture", releaseDirection);
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

const runButton = document.querySelector("#run-button");
const releaseRun = (event) => {
  event.preventDefault();
  setRunning(false);
};
runButton.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  setRunning(true);
  runButton.setPointerCapture(event.pointerId);
});
runButton.addEventListener("pointerup", releaseRun);
runButton.addEventListener("pointercancel", releaseRun);
runButton.addEventListener("lostpointercapture", releaseRun);
runButton.addEventListener("contextmenu", (event) => event.preventDefault());

const interactButton = document.querySelector("#interact-button");
const releaseInteraction = (event) => {
  event.preventDefault();
  interactButton.classList.remove("is-pressed");
};
interactButton.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  interactButton.classList.add("is-pressed");
  interactButton.setPointerCapture(event.pointerId);
  attemptInteraction();
});
interactButton.addEventListener("pointerup", releaseInteraction);
interactButton.addEventListener("pointercancel", releaseInteraction);
interactButton.addEventListener("lostpointercapture", releaseInteraction);
interactButton.addEventListener("contextmenu", (event) => event.preventDefault());

[tileGrid, houseTileGrid].forEach((grid) => {
  grid.addEventListener("click", (event) => {
    if (suppressNextTileClick) {
      suppressNextTileClick = false;
      return;
    }
    const tile = event.target.closest(".tile-coordinate");
    if (!tile || buildingPlacement || animalPlacement || furniturePlacement || tileBrush) return;
    selectMapTile(tile.dataset.scene, Number(tile.dataset.x), Number(tile.dataset.y));
  });
});

toggleTileBlock.addEventListener("click", () => {
  if (!selectedMapTile) return;
  const key = `${selectedMapTile.x},${selectedMapTile.y}`;
  const blocked = sceneMap(selectedMapTile.scene).blocked;
  const index = blocked.indexOf(key);
  if (index >= 0) blocked.splice(index, 1);
  else blocked.push(key);
  persistMap();
  refreshGridState(selectedMapTile.scene);
  updateBlockButton();
});

replaceMatchingTilesButton.addEventListener("click", armMatchingTileReplacement);

document.querySelector("#close-map-editor").addEventListener("click", () => {
  mapEditor.classList.remove("is-open");
  cancelBuildingPlacement();
  cancelAnimalPlacement();
  cancelFurniturePlacement();
  cancelTileBrush();
  cancelMatchingTileReplacement();
});

document.querySelectorAll(".editor-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.editorTab;
    document.querySelectorAll(".editor-tab").forEach((option) => {
      const active = option === tab;
      option.classList.toggle("is-active", active);
      option.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".editor-panel").forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.editorPanel === target);
    });
    if (target === "buildings") renderPlacedBuildingList(currentScene);
    if (target === "animals") renderPlacedAnimalList(currentScene);
    if (target === "furniture") renderPlacedFurnitureList(currentScene);
    if (target === "maps") renderMapLibrary();
    if (target !== "tiles") {
      cancelTileBrush();
      cancelMatchingTileReplacement();
    }
    if (target !== "buildings") cancelBuildingPlacement();
    if (target !== "animals") cancelAnimalPlacement();
    if (target !== "furniture") cancelFurniturePlacement();
  });
});

document.querySelector("#create-map").addEventListener("click", createMap);
document.querySelector("#create-village").addEventListener("click", createVillage);
importMapButton.addEventListener("click", () => mapFile.click());
mapFile.addEventListener("change", importMapFile);
exportMapButton.addEventListener("click", exportActiveMap);
eraseTileTool.addEventListener("click", () => chooseTileDefinition({ empty: true }, eraseTileTool));
restoreTileTool.addEventListener("click", () => chooseTileDefinition({ restore: true }, restoreTileTool));
collisionTileTool.addEventListener("click", () => {
  cancelMatchingTileReplacement();
  beginTileBrush({ collision: true }, collisionTileTool);
});

document.querySelectorAll(".dev-layer-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const enabled = button.getAttribute("aria-pressed") !== "true";
    const layer = button.dataset.devLayer;
    button.classList.toggle("is-active", enabled);
    button.setAttribute("aria-pressed", String(enabled));
    document.body.classList.toggle(`dev-hide-${layer}`, !enabled);
  });
});
document.querySelectorAll(".tile-paint-mode").forEach((button) => {
  button.addEventListener("click", () => {
    tilePaintMode = button.dataset.tilePaintMode;
    document.querySelectorAll(".tile-paint-mode").forEach((option) => {
      const active = option === button;
      option.classList.toggle("is-active", active);
      option.setAttribute("aria-pressed", String(active));
    });
  });
});

document.querySelectorAll(".tile-layer-mode").forEach((button) => {
  button.addEventListener("click", () => {
    tilePaintLayer = button.dataset.tileLayer;
    cancelTileBrush();
    cancelMatchingTileReplacement();
    eraseTileTool.disabled = tilePaintLayer === "background";
    document.querySelectorAll(".tile-layer-mode").forEach((option) => {
      const active = option === button;
      option.classList.toggle("is-active", active);
      option.setAttribute("aria-pressed", String(active));
    });
  });
});

buildingSourceSheet.addEventListener("pointerdown", (event) => {
  if (!editorEnabled()) return;
  event.preventDefault();
  const point = buildingSourcePoint(event);
  const key = `${point.x},${point.y}`;
  buildingCellGesture = {
    mode: buildingSelectedCells.has(key) ? "remove" : "add",
    visited: new Set(),
  };
  applyBuildingCellGesture(event);
});
document.addEventListener("pointermove", applyBuildingCellGesture);
document.addEventListener("pointerup", finishBuildingCellGesture);
document.addEventListener("pointercancel", finishBuildingCellGesture);
useBuildingSelection.addEventListener("click", useSelectedBuildingCells);
clearBuildingSelection.addEventListener("click", clearBuildingSourceCells);

furnitureSourceSheet.addEventListener("pointerdown", (event) => {
  if (!editorEnabled()) return;
  event.preventDefault();
  const point = furnitureSourcePoint(event);
  furnitureCropSelection = { startX: point.x, startY: point.y, x: point.x, y: point.y, width: 16, height: 16 };
  updateFurnitureSourceSelection(event);
});
furnitureSourceSheet.addEventListener("click", (event) => {
  if (furniturePlacement || furnitureCropSelection) return;
  const { x, y } = furnitureSourcePoint(event);
  beginFurniturePlacement({
    name: `furniture-${x}-${y}-16-16`,
    label: `Recorte ${x},${y} · 16×16`,
    x,
    y,
    width: 16,
    height: 16,
    custom: true,
  });
});
document.addEventListener("pointermove", updateFurnitureSourceSelection);
document.addEventListener("pointerup", finishFurnitureSourceSelection);
document.addEventListener("pointercancel", () => {
  furnitureCropSelection = null;
  furnitureSourceSelection.style.display = "none";
});

document.querySelectorAll("#tileset-accordions details").forEach((details) => {
  details.addEventListener("toggle", () => {
    if (details.open) buildTilesetPicker(details);
  });
});

document.querySelectorAll(".tile-source-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.tileSourceTab;
    document.querySelectorAll(".tile-source-tab").forEach((option) => {
      const active = option === tab;
      option.classList.toggle("is-active", active);
      option.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".tile-source-panel").forEach((panel) => {
      const active = panel.dataset.tileSourcePanel === target;
      panel.classList.toggle("is-active", active);
      if (active && panel.dataset.sheet) buildTilesetPicker(panel);
    });
  });
});

game.addEventListener("pointermove", (event) => {
  updateBuildingPreview(event);
  updateAnimalPreview(event);
  updateFurniturePreview(event);
  updateTileBrushPreview(event);
  if (tileBrush?.painting) paintWithTileBrush();
});
game.addEventListener(
  "pointerdown",
  (event) => {
    if (!editorEnabled()) return;
    if (event.target.closest(".outfit-picker, #interaction-hint")) return;
    if (buildingPlacement) {
      updateBuildingPreview(event);
      if (!confirmBuildingPlacement()) return;
      suppressNextTileClick = true;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (animalPlacement) {
      updateAnimalPreview(event);
      if (!confirmAnimalPlacement()) return;
      suppressNextTileClick = true;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (furniturePlacement) {
      updateFurniturePreview(event);
      if (!confirmFurniturePlacement()) return;
      suppressNextTileClick = true;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (tileBrush) {
      updateTileBrushPreview(event);
      if (!tileBrush.position) return;
      tileBrush.painting = tilePaintMode === "brush";
      tileBrush.lastKey = null;
      paintWithTileBrush();
      if (tileBrush.painting) game.setPointerCapture(event.pointerId);
      suppressNextTileClick = true;
      event.preventDefault();
      event.stopPropagation();
    }
  },
  true,
);

const finishTileBrushStroke = () => {
  if (!tileBrush) return;
  tileBrush.painting = false;
  tileBrush.lastKey = null;
};
game.addEventListener("pointerup", finishTileBrushStroke);
game.addEventListener("pointercancel", finishTileBrushStroke);
game.addEventListener("lostpointercapture", finishTileBrushStroke);
game.addEventListener("pointerleave", () => {
  if (tileBrush && !tileBrush.painting) tileBrush.preview.style.display = "none";
});

window.addEventListener("resize", () => {
  buildTileGrid();
  buildHouseTileGrid();
  if (currentScene === "house") {
    spawnPlayerInHouse();
  } else {
    const size = playerSize();
    const world = outdoorWorldSize();
    player.x = Math.max(0, Math.min(world.width - size.width, player.x));
    player.y = Math.max(0, Math.min(world.height - size.height, player.y));
    if (positionTouchesBlockedTile(player.x, player.y)) {
      player.x = 0;
      player.y = 0;
    }
  }
  renderPosition();
});

window.addEventListener("popstate", () => {
  showScene(routeIsHouse() ? "house" : "outdoor", { pushRoute: false });
});

window.addEventListener("hashchange", () => {
  if (location.protocol === "file:" || location.hostname.endsWith("github.io")) {
    showScene(routeIsHouse() ? "house" : "outdoor", { pushRoute: false });
  }
});

spriteSheet.addEventListener("load", () => {
  if (sprintPreview) hideDevOverlays();
  persistMap();
  renderBuildingLibrary();
  renderAnimalLibrary();
  renderFurnitureLibrary();
  renderMapLibrary();
  buildTileGrid();
  renderPlacedBuildings("outdoor");
  renderPlacedBuildings("house");
  renderPlacedAnimals("outdoor");
  renderPlacedAnimals("house");
  renderPlacedFurniture("outdoor");
  renderPlacedFurniture("house");
  currentScene = routeIsHouse() ? "house" : "outdoor";
  renderPlacedBuildingList(currentScene);
  document.body.classList.toggle("house-route", currentScene === "house");
  if (currentScene === "house") {
    buildHouseTileGrid();
    spawnPlayerInHouse();
  } else {
    centerPlayer();
  }
  drawPlayer();
  requestAnimationFrame(gameLoop);
});

spriteSheet.addEventListener("error", () => {
  console.error("Não foi possível carregar a folha de sprites.");
});

Object.entries(characterSheets).forEach(([character, sheet]) => {
  if (sheet === spriteSheet) return;
  sheet.addEventListener("error", () => {
    console.error(`Não foi possível carregar os sprites de ${character}.`);
  });
});
