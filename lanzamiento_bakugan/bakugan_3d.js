import * as THREE from 'three';

let bakuganSpriteMapRequest;
const bakuganSpriteSheetRequests = new Map();
const bakuganSpriteTextureRequests = new Map();
const bakuganChoiceSpriteSheetRequests = new Map();
const bakuganChoiceSpriteTextureRequests = new Map();
let bakuganTrapSpriteSheetRequest;
const bakuganTrapMiniatureRequests = new Map();
const bakuganTrapSpriteCells = Object.freeze({
  scorpion: Object.freeze({
    pyrus: 4,
    haos: 3,
    darkus: 2,
    subterra: 5,
    ventus: 6,
    aquos: 1
  }),
  zoack: Object.freeze({
    pyrus: 10,
    haos: 9,
    darkus: 8,
    subterra: 11,
    ventus: 12,
    aquos: 7
  })
});
let monsterSpriteMapRequest;
const monsterSpriteSheetRequests = new Map();
const monsterSpriteTextureRequests = new Map();

function loadBakuganSpriteMap() {
  if (!bakuganSpriteMapRequest) {
    bakuganSpriteMapRequest = fetch(new URL('../bakugan_sprite_map.json?v=sheet4-preyas-1', import.meta.url))
      .then(response => {
        if (!response.ok) throw new Error(`No se pudo cargar el mapa de sprites (${response.status}).`);
        return response.json();
      });
  }
  return bakuganSpriteMapRequest;
}

function loadBakuganTrapSpriteSheet() {
  if (!bakuganTrapSpriteSheetRequest) {
    bakuganTrapSpriteSheetRequest = new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener('load', () => resolve(image), { once: true });
      image.addEventListener('error', () => reject(new Error('No se pudo cargar spritesheet_trampas_bakugan_tier1.png.')), { once: true });
      image.src = new URL('../spritesheet_trampas_bakugan_tier1.png?v=zoack-4x3-1', import.meta.url).href;
    });
  }
  return bakuganTrapSpriteSheetRequest;
}

function loadBakuganTrapMiniature(trap) {
  const attribute = trap.attribute.toLocaleLowerCase('en');
  const species = trap.name.toLocaleLowerCase('en');
  const cell = bakuganTrapSpriteCells[species]?.[attribute];
  if (!cell) {
    return Promise.reject(new Error(`No existe un sprite de Trampa Bakugan para ${trap.name} (${trap.attribute}).`));
  }
  const cacheKey = `${trap.name}:${attribute}`;
  if (!bakuganTrapMiniatureRequests.has(cacheKey)) {
    const request = (async () => {
      const image = await loadBakuganTrapSpriteSheet();
      const columns = 4;
      const rows = 3;
      const cellWidth = image.naturalWidth / columns;
      const cellHeight = image.naturalHeight / rows;
      const column = (cell - 1) % columns;
      const row = Math.floor((cell - 1) / columns);
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(cellWidth);
      canvas.height = Math.ceil(cellHeight);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No se pudo preparar el recorte del spritesheet de Trampas Bakugan.');
      context.drawImage(
        image,
        column * cellWidth,
        row * cellHeight,
        cellWidth,
        cellHeight,
        0,
        0,
        canvas.width,
        canvas.height
      );
      return canvas.toDataURL('image/png');
    })();
    bakuganTrapMiniatureRequests.set(cacheKey, request);
    request.catch(() => bakuganTrapMiniatureRequests.delete(cacheKey));
  }
  return bakuganTrapMiniatureRequests.get(cacheKey);
}

function loadBakuganSpriteSheet(sheetNumber) {
  if (!bakuganSpriteSheetRequests.has(sheetNumber)) {
    const request = new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener('load', () => resolve(image), { once: true });
      image.addEventListener('error', () => reject(new Error(`No se pudo cargar spritesheet_${sheetNumber}-transparente.png.`)), { once: true });
      image.src = new URL(`../spritesheet_${sheetNumber}-transparente.png`, import.meta.url).href;
    });
    bakuganSpriteSheetRequests.set(sheetNumber, request);
  }
  return bakuganSpriteSheetRequests.get(sheetNumber);
}

function loadBakuganChoiceSpriteSheet(sheetNumber) {
  if (!bakuganChoiceSpriteSheetRequests.has(sheetNumber)) {
    const request = new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener('load', () => resolve(image), { once: true });
      image.addEventListener('error', () => reject(new Error(`No se pudo cargar bakugan_choice_spritesheet_${sheetNumber}.webp.`)), { once: true });
      image.src = new URL(`./bakugan_choice_spritesheet_${sheetNumber}.webp?v=sphere-choice-96-q78`, import.meta.url).href;
    });
    bakuganChoiceSpriteSheetRequests.set(sheetNumber, request);
    request.catch(() => bakuganChoiceSpriteSheetRequests.delete(sheetNumber));
  }
  return bakuganChoiceSpriteSheetRequests.get(sheetNumber);
}

function loadBakuganChoiceSpriteTexture(bakuganCard) {
  const name = bakuganSpriteKey(bakuganCard.name);
  const attribute = bakuganCard.attribute.toLocaleLowerCase('en').replace(/[^a-z]/g, '');
  const cacheKey = `${name}:${attribute}`;
  if (!bakuganChoiceSpriteTextureRequests.has(cacheKey)) {
    const request = (async () => {
      const spriteMap = await loadBakuganSpriteMap();
      const sprite = spriteMap.bakugan[name]?.[attribute];
      if (!sprite) throw new Error(`No existe miniatura para ${bakuganCard.name} (${bakuganCard.attribute}).`);
      const sheetGrid = spriteMap.sheets?.[sprite.sheet] || spriteMap;
      const sheet = await loadBakuganChoiceSpriteSheet(sprite.sheet);
      const column = (sprite.cell - 1) % sheetGrid.columns;
      const row = Math.floor((sprite.cell - 1) / sheetGrid.columns);
      const sourceX = Math.round(column * sheet.naturalWidth / sheetGrid.columns);
      const sourceY = Math.round(row * sheet.naturalHeight / sheetGrid.rows);
      const sourceRight = Math.round((column + 1) * sheet.naturalWidth / sheetGrid.columns);
      const sourceBottom = Math.round((row + 1) * sheet.naturalHeight / sheetGrid.rows);
      const canvas = document.createElement('canvas');
      canvas.width = sourceRight - sourceX;
      canvas.height = sourceBottom - sourceY;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No se pudo preparar la miniatura del Bakugan.');
      context.drawImage(
        sheet,
        sourceX,
        sourceY,
        canvas.width,
        canvas.height,
        0,
        0,
        canvas.width,
        canvas.height
      );
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    })();
    bakuganChoiceSpriteTextureRequests.set(cacheKey, request);
    request.catch(() => bakuganChoiceSpriteTextureRequests.delete(cacheKey));
  }
  return bakuganChoiceSpriteTextureRequests.get(cacheKey);
}

async function preloadBakuganChoiceSpriteSheets(bakuganCards) {
  const spriteMap = await loadBakuganSpriteMap();
  const sheets = new Set();
  for (const bakuganCard of bakuganCards) {
    const attribute = bakuganCard.attribute.toLocaleLowerCase('en').replace(/[^a-z]/g, '');
    const sprite = spriteMap.bakugan[bakuganSpriteKey(bakuganCard.name)]?.[attribute];
    if (!sprite) throw new Error(`No existe sprite para ${bakuganCard.name} (${bakuganCard.attribute}).`);
    sheets.add(sprite.sheet);
  }
  await Promise.all([...sheets].map(loadBakuganChoiceSpriteSheet));
}

function bakuganSpriteKey(name) {
  const key = name.toLocaleLowerCase('en')
    .replace(/sub\s+terra/g, 'subterra')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return key === 'preyas_ii_angelo_diablo' ? 'preyas_doble' : key;
}

function isPreyasDouble(bakuganCard) {
  return typeof bakuganCard?.name === 'string' && bakuganSpriteKey(bakuganCard.name) === 'preyas_doble';
}

function shouldFlipPreyasDoubleSphereVertically(bakuganCard) {
  return isPreyasDouble(bakuganCard) && bakuganCard.displayForm === 'diablo';
}

function getMonsterArtworkCard(bakuganCard) {
  if (!isPreyasDouble(bakuganCard) || !['angelo', 'diablo'].includes(bakuganCard.displayForm)) return bakuganCard;
  return {
    ...bakuganCard,
    name: bakuganCard.displayForm === 'angelo' ? 'Preyas Angelo' : 'Preyas Diablo'
  };
}

function setPreyasDoubleForm(bakuganCard, magnet) {
  if (!isPreyasDouble(bakuganCard) || (magnet !== 'white' && magnet !== 'red')) return '';
  const displayForm = magnet === 'white' ? 'angelo' : 'diablo';
  const gPower = bakuganCard.formGPowers?.[displayForm];
  if (!Number.isFinite(gPower)) {
    throw new Error(`No se preparó el G-Power de ${displayForm} para ${bakuganCard.name}.`);
  }
  bakuganCard.displayForm = displayForm;
  bakuganCard.gPower = gPower;
  return bakuganCard.displayForm;
}

function preloadPreyasDoubleMonsterForms(bakuganCard, flipHorizontally) {
  if (!isPreyasDouble(bakuganCard)) return Promise.resolve();
  return Promise.all(['angelo', 'diablo'].map(displayForm => {
    const formCard = { ...bakuganCard, displayForm };
    return loadMonsterSpriteTexture(formCard, flipHorizontally);
  }));
}

function showPreyasDoubleForm(bakuganCard, sprite, magnet, flipHorizontally) {
  const displayForm = setPreyasDoubleForm(bakuganCard, magnet);
  if (!displayForm) return '';
  setBakuganSprite(sprite, bakuganCard, flipHorizontally).catch(error => {
    console.error(`No se pudo mostrar la forma ${displayForm} de ${bakuganCard.name}.`, error);
    setStatus(`No se pudo mostrar la forma de Preyas Doble: ${error.message}`);
  });
  return displayForm;
}

function loadBakuganSpriteTexture(bakuganCard, flipHorizontally = false) {
  const name = bakuganSpriteKey(bakuganCard.name);
  const attribute = bakuganCard.attribute.toLocaleLowerCase('en').replace(/[^a-z]/g, '');
  const flipVertically = shouldFlipPreyasDoubleSphereVertically(bakuganCard);
  const cacheKey = `${name}:${attribute}:${flipHorizontally ? 'flipped-horizontally' : 'normal'}:${flipVertically ? 'flipped-vertically' : 'normal'}`;
  if (!bakuganSpriteTextureRequests.has(cacheKey)) {
    const request = (async () => {
      const spriteMap = await loadBakuganSpriteMap();
      const sprite = spriteMap.bakugan[name]?.[attribute];
      if (!sprite) throw new Error(`No existe sprite para ${bakuganCard.name} (${bakuganCard.attribute}).`);
      const image = await loadBakuganSpriteSheet(sprite.sheet);
      const sheetGrid = spriteMap.sheets?.[sprite.sheet] || spriteMap;
      const column = (sprite.cell - 1) % sheetGrid.columns;
      const row = Math.floor((sprite.cell - 1) / sheetGrid.columns);
      const sourceX = Math.round(column * image.naturalWidth / sheetGrid.columns);
      const sourceY = Math.round(row * image.naturalHeight / sheetGrid.rows);
      const sourceRight = Math.round((column + 1) * image.naturalWidth / sheetGrid.columns);
      const sourceBottom = Math.round((row + 1) * image.naturalHeight / sheetGrid.rows);
      const sourceWidth = sourceRight - sourceX;
      const sourceHeight = sourceBottom - sourceY;
      const canvas = document.createElement('canvas');
      canvas.width = sourceWidth;
      canvas.height = sourceHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No se pudo preparar el recorte del spritesheet.');
      if (flipHorizontally || flipVertically) {
        context.translate(flipHorizontally ? canvas.width : 0, flipVertically ? canvas.height : 0);
        context.scale(flipHorizontally ? -1 : 1, flipVertically ? -1 : 1);
      }
      context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    })();
    bakuganSpriteTextureRequests.set(cacheKey, request);
    request.catch(() => bakuganSpriteTextureRequests.delete(cacheKey));
  }
  return bakuganSpriteTextureRequests.get(cacheKey);
}

async function setBakuganSprite(sprite, bakuganCard, flipHorizontally = false) {
  const texture = await loadBakuganSpriteTexture(bakuganCard, flipHorizontally);
  sprite.material.map = texture;
  sprite.material.needsUpdate = true;
}

function loadMonsterSpriteMap() {
  if (!monsterSpriteMapRequest) {
    monsterSpriteMapRequest = fetch(new URL('./monster_sprite_map.json?v=monster-grid-11x10-4', import.meta.url))
      .then(response => {
        if (!response.ok) throw new Error(`No se pudo cargar el mapa de monstruos (${response.status}).`);
        return response.json();
      });
  }
  return monsterSpriteMapRequest;
}

function loadMonsterSpriteSheet(sheetNumber) {
  if (!monsterSpriteSheetRequests.has(sheetNumber)) {
    const request = new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener('load', () => resolve(image), { once: true });
      image.addEventListener('error', () => reject(new Error(`No se pudo cargar monster_spritesheet_${sheetNumber}.png.`)), { once: true });
      image.src = new URL(`./monster_spritesheet_${sheetNumber}.png?v=monster-grid-11x10-4`, import.meta.url).href;
    });
    monsterSpriteSheetRequests.set(sheetNumber, request);
    request.catch(() => monsterSpriteSheetRequests.delete(sheetNumber));
  }
  return monsterSpriteSheetRequests.get(sheetNumber);
}

function loadMonsterSpriteTexture(bakuganCard, flipHorizontally = false) {
  const artworkCard = getMonsterArtworkCard(bakuganCard);
  const name = bakuganSpriteKey(artworkCard.name);
  const attribute = artworkCard.attribute.toLocaleLowerCase('en').replace(/[^a-z]/g, '');
  const cacheKey = `${name}:${attribute}:${flipHorizontally ? 'flipped' : 'normal'}`;
  if (!monsterSpriteTextureRequests.has(cacheKey)) {
    const request = (async () => {
      const spriteMap = await loadMonsterSpriteMap();
      const sprite = spriteMap.bakugan[name]?.[attribute];
      if (!sprite) throw new Error(`No existe sprite de monstruo para ${artworkCard.name} (${artworkCard.attribute}).`);
      const image = await loadMonsterSpriteSheet(sprite.sheet);
      const sheetGrid = spriteMap.sheets?.[sprite.sheet];
      if (!sheetGrid) throw new Error(`No existe la configuración del atlas de monstruos ${sprite.sheet}.`);
      const column = (sprite.cell - 1) % sheetGrid.columns;
      const row = Math.floor((sprite.cell - 1) / sheetGrid.columns);
      const sourceX = column * sheetGrid.cellWidth;
      const sourceY = row * sheetGrid.cellHeight;
      const canvas = document.createElement('canvas');
      canvas.width = sheetGrid.cellWidth;
      canvas.height = sheetGrid.cellHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No se pudo preparar el recorte del atlas de monstruos.');
      if (flipHorizontally) {
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
      }
      context.drawImage(image, sourceX, sourceY, sheetGrid.cellWidth, sheetGrid.cellHeight, 0, 0, canvas.width, canvas.height);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    })();
    monsterSpriteTextureRequests.set(cacheKey, request);
    request.catch(() => monsterSpriteTextureRequests.delete(cacheKey));
  }
  return monsterSpriteTextureRequests.get(cacheKey);
}

function preloadMonsterSprite(bakuganCard) {
  loadMonsterSpriteTexture(bakuganCard, bakuganCard.owner === 'player')
    .catch(error => console.error(`No se pudo preparar el monstruo de ${bakuganCard.name} (${bakuganCard.attribute}).`, error));
}

function getFieldBakuganSprite(bakuganCard) {
  let sprite = null;
  bakuganCard.fieldModel?.traverse(object => {
    if (object.isSprite && !sprite) sprite = object;
  });
  if (!sprite) throw new Error(`No se encontró el sprite de campo de ${bakuganCard.name}.`);
  return sprite;
}

async function animateMaterialOpacity(materials, from, to, duration) {
  const startTime = performance.now();
  await new Promise(resolve => {
    const animate = () => {
      const progress = Math.min((performance.now() - startTime) / duration, 1);
      materials.forEach((material, index) => {
        material.opacity = THREE.MathUtils.lerp(from[index], to[index], progress);
      });
      if (progress < 1) requestAnimationFrame(animate);
      else resolve();
    };
    requestAnimationFrame(animate);
  });
}

async function revealBattleMonsters(bakuganCards) {
  const sprites = await Promise.all(bakuganCards.map(async bakuganCard => ({
    bakuganCard,
    sprite: getFieldBakuganSprite(bakuganCard),
    texture: await loadMonsterSpriteTexture(bakuganCard, bakuganCard.owner === 'player')
  })));
  const materials = sprites.map(({ sprite }) => sprite.material);
  const originalOpacities = materials.map(material => material.opacity);
  await animateMaterialOpacity(materials, originalOpacities, materials.map(() => 0), 120);
  sprites.forEach(({ bakuganCard, sprite, texture }) => {
    const battleCell = currentBattleEntry.cell;
    const side = bakuganCard.owner === 'player' ? 1 : -1;
    bakuganCard.fieldModel.position.set(battleCell.x, PORTAL_CARD_Y, battleCell.z + side * BATTLE_MONSTER_OFFSET);
    sprite.scale.x = sprite.scale.y * (texture.image.width / texture.image.height);
    sprite.scale.x *= BATTLE_MONSTER_SCALE;
    sprite.scale.y *= BATTLE_MONSTER_SCALE;
    sprite.position.y *= BATTLE_MONSTER_SCALE;
    sprite.material.map = texture;
    sprite.material.needsUpdate = true;
    addBattleAura(bakuganCard);
  });
  await animateMaterialOpacity(materials, materials.map(() => 0), originalOpacities, 280);
}

const hiddenSphereMaterialStates = [];

function hideOtherSphereBakugans() {
  if (hiddenSphereMaterialStates.length) return;
  for (const entry of boardPortals) {
    if (entry === currentBattleEntry) continue;
    for (const bakuganCard of entry.bakugan) {
      bakuganCard.fieldModel?.traverse(object => {
        if (!object.isSprite || !object.material) return;
        const material = object.material;
        hiddenSphereMaterialStates.push({
          material,
          opacity: material.opacity,
          transparent: material.transparent,
          depthWrite: material.depthWrite
        });
        material.transparent = true;
        material.opacity = 0;
        material.depthWrite = false;
        material.needsUpdate = true;
      });
    }
  }
}

function restoreOtherSphereBakugans() {
  for (const state of hiddenSphereMaterialStates) {
    state.material.opacity = state.opacity;
    state.material.transparent = state.transparent;
    state.material.depthWrite = state.depthWrite;
    state.material.needsUpdate = true;
  }
  hiddenSphereMaterialStates.length = 0;
}

function loadBakuganChoiceImage(image, placeholder, bakuganCard) {
  loadBakuganSpriteMap()
    .then(async spriteMap => {
      const artwork = image.parentElement;
      if (!artwork?.isConnected) return;
      const sprite = spriteMap.bakugan[bakuganSpriteKey(bakuganCard.name)]?.[
        bakuganCard.attribute.toLocaleLowerCase('en').replace(/[^a-z]/g, '')
      ];
      if (!sprite) throw new Error(`No existe sprite para ${bakuganCard.name} (${bakuganCard.attribute}).`);
      const sheetGrid = spriteMap.sheets?.[sprite.sheet] || spriteMap;
      const sheet = await loadBakuganChoiceSpriteSheet(sprite.sheet);
      const column = (sprite.cell - 1) % sheetGrid.columns;
      const row = Math.floor((sprite.cell - 1) / sheetGrid.columns);
      const bounds = artwork.getBoundingClientRect();
      const sourceCellWidth = sheet.naturalWidth / sheetGrid.columns;
      const sourceCellHeight = sheet.naturalHeight / sheetGrid.rows;
      const scale = bounds.width / sourceCellWidth;
      const displayedCellHeight = sourceCellHeight * scale;
      const atlasWidth = sheet.naturalWidth * scale;
      const atlasHeight = sheet.naturalHeight * scale;
      const verticalOffset = (bounds.height - displayedCellHeight) / 2 - row * displayedCellHeight;
      artwork.style.backgroundImage = `url("${sheet.src}")`;
      artwork.style.backgroundRepeat = 'no-repeat';
      artwork.style.backgroundSize = `${atlasWidth}px ${atlasHeight}px`;
      artwork.style.backgroundPosition = `${-column * bounds.width}px ${verticalOffset}px`;
      artwork.style.filter = 'drop-shadow(0 2px 6px #0009)';
      image.hidden = true;
      placeholder.hidden = true;
    })
    .catch(error => {
      if (!placeholder.isConnected) return;
      console.error(`No se pudo cargar el sprite de ${bakuganCard.name} (${bakuganCard.attribute}).`, error);
      placeholder.textContent = 'Imagen no disponible';
    });
}

// ============================================================
// ESCENA, CÁMARA E ILUMINACIÓN
// ============================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050914);
scene.fog = new THREE.Fog(0x050914, 26, 95);

const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 180);
camera.position.set(0, 6.2, 26.5);
const cameraTarget = new THREE.Vector3(0, 4.45, 19.0);
const reviewCameraPosition = new THREE.Vector3();
const reviewCameraTarget = new THREE.Vector3();
let reviewCameraSaved = false;
const brawlPenaltyCameraPosition = new THREE.Vector3();
const brawlPenaltyCameraTarget = new THREE.Vector3();
let brawlPenaltyAnimation = null;
const isCompactViewport = innerWidth <= 600;
camera.fov = isCompactViewport ? 68 : 58;
camera.updateProjectionMatrix();
camera.lookAt(cameraTarget);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false,
  stencil: false,
  precision: 'mediump'
});
function getRenderPixelRatio() {
  return .65;
}
renderer.setPixelRatio(getRenderPixelRatio());
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x9ecfff, 0x101525, 2.15));
const keyLight = new THREE.DirectionalLight(0xfff4dc, 3.2);
keyLight.position.set(-7, 13, 8);
keyLight.castShadow = false;
scene.add(keyLight);

const mats = {
  platform: new THREE.MeshLambertMaterial({ color: 0x172a45 }),
  darkMetal: new THREE.MeshLambertMaterial({ color: 0x0b1425 }),
  cyan: new THREE.MeshLambertMaterial({ color: 0x39ddff, emissive: 0x08789a }),
  red: new THREE.MeshLambertMaterial({ color: 0xd9203e, emissive: 0x36020b }),
  redBright: new THREE.MeshLambertMaterial({ color: 0xff344d, emissive: 0x8a0618 }),
  gold: new THREE.MeshLambertMaterial({ color: 0xffc75e, emissive: 0x59320b }),
  white: new THREE.MeshLambertMaterial({ color: 0xdbeeff }),
  black: new THREE.MeshLambertMaterial({ color: 0x101725 }),
  coat: new THREE.MeshLambertMaterial({ color: 0xeaf0f8 }),
  navy: new THREE.MeshLambertMaterial({ color: 0x142440 }),
  blond: new THREE.MeshLambertMaterial({ color: 0xe7b83f }),
  enemyBlack: new THREE.MeshLambertMaterial({ color: 0x080b12 }),
  violet: new THREE.MeshLambertMaterial({ color: 0x8c55e8, emissive: 0x251044 })
};

const boxGeometryCache = new Map();
const sphereGeometryCache = new Map();

function box(parent, size, material, pos, opts = {}) {
  const key = size.join(',');
  let geometry = boxGeometryCache.get(key);
  if (!geometry) {
    geometry = new THREE.BoxGeometry(...size);
    boxGeometryCache.set(key, geometry);
  }
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...pos);
  mesh.castShadow = opts.castShadow ?? true;
  mesh.receiveShadow = opts.receiveShadow ?? true;
  if (opts.rotation) mesh.rotation.set(...opts.rotation);
  parent.add(mesh);
  return mesh;
}
function sphere(parent, radius, material, pos, segments = 20) {
  const detail = Math.max(6, Math.floor(segments * .45));
  const verticalSegments = Math.max(6, Math.floor(detail * .7));
  const key = `${radius}:${detail}:${verticalSegments}`;
  let geometry = sphereGeometryCache.get(key);
  if (!geometry) {
    geometry = new THREE.SphereGeometry(radius, detail, verticalSegments);
    sphereGeometryCache.set(key, geometry);
  }
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...pos);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

// ============================================================
// ESTRELLAS Y PLATAFORMAS FLOTANTES
// ============================================================
const introDecorations = [];
function setIntroDecorationsVisible(visible) {
  for (const decoration of introDecorations) decoration.visible = visible;
}

const starPositions = [];
for (let i = 0; i < 96; i++) {
  starPositions.push((Math.random() - .5) * 125, -9 + Math.random() * 65, -42 + Math.random() * 95);
}
const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
const backgroundStars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0x9bc9ff, size: .12, sizeAttenuation: true }));
scene.add(backgroundStars);
introDecorations.push(backgroundStars);

function addPlatformUnderside(parent, width, depth, z) {
  box(parent, [width * .62, 1.1, depth * .62], mats.darkMetal, [0, -0.82, z], { castShadow: false });
  for (const sx of [-1, 1]) {
    const shard = new THREE.Mesh(new THREE.ConeGeometry(.42, 1.6, 5), mats.darkMetal);
    shard.position.set(sx * width * .28, -1.5, z - depth * .22);
    shard.rotation.z = Math.PI + sx * .18;
    parent.add(shard);
  }
}

// Plataforma del entrenador: elevada y separada del campo principal.
const TRAINER_PLATFORM_Y = 3.0;
const TRAINER_PLATFORM_Z = 19.0;
const OPPONENT_PLATFORM_X = 0;
const OPPONENT_PLATFORM_Z = -19.0;
const OPPONENT_START_Z = OPPONENT_PLATFORM_Z + 1.6;
const trainerPlatform = new THREE.Group();
trainerPlatform.position.set(0, TRAINER_PLATFORM_Y, TRAINER_PLATFORM_Z);
scene.add(trainerPlatform);
const trainerPlatformDetails = new THREE.Group();
trainerPlatform.add(trainerPlatformDetails);
introDecorations.push(trainerPlatformDetails);
box(trainerPlatform, [4.25, .55, 4.25], mats.platform, [0, -.28, 0]);
box(trainerPlatformDetails, [4.32, .09, 4.32], mats.cyan, [0, -.02, 0], { castShadow: false });
box(trainerPlatformDetails, [4.05, .07, 4.05], mats.platform, [0, .045, 0], { castShadow: false });
addPlatformUnderside(trainerPlatformDetails, 4.25, 4.25, 0);
// Barras laterales de protección para evitar que el entrenador caiga.
for (const xEdge of [-1.92, 1.92]) {
  for (const zEdge of [-1.82, 1.82]) {
    box(trainerPlatform, [.13, .76, .13], mats.darkMetal, [xEdge, .43, zEdge]);
  }
  box(trainerPlatform, [.11, .11, 3.72], mats.cyan, [xEdge, .43, 0], { castShadow: false });
  box(trainerPlatform, [.11, .11, 3.72], mats.cyan, [xEdge, .79, 0], { castShadow: false });
}

const opponentPlatform = new THREE.Group();
opponentPlatform.position.set(OPPONENT_PLATFORM_X, TRAINER_PLATFORM_Y, OPPONENT_PLATFORM_Z);
scene.add(opponentPlatform);
const opponentPlatformDetails = new THREE.Group();
opponentPlatform.add(opponentPlatformDetails);
introDecorations.push(opponentPlatformDetails);
box(opponentPlatform, [4.25, .55, 4.25], mats.darkMetal, [0, -.28, 0]);
box(opponentPlatformDetails, [4.32, .09, 4.32], mats.violet, [0, -.02, 0], { castShadow: false });
box(opponentPlatformDetails, [4.05, .07, 4.05], mats.darkMetal, [0, .045, 0], { castShadow: false });
addPlatformUnderside(opponentPlatformDetails, 4.25, 4.25, 0);
for (const xEdge of [-1.92, 1.92]) {
  for (const zEdge of [-1.82, 1.82]) {
    box(opponentPlatform, [.13, .76, .13], mats.darkMetal, [xEdge, .43, zEdge]);
  }
  box(opponentPlatform, [.11, .11, 3.72], mats.violet, [xEdge, .43, 0], { castShadow: false });
  box(opponentPlatform, [.11, .11, 3.72], mats.violet, [xEdge, .79, 0], { castShadow: false });
}

// Suelo amplio debajo de la arena para que el campo no parezca suspendido en el vacío.
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshLambertMaterial({ color: 0x060b15 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -.275;
ground.receiveShadow = true;
scene.add(ground);

// Campo de batalla circular, al nivel del suelo y más amplio que la cuadrícula 3×3.
const FIELD_CENTER_Z = -4.45;
const FIELD_RADIUS = 8.6;
const FIELD_MIN_X = -FIELD_RADIUS;
const FIELD_MAX_X = FIELD_RADIUS;
const FIELD_NEAR_Z = FIELD_CENTER_Z + FIELD_RADIUS;
const FIELD_FAR_Z = FIELD_CENTER_Z - FIELD_RADIUS;
const field = new THREE.Group();
field.position.z = FIELD_CENTER_Z;
scene.add(field);
const fieldDisk = new THREE.Mesh(
  new THREE.CylinderGeometry(FIELD_RADIUS, FIELD_RADIUS, .35, 40),
  mats.platform
);
fieldDisk.position.y = -.09;
fieldDisk.castShadow = true;
fieldDisk.receiveShadow = true;
field.add(fieldDisk);
const fieldRim = new THREE.Mesh(
  new THREE.TorusGeometry(FIELD_RADIUS - .04, .065, 8, 48),
  mats.cyan
);
fieldRim.rotation.x = Math.PI / 2;
fieldRim.position.y = .035;
field.add(fieldRim);
const fieldInnerRing = new THREE.Mesh(
  new THREE.TorusGeometry(FIELD_RADIUS - .48, .018, 5, 48),
  mats.darkMetal
);
fieldInnerRing.rotation.x = Math.PI / 2;
fieldInnerRing.position.y = .09;
field.add(fieldInnerRing);

const cellXs = [-3, 0, 3];
const cellZs = [0, -4, -8];
const cells = [];
const cellMeshes = [];
const cellBaseMaterials = [];
const edgeMat = new THREE.MeshLambertMaterial({ color: 0x3cdfff, emissive: 0x075f80, emissiveIntensity: .9 });
const horizontalEdges = new THREE.InstancedMesh(new THREE.BoxGeometry(2.72, .025, .035), edgeMat, 18);
const verticalEdges = new THREE.InstancedMesh(new THREE.BoxGeometry(.035, .025, 3.68), edgeMat, 18);
const edgeTransform = new THREE.Object3D();
let horizontalEdgeIndex = 0;
let verticalEdgeIndex = 0;
for (let row = 0; row < 3; row++) {
  for (let col = 0; col < 3; col++) {
    const cx = cellXs[col], cz = cellZs[row];
    const baseMat = new THREE.MeshLambertMaterial({ color: (row + col) % 2 ? 0x1a3150 : 0x203a5b, emissive: 0x05223d, emissiveIntensity: .42 });
    const tile = box(scene, [2.88, .085, 3.83], baseMat, [cx, .025, cz], { castShadow: false, receiveShadow: true });
    tile.userData.cellIndex = cells.length;
    // Pequeños bordes que hacen legibles los nueve espacios.
    for (const zOffset of [-1.84, 1.84]) {
      edgeTransform.position.set(cx, .082, cz + zOffset);
      edgeTransform.updateMatrix();
      horizontalEdges.setMatrixAt(horizontalEdgeIndex++, edgeTransform.matrix);
    }
    for (const xOffset of [-1.38, 1.38]) {
      edgeTransform.position.set(cx + xOffset, .082, cz);
      edgeTransform.updateMatrix();
      verticalEdges.setMatrixAt(verticalEdgeIndex++, edgeTransform.matrix);
    }
    cells.push({ x: cx, z: cz, row, col, tile });
    cellMeshes.push(tile);
    cellBaseMaterials.push(baseMat);
  }
}
horizontalEdges.instanceMatrix.needsUpdate = true;
verticalEdges.instanceMatrix.needsUpdate = true;
horizontalEdges.computeBoundingSphere();
verticalEdges.computeBoundingSphere();
horizontalEdges.castShadow = verticalEdges.castShadow = false;
horizontalEdges.receiveShadow = verticalEdges.receiveShadow = false;
scene.add(horizontalEdges, verticalEdges);

// Marcas brillantes en la parte frontal del campo.
const beacons = new THREE.InstancedMesh(new THREE.CylinderGeometry(.09, .18, .26, 6), mats.gold, 3);
for (let index = 0; index < 3; index++) {
  edgeTransform.position.set((index - 1) * 3, .18, 1.85);
  edgeTransform.updateMatrix();
  beacons.setMatrixAt(index, edgeTransform.matrix);
}
beacons.instanceMatrix.needsUpdate = true;
beacons.computeBoundingSphere();
scene.add(beacons);
introDecorations.push(beacons);

// ============================================================
// ENTRENADOR BAKUGAN, MODELO ESTILIZADO DE BAJO POLIGONAJE
// ============================================================
const trainer = new THREE.Group();
trainer.position.set(0, TRAINER_PLATFORM_Y + .08, TRAINER_PLATFORM_Z + .12);
scene.add(trainer);
// Piernas y botas.
box(trainer, [.27, .72, .34], mats.black, [-.22, .42, 0]);
box(trainer, [.27, .72, .34], mats.black, [.22, .42, 0]);
box(trainer, [.36, .18, .52], mats.redBright, [-.22, .09, -.07]);
box(trainer, [.36, .18, .52], mats.redBright, [.22, .09, -.07]);
// Torso, chaqueta y detalles.
box(trainer, [.83, .94, .42], mats.red, [0, 1.18, 0]);
box(trainer, [.23, .88, .46], mats.white, [0, 1.17, -.02], { castShadow: false });
box(trainer, [.9, .18, .47], mats.darkMetal, [0, 1.53, 0]);
// Brazos extendidos ligeramente.
const armL = box(trainer, [.24, .76, .28], mats.redBright, [-.57, 1.22, -.02]); armL.rotation.z = -.28;
const armR = box(trainer, [.24, .76, .28], mats.redBright, [.57, 1.22, -.02]); armR.rotation.z = .28;
sphere(trainer, .13, mats.white, [-.57, .81, -.02], 14);
sphere(trainer, .13, mats.white, [.57, .81, -.02], 14);
// Cuello, cabeza, cabello y visera.
box(trainer, [.25, .22, .26], mats.white, [0, 1.76, 0]);
sphere(trainer, .39, mats.white, [0, 2.12, 0], 18);
sphere(trainer, .4, mats.black, [0, 2.32, .02], 16);
box(trainer, [.76, .15, .48], mats.black, [0, 2.27, -.04]);
box(trainer, [.72, .12, .12], mats.cyan, [0, 2.17, -.29], { castShadow: false });
// Un símbolo en el pecho.
const trainerBadge = new THREE.Mesh(new THREE.TorusGeometry(.16, .035, 7, 18), mats.gold);
trainerBadge.position.set(0, 1.19, -.24);
trainer.add(trainerBadge);

// Rival original: cabello rubio, lentes triangulares, bata clara y ropa oscura.
const opponentTrainer = new THREE.Group();
opponentTrainer.position.set(OPPONENT_PLATFORM_X, TRAINER_PLATFORM_Y + .08, OPPONENT_PLATFORM_Z + .12);
opponentTrainer.rotation.y = Math.PI;
scene.add(opponentTrainer);
box(opponentTrainer, [.3, .76, .34], mats.navy, [-.22, .4, 0]);
box(opponentTrainer, [.3, .76, .34], mats.navy, [.22, .4, 0]);
box(opponentTrainer, [.36, .16, .48], mats.black, [-.22, .08, -.04]);
box(opponentTrainer, [.36, .16, .48], mats.black, [.22, .08, -.04]);
box(opponentTrainer, [.62, 1.0, .38], mats.black, [0, .99, -.08]);
box(opponentTrainer, [.98, 1.38, .32], mats.coat, [0, .88, .1]);
for (const side of [-1, 1]) {
  box(opponentTrainer, [.25, 1.28, .14], mats.coat, [side * .34, .9, -.17]);
  box(opponentTrainer, [.25, .78, .3], mats.coat, [side * .6, 1.15, -.02]).rotation.z = -side * .08;
  box(opponentTrainer, [.24, .65, .18], mats.coat, [side * .32, .39, .2]);
}
box(opponentTrainer, [.26, .2, .22], mats.white, [0, 1.68, -.02]);
sphere(opponentTrainer, .34, mats.white, [0, 2.04, 0], 18);
const opponentHair = sphere(opponentTrainer, .38, mats.blond, [0, 2.25, .015], 18);
opponentHair.scale.set(1.05, .8, 1);
for (const side of [-1, 0, 1]) {
  const fringe = new THREE.Mesh(new THREE.ConeGeometry(.15, .38, 5), mats.blond);
  fringe.position.set(side * .18, 2.1, -.25);
  fringe.rotation.x = -.3;
  opponentTrainer.add(fringe);
}
function addTriangularLens(centerX) {
  const shape = new THREE.Shape();
  shape.moveTo(centerX - .17, 2.18);
  shape.lineTo(centerX + .17, 2.18);
  shape.lineTo(centerX, 1.94);
  shape.closePath();
  const lens = new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    new THREE.MeshBasicMaterial({ color: 0x080b12, transparent: true, opacity: .8, side: THREE.DoubleSide })
  );
  lens.position.z = -.325;
  opponentTrainer.add(lens);
  const outline = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(centerX - .17, 2.18, -.34),
      new THREE.Vector3(centerX + .17, 2.18, -.34),
      new THREE.Vector3(centerX, 1.94, -.34)
    ]),
    new THREE.LineBasicMaterial({ color: 0x05070c })
  );
  opponentTrainer.add(outline);
}
addTriangularLens(-.18);
addTriangularLens(.18);
box(opponentTrainer, [.12, .035, .035], mats.black, [0, 2.12, -.35], { castShadow: false });

// ============================================================
// BAKUGAN CERRADO Y FORMA ABIERTA
// ============================================================
const startZ = TRAINER_PLATFORM_Z + 1.6;
const START_HEIGHT = TRAINER_PLATFORM_Y + .63;
const FIELD_SURFACE_Y = .63;
const BALL_RADIUS = .48;
const BALL_EDGE_SUPPORT = BALL_RADIUS * .8;
const MAX_LAUNCH_DISTANCE = 23.5;
const PATCH_ANGLE = .62;
const PATCH_CONTACT_RADIUS = BALL_RADIUS * Math.sin(PATCH_ANGLE);
const PORTAL_CARD_Y = .12;
const PORTAL_FACE_Y = .105;
const BRAWL_CARD_HOLD_DURATION = .3;
const BRAWL_CARD_FADE_DURATION = .9;
const PORTAL_FACE_HALF_WIDTH = .89;
const PORTAL_FACE_HALF_DEPTH = 1.185;
const bakugan = new THREE.Group();
scene.add(bakugan);
const ball = sphere(bakugan, BALL_RADIUS, mats.redBright, [0, 0, 0], 36);
const patchMaterial = new THREE.MeshLambertMaterial({ color: 0x650516, emissive: 0x1d0005 });
const bottomPatch = new THREE.Mesh(
  new THREE.SphereGeometry(BALL_RADIUS + .004, 16, 10, 0, Math.PI * 2, Math.PI - PATCH_ANGLE, PATCH_ANGLE),
  patchMaterial
);
bottomPatch.castShadow = true;
bakugan.add(bottomPatch);
const topPatch = new THREE.Mesh(
  new THREE.SphereGeometry(BALL_RADIUS + .004, 16, 10, 0, Math.PI * 2, 0, PATCH_ANGLE),
  new THREE.MeshLambertMaterial({ color: 0xf5f7ff, emissive: 0x777d8a })
);
topPatch.castShadow = true;
topPatch.visible = false;
bakugan.add(topPatch);
bakugan.position.set(0, START_HEIGHT, startZ);

const opponentBakugan = new THREE.Group();
scene.add(opponentBakugan);
const opponentBall = sphere(opponentBakugan, BALL_RADIUS, mats.enemyBlack, [0, 0, 0], 36);
const opponentPatch = new THREE.Mesh(
  new THREE.SphereGeometry(BALL_RADIUS + .004, 16, 10, 0, Math.PI * 2, Math.PI - PATCH_ANGLE, PATCH_ANGLE),
  new THREE.MeshLambertMaterial({ color: 0x310a19, emissive: 0x17020a })
);
opponentPatch.castShadow = true;
opponentBakugan.add(opponentPatch);
const opponentTopPatch = new THREE.Mesh(
  new THREE.SphereGeometry(BALL_RADIUS + .004, 16, 10, 0, Math.PI * 2, 0, PATCH_ANGLE),
  new THREE.MeshLambertMaterial({ color: 0xf5f7ff, emissive: 0x777d8a })
);
opponentTopPatch.castShadow = true;
opponentTopPatch.visible = false;
opponentBakugan.add(opponentTopPatch);
opponentBakugan.position.set(OPPONENT_PLATFORM_X, START_HEIGHT, OPPONENT_START_Z);

const openedBakugan = new THREE.Group();
scene.add(openedBakugan);
const openedBakuganSprite = new THREE.Sprite(new THREE.SpriteMaterial({
  transparent: true,
  alphaTest: .02,
  depthWrite: false
}));
openedBakuganSprite.position.y = .86;
openedBakuganSprite.scale.set(1.72, 1.72, 1);
openedBakugan.add(openedBakuganSprite);
openedBakugan.visible = false;

const openedOpponentBakugan = new THREE.Group();
scene.add(openedOpponentBakugan);
const openedOpponentBakuganSprite = new THREE.Sprite(new THREE.SpriteMaterial({
  transparent: true,
  alphaTest: .02,
  depthWrite: false
}));
openedOpponentBakuganSprite.position.y = .86;
openedOpponentBakuganSprite.scale.set(1.72, 1.72, 1);
openedOpponentBakugan.add(openedOpponentBakuganSprite);
openedOpponentBakugan.visible = false;

// ============================================================
// CARTA PORTAL, SE COLOCA EN UNO DE LOS NUEVE ESPACIOS
// ============================================================
const portalReviewMarkerGeometry = new THREE.ConeGeometry(.34, .62, 3);
const portalReviewMarkerMaterial = new THREE.MeshBasicMaterial({
  color: 0x28aaff,
  side: THREE.DoubleSide,
  transparent: true,
  opacity: .96,
  depthWrite: false
});
const portalCard = new THREE.Group();
box(portalCard, [1.95, .13, 2.7], mats.darkMetal, [0, 0, 0]);
const cardTexture = new THREE.TextureLoader().load(
  new URL('./carta_anime_aliado.png', import.meta.url).href,
  undefined,
  undefined,
  error => console.error('No se pudo cargar carta_anime_aliado.png.', error)
);
cardTexture.colorSpace = THREE.SRGBColorSpace;
const brawlTexture = new THREE.TextureLoader().load(
  new URL('./carta_anime_brawl.png', import.meta.url).href,
  texture => {
    texture.colorSpace = THREE.SRGBColorSpace;
    brawlTextureReady = true;
    if (battleCardShowing) showBrawlCard(true);
  },
  undefined,
  error => console.error('No se pudo cargar carta_anime_brawl.png.', error)
);
const cardImage = new THREE.Mesh(
  new THREE.PlaneGeometry(1.78, 2.37),
  new THREE.MeshBasicMaterial({ map: cardTexture, side: THREE.DoubleSide })
);
cardImage.name = 'portalCardImage';
cardImage.rotation.x = -Math.PI / 2;
cardImage.position.set(0, PORTAL_FACE_Y, 0);
portalCard.add(cardImage);
for (const xx of [-.88, .88]) box(portalCard, [.045, .045, 2.55], mats.cyan, [xx, .105, 0], { castShadow: false });
for (const zz of [-1.25, 1.25]) box(portalCard, [1.8, .045, .045], mats.cyan, [0, .105, zz], { castShadow: false });
portalCard.visible = false;
scene.add(portalCard);

const opponentPortalCard = new THREE.Group();
box(opponentPortalCard, [1.95, .13, 2.7], mats.darkMetal, [0, 0, 0]);
const opponentCardTexture = new THREE.TextureLoader().load(
  new URL('./carta_anime_enemigo.png', import.meta.url).href,
  undefined,
  undefined,
  error => console.error('No se pudo cargar carta_anime_enemigo.png.', error)
);
opponentCardTexture.colorSpace = THREE.SRGBColorSpace;
const opponentCardImage = new THREE.Mesh(
  new THREE.PlaneGeometry(1.78, 2.37),
  new THREE.MeshBasicMaterial({ map: opponentCardTexture, side: THREE.DoubleSide })
);
opponentCardImage.name = 'portalCardImage';
opponentCardImage.rotation.x = -Math.PI / 2;
opponentCardImage.position.set(0, PORTAL_FACE_Y, 0);
opponentPortalCard.add(opponentCardImage);
for (const xx of [-.88, .88]) box(opponentPortalCard, [.045, .045, 2.55], mats.violet, [xx, .105, 0], { castShadow: false });
for (const zz of [-1.25, 1.25]) box(opponentPortalCard, [1.8, .045, .045], mats.violet, [0, .105, zz], { castShadow: false });
opponentPortalCard.visible = false;
scene.add(opponentPortalCard);

// Retícula de apuntado y guía de trayectoria.
const aimMarker = new THREE.Group();
const aimRing = new THREE.Mesh(new THREE.TorusGeometry(.52, .035, 6, 18), mats.cyan);
aimRing.rotation.x = Math.PI / 2;
aimMarker.add(aimRing);
const aimCenter = new THREE.Mesh(new THREE.CircleGeometry(.12, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9, side: THREE.DoubleSide }));
aimCenter.rotation.x = -Math.PI / 2;
aimCenter.position.y = .015;
aimMarker.add(aimCenter);
const aimBeam = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, 1.2, 6), new THREE.MeshBasicMaterial({ color: 0x4ce7ff, transparent: true, opacity: .5 }));
aimBeam.position.y = .58;
aimMarker.add(aimBeam);
aimMarker.position.set(0, .1, -3.5);
aimMarker.visible = false;
scene.add(aimMarker);
const aimLineGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, .65, startZ), new THREE.Vector3(0, .13, -3.5)]);
const aimLine = new THREE.Line(aimLineGeometry, new THREE.LineDashedMaterial({ color: 0x8aefff, dashSize: .22, gapSize: .15, transparent: true, opacity: .78 }));
aimLine.computeLineDistances();
aimLine.frustumCulled = false;
aimLine.visible = false;
scene.add(aimLine);

// ============================================================
// ESTADO DEL JUEGO Y ELEMENTOS DE INTERFAZ
// ============================================================
const $ = (selector) => document.querySelector(selector);
const statusText = $('#status');
const opponentStatusText = $('#opponentStatus');
const playerBrawlFaultCountText = $('#playerBrawlFaultCount');
const rivalBrawlFaultCountText = $('#rivalBrawlFaultCount');
const progressBar = $('#progressBar');
const helpTitle = $('#helpTitle');
const helpText = $('#helpText');
const startScreen = $('#startScreen');
const resultScreen = $('#resultScreen');
const powerPanel = $('#powerPanel');
const powerBar = $('#powerBar');
const powerNumber = $('#powerNumber');
const brawlBanner = $('#brawlBanner');
const runControls = $('#runControls');
const teamFile = $('#teamFile');
const teamLoadStatus = $('#teamLoadStatus');
const startButton = $('#startButton');
const phaseScreen = $('#phaseScreen');
const phaseTag = $('#phaseTag');
const phaseTitle = $('#phaseTitle');
const phaseDescription = $('#phaseDescription');
const phaseChoices = $('#phaseChoices');
const phaseStatus = $('#phaseStatus');
const reviewPortalsButton = $('#reviewPortalsButton');
const brawlPenaltyIntroScreen = $('#brawlPenaltyIntroScreen');
const brawlPenaltyIntroOwner = $('#brawlPenaltyIntroOwner');
const portalDetailsScreen = $('#portalDetailsScreen');
const portalDetailsClose = $('#portalDetailsClose');
const brawlPenaltyPortalActions = $('#brawlPenaltyPortalActions');
const brawlPenaltyChooseButton = $('#brawlPenaltyChooseButton');
const brawlPenaltyChooseAnotherButton = $('#brawlPenaltyChooseAnotherButton');
const portalDetailName = $('#portalDetailName');
const portalDetailTier = $('#portalDetailTier');
let portalDetailImage = $('#portalDetailImage');
const portalDetailImageStatus = $('#portalDetailImageStatus');
const portalDetailEffect = $('#portalDetailEffect');
const portalDetailPowerValues = $('#portalDetailPowerValues');
const portalDetailsStatus = $('#portalDetailsStatus');
const battleScreen = $('#battleScreen');
const battlePanel = battleScreen.querySelector('.battlePanel');
const battleCardImage = $('#battleCardImage');
const battleTag = $('#battleTag');
const battleHeader = battleScreen.querySelector('.battleHeader');
const defaultBattleCardImageSrc = battleCardImage.getAttribute('src');
const battleTitle = $('#battleTitle');
const battleDescription = $('#battleDescription');
const abilityConfirmSlot = $('#abilityConfirmSlot');
const battleDetails = $('#battleDetails');
const trapChoicePanel = $('#trapChoicePanel');
const trapChoiceImage = $('#trapChoiceImage');
const trapChoiceName = $('#trapChoiceName');
const trapChoiceDescription = $('#trapChoiceDescription');
const trapChoiceAttributes = $('#trapChoiceAttributes');
const trapActivationAnimation = $('#trapActivationAnimation');
const trapActivationImage = $('#trapActivationImage');
const battleChoices = $('#battleChoices');
const abilityCardTooltip = $('#abilityCardTooltip');
const battleStatus = $('#battleStatus');
const coinFlipOverlay = $('#coinFlipOverlay');
const coinFlipAnnouncement = $('#coinFlipAnnouncement');
const coinRerollPrompt = $('#coinRerollPrompt');
const coinFlipActions = $('#coinFlipActions');
const coinFlipCoin = $('#coinFlipCoin');
const coinFlipDisc = $('#coinFlipDisc');
const coinHeadsFace = $('#coinHeadsFace');
const coinTailsFace = $('#coinTailsFace');
const battleParticipantCards = $('#battleParticipantCards');
const playerBattleCard = $('#playerBattleCard');
const rivalBattleCard = $('#rivalBattleCard');
const playerBattleTrap = $('#playerBattleTrap');
const rivalBattleTrap = $('#rivalBattleTrap');
const playerScoreText = $('#playerScore');
const rivalScoreText = $('#rivalScore');
const pileStatus = $('#pileStatus');

const portalColors = ['bronze', 'silver', 'gold'];
const portalColorLabels = { bronze: 'bronce', silver: 'plata', gold: 'oro' };
const portalPrintedGPowerSwapCards = new Set([
  'G-Power Exchange',
  'Fire Reflection',
  'G-Power Swap',
  'Windy Beach',
  'Dark Reflection',
  'Transfer Air',
  'Hazard Field',
  'Forth and Back',
  'Fire Switch',
  'Water Switch',
  'Land Switch',
  'Bright Switch',
  'Wind Switch'
]);
const portalPowerAttributes = [
  { key: 'pyrus', label: 'Pyrus' },
  { key: 'aquos', label: 'Aquos' },
  { key: 'subterra', label: 'Subterra' },
  { key: 'haos', label: 'Haos' },
  { key: 'darkus', label: 'Darkus' },
  { key: 'ventus', label: 'Ventus' }
];
const abilityColors = ['red', 'green', 'blue'];
const attributes = ['Pyrus', 'Aquos', 'Subterra', 'Ventus', 'Darkus', 'Haos'];
const attributeMaterials = {
  pyrus: [0xd92d2d, 0x46070a],
  aquos: [0x2878d0, 0x071d43],
  subterra: [0x9b6737, 0x321c0a],
  haos: [0xe8edf5, 0x656c77],
  darkus: [0x292332, 0x09070d],
  ventus: [0x3c9b50, 0x0b3011]
};
const battleAuraColors = {
  pyrus: 0xff493d,
  aquos: 0x42b7ff,
  subterra: 0xd8954c,
  haos: 0xf2f4ff,
  darkus: 0x9b5bff,
  ventus: 0x61e879
};
const abilityEffectRequests = new Map();
const portalEffectRequests = new Map();
const bakuganMiniatureRequests = new Map();
let coinSheetRequest = null;
let coinRoundResolver = null;
let coinPointerId = null;
let coinPointerOffset = { x: 0, y: 0 };
let coinRotationDegrees = 0;
let coinFlipInProgress = false;
let loadedTeam = null;
let teamFileLoadGeneration = 0;
let opponentDeckFolder = '../deck_oponente/';
let bakuganChoicePreloadGeneration = 0;
let playerDeck = null;
let rivalDeck = null;
let playerPiles = null;
let rivalPiles = null;
let currentPlayerPortal = null;
let currentRivalPortal = null;
let currentTargetPortal = null;
let currentRivalTargetPortal = null;
let currentPlayerBakugan = null;
let currentRivalBakugan = null;
let currentBattleEntry = null;
let playerPortalPlacement = null;
let rivalPortalPlacement = null;
let boardPortals = [];
let opponentIntentionalMiss = false;
let playerLandingHandled = false;
let opponentLandingHandled = false;
let brawlFaultCounts = { player: 0, rival: 0 };
let pendingBrawlPenalties = [];
let brawlPenaltyResolutionPromise = null;
let currentPlayerAbilities = [];
let currentRivalAbilities = [];
let battleTrapAttributeChanges = new Map();
let battleNoAttributeBakugan = new Set();
let usedPortalRerollUsage = {
  player: { coin: 0, card: 0 },
  rival: { coin: 0, card: 0 }
};
let launchTurnCount = { player: 0, rival: 0 };
let standingBakuganSequence = { player: 0, rival: 0 };
let launchTurnState = { player: null, rival: null };
let turnOrder = ['player', 'rival'];
let activeTurnIndex = 0;
let turnDirection = 1;
let roundOpeningOwner = 'player';
let roundThrowIndex = 0;
let currentRoundThrowOwner = null;
let pendingRoundThrowAfterBattle = null;

function nextTurnOwner(owner) {
  const index = turnOrder.indexOf(owner);
  const baseIndex = index >= 0 ? index : activeTurnIndex;
  if (!turnOrder.length) return owner;
  activeTurnIndex = (baseIndex + turnDirection + turnOrder.length) % turnOrder.length;
  return turnOrder[activeTurnIndex];
}

function reverseTurnDirection() {
  turnDirection *= -1;
}

function routeToNextTurn(owner) {
  if (greenTurnRestrictions[owner] > 0) greenTurnRestrictions[owner] -= 1;
  advanceRoundAfterLaunch(owner);
}

function roundThrowOwner(index = roundThrowIndex) {
  if (index === 0) return roundOpeningOwner;
  return roundOpeningOwner === 'player' ? 'rival' : 'player';
}

function beginPortalRound(owner) {
  roundOpeningOwner = owner;
  roundThrowIndex = 0;
  currentRoundThrowOwner = null;
  pendingRoundThrowAfterBattle = null;
  resetSceneForRound();
  camera.position.set(0, 16.5, 38);
  cameraTarget.set(0, 0, -1);
  camera.lookAt(cameraTarget);
  if (owner === 'rival') placeRivalPortal();
  showPortalChoice();
}

function startRoundThrow() {
  const owner = roundThrowOwner();
  currentRoundThrowOwner = owner;
  if (owner === 'player' && skippedTurns.player > 0) {
    skippedTurns.player -= 1;
    advanceRoundAfterLaunch('player');
  } else if (owner === 'player') {
    showBakuganChoice();
  } else {
    void beginOpponentTurn();
  }
}

function advanceRoundAfterLaunch(owner) {
  if (owner !== roundThrowOwner()) {
    console.warn(`Se intentó avanzar el turno de ${owner} cuando le corresponde a ${roundThrowOwner()}.`);
    return;
  }
  roundThrowIndex += 1;
  currentRoundThrowOwner = null;
  if (roundThrowIndex < 2) {
    startRoundThrow();
    return;
  }
  const nextOwner = riverValleyNextOwner
    || (roundOpeningOwner === 'player' ? 'rival' : 'player');
  riverValleyNextOwner = null;
  beginPortalRound(nextOwner);
}

let pendingLaunchCards = { player: [], rival: [] };
let cursedRollArmed = { player: false, rival: false };
let redLaunchUsage = { player: new Set(), rival: new Set() };
let darkStoneBattleNoEffects = false;
let playerTrapDecisionActive = false;
let battleTrapPortalReviewActive = false;
let playerBattlePower = 0;
let rivalBattlePower = 0;
let battleStartAbilityUnusedCounts = { player: 0, rival: 0 };
let battleStartUsedPortalCounts = { player: 0, rival: 0 };
let voidGroundFirstCoinResolved = { player: false, rival: false };
let comboBattleParticipants = { player: [], rival: [] };
let comboBattleActive = { player: false, rival: false };
let trappedArmed = { player: false, rival: false };
let bookOfPower2Active = { player: false, rival: false };
let powerLevels = { player: 0, rival: 0 };
let extraTurns = { player: 0, rival: 0 };
let skippedTurns = { player: 0, rival: 0 };
let stealthBattleOwners = { player: false, rival: false };
let lightSnapActive = { player: false, rival: false };
let wiredArmed = { player: false, rival: false };
let exoSwarmActive = { player: false, rival: false };
let greenPersistentEffects = {
  darknessTarget: { player: null, rival: null },
  darkus2: { player: false, rival: false },
  pyrus2: { player: false, rival: false },
  larsLion: { player: false, rival: false },
  brilliantNight: { player: false, rival: false },
  subTerra2: { player: false, rival: false },
  hercules: { player: false, rival: false }
};
let greenTurnRestrictions = { player: 0, rival: 0 };
let bluePersistentEffects = {
  gusBanAbilities: { player: false, rival: false },
  gusNoPortalBonus: { player: false, rival: false },
  cobrakusCoinReroll: { player: false, rival: false },
  similarCrush: { player: false, rival: false },
  oppositeCrush: { player: false, rival: false }
};
let blueIceOutSentCount = { player: 0, rival: 0 };
let blueCobrakusCoinUsed = { player: false, rival: false };
let subTerraBattleDeflected = { player: false, rival: false };

function ownerHasUsedAbility(owner, key) {
  return Boolean(pilesForOwner(owner)?.abilitiesUsed.some(card => portalEffectKey(card) === key));
}
let detectShrimpActive = { player: false, rival: false };
let battleInProgress = false;
let battleCardShowing = false;
let brawlTextureReady = false;
let brawlCardEntry = null;
let brawlFadeElapsed = 0;
let riverValleyNextOwner = null;
let portalDetailsRequest = 0;
let abilityTooltipRequest = 0;
let activeAbilityTooltipButton = null;

function normalizeAttribute(value) {
  const found = attributes.find(attribute => attribute.toLocaleLowerCase('en') === String(value || '').trim().toLocaleLowerCase('en'));
  return found || '';
}

function normalizeBakuganName(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/^(?:pyrus|aquos|subterra|haos|darkus|ventus)\s+/i, '')
    .toLocaleLowerCase('en')
    .replace(/[^a-z0-9]/g, '');
}

function normalizeBakuganCategories(entry) {
  const supplied = Array.isArray(entry?.categories)
    ? entry.categories
    : [entry?.category, entry?.type];
  const categories = [...new Set(supplied
    .filter(value => typeof value === 'string')
    .map(value => value.toLocaleLowerCase('en').replace(/[^a-z0-9]/g, ''))
    .filter(Boolean))];
  return categories.length ? categories : ['standard'];
}

function hasBakuganCategory(card, category) {
  return normalizeBakuganCategories(card).includes(category);
}

function hasEvolutionPhase(card) {
  const phase = card?.evolutionPhase ?? card?.['Fase de evolucion bakugan'];
  return Boolean(phase && (typeof phase !== 'object' || phase.active !== false));
}

const redLaunchCardKeys = new Set([
  'tryagain', 'doover', 'reroll', 'goforperfect', 'taketwo', 'practice',
  'moonlance', 'runoslauncher', 'turbinehelios', 'neodragonoidvortex',
  'hadesturbine', 'vortexpercival', 'raptorix', 'vortexdragonoid',
  'deathfromabove',
  'maruchosthrow',
  'predictablemuck', 'predictabledamp', 'predictablesmoke', 'predictablestink',
  'easyground', 'bolcanon', 'cursedroll', 'acesdoubleluck', 'darkstone',
  'deadlydraive7', 'alphapercivalcyclone', 'dualelfinrevolution', 'maxushelios',
  'rainbowportal', 'rainbowprism', 'riptide', 'hardrain', 'lightning',
  'stormynight', 'callofthehex', 'callofthedefenders', 'skullshogun',
  'bigandsolid', 'bigandmysterious', 'bigandwindy', 'bigandbright',
  'maruchosthrow', 'juliesthrow', 'runosthrow', 'dansthrow', 'meetingplace',
  'perfectaim', 'unexpectedguest', 'cleanslate', 'marionette', 'maruchoslauncher',
  'julieslauncher', 'stealin', 'combobattle', 'danslauncher', 'minefield',
  'brainwash', 'distraction', 'mirage', 'restock', 'takingyouwithme',
  'flamesoflight', 'hurricaneoffire', 'magmablast', 'darkfireblast',
  'watersnap', 'hottotouch', 'spiritsabre', 'windblade', 'waterblade',
  'fireblade', 'elico', 'zeonhylash', 'bookofpower2', 'earthquakestomp',
  'cleanthetable', 'supershake', 'clawsaurus', 'directattack', 'destroyevil',
  'waterhome', 'chargeoffire', 'helixdragonoid', 'streamshot', 'gaiashot',
  'stealthmove', 'trapped', 'bonusshot'
  , 'detectshrimp', 'sabator', 'powerofearth', 'doomwindstart',
  'stonerainstart', 'sunfirestart', 'lostjump', 'wired', 'exoswarm',
  'fearoftheunique', 'darksneak', 'lightsneak', 'breezysneak',
  'liquidsneak', 'randompower', 'lightsnap',
  'ahandup', 'aceandbaron', 'danandmarucho', 'darkwindmaster',
  'doubleedge', 'evilpower', 'flashlance', 'hakapoid', 'hotwindmaster',
  'lighttheground', 'miraandshun', 'mudmaster', 'peek',
  'practicedearth', 'practicedflame', 'practicedgloom', 'practicedlight',
  'practicedwater', 'practicedwind', 'shunsthrow', 'spyplain', 'sunfiremaster',
  'waterthedarkness'
]);

const redLaunchCardAttributes = {
  tryagain: ['Pyrus', 'Haos', 'Subterra'],
  doover: ['Ventus', 'Darkus', 'Aquos'],
  runoslauncher: ['Haos'],
  turbinehelios: ['Pyrus', 'Aquos', 'Subterra', 'Haos', 'Darkus', 'Ventus'],
  neodragonoidvortex: ['Pyrus', 'Aquos', 'Subterra', 'Haos', 'Darkus', 'Ventus'],
  hadesturbine: ['Pyrus', 'Aquos', 'Subterra', 'Haos', 'Darkus', 'Ventus'],
  vortexpercival: ['Pyrus', 'Aquos', 'Subterra', 'Haos', 'Darkus', 'Ventus'],
  raptorix: ['Pyrus', 'Aquos', 'Subterra', 'Haos', 'Darkus', 'Ventus'],
  vortexdragonoid: ['Pyrus', 'Aquos', 'Subterra', 'Haos', 'Darkus', 'Ventus'],
  taketwo: ['Haos', 'Darkus', 'Ventus', 'Subterra'],
  predictablemuck: ['Pyrus', 'Haos'],
  predictabledamp: ['Aquos', 'Darkus'],
  predictablesmoke: ['Ventus', 'Pyrus'],
  acesdoubleluck: ['Darkus'],
  darkstone: ['Subterra', 'Darkus'],
  rainbowportal: ['Pyrus', 'Subterra', 'Darkus'],
  rainbowprism: ['Aquos', 'Haos', 'Ventus'],
  riptide: ['Aquos', 'Haos'],
  hardrain: ['Aquos', 'Ventus'],
  lightning: ['Pyrus', 'Aquos'],
  stormynight: ['Aquos', 'Darkus'],
  bigandsolid: ['Pyrus', 'Subterra'],
  bigandmysterious: ['Pyrus', 'Darkus'],
  bigandwindy: ['Pyrus', 'Ventus'],
  bigandbright: ['Pyrus', 'Haos'],
  perfectaim: ['Ventus'],
  cleanslate: ['Darkus'],
  marionette: ['Aquos'],
  maruchoslauncher: ['Aquos'],
  julieslauncher: ['Subterra'],
  danslauncher: ['Pyrus'],
  watersnap: ['Aquos'],
  hottotouch: ['Pyrus'],
  spiritsabre: ['Subterra'],
  windblade: ['Ventus'],
  waterblade: ['Aquos'],
  fireblade: ['Pyrus'],
  earthquakestomp: ['Subterra'],
  cleanthetable: ['Ventus'],
  supershake: ['Subterra'],
  waterhome: ['Aquos'],
  chargeoffire: ['Pyrus'],
  helixdragonoid: ['Pyrus', 'Aquos', 'Subterra', 'Haos', 'Darkus', 'Ventus'],
  streamshot: ['Aquos'],
  gaiashot: ['Subterra'],
  bonusshot: ['Pyrus', 'Aquos', 'Subterra', 'Haos', 'Darkus', 'Ventus'],
  directattack: ['Pyrus', 'Aquos', 'Subterra', 'Haos', 'Darkus', 'Ventus'],
  trapped: ['Pyrus', 'Aquos', 'Subterra', 'Haos', 'Darkus', 'Ventus'],
  lightsnap: ['Haos'],
  ahandup: ['Haos'],
  aceandbaron: ['Haos', 'Darkus'],
  danandmarucho: ['Pyrus', 'Aquos'],
  darkwindmaster: ['Darkus'],
  flashlance: ['Haos'],
  hakapoid: ['Pyrus', 'Aquos', 'Subterra', 'Haos', 'Darkus', 'Ventus'],
  hotwindmaster: ['Ventus'],
  lighttheground: ['Haos'],
  miraandshun: ['Subterra', 'Ventus'],
  mudmaster: ['Subterra'],
  practicedearth: ['Subterra'],
  practicedflame: ['Pyrus'],
  practicedgloom: ['Darkus'],
  practicedlight: ['Haos'],
  practicedwater: ['Aquos'],
  practicedwind: ['Ventus'],
  sunfiremaster: ['Pyrus'],
  waterthedarkness: ['Aquos']
  , moonlance: ['Ventus']
};

const redLaunchPersistentRerollAttributes = Object.freeze({
  darkwindmaster: 'Ventus',
  hotwindmaster: 'Pyrus',
  lighttheground: 'Subterra',
  mudmaster: 'Aquos',
  sunfiremaster: 'Haos',
  waterthedarkness: 'Darkus',
  practicedearth: 'Subterra',
  practicedflame: 'Pyrus',
  practicedgloom: 'Darkus',
  practicedlight: 'Haos',
  practicedwater: 'Aquos',
  practicedwind: 'Ventus'
});

const redLaunchRerollCardKeys = new Set([
  'tryagain', 'doover', 'reroll', 'goforperfect', 'taketwo', 'practice',
  'easyground', 'bolcanon', 'cursedroll', 'acesdoubleluck', 'darkstone',
  'deadlydraive7', 'alphapercivalcyclone', 'dualelfinrevolution', 'maxushelios',
  'rainbowportal', 'rainbowprism', 'riptide', 'hardrain', 'lightning',
  'stormynight', 'callofthehex', 'callofthedefenders', 'skullshogun',
  'bigandsolid', 'bigandmysterious', 'bigandwindy', 'bigandbright',
  'danandmarucho', 'miraandshun', 'aceandbaron', 'spyplain', 'peek',
  'predictablemuck', 'predictabledamp', 'predictablestink', 'predictablesmoke',
  ...Object.keys(redLaunchPersistentRerollAttributes)
]);

const bluePreLaunchCards = new Set([
  'gussguts', 'gussguns', 'iceflame', 'iceout'
]);

function isBluePreLaunchCard(card) {
  return card?.color === 'blue' && bluePreLaunchCards.has(portalEffectKey(card));
}

const redLaunchPreparedBattleBonusKeys = new Set([
  'ahandup', 'aceandbaron', 'danandmarucho', 'darkwindmaster', 'doubleedge',
  'evilpower', 'flashlance', 'hotwindmaster', 'lighttheground', 'miraandshun',
  'mudmaster', 'sunfiremaster', 'waterthedarkness', 'runoslauncher',
  'turbinehelios', 'neodragonoidvortex', 'hadesturbine', 'vortexpercival',
  'raptorix', 'vortexdragonoid', 'deathfromabove'
]);

function isRedLaunchCard(card) {
  return card?.color === 'red' && redLaunchCardKeys.has(portalEffectKey(card));
}

function redLaunchCandidate(owner, launchState = launchTurnState[owner]) {
  if (launchState?.bakugan) return launchState.bakugan;
  return pilesForOwner(owner)?.bakuganUnused || [];
}

function redLaunchPrecondition(card, owner) {
  const key = portalEffectKey(card);
  const piles = pilesForOwner(owner);
  const opponent = pilesForOwner(owner === 'player' ? 'rival' : 'player');
  const candidates = redLaunchCandidate(owner);
  const candidateMatches = predicate => candidates.some(predicate);
  const nameIncludes = (bakugan, fragment) => normalizeBakuganName(bakugan.name).includes(fragment);
  const hasAttribute = redLaunchCardAttributes[key]
    ? candidateMatches(bakugan => redLaunchCardAttributes[key].includes(bakugan.attribute))
    : true;

  if (!isRedLaunchCard(card)) return 'Solo se pueden activar aquí las Cartas de Habilidad indicadas.';
  if (['tryagain', 'doover', 'reroll', 'taketwo', 'practice', 'easyground', 'cursedroll',
    'skullshogun', 'rainbowportal', 'maruchosthrow', 'takingyouwithme', 'mirage',
    'flamesoflight', 'hurricaneoffire', 'magmablast', 'darkfireblast', 'unexpectedguest',
    'meetingplace', 'brainwash', 'windblade', 'waterblade', 'fireblade', 'cleanthetable',
    'supershake', 'clawsaurus', 'destroyevil', 'waterhome', 'chargeoffire',
    'helixdragonoid', 'streamshot', 'gaiashot', 'moonlance', 'deathfromabove'].includes(key)) {
    return 'Esta carta se activa después del lanzamiento o al final del turno.';
  }
  if (['maxushelios', 'rainbowprism'].includes(key) && launchTurnCount[owner] !== 1) {
    return 'Esta carta solo se puede jugar al comienzo de la partida.';
  }
  if (['doomwindstart', 'stonerainstart', 'sunfirestart'].includes(key)) {
    if (launchTurnCount[owner] !== 1) return 'Esta carta solo se puede jugar en el primer turno.';
    const attributes = new Set(ownerBakuganAttributes(owner));
    const required = key === 'doomwindstart'
      ? ['Darkus', 'Ventus']
      : key === 'stonerainstart'
        ? ['Subterra', 'Aquos']
        : ['Pyrus', 'Haos'];
    if (!required.every(attribute => attributes.includes(attribute))) {
      return `Necesitas ${required.join(' y ')} en tu equipo.`;
    }
  }
  if (key === 'powerofearth') {
    const attributes = new Set(ownerBakuganAttributes(owner));
    if (attributes.size !== 1 || !attributes.has('Subterra')) {
      return 'Power of Earth solo puede activarse si todo tu equipo es Subterra.';
    }
  }
  if (key === 'spyplain'
    && (playerPiles.abilitiesUnused.length + rivalPiles.abilitiesUnused.length) < 3) {
    return 'Spy Plain requiere que haya dos Cartas de Habilidad sin usar para revisar.';
  }
  const pointRequirement = String(effectText(card) || '').match(/tener\s+(\d+)\s+puntos?\s+acumulados?/i);
  if (pointRequirement) {
    const requiredPoints = Number(pointRequirement[1]);
    if (countUsedPortalCards(owner) + countUsedPortalCards(owner === 'player' ? 'rival' : 'player') < requiredPoints) {
      return `Necesitas ${requiredPoints} punto(s) acumulado(s) para activar ${card.name}.`;
    }
  }
  if (['riptide', 'hardrain', 'stormynight'].includes(key)
    && (opponent?.portalsUsed.length || 0) <= (piles?.portalsUsed.length || 0)) {
    return 'El rival aún no tiene más Cartas Portal en su pila de usadas.';
  }
  if (key === 'lightning' && countUsedPortalCards(owner === 'player' ? 'rival' : 'player') <= countUsedPortalCards(owner)) {
    return 'El rival aún no tiene más Cartas Portal que tú.';
  }
  if (!hasAttribute) {
    const requirement = redLaunchCardAttributes[key]?.join(' o ') || 'un Bakugan compatible';
    return `Necesitas un Bakugan ${requirement}.`;
  }
  if (['predictablemuck', 'predictabledamp', 'predictablesmoke', 'predictablestink',
    'bolcanon', 'dualelfinrevolution', 'alphapercivalcyclone', 'bigandsolid',
    'bigandmysterious', 'bigandwindy', 'bigandbright'].includes(key)
    && !candidateMatches(bakugan => redLaunchCardMatchesBakugan(card, bakugan))) {
    return 'No tienes un Bakugan compatible con esta carta.';
  }
  if (key === 'predictablemuck' && !candidateMatches(bakugan => hasBakuganCategory(bakugan, 'bakutactix'))) {
    return 'Necesitas un Bakugan de categoría BakuTactix.';
  }
  if (key === 'predictabledamp' && !candidateMatches(bakugan => hasBakuganCategory(bakugan, 'bakutactix'))) {
    return 'Necesitas un Bakugan de categoría BakuTactix.';
  }
  if (key === 'predictablesmoke' && !candidateMatches(bakugan => hasBakuganCategory(bakugan, 'bakutactix'))) {
    return 'Necesitas un Bakugan de categoría BakuTactix.';
  }
  if (key === 'predictablestink' && !candidateMatches(bakugan =>
    ['nova', 'aqua', 'zephyros'].some(fragment => nameIncludes(bakugan, fragment)))) {
    return 'Necesitas un Bakugan Nova, Aqua o Zephyros.';
  }
  if (key === 'bolcanon' && !candidateMatches(bakugan => nameIncludes(bakugan, 'bolcanon'))) {
    return 'Necesitas un Bakugan Bolcanon.';
  }
  if (key === 'dualelfinrevolution' && !candidateMatches(bakugan =>
    nameIncludes(bakugan, 'elfin') || nameIncludes(bakugan, 'preyas'))) {
    return 'Necesitas un Bakugan Elfin o Preyas.';
  }
  if (key === 'alphapercivalcyclone' && !candidateMatches(bakugan => hasBakuganCategory(bakugan, 'spintop'))) {
    return 'Necesitas un Bakugan de tipo Spin Top.';
  }
  if (key === 'bigandsolid' || key === 'bigandmysterious' || key === 'bigandwindy' || key === 'bigandbright') {
    if (!candidateMatches(bakugan => hasEvolutionPhase(bakugan))) return 'Necesitas un Bakugan en Fase de evolucion bakugan.';
  }
  if (key === 'practice' && countUsedPortalCards(owner) < 1 && countUsedPortalCards(owner === 'player' ? 'rival' : 'player') < 1) {
    return 'Necesitas al menos 1 punto acumulado.';
  }
  if (key === 'runoslauncher' && !candidateMatches(bakugan => String(bakugan.attribute).toLocaleLowerCase('en') === 'haos')) {
    return 'Runo’s Launcher requiere un Bakugan Haos.';
  }
  if (key === 'turbinehelios' && !candidateMatches(bakugan => normalizeBakuganName(bakugan.name).includes('turbinehelios'))) {
    return 'Turbine Helios requiere un Turbine Helios.';
  }
  if (key === 'hadesturbine' && !candidateMatches(bakugan => normalizeBakuganName(bakugan.name).includes('turbinehades'))) {
    return 'Hades Turbine requiere un Turbine Hades.';
  }
  if (key === 'neodragonoidvortex' && !candidateMatches(bakugan => normalizeBakuganName(bakugan.name).includes('dragonoid'))) {
    return 'Neo Dragonoid Vortex requiere una versión de Dragonoid.';
  }
  if (key === 'vortexdragonoid' && !candidateMatches(bakugan => normalizeBakuganName(bakugan.name).includes('dragonoid'))) {
    return 'Vortex Dragonoid requiere una versión de Dragonoid.';
  }
  if (key === 'vortexpercival' && !candidateMatches(bakugan => normalizeBakuganName(bakugan.name).includes('percival'))) {
    return 'Vortex Percival requiere una versión de Percival.';
  }
  if (key === 'raptorix' && !candidateMatches(bakugan => normalizeBakuganName(bakugan.name).includes('raptorix'))) {
    return 'Raptorix requiere un Bakugan Raptorix.';
  }
  if (key === 'detectshrimp' && powerLevels[owner] < 1) {
    return 'Detect Shrimp requiere Nivel de Poder 1.';
  }
  if (key === 'sabator' && !candidateMatches(bakugan => normalizeBakuganName(bakugan.name).includes('sabator'))) {
    return 'Necesitas un Bakugan Sabator.';
  }
  if (key === 'hakapoid') {
    if (!candidateMatches(bakugan => normalizeBakuganName(bakugan.name).includes('hakapoid'))) {
      return 'Necesitas un Bakugan Hakapoid.';
    }
    if (![...(piles?.bakuganUnused || []), ...(piles?.bakuganUsed || [])]
      .some(bakugan => !normalizeBakuganName(bakugan.name).includes('hakapoid'))) {
      return 'Necesitas otro Bakugan disponible para intercambiarlo por Hakapoid.';
    }
  }
  if (key === 'shunsthrow' && !boardPortals.length) {
    return 'No hay Cartas Portal en el campo para revisar.';
  }
  if (key === 'wired' && !candidateMatches(bakugan => normalizeBakuganName(bakugan.name).includes('wired'))) {
    return 'Necesitas un Bakugan Wired.';
  }
  if (key === 'exoswarm' && countUsedPortalCards(owner) + countUsedPortalCards(owner === 'player' ? 'rival' : 'player') < 2) {
    return 'Exo Swarm necesita 2 puntos acumulados.';
  }
  if (['darksneak', 'lightsneak', 'breezysneak', 'liquidsneak'].includes(key)
    && countUsedPortalCards(owner) + countUsedPortalCards(owner === 'player' ? 'rival' : 'player') < 1) {
    return 'Necesitas al menos 1 punto acumulado.';
  }
  if (['darksneak', 'lightsneak', 'breezysneak', 'liquidsneak'].includes(key)) {
    const requiredAttribute = key === 'darksneak'
      ? 'Darkus'
      : key === 'lightsneak'
        ? 'Haos'
        : key === 'breezysneak'
          ? 'Ventus'
          : 'Aquos';
    if (!candidateMatches(bakugan =>
      bakugan.attribute === requiredAttribute
      && (hasBakuganCategory(bakugan, 'sigilo') || normalizeBakuganName(bakugan.name).includes('sigilo')))) {
      return `Necesitas un Bakugan Sigilo ${requiredAttribute}.`;
    }
  }
  if (key === 'lostjump') {
    const ownUsed = countUsedPortalCards(owner);
    const rivalUsed = countUsedPortalCards(owner === 'player' ? 'rival' : 'player');
    if (!candidateMatches(bakugan => bakugan.attribute === 'Darkus') || rivalUsed <= ownUsed) {
      return 'Necesitas un Bakugan Darkus y que el rival tenga más Cartas Portal usadas.';
    }
  }
  if (key === 'fearoftheunique'
    && !candidateMatches(bakugan => hasBakuganCategory(bakugan, 'specialfx'))) {
    return 'Necesitas un Bakugan con efecto especial Special FX.';
  }
  if (['bonusshot', 'stealthmove', 'destroyevil', 'cleanthetable'].includes(key)
    && countUsedPortalCards(owner) + countUsedPortalCards(owner === 'player' ? 'rival' : 'player') < 1) {
    return 'Necesitas al menos 1 punto acumulado.';
  }
  if (['trapped', 'earthquakestomp', 'waterhome'].includes(key)
    && countUsedPortalCards(owner) + countUsedPortalCards(owner === 'player' ? 'rival' : 'player') < (
      key === 'earthquakestomp' ? 3 : 2
    )) {
    return `Necesitas al menos ${key === 'earthquakestomp' ? 3 : 2} puntos acumulados.`;
  }
  if (key === 'callofthehex' && !piles?.bakuganTrapUsed.length) {
    return 'No tienes Bakugan Trampa en tu pila de usadas.';
  }
  if (key === 'callofthedefenders' && !piles?.bakuganUsed.length) {
    return 'No tienes Bakugan en tu pila de usadas.';
  }
  return '';
}

function redLaunchPostcondition(card, owner, context) {
  const key = portalEffectKey(card);
  const launch = launchTurnState[owner];
  const bakuganCard = context.bakugan;
  const isFailed = context.result === 'failed';
  const isStanding = context.result === 'standing' || context.result === 'battle';
  const isBattle = context.result === 'battle';
  const pending = launch?.rerollsByCard?.get(key) || 0;
  const inUsed = pilesForOwner(owner)?.abilitiesUsed.some(item => portalEffectKey(item) === key);
  const easyGroundInUsed = ['player', 'rival'].some(side =>
    pilesForOwner(side)?.abilitiesUsed.some(item => portalEffectKey(item) === 'easyground')
  );
  const oncePerTurn = redLaunchUsage[owner].has(key);
  const hasEnemyStanding = boardPortals.some(portal => portal.bakugan.some(item => item.owner !== owner));
  const hasOwnDarkusStanding = boardPortals.some(portal => portal.bakugan.some(item => item.owner === owner && item.attribute === 'Darkus'));

  if (context.launchOwner !== owner
    && !['skullshogun', 'cursedroll'].includes(key)
    && !(key === 'easyground' && easyGroundInUsed
      && ['abilitiesUsed', 'opponentUsed'].includes(card.launchSource))) {
    return 'Esta carta no reacciona al lanzamiento del rival.';
  }
  if (pending > 0) {
    if (key === 'goforperfect' && isFailed) return '';
    if (['predictablemuck', 'predictabledamp', 'predictablesmoke'].includes(key) && (isFailed || isStanding)) return '';
    if (key === 'predictablestink' && isFailed) return '';
    if (['callofthehex', 'callofthedefenders'].includes(key) && isFailed) return '';
    if (['aceandbaron', 'danandmarucho', 'miraandshun', 'peek', 'spyplain'].includes(key) && isFailed) return '';
    if (['bolcanon', 'acesdoubleluck', 'darkstone', 'deadlydraive7', 'alphapercivalcyclone',
      'dualelfinrevolution', 'bigandsolid', 'bigandmysterious', 'bigandwindy', 'bigandbright',
    ].includes(key)) return '';
  }
  if (key === 'tryagain' && (isFailed || isStanding || isBattle)) return redLaunchCardAttributes.tryagain.includes(bakuganCard.attribute) ? '' : 'Requiere Pyrus, Haos o Subterra.';
  if (key === 'doover' && (isFailed || isStanding || isBattle)) return redLaunchCardAttributes.doover.includes(bakuganCard.attribute) ? '' : 'Requiere Ventus, Darkus o Aquos.';
  if (key === 'reroll' && (isFailed || isStanding || isBattle) && hasEnemyStanding) return '';
  if (key === 'taketwo' && (isFailed || isStanding || isBattle)) return redLaunchCardAttributes.taketwo.includes(bakuganCard.attribute) ? '' : 'Requiere Haos, Darkus, Ventus o Subterra.';
  if (key === 'practice' && (isFailed || isStanding || isBattle)) {
    return countUsedPortalCards(owner) + countUsedPortalCards(owner === 'player' ? 'rival' : 'player') >= 1 ? '' : 'Necesitas al menos 1 punto acumulado.';
  }
  if (key === 'maruchosthrow') {
    if (context.result !== 'standing') return 'Solo puedes activar Marucho’s Throw si tu Bakugan queda de pie sin iniciar una batalla.';
    if (context.launchOwner !== owner) return 'Solo el jugador que lanzó el Bakugan puede activar esta carta.';
    if (boardPortals.filter(portal => portal !== context.entry).length < 1) {
      return 'Necesitas otra Carta Portal en el campo.';
    }
    return '';
  }
  if (key === 'takingyouwithme') {
    return context.launchOwner === owner && context.result === 'failed'
      ? (boardPortals.some(portal => portal.bakugan.some(card => card.owner !== owner)) ? '' : 'No hay un Bakugan rival de pie.')
      : 'Esta carta solo se activa si falla el lanzamiento de tu propio Bakugan.';
  }
  if (key === 'hakapoid') {
    const availableBakugan = [...(pilesForOwner(owner)?.bakuganUnused || []), ...(pilesForOwner(owner)?.bakuganUsed || [])];
    const hasReplacement = availableBakugan.some(card => card !== bakuganCard);
    const wasPrepared = launch?.preparedCards?.some(prepared => portalEffectKey(prepared) === key);
    return context.launchOwner === owner && wasPrepared && (isStanding || isBattle) && hasReplacement
      ? '' : 'Hakapoid requiere quedar de pie y tener otro Bakugan disponible para intercambiar.';
  }
  if (key === 'juliesthrow') {
    return context.launchOwner === owner ? 'Esta carta se activa antes del lanzamiento.' : 'Solo puedes usarla antes de tu propio lanzamiento.';
  }
  if (key === 'mirage') {
    if (context.launchOwner === owner) return 'Esta carta solo reacciona al lanzamiento del rival.';
    return context.result === 'standing' || context.result === 'battle'
      ? '' : 'El Bakugan rival no quedó de pie.';
  }
  if (key === 'meetingplace') {
    if (context.launchOwner === owner) return 'Esta carta solo reacciona al lanzamiento del rival.';
    return context.result === 'standing' ? '' : 'Solo se activa si el lanzamiento rival queda de pie sin batalla.';
  }
  if (key === 'brainwash') {
    if (context.launchOwner === owner) return 'Esta carta solo reacciona al lanzamiento del rival.';
    return context.result === 'standing' ? '' : 'El lanzamiento rival no dejó un Bakugan de pie.';
  }
  if (['flamesoflight', 'hurricaneoffire', 'magmablast', 'darkfireblast'].includes(key)) {
    if (context.launchOwner === owner) return 'Esta carta solo reacciona al lanzamiento del rival.';
    return context.result === 'standing' && context.entry?.bakugan.length === 1
      ? '' : 'El lanzamiento rival debe quedar de pie sobre un Portal vacío.';
  }
  if (['windblade', 'waterblade', 'fireblade'].includes(key)) {
    return context.launchOwner === owner && context.result === 'failed'
      ? '' : 'Esta carta solo se activa tras tu propio lanzamiento fallido.';
  }
  if (key === 'cleanthetable') {
    return context.launchOwner === owner && context.result === 'standing'
      && countUsedPortalCards(owner) + countUsedPortalCards(owner === 'player' ? 'rival' : 'player') >= 1
      ? '' : 'Necesitas un punto acumulado y que tu Bakugan Ventus quede de pie.';
  }
  if (key === 'supershake') {
    return context.launchOwner === owner && context.result === 'standing'
      ? '' : 'Super Shake requiere que tu Bakugan Subterra quede de pie.';
  }
  if (key === 'clawsaurus') {
    return context.launchOwner === owner && context.result === 'standing'
      ? '' : 'Clawsaurus requiere que quede de pie.';
  }
  if (key === 'destroyevil') {
    return context.result === 'standing' || context.result === 'battle'
      ? '' : 'Destroy Evil requiere que algún Bakugan quede de pie.';
  }
  if (key === 'waterhome') {
    return context.launchOwner === owner && context.result === 'standing'
      && bakuganCard?.attribute === 'Aquos'
      ? '' : 'Water Home requiere que tu Bakugan Aquos quede de pie.';
  }
  if (key === 'chargeoffire') {
    return context.launchOwner === owner && context.result === 'standing'
      && bakuganCard?.attribute === 'Pyrus'
      ? '' : 'Charge of Fire requiere que tu Bakugan Pyrus quede de pie.';
  }
  if (key === 'helixdragonoid') {
    return context.launchOwner === owner && context.result === 'standing'
      && context.entry?.bakugan.length === 1
      ? '' : 'Helix Dragonoid debe quedar de pie sobre un Portal vacío.';
  }
  if (key === 'streamshot') {
    return context.launchOwner === owner && context.result === 'standing'
      ? '' : 'Stream Shot requiere que tu Bakugan Aquos quede de pie.';
  }
  if (key === 'gaiashot') {
    return context.launchOwner === owner && context.result === 'standing'
      ? '' : 'Gaia Shot requiere que tu Bakugan Subterra quede de pie.';
  }
  if (key === 'bonusshot') {
    return context.launchOwner === owner
      ? '' : 'Bonus Shot solo puede activarlo el jugador que realizará el lanzamiento.';
  }
  if (key === 'randompower') {
    return context.launchOwner === owner && context.result === 'standing'
      && ['Elfin', 'Preyas'].some(fragment => normalizeBakuganName(bakuganCard.name).includes(fragment.toLocaleLowerCase('en')))
      ? '' : 'Random Power requiere que tu Elfin o Preyas quede de pie.';
  }
  if (key === 'fearoftheunique') {
    return context.launchOwner === owner && context.result === 'standing'
      ? '' : 'Fear of the Unique requiere que tu Bakugan con efecto especial quede de pie.';
  }
  if (key === 'lostjump') {
    return context.launchOwner === owner && context.result !== 'battle'
      ? '' : 'Lost Jump solo otorga turno adicional si no se produce batalla.';
  }
  if (key === 'moonlance') {
    return context.launchOwner === owner
      && context.result !== 'battle'
      && String(bakuganCard?.attribute).toLocaleLowerCase('en') === 'ventus'
      ? ''
      : 'Moon Lance requiere un Bakugan Ventus y que el lanzamiento no produzca batalla.';
  }
  if (key === 'deathfromabove') {
    if (context.launchOwner !== owner) return 'Death from Above solo puede activarlo el jugador que lanzó.';
    if (!normalizeBakuganName(bakuganCard?.name).includes('boostingram')) {
      return 'Death from Above requiere un Boost Ingram.';
    }
    if (context.result !== 'battle' || boardPortals.length < 2) {
      return 'Death from Above requiere una batalla y más de una Carta Portal en el campo.';
    }
    if (context.entry?.owner !== owner) {
      return 'Death from Above requiere que la batalla ocurra sobre una de tus Cartas Portal.';
    }
    return '';
  }
  if (key === 'wired') {
    return context.launchOwner === owner
      ? '' : 'Wired solo puede activarlo el propietario del Bakugan.';
  }
  const persistentRerollAttribute = redLaunchPersistentRerollAttributes[key];
  if (persistentRerollAttribute && inUsed && !oncePerTurn
    && context.launchOwner === owner && isFailed
    && bakuganCard?.attribute === persistentRerollAttribute) return '';
  if (key === 'trapped') {
    return context.launchOwner === owner
      ? '' : 'Trapped solo puede activarse antes del lanzamiento propio.';
  }
  if (key === 'easyground' && isFailed && bakuganCard.attribute === 'Pyrus' && !oncePerTurn) return '';
  if (key === 'rainbowportal' && isBattle && redLaunchCardAttributes.rainbowportal.includes(bakuganCard.attribute) && !oncePerTurn) return '';
  if (key === 'skullshogun' && context.launchOwner !== owner && hasOwnDarkusStanding) return '';
  if (key === 'cursedroll' && cursedRollArmed[owner] && context.launchOwner !== owner && isStanding) return '';
  if (key === 'easyground' && easyGroundInUsed && ['abilitiesUsed', 'opponentUsed'].includes(card.launchSource)
    && context.launchOwner !== owner && isFailed && !oncePerTurn) return '';
  if (key === 'easyground' && easyGroundInUsed && ['abilitiesUsed', 'opponentUsed'].includes(card.launchSource)
    && !oncePerTurn && isFailed) return '';
  if (key === 'easyground' && card.launchSource === 'opponentUsed' && isFailed && !oncePerTurn) return '';
  if (inUsed && key === 'maxushelios' && isMaxusComponent(bakuganCard.name)
    && (launch?.maxusRerolls || 0) < 2) return '';
  if (inUsed && !oncePerTurn && key === 'rainbowprism' && pilesForOwner(owner).abilitiesUsed.length === 1
    && redLaunchCardAttributes.rainbowprism.includes(bakuganCard.attribute)) return '';
  if (inUsed && !oncePerTurn && ['riptide', 'hardrain', 'lightning', 'stormynight'].includes(key)
    && redLaunchCardAttributes[key].includes(bakuganCard.attribute)) return '';
  return 'No se cumple la condición de activación en este lanzamiento.';
}

function redLaunchWindowCards(owner, stage, context = {}) {
  const piles = pilesForOwner(owner);
  if (!piles) return { cards: [], disabledReason: () => 'Sin cartas disponibles.' };
  const cards = [...piles.abilitiesUnused];
  if (stage === 'post') {
    const activeKeys = new Set([
      'easyground', 'maxushelios', 'rainbowprism', 'riptide', 'hardrain', 'lightning',
      'stormynight', 'hakapoid', ...Object.keys(redLaunchPersistentRerollAttributes)
    ]);
    for (const card of piles.abilitiesUsed) {
      if (activeKeys.has(portalEffectKey(card)) && !cards.some(item => item.id === card.id)) {
        cards.push({ ...card, launchSource: 'abilitiesUsed' });
      }
    }
    const opponentUsedEasyGround = pilesForOwner(owner === 'player' ? 'rival' : 'player')
      ?.abilitiesUsed.find(card => portalEffectKey(card) === 'easyground');
    if (opponentUsedEasyGround && !piles.abilitiesUsed.some(card => portalEffectKey(card) === 'easyground')) {
      cards.push({ ...opponentUsedEasyGround, launchSource: 'opponentUsed' });
    }
    for (const [key, remaining] of launchTurnState[owner]?.rerollsByCard || []) {
      if (remaining <= 0) continue;
      const activeCard = piles.abilitiesUsed.find(card => portalEffectKey(card) === key);
      if (activeCard && !cards.some(card => card.id === activeCard.id)) {
        cards.push({ ...activeCard, launchSource: 'abilitiesUsed' });
      }
    }
    if (cursedRollArmed[owner]) {
      const card = piles.abilitiesUsed.find(item => portalEffectKey(item) === 'cursedroll');
      if (card && !cards.some(item => item.id === card.id)) cards.push({ ...card, launchSource: 'abilitiesUsed' });
    }
  }

  const disabledReason = card => {
    if (!isRedLaunchCard(card)) return 'Esta carta no pertenece a esta ventana.';
    if (stage === 'pre') return redLaunchPrecondition(card, owner);
    if (stage === 'end') return portalEffectKey(card) === 'cursedroll'
      ? ''
      : 'Esta carta no se activa al final del turno.';
    if (stage === 'post') return redLaunchPostcondition(card, owner, context);
    return 'Esta carta no se puede activar ahora.';
  };
  return { cards, disabledReason };
}

const bakuganTreatmentCodes = new Map();
const metalEquippedBakuganNames = new Set([
  'alpha hydranoid',
  'delta dragonoid',
  'dual hydranoid',
  'infinity dragonoid'
].map(normalizeBakuganName));
const maxusComponentBakuganNames = new Set([
  'Cyborg Helios',
  'Scraper',
  'Klawgor',
  'Foxbat',
  'Fencer',
  'Leefram',
  'Spindle',
  'Neo Dragonoid',
  'Neo Dragonoid (7in1 Maxus)',
  'Cross Dragonoid',
  'Spyderfencer',
  'Grafias',
  'Brachium',
  'Spitarm',
  'Grakas Hound',
  'Dark Hound'
].map(normalizeBakuganName));
const maxusHeliosComponentNames = new Set([
  'Cyborg Helios',
  'Scraper',
  'Klawgor',
  'Foxbat',
  'Fencer',
  'Leefram',
  'Spindle'
].map(normalizeBakuganName));
const maxusDragonoidComponentNames = new Set([
  'Neo Dragonoid',
  'Neo Dragonoid (7in1 Maxus)',
  'Cross Dragonoid',
  'Spyderfencer',
  'Grafias',
  'Brachium',
  'Spitarm',
  'Grakas Hound',
  'Dark Hound'
].map(normalizeBakuganName));

function getBakuganInternalTraits(name) {
  const key = normalizeBakuganName(name);
  return {
    treatmentCode: bakuganTreatmentCodes.get(key) || 'Estándar',
    metalEquipped: metalEquippedBakuganNames.has(key)
  };
}

function isSpecialTreatment(card) {
  const treatment = String(card?.treatmentCode || 'Estándar')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLocaleLowerCase('en');
  const categories = normalizeBakuganCategories(card);
  return categories.includes('specialfx')
    || treatment === 'fx'
    || treatment === 'specialfx'
    || treatment.includes('special fx')
    || (treatment !== '' && treatment !== 'estandar' && treatment !== 'standard');
}

function isMaxusComponent(name) {
  return maxusComponentBakuganNames.has(normalizeBakuganName(name));
}

function normalizeCard(card) {
  if (typeof card === 'string') return { name: card.trim() };
  if (!card || typeof card !== 'object' || typeof card.name !== 'string') return null;
  return { ...card, name: card.name.trim() };
}

function normalizeTeam(data) {
  if (!data || data.format !== 'bakugan-action-team' || data.version !== 1) {
    throw new Error('El archivo no tiene el formato de equipo Bakugan Action v1.');
  }
  if (!Array.isArray(data.bakugan) || data.bakugan.length !== 3) {
    throw new Error('El equipo debe incluir exactamente tres Bakugan.');
  }
  const teamBakugan = data.bakugan.map(entry => {
    const name = typeof entry?.name === 'string' ? entry.name.trim() : '';
    const attribute = normalizeAttribute(entry?.attribute);
    if (!name || !attribute) throw new Error('Cada Bakugan debe tener nombre y atributo válidos.');
    return {
      ...entry,
      name,
      attribute,
      categories: normalizeBakuganCategories(entry)
    };
  });
  let teamBakuganTrap = null;
  if (data.bakuganTrap != null) {
    const trap = normalizeCard(data.bakuganTrap);
    const attribute = normalizeAttribute(data.bakuganTrap.attribute);
    if (!trap?.name || !attribute) throw new Error('La Trampa Bakugan debe tener nombre y atributo válidos.');
    const trapName = trap.name.toLocaleLowerCase('en');
    if (trapName === 'zoack') {
      const changeAttribute = normalizeAttribute(data.bakuganTrap.changeAttribute);
      if (!changeAttribute) throw new Error('Zoack debe tener un atributo al que transformarse.');
      if (changeAttribute === attribute) throw new Error('Zoack no puede transformarse a su atributo actual.');
      teamBakuganTrap = { ...trap, attribute, changeAttribute };
    } else if (trapName === 'scorpion') {
      teamBakuganTrap = { ...trap, attribute };
    } else {
      throw new Error(`No hay un sprite disponible para la Trampa Bakugan ${trap.name}.`);
    }
  }
  const teamPortals = {};
  for (const color of portalColors) {
    const card = normalizeCard(data.portalCards?.[color]);
    if (!card?.name) throw new Error(`Falta la carta Portal ${portalColorLabels[color]}.`);
    const tierCardData = {
      bronze: window.bronzePortalCardData,
      silver: window.silverPortalCardData,
      gold: window.goldPortalCardData
    }[color]?.[card.name];
    if (tierCardData) {
      card.power = tierCardData.power;
      card.highlight_bonus = tierCardData.highlight_bonus;
      card.effect = tierCardData.effectEs;
      card.effectEs = tierCardData.effectEs;
      card.effectEn = '';
    }
    if (!card.power && data.portalPower?.[color]) card.power = data.portalPower[color];
    teamPortals[color] = { ...card, color };
  }
  const teamAbilities = {};
  for (const color of abilityColors) {
    const cards = data.abilityCards?.[color];
    if (!Array.isArray(cards) || cards.length !== 2) {
      throw new Error(`El equipo debe incluir dos cartas de habilidad ${color}.`);
    }
    teamAbilities[color] = cards.map(entry => {
      const card = normalizeCard(entry);
      if (!card?.name) throw new Error(`Hay una carta de habilidad ${color} sin nombre.`);
      return { ...card, color };
    });
  }
  return {
    name: typeof data.name === 'string' ? data.name : 'Equipo Bakugan',
    bakugan: teamBakugan,
    bakuganTrap: teamBakuganTrap,
    portalCards: teamPortals,
    abilityCards: teamAbilities
  };
}

function readPngUint32(bytes, offset) {
  return new DataView(bytes.buffer, bytes.byteOffset + offset, 4).getUint32(0, false);
}

function calculatePngCrc32(bytes) {
  let crc = 0xffffffff;
  bytes.forEach(byte => {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  });
  return (crc ^ 0xffffffff) >>> 0;
}

function readEquipmentMetadataFromPng(bytes) {
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (bytes.length < 20 || signature.some((byte, index) => bytes[index] !== byte)) {
    throw new Error('El archivo no contiene una imagen PNG válida.');
  }

  let offset = 8;
  while (offset + 12 <= bytes.length) {
    const chunkLength = readPngUint32(bytes, offset);
    const chunkEnd = offset + chunkLength + 12;
    if (chunkEnd > bytes.length) throw new Error('El PNG contiene un bloque incompleto.');
    const chunkType = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
    if (chunkType === 'iTXt') {
      const chunkData = bytes.subarray(offset + 8, offset + 8 + chunkLength);
      const keywordEnd = chunkData.indexOf(0);
      if (keywordEnd < 0) throw new Error('Los metadatos PNG están incompletos.');
      const keyword = new TextDecoder().decode(chunkData.subarray(0, keywordEnd));
      if (keyword === 'BakuganActionTeam') {
        const expectedCrc = readPngUint32(bytes, offset + 8 + chunkLength);
        const actualCrc = calculatePngCrc32(bytes.subarray(offset + 4, offset + 8 + chunkLength));
        if (actualCrc !== expectedCrc) throw new Error('Los metadatos PNG están dañados.');

        let cursor = keywordEnd + 1;
        const compressionFlag = chunkData[cursor++];
        const compressionMethod = chunkData[cursor++];
        if (compressionFlag !== 0 || compressionMethod !== 0) {
          throw new Error('El formato de metadatos PNG no es compatible.');
        }
        const languageEnd = chunkData.indexOf(0, cursor);
        if (languageEnd < 0) throw new Error('Los metadatos PNG están incompletos.');
        cursor = languageEnd + 1;
        const translatedKeywordEnd = chunkData.indexOf(0, cursor);
        if (translatedKeywordEnd < 0) throw new Error('Los metadatos PNG están incompletos.');
        cursor = translatedKeywordEnd + 1;
        return JSON.parse(new TextDecoder().decode(chunkData.subarray(cursor)));
      }
    }
    if (chunkType === 'IEND') break;
    offset = chunkEnd;
  }
  throw new Error('El PNG no contiene metadatos del equipo.');
}

async function decodeEquipmentQrPayload(payload) {
  const prefixes = [
    { value: 'BAKUGAN-ACTION:1:', compressed: false },
    { value: 'BAKUGAN-ACTION:2:', compressed: true }
  ];
  const format = prefixes.find(candidate => payload.startsWith(candidate.value));
  if (!format) throw new Error('El QR no contiene un equipo Bakugan compatible.');
  const encoded = payload.slice(format.value.length);
  if (!/^[A-Za-z0-9_-]+$/.test(encoded)) throw new Error('Los datos del QR están dañados.');
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const binary = atob(paddedBase64);
  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  if (format.compressed) {
    if (typeof DecompressionStream !== 'function') {
      throw new Error('Este navegador no puede descomprimir el QR de respaldo.');
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
    return JSON.parse(new TextDecoder().decode(await new Response(stream).arrayBuffer()));
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

async function readEquipmentDataFromQr(file) {
  if (typeof globalThis.jsQR !== 'function') {
    throw new Error('No se pudo cargar el lector local de códigos QR.');
  }
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('No se pudo leer la imagen para buscar el QR.');
    context.drawImage(image, 0, 0);
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const result = globalThis.jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'attemptBoth'
    });
    if (!result) throw new Error('No se encontró un código QR legible en el PNG.');
    return decodeEquipmentQrPayload(result.data);
  } finally {
    image.close();
  }
}

async function readEquipmentDataFromPng(file) {
  let metadataError;
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const data = readEquipmentMetadataFromPng(bytes);
    normalizeTeam(data);
    return data;
  } catch (error) {
    metadataError = error;
  }

  try {
    const data = await readEquipmentDataFromQr(file);
    normalizeTeam(data);
    return data;
  } catch (error) {
    throw new Error(`No se pudo leer el PNG. Metadatos: ${metadataError.message} Código QR: ${error.message}`);
  }
}

function loadTeamData(data, teamLabel = 'Equipo') {
  loadedTeam = normalizeTeam(data);
  const team = loadedTeam;
  const generation = ++bakuganChoicePreloadGeneration;
  startButton.disabled = true;
  teamLoadStatus.textContent = `${teamLabel} PNG válido; preparando imágenes de Bakugan y cartas Portal…`;
  Promise.all([
    preloadBakuganChoiceSpriteSheets(team.bakugan),
    window.preloadBakuganPortalCardSprites(),
    team.bakuganTrap ? loadBakuganTrapMiniature(team.bakuganTrap) : Promise.resolve()
  ])
    .then(() => {
      if (generation !== bakuganChoicePreloadGeneration) return;
      startButton.disabled = false;
      const trapCount = team.bakuganTrap ? '1 Trampa Bakugan' : 'sin Trampa Bakugan';
      teamLoadStatus.textContent = `${teamLabel} listo: ${team.name} (3 Bakugan, ${trapCount}, 3 Cartas Portal y 6 Cartas de Habilidad).`;
    })
    .catch(error => {
      if (generation !== bakuganChoicePreloadGeneration) return;
      loadedTeam = null;
      console.error('No se pudieron preparar las imágenes del equipo.', error);
      teamLoadStatus.textContent = `No se pudieron preparar las imágenes del equipo: ${error.message}`;
    });
}

async function discoverOpponentDeckFiles() {
  const candidates = new Set();
  const opponentFolderUrl = new URL(opponentDeckFolder, import.meta.url);

  try {
    const listingResponse = await fetch(new URL('index_oponente.html', opponentFolderUrl));
    if (!listingResponse.ok) {
      throw new Error(`No se pudo listar deck_oponente (${listingResponse.status}).`);
    }
    const listing = await listingResponse.text();
    const documentListing = new DOMParser().parseFromString(listing, 'text/html');
    for (const anchor of documentListing.querySelectorAll('a[href]')) {
      const href = anchor.getAttribute('href');
      if (!href || !/\.png(?:$|[?#])/i.test(href)) continue;
      candidates.add(new URL(href, opponentFolderUrl).href);
    }
  } catch (error) {
    console.error('No se pudo leer el listado de imágenes rivales.', error);
  }

  return [...candidates].filter(file => /\.png(?:$|[?#])/i.test(file));
}

async function loadRandomOpponentTeam() {
  const files = await discoverOpponentDeckFiles();
  if (!files.length) return null;

  const shuffled = [...files];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  for (const file of shuffled) {
    try {
      const opponentFolderUrl = new URL(opponentDeckFolder, import.meta.url);
      const response = await fetch(new URL(file, opponentFolderUrl));
      if (!response.ok) continue;
      const teamData = await readEquipmentDataFromPng(await response.blob());
      return normalizeTeam(teamData);
    } catch (error) {
      console.warn(`No se pudo cargar el deck rival ${file}.`, error);
    }
  }
  return null;
}

async function loadDefaultTeam() {
  const generation = ++teamFileLoadGeneration;
  const filename = 'bakugan-equipo-DE_PRUEBA.png';
  startButton.disabled = true;
  teamLoadStatus.textContent = `Buscando ${filename}…`;
  try {
    const response = await fetch(new URL(`../${filename}`, import.meta.url));
    if (!response.ok) throw new Error(`No se pudo leer ${filename} (${response.status}).`);
    const data = await readEquipmentDataFromPng(await response.blob());
    if (generation !== teamFileLoadGeneration) return;
    loadTeamData(data, 'Equipo de prueba');
  } catch (error) {
    if (generation !== teamFileLoadGeneration) return;
    console.error('No se pudo cargar el equipo de prueba.', error);
    teamLoadStatus.textContent = `No se pudo cargar ${filename}: ${error.message}. Elige otro PNG de equipo.`;
  }
}

teamFile.addEventListener('change', async () => {
  const file = teamFile.files?.[0];
  if (!file) return;
  const generation = ++teamFileLoadGeneration;
  startButton.disabled = true;
  teamLoadStatus.textContent = `Leyendo metadatos PNG de ${file.name}…`;
  try {
    const data = await readEquipmentDataFromPng(file);
    if (generation !== teamFileLoadGeneration) return;
    loadTeamData(data);
  } catch (error) {
    if (generation !== teamFileLoadGeneration) return;
    loadedTeam = null;
    startButton.disabled = true;
    teamLoadStatus.textContent = `Equipo no válido: ${error.message}`;
  }
});

function rollGPower() {
  return rollGPowerInRange(250, 650);
}

function rollGPowerInRange(minimum, maximum) {
  const steps = Math.floor((maximum - minimum) / 10) + 1;
  return minimum + Math.floor(Math.random() * steps) * 10;
}

function rollChanceDragonoidDie(bakuganCard) {
  if (!bakuganCard) return 0;
  const base = Math.round((Number(bakuganCard.gPower) || 0) / 10) * 10;
  const low = Math.min(550, Math.max(250, base - 100));
  const distinctFaces = [low, low + 100, low + 200];
  const faces = [...distinctFaces, ...distinctFaces];
  return faces[Math.floor(Math.random() * faces.length)];
}

function rollPreyasDoubleGPower(displayForm) {
  if (displayForm === 'angelo') return rollGPowerInRange(300, 450);
  if (displayForm === 'diablo') return rollGPowerInRange(450, 600);
  throw new Error(`Forma de Preyas Doble no válida: ${displayForm}.`);
}

function chooseRandomTrapAttributes(sourceAttribute) {
  const shuffled = attributes.filter(attribute => attribute !== sourceAttribute);
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled.slice(0, 2);
}

function makeDeck(team, isRival = false) {
  const bakuganCards = team.bakugan.map(entry => {
    const attribute = entry.attribute;
    const isDouble = isPreyasDouble(entry);
    const internalTraits = getBakuganInternalTraits(entry.name);
    const formGPowers = isDouble
      ? {
          angelo: rollPreyasDoubleGPower('angelo'),
          diablo: rollPreyasDoubleGPower('diablo')
        }
      : undefined;
    const printedGPower = isDouble ? null : rollGPower();
    return {
      ...entry,
      ...internalTraits,
      treatmentCode: entry.treatmentCode || internalTraits.treatmentCode,
      owner: isRival ? 'rival' : 'player',
      attribute,
      gPower: printedGPower,
      printedGPower,
      ...(formGPowers ? { formGPowers } : {}),
      id: `${isRival ? 'r' : 'p'}-${entry.name}-${Math.random()}`
    };
  });
  const bakuganTrapAttribute = team.bakuganTrap?.attribute || null;
  const isZoackTrap = team.bakuganTrap?.name.toLocaleLowerCase('en') === 'zoack';
  const bakuganTrapChangeAttribute = isZoackTrap
    ? team.bakuganTrap.changeAttribute
    : null;
  const bakuganTrap = team.bakuganTrap ? {
    ...team.bakuganTrap,
    attribute: bakuganTrapAttribute,
    ...(isZoackTrap ? { changeAttribute: bakuganTrapChangeAttribute } : {}),
    changeAttributes: isZoackTrap
      ? [bakuganTrapChangeAttribute]
      : chooseRandomTrapAttributes(bakuganTrapAttribute),
    owner: isRival ? 'rival' : 'player',
    id: `${isRival ? 'r' : 'p'}-trap-${team.bakuganTrap.name}-${Math.random()}`
  } : null;
  const portals = portalColors.map(color => ({ ...team.portalCards[color], owner: isRival ? 'rival' : 'player', color, id: `${isRival ? 'r' : 'p'}-${color}` }));
  const abilities = abilityColors.flatMap(color => team.abilityCards[color].map(card => ({ ...card, owner: isRival ? 'rival' : 'player', color, id: `${isRival ? 'r' : 'p'}-${color}-${card.name}` })));
  return { bakugan: bakuganCards, bakuganTrap, portals, abilities };
}

function makePiles(deck) {
  return {
    bakuganUnused: [...deck.bakugan],
    bakuganUsed: [],
    bakuganTrapUnused: deck.bakuganTrap ? [deck.bakuganTrap] : [],
    bakuganTrapUsed: [],
    portalsUnused: [...deck.portals],
    portalsUsed: [],
    abilitiesUnused: [...deck.abilities],
    abilitiesUsed: [],
    abilitiesRemoved: [],
    portalsRemoved: [],
    bakuganRemoved: [],
    bakuganTrapRemoved: [],
    points: []
  };
}

function updateMatchTracker() {
  if (!playerPiles || !rivalPiles) return;
  playerScoreText.textContent = String(getMatchPoints('player'));
  rivalScoreText.textContent = String(getMatchPoints('rival'));
  const playerOnField = boardPortals.reduce((count, portal) => count + portal.bakugan.filter(card => card.owner === 'player').length, 0);
  const rivalOnField = boardPortals.reduce((count, portal) => count + portal.bakugan.filter(card => card.owner === 'rival').length, 0);
  pileStatus.textContent = `Nivel de Poder — Tú: ${powerLevels.player}; Rival: ${powerLevels.rival}. Tú — Bakugan sin usar/campo/usados/removidos: ${playerPiles.bakuganUnused.length}/${playerOnField}/${playerPiles.bakuganUsed.length}/${playerPiles.bakuganRemoved.length}; Trampa sin usar/usada/removida: ${playerPiles.bakuganTrapUnused.length}/${playerPiles.bakuganTrapUsed.length}/${playerPiles.bakuganTrapRemoved.length}; Portal sin usar/en campo/usadas/removidas: ${playerPiles.portalsUnused.length}/${boardPortals.filter(card => card.owner === 'player').length}/${playerPiles.portalsUsed.length}/${playerPiles.portalsRemoved.length}; Habilidad: ${playerPiles.abilitiesUnused.length}/${playerPiles.abilitiesUsed.length}/${playerPiles.abilitiesRemoved.length}. Rival — Bakugan: ${rivalPiles.bakuganUnused.length}/${rivalOnField}/${rivalPiles.bakuganUsed.length}/${rivalPiles.bakuganRemoved.length}; Trampa: ${rivalPiles.bakuganTrapUnused.length}/${rivalPiles.bakuganTrapUsed.length}/${rivalPiles.bakuganTrapRemoved.length}; Portal: ${rivalPiles.portalsUnused.length}/${boardPortals.filter(card => card.owner === 'rival').length}/${rivalPiles.portalsUsed.length}/${rivalPiles.portalsRemoved.length}; Habilidad: ${rivalPiles.abilitiesUnused.length}/${rivalPiles.abilitiesUsed.length}/${rivalPiles.abilitiesRemoved.length}.`;
}

function recyclePilesIfComplete(piles) {
  if (piles.bakuganUsed.length === 3) {
    piles.bakuganUnused.push(...piles.bakuganUsed);
    piles.bakuganUsed.length = 0;
  }
  if (!piles.portalsUnused.length && piles.portalsUsed.length) {
    piles.portalsUnused.push(...piles.portalsUsed);
    piles.portalsUsed.length = 0;
  }
}

function pilesForOwner(owner) {
  return owner === 'player' ? playerPiles : rivalPiles;
}

function countTreatedUsedBakugan(owner) {
  return pilesForOwner(owner).bakuganUsed.filter(card => isSpecialTreatment(card)).length;
}

function getMatchPoints(owner) {
  const piles = pilesForOwner(owner);
  const otherPiles = pilesForOwner(owner === 'player' ? 'rival' : 'player');
  const poisonGroundPoints = otherPiles.portalsUsed.filter(card => isPortalEffect(card, 'Poison Ground')).length;
  return piles.points.length + poisonGroundPoints;
}

function resetUsedPortalRerollUsage(owner) {
  usedPortalRerollUsage[owner] = { coin: 0, card: 0 };
}

function countUsedPortalCards(owner) {
  const piles = pilesForOwner(owner);
  return piles.points.length + piles.portalsUsed.length;
}

function usedPortalRerollLimit(owner, type) {
  const cardsByType = {
    coin: ['Light Side', 'Dark Side', 'Water Side', 'Wind Side', 'Mountain Side'],
    card: ['Fire Lion']
  };
  const cards = cardsByType[type];
  if (!cards) return 0;
  const piles = pilesForOwner(owner);
  return [...piles.points, ...piles.portalsUsed]
    .filter(card => cards.some(name => isPortalEffect(card, name))).length;
}

function canUseUsedPortalReroll(owner, type) {
  const usage = usedPortalRerollUsage[owner]?.[type];
  return Number.isInteger(usage) && usage < usedPortalRerollLimit(owner, type);
}

function consumeUsedPortalReroll(owner, type) {
  if (!canUseUsedPortalReroll(owner, type)) return false;
  usedPortalRerollUsage[owner][type] += 1;
  return true;
}

function loadCoinSheet() {
  if (!coinSheetRequest) {
    coinSheetRequest = new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener('load', () => {
        if (image.naturalWidth < image.naturalHeight * 1.9) {
          reject(new Error('La imagen de moneda no contiene las caras de Dragonoid y Doom Card.'));
          return;
        }
        const source = `url("${image.src}")`;
        coinHeadsFace.style.backgroundImage = source;
        coinTailsFace.style.backgroundImage = source;
        resolve();
      }, { once: true });
      image.addEventListener('error', () => reject(new Error('No se pudo cargar bakugan_coins-heads _or_tails.png.')), { once: true });
      image.src = new URL('../bakugan_coins-heads _or_tails.png', import.meta.url).href;
    });
    coinSheetRequest.catch(() => { coinSheetRequest = null; });
  }
  return coinSheetRequest;
}

function centerCoinForToss() {
  coinFlipCoin.style.left = '50%';
  coinFlipCoin.style.top = '50%';
  coinFlipCoin.style.transform = 'translate(-50%, -50%)';
}

function flipCoinOnce(owner) {
  coinRerollPrompt.classList.add('hidden');
  coinFlipActions.replaceChildren();
  coinFlipAnnouncement.textContent = '';
  coinFlipCoin.classList.remove('is-tossing', 'is-result');
  coinFlipCoin.disabled = owner === 'rival';
  coinFlipCoin.setAttribute('aria-label', owner === 'rival'
    ? 'El rival lanza la moneda'
    : 'Arrastra y suelta para lanzar la moneda; un clic también la lanza');
  centerCoinForToss();
  return new Promise(resolve => {
    coinRoundResolver = resolve;
    if (owner === 'rival') window.setTimeout(() => { void resolveCoinFlip(); }, 450);
  });
}

function coinActionButton(label, action) {
  const button = document.createElement('button');
  button.className = 'mainButton';
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', action, { once: true });
  return button;
}

function waitForCoinDecision(owner, heads) {
  const hasCobrakus = pilesForOwner(owner).abilitiesUsed.some(card => portalEffectKey(card) === 'cobrakus');
  if (!canUseUsedPortalReroll(owner, 'coin') && !(hasCobrakus && !blueCobrakusCoinUsed[owner])) return Promise.resolve(false);
  if (owner === 'rival') return Promise.resolve(!heads && countUsedPortalCards(owner) > 0);
  coinRerollPrompt.classList.remove('hidden');
  coinFlipActions.replaceChildren();
  return new Promise(resolve => {
    coinFlipActions.append(
      coinActionButton('Sí', () => resolve(true)),
      coinActionButton('No', () => resolve(false))
    );
  });
}

async function resolveCoinFlip() {
  if (!coinRoundResolver || coinFlipInProgress) return;
  coinFlipInProgress = true;
  coinFlipCoin.disabled = true;
  const resolve = coinRoundResolver;
  coinRoundResolver = null;
  const heads = Math.random() < .5;
  coinRotationDegrees += heads ? 1080 : 1260;
  coinFlipCoin.classList.add('is-tossing');
  coinFlipDisc.style.transform = `rotateY(${coinRotationDegrees}deg)`;
  await wait(900);
  coinFlipCoin.classList.remove('is-tossing');
  coinFlipAnnouncement.textContent = heads ? 'Cara: Dragonoid.' : 'Sello: Doom Card.';
  coinFlipCoin.classList.add('is-result');
  await wait(1000);
  coinFlipInProgress = false;
  resolve(heads);
}

async function animateForcedCoinResult(heads) {
  coinFlipInProgress = true;
  coinFlipCoin.disabled = true;
  coinFlipAnnouncement.textContent = '';
  coinFlipCoin.classList.remove('is-result');
  coinFlipCoin.classList.add('is-tossing');
  coinRotationDegrees += heads ? 1080 : 1260;
  coinFlipDisc.style.transform = `rotateY(${coinRotationDegrees}deg)`;
  await wait(900);
  coinFlipCoin.classList.remove('is-tossing');
  coinFlipAnnouncement.textContent = heads ? 'Cara: Dragonoid.' : 'Sello: Doom Card.';
  coinFlipCoin.classList.add('is-result');
  await wait(1000);
  coinFlipInProgress = false;
}

async function tossCoin(owner) {
  if (owner !== 'player' && owner !== 'rival') throw new Error(`Propietario de moneda no válido: ${owner}.`);
  await loadCoinSheet();
  coinRotationDegrees = 0;
  coinFlipDisc.style.transition = 'none';
  coinFlipDisc.style.transform = 'rotateY(0deg)';
  coinFlipDisc.offsetWidth;
  coinFlipDisc.style.transition = '';
  coinFlipOverlay.classList.remove('hidden');
  try {
    let heads;
    let firstFlip = true;
    while (true) {
      const voidGroundActive = battleInProgress
        && currentBattleEntry
        && isGoldPortalEffect(currentBattleEntry.card, 'Void Ground');
      if (firstFlip && voidGroundActive && !voidGroundFirstCoinResolved[owner]) {
        heads = false;
        voidGroundFirstCoinResolved[owner] = true;
        await animateForcedCoinResult(heads);
      } else {
        heads = await flipCoinOnce(owner);
      }
      firstFlip = false;
      const reroll = await waitForCoinDecision(owner, heads);
      if (!reroll) return heads;
      if (consumeUsedPortalReroll(owner, 'coin')) continue;
      const hasCobrakus = pilesForOwner(owner).abilitiesUsed.some(card => portalEffectKey(card) === 'cobrakus');
      if (hasCobrakus && !blueCobrakusCoinUsed[owner]) {
        blueCobrakusCoinUsed[owner] = true;
        continue;
      }
      return heads;
    }
  } finally {
    coinRoundResolver = null;
    coinPointerId = null;
    coinFlipInProgress = false;
    coinFlipOverlay.classList.add('hidden');
    coinRerollPrompt.classList.add('hidden');
    coinFlipActions.replaceChildren();
  }
}

coinFlipCoin.addEventListener('pointerdown', event => {
  if (coinFlipCoin.disabled || !coinRoundResolver || coinFlipInProgress) return;
  event.preventDefault();
  coinPointerId = event.pointerId;
  const bounds = coinFlipCoin.getBoundingClientRect();
  coinPointerOffset = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  coinFlipCoin.setPointerCapture(event.pointerId);
});
coinFlipCoin.addEventListener('pointermove', event => {
  if (event.pointerId !== coinPointerId || !coinRoundResolver || coinFlipInProgress) return;
  const bounds = coinFlipCoin.getBoundingClientRect();
  const left = Math.max(0, Math.min(window.innerWidth - bounds.width, event.clientX - coinPointerOffset.x));
  const top = Math.max(0, Math.min(window.innerHeight - bounds.height, event.clientY - coinPointerOffset.y));
  coinFlipCoin.style.left = `${left}px`;
  coinFlipCoin.style.top = `${top}px`;
  coinFlipCoin.style.transform = 'none';
});
coinFlipCoin.addEventListener('pointerup', event => {
  if (event.pointerId !== coinPointerId) return;
  coinPointerId = null;
  void resolveCoinFlip();
});
coinFlipCoin.addEventListener('pointercancel', event => {
  if (event.pointerId !== coinPointerId) return;
  coinPointerId = null;
  centerCoinForToss();
});
coinFlipCoin.addEventListener('click', event => {
  if (!coinFlipCoin.disabled && event.detail === 0) void resolveCoinFlip();
});

function ownerHasUsedPortalEffect(owner, ...names) {
  return pilesForOwner(owner).portalsUsed.some(card => isPortalEffect(card, ...names));
}

function freeBoardCells(excluded = []) {
  const unavailable = new Set([
    ...boardPortals.map(portal => portal.cell),
    ...excluded
  ]);
  return cells.filter(cell => !unavailable.has(cell));
}

function createBoardPortal(card, cell, owner = card.owner) {
  const model = (owner === 'player' ? portalCard : opponentPortalCard).clone(true);
  const image = model.getObjectByName('portalCardImage');
  if (image) image.material = image.material.clone();
  model.visible = true;
  model.position.set(cell.x, .12, cell.z);
  model.scale.setScalar(.86);
  scene.add(model);
  const entry = {
    card,
    owner,
    cell,
    bakugan: [],
    mesh: model,
    portalBackTexture: image?.material.map || null
  };
  if (owner === 'player') {
    createPortalReviewMarker(entry);
  }
  boardPortals.push(entry);
  entry.portalArtworkReady = loadBoardPortalArtwork(entry);
  return entry;
}

async function loadBoardPortalArtwork(entry) {
  try {
    if (!entry.mesh.getObjectByName('portalCardImage')) {
      throw new Error(`No se encontró la imagen de la carta Portal ${entry.card.name}.`);
    }
    const { url } = await window.findBakuganPortalCardImage(entry.card.name, entry.card.color);
    const texture = await new Promise((resolve, reject) => {
      new THREE.TextureLoader().load(
        url,
        resolve,
        undefined,
        () => reject(new Error(`No se pudo cargar el arte Portal de ${entry.card.name}.`))
      );
    });
    if (!boardPortals.includes(entry)) {
      texture.dispose();
      return;
    }

    texture.colorSpace = THREE.SRGBColorSpace;
    entry.portalArtworkTexture = texture;
    applyHerculesFaceUpPortal(entry);
  } catch (error) {
    console.error(`No se pudo mostrar el arte Portal de ${entry.card.name}.`, error);
    if (boardPortals.includes(entry)) {
      phaseStatus.textContent = `No se pudo cargar la imagen de ${entry.card.name}: ${error.message}`;
    }
  }
}

function portalShouldBeFaceUp(entry) {
  if (!entry) return false;
  return entry.brawlPenaltyFaceUp
    || (entry.owner === 'rival' && greenPersistentEffects.hercules.player)
    || (entry.owner === 'player' && greenPersistentEffects.hercules.rival);
}

function applyHerculesFaceUpPortal(entry) {
  if (!entry) return;
  const image = entry.mesh?.getObjectByName('portalCardImage');
  if (!image) return;
  image.material.map = portalShouldBeFaceUp(entry)
    ? entry.portalArtworkTexture || entry.portalBackTexture
    : entry.portalBackTexture;
  image.material.needsUpdate = true;
}

function applyHerculesFaceUpState() {
  for (const entry of boardPortals) {
    applyHerculesFaceUpPortal(entry);
  }
}

async function loadBattlePortalArtwork(entry) {
  const image = entry.mesh.getObjectByName('portalCardImage');
  if (!image) throw new Error(`No se encontró la imagen de la carta Portal ${entry.card.name}.`);
  const { url } = await window.findBakuganPortalBattleCardImage(entry.card.name, entry.card.color);
  const texture = await new Promise((resolve, reject) => {
    new THREE.TextureLoader().load(
      url,
      resolve,
      undefined,
      () => reject(new Error(`No se pudo cargar el arte Portal de batalla de ${entry.card.name}.`))
    );
  });
  if (!boardPortals.includes(entry)) {
    texture.dispose();
    return;
  }

  texture.colorSpace = THREE.SRGBColorSpace;
  image.material.map = texture;
  image.material.needsUpdate = true;
  const previousTexture = entry.portalArtworkTexture;
  entry.portalArtworkTexture = texture;
  previousTexture?.dispose();
  battleCardImage.src = url;
  battleCardImage.alt = `Carta Portal ${entry.card.name}`;
  return url;
}

function setPortalReviewMarkers(visible) {
  setPortalReviewMarkersForEntries(visible, false);
}

function setPortalReviewMarkersForEntries(visible, includeRival) {
  for (const entry of boardPortals) {
    if (visible && includeRival && !entry.reviewMarker) createPortalReviewMarker(entry);
    if (entry.reviewMarker) entry.reviewMarker.visible = visible && (includeRival || entry.owner === 'player');
  }
}

function createPortalReviewMarker(entry) {
  const marker = new THREE.Mesh(portalReviewMarkerGeometry, portalReviewMarkerMaterial);
  marker.name = 'portalReviewMarker';
  marker.rotation.x = Math.PI;
  marker.position.set(entry.cell.x, 2.35, entry.cell.z);
  marker.visible = false;
  scene.add(marker);
  entry.reviewMarker = marker;
}

function updatePortalReviewMarkers() {
  const time = performance.now() * .001;
  boardPortals.forEach((entry, index) => {
    if (entry.reviewMarker?.visible) {
      entry.reviewMarker.position.y = 2.35 + Math.sin(time * 1.7 + index * .7) * .12;
    }
  });
}

function removeBoardPortal(entry) {
  const index = boardPortals.indexOf(entry);
  if (index >= 0) boardPortals.splice(index, 1);
  removeBrawlCardOverlay(entry);
  if (brawlCardEntry === entry) {
    brawlCardEntry = null;
    battleCardShowing = false;
    brawlFadeElapsed = 0;
  }
  entry.mesh.getObjectByName('portalCardImage')?.material.dispose();
  entry.portalArtworkTexture?.dispose();
  entry.mesh.removeFromParent();
  entry.reviewMarker?.removeFromParent();
  for (const bakuganCard of entry.bakugan) bakuganCard.fieldModel?.removeFromParent();
}

function addBattleAura(bakuganCard) {
  const fieldModel = bakuganCard.fieldModel;
  if (fieldModel.userData.battleAura) return;

  const attribute = bakuganCard.attribute.toLocaleLowerCase('en');
  const color = battleAuraColors[attribute];
  if (!color) throw new Error(`No existe color de aura para el atributo ${bakuganCard.attribute}.`);

  const aura = new THREE.Group();
  aura.position.y = .09;
  aura.scale.set(1, 1, .72);
  aura.userData.elapsed = 0;

  const fill = new THREE.Mesh(
    new THREE.CircleGeometry(.94, 24),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: .14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  fill.rotation.x = -Math.PI / 2;
  fill.position.y = -.015;
  aura.add(fill);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(.88, .055, 6, 24),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: .66,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  ring.rotation.x = -Math.PI / 2;
  aura.add(ring);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.04, .018, 5, 24),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: .4,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = .012;
  aura.add(outerRing);

  fieldModel.add(aura);
  fieldModel.userData.battleAura = aura;
}

function updateBattleAuras(dt) {
  for (const portal of boardPortals) {
    for (const bakuganCard of portal.bakugan) {
      const aura = bakuganCard.fieldModel?.userData.battleAura;
      if (!aura) continue;

      aura.userData.elapsed += dt;
      const pulse = Math.sin(aura.userData.elapsed * 3);
      const scale = 1 + pulse * .045;
      aura.scale.set(scale, 1, scale * .72);
      aura.children[0].material.opacity = .12 + pulse * .035;
      aura.children[1].material.opacity = .58 + pulse * .12;
      aura.children[2].material.opacity = .34 + pulse * .09;
      aura.rotation.y += dt * .12;
    }
  }
}

function moveBakuganToUsed(bakuganCard) {
  const piles = pilesForOwner(bakuganCard.owner);
  const availableIndex = piles.bakuganUnused.indexOf(bakuganCard);
  if (availableIndex >= 0) piles.bakuganUnused.splice(availableIndex, 1);
  delete bakuganCard.standingLaunchSequence;
  if (!piles.bakuganUsed.includes(bakuganCard)) piles.bakuganUsed.push(bakuganCard);
  recyclePilesIfComplete(piles);
}

function moveBakuganTrapToUsed(trap) {
  const piles = pilesForOwner(trap.owner);
  const availableIndex = piles.bakuganTrapUnused.indexOf(trap);
  if (availableIndex < 0) throw new Error(`${trap.name} ya no está en la pila de Trampas Bakugan sin usar.`);
  piles.bakuganTrapUnused.splice(availableIndex, 1);
  piles.bakuganTrapUsed.push(trap);
  updateMatchTracker();
}

function recycleBakuganForNextLaunch(owner) {
  const piles = pilesForOwner(owner);
  if (battleInProgress || state === 'battle' || !piles || piles.bakuganUnused.length) return [];

  const fieldBakugan = new Set(boardPortals.flatMap(portal => portal.bakugan)
    .filter(bakuganCard => bakuganCard.owner === owner));
  const recyclable = piles.bakuganUsed.filter(bakuganCard => !fieldBakugan.has(bakuganCard));
  if (!recyclable.length) return [];

  for (const bakuganCard of recyclable) {
    const usedIndex = piles.bakuganUsed.indexOf(bakuganCard);
    if (usedIndex >= 0) piles.bakuganUsed.splice(usedIndex, 1);
  }
  piles.bakuganUnused.push(...recyclable);
  updateMatchTracker();
  return recyclable;
}

function recycleOldestStandingBakuganForNextLaunch(owner) {
  const piles = pilesForOwner(owner);
  if (battleInProgress || state === 'battle' || !piles
    || piles.bakuganUnused.length || piles.bakuganUsed.length || piles.bakuganRemoved.length) {
    return null;
  }
  const entries = boardPortals.filter(entry =>
    entry.bakugan.some(bakuganCard => bakuganCard.owner === owner)
  );
  if (entries.length !== 3 || entries.some(entry => entry.bakugan.length !== 1)) return null;

  const standingBakugan = entries.map(entry => entry.bakugan[0]);
  if (standingBakugan.some(bakuganCard =>
    bakuganCard.owner !== owner || !Number.isInteger(bakuganCard.standingLaunchSequence)
  )) {
    return null;
  }

  const oldest = standingBakugan.reduce((first, next) =>
    next.standingLaunchSequence < first.standingLaunchSequence ? next : first
  );
  const entry = entries.find(portal => portal.bakugan.includes(oldest));
  entry.bakugan.splice(entry.bakugan.indexOf(oldest), 1);
  oldest.fieldModel?.removeFromParent();
  oldest.fieldModel = null;
  delete oldest.standingLaunchSequence;
  piles.bakuganUnused.push(oldest);
  updateMatchTracker();
  return oldest;
}

function recyclePlayerBakuganForNextLaunch() {
  const recyclable = recycleBakuganForNextLaunch('player');
  if (!recyclable.length) return '';
  return `${recyclable.length} Bakugan usados regresaron a la mano. Los invocados permanecen en sus Cartas Portal.`;
}

function createOpenedBakuganModel(bakuganCard, cell) {
  const model = (bakuganCard.owner === 'player' ? openedBakugan : openedOpponentBakugan).clone(true);
  model.visible = true;
  model.position.set(cell.x, PORTAL_CARD_Y, cell.z);
  model.scale.setScalar(1);
  model.traverse(object => {
    if (object.isSprite) object.material = object.material.clone();
  });
  scene.add(model);
  return model;
}

function addBakuganToPortal(entry, bakuganCard) {
  const piles = pilesForOwner(bakuganCard.owner);
  const availableIndex = piles.bakuganUnused.indexOf(bakuganCard);
  if (availableIndex >= 0) piles.bakuganUnused.splice(availableIndex, 1);
  if (!boardPortals.some(portal => portal.bakugan.includes(bakuganCard))) {
    bakuganCard.standingLaunchSequence = ++standingBakuganSequence[bakuganCard.owner];
  }
  bakuganCard.fieldModel = createOpenedBakuganModel(bakuganCard, entry.cell);
  entry.bakugan.push(bakuganCard);
  preloadMonsterSprite(bakuganCard);

  if (entry.bakugan.length === 1) {
    updateMatchTracker();
    return 'alone';
  }

  const [first, second] = entry.bakugan;
  if (first.owner === second.owner) {
    registerBrawlFault(bakuganCard.owner, bakuganCard);
    moveBakuganToUsed(first);
    moveBakuganToUsed(second);
    const ownerPiles = pilesForOwner(entry.owner);
    ownerPiles.portalsUnused.push(entry.card);
    removeBoardPortal(entry);
    updateMatchTracker();
    return 'same-owner';
  }

  currentPlayerBakugan = first.owner === 'player' ? first : second;
  currentRivalBakugan = first.owner === 'rival' ? first : second;
  currentBattleEntry = entry;
  currentTargetPortal = entry;
  selectedCell = entry.cell;
  updateMatchTracker();
  return 'battle';
}

function updateBrawlFaultDisplay() {
  playerBrawlFaultCountText.textContent = String(brawlFaultCounts.player);
  rivalBrawlFaultCountText.textContent = String(brawlFaultCounts.rival);
}

function registerBrawlFault(owner, bakuganCard) {
  if (!bakuganCard) throw new Error(`No se puede registrar una Falta de Brawl de ${owner} sin un Bakugan.`);
  brawlFaultCounts[owner] += 1;
  if (brawlFaultCounts[owner] >= 3
    && !pendingBrawlPenalties.some(penalty => penalty.owner === owner)) {
    pendingBrawlPenalties.push({ owner, bakuganCard });
  }
  updateBrawlFaultDisplay();
}

function registerNoBattleStandingFault(launchOwner) {
  const standingOwner = launchOwner === 'player' ? 'rival' : 'player';
  const standingBakugan = boardPortals.flatMap(entry =>
    entry.bakugan.filter(bakuganCard => bakuganCard.owner === standingOwner)
  );
  if (standingBakugan.length !== 3) return;
  const lastStandingBakugan = standingBakugan.reduce((latest, next) =>
    (next.standingLaunchSequence || 0) > (latest.standingLaunchSequence || 0) ? next : latest
  );
  registerBrawlFault(standingOwner, lastStandingBakugan);
}

function detachBakuganForBrawlPenalty(bakuganCard) {
  for (const entry of boardPortals) {
    const index = entry.bakugan.indexOf(bakuganCard);
    if (index >= 0) entry.bakugan.splice(index, 1);
  }
  bakuganCard.fieldModel?.removeFromParent();
  bakuganCard.fieldModel = null;
  delete bakuganCard.standingLaunchSequence;
  const piles = pilesForOwner(bakuganCard.owner);
  for (const pileName of ['bakuganUnused', 'bakuganUsed', 'bakuganRemoved']) {
    const pile = piles[pileName];
    if (!pile) continue;
    for (let index = pile.indexOf(bakuganCard); index >= 0; index = pile.indexOf(bakuganCard)) {
      pile.splice(index, 1);
    }
  }
}

function showBrawlPenaltyPortalDetails(entry) {
  const animation = brawlPenaltyAnimation;
  if (!animation || !boardPortals.includes(entry)) return;
  animation.hoveredPortal = entry;
  showPortalDetails(entry.card);
  brawlPenaltyPortalActions.classList.toggle(
    'hidden',
    !animation.userChooses || animation.stage !== 'playerChoice'
  );
}

function chooseBrawlPenaltyPortal() {
  const animation = brawlPenaltyAnimation;
  const entry = animation?.hoveredPortal;
  if (!animation?.userChooses || animation.stage !== 'playerChoice'
    || !entry || !boardPortals.includes(entry)) return;
  animation.entry = entry;
  animation.originalPortalScale = entry.mesh.scale.x;
  animation.startX = animation.bakuganModel.position.x;
  animation.startZ = animation.bakuganModel.position.z;
  animation.elapsed = 0;
  animation.stage = 'rivalApproach';
  closePortalDetails();
  setStatus('Carta Portal elegida');
  setHelp('Falta de Brawl del rival', `El Bakugan del rival se colocará en ${entry.card.name}.`);
}

function chooseAnotherBrawlPenaltyPortal() {
  if (!brawlPenaltyAnimation?.userChooses || brawlPenaltyAnimation.stage !== 'playerChoice') return;
  closePortalDetails();
  setStatus('Elige una Carta Portal para el rival');
}

function setBrawlPenaltyPortalsFaceUp(visible) {
  for (const entry of boardPortals) {
    entry.brawlPenaltyFaceUp = visible;
    applyHerculesFaceUpPortal(entry);
  }
}

function updateBrawlPenaltyCursor() {
  const animation = brawlPenaltyAnimation;
  if (!animation || !portalDetailsScreen.classList.contains('hidden')) return;
  raycaster.setFromCamera(mouseNdc, camera);
  if (animation.userChooses && animation.stage === 'playerChoice'
    && raycaster.ray.intersectPlane(groundPlane, tempPoint)) {
    const distance = Math.hypot(tempPoint.x, tempPoint.z - FIELD_CENTER_Z);
    const limit = FIELD_RADIUS - .8;
    const scale = distance > limit ? limit / distance : 1;
    animation.bakuganModel.position.x = tempPoint.x * scale;
    animation.bakuganModel.position.z = FIELD_CENTER_Z + (tempPoint.z - FIELD_CENTER_Z) * scale;
  }
}

async function createBrawlPenaltyMiniature(bakuganCard) {
  let texture;
  try {
    texture = await loadBakuganChoiceSpriteTexture(bakuganCard);
  } catch (error) {
    const fieldSprite = bakuganCard.fieldModel
      ? getFieldBakuganSprite(bakuganCard)
      : null;
    const launchSprite = bakuganCard.owner === 'player'
      ? openedBakuganSprite
      : openedOpponentBakuganSprite;
    texture = fieldSprite?.material.map || launchSprite.material.map;
    if (!texture) throw error;
    console.warn(`Se usará el sprite ya cargado para la Falta de Brawl de ${bakuganCard.name}.`, error);
  }

  const model = new THREE.Group();
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    alphaTest: .02,
    depthWrite: false
  }));
  sprite.position.y = .86;
  sprite.scale.set(1.72 * (texture.image.width / texture.image.height), 1.72, 1);
  model.add(sprite);
  model.position.set(0, PORTAL_CARD_Y, FIELD_CENTER_Z);
  scene.add(model);
  return model;
}

function beginBrawlPenaltyLanding(animation) {
  const { entry, bakuganCard } = animation;
  animation.stage = 'landing';
  animation.elapsed = 0;
  animation.cameraFrom = camera.position.clone();
  animation.targetFrom = cameraTarget.clone();
  animation.cameraTo = new THREE.Vector3(entry.cell.x, 6.6, entry.cell.z + 7.7);
  animation.targetTo = new THREE.Vector3(entry.cell.x, .3, entry.cell.z);
  animation.originalPortalScale = animation.originalPortalScale || entry.mesh.scale.x;
  animation.bakuganModel.position.set(entry.cell.x, 9.5, entry.cell.z);
  setStatus('El Bakugan castigado está cayendo');
  setHelp('Falta de Brawl', `${bakuganCard.name} desciende hacia ${entry.card.name}.`);
}

function playBrawlPenaltyLanding(entry, bakuganCard, bakuganModel, userChooses) {
  return new Promise(resolve => {
    const startX = bakuganModel.position.x;
    const startZ = bakuganModel.position.z;
    brawlPenaltyAnimation = {
      entry,
      bakuganCard,
      bakuganModel,
      userChooses,
      stage: 'rivalOrbit',
      elapsed: 0,
      startX,
      startZ,
      originalPortalScale: entry ? entry.mesh.scale.x : null,
      resolve
    };
    setStatus(userChooses ? 'El Bakugan está dando vueltas' : 'El rival está decidiendo dónde colocar el Bakugan');
    setHelp(
      userChooses ? 'Falta de Brawl del rival' : 'Falta de Brawl del usuario',
      userChooses
        ? 'Después del giro, elige en qué Carta Portal colocarás el Bakugan del rival.'
        : 'El Bakugan da una vuelta por la arena mientras el rival elige una Carta Portal.'
    );
    state = 'brawlPenaltyAnimation';
  });
}

function updateBrawlPenaltyAnimation(dt) {
  const animation = brawlPenaltyAnimation;
  if (!animation) return;
  animation.elapsed += dt;
  const { entry } = animation;

  if (animation.stage === 'rivalOrbit') {
    const angle = animation.elapsed * 8.5;
    animation.bakuganModel.position.set(
      Math.cos(angle) * 3.2,
      PORTAL_CARD_Y + .5 + Math.abs(Math.sin(angle * 1.4)) * .45,
      FIELD_CENTER_Z + Math.sin(angle) * 2.4
    );
    animation.bakuganModel.rotation.z += dt * 8.5;
    if (animation.elapsed >= (animation.userChooses ? 2 : 3)) {
      if (animation.userChooses) {
        animation.stage = 'playerChoice';
        animation.elapsed = 0;
        setStatus('Elige una Carta Portal para el rival');
        setHelp('Falta de Brawl del rival', 'Pasa el cursor por una carta para ver sus detalles y elige dónde colocar el Bakugan.');
        return;
      }
      animation.stage = 'rivalApproach';
      animation.elapsed = 0;
      animation.startX = animation.bakuganModel.position.x;
      animation.startZ = animation.bakuganModel.position.z;
    }
    return;
  }

  if (animation.stage === 'playerChoice') return;

  if (animation.stage === 'rivalApproach') {
    const progress = THREE.MathUtils.clamp(animation.elapsed / .5, 0, 1);
    const eased = easeInOut(progress);
    animation.bakuganModel.position.set(
      THREE.MathUtils.lerp(animation.startX, entry.cell.x, eased),
      PORTAL_CARD_Y + .5 + Math.sin(progress * Math.PI) * .32,
      THREE.MathUtils.lerp(animation.startZ, entry.cell.z, eased)
    );
    animation.bakuganModel.rotation.z += dt * 10;
    entry.mesh.scale.setScalar(animation.originalPortalScale || .86);
    if (progress >= 1) {
      animation.stage = 'rivalClick';
      animation.elapsed = 0;
      entry.mesh.scale.setScalar((animation.originalPortalScale || .86) * .9);
      setStatus(animation.userChooses ? 'Carta Portal elegida' : 'El rival eligió esta Carta Portal');
    }
    return;
  }

  if (animation.stage === 'rivalClick') {
    animation.bakuganModel.position.set(entry.cell.x, PORTAL_CARD_Y + .18, entry.cell.z);
    animation.bakuganModel.rotation.z = -.15;
    if (animation.elapsed >= .16) beginBrawlPenaltyLanding(animation);
    return;
  }

  const progress = THREE.MathUtils.clamp(animation.elapsed / 3, 0, 1);
  const eased = easeInOut(progress);
  camera.position.lerpVectors(animation.cameraFrom, animation.cameraTo, eased);
  cameraTarget.lerpVectors(animation.targetFrom, animation.targetTo, eased);
  camera.lookAt(cameraTarget);
  animation.bakuganModel.position.set(entry.cell.x, THREE.MathUtils.lerp(9.5, PORTAL_CARD_Y, eased), entry.cell.z);
  animation.bakuganModel.rotation.z += dt * 8;
  entry.mesh.scale.setScalar((animation.originalPortalScale || .86) * (1 - Math.sin(progress * Math.PI) * .08));
  if (progress < 1) return;

  entry.mesh.scale.setScalar(animation.originalPortalScale || .86);
  brawlPenaltyAnimation = null;
  animation.resolve(entry);
}

async function choosePortalForBrawlPenalty(penalty) {
  if (!boardPortals.length) {
    throw new Error('No hay Cartas Portal en el campo para aplicar la Falta de Brawl.');
  }
  await Promise.all(boardPortals.map(entry => entry.portalArtworkReady));
  const bakuganCard = penalty.bakuganCard;
  const existingFieldModel = bakuganCard.fieldModel;
  const previousFieldModelVisibility = existingFieldModel?.visible;
  const bakuganModel = await createBrawlPenaltyMiniature(bakuganCard);
  const sphere = bakuganCard.owner === 'player' ? bakugan : opponentBakugan;
  const spherePatch = bakuganCard.owner === 'player' ? topPatch : opponentTopPatch;
  const openedSphere = bakuganCard.owner === 'player' ? openedBakugan : openedOpponentBakugan;
  brawlPenaltyCameraPosition.copy(camera.position);
  brawlPenaltyCameraTarget.copy(cameraTarget);
  const previousSphereVisibility = sphere.visible;
  const previousTopPatchVisibility = spherePatch.visible;
  const previousOpenedVisibility = openedSphere.visible;
  if (existingFieldModel) existingFieldModel.visible = false;
  sphere.visible = false;
  spherePatch.visible = false;
  openedSphere.visible = false;
  setPortalReviewMarkersForEntries(true, true);
  setBrawlPenaltyPortalsFaceUp(true);
  closePortalDetails();
  phaseScreen.classList.add('hidden');
  reviewPortalsButton.classList.add('hidden');
  camera.position.set(0, 12, 10);
  cameraTarget.set(0, 0, -1.5);
  camera.lookAt(cameraTarget);

  try {
    const userChooses = penalty.owner === 'rival';
    let selectedPortal = null;
    if (!userChooses) {
      const rivalPortals = boardPortals.filter(entry =>
        entry.bakugan.some(card => card.owner === 'rival')
      );
      const choices = rivalPortals.length ? rivalPortals : boardPortals;
      selectedPortal = choices[Math.floor(Math.random() * choices.length)];
    }
    return await playBrawlPenaltyLanding(selectedPortal, bakuganCard, bakuganModel, userChooses);
  } finally {
    brawlPenaltyAnimation = null;
    closePortalDetails();
    setPortalReviewMarkers(false);
    setBrawlPenaltyPortalsFaceUp(false);
    bakuganModel.removeFromParent();
    bakuganModel.traverse(object => {
      if (object.isSprite) object.material.dispose();
    });
    if (existingFieldModel) existingFieldModel.visible = previousFieldModelVisibility;
    sphere.visible = previousSphereVisibility;
    spherePatch.visible = previousTopPatchVisibility;
    openedSphere.visible = previousOpenedVisibility;
    camera.position.copy(brawlPenaltyCameraPosition);
    cameraTarget.copy(brawlPenaltyCameraTarget);
    camera.lookAt(cameraTarget);
    state = 'ready';
  }
}

async function showBrawlPenaltyIntro(owner) {
  brawlPenaltyIntroOwner.textContent = owner === 'player' ? '(Usuario)' : '(Rival)';
  brawlPenaltyIntroScreen.classList.remove('hidden');
  await new Promise(resolve => window.setTimeout(resolve, 2000));
  brawlPenaltyIntroScreen.classList.add('hidden');
}

async function resolvePendingBrawlPenalties() {
  if (brawlPenaltyResolutionPromise) return brawlPenaltyResolutionPromise;
  brawlPenaltyResolutionPromise = (async () => {
    while (pendingBrawlPenalties.length) {
      const penalty = pendingBrawlPenalties[0];
      await showBrawlPenaltyIntro(penalty.owner);
      const selectedPortal = await choosePortalForBrawlPenalty(penalty);
      if (!selectedPortal || !boardPortals.includes(selectedPortal)) {
        throw new Error('La Carta Portal elegida para la Falta de Brawl ya no está en el campo.');
      }

      pendingBrawlPenalties.shift();
      brawlFaultCounts[penalty.owner] = Math.max(0, brawlFaultCounts[penalty.owner] - 3);
      updateBrawlFaultDisplay();
      detachBakuganForBrawlPenalty(penalty.bakuganCard);
      const outcome = addBakuganToPortal(selectedPortal, penalty.bakuganCard);
      updateMatchTracker();
      if (outcome === 'battle') {
        await beginBattle();
        return true;
      }
      if (outcome === 'same-owner') {
        setStatus('Bakugan recuperados');
        setHelp('Falta de Brawl aplicada', 'Los Bakugan aliados se recuperaron según la regla normal de la Carta Portal.');
      } else {
        setStatus('Falta de Brawl aplicada');
        setHelp('Bakugan colocado', `${penalty.bakuganCard.name} se colocó en ${selectedPortal.card.name}.`);
      }
    }
    return false;
  })();
  try {
    return await brawlPenaltyResolutionPromise;
  } finally {
    brawlPenaltyResolutionPromise = null;
  }
}

async function processPendingBrawlPenalties() {
  try {
    return await resolvePendingBrawlPenalties();
  } catch (error) {
    console.error('No se pudo resolver una Falta de Brawl.', error);
    showPhase('Falta de Brawl', 'No se pudo completar la colocación forzada.', 'ERROR');
    setStatus('Falta de Brawl pendiente');
    setHelp('No se pudo aplicar la falta', error.message);
    phaseStatus.textContent = error.message;
    return true;
  }
}

function setBallAttribute(ballMesh, attribute) {
  const colors = attributeMaterials[attribute.toLocaleLowerCase('en')];
  if (!colors) return;
  ballMesh.material = new THREE.MeshLambertMaterial({
    color: colors[0],
    emissive: colors[1]
  });
}

function setDualMagnetVisibility(topMagnet, bakuganCard) {
  topMagnet.visible = isPreyasDouble(bakuganCard);
}

function showPhase(title, description, tag = 'TU TURNO') {
  phaseTag.textContent = tag;
  phaseTitle.textContent = title;
  phaseDescription.textContent = description;
  phaseDescription.hidden = !description;
  phaseChoices.classList.remove('portalChoices');
  phaseChoices.classList.remove('bakuganChoices');
  phaseChoices.replaceChildren();
  phaseStatus.textContent = '';
  phaseScreen.classList.remove('bakuganChoicePhase');
  phaseScreen.classList.remove('hidden');
}

function hidePhase() {
  phaseScreen.classList.add('hidden');
}

function createPortalPowerValues(card) {
  const values = document.createElement('div');
  values.className = 'portalPowerValues';
  values.setAttribute('role', 'group');
  values.setAttribute('aria-label', `Aumento de G-Power por atributo para ${card.name}`);

  for (const attribute of portalPowerAttributes) {
    const item = document.createElement('span');
    item.className = 'portalPowerValue';
    const rawValue = card.power?.[attribute.key];
    const value = Number(rawValue);
    const circle = document.createElement('span');
    circle.className = `portalPowerCircle ${attribute.key}`;
    if (card.highlight_bonus === attribute.key) circle.classList.add('highlight-bonus');
    const circleValue = String(Number.isFinite(value) ? value : 0);
    circle.textContent = circleValue;
    if (/^\d{4}$/.test(circleValue)) circle.classList.add('four-digit-power');
    item.setAttribute('role', 'img');
    item.setAttribute('aria-label', `${attribute.label}: ${circle.textContent} G`);
    circle.title = `${attribute.label}: ${circle.textContent} G`;
    item.append(circle);
    values.append(item);
  }

  return values;
}

async function getPortalCardEffectText(card) {
  const savedSpanishEffect = stripCardMarkup(card.effectEs || card.effect || '');
  if (savedSpanishEffect) return savedSpanishEffect;
  if (card.effectEn) return translateCardEffect(stripCardMarkup(card.effectEn));

  const effect = await getPortalEffect(card);
  const spanishEffect = stripCardMarkup(effect.effectEs || '');
  if (spanishEffect) return spanishEffect;
  if (effect.effectEn) throw new Error('Se encontró el efecto, pero no se pudo traducir al español.');
  return '';
}

function closePortalDetails() {
  portalDetailsRequest++;
  portalDetailsScreen.classList.add('hidden');
  brawlPenaltyPortalActions.classList.add('hidden');
  if (brawlPenaltyAnimation) brawlPenaltyAnimation.hoveredPortal = null;
}

function showPortalDetails(card, battleCard = false) {
  const request = ++portalDetailsRequest;
  brawlPenaltyPortalActions.classList.add('hidden');
  const tier = portalColorLabels[card.color] || 'desconocido';
  portalDetailsScreen.classList.remove('hidden');
  portalDetailName.textContent = card.name;
  portalDetailTier.textContent = `Portal ${tier}`;
  portalDetailsStatus.textContent = '';
  portalDetailImageStatus.textContent = 'Cargando imagen local…';
  portalDetailImageStatus.hidden = false;
  portalDetailPowerValues.replaceChildren(createPortalPowerValues(card));

  const image = document.createElement('img');
  image.id = 'portalDetailImage';
  image.alt = `Carta Portal ${card.name}`;
  image.hidden = true;
  image.decoding = 'async';
  image.addEventListener('load', () => {
    if (request !== portalDetailsRequest) return;
    image.hidden = false;
    portalDetailImageStatus.hidden = true;
  }, { once: true });
  image.addEventListener('error', () => {
    if (request !== portalDetailsRequest) return;
    portalDetailImageStatus.textContent = 'No se pudo mostrar la imagen';
    portalDetailsStatus.textContent = `No se pudo cargar la imagen local de ${card.name}.`;
  }, { once: true });
  portalDetailImage.replaceWith(image);
  portalDetailImage = image;

  const loadCardImage = battleCard
    ? window.findBakuganPortalBattleCardImage
    : window.findBakuganPortalCardImage;
  loadCardImage(card.name, card.color)
    .then(result => {
      if (request !== portalDetailsRequest) return;
      if (!result?.url) {
        portalDetailImageStatus.textContent = 'Imagen no encontrada';
        portalDetailsStatus.textContent = `No se encontró la imagen local de ${card.name}.`;
        return;
      }
      image.src = result.url;
    })
    .catch(error => {
      if (request !== portalDetailsRequest) return;
      console.error(`No se pudo cargar la imagen local de ${card.name}.`, error);
      portalDetailImageStatus.textContent = 'Error al buscar la imagen';
      portalDetailsStatus.textContent = `No se pudo cargar la imagen de ${card.name}: ${error.message}`;
    });

  getPortalCardEffectText(card)
    .then(text => {
      if (request !== portalDetailsRequest) return;
      const hasPowerValues = Object.values(card.power || {}).some(value => value != null && Number.isFinite(Number(value)));
      portalDetailEffect.textContent = text || (hasPowerValues
        ? 'Suma el G-Power indicado al atributo del Bakugan.'
        : 'Esta carta no tiene ningún efecto especial.');
    })
    .catch(error => {
      if (request !== portalDetailsRequest) return;
      console.error(`No se pudo cargar el efecto en español de ${card.name}.`, error);
      portalDetailEffect.textContent = 'No se pudo cargar el efecto en español.';
      portalDetailsStatus.textContent = `No se pudo cargar el efecto de ${card.name}: ${error.message}`;
    });
}

function showBattleDetails(title, description, detailItems) {
  hideAbilityCardTooltip();
  clearBattleShowcase();
  battleScreen.classList.remove('abilitySelectionScreen', 'trapChoiceScreen', 'trapActivationScreen');
  battleScreen.classList.remove('hasSelectedAbilities');
  battleParticipantCards.setAttribute('aria-hidden', 'true');
  battleChoices.classList.remove('abilitySelectionChoices');
  abilityConfirmSlot.replaceChildren();
  battleTitle.textContent = title;
  battleDescription.textContent = description;
  battleDetails.replaceChildren();
  for (const item of detailItems) {
    const article = document.createElement('article');
    article.className = 'powerReveal';
    const heading = document.createElement('strong');
    heading.textContent = item.title;
    article.append(heading, document.createTextNode(item.text));
    battleDetails.append(article);
  }
  battleChoices.replaceChildren();
  battleStatus.textContent = '';
  battleScreen.classList.remove('hidden');
}

function hideBattle() {
  hideAbilityCardTooltip();
  clearBattleShowcase();
  resetBattleTrapDisplay();
  battleScreen.classList.remove('abilitySelectionScreen', 'trapChoiceScreen', 'trapActivationScreen', 'trapPortalReviewScreen');
  battleScreen.classList.remove('hasSelectedAbilities');
  battleParticipantCards.setAttribute('aria-hidden', 'true');
  battleChoices.classList.remove('abilitySelectionChoices');
  abilityConfirmSlot.replaceChildren();
  battleScreen.classList.add('hidden');
}

function clearBattleShowcase() {
  battleScreen.classList.remove('portalCardRevealScreen', 'portalEffectDisplayScreen', 'battlePowerChangeScreen', 'trapChoiceScreen', 'trapActivationScreen', 'trapPortalReviewScreen');
  if (battleCardImage.parentElement !== battlePanel) battlePanel.prepend(battleCardImage);
  if (battleTag.parentElement !== battlePanel) battlePanel.insertBefore(battleTag, battleHeader);
  trapChoicePanel.classList.add('hidden');
  trapActivationAnimation.classList.add('hidden');
  battleChoices.classList.remove('trapAttributeChoices');
  trapActivationAnimation.classList.remove('play');
  battleParticipantCards.setAttribute('aria-hidden', 'true');
  setBattlePrintedGPowerTooltipVisible(playerBattleCard, false);
  setBattlePrintedGPowerTooltipVisible(rivalBattleCard, false);
  battleCardImage.src = defaultBattleCardImageSrc;
  battleCardImage.alt = 'Carta Portal Brawl';
  for (const bonus of battleParticipantCards.querySelectorAll('.battleGPowerBonus')) {
    bonus.textContent = '';
    bonus.classList.remove('is-visible', 'is-fading');
  }
}

function resetBattleTrapDisplay() {
  for (const element of [playerBattleTrap, rivalBattleTrap]) {
    element.classList.add('hidden');
    const image = element.querySelector('img');
    image.removeAttribute('src');
    image.alt = '';
  }
  trapChoicePanel.classList.add('hidden');
  trapChoiceAttributes.replaceChildren();
  trapActivationAnimation.classList.add('hidden');
  trapActivationAnimation.classList.remove('play');
  trapActivationImage.removeAttribute('src');
  playerTrapDecisionActive = false;
  battleTrapPortalReviewActive = false;
  reviewPortalsButton.classList.add('hidden');
  reviewPortalsButton.textContent = 'Revisar cartas en campo';
  reviewPortalsButton.setAttribute('aria-pressed', 'false');
  battleScreen.classList.remove('trapPortalReviewScreen');
  battleTrapAttributeChanges.clear();
  battleNoAttributeBakugan.clear();
}

function showBattleTrapMiniature(owner, trap, imageUrl) {
  const element = owner === 'player' ? playerBattleTrap : rivalBattleTrap;
  const image = element.querySelector('img');
  image.alt = `${trap.name} de atributo ${trap.attribute}`;
  image.src = imageUrl;
  element.classList.remove('hidden');
}

function renderTrapChoiceAttributes(trap) {
  trapChoiceAttributes.replaceChildren();
  for (const attribute of trap.changeAttributes) {
    const item = document.createElement('span');
    item.className = 'trapChoiceAttribute';
    const symbol = document.createElement('span');
    symbol.className = `portalPowerCircle ${attribute.toLocaleLowerCase('en')}`;
    symbol.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.textContent = attribute;
    item.append(symbol, label);
    trapChoiceAttributes.append(item);
  }
}

async function showTrapChoicePanel(trap, title, description) {
  const imageUrl = await loadBakuganTrapMiniature(trap);
  setBattleShowcaseScreen('trapChoiceScreen', true);
  battleTitle.textContent = title;
  battleDescription.textContent = description;
  battleDetails.replaceChildren();
  battleChoices.replaceChildren();
  battleStatus.textContent = '';
  trapChoiceImage.src = imageUrl;
  trapChoiceImage.alt = `${trap.name} de atributo ${trap.attribute}`;
  trapChoiceName.textContent = `${trap.name} · ${trap.attribute}`;
  trapChoiceDescription.textContent = description;
  renderTrapChoiceAttributes(trap);
  trapChoicePanel.classList.remove('hidden');
  await updateBattleParticipantCards();
  return imageUrl;
}

async function playTrapActivationAnimation(imageUrl) {
  setBattleShowcaseScreen('trapActivationScreen', true);
  trapActivationImage.src = imageUrl;
  trapActivationAnimation.classList.remove('hidden');
  void trapActivationAnimation.offsetWidth;
  trapActivationAnimation.classList.add('play');
  await wait(1000);
  trapActivationAnimation.classList.remove('play');
  trapActivationAnimation.classList.add('hidden');
}

function waitForTrapAttributeChoice(trap) {
  return new Promise(resolve => {
    showTrapChoicePanel(
      trap,
      'Elige atributo a cambiar:',
      `Elige uno de los dos atributos disponibles para el Bakugan ${trap.attribute}.`
    ).then(() => {
      battleChoices.classList.add('trapAttributeChoices');
      for (const attribute of trap.changeAttributes) {
        const button = document.createElement('button');
        button.className = 'phaseChoice trapAttributeOption';
        button.type = 'button';
        const symbol = document.createElement('span');
        symbol.className = `portalPowerCircle ${attribute.toLocaleLowerCase('en')}`;
        symbol.setAttribute('aria-hidden', 'true');
        const label = document.createElement('strong');
        label.textContent = attribute;
        button.setAttribute('aria-label', `Cambiar a ${attribute}`);
        button.append(symbol, label);
        button.addEventListener('click', () => {
          trapChoicePanel.classList.add('hidden');
          battleChoices.replaceChildren();
          battleChoices.classList.remove('trapAttributeChoices');
          resolve(attribute);
        }, { once: true });
        battleChoices.append(button);
      }
    }).catch(error => {
      console.error(`No se pudo mostrar la elección de atributo de ${trap.name}.`, error);
      battleTitle.textContent = 'No se pudo cargar la elección de atributo';
      battleDescription.textContent = error.message;
      trapChoicePanel.classList.add('hidden');
      battleStatus.textContent = 'La Trampa Bakugan ya fue activada; la batalla continuará sin cambiar el atributo.';
      const continueButton = document.createElement('button');
      continueButton.className = 'mainButton';
      continueButton.type = 'button';
      continueButton.textContent = 'Continuar';
      continueButton.addEventListener('click', () => resolve(null), { once: true });
      battleChoices.replaceChildren(continueButton);
    });
  });
}

async function showPlayerTrapDecision(trap) {
  const isZoack = trap.name.toLocaleLowerCase('en') === 'zoack';
  const imageUrl = await showTrapChoicePanel(
    trap,
    '¿Quieres activar tu Trampa Bakugan?',
    isZoack
      ? `Al activarla, Zoack cambiará el atributo del Bakugan a ${trap.changeAttribute}.`
      : 'Puedes activarla ahora o conservarla para otro turno.'
  );
  playerTrapDecisionActive = true;
  battleTrapPortalReviewActive = false;
  reviewPortalsButton.textContent = 'Revisar carta Portal';
  reviewPortalsButton.setAttribute('aria-pressed', 'false');
  reviewPortalsButton.classList.remove('hidden');
  return new Promise(resolve => {
    const activate = document.createElement('button');
    activate.className = 'mainButton';
    activate.type = 'button';
    activate.textContent = 'ACTIVAR';
    const keep = document.createElement('button');
    keep.className = 'phaseChoice';
    keep.type = 'button';
    keep.textContent = 'Conservarlo';
    keep.addEventListener('click', () => {
      finishPlayerTrapDecision();
      trapChoicePanel.classList.add('hidden');
      battleChoices.replaceChildren();
      resolve(null);
    }, { once: true });
    activate.addEventListener('click', async () => {
      activate.disabled = true;
      keep.disabled = true;
      finishPlayerTrapDecision();
      try {
        moveBakuganTrapToUsed(trap);
        await playTrapActivationAnimation(imageUrl);
        showBattleTrapMiniature('player', trap, imageUrl);
        resolve(isZoack ? trap.changeAttribute : await waitForTrapAttributeChoice(trap));
      } catch (error) {
        console.error(`No se pudo activar la Trampa Bakugan ${trap.name}.`, error);
        battleTitle.textContent = 'No se pudo activar la Trampa Bakugan';
        battleDescription.textContent = error.message;
        trapChoicePanel.classList.add('hidden');
        battleStatus.textContent = 'La batalla continuará sin cambiar el atributo.';
        const continueButton = document.createElement('button');
        continueButton.className = 'mainButton';
        continueButton.type = 'button';
        continueButton.textContent = 'Continuar';
        continueButton.addEventListener('click', () => resolve(null), { once: true });
        battleChoices.replaceChildren(continueButton);
      }
    }, { once: true });
    battleChoices.replaceChildren(activate, keep);
  });
}

function finishPlayerTrapDecision() {
  playerTrapDecisionActive = false;
  battleTrapPortalReviewActive = false;
  battleScreen.classList.remove('trapPortalReviewScreen');
  reviewPortalsButton.classList.add('hidden');
  reviewPortalsButton.textContent = 'Revisar cartas en campo';
  reviewPortalsButton.setAttribute('aria-pressed', 'false');
}

async function setBattleBakuganAttribute(bakuganCard, attribute, trackOriginal = true) {
  if (bakuganCard.attribute === attribute) return;
  const updatedCard = { ...bakuganCard, attribute };
  const [monsterTexture] = await Promise.all([
    loadMonsterSpriteTexture(updatedCard, bakuganCard.owner === 'player'),
    loadBakuganMiniature(updatedCard, bakuganCard.owner === 'player')
  ]);
  const monsterSprite = getFieldBakuganSprite(bakuganCard);
  if (trackOriginal && !battleTrapAttributeChanges.has(bakuganCard)) {
    battleTrapAttributeChanges.set(bakuganCard, bakuganCard.attribute);
  }
  bakuganCard.attribute = attribute;
  monsterSprite.material.map = monsterTexture;
  monsterSprite.material.needsUpdate = true;
  setBallAttribute(bakuganCard.owner === 'player' ? ball : opponentBall, attribute);
}

async function restoreBattleTrapAttributes() {
  for (const [bakuganCard, originalAttribute] of battleTrapAttributeChanges) {
    try {
      await setBattleBakuganAttribute(bakuganCard, originalAttribute, false);
    } catch (error) {
      bakuganCard.attribute = originalAttribute;
      setBallAttribute(bakuganCard.owner === 'player' ? ball : opponentBall, originalAttribute);
      console.error(`No se pudo restaurar el atributo de ${bakuganCard.name} al terminar la batalla.`, error);
      battleStatus.textContent = `No se pudo actualizar su imagen restaurada: ${error.message}`;
    }
  }
  battleTrapAttributeChanges.clear();
  battleNoAttributeBakugan.clear();
  try {
    await updateBattleParticipantCards();
  } catch (error) {
    console.error('No se pudieron actualizar las miniaturas tras restaurar los atributos.', error);
    battleStatus.textContent = `No se pudieron actualizar las miniaturas: ${error.message}`;
  }
}

function portalEffectKey(cardOrName) {
  const name = typeof cardOrName === 'string' ? cardOrName : cardOrName?.name;
  return String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function isPortalEffect(card, ...names) {
  if (card?.color !== 'bronze') return false;
  const key = portalEffectKey(card);
  return names.some(name => portalEffectKey(name) === key);
}

function isSilverPortalEffect(card, ...names) {
  if (card?.color !== 'silver') return false;
  const key = portalEffectKey(card);
  return names.some(name => portalEffectKey(name) === key);
}

function isGoldPortalEffect(card, ...names) {
  if (card?.color !== 'gold') return false;
  const key = portalEffectKey(card);
  return names.some(name => portalEffectKey(name) === key);
}

function getPortalCardBonus(card, bakuganCard, attribute = bakuganCard?.attribute) {
  if (!card || !bakuganCard || battleNoAttributeBakugan.has(bakuganCard)) return 0;
  if (isPortalEffect(card, 'Prism Gate') && isSpecialTreatment(bakuganCard)) return 0;
  if (isPortalEffect(card, 'Metal Powered Suit') && !bakuganCard.metalEquipped) return 0;
  const attributeKey = String(attribute || '').toLocaleLowerCase('en');
  const bonus = Number(card.power?.[attributeKey]) || 0;
  const receivesAdditionalBonus = (
    isPortalEffect(card, 'Altair') && normalizeBakuganName(bakuganCard.name).includes('altair')
  ) || (
    isPortalEffect(card, 'Building Blocks') && isMaxusComponent(bakuganCard.name)
  ) || (
    card.color === 'gold'
    && String(card.effectEs || '').includes('bonificación adicional de Poder G de esta carta')
    && normalizeBakuganName(bakuganCard.name) === normalizeBakuganName(card.name)
  );
  let result = receivesAdditionalBonus ? bonus * 2 : bonus;
  const owner = bakuganCard.owner;
  if (owner && pilesForOwner(owner)?.abilitiesUsed.some(item => portalEffectKey(item) === 'brilliantnight')) {
    const bakuganAttribute = String(bakuganCard.attribute || '').toLocaleLowerCase('en');
    const highlighted = getHighlightedPortalBonus(card);
    if (isSpecialTreatment(bakuganCard)
      && ['darkus', 'haos'].includes(bakuganAttribute)
      && highlighted > bonus) result = highlighted;
  }
  if (owner && pilesForOwner(owner)?.abilitiesUsed.some(item => portalEffectKey(item) === 'dustdevil')) {
    const bakuganAttribute = String(bakuganCard.attribute || '').toLocaleLowerCase('en');
    const highlighted = getHighlightedPortalBonus(card);
    if (isSpecialTreatment(bakuganCard)
      && ['subterra', 'ventus'].includes(bakuganAttribute)
      && highlighted > bonus) result = highlighted;
  }
  if (owner && pilesForOwner(owner)?.abilitiesUsed.some(item => portalEffectKey(item) === 'larslion')) {
    const opponent = owner === 'player' ? currentRivalBakugan : currentPlayerBakugan;
    const ownPrinted = Number(bakuganCard.gPower) || 0;
    const opponentPrinted = Number(opponent?.gPower) || 0;
    if (ownPrinted <= opponentPrinted) result += bonus;
  }
  if (owner && pilesForOwner(owner)?.abilitiesUsed.some(item => portalEffectKey(item) === 'similarcrush')) {
    const opponent = owner === 'player' ? currentRivalBakugan : currentPlayerBakugan;
    if (String(bakuganCard.attribute).toLocaleLowerCase('en') === String(opponent?.attribute).toLocaleLowerCase('en')) result += 100;
  }
  if (owner && pilesForOwner(owner)?.abilitiesUsed.some(item => portalEffectKey(item) === 'oppositecrush')) {
    const opponent = owner === 'player' ? currentRivalBakugan : currentPlayerBakugan;
    const opposite = {
      pyrus: 'aquos', aquos: 'pyrus',
      subterra: 'ventus', ventus: 'subterra',
      darkus: 'haos', haos: 'darkus'
    }[String(bakuganCard.attribute).toLocaleLowerCase('en')];
    if (opposite && String(opponent?.attribute).toLocaleLowerCase('en') === opposite) result += 100;
  }
  if (isGoldPortalEffect(card, 'Lone Wolf') && boardPortals.length === 1) result *= 2;
  return result;
}

function getHighlightedPortalBonus(card) {
  return Math.max(0, ...portalPowerAttributes.map(attribute => Number(card.power?.[attribute.key]) || 0));
}

function getHighlightedPortalAttribute(card) {
  const highlightedBonus = getHighlightedPortalBonus(card);
  if (highlightedBonus <= 0) return null;
  return portalPowerAttributes.find(attribute => Number(card.power?.[attribute.key]) === highlightedBonus)?.label || null;
}

function ownerBakuganAttributes(owner) {
  const deck = owner === 'player' ? playerDeck : rivalDeck;
  return deck?.bakugan.map(card => String(card.attribute).toLocaleLowerCase('en')) || [];
}

function ownerHasTriColorTeam(owner) {
  return new Set(ownerBakuganAttributes(owner)).size >= 3;
}

function ownerHasMonochromeTeam(owner) {
  const attributes = ownerBakuganAttributes(owner);
  return attributes.length === 3 && new Set(attributes).size === 1;
}

function removeBakuganFromPile(piles, card, sourceKey) {
  const source = piles[sourceKey];
  const index = source.findIndex(item => item === card
    || (card.id != null && item.id === card.id)
    || (card.id == null && item.name === card.name && item.color === card.color));
  return index >= 0 ? source.splice(index, 1)[0] : null;
}

function addBakuganToUsedWithoutRecycle(card) {
  const piles = pilesForOwner(card.owner);
  const availableIndex = piles.bakuganUnused.indexOf(card);
  if (availableIndex >= 0) piles.bakuganUnused.splice(availableIndex, 1);
  if (!piles.bakuganUsed.includes(card)) piles.bakuganUsed.push(card);
}

async function chooseBakuganForEffect(owner, cards, title, description) {
  if (owner === 'rival') return cards[0] || null;
  if (!cards.length) return null;
  return new Promise(resolve => {
    showPhase(title, description, 'ELIGE TU BAKUGAN');
    phaseScreen.classList.add('effectChoiceScreen');
    phaseScreen.classList.add('bakuganChoicePhase');
    phaseChoices.classList.add('bakuganChoices');
    let selected = null;
    const confirm = document.createElement('button');
    confirm.className = 'mainButton effectChoiceConfirm';
    confirm.type = 'button';
    confirm.disabled = true;
    confirm.textContent = 'CONFIRMAR';
    confirm.addEventListener('click', () => {
      if (!selected) return;
      hidePhase();
      phaseScreen.classList.remove('effectChoiceScreen');
      resolve(selected);
    }, { once: true });
    const cancel = document.createElement('button');
    cancel.className = 'mainButton effectChoiceCancel';
    cancel.type = 'button';
    cancel.textContent = 'CANCELAR';
    cancel.addEventListener('click', () => {
      hidePhase();
      phaseScreen.classList.remove('effectChoiceScreen');
      resolve(null);
    }, { once: true });

    for (const card of cards) {
      const button = document.createElement('button');
      button.className = `phaseChoice bakuganChoice attribute-${card.attribute.toLocaleLowerCase('en')}`;
      button.type = 'button';
      button.setAttribute('aria-pressed', 'false');
      const artwork = document.createElement('span');
      artwork.className = 'bakuganChoiceArtwork';
      const image = document.createElement('img');
      image.className = 'bakuganChoiceImage';
      image.alt = '';
      image.hidden = true;
      const placeholder = document.createElement('span');
      placeholder.className = 'bakuganChoiceImagePlaceholder';
      placeholder.textContent = 'Cargando imagen…';
      artwork.append(image, placeholder);
      const copy = document.createElement('span');
      copy.className = 'bakuganChoiceCopy';
      const name = document.createElement('strong');
      name.textContent = card.name;
      const detail = document.createElement('small');
      detail.textContent = `${card.attribute} · ${card.gPower}G`;
      copy.append(name, detail);
      button.append(artwork, copy);
      button.addEventListener('click', () => {
        selected = card;
        for (const choice of phaseChoices.querySelectorAll('.bakuganChoice')) {
          choice.setAttribute('aria-pressed', String(choice === button));
        }
        confirm.disabled = false;
        phaseStatus.textContent = `${card.name} seleccionado. Confirma para continuar.`;
      });
      phaseChoices.append(button);
      loadBakuganChoiceImage(image, placeholder, card);
    }
    phaseChoices.append(confirm, cancel);
  });
}

async function showBakuganSwapDecision(title, current, candidate) {
  showPhase(title, 'Compara ambos Bakugan y elige si deseas realizar el intercambio.', 'INTERCAMBIO');
  return new Promise(resolve => {
    phaseChoices.replaceChildren();
    const cards = [current, candidate];
    for (const card of cards) {
      const button = document.createElement('button');
      button.className = `phaseChoice bakuganChoice attribute-${String(card.attribute || '').toLocaleLowerCase('en')}`;
      button.type = 'button';
      button.disabled = true;
      button.innerHTML = `<strong>${card.name}</strong><small>${card.attribute || ''} · ${card.gPower || 0}G</small>`;
      phaseChoices.append(button);
    }
    const accept = document.createElement('button');
    accept.className = 'mainButton';
    accept.type = 'button';
    accept.textContent = 'CONFIRMAR';
    accept.addEventListener('click', () => {
      hidePhase();
      resolve(true);
    }, { once: true });
    const decline = document.createElement('button');
    decline.className = 'phaseChoice';
    decline.type = 'button';
    decline.textContent = 'DENEGARSE';
    decline.addEventListener('click', () => {
      hidePhase();
      resolve(false);
    }, { once: true });
    phaseChoices.append(accept, decline);
  });
}

async function chooseAbilityAttribute(title, attributes, description = 'Elige el nuevo atributo.') {
  showPhase(title, description, 'CAMBIO DE ATRIBUTO');
  return new Promise(resolve => {
    phaseChoices.replaceChildren();
    let selected = null;
    const confirm = document.createElement('button');
    confirm.className = 'mainButton';
    confirm.type = 'button';
    confirm.disabled = true;
    confirm.textContent = 'CONFIRMAR';
    confirm.addEventListener('click', () => {
      if (!selected) return;
      hidePhase();
      resolve(selected);
    }, { once: true });
    const cancel = document.createElement('button');
    cancel.className = 'mainButton effectChoiceCancel';
    cancel.type = 'button';
    cancel.textContent = 'CANCELAR';
    cancel.addEventListener('click', () => {
      hidePhase();
      resolve(null);
    }, { once: true });
    for (const attribute of attributes) {
      const button = document.createElement('button');
      button.className = `phaseChoice attributeChoice attribute-${attribute.toLocaleLowerCase('en')}`;
      button.type = 'button';
      button.innerHTML = `<strong>${attribute}</strong>`;
      button.addEventListener('click', () => {
        selected = attribute;
        for (const choice of phaseChoices.querySelectorAll('.attributeChoice')) {
          choice.setAttribute('aria-pressed', String(choice === button));
        }
        confirm.disabled = false;
      });
      phaseChoices.append(button);
    }
    phaseChoices.append(confirm, cancel);
  });
}

function namesShareSignificantText(first, second) {
  const normalizeNameText = name => normalizeBakuganName(name).replace(/[^a-z0-9]/g, '');
  const a = normalizeNameText(first);
  const b = normalizeNameText(second);
  if (!a || !b) return false;
  if (a.includes(b) || b.includes(a)) return true;
  const shorter = a.length <= b.length ? a : b;
  const longer = a.length <= b.length ? b : a;
  for (let length = Math.min(shorter.length, 5); length >= 4; length -= 1) {
    for (let start = 0; start <= shorter.length - length; start += 1) {
      if (longer.includes(shorter.slice(start, start + length))) return true;
    }
  }
  return false;
}

async function animateBakuganReplacement(fieldModel, replacement) {
  const originalScale = fieldModel.scale.clone();
  const start = performance.now();
  await new Promise(resolve => {
    const animate = () => {
      const progress = Math.min((performance.now() - start) / 180, 1);
      fieldModel.scale.setScalar(THREE.MathUtils.lerp(originalScale.x, .01, progress));
      if (progress < 1) requestAnimationFrame(animate);
      else resolve();
    };
    requestAnimationFrame(animate);
  });
  await setBakuganSprite(getFieldBakuganSprite(fieldModel), replacement, replacement.owner === 'player');
  fieldModel.scale.setScalar(.01);
  const revealStart = performance.now();
  await new Promise(resolve => {
    const animate = () => {
      const progress = Math.min((performance.now() - revealStart) / 180, 1);
      fieldModel.scale.setScalar(THREE.MathUtils.lerp(.01, originalScale.x, progress));
      if (progress < 1) requestAnimationFrame(animate);
      else resolve();
    };
    requestAnimationFrame(animate);
  });
}

async function replaceBattleParticipant(owner, replacement, sourceKey) {
  const piles = pilesForOwner(owner);
  const isPlayer = owner === 'player';
  const participant = isPlayer ? currentPlayerBakugan : currentRivalBakugan;
  const fieldModel = participant.fieldModel;
  const entry = currentBattleEntry;
  const index = entry.bakugan.indexOf(participant);
  if (!fieldModel || index < 0) throw new Error(`No se pudo reemplazar a ${participant.name}.`);
  const removed = removeBakuganFromPile(piles, replacement, sourceKey);
  if (!removed) throw new Error(`No se pudo tomar a ${replacement.name} de la pila ${sourceKey}.`);
  addBakuganToUsedWithoutRecycle(participant);
  delete replacement.displayForm;
  replacement.fieldModel = fieldModel;
  entry.bakugan[index] = replacement;
  if (isPlayer) currentPlayerBakugan = replacement;
  else currentRivalBakugan = replacement;
  preloadMonsterSprite(replacement);
  await animateBakuganReplacement(fieldModel, replacement);
  updateMatchTracker();
  return { previous: participant, replacement };
}

async function replaceBattleParticipantWithUnusedReturn(owner, replacement) {
  const piles = pilesForOwner(owner);
  const isPlayer = owner === 'player';
  const participant = isPlayer ? currentPlayerBakugan : currentRivalBakugan;
  const fieldModel = participant.fieldModel;
  const entry = currentBattleEntry;
  const index = entry.bakugan.indexOf(participant);
  if (!fieldModel || index < 0) throw new Error(`No se pudo reemplazar a ${participant.name}.`);
  const removed = removeBakuganFromPile(piles, replacement, 'bakuganUnused');
  if (!removed) throw new Error(`No se pudo tomar a ${replacement.name} de la pila de no usados.`);
  if (!piles.bakuganUnused.includes(participant)) piles.bakuganUnused.push(participant);
  delete replacement.displayForm;
  participant.fieldModel = null;
  replacement.fieldModel = fieldModel;
  entry.bakugan[index] = replacement;
  if (isPlayer) currentPlayerBakugan = replacement;
  else currentRivalBakugan = replacement;
  preloadMonsterSprite(replacement);
  await animateBakuganReplacement(fieldModel, replacement);
  updateMatchTracker();
  return { previous: participant, replacement };
}

async function chooseBattleParticipantReplacement(chooserOwner, candidates, title, description) {
  const selected = await chooseBakuganForEffect(chooserOwner, candidates.map(candidate => candidate.card), title, description);
  return candidates.find(candidate => candidate.card === selected) || null;
}

async function chooseBakuganAndPortal(owner, bakuganCards, portalEntries) {
  if (owner === 'rival') return { bakugan: bakuganCards[0] || null, portal: portalEntries[0] || null };
  if (!bakuganCards.length || !portalEntries.length) return { bakugan: null, portal: null };
  return new Promise(resolve => {
    showPhase('Dragonoid Nexus', 'Elige un Bakugan sin usar y una Carta Portal vacía. Confirma cuando hayas elegido ambas.', 'ELIGE BAKUGAN Y PORTAL');
    phaseScreen.classList.add('effectChoiceScreen');
    phaseChoices.classList.add('bakuganChoices');
    let selectedBakugan = null;
    let selectedPortal = null;
    const confirm = document.createElement('button');
    confirm.className = 'mainButton effectChoiceConfirm';
    confirm.type = 'button';
    confirm.disabled = true;
    confirm.textContent = 'CONFIRMAR';

    function updateSelection() {
      confirm.disabled = !selectedBakugan || !selectedPortal;
      phaseStatus.textContent = selectedBakugan && selectedPortal
        ? `${selectedBakugan.name} irá a ${selectedPortal.card.name}. Confirma para continuar.`
        : 'Selecciona un Bakugan y una Carta Portal vacía.';
    }

    for (const card of bakuganCards) {
      const button = document.createElement('button');
      button.className = `phaseChoice bakuganChoice attribute-${card.attribute.toLocaleLowerCase('en')}`;
      button.type = 'button';
      button.setAttribute('aria-pressed', 'false');
      button.innerHTML = `<strong>${card.name}</strong><small>${card.attribute} · ${card.gPower}G</small>`;
      button.addEventListener('click', () => {
        selectedBakugan = card;
        for (const choice of phaseChoices.querySelectorAll('[data-choice-kind="bakugan"]')) {
          choice.setAttribute('aria-pressed', String(choice === button));
        }
        updateSelection();
      });
      button.dataset.choiceKind = 'bakugan';
      phaseChoices.append(button);
    }
    for (const entry of portalEntries) {
      const button = document.createElement('button');
      button.className = 'phaseChoice';
      button.type = 'button';
      button.setAttribute('aria-pressed', 'false');
      button.innerHTML = `<strong>${entry.card.name}</strong><small>Carta Portal vacía · ${entry.owner === 'player' ? 'tuya' : 'del rival'}</small>`;
      button.addEventListener('click', () => {
        selectedPortal = entry;
        for (const choice of phaseChoices.querySelectorAll('[data-choice-kind="portal"]')) {
          choice.setAttribute('aria-pressed', String(choice === button));
        }
        updateSelection();
      });
      button.dataset.choiceKind = 'portal';
      phaseChoices.append(button);
    }
    confirm.addEventListener('click', () => {
      if (!selectedBakugan || !selectedPortal) return;
      hidePhase();
      phaseScreen.classList.remove('effectChoiceScreen');
      resolve({ bakugan: selectedBakugan, portal: selectedPortal });
    }, { once: true });
    phaseChoices.append(confirm);
    updateSelection();
  });
}

function moveAbilityCards(piles, cards, fromKey, toKey) {
  const source = piles[fromKey];
  const destination = piles[toKey];
  const moved = [];
  for (const card of cards) {
    const index = source.findIndex(item => item === card
      || (card.id != null && item.id === card.id)
      || (card.id == null && item.name === card.name && item.color === card.color));
    if (index >= 0) moved.push(...source.splice(index, 1));
  }
  destination.push(...moved);
  return moved;
}

async function chooseAbilityPileCards(cards, {
  title,
  description,
  minimum = 1,
  maximum = 1
}) {
  if (!cards.length) return [];
  return new Promise(resolve => {
    hideAbilityCardTooltip();
    clearBattleShowcase();
    battleScreen.classList.add('abilitySelectionScreen');
    battleScreen.classList.remove('hasSelectedAbilities');
    battleParticipantCards.setAttribute('aria-hidden', 'false');
    battleChoices.classList.add('abilitySelectionChoices');
    battleScreen.classList.remove('hidden');
    battleTitle.textContent = title;
    battleDescription.textContent = description;
    battleDetails.replaceChildren();
    battleChoices.replaceChildren();
    abilityConfirmSlot.replaceChildren();
    battleStatus.textContent = '';
    updateBattleParticipantCards().catch(error => {
      console.error('No se pudieron cargar las miniaturas de los Bakugan durante la selección de cartas.', error);
      battleStatus.textContent = `No se pudieron cargar las miniaturas: ${error.message}`;
    });

    const selected = new Set();
    const hand = document.createElement('div');
    hand.className = 'abilityHand';
    hand.classList.toggle('centered', cards.length <= 6);
    const buttons = [];
    const selectionStatus = document.createElement('p');
    selectionStatus.className = 'phaseStatus';
    const actions = document.createElement('div');
    actions.className = 'abilityActions';
    const confirm = document.createElement('button');
    confirm.className = 'mainButton';
    confirm.type = 'button';
    confirm.addEventListener('click', () => resolve([...selected]), { once: true });
    const cancel = document.createElement('button');
    cancel.className = 'mainButton effectChoiceCancel';
    cancel.type = 'button';
    cancel.textContent = 'Cancelar';
    cancel.addEventListener('click', () => resolve([]), { once: true });

    function updateSelection() {
      for (const [card, button] of buttons) {
        button.setAttribute('aria-pressed', String(selected.has(card)));
      }
      confirm.disabled = selected.size < minimum || selected.size > maximum;
      confirm.textContent = `Confirmar elección (${selected.size})`;
      selectionStatus.textContent = minimum
        ? `Selecciona al menos ${minimum} carta${minimum === 1 ? '' : 's'} para continuar.`
        : 'Puedes confirmar sin mover cartas.';
    }

    for (const card of cards) {
      const button = document.createElement('button');
      button.className = `phaseChoice abilityChoice abilityCard-${card.color}`;
      button.type = 'button';
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', `Seleccionar Carta de Habilidad ${card.name}`);
      const colorLabel = document.createElement('small');
      colorLabel.className = 'abilityCardColor';
      colorLabel.textContent = `HABILIDAD ${({ red: 'ROJA', green: 'VERDE', blue: 'AZUL' })[card.color] || String(card.color).toUpperCase()}`;
      const name = document.createElement('strong');
      name.className = 'abilityCardName';
      name.textContent = card.name;
      const hint = document.createElement('small');
      hint.className = 'abilityCardHint';
      hint.textContent = 'Pulsa para elegir';
      button.append(colorLabel, name, hint);
      button.addEventListener('click', () => {
        if (selected.has(card)) {
          selected.delete(card);
        } else {
          if (maximum === 1) selected.clear();
          if (selected.size >= maximum) return;
          selected.add(card);
        }
        updateSelection();
      });
      buttons.push([card, button]);
      hand.append(button);
    }

    actions.append(selectionStatus, cancel);
    abilityConfirmSlot.append(confirm);
    battleChoices.append(hand, actions);
    updateSelection();
  });
}

async function showEffectTie(reason, title = 'EMPATE DE EFECTO') {
  showBattleDetails(title, reason, []);
  battleStatus.textContent = 'No se aplica el efecto de la Carta Portal.';
  await wait(1200);
}

function loadBakuganMiniature(bakuganCard, flipHorizontally = false) {
  const name = bakuganSpriteKey(bakuganCard.name);
  const attribute = bakuganCard.attribute.toLocaleLowerCase('en').replace(/[^a-z]/g, '');
  const flipVertically = shouldFlipPreyasDoubleSphereVertically(bakuganCard);
  const cacheKey = `${name}:${attribute}:${flipHorizontally ? 'flipped-horizontally' : 'normal'}:${flipVertically ? 'flipped-vertically' : 'normal'}`;
  if (!bakuganMiniatureRequests.has(cacheKey)) {
    const request = loadBakuganSpriteTexture(bakuganCard, flipHorizontally)
      .then(texture => texture.image.toDataURL());
    bakuganMiniatureRequests.set(cacheKey, request);
    request.catch(() => bakuganMiniatureRequests.delete(cacheKey));
  }
  return bakuganMiniatureRequests.get(cacheKey);
}

function setBattlePrintedGPowerTooltipVisible(participant, visible) {
  const tooltip = participant.querySelector('.battlePrintedGPowerTooltip');
  tooltip.setAttribute('aria-hidden', String(!visible));
  participant.classList.toggle('hasPrintedGPowerTooltip', visible);
}

function bindBattlePrintedGPowerTooltip(participant, image) {
  if (image.dataset.printedGPowerTooltipBound === 'true') return;
  image.dataset.printedGPowerTooltipBound = 'true';

  let touchHoldTimer = null;
  let touchPointerId = null;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchHoldTriggered = false;
  const endTouchHold = event => {
    if (event.pointerId !== touchPointerId) return;
    window.clearTimeout(touchHoldTimer);
    touchHoldTimer = null;
    touchPointerId = null;
    if (touchHoldTriggered) setBattlePrintedGPowerTooltipVisible(participant, false);
    touchHoldTriggered = false;
  };

  image.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && innerWidth > 600) {
      setBattlePrintedGPowerTooltipVisible(participant, true);
    }
  });
  image.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') setBattlePrintedGPowerTooltipVisible(participant, false);
  });
  image.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || innerWidth > 600) return;
    event.preventDefault();
    window.clearTimeout(touchHoldTimer);
    touchPointerId = event.pointerId;
    touchStartX = event.clientX;
    touchStartY = event.clientY;
    touchHoldTriggered = false;
    touchHoldTimer = window.setTimeout(() => {
      if (touchPointerId !== event.pointerId || !image.isConnected) return;
      touchHoldTriggered = true;
      setBattlePrintedGPowerTooltipVisible(participant, true);
    }, 500);
  });
  image.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch' || event.pointerId !== touchPointerId) return;
    if (Math.hypot(event.clientX - touchStartX, event.clientY - touchStartY) > 12) {
      endTouchHold(event);
    }
  });
  image.addEventListener('pointerup', endTouchHold);
  image.addEventListener('pointercancel', endTouchHold);
  image.addEventListener('contextmenu', event => {
    if (innerWidth <= 600) event.preventDefault();
  });
}

bindBattlePrintedGPowerTooltip(playerBattleCard, playerBattleCard.querySelector('.battleParticipantImage'));
bindBattlePrintedGPowerTooltip(rivalBattleCard, rivalBattleCard.querySelector('.battleParticipantImage'));

async function updateBattleParticipantCard(element, bakuganCard, powerValue = Number(bakuganCard.gPower) || 0) {
  if (!bakuganCard) return;
  const image = element.querySelector('.battleParticipantImage');
  const power = element.querySelector('.battleParticipantGPower');
  const attributeSymbol = element.querySelector('.battleAttributeSymbol');
  const hasBattleAttribute = !battleNoAttributeBakugan.has(bakuganCard);
  const printedGPower = Number(
    bakuganCard.formGPowers?.[bakuganCard.displayForm]
      ?? bakuganCard.printedGPower
      ?? bakuganCard.gPower
  ) || 0;
  const printedGPowerTooltip = element.querySelector('.battlePrintedGPowerTooltip');
  printedGPowerTooltip.textContent = `G impreso: ${printedGPower} G`;
  image.alt = `${bakuganCard.name} en forma Bakugan abierto. G impreso: ${printedGPower} G.`;
  image.setAttribute('aria-describedby', printedGPowerTooltip.id);
  image.draggable = false;
  const displayedPower = Math.round(powerValue);
  power.textContent = `${displayedPower} G`;
  power.classList.toggle('four-digit-power', /^\d{4}$/.test(String(displayedPower)));
  attributeSymbol.className = `portalPowerCircle battleAttributeSymbol ${hasBattleAttribute ? bakuganCard.attribute.toLocaleLowerCase('en') : 'no-attribute'}`;
  element.setAttribute('aria-label', `${bakuganCard.name}, ${Math.round(powerValue)} G, ${hasBattleAttribute ? `atributo ${bakuganCard.attribute}` : 'sin atributo'}`);
  image.src = await loadBakuganMiniature(bakuganCard, bakuganCard.owner === 'player');
}

async function updateBattleParticipantCards(playerPower = playerBattlePower, rivalPower = rivalBattlePower) {
  await Promise.all([
    updateBattleParticipantCard(playerBattleCard, currentPlayerBakugan, playerPower),
    updateBattleParticipantCard(rivalBattleCard, currentRivalBakugan, rivalPower)
  ]);
}

function setBattleShowcaseScreen(className, showParticipants) {
  battleScreen.classList.remove('abilitySelectionScreen', 'hasSelectedAbilities', 'portalCardRevealScreen', 'portalEffectDisplayScreen', 'battlePowerChangeScreen', 'trapChoiceScreen', 'trapActivationScreen', 'trapPortalReviewScreen', 'hidden');
  trapChoicePanel.classList.add('hidden');
  trapActivationAnimation.classList.add('hidden');
  trapActivationAnimation.classList.remove('play');
  battleScreen.classList.add(className);
  battleParticipantCards.setAttribute('aria-hidden', String(!showParticipants));
  battleChoices.classList.remove('abilitySelectionChoices', 'trapAttributeChoices');
  abilityConfirmSlot.replaceChildren();
}

function setBattleParticipantPower(element, bakuganCard, value) {
  if (!bakuganCard) return;
  const displayedPower = Math.round(value);
  const power = element.querySelector('.battleParticipantGPower');
  power.textContent = `${displayedPower} G`;
  power.classList.toggle('four-digit-power', /^\d{4}$/.test(String(displayedPower)));
  const hasBattleAttribute = !battleNoAttributeBakugan.has(bakuganCard);
  element.setAttribute('aria-label', `${bakuganCard.name}, ${displayedPower} G, ${hasBattleAttribute ? `atributo ${bakuganCard.attribute}` : 'sin atributo'}`);
}

async function animateBattlePowerValues(fromPlayer, fromRival, toPlayer, toRival, duration = 1500, showPowerChangeScreen = true) {
  if (fromPlayer === toPlayer && fromRival === toRival) return;
  if (showPowerChangeScreen) setBattleShowcaseScreen('battlePowerChangeScreen', true);
  return new Promise(resolve => {
    const startedAt = performance.now();
    const valueAtProgress = (from, to, progress) => {
      if (progress >= 1 || from === to) return to;
      const difference = to - from;
      const steps = Math.ceil(Math.abs(difference) / 10);
      const completedSteps = Math.floor(progress * steps);
      return from + Math.sign(difference) * Math.min(Math.abs(difference), completedSteps * 10);
    };
    const renderFrame = now => {
      const progress = Math.min(1, (now - startedAt) / duration);
      setBattleParticipantPower(playerBattleCard, currentPlayerBakugan, valueAtProgress(fromPlayer, toPlayer, progress));
      setBattleParticipantPower(rivalBattleCard, currentRivalBakugan, valueAtProgress(fromRival, toRival, progress));
      if (progress >= 1) resolve();
      else requestAnimationFrame(renderFrame);
    };
    requestAnimationFrame(renderFrame);
  });
}

async function showPortalCardReveal(entry, imageUrl, playerBaseGPower, rivalBaseGPower) {
  battleCardImage.src = imageUrl;
  battleCardImage.alt = `Carta Portal ${entry.card.name}`;
  try {
    await updateBattleParticipantCards(playerBaseGPower, rivalBaseGPower);
  } catch (error) {
    console.error('No se pudieron cargar las miniaturas de los Bakugan durante el anuncio de la Carta Portal.', error);
    battleStatus.textContent = `No se pudieron cargar las miniaturas: ${error.message}`;
  }
  setBattleShowcaseScreen('portalCardRevealScreen', true);
  await wait(1000);
}

async function animatePortalAttributeBonuses(playerBaseGPower, rivalBaseGPower, playerBonus, rivalBonus) {
  if (!playerBonus && !rivalBonus) return;
  setBattleShowcaseScreen('battlePowerChangeScreen', true);
  const playerBonusLabel = playerBattleCard.querySelector('.battleGPowerBonus');
  const rivalBonusLabel = rivalBattleCard.querySelector('.battleGPowerBonus');
  if (playerBonus) {
    playerBonusLabel.textContent = `${playerBonus > 0 ? '+' : ''}${playerBonus}G`;
    playerBonusLabel.classList.add('is-visible');
  }
  if (rivalBonus) {
    rivalBonusLabel.textContent = `${rivalBonus > 0 ? '+' : ''}${rivalBonus}G`;
    rivalBonusLabel.classList.add('is-visible');
  }
  await wait(200);
  playerBonusLabel.classList.add('is-fading');
  rivalBonusLabel.classList.add('is-fading');
  await animateBattlePowerValues(playerBaseGPower, rivalBaseGPower, playerBattlePower, rivalBattlePower, 300);
  for (const label of [playerBonusLabel, rivalBonusLabel]) {
    label.textContent = '';
    label.classList.remove('is-visible', 'is-fading');
  }
}

async function showPortalEffectBanner(entry, effectDescription) {
  battleCardImage.src = entry.portalBattleImageUrl;
  battleCardImage.alt = `Carta Portal ${entry.card.name}`;
  battleTitle.textContent = entry.card.name;
  battleDescription.textContent = effectDescription;
  setBattleShowcaseScreen('portalEffectDisplayScreen', false);
  await wait(1500);
}

function populatePortalChoices(cards) {
  phaseChoices.classList.add('portalChoices');
  for (const card of cards) {
    const button = document.createElement('button');
    button.className = 'phaseChoice portalChoice';
    button.type = 'button';
    const artwork = document.createElement('div');
    artwork.className = 'portalChoiceArtwork';
    const sprite = document.createElement('div');
    sprite.className = 'portalChoiceSprite';
    sprite.setAttribute('aria-hidden', 'true');

    const name = document.createElement('strong');
    name.textContent = card.name;
    const detail = document.createElement('small');
    detail.textContent = `Portal ${portalColorLabels[card.color]}`;
    const effect = document.createElement('span');
    effect.className = 'portalCardEffect';
    effect.textContent = 'Cargando efecto…';
    button.append(artwork, name, detail, effect, createPortalPowerValues(card));
    button.addEventListener('click', () => {
      currentPlayerPortal = card;
      selectedCell = null;
      opponentCell = null;
      hidePhase();
      state = 'place';
      setStatus('Coloca tu carta');
      setHelp('Coloca tu carta', `${card.name} seleccionada. Toca o haz clic en un espacio de la arena.`);
      cells.forEach((cell, i) => {
        const occupied = boardPortals.some(portal => portal.cell === cell);
        cellBaseMaterials[i].emissiveIntensity = occupied ? .22 : .75;
        cellBaseMaterials[i].emissive.setHex(occupied ? 0x641d2a : 0x05223d);
      });
      camera.position.set(0, 26, FIELD_CENTER_Z);
      cameraTarget.set(0, 0, FIELD_CENTER_Z);
      camera.lookAt(cameraTarget);
    });
    phaseChoices.append(button);

    try {
      const cardSprite = window.findBakuganPortalCardSprite(card.name, card.color);
      const column = (cardSprite.cell - 1) % cardSprite.columns;
      const row = Math.floor((cardSprite.cell - 1) / cardSprite.columns);
      sprite.style.backgroundImage = `url("${cardSprite.url}")`;
      sprite.style.backgroundSize = `${cardSprite.columns * 100}% ${cardSprite.rows * 100}%`;
      sprite.style.backgroundPosition = `${column / (cardSprite.columns - 1) * 100}% ${row / (cardSprite.rows - 1) * 100}%`;
      artwork.append(sprite);
    } catch (error) {
      console.error(`No se pudo preparar la imagen local de la carta ${card.name}.`, error);
      phaseStatus.textContent = `No se pudo cargar la imagen de ${card.name}: ${error.message}`;
    }

    getPortalCardEffectText(card)
        .then(text => {
          if (!button.isConnected) return;
          if (text) {
            effect.textContent = text;
            return;
          }
          const hasPowerValues = Object.values(card.power || {}).some(value => value != null && Number.isFinite(Number(value)));
          effect.textContent = hasPowerValues
            ? 'Suma el G-Power indicado al atributo del Bakugan.'
            : 'No hay un efecto escrito disponible para esta carta.';
        })
        .catch(error => {
          console.error(`No se pudo cargar el efecto en español de ${card.name}.`, error);
          effect.textContent = 'No se pudo cargar el efecto en español.';
          phaseStatus.textContent = `No se pudo cargar el efecto de ${card.name}: ${error.message}`;
        });
  }
  if (!cards.length) {
    const continueButton = document.createElement('button');
    continueButton.className = 'phaseChoice';
    continueButton.type = 'button';
    continueButton.innerHTML = '<strong>Continuar sin colocar Portal</strong><small>No hay cartas Portal disponibles; busca una que siga en el campo.</small>';
    continueButton.addEventListener('click', () => {
      currentPlayerPortal = null;
      hidePhase();
      if (!rivalPortalPlacement) placeRivalPortal();
      startRoundThrow();
    }, { once: true });
    phaseChoices.append(continueButton);
  }
}

function redLaunchCardMatchesBakugan(card, bakugan) {
  const key = portalEffectKey(card);
  if (redLaunchCardAttributes[key] && !redLaunchCardAttributes[key].includes(bakugan.attribute)) return false;
  if (['predictablemuck', 'predictabledamp', 'predictablesmoke'].includes(key)
    && !hasBakuganCategory(bakugan, 'bakutactix')) return false;
  if (key === 'predictablestink'
    && !['nova', 'aqua', 'zephyros'].some(fragment => normalizeBakuganName(bakugan.name).includes(fragment))) return false;
  if (key === 'bolcanon' && !normalizeBakuganName(bakugan.name).includes('bolcanon')) return false;
  if (key === 'dualelfinrevolution'
    && !['elfin', 'preyas'].some(fragment => normalizeBakuganName(bakugan.name).includes(fragment))) return false;
  if (key === 'hakapoid' && !normalizeBakuganName(bakugan.name).includes('hakapoid')) return false;
  if (key === 'alphapercivalcyclone' && !hasBakuganCategory(bakugan, 'spintop')) return false;
  if (key.startsWith('bigand') && !hasEvolutionPhase(bakugan)) return false;
  return true;
}

function redLaunchRetryCount(key) {
  if (['goforperfect', 'bolcanon', 'dualelfinrevolution', 'bigandsolid', 'bigandmysterious', 'bigandwindy', 'bigandbright'].includes(key)) return 2;
  if (['ahandup', 'darkwindmaster', 'doubleedge', 'evilpower', 'flashlance',
    'hakapoid', 'hotwindmaster', 'lighttheground', 'mudmaster', 'practicedearth',
    'practicedflame', 'practicedgloom', 'practicedlight', 'practicedwater',
    'practicedwind', 'shunsthrow', 'sunfiremaster', 'waterthedarkness'].includes(key)) return 0;
  return 1;
}

function inspectPortalCard(card) {
  return new Promise(resolve => {
    portalDetailsClose.addEventListener('click', resolve, { once: true });
    showPortalDetails(card);
  });
}

async function showSpyPlainInspection() {
  const slots = [
    ...playerPiles.abilitiesUnused.map((card, index) => ({ card, owner: 'player', index })),
    ...rivalPiles.abilitiesUnused.map((card, index) => ({ card, owner: 'rival', index }))
  ];
  if (slots.length < 2) return;

  const selectedSlots = await new Promise(resolve => {
    const selected = new Set();
    hideAbilityCardTooltip();
    clearBattleShowcase();
    battleScreen.classList.add('abilitySelectionScreen');
    battleScreen.classList.remove('hidden');
    battleTitle.textContent = 'Spy Plain: elige dos cartas ocultas';
    battleDescription.textContent = 'Selecciona dos Cartas de Habilidad sin usar. Sus nombres y efectos se mostrarán después de confirmar.';
    battleChoices.replaceChildren();
    abilityConfirmSlot.replaceChildren();

    const selectionStatus = document.createElement('p');
    selectionStatus.setAttribute('aria-live', 'polite');
    const confirm = document.createElement('button');
    confirm.className = 'mainButton';
    confirm.type = 'button';
    confirm.textContent = 'Revelar cartas seleccionadas';
    confirm.disabled = true;
    confirm.addEventListener('click', () => resolve([...selected]));
    const cancel = document.createElement('button');
    cancel.className = 'secondaryButton';
    cancel.type = 'button';
    cancel.textContent = 'Continuar sin mirar';
    cancel.addEventListener('click', () => resolve([]));

    const updateSelection = () => {
      selectionStatus.textContent = `${selected.size} de 2 cartas seleccionadas.`;
      confirm.disabled = selected.size !== 2;
    };
    for (const slot of slots) {
      const button = document.createElement('button');
      button.className = 'phaseChoice';
      button.type = 'button';
      button.textContent = `Carta oculta ${slot.index + 1} · ${slot.owner === 'player' ? 'Tu pila' : 'Pila rival'}`;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        if (selected.has(slot)) {
          selected.delete(slot);
          button.setAttribute('aria-pressed', 'false');
        } else if (selected.size < 2) {
          selected.add(slot);
          button.setAttribute('aria-pressed', 'true');
        }
        updateSelection();
      });
      battleChoices.append(button);
    }
    battleChoices.append(selectionStatus);
    abilityConfirmSlot.append(confirm, cancel);
    updateSelection();
  });

  if (selectedSlots.length) {
    const revealed = selectedSlots.map(({ card }) => {
      const localEffectGetter = {
        red: window.getBakuganRedAbilityCardEffect,
        green: window.getBakuganGreenAbilityCardEffect,
        blue: window.getBakuganBlueAbilityCardEffect
      }[card.color];
      const effectEs = card.effectEs || (typeof localEffectGetter === 'function'
        ? localEffectGetter(card.name)
        : '');
      return { ...card, effectEs };
    });
    hideAbilityCardTooltip();
    clearBattleShowcase();
    battleScreen.classList.add('abilitySelectionScreen');
    battleScreen.classList.remove('hidden');
    battleTitle.textContent = 'Spy Plain: cartas reveladas';
    battleDescription.textContent = 'Estas son las dos cartas que elegiste revisar; no se movieron de sus pilas.';
    battleDetails.replaceChildren();
    for (const card of revealed) {
      const article = document.createElement('article');
      const title = document.createElement('strong');
      title.textContent = `${card.name} (${card.color})`;
      const effect = document.createElement('p');
      effect.textContent = effectText(card);
      article.append(title, effect);
      battleDetails.append(article);
    }
    battleChoices.replaceChildren();
    abilityConfirmSlot.replaceChildren();
    const continueButton = document.createElement('button');
    continueButton.className = 'mainButton';
    continueButton.type = 'button';
    continueButton.textContent = 'Continuar al lanzamiento';
    await new Promise(resolve => {
      continueButton.addEventListener('click', resolve, { once: true });
      abilityConfirmSlot.append(continueButton);
    });
  }
  hideBattle();
}

async function showRivalAbilityReveal() {
  const revealed = await Promise.all(rivalPiles.abilitiesUnused.map(async card => ({
    ...card,
    ...await getAbilityEffect(card)
  })));
  hideAbilityCardTooltip();
  clearBattleShowcase();
  battleScreen.classList.add('abilitySelectionScreen');
  battleScreen.classList.remove('hidden');
  battleTitle.textContent = 'Deadly Draive #7: Cartas de Habilidad del rival';
  battleDescription.textContent = 'Estas son todas las Cartas de Habilidad que el rival tiene en su pila sin usar.';
  displaySelectedAbilityCards(revealed, battleDetails);
  battleChoices.replaceChildren();
  abilityConfirmSlot.replaceChildren();
  const continueButton = document.createElement('button');
  continueButton.className = 'mainButton';
  continueButton.type = 'button';
  continueButton.textContent = 'Continuar';
  await new Promise(resolve => {
    continueButton.addEventListener('click', resolve, { once: true });
    abilityConfirmSlot.append(continueButton);
  });
  hideBattle();
}

async function chooseRedLaunchCards(owner, stage, context = {}) {
  const { cards, disabledReason } = redLaunchWindowCards(owner, stage, context);
  if (!cards.some(card => !disabledReason(card))) return [];
  const stageCopy = {
    pre: {
      title: '¿Desea activar cartas habilidad?',
      description: 'Elige las cartas rojas que quieras activar antes del lanzamiento. Las cartas no disponibles aparecen atenuadas.',
      cancelText: 'No activar cartas habilidad',
      confirmText: 'Activar cartas seleccionadas'
    },
    post: {
      title: 'Ventana de reacción post-lanzamiento',
      description: 'Puedes activar una carta roja disponible para responder a este lanzamiento. Las demás cartas se muestran atenuadas.',
      cancelText: 'No activar',
      cancelPlacement: 'header',
      confirmText: 'Activar'
    },
    end: {
      title: '¿Desea activar alguna carta habilidad?',
      description: 'Esta ventana aparece al final del turno solo si tienes una carta que pueda activarse ahora.',
      cancelText: 'No activar cartas habilidad',
      confirmText: 'Activar carta'
    }
  }[stage];
  const selected = await chooseAbilities(cards, owner === 'player' ? 'Tu turno' : 'Turno del rival', false,
    owner, null, null, {
      ...stageCopy,
      requireSelection: true,
      disabledReason
    });
  hideBattle();
  return selected;
}

async function openPlayerPreLaunchWindow() {
  const selected = await chooseRedLaunchCards('player', 'pre');
  if (!selected.length) return;
  let cards = selected.filter(card => card.launchSource !== 'abilitiesUsed');
  let spyPlainSkipped = false;
  if (cards.some(card => portalEffectKey(card) === 'spyplain')
    && playerPiles.abilitiesUnused.length + rivalPiles.abilitiesUnused.length - cards.length < 2) {
    cards = cards.filter(card => portalEffectKey(card) !== 'spyplain');
    spyPlainSkipped = true;
  }
  if (!cards.length) {
    phaseStatus.textContent = 'Spy Plain no se activó: deben quedar dos Cartas de Habilidad sin usar para revisarlas.';
    return;
  }
  moveAbilityCards(playerPiles, cards, 'abilitiesUnused', 'abilitiesUsed');
  pendingLaunchCards.player.push(...cards.filter(card =>
    !['maxushelios', 'rainbowprism', 'riptide', 'hardrain', 'lightning', 'stormynight',
      'practicedearth', 'practicedflame', 'practicedgloom', 'practicedlight',
      'practicedwater', 'practicedwind'].includes(portalEffectKey(card))
  ));
  if (cards.some(card => portalEffectKey(card) === 'callofthehex')) {
    playerPiles.bakuganTrapUnused.push(...playerPiles.bakuganTrapUsed.splice(0));
  }
  if (cards.some(card => portalEffectKey(card) === 'callofthedefenders')) {
    playerPiles.bakuganUnused.push(...playerPiles.bakuganUsed.splice(0));
  }
  if (cards.some(card => portalEffectKey(card) === 'deadlydraive7')) {
    await showRivalAbilityReveal();
  }
  if (cards.some(card => portalEffectKey(card) === 'spyplain')) {
    await showSpyPlainInspection();
  }
  for (const card of cards) {
    const key = portalEffectKey(card);
    if (key === 'sabator') {
      powerLevels.player += 1;
      powerLevels.rival -= 1;
    }
    if (key === 'powerofearth') powerLevels.player += 1;
    if (['doomwindstart', 'stonerainstart', 'sunfirestart'].includes(key)) extraTurns.player += 1;
    if (key === 'exoswarm') exoSwarmActive.player = true;
    if (key === 'detectshrimp') detectShrimpActive.player = true;
    if (['darksneak', 'lightsneak', 'breezysneak', 'liquidsneak'].includes(key)) stealthBattleOwners.player = true;
    if (key === 'peek') {
      for (const entry of boardPortals) await inspectPortalCard(entry.card);
    }
    if (key === 'shunsthrow') {
      const entry = await chooseFieldPortal('Shun’s Throw', 'Elige una Carta Portal boca abajo para revisarla.', () => true);
      if (entry) await inspectPortalCard(entry.card);
    }
  }
  updateMatchTracker();
  phaseStatus.textContent = `${cards.map(card => card.name).join(', ')} preparada para tu próximo lanzamiento.${spyPlainSkipped ? ' Spy Plain no se activó porque no quedarían dos cartas para revisar.' : ''}`;
}

async function openPlayerChancePreLaunchWindow() {
  const chanceCard = playerPiles.abilitiesUnused.find(card => portalEffectKey(card) === 'chancedragonoid');
  if (!chanceCard) return;
  const candidates = [
    ...playerPiles.bakuganUnused.filter(card => /chancedragonoid/i.test(normalizeBakuganName(card.name))),
    ...boardPortals.flatMap(entry => entry.owner === 'player' ? entry.bakugan : [])
      .filter(card => /chancedragonoid/i.test(normalizeBakuganName(card.name)))
  ];
  if (!candidates.length) return;
  const selected = await chooseAbilities([chanceCard], 'Tu turno', false, 'player', null, null, {
    title: 'Chance Dragonoid',
    description: 'Activa esta carta antes de lanzar Chance Dragonoid o cuando ya esté parado sobre una Carta Portal.',
    cancelText: 'No activar',
    confirmText: 'Activar Chance Dragonoid',
    requireSelection: true
  });
  hideBattle();
  if (!selected.length) return;
  let chanceBakugan = candidates.find(card => playerPiles.bakuganUnused.includes(card)) || candidates[0];
  if (!chanceBakugan) return;
  const printedPower = Number(chanceBakugan.gPower) || 0;
  let diePower = rollChanceDragonoidDie(chanceBakugan);
  if (diePower < printedPower) diePower = rollChanceDragonoidDie(chanceBakugan);
  chanceBakugan.gPower = diePower;
  removeAbilityCardAnywhere(chanceCard);
  phaseStatus.textContent = `Chance Dragonoid obtuvo ${diePower} G con su dado.`;
}

function activateRivalPreLaunchAbility() {
  const eligible = rivalPiles.abilitiesUnused.find(card =>
    isRedLaunchCard(card) && !redLaunchPrecondition(card, 'rival')
  );
  if (!eligible) return;
  moveAbilityCards(rivalPiles, [eligible], 'abilitiesUnused', 'abilitiesUsed');
  if (portalEffectKey(eligible) === 'callofthehex') {
    rivalPiles.bakuganTrapUnused.push(...rivalPiles.bakuganTrapUsed.splice(0));
  } else if (portalEffectKey(eligible) === 'callofthedefenders') {
    rivalPiles.bakuganUnused.push(...rivalPiles.bakuganUsed.splice(0));
  }
  const eligibleKey = portalEffectKey(eligible);
  if (eligibleKey === 'sabator') {
    powerLevels.rival += 1;
    powerLevels.player -= 1;
  }
  if (eligibleKey === 'powerofearth') powerLevels.rival += 1;
  if (['doomwindstart', 'stonerainstart', 'sunfirestart'].includes(eligibleKey)) extraTurns.rival += 1;
  if (eligibleKey === 'exoswarm') exoSwarmActive.rival = true;
  if (eligibleKey === 'detectshrimp') detectShrimpActive.rival = true;
  if (['darksneak', 'lightsneak', 'breezysneak', 'liquidsneak'].includes(eligibleKey)) stealthBattleOwners.rival = true;
  if (!['maxushelios', 'rainbowprism', 'riptide', 'hardrain', 'lightning', 'stormynight',
    'practicedearth', 'practicedflame', 'practicedgloom', 'practicedlight',
    'practicedwater', 'practicedwind'].includes(portalEffectKey(eligible))) {
    pendingLaunchCards.rival.push(eligible);
  }
  updateMatchTracker();
}

async function openPlayerBluePreLaunchWindow() {
  const cards = playerPiles.abilitiesUnused.filter(isBluePreLaunchCard);
  if (!cards.length) return;
  const selected = await chooseAbilities(cards, 'Tu turno', false, 'player', null, null, {
    title: 'Cartas azules antes del lanzamiento',
    description: 'Selecciona una carta azul compatible con el próximo lanzamiento.',
    cancelText: 'No activar',
    confirmText: 'Activar carta',
    requireSelection: true,
    disabledReason(card) {
      return '';
    }
  });
  hideBattle();
  if (!selected.length) return;
  moveAbilityCards(playerPiles, selected, 'abilitiesUnused', 'abilitiesUsed');
  pendingLaunchCards.player.push(...selected);
  if (selected.some(card => ['gussguts', 'gussguns'].includes(portalEffectKey(card)))) {
    bluePersistentEffects.gusBanAbilities.player = true;
    bluePersistentEffects.gusNoPortalBonus.player = true;
  }
  if (selected.some(card => ['iceflame', 'iceout'].includes(portalEffectKey(card)))) {
    pendingLaunchCards.playerIceOut = true;
  }
  updateMatchTracker();
}

async function showPortalChoice() {
  if (await processPendingBrawlPenalties()) return;
  bluePersistentEffects.gusBanAbilities = { player: false, rival: false };
  bluePersistentEffects.gusNoPortalBonus = { player: false, rival: false };
  blueCobrakusCoinUsed = { player: false, rival: false };
  pendingLaunchCards.playerIceOut = false;
  if (launchTurnState.rival) launchTurnState.rival.preparedCards = [];
  if (skippedTurns.player > 0) {
    if (roundOpeningOwner === 'player') {
      skippedTurns.player -= 1;
      if (!rivalPortalPlacement) placeRivalPortal();
      roundThrowIndex = 1;
    }
    startRoundThrow();
    return;
  }
  if (pendingLaunchCards.player.length) {
    moveAbilityCards(playerPiles, pendingLaunchCards.player, 'abilitiesUsed', 'abilitiesUnused');
    pendingLaunchCards.player = [];
  }
  launchTurnCount.player += 1;
  redLaunchUsage.player = new Set();
  launchTurnState.player = null;
  resetUsedPortalRerollUsage('player');
  reviewPortalsButton.classList.add('hidden');
  state = 'portalChoice';
  const recycleMessage = recyclePlayerBakuganForNextLaunch();
  setStatus('Elige carta Portal');
  setHelp('Elige una Carta Portal', 'Elige una carta y colócala en un espacio libre. Las cartas que ya están en el campo no se pueden cubrir.');
  if (!playerPiles.portalsUnused.length) recyclePilesIfComplete(playerPiles);
  if (!rivalPiles.portalsUnused.length) recyclePilesIfComplete(rivalPiles);
  showPhase('Elige tu Carta Portal', '', 'CARTAS NO UTILIZADAS');
  populatePortalChoices(playerPiles.portalsUnused);
  const preLaunchWindow = redLaunchWindowCards('player', 'pre');
  if (preLaunchWindow.cards.some(card => !preLaunchWindow.disabledReason(card))) {
    const abilityButton = document.createElement('button');
    abilityButton.className = 'phaseChoice preLaunchAbilityButton';
    abilityButton.type = 'button';
    abilityButton.innerHTML = '<strong>¿Desea activar cartas habilidad?</strong><small>Revisa las habilidades rojas que puedes usar ahora.</small>';
    abilityButton.addEventListener('click', () => {
      openPlayerPreLaunchWindow().catch(error => {
        console.error('No se pudo abrir la ventana previa al lanzamiento.', error);
        phaseStatus.textContent = `No se pudieron cargar las Cartas de Habilidad: ${error.message}`;
      });
    });
    phaseChoices.append(abilityButton);
  }
  const bluePreLaunch = playerPiles.abilitiesUnused.filter(isBluePreLaunchCard);
  if (bluePreLaunch.length) {
    const blueButton = document.createElement('button');
    blueButton.className = 'phaseChoice preLaunchAbilityButton';
    blueButton.innerHTML = '<strong>Cartas azules antes del lanzamiento</strong><small>Revisa Gus’s, Ice Flame/Ice Out.</small>';
    blueButton.addEventListener('click', () => {
      openPlayerBluePreLaunchWindow().catch(error => {
        console.error('No se pudo abrir la ventana azul previa al lanzamiento.', error);
        phaseStatus.textContent = `No se pudieron cargar las cartas azules: ${error.message}`;
      });
    });
    phaseChoices.append(blueButton);
  }
  const chanceCard = playerPiles.abilitiesUnused.find(card => portalEffectKey(card) === 'chancedragonoid');
  const chanceCandidates = [
    ...playerPiles.bakuganUnused,
    ...boardPortals.flatMap(entry => entry.owner === 'player' ? entry.bakugan : [])
  ].filter(card => /chancedragonoid/i.test(normalizeBakuganName(card.name)));
  if (chanceCard && chanceCandidates.length) {
    const chanceButton = document.createElement('button');
    chanceButton.className = 'phaseChoice preLaunchAbilityButton';
    chanceButton.innerHTML = '<strong>Chance Dragonoid</strong><small>Activar el dado antes del lanzamiento o con Chance Dragonoid ya parado.</small>';
    chanceButton.addEventListener('click', () => {
      openPlayerChancePreLaunchWindow().catch(error => {
        console.error('No se pudo activar Chance Dragonoid.', error);
        phaseStatus.textContent = `No se pudo activar Chance Dragonoid: ${error.message}`;
      });
    });
    phaseChoices.append(chanceButton);
  }
  if (recycleMessage) phaseStatus.textContent = recycleMessage;
}

function showBakuganChoice() {
  state = 'bakuganChoice';
  closePortalDetails();
  setPortalReviewMarkers(false);
  reviewPortalsButton.textContent = 'Revisar cartas en campo';
  reviewPortalsButton.setAttribute('aria-pressed', 'false');
  reviewPortalsButton.classList.remove('hidden');
  let recycleMessage = '';
  if (!playerPiles.bakuganUnused.length) {
    recyclePilesIfComplete(playerPiles);
    if (!playerPiles.bakuganUnused.length) {
      const returnedStanding = recycleOldestStandingBakuganForNextLaunch('player');
      recycleMessage = returnedStanding
        ? `${returnedStanding.name}, el Bakugan abierto que llevaba más tiempo en el campo, vuelve a la pila de no usados: los tres están en Cartas Portal distintas y ninguno ha batallado.`
        : recyclePlayerBakuganForNextLaunch();
    }
  }
  let available = playerPiles.bakuganUnused;
  if (exoSwarmActive.player) {
    const exoAvailable = available.filter(card =>
      hasBakuganCategory(card, 'bakuexo') || normalizeBakuganName(card.name).includes('bakuexo')
    );
    if (exoAvailable.length) available = exoAvailable;
  }
  if (pendingLaunchCards.player.length) {
    const compatible = available.filter(bakugan => pendingLaunchCards.player.every(card => {
      if (isBluePreLaunchCard(card)) {
        const key = portalEffectKey(card);
        if (['gussguts', 'gussguns'].includes(key)) return String(bakugan.attribute).toLocaleLowerCase('en') === 'subterra';
        if (['iceflame', 'iceout'].includes(key)) return String(bakugan.attribute).toLocaleLowerCase('en') === 'pyrus';
      }
      return redLaunchCardMatchesBakugan(card, bakugan);
    }));
    if (compatible.length) available = compatible;
    else {
      moveAbilityCards(playerPiles, pendingLaunchCards.player, 'abilitiesUsed', 'abilitiesUnused');
      pendingLaunchCards.player = [];
      phaseStatus.textContent = 'No hay un Bakugan compatible; las cartas preparadas volvieron a tu pila sin usar.';
    }
  }
  if (!available.length) {
    hidePhase();
    setStatus('Sin Bakugan disponibles');
    setHelp('Bakugan invocados', 'Los Bakugan que siguen en Cartas Portal permanecen en el campo. El turno pasa al rival.');
    routeToNextTurn('player');
    return;
  }
  showPhase(
    'Elige tu Bakugan',
    'Tu Bakugan se abrirá cuando el imán toque una Carta Portal. Si los tres están abiertos en Cartas Portal distintas y ninguno ha batallado, el primero lanzado vuelve a la pila de no usados. Si vuelve a abrirse así, regresa el siguiente en orden. El rival sigue la misma regla.',
    'BAKUGAN NO UTILIZADOS'
  );
  setStatus('Elige tu Bakugan');
  setHelp('Elige tu Bakugan', 'Selecciona un Bakugan para preparar el lanzamiento. Puedes revisar tus Cartas Portal antes.');
  if (recycleMessage) phaseStatus.textContent = recycleMessage;
  for (const bakuganCard of available) {
    const button = document.createElement('button');
    button.className = `phaseChoice bakuganChoice attribute-${bakuganCard.attribute.toLocaleLowerCase('en')}`;
    button.type = 'button';
    const artwork = document.createElement('span');
    artwork.className = 'bakuganChoiceArtwork';
    const image = document.createElement('img');
    image.className = 'bakuganChoiceImage';
    image.alt = '';
    image.hidden = true;
    const imagePlaceholder = document.createElement('span');
    imagePlaceholder.className = 'bakuganChoiceImagePlaceholder';
    imagePlaceholder.textContent = 'Cargando imagen…';
    artwork.append(image, imagePlaceholder);
    const copy = document.createElement('span');
    copy.className = 'bakuganChoiceCopy';
    const name = document.createElement('strong');
    name.textContent = bakuganCard.name;
    const detail = document.createElement('small');
    detail.textContent = isPreyasDouble(bakuganCard)
      ? `${bakuganCard.attribute} · Angelo ${bakuganCard.formGPowers.angelo}G / Diablo ${bakuganCard.formGPowers.diablo}G`
      : `${bakuganCard.attribute} · ${bakuganCard.gPower}G`;
    copy.append(name, detail);
    button.append(artwork, copy);
    button.addEventListener('click', async () => {
      currentPlayerBakugan = bakuganCard;
      delete currentPlayerBakugan.displayForm;
      setDualMagnetVisibility(topPatch, currentPlayerBakugan);
      setBallAttribute(ball, bakuganCard.attribute);
      try {
        await setBakuganSprite(openedBakuganSprite, bakuganCard, true);
        await preloadPreyasDoubleMonsterForms(bakuganCard, true);
      } catch (error) {
        console.error(`No se pudo cargar el sprite de ${bakuganCard.name} (${bakuganCard.attribute}).`, error);
        phaseStatus.textContent = `No se pudo cargar la imagen de ${bakuganCard.name}. Revisa los spritesheets y vuelve a intentarlo.`;
        return;
      }
      hidePhase();
      if (exoSwarmActive.player) {
        const destination = await chooseFieldPortal(
          'Exo Swarm',
          'Coloca tu Bakugan BakuExo directamente sobre una Carta Portal vacía.',
          entry => entry.bakugan.length === 0
        );
        if (destination) {
          exoSwarmActive.player = false;
          const outcome = addBakuganToPortal(destination, currentPlayerBakugan);
          if (outcome === 'battle') beginBattle();
          else advanceRoundAfterLaunch('player');
        } else {
          beginAiming();
        }
      } else {
        beginAiming();
      }
    });
    phaseChoices.append(button);
    loadBakuganChoiceImage(image, imagePlaceholder, bakuganCard);
  }
  if (available.length) {
    phaseScreen.classList.add('bakuganChoicePhase');
    phaseChoices.classList.add('bakuganChoices');
  }
  if (!available.length) {
    const skipButton = document.createElement('button');
    skipButton.className = 'phaseChoice';
    skipButton.type = 'button';
    skipButton.innerHTML = '<strong>Pasar este lanzamiento</strong><small>No tienes Bakugan disponibles; el rival continuará su turno.</small>';
    skipButton.addEventListener('click', () => {
      hidePhase();
      advanceRoundAfterLaunch('player');
    }, { once: true });
    phaseChoices.append(skipButton);
  }
}

function togglePortalReview() {
  if (playerTrapDecisionActive) {
    battleTrapPortalReviewActive = !battleTrapPortalReviewActive;
    battleScreen.classList.toggle('trapPortalReviewScreen', battleTrapPortalReviewActive);
    trapChoicePanel.classList.toggle('hidden', battleTrapPortalReviewActive);
    reviewPortalsButton.textContent = battleTrapPortalReviewActive
      ? 'Continuar con el juego'
      : 'Revisar carta Portal';
    reviewPortalsButton.setAttribute('aria-pressed', String(battleTrapPortalReviewActive));
    return;
  }

  if (state === 'bakuganChoice') {
    state = 'reviewPortals';
    reviewCameraPosition.copy(camera.position);
    reviewCameraTarget.copy(cameraTarget);
    reviewCameraSaved = true;
    camera.position.set(0, 12, 10);
    cameraTarget.set(0, 0, -1.5);
    camera.lookAt(cameraTarget);
    phaseScreen.classList.add('hidden');
    setPortalReviewMarkers(true);
    reviewPortalsButton.textContent = 'Continuar con el lanzamiento';
    reviewPortalsButton.setAttribute('aria-pressed', 'true');
    setStatus('Revisa tus cartas en campo');
    setHelp('Revisa tus Cartas Portal', 'Haz clic en una de tus cartas para consultar su imagen, efecto y aumento de G-Power.');
    return;
  }

  if (state === 'reviewPortals') {
    closePortalDetails();
    setPortalReviewMarkers(false);
    if (reviewCameraSaved) {
      camera.position.copy(reviewCameraPosition);
      cameraTarget.copy(reviewCameraTarget);
      camera.lookAt(cameraTarget);
      reviewCameraSaved = false;
    }
    showBakuganChoice();
  }
}

function beginAiming() {
  const pending = pendingLaunchCards.player;
  if (!launchTurnState.player || launchTurnState.player.bakugan !== currentPlayerBakugan) {
    launchTurnState.player = {
      bakugan: currentPlayerBakugan,
      preparedCards: [...pending],
      rerollsByCard: new Map(),
      attempt: 0,
      maxusRerolls: 0,
      darkStoneFirstPortal: null,
      ignoreBattleEffects: false,
      returnOnBattle: []
    };
    for (const card of pending) {
      const key = portalEffectKey(card);
      launchTurnState.player.rerollsByCard.set(key, redLaunchRetryCount(key));
      if (key === 'alphapercivalcyclone') launchTurnState.player.returnOnBattle.push(card);
    }
    pendingLaunchCards.player = [];
  }
  state = 'aim';
  if (innerWidth <= 600) {
    camera.position.set(0, 14, 30);
    cameraTarget.set(0, 0, 0);
  } else {
    camera.position.set(0, 16.5, 38);
    cameraTarget.set(0, 0, -1);
  }
  camera.lookAt(cameraTarget);
  setDualMagnetVisibility(topPatch, currentPlayerBakugan);
  reviewPortalsButton.classList.add('hidden');
  setPortalReviewMarkers(false);
  x = 0; z = startZ;
  selectedCell = null;
  currentTargetPortal = null;
  bakugan.visible = true;
  bakugan.position.set(x, START_HEIGHT, z);
  openedBakugan.visible = false;
  aimX = 0;
  aimZ = FIELD_CENTER_Z;
  aimMarker.visible = true;
  aimLine.visible = true;
  updateAimVisuals();
  setStatus('¡Bakugan, surge!');
  setHelp('¡Bakugan, surge!', isPreyasDouble(currentPlayerBakugan)
    ? 'Apunta y lanza. El imán blanco activa a Angelo; el rojo activa a Diablo.'
    : 'Apunta y lanza. El círculo rojo del imán debe tocar una Carta Portal para abrir tu Bakugan.');
}

function showBrawlCard(show) {
  battleCardShowing = show;
  if (!show) {
    removeBrawlCardOverlay(brawlCardEntry);
    brawlCardEntry = null;
    brawlFadeElapsed = 0;
    return;
  }

  const entry = currentBattleEntry;
  if (!entry || !brawlTextureReady) return;
  if (brawlCardEntry === entry && entry.brawlOverlay) return;

  removeBrawlCardOverlay(brawlCardEntry);
  const overlay = new THREE.Mesh(
    new THREE.PlaneGeometry(1.78, 2.37),
    new THREE.MeshBasicMaterial({
      map: brawlTexture,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1,
      depthTest: true,
      depthWrite: false
    })
  );
  overlay.name = 'brawlCardFadeOverlay';
  overlay.rotation.x = -Math.PI / 2;
  overlay.position.set(0, PORTAL_FACE_Y + .003, 0);
  overlay.renderOrder = -1;
  entry.mesh.add(overlay);
  entry.brawlOverlay = overlay;
  brawlCardEntry = entry;
  brawlFadeElapsed = 0;
}

function removeBrawlCardOverlay(entry) {
  const overlay = entry?.brawlOverlay;
  if (!overlay) return;
  overlay.removeFromParent();
  overlay.geometry.dispose();
  overlay.material.dispose();
  entry.brawlOverlay = null;
}

function updateBrawlCardFade(dt) {
  const overlay = brawlCardEntry?.brawlOverlay;
  if (!overlay) return;
  brawlFadeElapsed += dt;
  if (brawlFadeElapsed <= BRAWL_CARD_HOLD_DURATION) {
    overlay.material.opacity = 1;
    return;
  }

  const fadeProgress = Math.min(1, (brawlFadeElapsed - BRAWL_CARD_HOLD_DURATION) / BRAWL_CARD_FADE_DURATION);
  overlay.material.opacity = 1 - fadeProgress;
  if (fadeProgress === 1) {
    removeBrawlCardOverlay(brawlCardEntry);
    brawlCardEntry = null;
    battleCardShowing = false;
    brawlFadeElapsed = 0;
  }
}

let state = 'ready';
let x = 0, z = startZ, velocityX = 0;
let selectedCell = null;
let opponentCell = null, opponentState = 'idle', opponentTimer = 0, opponentTransformTime = 0;
let opponentX = OPPONENT_PLATFORM_X, opponentZ = OPPONENT_START_Z, opponentVelocityX = 0;
let opponentDirectionZ = 1;
let charging = false, power = 0, powerDirection = 1, chargePointerId = null;
let leftDown = false, rightDown = false;
let mouseNdc = new THREE.Vector2(0, 0);
let mouseSteerTargetX = 0;
let lastPointerX = null;
let aimX = 0, aimZ = -3.5;
let flightStart = new THREE.Vector3();
let flightEnd = new THREE.Vector3();
let flightElapsed = 0, flightDuration = 1;
let opponentFlightElapsed = 0, opponentFlightDuration = 1;
let opponentPower = 0;
let fallVelocity = 0, phaseTime = 0, runTime = 0, transformTime = 0, placeTime = 0;
let introElapsed = 0, introDuration = 0;
let introCamFrom = new THREE.Vector3(), introCamTo = new THREE.Vector3();
let introLookFrom = new THREE.Vector3(), introLookTo = new THREE.Vector3();
const battleIntroCameraFrom = new THREE.Vector3();
const battleIntroCameraTo = new THREE.Vector3();
const battleIntroTargetFrom = new THREE.Vector3();
const battleIntroTargetTo = new THREE.Vector3();
let battleIntroElapsed = 0;
const battleIntroDuration = .9;
const opponentFlightStart = new THREE.Vector3();
const opponentFlightEnd = new THREE.Vector3();
const opponentAimDirection = new THREE.Vector2();
let failMessage = 'El Bakugan cayó fuera del campo de batalla.';
const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.08);
function isInsideArena(px, pz, margin = 0) {
  return Math.hypot(px, pz - FIELD_CENTER_Z) <= FIELD_RADIUS - margin;
}
const tempPoint = new THREE.Vector3();
const cameraFollowTarget = new THREE.Vector3();
const worldDown = new THREE.Vector3(0, -1, 0);
const localContactDirection = new THREE.Vector3();
const inverseBakuganRotation = new THREE.Quaternion();

function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
function getMagnetTouchingPortal(ballObject, ballX, ballZ, portalEntry, bakuganCard) {
  const card = portalEntry?.mesh;
  if (!card) return null;
  const contactDirection = localContactDirection
    .copy(worldDown)
    .applyQuaternion(inverseBakuganRotation.copy(ballObject.quaternion).invert()).y;
  const redMagnetFacesDown = contactDirection <= -Math.cos(PATCH_ANGLE);
  const whiteMagnetFacesDown = contactDirection >= Math.cos(PATCH_ANGLE);
  const touchesSurface = ballObject.position.y - BALL_RADIUS <= card.position.y + PORTAL_FACE_Y + .02;
  const contactIsOnImage = Math.abs(ballX - portalEntry.cell.x) <= PORTAL_FACE_HALF_WIDTH + PATCH_CONTACT_RADIUS
    && Math.abs(ballZ - portalEntry.cell.z) <= PORTAL_FACE_HALF_DEPTH + PATCH_CONTACT_RADIUS;
  if (!touchesSurface || !contactIsOnImage) return null;
  if (redMagnetFacesDown) return 'red';
  if (isPreyasDouble(bakuganCard) && whiteMagnetFacesDown) return 'white';
  return null;
}
function setPointerNdc(event) {
  mouseNdc.x = (event.clientX / innerWidth) * 2 - 1;
  mouseNdc.y = -(event.clientY / innerHeight) * 2 + 1;
}

function setStatus(text) { statusText.textContent = text; }
function setHelp(title, text) { helpTitle.textContent = title; helpText.textContent = text; }
function updateProgress() {
  const progress = THREE.MathUtils.clamp((startZ - z) / Math.max(1, startZ - FIELD_FAR_Z), 0, 1);
  progressBar.style.width = `${progress * 100}%`;
}
function setChargingUI(visible) {
  powerPanel.classList.toggle('hidden', !visible);
  if (!visible) { powerBar.style.width = '0%'; powerNumber.textContent = '0%'; }
}
function setIntroCameraPhase(nextState, duration, camTo, lookTo) {
  state = nextState;
  introElapsed = 0;
  introDuration = duration;
  introCamFrom.copy(camera.position);
  introLookFrom.copy(cameraTarget);
  introCamTo.set(...camTo);
  introLookTo.set(...lookTo);
}
function resetSceneForRound() {
  restoreOtherSphereBakugans();
  setIntroDecorationsVisible(true);
  state = 'ready';
  hidePhase();
  hideBattle();
  closePortalDetails();
  setPortalReviewMarkers(false);
  reviewPortalsButton.classList.add('hidden');
  battleInProgress = false;
  currentPlayerPortal = null;
  currentRivalPortal = null;
  currentPlayerBakugan = null;
  currentRivalBakugan = null;
  currentTargetPortal = null;
  currentRivalTargetPortal = null;
  currentBattleEntry = null;
  playerPortalPlacement = null;
  rivalPortalPlacement = null;
  opponentIntentionalMiss = false;
  playerLandingHandled = false;
  opponentLandingHandled = false;
  currentPlayerAbilities = [];
  currentRivalAbilities = [];
  showBrawlCard(false);
  x = 0; z = startZ; velocityX = 0;
  opponentCell = null;
  opponentState = 'idle';
  opponentTimer = 0;
  opponentTransformTime = 0;
  opponentX = OPPONENT_PLATFORM_X;
  opponentZ = OPPONENT_START_Z;
  opponentVelocityX = 0;
  opponentDirectionZ = 1;
  opponentFlightElapsed = 0;
  opponentFlightDuration = 1;
  mouseSteerTargetX = 0;
  lastPointerX = null;
  leftDown = rightDown = false;
  charging = false; power = 0; powerDirection = 1; chargePointerId = null;
  selectedCell = null;
  flightElapsed = 0; flightDuration = 1;
  fallVelocity = 0; phaseTime = 0; runTime = 0; transformTime = 0; placeTime = 0;
  topPatch.visible = false;
  opponentTopPatch.visible = false;
  bakugan.visible = true;
  bakugan.position.set(0, START_HEIGHT, startZ);
  bakugan.rotation.set(0, 0, 0);
  openedBakugan.visible = false;
  openedBakugan.scale.setScalar(.01);
  opponentBakugan.visible = true;
  opponentBakugan.position.set(OPPONENT_PLATFORM_X, START_HEIGHT, OPPONENT_START_Z);
  opponentBakugan.rotation.set(0, 0, 0);
  openedOpponentBakugan.visible = false;
  openedOpponentBakugan.scale.setScalar(.01);
  portalCard.visible = false;
  portalCard.scale.setScalar(1);
  portalCard.rotation.set(0, 0, 0);
  opponentPortalCard.visible = false;
  opponentPortalCard.scale.setScalar(1);
  opponentPortalCard.rotation.set(0, 0, 0);
  aimMarker.visible = false;
  aimLine.visible = false;
  cells.forEach((cell, i) => {
    cell.tile.visible = true;
    const occupied = boardPortals.some(portal => portal.cell === cell);
    cellBaseMaterials[i].emissiveIntensity = occupied ? .22 : .42;
    cellBaseMaterials[i].emissive.setHex(occupied ? 0x641d2a : 0x05223d);
    cellBaseMaterials[i].color.setHex((cell.row + cell.col) % 2 ? 0x1a3150 : 0x203a5b);
  });
  setChargingUI(false);
  runControls.classList.add('hidden');
  resultScreen.classList.add('hidden');
  brawlBanner.classList.remove('show', 'battleCallout');
  brawlBanner.textContent = 'BRAWL!';
  startScreen.classList.add('hidden');
  progressBar.style.width = '0%';
  opponentStatusText.textContent = 'Esperando';
  camera.position.set(3.1, 7.3, TRAINER_PLATFORM_Z + 12);
  cameraTarget.set(3.1, 4.45, TRAINER_PLATFORM_Z);
  camera.lookAt(cameraTarget);
}

async function startGame() {
  if (!loadedTeam) {
    teamLoadStatus.textContent = 'Carga un PNG de equipo válido antes de iniciar.';
    return;
  }
  startButton.disabled = true;
  teamLoadStatus.textContent = 'Eligiendo deck rival aleatorio…';
  let rivalTeam = await loadRandomOpponentTeam();
  if (rivalTeam) {
    try {
      await preloadBakuganChoiceSpriteSheets(rivalTeam.bakugan);
      teamLoadStatus.textContent = 'Deck rival elegido; iniciando partida…';
    } catch (error) {
      console.warn('No se pudieron preparar todas las imágenes del deck rival.', error);
      teamLoadStatus.textContent = 'Deck rival elegido; algunas imágenes podrían no estar precargadas.';
    }
  } else {
    rivalTeam = loadedTeam;
    teamLoadStatus.textContent = 'No hay decks rivales válidos; usando el equipo actual.';
  }
  startButton.disabled = false;
  for (const portal of [...boardPortals]) removeBoardPortal(portal);
  boardPortals = [];
  playerDeck = makeDeck(loadedTeam);
  rivalDeck = makeDeck(rivalTeam, true);
  playerPiles = makePiles(playerDeck);
  rivalPiles = makePiles(rivalDeck);
  launchTurnCount = { player: 0, rival: 0 };
  standingBakuganSequence = { player: 0, rival: 0 };
  roundOpeningOwner = 'player';
  roundThrowIndex = 0;
  currentRoundThrowOwner = null;
  pendingRoundThrowAfterBattle = null;
  brawlFaultCounts = { player: 0, rival: 0 };
  pendingBrawlPenalties = [];
  updateBrawlFaultDisplay();
  launchTurnState = { player: null, rival: null };
  pendingLaunchCards = { player: [], rival: [] };
  cursedRollArmed = { player: false, rival: false };
  redLaunchUsage = { player: new Set(), rival: new Set() };
  darkStoneBattleNoEffects = false;
  playerPiles.points = [];
  rivalPiles.points = [];
  comboBattleActive = { player: false, rival: false };
  comboBattleParticipants = { player: [], rival: [] };
  trappedArmed = { player: false, rival: false };
  bookOfPower2Active = { player: false, rival: false };
  powerLevels = { player: 0, rival: 0 };
  extraTurns = { player: 0, rival: 0 };
  skippedTurns = { player: 0, rival: 0 };
  stealthBattleOwners = { player: false, rival: false };
  lightSnapActive = { player: false, rival: false };
  wiredArmed = { player: false, rival: false };
  exoSwarmActive = { player: false, rival: false };
  detectShrimpActive = { player: false, rival: false };
  resetUsedPortalRerollUsage('player');
  resetUsedPortalRerollUsage('rival');
  battleNoAttributeBakugan.clear();
  riverValleyNextOwner = null;
  updateMatchTracker();
  resetSceneForRound();
  setStatus('Presentación');
  setHelp('Desafío Bakugan', 'Escoge una Carta Portal, coloca la carta y selecciona el Bakugan que lanzarás.');
  // Primer plano del entrenador.
  setIntroDecorationsVisible(false);
  state = 'introTrainer';
  phaseTime = 0;
}
startButton.addEventListener('click', startGame);
reviewPortalsButton.addEventListener('click', togglePortalReview);
portalDetailsClose.addEventListener('click', () => {
  if (brawlPenaltyAnimation?.userChooses && brawlPenaltyAnimation.stage === 'playerChoice') {
    chooseAnotherBrawlPenaltyPortal();
  } else {
    closePortalDetails();
  }
});
brawlPenaltyChooseButton.addEventListener('click', chooseBrawlPenaltyPortal);
brawlPenaltyChooseAnotherButton.addEventListener('click', chooseAnotherBrawlPenaltyPortal);
$('#restartButton').addEventListener('click', () => {
  resultScreen.classList.add('hidden');
  startScreen.classList.remove('hidden');
  teamFile.value = '';
  startButton.disabled = !loadedTeam;
  teamLoadStatus.textContent = loadedTeam
    ? `Equipo listo: ${loadedTeam.name}. Puedes elegir otro PNG o iniciar con este equipo.`
    : 'Elige un archivo de equipo PNG para iniciar.';
});

function finishGame(win, opponentResult = null) {
  if (win && opponentState !== 'missed') opponentStatusText.textContent = 'No llegó a tiempo';
  state = win ? 'win' : 'lose';
  opponentState = 'stopped';
  charging = false;
  setChargingUI(false);
  runControls.classList.add('hidden');
  aimMarker.visible = false;
  aimLine.visible = false;
  setStatus(win ? '¡Victoria!' : 'Derrota');
  $('#resultTag').textContent = opponentResult?.tag || (win ? 'PARTIDA TERMINADA' : 'FUERA DE LA PLATAFORMA');
  $('#resultTitle').textContent = opponentResult?.title || (win ? '¡GANASTE!' : '¡PERDISTE!');
  $('#resultText').textContent = opponentResult?.text || (win
    ? '¡Lo lograste! Tu Bakugan alcanzó la carta portal y se abrió en el campo de batalla.'
    : `${failMessage} Ajusta el apuntado, calcula mejor la fuerza y vuelve a intentarlo.`);
  resultScreen.classList.remove('hidden');
}

function placeRivalPortal(excludedCells = []) {
  if (!rivalPiles.portalsUnused.length) recyclePilesIfComplete(rivalPiles);
  const free = freeBoardCells(excludedCells);
  if (!rivalPiles.portalsUnused.length || !free.length) {
    currentRivalPortal = null;
    rivalPortalPlacement = null;
    return null;
  }
  const cardIndex = Math.floor(Math.random() * rivalPiles.portalsUnused.length);
  currentRivalPortal = rivalPiles.portalsUnused.splice(cardIndex, 1)[0];
  const cell = free[Math.floor(Math.random() * free.length)];
  rivalPortalPlacement = createBoardPortal(currentRivalPortal, cell, 'rival');
  const rivalPlacementEntry = rivalPortalPlacement;
  if (rivalPlacementEntry && playerPiles.abilitiesUnused.some(card => portalEffectKey(card) === 'unexpectedguest')) {
    const card = playerPiles.abilitiesUnused.find(item => portalEffectKey(item) === 'unexpectedguest');
    const pyrusUsed = playerPiles.bakuganUsed.find(item => item.attribute === 'Pyrus');
    if (card && pyrusUsed) {
      moveAbilityCards(playerPiles, [card], 'abilitiesUnused', 'abilitiesUsed');
      playerPiles.bakuganUsed.splice(playerPiles.bakuganUsed.indexOf(pyrusUsed), 1);
      addBakuganToPortal(rivalPlacementEntry, pyrusUsed);
    }
  }
  if (rivalPlacementEntry && playerPiles.abilitiesUnused.some(card => portalEffectKey(card) === 'stealin')) {
    const card = playerPiles.abilitiesUnused.find(item => portalEffectKey(item) === 'stealin');
    if (card) {
      moveAbilityCards(playerPiles, [card], 'abilitiesUnused', 'abilitiesUsed');
      if (playerPiles.bakuganUsed.length) {
        const selected = playerPiles.bakuganUsed[0];
        playerPiles.bakuganUsed.splice(0, 1);
        playerPiles.bakuganUnused.push(selected);
      }
      if (rivalPiles.abilitiesUsed.length) {
        const stolen = rivalPiles.abilitiesUsed.splice(0, 1)[0];
        playerPiles.abilitiesUnused.push(stolen);
      }
    }
  }
  opponentStatusText.textContent = `${currentRivalPortal.name} colocada`;
  updateMatchTracker();
  return rivalPortalPlacement;
}

function beginPlacementAnimation(cell) {
  selectedCell = cell;
  const playerPortalIndex = playerPiles.portalsUnused.indexOf(currentPlayerPortal);
  if (playerPortalIndex >= 0) playerPiles.portalsUnused.splice(playerPortalIndex, 1);
  playerPortalPlacement = createBoardPortal(currentPlayerPortal, cell, 'player');
  if (!rivalPortalPlacement) placeRivalPortal([cell]);
  state = 'placeAnim';
  placeTime = 0;
  showBrawlCard(false);
  cellMeshes.forEach((mesh, i) => {
    cellBaseMaterials[i].emissiveIntensity = freeBoardCells().includes(cells[i]) ? .75 : .22;
  });
  updateMatchTracker();
  setStatus('Colocando carta');
  setHelp('Cartas Portal', 'Tus cartas están en espacios distintos. Después elige un Bakugan y guía el círculo rojo de su imán hasta una carta.');
}

function updateAimFromMouse() {
  if (state !== 'aim' && state !== 'charging') return;
  raycaster.setFromCamera(mouseNdc, camera);
  if (raycaster.ray.intersectPlane(groundPlane, tempPoint)) {
    const dx = tempPoint.x;
    const dz = tempPoint.z - FIELD_CENTER_Z;
    const distance = Math.hypot(dx, dz);
    const maxDistance = FIELD_RADIUS + BALL_EDGE_SUPPORT;
    if (distance > maxDistance) {
      const scale = maxDistance / distance;
      aimX = dx * scale;
      aimZ = FIELD_CENTER_Z + dz * scale;
    } else {
      aimX = tempPoint.x;
      aimZ = tempPoint.z;
    }
  }
  updateAimVisuals();
}
function updateAimVisuals() {
  aimMarker.position.set(aimX, .1, aimZ);
  aimRing.material = mats.cyan;
  const positions = aimLine.geometry.attributes.position;
  positions.setXYZ(0, x, START_HEIGHT + .07, z);
  positions.setXYZ(1, aimX, .14, aimZ);
  positions.needsUpdate = true;
  const distances = aimLine.geometry.attributes.lineDistance;
  distances.setX(0, 0);
  distances.setX(1, Math.hypot(aimX - x, .14 - (START_HEIGHT + .07), aimZ - z));
  distances.needsUpdate = true;
}

function launchBakugan() {
  if (state !== 'charging') return;
  charging = false;
  chargePointerId = null;
  setChargingUI(false);
  const dx = aimX - x;
  const dz = aimZ - z;
  const dir = new THREE.Vector2(dx, dz);
  if (dir.lengthSq() < .1) dir.set(0, FIELD_CENTER_Z - z);
  dir.normalize();
  // La dirección sale del apuntado del ratón; la fuerza determina la distancia.
  const distance = 3.0 + power * (MAX_LAUNCH_DISTANCE - 3.0);
  flightStart.set(x, START_HEIGHT, z);
  flightEnd.set(x + dir.x * distance, FIELD_SURFACE_Y, z + dir.y * distance);
  flightElapsed = 0;
  flightDuration = .58 + distance * .075;
  state = 'flight';
  phaseTime = 0;
  aimMarker.visible = false;
  aimLine.visible = false;
  setStatus('¡Lanzamiento!');
  setHelp('En vuelo', 'Al aterrizar, mueve el ratón de izquierda a derecha o desliza el dedo para guiar al Bakugan.');
  runControls.classList.remove('hidden');
}

function beginOpponentLaunch() {
  if ((!opponentIntentionalMiss && !opponentCell) || opponentState !== 'placed') return;
  if (innerWidth <= 600) {
    const targetZ = opponentIntentionalMiss || !opponentCell
      ? FIELD_CENTER_Z
      : opponentCell.z;
    const framingZ = (OPPONENT_START_Z + targetZ) / 2;
    camera.position.set(0, 32, framingZ + 5);
    cameraTarget.set(0, 0, framingZ);
    camera.lookAt(cameraTarget);
  }
  opponentState = 'countdown';
  opponentTimer = .9;
  opponentStatusText.textContent = 'Preparando';
}

function chooseOpponentTarget() {
  const roll = Math.random();
  if (roll >= .94) return { portal: null, intentionalMiss: true };

  let candidates;
  if (roll < .5) {
    candidates = boardPortals.filter(portal => portal.bakugan.some(card => card.owner === 'player'));
  } else if (roll < .72) {
    candidates = boardPortals.filter(portal => portal.owner === 'rival');
  } else {
    candidates = boardPortals.filter(portal => portal.owner === 'player');
  }
  if (!candidates.length) candidates = boardPortals;
  const portal = candidates[Math.floor(Math.random() * candidates.length)] || null;
  return { portal, intentionalMiss: false };
}

async function beginOpponentTurn() {
  if (await processPendingBrawlPenalties()) {
    pendingRoundThrowAfterBattle = 'rival';
    currentRoundThrowOwner = null;
    return;
  }
  if (skippedTurns.rival > 0) {
    skippedTurns.rival -= 1;
    advanceRoundAfterLaunch('rival');
    return;
  }
  if (launchTurnState.player) launchTurnState.player.preparedCards = [];
  launchTurnCount.rival += 1;
  redLaunchUsage.rival = new Set();
  launchTurnState.rival = null;
  resetUsedPortalRerollUsage('rival');
  reviewPortalsButton.classList.add('hidden');
  setPortalReviewMarkers(false);
  closePortalDetails();
  if (!rivalPiles.bakuganUnused.length) recyclePilesIfComplete(rivalPiles);
  if (!rivalPiles.bakuganUnused.length) recycleBakuganForNextLaunch('rival');
  activateRivalPreLaunchAbility();
  const returnedStandingBakugan = !rivalPiles.bakuganUnused.length
    ? recycleOldestStandingBakuganForNextLaunch('rival')
    : null;
  if (!rivalPiles.bakuganUnused.length) {
    opponentStatusText.textContent = 'Sin Bakugan disponibles';
    finishTurn();
    return;
  }
  if (returnedStandingBakugan) {
    opponentStatusText.textContent = 'Bakugan recuperado';
    setHelp(
      'Regla de Bakugan sin batalla',
      `${returnedStandingBakugan.name}, el Bakugan abierto que llevaba más tiempo en el campo, vuelve a la pila de no usados del rival porque los tres están en Cartas Portal distintas y ninguno ha batallado.`
    );
  }
  let rivalChoices = rivalPiles.bakuganUnused;
  if (pendingLaunchCards.rival.length) {
    const compatible = rivalChoices.filter(card => pendingLaunchCards.rival.every(skill => redLaunchCardMatchesBakugan(skill, card)));
    if (compatible.length) rivalChoices = compatible;
    else {
      moveAbilityCards(rivalPiles, pendingLaunchCards.rival, 'abilitiesUsed', 'abilitiesUnused');
      pendingLaunchCards.rival = [];
    }
  }
  currentRivalBakugan = rivalChoices[Math.floor(Math.random() * rivalChoices.length)];
  launchTurnState.rival = {
    bakugan: currentRivalBakugan,
    preparedCards: [...pendingLaunchCards.rival],
    rerollsByCard: new Map(),
    attempt: 0,
    maxusRerolls: 0,
    darkStoneFirstPortal: null,
    ignoreBattleEffects: false,
    returnOnBattle: []
  };
  for (const card of pendingLaunchCards.rival) {
    const key = portalEffectKey(card);
    launchTurnState.rival.rerollsByCard.set(key, redLaunchRetryCount(key));
    if (key === 'alphapercivalcyclone') launchTurnState.rival.returnOnBattle.push(card);
  }
  pendingLaunchCards.rival = [];
  delete currentRivalBakugan.displayForm;
  setDualMagnetVisibility(opponentTopPatch, currentRivalBakugan);
  setBallAttribute(opponentBall, currentRivalBakugan.attribute);
  try {
    await setBakuganSprite(openedOpponentBakuganSprite, currentRivalBakugan);
    await preloadPreyasDoubleMonsterForms(currentRivalBakugan, false);
  } catch (error) {
    console.error(`No se pudo cargar el sprite de ${currentRivalBakugan.name} (${currentRivalBakugan.attribute}).`, error);
    opponentStatusText.textContent = 'Imagen no disponible';
    setStatus('Imagen del rival no disponible');
    setHelp('No se pudo cargar el Bakugan del rival', 'Revisa que el mapa y los tres spritesheets estén disponibles y vuelve a iniciar la partida.');
    await finishTurn();
    return;
  }

  const choice = chooseOpponentTarget();
  opponentIntentionalMiss = choice.intentionalMiss;
  currentRivalTargetPortal = choice.portal;
  opponentCell = choice.portal?.cell || null;
  if (!opponentIntentionalMiss && !currentRivalTargetPortal) {
    opponentStatusText.textContent = 'No hay Cartas Portal en el campo';
    finishTurn();
    return;
  }
  opponentState = 'placed';
  opponentStatusText.textContent = opponentIntentionalMiss ? 'Preparando lanzamiento' : 'Eligiendo carta';
  beginOpponentLaunch();
}

async function finishTurn() {
  await wait(1100);
  resetSceneForRound();
  if (extraTurns.rival > 0) {
    extraTurns.rival -= 1;
    void beginOpponentTurn();
    return;
  }
  advanceRoundAfterLaunch('rival');
}

function startOpponentFlight() {
  opponentX = OPPONENT_PLATFORM_X;
  opponentZ = OPPONENT_START_Z;
  opponentVelocityX = 0;
  if (opponentIntentionalMiss) {
    const direction = new THREE.Vector2(-opponentX, FIELD_CENTER_Z - opponentZ).normalize();
    opponentFlightStart.set(opponentX, START_HEIGHT, opponentZ);
    opponentFlightEnd.set(
      direction.x * (FIELD_RADIUS + 4),
      FIELD_SURFACE_Y,
      FIELD_CENTER_Z + direction.y * (FIELD_RADIUS + 4)
    );
    opponentPower = 1;
    opponentFlightElapsed = 0;
    opponentFlightDuration = 1.15;
    opponentBakugan.visible = true;
    opponentState = 'flight';
    opponentStatusText.textContent = 'Lanzando';
    return;
  }
  opponentDirectionZ = Math.sign(opponentCell.z - OPPONENT_START_Z);
  opponentFlightStart.set(opponentX, START_HEIGHT, opponentZ);
  opponentAimDirection.set(opponentCell.x - opponentX, opponentCell.z - opponentZ);
  const targetDistance = opponentAimDirection.length();
  opponentAimDirection.normalize();
  const distance = Math.min(MAX_LAUNCH_DISTANCE, Math.max(3, targetDistance - 1.65));
  opponentPower = clamp((distance - 3) / (MAX_LAUNCH_DISTANCE - 3), 0, 1);
  opponentFlightEnd.set(
    opponentX + opponentAimDirection.x * distance,
    FIELD_SURFACE_Y,
    opponentZ + opponentAimDirection.y * distance
  );
  opponentFlightElapsed = 0;
  opponentFlightDuration = .58 + distance * .075;
  opponentBakugan.visible = true;
  opponentState = 'flight';
  opponentStatusText.textContent = 'Lanzando';
}

function wait(milliseconds) {
  return new Promise(resolve => window.setTimeout(resolve, milliseconds));
}

const BATTLE_MONSTER_SCALE = 1.5;
const BATTLE_MONSTER_OFFSET = 1.55;
const BATTLE_MONSTER_VIEW_MARGIN = .4;
const BATTLE_MONSTER_ASPECT_RATIO = 1265 / 896;
const BATTLE_CAMERA_TARGET_Y = PORTAL_CARD_Y + .08;

function getBattleCameraDistance() {
  const halfVerticalFov = THREE.MathUtils.degToRad(camera.fov / 2);
  const requiredWidth = BATTLE_MONSTER_OFFSET * 2 + 1.72 * BATTLE_MONSTER_SCALE * BATTLE_MONSTER_ASPECT_RATIO + BATTLE_MONSTER_VIEW_MARGIN;
  return Math.max(5.8, requiredWidth / (2 * Math.tan(halfVerticalFov) * camera.aspect));
}

async function showBattleCallout(text, duration) {
  brawlBanner.classList.remove('show', 'battleCallout');
  brawlBanner.textContent = text;
  void brawlBanner.offsetWidth;
  brawlBanner.classList.add('battleCallout');
  await wait(duration);
  brawlBanner.classList.remove('battleCallout');
}

function stripCardMarkup(text) {
  return String(text || '')
    .replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/'''?([^']+)'''?/g, '$1')
    .replace(/<[^>]*>/g, '')
    .replace(/\{\{[^{}]*\}\}/g, '')
    .trim();
}

async function translateCardEffect(text) {
  if (!text) return '';
  const endpoint = new URL('https://translate.googleapis.com/translate_a/single');
  endpoint.search = new URLSearchParams({ client: 'gtx', sl: 'en', tl: 'es', dt: 't', q: text });
  const response = await fetch(endpoint);
  if (!response.ok) throw new Error(`El servicio de traducción respondió ${response.status}.`);
  const data = await response.json();
  return Array.isArray(data[0]) ? data[0].map(part => part[0] || '').join('') : '';
}

async function fetchWikiTemplateEffect(name, templateName) {
  const endpoint = new URL('https://bakugan.fandom.com/api.php');
  endpoint.search = new URLSearchParams({
    action: 'query',
    list: 'search',
    srsearch: name,
    srnamespace: '0',
    srlimit: '15',
    format: 'json',
    origin: '*'
  });
  const response = await fetch(endpoint);
  if (!response.ok) throw new Error(`Bakugan Wiki respondió ${response.status}.`);
  const result = await response.json();
  if (result.error) throw new Error(result.error.info || 'No se pudo buscar el efecto de la carta.');
  const normalizedName = name.toLocaleLowerCase('en').replace(/[’‘]/g, "'").replace(/[^a-z0-9]+/g, ' ').trim();
  for (const page of result.query?.search || []) {
    const pageName = page.title.split(' (')[0].toLocaleLowerCase('en').replace(/[’‘]/g, "'").replace(/[^a-z0-9]+/g, ' ').trim();
    if (pageName !== normalizedName) continue;
    const parseEndpoint = new URL('https://bakugan.fandom.com/api.php');
    parseEndpoint.search = new URLSearchParams({ action: 'parse', page: page.title, prop: 'wikitext', format: 'json', origin: '*' });
    const parseResponse = await fetch(parseEndpoint);
    if (!parseResponse.ok) throw new Error(`Bakugan Wiki respondió ${parseResponse.status}.`);
    const parsed = await parseResponse.json();
    if (parsed.error) throw new Error(parsed.error.info || 'No se pudo leer el efecto de la carta.');
    const wikitext = parsed.parse?.wikitext?.['*'] || '';
    const template = wikitext.match(new RegExp(`\\{\\{\\s*${templateName}\\b([\\s\\S]*?)\\}\\}`, 'i'));
    if (!template) continue;
    const effect = template[1].match(/\|\s*effect\s*=\s*([\s\S]*?)(?=\|\s*[^=\r\n|]+\s*=|\s*$)/i)?.[1]?.trim() || '';
    if (effect) return { effectEn: stripCardMarkup(effect), source: page.title };
  }
  return { effectEn: '', source: '' };
}

async function getAbilityEffect(card) {
  if (card.effectEs || card.effectEn || card.effect) {
    return {
      effectEn: stripCardMarkup(card.effectEn || card.effect || ''),
      effectEs: stripCardMarkup(card.effectEs || '')
    };
  }
  if (card.color === 'red' && typeof window.getBakuganRedAbilityCardEffect === 'function') {
    const localEffect = window.getBakuganRedAbilityCardEffect(card.name);
    if (localEffect) return { effectEn: '', effectEs: localEffect };
  }
  if (card.color === 'blue' && typeof window.getBakuganBlueAbilityCardEffect === 'function') {
    const localEffect = window.getBakuganBlueAbilityCardEffect(card.name);
    if (localEffect) return { effectEn: '', effectEs: localEffect };
  }
  if (card.color === 'green' && typeof window.getBakuganGreenAbilityCardEffect === 'function') {
    const localEffect = window.getBakuganGreenAbilityCardEffect(card.name);
    if (localEffect) return { effectEn: '', effectEs: localEffect };
  }
  if (abilityEffectRequests.has(card.id)) return abilityEffectRequests.get(card.id);
  const templates = { red: 'RAC', green: 'GAC', blue: 'BAC' };
  const request = (async () => {
    const found = await fetchWikiTemplateEffect(card.name, templates[card.color]);
    const effectEn = found.effectEn;
    let effectEs = '';
    if (effectEn) {
      try {
        effectEs = await translateCardEffect(effectEn);
      } catch (error) {
        console.error(`No se pudo traducir el efecto de ${card.name}.`, error);
        battleStatus.textContent = `Efecto disponible en inglés; falló la traducción al español. ${error.message}`;
      }
    }
    return { effectEn, effectEs };
  })();
  abilityEffectRequests.set(card.id, request);
  try {
    return await request;
  } catch (error) {
    abilityEffectRequests.delete(card.id);
    throw error;
  }
}

async function getPortalEffect(card) {
  if (card.effectEs || card.effectEn || card.effect) {
    return {
      effectEn: stripCardMarkup(card.effectEn || ''),
      effectEs: stripCardMarkup(card.effectEs || card.effect || '')
    };
  }
  if (portalEffectRequests.has(card.id)) return portalEffectRequests.get(card.id);
  const template = { bronze: 'CGC', silver: 'SGC', gold: 'GGC' }[card.color];
  const request = (async () => {
    const found = await fetchWikiTemplateEffect(card.name, template);
    const effectEn = found.effectEn;
    let effectEs = '';
    if (effectEn) {
      try {
        effectEs = await translateCardEffect(effectEn);
      } catch (error) {
        console.error(`No se pudo traducir el efecto de ${card.name}.`, error);
        battleStatus.textContent = `Efecto de Portal disponible en inglés; falló la traducción al español. ${error.message}`;
      }
    }
    return { effectEn, effectEs };
  })();
  portalEffectRequests.set(card.id, request);
  try {
    return await request;
  } catch (error) {
    portalEffectRequests.delete(card.id);
    throw error;
  }
}

function inferredPowerChange(text) {
  const normalized = String(text || '').replace(/[−–]/g, '-');
  const explicit = normalized.match(/([+-]\s*\d{1,4})\s*(?:G[\s-]?Power|G-Power|Gs?)/i);
  if (explicit) return Number(explicit[1].replace(/\s/g, ''));
  const amount = normalized.match(/(?:by|of)\s+(\d{1,4})\s*(?:G[\s-]?Power|G-Power|Gs?)/i);
  const phraseAmount = normalized.match(/\b(?:gain|gains|add|adds|increase|increases|boost|boosts|raise|raises|lose|loses|subtract|subtracts|reduce|reduces|lower|lowers)\b[\s\S]{0,50}?(\d{1,4})\s*(?:G[\s-]?Power|G-Power|Gs?)\b/i);
  const value = amount?.[1] || phraseAmount?.[1];
  if (!value) return 0;
  const isDecrease = /\b(?:decrease|reduce|lose|subtract|remove|lower)\b/i.test(normalized);
  return Number(value) * (isDecrease ? -1 : 1);
}

function effectText(effect) {
  const savedText = effect.effectEs || effect.effect || effect.effectEn;
  const localRedText = !savedText && effect.color === 'red'
    && typeof window.getBakuganRedAbilityCardEffect === 'function'
    ? window.getBakuganRedAbilityCardEffect(effect.name)
    : '';
  return stripCardMarkup(savedText || localRedText || '') || 'No hay un efecto escrito disponible para esta carta.';
}

function exchangePortalPrintedGPower(cardName, playerBaseGPower, rivalBaseGPower) {
  return portalPrintedGPowerSwapCards.has(cardName)
    ? [rivalBaseGPower, playerBaseGPower]
    : [playerBaseGPower, rivalBaseGPower];
}

function parseAbilityAttributeBonuses(text) {
  const cleanedText = stripCardMarkup(text);
  const marker = /bonificaci[oó]n\s+de\s+atributos\s*:/i.exec(cleanedText);
  if (!marker) return null;

  const bonusText = cleanedText.slice(marker.index + marker[0].length).split(/\r?\n/, 1)[0];
  const bonuses = portalPowerAttributes.flatMap(attribute => {
    const attributePattern = new RegExp(`(?:^|\\|)\\s*${attribute.label}\\s*:\\s*([^|]*)`, 'i');
    const rawValue = attributePattern.exec(bonusText)?.[1];
    const amountMatch = rawValue?.match(/([+-]?\s*\d{1,4})\s*G\b/i);
    if (!amountMatch) return [];

    const amount = Number(amountMatch[1].replace(/\s/g, ''));
    return amount > 0 ? [{ ...attribute, value: `+${amount}` }] : [];
  });
  if (!bonuses.length) return null;

  return {
    description: cleanedText.slice(0, marker.index).trim(),
    bonuses
  };
}

function abilityOwnerBakugan(owner) {
  return owner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
}

function abilityActivationError(card, owner, activePortal) {
  const text = effectText(card);
  const bakugan = abilityOwnerBakugan(owner);
  const key = portalEffectKey(card);
  const activePortalOwner = currentBattleEntry?.owner;
  const bakuganName = normalizeBakuganName(bakugan?.name);
  const hasBakuganName = fragment => bakuganName.includes(normalizeBakuganName(fragment));
  if (key === 'chancedragonoid' && !hasBakuganName('chancedragonoid')) {
    return 'Chance Dragonoid requiere que Chance Dragonoid participe en la batalla.';
  }
  if (card.color === 'blue' && (key === 'skygaia dragonoid' || key === 'sky gaiadragonoid' || key === 'skygaidragonoid' || key === 'skygaiadragonoid')) {
    const team = [...pilesForOwner(owner).bakuganUsed, ...pilesForOwner(owner).bakuganUnused];
    const types = team.map(cardInPile => normalizeBakuganName(cardInPile.name));
    const attributes = team.map(cardInPile => String(cardInPile.attribute || '').toLocaleLowerCase('en'));
    if (types.length < 2 || new Set(types).size !== types.length || new Set(attributes).size !== attributes.length) {
      return 'Sky & Gaia Dragonoid requiere tipos diferentes y atributos diferentes en todo el equipo.';
    }
  }
  if (key === 'tentaclear') {
    if (!hasBakuganName('tentaclear')) return 'Tentaclear requiere que Tentaclear participe en la batalla.';
    const opponent = owner === 'player' ? 'rival' : 'player';
    const opponentCards = boardPortals.flatMap(entry =>
      entry.owner === opponent ? entry.bakugan : []
    );
    const opponentAttributes = [...new Set(opponentCards.map(card => String(card.attribute || '').toLocaleLowerCase('en')).filter(Boolean))];
    if (!opponentAttributes.length || opponentAttributes.length !== 1) {
      return 'Tentaclear requiere que todos los Bakugan del oponente tengan el mismo atributo.';
    }
  }
  if (key === 'burningassault') {
    if (!hasBakuganName('falco') || String(bakugan?.attribute).toLocaleLowerCase('en') !== 'ventus') {
      return 'Burning Assault requiere Falco Ventus en batalla.';
    }
    if (pilesForOwner(owner).abilitiesUnused.filter(item => item !== card).length < 2) {
      return 'Burning Assault requiere al menos 2 Cartas de Habilidad en tu pila de no usadas.';
    }
  }
  if (key === 'gunlock' && (!hasBakuganName('wilda') || String(bakugan?.attribute).toLocaleLowerCase('en') !== 'subterra')) {
    return 'Gun Lock requiere Wilda Subterra en batalla.';
  }
  if (card.color === 'green' && key === 'helios' && (!hasBakuganName('helios') || String(bakugan?.attribute).toLocaleLowerCase('en') !== 'pyrus')) {
    return 'Helios requiere Helios Pyrus en batalla.';
  }
  if (key === 'hydrotyphoon' && !hasBakuganName('blastelico') && !hasBakuganName('elico')) {
    return 'Hydro Typhoon requiere Blast Elico en batalla.';
  }
  if (key === 'lumagrowl' && !hasBakuganName('lumagrowl')) {
    return 'Lumagrowl requiere un Lumagrowl en batalla.';
  }
  if (key === 'mysticelico' && !hasBakuganName('mysticelico')) {
    return 'Mystic Elico requiere Mystic Elico en batalla.';
  }
  if (key === 'spiralsaucer' && (!hasBakuganName('altair') || String(bakugan?.attribute).toLocaleLowerCase('en') !== 'ventus')) {
    return 'Spiral Saucer requiere Altair Ventus en batalla.';
  }
  if (key === 'turbinedragonoid' && !hasBakuganName('turbinedragonoid')) {
    return 'Turbine Dragonoid requiere Turbine Dragonoid en batalla.';
  }
  if (key === 'thunderwilda' && !hasBakuganName('thunderwilda')) {
    return 'Thunder Wilda requiere Thunder Wilda en batalla.';
  }
  if (key === 'verias' && !hasBakuganName('verias')) {
    return 'Verias requiere Verias en batalla.';
  }
  if (key === 'stug') {
    const stug = pilesForOwner(owner).bakuganUnused.find(cardInPile =>
      normalizeBakuganName(cardInPile.name) === normalizeBakuganName('Stug')
    );
    if (!stug) return 'Stug requiere que tengas un Stug en tu pila de Bakugan no usados.';
  }
  if (key === 'ultradragonidtyphoon' || key === 'ultradragonoidtyphoon') {
    const hasSpinTopUsed = pilesForOwner(owner).bakuganUsed.some(cardInPile =>
      hasBakuganCategory(cardInPile, 'spintop')
    );
    if (!hasSpinTopUsed) return 'Ultra Dragonoid Typhoon requiere haber movido un Bakugan Spin Top desde la pila de usadas.';
  }
  if (key === 'copycat') {
    const opponentUsed = owner === 'player' ? rivalPiles.bakuganUsed : playerPiles.bakuganUsed;
    if (!opponentUsed.length) {
      return 'Copy Cat no se puede activar porque el oponente no tiene Bakugan en su pila de usadas.';
    }
  }
  if (key === 'spyplain') {
    return 'Spy Plain solo puede activarse antes del lanzamiento.';
  }
  const firstLine = text.split(/\r?\n/, 1)[0];
  const exclusiveAttribute = firstLine.match(/carta exclusiva para Bakugan\s+([^.]+)/i)?.[1];
  const launchClause = firstLine.match(/Juega esta carta[^.]*Bakugan\s+([^.]+)/i)?.[1];
  const attributeRestriction = exclusiveAttribute || launchClause;
  if (attributeRestriction) {
    const allowedAttributes = portalPowerAttributes
      .filter(attribute => new RegExp(`\\b${attribute.label}\\b`, 'i').test(attributeRestriction))
      .map(attribute => attribute.key);
    if (allowedAttributes.length && !allowedAttributes.includes(String(bakugan?.attribute).toLocaleLowerCase('en'))) {
      return `${card.name} requiere un Bakugan de atributo ${allowedAttributes.map(attribute =>
        portalPowerAttributes.find(item => item.key === attribute)?.label
      ).join(' o ')}.`;
    }
  }
  if (key === 'detectshrimp') {
    if (powerLevels[owner] < 1) {
      return 'Detect Shrimp requiere Nivel de Poder 1.';
    }
  }
  const pointRequirement = text.match(/tener\s+(\d+)\s+puntos?\s+acumulados?/i);
  if (pointRequirement) {
    const totalPoints = getMatchPoints('player') + getMatchPoints('rival');
    const requiredPoints = Number(pointRequirement[1]);
    if (totalPoints < requiredPoints) {
      return `Necesitas ${requiredPoints} punto(s) acumulado(s) entre ambos jugadores para activar ${card.name}.`;
    }
  }
  if (card.color === 'blue') {
    const opponent = owner === 'player' ? 'rival' : 'player';
    const ownUsedPortals = pilesForOwner(owner).portalsUsed.length;
    const opponentUsedPortals = pilesForOwner(opponent).portalsUsed.length;
    const ownG = Number(owner === 'player' ? currentPlayerBakugan?.gPower : currentRivalBakugan?.gPower) || 0;
    const opponentG = Number(owner === 'player' ? currentRivalBakugan?.gPower : currentPlayerBakugan?.gPower) || 0;
    if (/Poder G impreso de tu oponente es al menos 150 G superior|o[pó]nente sea al menos 150 G superior/i.test(text)
      && opponentG < ownG + 150) {
      return `${card.name} requiere que el oponente tenga al menos 150 G impresos más que tu Bakugan.`;
    }
    if (/tu oponente tiene más Cartas Portal|oponente tiene m[aá]s Cartas Portal/i.test(text)
      && opponentUsedPortals <= ownUsedPortals) {
      return `${card.name} requiere que el oponente tenga más Cartas Portal usadas que tú.`;
    }
    if (/oponente tiene 2 Cartas Portal m[aá]s|2 o m[aá]s Cartas Portal adicionales/i.test(text)
      && opponentUsedPortals - ownUsedPortals < 2) {
      return `${card.name} requiere que el oponente tenga al menos 2 Cartas Portal usadas más que tú.`;
    }
    if (/tiene el menor Poder G impreso/i.test(text) && !(ownG < opponentG)) {
      return `${card.name} requiere que tu Bakugan tenga el menor Poder G impreso.`;
    }
    if (/tiene un tratamiento especial|tratamiento especial \(Special Treatment\)/i.test(text) && !isSpecialTreatment(bakugan)) {
      return `${card.name} requiere un Bakugan con tratamiento especial.`;
    }
    if (/sobre una de tus Cartas Portal|sobre una de las Cartas Portal del oponente|sobre una Carta Portal del oponente/i.test(text)) {
      const needsOwn = /sobre una de tus Cartas Portal/i.test(text);
      if (needsOwn !== (activePortalOwner === owner)) {
        return needsOwn
          ? `${card.name} requiere una batalla sobre una Carta Portal tuya.`
          : `${card.name} requiere una batalla sobre una Carta Portal del oponente.`;
      }
    }
  }

  if (key === 'crushunderfoot' && !bakugan?.metalEquipped) {
    return 'Crush Under Foot solo se puede activar en una batalla con un Bakugan Heavy Metal.';
  }
  if (key === 'circleoffire' && activePortalOwner !== owner) {
    return 'Circle of Fire requiere que la batalla sea sobre una Carta Portal tuya.';
  }
  if (['legendsoffire', 'legendsofdarkness'].includes(key) && activePortalOwner === owner) {
    return `${card.name} requiere que la batalla sea sobre una Carta Portal del oponente.`;
  }
  if (key === 'deathfromabove') {
    if (!normalizeBakuganName(bakugan?.name).includes('boostingram')) {
      return 'Death from Above requiere un Boost Ingram.';
    }
    if (activePortalOwner !== owner) {
      return 'Death from Above requiere una Carta Portal tuya.';
    }
    if (boardPortals.length < 2) {
      return 'Death from Above requiere que haya más de una Carta Portal en el campo.';
    }
  }
  if (key === 'raptorix' && !normalizeBakuganName(bakugan?.name).includes('raptorix')) {
    return 'Raptorix requiere un Bakugan Raptorix.';
  }
  if (key === 'turbinehelios' && !normalizeBakuganName(bakugan?.name).includes('turbinehelios')) {
    return 'Turbine Helios requiere un Bakugan Turbine Helios.';
  }
  if (key === 'turbinehelios' && activePortalOwner === owner) {
    return 'Turbine Helios requiere una Carta Portal del oponente.';
  }
  if (key === 'hadesturbine' && !normalizeBakuganName(bakugan?.name).includes('turbinehades')) {
    return 'Hades Turbine requiere un Bakugan Turbine Hades.';
  }
  if (key === 'hadesturbine' && activePortalOwner === owner) {
    return 'Hades Turbine requiere una Carta Portal del oponente.';
  }
  if (key === 'hadesturbine' && [...battleTrapAttributeChanges.keys()].some(card => card.owner === owner)) {
    return 'Hades Turbine no se puede activar después de que hayas usado una Trampa Bakugan este turno.';
  }
  if (key === 'gateshift' && String(bakugan?.attribute).toLocaleLowerCase('en') !== 'ventus') {
    return 'Gate Shift requiere que tu Bakugan sea Ventus.';
  }
  if (key === 'historylesson') {
    if (String(bakugan?.attribute).toLocaleLowerCase('en') !== 'aquos') {
      return 'History Lesson requiere que tu Bakugan sea Aquos.';
    }
    if (!playerPiles.portalsUsed.length && !rivalPiles.portalsUsed.length) {
      return 'History Lesson requiere una Carta Portal en una pila de usadas.';
    }
  }
  if (key === 'colorvoid') {
    const ownUsedPortals = pilesForOwner(owner).portalsUsed.length;
    const opponentUsedPortals = pilesForOwner(owner === 'player' ? 'rival' : 'player').portalsUsed.length;
    if (opponentUsedPortals <= ownUsedPortals) {
      return 'Colorvoid requiere que el oponente tenga más Cartas Portal en su pila de usadas.';
    }
  }
  if (key === 'crushunderfoot' || key === 'circleoffire' || key === 'legendsoffire'
    || key === 'legendsofdarkness' || key === 'deathfromabove' || key === 'gateshift'
    || key === 'historylesson' || key === 'colorvoid') {
    return '';
  }
  return null;
}

function resolveAbilityPowerChange(card, owner, activePortal) {
  const text = effectText(card);
  const ownerTarget = owner;
  const key = portalEffectKey(card);
  const bakugan = abilityOwnerBakugan(owner);
  if (key === 'tentaclear') {
    const opponent = owner === 'player' ? 'rival' : 'player';
    const opponentCards = boardPortals.flatMap(entry =>
      entry.owner === opponent ? entry.bakugan : []
    );
    const attributes = [...new Set(opponentCards.map(card => String(card.attribute || '').toLocaleLowerCase('en')).filter(Boolean))];
    if (attributes.length === 1) {
      const opponentBakugan = opponent === 'player' ? currentPlayerBakugan : currentRivalBakugan;
      const bonus = getPortalCardBonus(activePortal, opponentBakugan, attributes[0]);
      return {
        powerChange: -bonus,
        powerTarget: opponent,
        automaticPowerChange: bonus !== 0
      };
    }
  }
  if (['gussguts', 'gussguns'].includes(key)) {
    return { powerChange: 300, powerTarget: ownerTarget, automaticPowerChange: true };
  }
  if (['iceflame', 'iceout'].includes(key)) {
    const count = blueIceOutSentCount[owner] || 0;
    return { powerChange: count * 30, powerTarget: ownerTarget, automaticPowerChange: count > 0 };
  }
  if (card.color === 'blue') {
    const opponent = owner === 'player' ? 'rival' : 'player';
    const opponentPiles = pilesForOwner(opponent);
    const attribute = String(bakugan?.attribute || '').toLocaleLowerCase('en');
    const opponentAttribute = String((owner === 'player' ? currentRivalBakugan : currentPlayerBakugan)?.attribute || '').toLocaleLowerCase('en');
    const attributeBonus = parseAbilityAttributeBonuses(text)?.bonuses.find(item => item.key === attribute);
    const baseTableBonus = attributeBonus ? Number(attributeBonus.value.replace(/[^\d-]/g, '')) || 0 : 0;

    if (['heavywater', 'darkhole', 'dustysparkle', 'burningsands'].includes(key)
      && ([...pilesForOwner('player').bakuganTrapUsed, ...pilesForOwner('rival').bakuganTrapUsed].length
        || [...pilesForOwner('player').bakuganTrapUnused, ...pilesForOwner('rival').bakuganTrapUnused].length)) {
      const trapBonus = key === 'burningsands' ? 80 : baseTableBonus;
      return { powerChange: trapBonus * 2, powerTarget: ownerTarget, automaticPowerChange: true };
    }
    if (['char the earth', 'chartheearth'].includes(key)) {
      const extra = ['aquos', 'ventus'].includes(opponentAttribute) ? 100 : 0;
      return { powerChange: baseTableBonus + extra, powerTarget: ownerTarget, automaticPowerChange: true };
    }
    if (key === 'bathedinlight') {
      return { powerChange: baseTableBonus + (['pyrus', 'darkus'].includes(opponentAttribute) ? 100 : 0), powerTarget: ownerTarget, automaticPowerChange: true };
    }
    if (key === 'thundercrack') {
      return { powerChange: baseTableBonus + (['haos', 'subterra'].includes(opponentAttribute) ? 100 : 0), powerTarget: ownerTarget, automaticPowerChange: true };
    }
    if (['copperlauncher', 'bronzlauncher', 'goldenlauncher', 'copperboost', 'bronzeboost', 'goldenboost'].includes(key)) {
      const tier = key.includes('copper') ? 'bronze' : key.includes('bronz') ? 'bronze' : 'gold';
      const activeTier = activePortal?.color;
      const matches = (tier === 'bronze' && activeTier === 'bronze')
        || (tier === 'gold' && activeTier === 'gold')
        || (tier === 'bronze' && key.includes('copper') && activeTier === 'bronze');
      return { powerChange: baseTableBonus * (matches ? 2 : 1), powerTarget: ownerTarget, automaticPowerChange: baseTableBonus !== 0 };
    }
    if (key === 'keelmermaid') {
      let heads = 0;
      for (let i = 0; i < 4; i += 1) if (Math.random() < .5) heads += 1;
      return { powerChange: heads * 50, powerTarget: ownerTarget, automaticPowerChange: heads > 0 };
    }
    if (['specialboost', 'specialboostvariante2'].includes(key)) {
      if (!isSpecialTreatment(bakugan)) return { powerChange: 0, powerTarget: ownerTarget, automaticPowerChange: false };
      const usedCount = pilesForOwner('player').portalsUsed.length + pilesForOwner('rival').portalsUsed.length;
      const count = key === 'specialboost' ? usedCount : usedCount;
      return { powerChange: baseTableBonus * count, powerTarget: ownerTarget, automaticPowerChange: count > 0 };
    }
    if (['bigbrawl', 'pitfight'].includes(key)) {
      const attributesInField = new Set(boardPortals.flatMap(entry => entry.bakugan || []).map(cardOnField =>
        String(cardOnField.attribute || '').toLocaleLowerCase('en')
      ).filter(Boolean));
      return { powerChange: baseTableBonus * attributesInField.size, powerTarget: ownerTarget, automaticPowerChange: attributesInField.size > 0 };
    }
    if (['triangleofpower', 'powertriangle', 'lightningberserker', 'timberberserker'].includes(key)) {
      const ownAttributes = new Set([...pilesForOwner(owner).bakuganUsed, ...pilesForOwner(owner).bakuganUnused]
        .map(cardInPile => String(cardInPile.attribute || '').toLocaleLowerCase('en')).filter(Boolean));
      const opponentAttributes = new Set([...opponentPiles.bakuganUsed, ...opponentPiles.bakuganUnused]
        .map(cardInPile => String(cardInPile.attribute || '').toLocaleLowerCase('en')).filter(Boolean));
      const count = ownAttributes.size + opponentAttributes.size;
      return { powerChange: baseTableBonus * count, powerTarget: ownerTarget, automaticPowerChange: count > 0 };
    }
    if (key === 'cyclonepercival') {
      const versions = [...pilesForOwner(owner).bakuganUsed, ...pilesForOwner(owner).bakuganUnused]
        .filter(cardInPile => /percival/i.test(cardInPile.name))
        .map(cardInPile => normalizeBakuganName(cardInPile.name));
      return { powerChange: new Set(versions).size === versions.length && versions.length > 1 ? 150 : 0, powerTarget: ownerTarget, automaticPowerChange: versions.length > 1 };
    }
    if (key === 'irondragonoid') {
      const deck = [...pilesForOwner(owner).bakuganUsed, ...pilesForOwner(owner).bakuganUnused];
      return { powerChange: deck.length > 0 && deck.every(cardInPile => hasBakuganCategory(cardInPile, 'heavymetal')) ? 150 : 0, powerTarget: ownerTarget, automaticPowerChange: true };
    }
    if (key === 'mutantelfin') {
      const versions = [...pilesForOwner(owner).bakuganUsed, ...pilesForOwner(owner).bakuganUnused]
        .filter(cardInPile => /elfin/i.test(cardInPile.name)).map(cardInPile => normalizeBakuganName(cardInPile.name));
      return { powerChange: versions.length > 1 && new Set(versions).size === versions.length ? 150 : 0, powerTarget: ownerTarget, automaticPowerChange: versions.length > 1 };
    }
    if (key === 'flashingram') {
      const versions = [...pilesForOwner(owner).bakuganUsed, ...pilesForOwner(owner).bakuganUnused]
        .filter(cardInPile => /ingram/i.test(cardInPile.name)).map(cardInPile => normalizeBakuganName(cardInPile.name));
      return { powerChange: versions.length > 1 && new Set(versions).size === versions.length ? 150 : 0, powerTarget: ownerTarget, automaticPowerChange: versions.length > 1 };
    }
    if (key === 'metadragonoid') {
      const versions = [...pilesForOwner(owner).bakuganUsed, ...pilesForOwner(owner).bakuganUnused]
        .filter(cardInPile => /dragonoid/i.test(cardInPile.name)).map(cardInPile => normalizeBakuganName(cardInPile.name));
      return { powerChange: versions.length > 1 && new Set(versions).size === versions.length ? 150 : 0, powerTarget: ownerTarget, automaticPowerChange: versions.length > 1 };
    }
    if (['helios', 'scraper', 'leefram'].includes(key)) {
      const required = key;
      return hasBakuganName(required)
        ? { powerChange: 120, powerTarget: ownerTarget, automaticPowerChange: true }
        : { powerChange: baseTableBonus, powerTarget: ownerTarget, automaticPowerChange: baseTableBonus !== 0 };
    }
    if (key === 'merlix') {
      const ownG = Number(owner === 'player' ? currentPlayerBakugan?.gPower : currentRivalBakugan?.gPower) || 0;
      const oppG = Number(owner === 'player' ? currentRivalBakugan?.gPower : currentPlayerBakugan?.gPower) || 0;
      return ownG < oppG
        ? { powerChange: 300, powerTarget: ownerTarget, automaticPowerChange: true }
        : { powerChange: 0, powerTarget: ownerTarget, automaticPowerChange: false };
    }
    if (key === 'companionace') {
      const count = pilesForOwner('player').portalsUsed.length + pilesForOwner('rival').portalsUsed.length;
      return { powerChange: 50 * count, powerTarget: ownerTarget, automaticPowerChange: count > 0 };
    }
    if (key === 'powertriangle') {
      const count = pilesForOwner(owner).bakuganUsed.length + pilesForOwner(opponent).bakuganUnused.length;
      return { powerChange: 50 * count, powerTarget: ownerTarget, automaticPowerChange: count > 0 };
    }
    if (['graveyardfire', 'graveyardhowl', 'graveyardcandle'].includes(key)) {
      const chosenAttribute = String(card.graveyardAttribute || '').toLocaleLowerCase('en');
      const table = parseAbilityAttributeBonuses(text)?.bonuses;
      const bonus = table?.find(item => item.key === chosenAttribute);
      return { powerChange: bonus ? Number(bonus.value.replace(/[^\d-]/g, '')) || 0 : 0, powerTarget: ownerTarget, automaticPowerChange: Boolean(bonus) };
    }
    if (key === 'similarcrush' || key === 'oppositecrush') {
      return { powerChange: 50, powerTarget: ownerTarget, automaticPowerChange: true };
    }
    if (key === 'cobrakus') {
      bluePersistentEffects.cobrakusCoinReroll[owner] = true;
      return { powerChange: 50, powerTarget: ownerTarget, automaticPowerChange: true };
    }
  }
  const fixedGreenBonuses = {
    burningassault: 500,
    gunlock: 220,
    helios: 100,
    hydrotyphoon: 200,
    spiralsaucer: 200
  };
  if (key === 'lumagrowl') {
    return {
      powerChange: String(bakugan?.attribute || '').toLocaleLowerCase('en') === 'haos' ? 50 : 0,
      powerTarget: ownerTarget,
      automaticPowerChange: String(bakugan?.attribute || '').toLocaleLowerCase('en') === 'haos'
    };
  }
  if (Object.prototype.hasOwnProperty.call(fixedGreenBonuses, key)) {
    return {
      powerChange: fixedGreenBonuses[key],
      powerTarget: ownerTarget,
      automaticPowerChange: true
    };
  }
  if (key === 'evilpower') {
    const playerG = Number(currentPlayerBakugan?.gPower) || 0;
    const rivalG = Number(currentRivalBakugan?.gPower) || 0;
    return {
      powerChange: 50,
      powerTarget: playerG === rivalG ? 'both' : playerG > rivalG ? 'player' : 'rival',
      automaticPowerChange: true
    };
  }
  if (key === 'strongwindsblow') {
    const currentBonus = getPortalCardBonus(activePortal, bakugan);
    return {
      powerChange: String(bakugan?.attribute || '').toLocaleLowerCase('en') === 'ventus' ? currentBonus : 0,
      powerTarget: ownerTarget,
      automaticPowerChange: true,
      portalPowerAdjustment: true
    };
  }
  if (key === 'ground') {
    const attribute = String(bakugan?.attribute || '').toLocaleLowerCase('en');
    if (attribute !== 'subterra') return { powerChange: 0, powerTarget: ownerTarget, automaticPowerChange: false };
    const printedBonus = Number(activePortal?.power?.[attribute]) || 0;
    const changed = printedBonus > 50 ? 50 - printedBonus : 0;
    return { powerChange: changed, powerTarget: ownerTarget, automaticPowerChange: changed !== 0, portalPowerAdjustment: true };
  }
  if (key === 'seethelight') {
    const attribute = String(bakugan?.attribute || '').toLocaleLowerCase('en');
    if (attribute !== 'haos') return { powerChange: 0, powerTarget: ownerTarget, automaticPowerChange: false };
    const opponent = owner === 'player' ? 'rival' : 'player';
    return {
      powerChange: pilesForOwner(opponent).portalsUsed.length * 50,
      powerTarget: ownerTarget,
      automaticPowerChange: true
    };
  }
  if (key === 'tigrerra') {
    const hasTigrerraElsewhere = boardPortals.some(entry =>
      entry !== currentBattleEntry
      && (entry.bakugan || []).some(cardOnField =>
        /^(blade\s*)?tigrerra$/i.test(cardOnField.name)
      )
    );
    return hasTigrerraElsewhere
      ? { powerChange: 100, powerTarget: ownerTarget, automaticPowerChange: true }
      : { powerChange: 0, powerTarget: ownerTarget, automaticPowerChange: false };
  }
  if (key === 'beestriker') {
    const hasBeeStriker = normalizeBakuganName(bakugan?.name) === normalizeBakuganName('Bee Striker');
    const opponent = owner === 'player' ? currentRivalBakugan : currentPlayerBakugan;
    const highlightedAttribute = getHighlightedPortalAttribute(activePortal);
    return {
      powerChange: hasBeeStriker && highlightedAttribute
        && String(opponent?.attribute || '').toLocaleLowerCase('en') === highlightedAttribute ? 200 : 0,
      powerTarget: ownerTarget,
      automaticPowerChange: hasBeeStriker && highlightedAttribute
        && String(opponent?.attribute || '').toLocaleLowerCase('en') === highlightedAttribute
    };
  }
  if (key === 'freezer') {
    const opponentPortalOwner = currentBattleEntry?.owner;
    const hasFreezer = boardPortals.some(entry =>
      (entry.bakugan || []).some(cardOnField => normalizeBakuganName(cardOnField.name) === normalizeBakuganName('Freezer'))
    );
    const applies = hasFreezer && opponentPortalOwner !== owner;
    return applies
      ? {
          powerChange: getPortalCardBonus(activePortal, bakugan),
          powerTarget: ownerTarget,
          automaticPowerChange: true,
          portalPowerAdjustment: true
        }
      : { powerChange: 0, powerTarget: ownerTarget, automaticPowerChange: false };
  }
  if (key === 'ingrambeam') {
    const hasIngramElsewhere = boardPortals.some(entry =>
      entry !== currentBattleEntry
      && (entry.bakugan || []).some(cardOnField => /ingram/i.test(cardOnField.name))
    );
    const usedAttributes = new Set([...boardPortals.flatMap(entry => entry.bakugan || []), currentPlayerBakugan, currentRivalBakugan]
      .filter(Boolean)
      .map(cardOnField => String(cardOnField.attribute || '').toLocaleLowerCase('en')));
    return hasIngramElsewhere
      ? { powerChange: usedAttributes.size * 50, powerTarget: ownerTarget, automaticPowerChange: true }
      : { powerChange: 0, powerTarget: ownerTarget, automaticPowerChange: false };
  }
  if (['boil', 'wash', 'toil', 'secondbest'].includes(key)) {
    const opponent = owner === 'player' ? currentRivalBakugan : currentPlayerBakugan;
    const currentAttribute = String(bakugan?.attribute || '').toLocaleLowerCase('en');
    const opponentAttribute = String(opponent?.attribute || '').toLocaleLowerCase('en');
    const eligibleOpponentAttributes = key === 'boil'
      ? ['haos', 'aquos']
      : key === 'wash'
        ? ['haos', 'subterra']
        : key === 'toil'
          ? ['haos', 'ventus']
          : ['haos', 'pyrus'];
    const ownEligible = key === 'secondbest' ? ['haos', 'pyrus'].includes(currentAttribute) : true;
    const bonus = getPortalCardBonus(activePortal, bakugan);
    const highest = getHighlightedPortalBonus(activePortal);
    const points = getMatchPoints('player') + getMatchPoints('rival');
    const requiresPoint = ['wash', 'toil', 'secondbest'].includes(key);
    const applies = ownEligible
      && eligibleOpponentAttributes.includes(opponentAttribute)
      && bonus < highest
      && (!requiresPoint || points >= 1);
    return applies
      ? { powerChange: bonus, powerTarget: ownerTarget, automaticPowerChange: true, portalPowerAdjustment: true }
      : { powerChange: 0, powerTarget: ownerTarget, automaticPowerChange: false };
  }
  if (key === 'freezeweave') {
    const haosUsed = pilesForOwner(owner).bakuganUsed.filter(cardInPile =>
      String(cardInPile.attribute || '').toLocaleLowerCase('en') === 'haos'
    ).length;
    return String(bakugan?.attribute || '').toLocaleLowerCase('en') === 'haos'
      ? { powerChange: haosUsed * 20, powerTarget: ownerTarget, automaticPowerChange: haosUsed > 0 }
      : { powerChange: 0, powerTarget: ownerTarget, automaticPowerChange: false };
  }
  if (key === 'touchwithfire') {
    const portalAttribute = getHighlightedPortalAttribute(activePortal);
    return String(bakugan?.attribute || '').toLocaleLowerCase('en') === 'pyrus'
      && portalAttribute === 'pyrus'
      ? { powerChange: 100, powerTarget: ownerTarget, automaticPowerChange: true }
      : { powerChange: 0, powerTarget: ownerTarget, automaticPowerChange: false };
  }
  if (key === 'colorvoid') {
    return {
      powerChange: 0,
      powerTarget: ownerTarget,
      automaticPowerChange: true
    };
  }
  if (key === 'gateshift') {
    const currentBonus = getPortalCardBonus(activePortal, bakugan);
    return {
      powerChange: getHighlightedPortalBonus(activePortal) - currentBonus,
      powerTarget: ownerTarget,
      automaticPowerChange: true,
      portalPowerAdjustment: true
    };
  }
  if (key === 'runoslauncher') {
    const playerG = Number(currentPlayerBakugan?.gPower) || 0;
    const rivalG = Number(currentRivalBakugan?.gPower) || 0;
    const playerChange = getHighlightedPortalBonus(activePortal)
      - getPortalCardBonus(activePortal, currentPlayerBakugan);
    const rivalChange = getHighlightedPortalBonus(activePortal)
      - getPortalCardBonus(activePortal, currentRivalBakugan);
    if (playerG === rivalG) {
      return {
        powerChange: 0,
        powerChanges: { player: playerChange, rival: rivalChange },
        powerTarget: 'both',
        automaticPowerChange: true,
        portalPowerAdjustment: true
      };
    }
    return {
      powerChange: 0,
      powerChanges: playerG < rivalG
        ? { player: playerChange, rival: 0 }
        : { player: 0, rival: rivalChange },
      powerTarget: playerG < rivalG ? 'player' : 'rival',
      automaticPowerChange: true,
      portalPowerAdjustment: true
    };
  }
  if (key === 'raptorix') {
    return {
      powerChange: getPortalCardBonus(activePortal, bakugan),
      powerTarget: ownerTarget,
      automaticPowerChange: true,
      portalPowerAdjustment: true
    };
  }
  if (key === 'turbinehelios') {
    const attribute = String(bakugan?.attribute || '').toLocaleLowerCase('en');
    const change = currentBattleEntry?.owner !== owner && ['aquos', 'haos', 'ventus'].includes(attribute)
      ? getPortalCardBonus(activePortal, bakugan)
      : 0;
    return {
      powerChange: change,
      powerTarget: ownerTarget,
      automaticPowerChange: true,
      portalPowerAdjustment: true
    };
  }
  if (key === 'hadesturbine') {
    return {
      powerChange: currentBattleEntry?.owner !== owner ? 250 : 0,
      powerTarget: ownerTarget,
      automaticPowerChange: true
    };
  }
  if (key === 'deathfromabove') {
    if (currentBattleEntry?.owner !== owner || boardPortals.length < 2) {
      return { powerChange: 0, powerTarget: ownerTarget, automaticPowerChange: true };
    }
  }
  if (key === 'historylesson') {
    const usedPortals = [...playerPiles.portalsUsed, ...rivalPiles.portalsUsed];
    const replacementBonus = Math.max(0, ...usedPortals.map(getHighlightedPortalBonus));
    const currentBonus = getPortalCardBonus(activePortal, bakugan);
    return {
      powerChange: replacementBonus - currentBonus,
      powerTarget: ownerTarget,
      automaticPowerChange: true,
      portalPowerAdjustment: true
    };
  }
  const attributeBonuses = parseAbilityAttributeBonuses(text);
  if (attributeBonuses) {
    const bonus = attributeBonuses.bonuses.find(item =>
      item.key === String(bakugan?.attribute || '').toLocaleLowerCase('en')
    );
    return {
      powerChange: bonus ? Number(bonus.value.replace(/[^\d-]/g, '')) || 0 : 0,
      powerTarget: ownerTarget,
      automaticPowerChange: true
    };
  }

  let powerTarget = ownerTarget;
  if (/mayor\s+Poder\s+G\s+impreso|mayor\s+Poder\s+G\b/i.test(text)) {
    const playerG = Number(currentPlayerBakugan?.gPower) || 0;
    const rivalG = Number(currentRivalBakugan?.gPower) || 0;
    powerTarget = playerG === rivalG ? 'both' : playerG > rivalG ? 'player' : 'rival';
  } else if (/menor\s+Poder\s+G(?:\s+impreso)?|Poder\s+G\s+m[aá]s\s+bajo/i.test(text)) {
    const playerG = Number(currentPlayerBakugan?.gPower) || 0;
    const rivalG = Number(currentRivalBakugan?.gPower) || 0;
    powerTarget = playerG === rivalG ? 'both' : playerG < rivalG ? 'player' : 'rival';
  }

  let powerChange = inferredPowerChange(text);
  if (key === 'neodragonoidvortex' || key === 'vortexdragonoid') {
    const deck = owner === 'player' ? playerDeck : rivalDeck;
    const versions = new Set((deck?.bakugan || [])
      .filter(item => normalizeBakuganName(item.name).includes('dragonoid'))
      .map(item => normalizeBakuganName(item.name)));
    powerChange = versions.size * 50;
  } else if (key === 'vortexpercival') {
    const deck = owner === 'player' ? playerDeck : rivalDeck;
    const versions = new Set((deck?.bakugan || [])
      .filter(item => normalizeBakuganName(item.name).includes('percival'))
      .map(item => normalizeBakuganName(item.name)));
    powerChange = versions.size * 50;
  }

  return {
    powerChange,
    powerTarget,
    automaticPowerChange: powerChange !== 0
  };
}

function createAbilityAttributeBonusSection(bonuses) {
  const section = document.createElement('section');
  section.className = 'abilityAttributeBonusSection';
  const heading = document.createElement('strong');
  heading.textContent = 'Bonificación de atributos:';
  const values = document.createElement('div');
  values.className = 'abilityAttributeBonusValues';
  values.setAttribute('role', 'group');
  values.setAttribute('aria-label', 'Bonificación de atributos');

  for (const bonus of bonuses) {
    const item = document.createElement('span');
    item.className = 'abilityAttributeBonus';
    item.setAttribute('role', 'img');
    item.setAttribute('aria-label', `${bonus.label}: ${bonus.value} G`);
    const circle = document.createElement('span');
    circle.className = `portalPowerCircle ${bonus.key}`;
    circle.textContent = bonus.value;
    if (/^\d{4}$/.test(String(bonus.value))) circle.classList.add('four-digit-power');
    circle.setAttribute('aria-hidden', 'true');
    circle.title = `${bonus.label}: ${bonus.value} G`;
    item.append(circle);
    values.append(item);
  }

  section.append(heading, values);
  return section;
}

function positionAbilityCardTooltip(button) {
  if (abilityCardTooltip.hidden || !button.isConnected) return;
  const cardRect = button.getBoundingClientRect();
  const tooltipRect = abilityCardTooltip.getBoundingClientRect();
  const edge = 8;
  const left = Math.max(edge, Math.min(
    cardRect.left + (cardRect.width - tooltipRect.width) / 2,
    innerWidth - tooltipRect.width - edge
  ));
  let top = cardRect.top - tooltipRect.height - edge;
  if (top < edge) top = cardRect.bottom + edge;
  top = Math.min(top, innerHeight - tooltipRect.height - edge);
  abilityCardTooltip.style.left = `${left}px`;
  abilityCardTooltip.style.top = `${top}px`;
}

function hideAbilityCardTooltip(button = null) {
  if (button && activeAbilityTooltipButton !== button) return;
  if (activeAbilityTooltipButton) activeAbilityTooltipButton.removeAttribute('aria-describedby');
  activeAbilityTooltipButton = null;
  abilityTooltipRequest += 1;
  abilityCardTooltip.hidden = true;
  abilityCardTooltip.setAttribute('aria-hidden', 'true');
}

async function showAbilityCardTooltip(card, button, pointer) {
  const pointerType = typeof pointer === 'string' ? pointer : pointer?.pointerType;
  if (pointerType !== 'mouse' && pointerType !== 'touch') return;
  activeAbilityTooltipButton = button;
  const request = ++abilityTooltipRequest;
  const isTooltipActive = () => request === abilityTooltipRequest
    && activeAbilityTooltipButton === button
    && (pointerType === 'touch' || button.matches(':hover'));
  const colorNames = { red: 'Roja', green: 'Verde', blue: 'Azul' };
  const colorAccents = { red: '#ed5565', green: '#49c477', blue: '#4aa6ff' };
  const label = document.createElement('small');
  label.textContent = `Habilidad ${colorNames[card.color] || card.color}`;
  const title = document.createElement('strong');
  title.textContent = card.name;
  const effect = document.createElement('p');
  effect.textContent = 'Cargando efecto…';
  abilityCardTooltip.style.setProperty('--ability-tooltip-accent', colorAccents[card.color] || '#4ce7ff');
  abilityCardTooltip.replaceChildren(label, title, effect);
  abilityCardTooltip.hidden = false;
  abilityCardTooltip.setAttribute('aria-hidden', 'false');
  button.setAttribute('aria-describedby', 'abilityCardTooltip');
  positionAbilityCardTooltip(button);

  try {
    const loadedEffect = await getAbilityEffect(card);
    if (!isTooltipActive()) return;
    const text = effectText({ ...card, ...loadedEffect });
    const attributeBonuses = parseAbilityAttributeBonuses(text);
    effect.textContent = attributeBonuses ? attributeBonuses.description : text;
    if (attributeBonuses) abilityCardTooltip.append(createAbilityAttributeBonusSection(attributeBonuses.bonuses));
    positionAbilityCardTooltip(button);
  } catch (error) {
    if (!isTooltipActive()) return;
    console.error(`No se pudo cargar el detalle de ${card.name}.`, error);
    effect.textContent = `No se pudo cargar el efecto: ${error.message}`;
    positionAbilityCardTooltip(button);
  }
}

function effectBansAbilities(effect) {
  const text = `${effect.effectEn || ''} ${effect.effectEs || ''} ${effect.effect || ''}`;
  return /\b(?:cannot|can not|no puede|no pueden)\b[\s\S]{0,80}\b(?:ability cards|cartas de habilidad)\b/i.test(text);
}

function abilityAllowsBakuganRelaunch(effect) {
  const text = `${effect.effectEn || ''} ${effect.effectEs || ''} ${effect.effect || ''}`;
  return /\b(?:re-?launch(?:es)?|re-?roll(?:s)?|re-?throw(?:s)?|launch again|throw again|volver a lanzar|relanzar|re-lanzar)\b/i.test(text);
}

function isCrushUnderFoot(card) {
  return card?.color === 'red' && portalEffectKey(card) === 'crushunderfoot';
}

function isAbilityRelaunchBlocked(owner, effect) {
  return ownerHasUsedPortalEffect(owner, 'Techtonics') && abilityAllowsBakuganRelaunch(effect);
}

function displaySelectedAbilityCards(cards, container) {
  container.replaceChildren();
  for (const card of cards) {
    const article = document.createElement('article');
    article.className = 'selectedAbilityDetail';
    const heading = document.createElement('strong');
    heading.textContent = `${card.name} (${card.color})`;
    const copy = document.createElement('span');
    const text = effectText(card);
    const attributeBonuses = parseAbilityAttributeBonuses(text);
    copy.textContent = attributeBonuses ? attributeBonuses.description : text;
    article.append(heading, copy);
    if (attributeBonuses) article.append(createAbilityAttributeBonusSection(attributeBonuses.bonuses));
    if (card.attributeOptions?.length) {
      const attributeChoice = document.createElement('label');
      attributeChoice.className = 'powerAdjustment';
      attributeChoice.append(document.createTextNode('Atributo del rival:'));
      const select = document.createElement('select');
      select.setAttribute('aria-label', `Atributo elegido por ${card.name}`);
      for (const attribute of card.attributeOptions) {
        const option = document.createElement('option');
        option.value = attribute;
        option.textContent = attribute;
        select.append(option);
      }
      select.value = card.attributeChange;
      select.addEventListener('change', () => { card.attributeChange = select.value; });
      attributeChoice.append(select);
      article.append(attributeChoice);
    }
    const powerChange = Number(card.powerChange);
    const powerChanges = card.powerChanges || {};
    const hasPowerChanges = Object.values(powerChanges).some(value => Number(value) !== 0);
    const hasAttributeBonusChange = Boolean(attributeBonuses)
      && (Number.isFinite(powerChange) && powerChange !== 0);
    const affectsGPower = hasPowerChanges || (Number.isFinite(powerChange) && powerChange !== 0)
      || hasAttributeBonusChange;
    if (!card.attributeOptions?.length && affectsGPower) {
      const adjustment = document.createElement('label');
      adjustment.className = 'powerAdjustment';
      if (card.automaticPowerChange) {
        if (card.powerChanges) {
          const formatChange = value => `${value > 0 ? '+' : ''}${value} G`;
          adjustment.textContent = `Cambio aplicado: Tú ${formatChange(card.powerChanges.player || 0)} · Rival ${formatChange(card.powerChanges.rival || 0)}`;
        } else {
          const appliedChange = Number(card.powerChange) || 0;
          adjustment.textContent = `Cambio aplicado: ${appliedChange > 0 ? '+' : ''}${appliedChange} G`;
        }
      } else {
        adjustment.append(document.createTextNode('Afecta:'));
        const target = document.createElement('select');
        target.innerHTML = '<option value="player">Tu Bakugan</option><option value="rival">Bakugan rival</option><option value="both">Ambos Bakugan</option>';
        target.value = card.powerTarget || 'player';
        target.setAttribute('aria-label', `Objetivo del efecto de ${card.name}`);
        target.addEventListener('change', () => { card.powerTarget = target.value; });
        const input = document.createElement('input');
        input.type = 'number';
        input.step = '10';
        input.value = String(Number(card.powerChange) || 0);
        input.setAttribute('aria-label', `Cambio de G-Power de ${card.name}`);
        input.addEventListener('input', () => { card.powerChange = Number(input.value) || 0; });
        adjustment.append(target, document.createTextNode('Cambio:'), input);
      }
      article.append(adjustment);
    }
    container.append(article);
  }
}

function chooseAbilities(available, sideName, banned = false, owner = null, activePortal = null, magmaFieldsTarget = null, windowConfig = null) {
  return new Promise(resolve => {
    hideAbilityCardTooltip();
    clearBattleShowcase();
    const detailContainer = battleDetails;
    abilityConfirmSlot.replaceChildren();
    battleScreen.classList.toggle('abilitySelectionScreen', !banned);
    battleScreen.classList.remove('hasSelectedAbilities');
    battleParticipantCards.setAttribute('aria-hidden', String(banned));
    battleChoices.classList.toggle('abilitySelectionChoices', !banned);
    battleScreen.classList.remove('hidden');
    const selectionTitle = banned
      ? `${sideName}: sin Cartas de Habilidad`
      : windowConfig?.title || `${sideName}: elige Cartas de Habilidad`;
    const selectionDescription = banned
      ? 'El efecto de la carta Portal impide usar habilidades a quien tenga el mayor G-Power impreso.'
      : windowConfig?.description || 'Puedes activar todas, algunas o ninguna de tus cartas disponibles. Lee el efecto y ajusta el cambio de G-Power cuando corresponda.';
    battleTitle.textContent = selectionTitle;
    battleDescription.textContent = selectionDescription;
    detailContainer.replaceChildren();
    battleChoices.replaceChildren();
    battleStatus.textContent = '';
    if (!banned) {
      updateBattleParticipantCards().catch(error => {
        console.error('No se pudieron cargar las miniaturas de los Bakugan en batalla.', error);
        battleStatus.textContent = `No se pudieron cargar las miniaturas: ${error.message}`;
      });
    }
    if (banned) {
      const confirm = document.createElement('button');
      confirm.className = 'mainButton';
      confirm.textContent = 'Continuar';
      confirm.addEventListener('click', () => resolve([]), { once: true });
      battleChoices.append(confirm);
      return;
    }

    const selected = new Map();
    let effectLoadingCount = 0;
    const selectionStatus = document.createElement('p');
    selectionStatus.className = 'phaseStatus';
    const confirm = document.createElement('button');
    confirm.className = 'mainButton';
    confirm.textContent = windowConfig?.confirmText || 'Confirmar cartas';
    confirm.disabled = Boolean(windowConfig?.requireSelection);
    confirm.addEventListener('click', () => {
      if (windowConfig?.requireSelection && selected.size === 0) return;
      const choices = [...selected.values()];
      resolve(choices);
    }, { once: true });
    const cancel = windowConfig?.cancelText
      ? document.createElement('button')
      : null;
    if (cancel) {
      cancel.className = 'mainButton';
      cancel.type = 'button';
      cancel.textContent = windowConfig.cancelText;
      cancel.addEventListener('click', () => resolve([]), { once: true });
    }

    const hand = document.createElement('div');
    hand.className = 'abilityHand';
    hand.classList.toggle('centered', available.length <= 6);
    const actions = document.createElement('div');
    actions.className = 'abilityActions';

    for (const card of available) {
      const button = document.createElement('button');
      button.className = `phaseChoice abilityChoice abilityCard-${card.color}`;
      button.type = 'button';
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', `Seleccionar Carta de Habilidad ${card.name}`);
      const colorLabel = document.createElement('small');
      colorLabel.className = 'abilityCardColor';
      colorLabel.textContent = `HABILIDAD ${({ red: 'ROJA', green: 'VERDE', blue: 'AZUL' })[card.color] || card.color.toUpperCase()}`;
      const name = document.createElement('strong');
      name.className = 'abilityCardName';
      name.textContent = card.name;
      const artwork = document.createElement('span');
      artwork.className = 'abilityCardArtwork';
      const image = document.createElement('img');
      image.alt = '';
      image.loading = 'eager';
      const artworkFallback = document.createElement('span');
      artworkFallback.className = 'abilityCardArtworkFallback';
      artworkFallback.textContent = 'Buscando arte…';
      image.addEventListener('load', () => {
        artwork.classList.add('hasCardArt');
        artworkFallback.hidden = true;
      }, { once: true });
      image.addEventListener('error', () => {
        artwork.classList.remove('hasCardArt');
        artworkFallback.textContent = 'Arte no disponible';
      }, { once: true });
      artwork.append(image, artworkFallback);
      const subline = document.createElement('small');
      subline.className = 'abilityCardHint';
      const disabledReason = windowConfig?.disabledReason?.(card) || '';
      button.disabled = Boolean(disabledReason);
      button.title = disabledReason;
      if (disabledReason) {
        button.classList.add('isUnavailable');
        button.setAttribute('aria-label', `${card.name}: no disponible. ${disabledReason}`);
      }
      subline.textContent = disabledReason ? 'No disponible' : 'Pulsa para elegir';
      button.append(colorLabel, name, artwork, subline);
      let touchHoldTimer = null;
      let touchHoldPointerId = null;
      let touchHoldStartX = 0;
      let touchHoldStartY = 0;
      let touchHoldTriggered = false;
      let suppressTouchClick = false;
      const endTouchHold = event => {
        if (event.pointerType !== 'touch' || event.pointerId !== touchHoldPointerId) return;
        window.clearTimeout(touchHoldTimer);
        touchHoldTimer = null;
        touchHoldPointerId = null;
        if (touchHoldTriggered) hideAbilityCardTooltip(button);
        touchHoldTriggered = false;
      };
      button.addEventListener('pointerdown', event => {
        suppressTouchClick = false;
        if (event.pointerType !== 'touch' || innerWidth > 600) return;
        window.clearTimeout(touchHoldTimer);
        touchHoldPointerId = event.pointerId;
        touchHoldStartX = event.clientX;
        touchHoldStartY = event.clientY;
        touchHoldTriggered = false;
        touchHoldTimer = window.setTimeout(() => {
          if (touchHoldPointerId !== event.pointerId || !button.isConnected) return;
          touchHoldTriggered = true;
          suppressTouchClick = true;
          showAbilityCardTooltip(card, button, 'touch');
        }, 500);
      });
      button.addEventListener('pointermove', event => {
        if (event.pointerType !== 'touch' || event.pointerId !== touchHoldPointerId) return;
        if (Math.hypot(event.clientX - touchHoldStartX, event.clientY - touchHoldStartY) > 12) {
          endTouchHold(event);
        }
      });
      button.addEventListener('pointerup', endTouchHold);
      button.addEventListener('pointercancel', endTouchHold);
      button.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') showAbilityCardTooltip(card, button, event);
      });
      button.addEventListener('pointerleave', event => {
        if (event.pointerType === 'mouse') hideAbilityCardTooltip(button);
      });

      if (typeof window.findBakuganAbilityCardImage === 'function') {
        window.findBakuganAbilityCardImage(card.name, card.color)
          .then(result => {
            if (!button.isConnected) return;
            if (!result?.url) {
              artworkFallback.textContent = 'Arte no disponible';
              return;
            }
            image.src = result.url;
          })
          .catch(error => {
            console.error(`No se pudo cargar el arte de ${card.name}.`, error);
            if (button.isConnected) artworkFallback.textContent = 'Arte no disponible';
          });
      } else {
        artworkFallback.textContent = 'Arte no disponible';
      }

      button.addEventListener('click', async event => {
        if (suppressTouchClick && event.detail > 0) {
          suppressTouchClick = false;
          event.preventDefault();
          return;
        }
        if (button.disabled) return;
        if (selected.has(card.id)) {
          if (selected.get(card.id).coinEffectResolved) {
            selectionStatus.textContent = `${card.name} ya fue activada; no se puede retirar después de lanzar la moneda.`;
            return;
          }
          selected.delete(card.id);
          battleScreen.classList.toggle('hasSelectedAbilities', selected.size > 0);
          button.setAttribute('aria-pressed', 'false');
          if (windowConfig?.requireSelection) confirm.disabled = selected.size === 0;
          displaySelectedAbilityCards([...selected.values()], detailContainer);
          selectionStatus.textContent = 'Carta quitada de la selección.';
          return;
        }
        const selectedHadesTurbine = [...selected.values()].some(
          selectedCard => portalEffectKey(selectedCard) === 'hadesturbine'
        );
        if (selectedHadesTurbine || (portalEffectKey(card) === 'hadesturbine' && selected.size > 0)) {
          selectionStatus.textContent = 'Hades Turbine impide activar otras Cartas de Habilidad durante este turno.';
          return;
        }
        if (isCrushUnderFoot(card) && !currentPlayerBakugan?.metalEquipped) {
          selectionStatus.textContent = 'Crush Under Foot solo se puede activar en una batalla con un Bakugan Heavy Metal.';
          return;
        }
        button.disabled = true;
        effectLoadingCount += 1;
        confirm.disabled = true;
        try {
          const effect = await getAbilityEffect(card);
          if (windowConfig) {
            Object.assign(card, effect);
            const selectedCard = { ...card, launchSource: card.launchSource || 'abilitiesUnused' };
            const selectionKey = card.id ?? `${card.name}-${available.indexOf(card)}`;
            selected.set(selectionKey, selectedCard);
            battleScreen.classList.add('hasSelectedAbilities');
            button.setAttribute('aria-pressed', 'true');
            confirm.disabled = false;
            displaySelectedAbilityCards([...selected.values()], detailContainer);
            selectionStatus.textContent = 'Carta seleccionada para esta ventana.';
            return;
          }
          const activationError = abilityActivationError({ ...card, ...effect }, owner || 'player', activePortal);
          if (activationError) {
            selectionStatus.textContent = activationError;
            return;
          }
          if (owner && isAbilityRelaunchBlocked(owner, { ...card, ...effect })) {
            selectionStatus.textContent = `Techtonics impide activar ${card.name}, porque permite relanzar un Bakugan.`;
            return;
          }
          Object.assign(card, effect);
          let selectedCard = { ...card, ...resolveAbilityPowerChange(card, owner || 'player', activePortal) };
          selectedCard.abilityOwner = owner || 'player';
          const greenKey = portalEffectKey(card);
          if (card.color === 'green' && greenKey === 'stug' && (owner || 'player') === 'player') {
            const stug = playerPiles.bakuganUnused.find(cardInPile =>
              normalizeBakuganName(cardInPile.name) === normalizeBakuganName('Stug')
            );
            if (!stug) {
              selectionStatus.textContent = 'Stug requiere que tengas un Stug en tu pila de no usados.';
              button.disabled = false;
              return;
            }
            const destination = await chooseFieldPortal('Stug', 'Elige la Carta Portal donde colocarás a Stug.', entry => entry.bakugan.length === 0);
            if (!destination) {
              button.disabled = false;
              return;
            }
            addBakuganToPortal(destination, stug);
            const rivalStanding = boardPortals.flatMap(entry => entry.bakugan).filter(cardOnField => cardOnField.owner === 'rival');
            if (rivalStanding.length) {
              const moved = await chooseBakuganForEffect('player', rivalStanding, 'Stug', 'Puedes mover uno de los Bakugan abiertos del oponente a la Carta Portal de Stug.');
              if (moved) {
                const sourceEntry = boardPortals.find(entry => entry.bakugan.includes(moved));
                if (sourceEntry) {
                  sourceEntry.bakugan.splice(sourceEntry.bakugan.indexOf(moved), 1);
                  destination.bakugan.push(moved);
                  if (moved.fieldModel) moved.fieldModel.position.set(destination.cell.x, PORTAL_CARD_Y, destination.cell.z);
                }
              }
            }
          }
          if (card.color === 'blue' && greenKey === 'cleanhouse' && (owner || 'player') === 'player') {
            rivalPiles.abilitiesUsed.splice(0).forEach(rivalCard => rivalPiles.abilitiesRemoved.push(rivalCard));
          }
          if (card.color === 'green' && greenKey === 'thunderwilda' && (owner || 'player') === 'player') {
            if (!rivalPiles.bakuganUsed.length) {
              selectionStatus.textContent = 'Thunder Wilda requiere al menos un Bakugan en la pila usada del oponente.';
              button.disabled = false;
              return;
            }
            const replacement = await chooseBakuganForEffect('player', rivalPiles.bakuganUsed, 'Thunder Wilda', 'Elige el Bakugan usado del oponente que reemplazará al participante rival.');
            if (!replacement) {
              button.disabled = false;
              return;
            }
            await replaceBattleParticipant('rival', replacement, 'bakuganUsed');
          }
          if (card.color === 'green' && greenKey === 'turbinedragonoid' && (owner || 'player') === 'player') {
            if (!rivalPiles.bakuganUnused.length) {
              const portalImage = currentBattleEntry?.mesh?.getObjectByName('portalCardImage');
              if (portalImage) {
                portalImage.material.map = currentBattleEntry.owner === 'player' ? cardTexture : opponentCardTexture;
                portalImage.material.needsUpdate = true;
              }
              battleStatus.textContent = 'Turbine Dragonoid: el rival no tiene Bakugan sin usar; la Carta Portal vuelve boca abajo.';
            } else {
              const replacement = await chooseBakuganForEffect('player', rivalPiles.bakuganUnused, 'Turbine Dragonoid', 'Elige el Bakugan no utilizado que reemplazará al participante rival.');
              if (!replacement) {
                button.disabled = false;
                return;
              }
              await replaceBattleParticipant('rival', replacement, 'bakuganUnused');
            }
          }
          if (card.color === 'green' && greenKey === 'verias' && (owner || 'player') === 'player') {
            if (!playerPiles.bakuganUsed.length) {
              selectionStatus.textContent = 'Verias requiere al menos un Bakugan en tu pila usada.';
              button.disabled = false;
              return;
            }
            const replacement = await chooseBakuganForEffect('player', playerPiles.bakuganUsed, 'Verias', 'Elige el Bakugan usado que reemplazará a Verias.');
            if (!replacement) {
              button.disabled = false;
              return;
            }
            await replaceBattleParticipant('player', replacement, 'bakuganUsed');
          }
          if (card.color === 'green'
            && ['ultradragonidtyphoon', 'ultradragonoidtyphoon'].includes(greenKey)
            && (owner || 'player') === 'player') {
            if (!playerPiles.portalsUsed.length || !playerPiles.portalsUnused.length) {
              selectionStatus.textContent = 'Ultra Dragonoid Typhoon requiere una Carta Portal usada y una sin usar.';
              button.disabled = false;
              return;
            }
            const [usedPortal] = await chooseAbilityPileCards(playerPiles.portalsUsed, {
              title: 'Ultra Dragonoid Typhoon',
              description: 'Elige una Carta Portal de tu pila usada.',
              minimum: 1,
              maximum: 1
            });
            const [unusedPortal] = usedPortal ? await chooseAbilityPileCards(playerPiles.portalsUnused, {
              title: 'Ultra Dragonoid Typhoon',
              description: 'Elige una Carta Portal de tu pila sin usar.',
              minimum: 1,
              maximum: 1
            }) : [];
            if (!usedPortal || !unusedPortal) {
              button.disabled = false;
              return;
            }
            moveAbilityCards(playerPiles, [usedPortal], 'portalsUsed', 'portalsUnused');
            moveAbilityCards(playerPiles, [unusedPortal], 'portalsUnused', 'portalsUsed');
          }
          if (card.color === 'green' && greenKey === 'chancedragonoid' && (owner || 'player') === 'player') {
            const chanceBakugan = currentPlayerBakugan;
            const printedPower = Number(chanceBakugan.gPower) || 0;
            let diePower = rollChanceDragonoidDie(chanceBakugan);
            if (diePower < printedPower) {
              diePower = rollChanceDragonoidDie(chanceBakugan);
            }
            const previousBattlePower = playerBattlePower;
            chanceBakugan.gPower = diePower;
            playerBattlePower = diePower + (previousBattlePower - printedPower);
            await animateBattlePowerValues(
              previousBattlePower,
              rivalBattlePower,
              playerBattlePower,
              rivalBattlePower,
              1000,
              true
            );
            removeAbilityCardAnywhere(card);
            selectedCard = { ...selectedCard, chanceDragonoidPower: diePower, automaticPowerChange: false };
          }
          if (card.color === 'green' && greenKey === 'mysticelico' && (owner || 'player') === 'player') {
            const mysticBakugan = currentPlayerBakugan;
            const printedPower = Number(mysticBakugan.gPower) || 0;
            let diePower = rollChanceDragonoidDie(mysticBakugan);
            if (diePower < printedPower) diePower = rollChanceDragonoidDie(mysticBakugan);
            const previousBattlePower = playerBattlePower;
            mysticBakugan.gPower = diePower;
            playerBattlePower = diePower + (previousBattlePower - printedPower);
            await animateBattlePowerValues(previousBattlePower, rivalBattlePower, playerBattlePower, rivalBattlePower, 1000, true);
            selectedCard = { ...selectedCard, mysticElicoPower: diePower, automaticPowerChange: false };
          }
          if (card.color === 'green' && greenKey === 'helios') {
            battleStatus.textContent = '¡Korokoro Saikō!';
            battleStatus.classList.add('corocoroShout');
            await wait(1400);
            battleStatus.classList.remove('corocoroShout');
            battleStatus.textContent = '';
          }
          if (card.color === 'green' && greenKey === 'hydrotyphoon') {
            const returned = returnHydroTyphoonAdjacentBakugan(owner || 'player');
            if (returned > 0) {
              selectionStatus.textContent = `${returned} Bakugan abierto${returned === 1 ? '' : 's'} ${returned === 1 ? 'volvió' : 'volvieron'} a su pila usada.`;
            }
          }
          if (card.color === 'green' && greenKey === 'aquos' && (owner || 'player') === 'player') {
            if (String(currentPlayerBakugan?.attribute || '').toLocaleLowerCase('en') !== 'aquos') {
              selectionStatus.textContent = 'Aquos requiere que tu Bakugan participante sea Aquos.';
              button.disabled = false;
              return;
            }
            const fieldCards = new Set(boardPortals.flatMap(entry => entry.bakugan || []));
            const candidates = playerPiles.bakuganUnused.filter(candidate =>
              candidate !== currentPlayerBakugan && !fieldCards.has(candidate)
            );
            if (!candidates.length) {
              selectionStatus.textContent = 'Aquos no tiene un Bakugan disponible en tu pila de no usados.';
              button.disabled = false;
              return;
            }
            const replacement = await chooseBakuganForEffect('player', candidates, 'Aquos', 'Elige el Bakugan no utilizado que reemplazará al participante Aquos.');
            if (!replacement) {
              button.disabled = false;
              return;
            }
            await replaceBattleParticipantWithUnusedReturn('player', replacement);
          }
          if (card.color === 'green' && greenKey === 'burningassault' && (owner || 'player') === 'player') {
            const available = playerPiles.abilitiesUnused.filter(candidate =>
              candidate !== card && (candidate.id == null || candidate.id !== card.id)
            );
            if (available.length < 2) {
              selectionStatus.textContent = 'Burning Assault requiere al menos 2 Cartas de Habilidad en tu pila de no usadas.';
              button.disabled = false;
              return;
            }
            const moved = await chooseAbilityPileCards(available, {
              title: 'Burning Assault',
              description: 'Elige 2 Cartas de Habilidad de tu pila de no usadas para moverlas a tu pila de usadas.',
              minimum: 2,
              maximum: 2
            });
            if (moved.length !== 2) {
              button.disabled = false;
              return;
            }
            moveAbilityCards(playerPiles, moved, 'abilitiesUnused', 'abilitiesUsed');
          }
          if (card.color === 'green' && greenKey === 'copycat' && (owner || 'player') === 'player') {
            if (!rivalPiles.bakuganUsed.length) {
              selectionStatus.textContent = 'Copy Cat no se puede activar porque el rival no tiene Bakugan en su pila de usadas.';
              button.disabled = false;
              return;
            }
            const copied = await chooseBakuganForEffect(
              'player',
              rivalPiles.bakuganUsed,
              'Copy Cat',
              'Elige un Bakugan de la pila de usadas del oponente. Su Poder G impreso reemplazará el de tu Bakugan.'
            );
            if (!copied) {
              button.disabled = false;
              return;
            }
            const copiedPower = Number(copied.gPower) || 0;
            const previousPrintedPower = Number(currentPlayerBakugan.gPower) || 0;
            const previousBattlePower = playerBattlePower;
            currentPlayerBakugan.gPower = copiedPower;
            playerBattlePower = copiedPower + (previousBattlePower - previousPrintedPower);
            selectedCard.copyCatPrintedPower = copiedPower;
            await animateBattlePowerValues(
              previousBattlePower,
              rivalBattlePower,
              playerBattlePower,
              rivalBattlePower,
              1000,
              true
            );
          }
          if (card.color === 'green' && ['siegeswitch', 'preyasswitch'].includes(greenKey) && (owner || 'player') === 'player') {
            const participant = currentPlayerBakugan;
            const nameMatches = greenKey === 'siegeswitch'
              ? normalizeBakuganName(participant?.name) === normalizeBakuganName('Siege')
              : /preyas/i.test(participant?.name || '');
            if (!nameMatches) {
              selectionStatus.textContent = greenKey === 'siegeswitch'
                ? 'Siege Switch requiere que tu participante sea Siege.'
                : 'Preyas Switch requiere que tu participante sea Preyas.';
              button.disabled = false;
              return;
            }
            const choices = attributes.filter(attribute =>
              String(attribute).toLocaleLowerCase('en') !== String(participant.attribute).toLocaleLowerCase('en')
            );
            const chosenAttribute = await chooseAbilityAttribute(card.name, choices);
            if (!chosenAttribute) {
              button.disabled = false;
              return;
            }
            selectedCard.attributeChange = chosenAttribute;
            selectedCard.attributeChangeTarget = 'player';
          }
          if (card.color === 'green' && greenKey === 'colorswap' && (owner || 'player') === 'player') {
            if (Number(currentPlayerBakugan?.gPower) >= Number(currentRivalBakugan?.gPower)) {
              selectionStatus.textContent = 'Color Swap requiere que tu Bakugan tenga el menor Poder G impreso.';
              button.disabled = false;
              return;
            }
            selectedCard.swapAttributes = true;
          }
          if (card.color === 'green' && ['doubleswitch', 'suctionsurge'].includes(greenKey) && (owner || 'player') === 'player') {
            const trapOwner = greenKey === 'doubleswitch' ? 'rival' : 'player';
            const trap = trapOwner === 'rival'
              ? rivalPiles.bakuganTrapUnused[0]
              : playerPiles.bakuganTrapUnused[0];
            if (!trap) {
              selectionStatus.textContent = greenKey === 'doubleswitch'
                ? 'Double Switch requiere una Trampa Bakugan del oponente.'
                : 'Suction Surge requiere una Trampa Bakugan tuya.';
              button.disabled = false;
              return;
            }
            const choices = [...(trap.changeAttributes || [])];
            if (!choices.length) {
              button.disabled = false;
              return;
            }
            const chosenAttribute = await chooseAbilityAttribute(card.name, choices);
            if (!chosenAttribute) {
              button.disabled = false;
              return;
            }
            selectedCard.attributeChange = chosenAttribute;
            selectedCard.attributeChangeTarget = greenKey === 'doubleswitch' ? 'rival' : 'player';
          }
          if (card.color === 'green' && greenKey === 'lumagrowl' && (owner || 'player') === 'player') {
            selectedCard.attributeChange = String(currentRivalBakugan?.attribute || '');
            selectedCard.attributeChangeTarget = 'player';
          }
          if (card.color === 'blue' && ['colorshift', 'darkfirecolorshift', 'lightwindcolorshift'].includes(greenKey) && (owner || 'player') === 'player') {
            const choices = attributes.filter(attribute =>
              String(attribute).toLocaleLowerCase('en') !== String(currentPlayerBakugan?.attribute || '').toLocaleLowerCase('en')
            );
            const chosenAttribute = await chooseAbilityAttribute(card.name, choices);
            if (!chosenAttribute) {
              button.disabled = false;
              return;
            }
            selectedCard.attributeChange = chosenAttribute;
            selectedCard.attributeChangeTarget = 'player';
          }
          if (card.color === 'blue' && greenKey === 'bigswitch' && (owner || 'player') === 'player') {
            const ownStanding = boardPortals.filter(entry => entry.owner === 'player')
              .flatMap(entry => entry.bakugan || [])
              .filter(cardOnField => cardOnField.owner === 'player');
            if (ownStanding.length < 2) {
              selectionStatus.textContent = 'Big Switch requiere al menos 2 Bakugan tuyos sobre Cartas Portal.';
              button.disabled = false;
              return;
            }
            const choices = await chooseAbilityPileCards(ownStanding, {
              title: 'Big Switch',
              description: 'Elige al menos 2 Bakugan tuyos para intercambiar sus ubicaciones.',
              minimum: 2,
              maximum: ownStanding.length
            });
            if (choices.length < 2) {
              button.disabled = false;
              return;
            }
            const entries = choices.map(choice => boardPortals.find(entry => entry.bakugan.includes(choice))).filter(Boolean);
            const uniqueEntries = [...new Set(entries)];
            if (uniqueEntries.length < 2) {
              selectionStatus.textContent = 'Big Switch requiere que los Bakugan elegidos estén en Cartas Portal distintas.';
              button.disabled = false;
              return;
            }
            const start = performance.now();
            const destination = uniqueEntries.map(entry => entry.cell);
            await new Promise(resolve => {
              const animate = () => {
                const progress = Math.min((performance.now() - start) / 500, 1);
                for (let i = 0; i < choices.length; i += 1) {
                  const sourceEntry = uniqueEntries.find(entry => entry.bakugan.includes(choices[i]));
                  const sourceBakugan = choices[i];
                  const targetEntry = uniqueEntries[(uniqueEntries.indexOf(sourceEntry) + 1) % uniqueEntries.length];
                  if (sourceBakugan.fieldModel) {
                    sourceBakugan.fieldModel.position.set(
                      THREE.MathUtils.lerp(sourceEntry.cell.x, targetEntry.cell.x, progress),
                      PORTAL_CARD_Y,
                      THREE.MathUtils.lerp(sourceEntry.cell.z, targetEntry.cell.z, progress)
                    );
                  }
                }
                if (progress < 1) requestAnimationFrame(animate);
                else resolve();
              };
              animate();
            });
            const selectedByEntry = uniqueEntries.map(entry => entry.bakugan.find(cardOnField => choices.includes(cardOnField))).filter(Boolean);
            for (const entry of uniqueEntries) {
              for (const selectedBakugan of selectedByEntry) {
                const index = entry.bakugan.indexOf(selectedBakugan);
                if (index >= 0) entry.bakugan.splice(index, 1);
              }
            }
            for (let i = 0; i < uniqueEntries.length; i += 1) {
              const targetEntry = uniqueEntries[i];
              const incoming = selectedByEntry[(i - 1 + selectedByEntry.length) % selectedByEntry.length];
              targetEntry.bakugan.push(incoming);
              if (incoming.fieldModel) incoming.fieldModel.position.set(targetEntry.cell.x, PORTAL_CARD_Y, targetEntry.cell.z);
            }
          }
          if (card.color === 'blue' && ['graveyardfire', 'graveyardhowl', 'graveyardcandle'].includes(greenKey) && (owner || 'player') === 'player') {
            const opponentAttributes = [...new Set(rivalPiles.bakuganUsed.map(cardInPile =>
              String(cardInPile.attribute || '')
            ).filter(Boolean))];
            if (!opponentAttributes.length) {
              selectionStatus.textContent = `${card.name} no puede activarse: el oponente no tiene Bakugan en su pila usada.`;
              button.disabled = false;
              return;
            }
            const chosenAttribute = await chooseAbilityAttribute(card.name, opponentAttributes);
            if (!chosenAttribute) {
              button.disabled = false;
              return;
            }
            selectedCard.graveyardAttribute = chosenAttribute;
          }
          if (card.color === 'blue' && greenKey === 'powertriangle' && (owner || 'player') === 'player') {
            const eligible = ['Pyrus', 'Aquos', 'Haos'].filter(attribute =>
              String(currentPlayerBakugan?.attribute || '').toLocaleLowerCase('en') === attribute.toLocaleLowerCase('en')
            );
            if (!eligible.length || !rivalPiles.bakuganUnused.length) {
              selectionStatus.textContent = 'Power Triangle requiere Pyrus, Aquos o Haos y al menos un Bakugan rival en no usados.';
              button.disabled = false;
              return;
            }
          }
          if (card.color === 'green' && greenKey === 'specialmirror' && (owner || 'player') === 'player') {
            selectedCard.specialTreatmentMirror = true;
          }
          if (portalEffectKey(card) === 'colorvoid') {
            selectedCard.attributeOptions = [...attributes];
            selectedCard.attributeChange = attributes[0];
          }
          if (isCrushUnderFoot(card)) {
            const heads = await tossCoin(owner || 'player');
            const usedPortalCount = countUsedPortalCards(owner || 'player');
            const powerChange = heads ? usedPortalCount * 100 : 0;
            selectedCard = {
              ...selectedCard,
              powerChange,
              automaticPowerChange: true,
              coinEffectResolved: true
            };
            if (powerChange > 0) {
              const animatedChange = getAbilityPowerChange(selectedCard, 'player', activePortal, magmaFieldsTarget);
              await animateBattlePowerValues(
                playerBattlePower,
                rivalBattlePower,
                playerBattlePower + animatedChange,
                rivalBattlePower,
                1000,
                false
              );
            }
            selectionStatus.textContent = '';
          } else if (selectedCard.automaticPowerChange) {
            selectionStatus.textContent = 'Efecto calculado automáticamente según el Bakugan y las condiciones de la carta.';
          } else {
            selectionStatus.textContent = 'Este efecto no está automatizado por completo. Ajusta el G-Power solo si la carta realmente lo modifica.';
          }
          selected.set(card.id, selectedCard);
          battleScreen.classList.add('hasSelectedAbilities');
          button.setAttribute('aria-pressed', 'true');
          if (windowConfig?.requireSelection) confirm.disabled = false;
          displaySelectedAbilityCards([...selected.values()], detailContainer);
        } catch (error) {
          console.error(`No se pudo leer el efecto de ${card.name}.`, error);
          battleStatus.textContent = `No se pudo cargar el efecto escrito de ${card.name}: ${error.message}`;
        } finally {
          button.disabled = false;
          effectLoadingCount -= 1;
          battleScreen.classList.remove('battlePowerChangeScreen');
          battleScreen.classList.add('abilitySelectionScreen');
          battleScreen.classList.toggle('hasSelectedAbilities', selected.size > 0);
          battleParticipantCards.setAttribute('aria-hidden', 'false');
          battleChoices.classList.add('abilitySelectionChoices');
          battleTitle.textContent = selectionTitle;
          battleDescription.textContent = selectionDescription;
          battleChoices.replaceChildren(hand, actions);
          abilityConfirmSlot.replaceChildren(confirm);
          if (cancel && windowConfig?.cancelPlacement === 'header') abilityConfirmSlot.append(cancel);
          else if (cancel) actions.append(cancel);
          displaySelectedAbilityCards([...selected.values()], detailContainer);
          confirm.disabled = effectLoadingCount > 0 || Boolean(windowConfig?.requireSelection && selected.size === 0);
        }
      });
      hand.append(button);
    }
    if (!available.length) {
      const empty = document.createElement('p');
      empty.className = 'abilityHandEmpty';
      empty.textContent = 'No tienes Cartas de Habilidad disponibles.';
      hand.append(empty);
    }
    actions.append(selectionStatus);
    abilityConfirmSlot.append(confirm);
    if (cancel && windowConfig?.cancelPlacement === 'header') abilityConfirmSlot.append(cancel);
    else if (cancel) actions.append(cancel);
    battleChoices.append(hand, actions);
  });
}

async function selectPlayerAbilities(available, banned, activePortal, magmaFieldsTarget) {
  if (banned) return [];
  if (bluePersistentEffects.gusBanAbilities.player) return [];
  if (greenTurnRestrictions.player > 0) available = available.filter(card => card.color !== 'red');
  return chooseAbilities(available, 'Tu turno', false, 'player', activePortal, magmaFieldsTarget);
}

async function selectRivalAbilities(available, banned, activePortal, magmaFieldsTarget) {
  if (banned) return [];
  if (bluePersistentEffects.gusBanAbilities.rival) return [];
  if (greenTurnRestrictions.rival > 0) available = available.filter(card => card.color !== 'red');
  const choices = [];
  const shuffled = [...available].sort(() => Math.random() - .5);
  for (const card of shuffled) {
    if (choices.length >= 2) break;
    try {
      const effect = await getAbilityEffect(card);
      Object.assign(card, effect);
      if (abilityActivationError(card, 'rival', activePortal)) continue;
      if (isAbilityRelaunchBlocked('rival', card)) continue;
      const selectedHadesTurbine = choices.some(selectedCard => portalEffectKey(selectedCard) === 'hadesturbine');
      if (selectedHadesTurbine || (portalEffectKey(card) === 'hadesturbine' && choices.length > 0)) continue;
      if (isCrushUnderFoot(card)) {
        if (!currentRivalBakugan?.metalEquipped) continue;
        const heads = await tossCoin('rival');
        const usedPortalCount = countUsedPortalCards('rival');
        const powerChange = heads ? usedPortalCount * 100 : 0;
        if (powerChange > 0) {
          const animatedChange = getAbilityPowerChange({
            ...card,
            powerChange
          }, 'rival', activePortal, magmaFieldsTarget);
          await animateBattlePowerValues(
            playerBattlePower,
            rivalBattlePower,
            playerBattlePower,
            rivalBattlePower + animatedChange,
            1000,
            false
          );
        }
        choices.push({
          ...card,
          powerChange,
          powerTarget: 'rival',
          automaticPowerChange: true,
          coinEffectResolved: true
        });
        continue;
      }
      if (portalEffectKey(card) === 'copycat') {
        if (!playerPiles.bakuganUsed.length) continue;
        const copied = playerPiles.bakuganUsed[0];
        const copiedPower = Number(copied.gPower) || 0;
        const previousPrintedPower = Number(currentRivalBakugan.gPower) || 0;
        const previousBattlePower = rivalBattlePower;
        currentRivalBakugan.gPower = copiedPower;
        rivalBattlePower = copiedPower + (previousBattlePower - previousPrintedPower);
        await animateBattlePowerValues(
          playerBattlePower,
          previousBattlePower,
          playerBattlePower,
          rivalBattlePower,
          1000,
          true
        );
        choices.push({
          ...card,
          copyCatPrintedPower: copiedPower,
          automaticPowerChange: false,
          abilityOwner: 'rival'
        });
        continue;
      }
      if (portalEffectKey(card) === 'cleanhouse') {
        playerPiles.abilitiesUsed.splice(0).forEach(playerCard => playerPiles.abilitiesRemoved.push(playerCard));
      }
      if (portalEffectKey(card) === 'chancedragonoid') {
        const chanceBakugan = currentRivalBakugan;
        const printedPower = Number(chanceBakugan.gPower) || 0;
        let diePower = rollChanceDragonoidDie(chanceBakugan);
        if (diePower < printedPower) diePower = rollChanceDragonoidDie(chanceBakugan);
        const previousBattlePower = rivalBattlePower;
        chanceBakugan.gPower = diePower;
        rivalBattlePower = diePower + (previousBattlePower - printedPower);
        await animateBattlePowerValues(
          playerBattlePower,
          previousBattlePower,
          playerBattlePower,
          rivalBattlePower,
          1000,
          true
        );
        removeAbilityCardAnywhere(card);
        choices.push({
          ...card,
          chanceDragonoidPower: diePower,
          automaticPowerChange: false,
          abilityOwner: 'rival'
        });
        continue;
      }
      if (portalEffectKey(card) === 'helios') {
        battleStatus.textContent = '¡Korokoro Saikō!';
        battleStatus.classList.add('corocoroShout');
        await wait(1400);
        battleStatus.classList.remove('corocoroShout');
        battleStatus.textContent = '';
      }
      if (portalEffectKey(card) === 'hydrotyphoon') {
        returnHydroTyphoonAdjacentBakugan('rival');
      }
      const resolved = resolveAbilityPowerChange(card, 'rival', activePortal);
      if (resolved.automaticPowerChange) {
        const selected = { ...card, ...resolved, abilityOwner: 'rival' };
        if (portalEffectKey(card) === 'lumagrowl') {
          selected.attributeChange = String(currentPlayerBakugan?.attribute || '');
          selected.attributeChangeTarget = 'rival';
        }
        if (portalEffectKey(card) === 'colorvoid') {
          selected.attributeChange = attributes.reduce((best, attribute) => (
            getPortalCardBonus(activePortal, currentPlayerBakugan, attribute)
              > getPortalCardBonus(activePortal, currentPlayerBakugan, best)
              ? attribute : best
          ), attributes[0]);
        }
        choices.push(selected);
      }
    } catch (error) {
      console.error(`No se pudo leer el efecto escrito de ${card.name} para el rival.`, error);
    }
  }
  return choices;
}

async function applyRequestedPortalEffect(activePortal, { playerBaseGPower, rivalBaseGPower, playerBonus, rivalBonus }) {
  const playerPortalPoints = playerPiles.points.length;
  const rivalPortalPoints = rivalPiles.points.length;
  const playerUsedAbilityCount = playerPiles.abilitiesUsed.length;
  const rivalUsedAbilityCount = rivalPiles.abilitiesUsed.length;
  const playerUsedBakuganCount = playerPiles.bakuganUsed.length;
  const rivalUsedBakuganCount = rivalPiles.bakuganUsed.length;
  const playerAttribute = currentPlayerBakugan.attribute.toLocaleLowerCase('en');
  const rivalAttribute = currentRivalBakugan.attribute.toLocaleLowerCase('en');
  let magmaFieldsTarget = null;

  async function moveSelectedAbilities(owner, cards, fromKey, toKey, selection) {
    const piles = pilesForOwner(owner);
    let chosen = cards;
    if (owner === 'player') chosen = await chooseAbilityPileCards(cards, selection);
    else chosen = cards.slice(0, selection.aiCount ?? 1);
    return moveAbilityCards(piles, chosen, fromKey, toKey);
  }

  async function selectParticipantAbilityCard(owner, cards, fromKey, toKey, title, description) {
    if (!cards.length) return [];
    return moveSelectedAbilities(owner, cards, fromKey, toKey, {
      title,
      description,
      minimum: 0,
      maximum: 1,
      aiCount: 1
    });
  }

  if (isPortalEffect(activePortal, 'Special Help')) {
    playerBattlePower += 50 * countTreatedUsedBakugan('player');
    rivalBattlePower += 50 * countTreatedUsedBakugan('rival');
  } else if (isPortalEffect(activePortal, 'Field of Dread')) {
    playerBattlePower += 200 * rivalPiles.bakuganTrapUsed.length;
    rivalBattlePower += 200 * playerPiles.bakuganTrapUsed.length;
  } else if (isPortalEffect(activePortal, "Strikeflier's Trick")) {
    const highlightedBonus = getHighlightedPortalBonus(activePortal);
    if (playerPiles.portalsUsed.length < rivalPiles.portalsUsed.length) {
      playerBattlePower += highlightedBonus;
    } else if (rivalPiles.portalsUsed.length < playerPiles.portalsUsed.length) {
      rivalBattlePower += highlightedBonus;
    }
  } else if (isPortalEffect(activePortal, 'Lure of Fire')) {
    const highlightedAttribute = getHighlightedPortalAttribute(activePortal);
    if (highlightedAttribute) {
      if (playerBaseGPower >= rivalBaseGPower) {
        const result = await applyBattleTrapAttribute('player', activePortal, playerBonus, rivalBonus, highlightedAttribute);
        playerBonus = result.playerBonus;
        rivalBonus = result.rivalBonus;
      }
      const highlightedPortalBonus = getHighlightedPortalBonus(activePortal);
      if (highlightedPortalBonus && allAbilityCards.some(card => portalEffectKey(card) === 'lightsnap')) {
        if (playerBonus > highlightedPortalBonus) playerBonus = 0;
        if (rivalBonus > highlightedPortalBonus) rivalBonus = 0;
        playerBattlePower = playerBaseGPower + playerBonus;
        rivalBattlePower = rivalBaseGPower + rivalBonus;
      }
      if (rivalBaseGPower >= playerBaseGPower) {
        const result = await applyBattleTrapAttribute('rival', activePortal, playerBonus, rivalBonus, highlightedAttribute);
        playerBonus = result.playerBonus;
        rivalBonus = result.rivalBonus;
      }
    }
  } else if (isPortalEffect(activePortal, 'Drain Color')) {
    const drainPlayer = playerBaseGPower >= rivalBaseGPower;
    const drainRival = rivalBaseGPower >= playerBaseGPower;
    if (drainPlayer) {
      battleNoAttributeBakugan.add(currentPlayerBakugan);
      playerBattlePower -= playerBonus;
      playerBonus = 0;
      playerBattleCard.querySelector('.battleAttributeSymbol').className = 'portalPowerCircle battleAttributeSymbol no-attribute';
      playerBattleCard.setAttribute('aria-label', `${currentPlayerBakugan.name}, ${Math.round(playerBattlePower)} G, sin atributo`);
    }
    if (drainRival) {
      battleNoAttributeBakugan.add(currentRivalBakugan);
      rivalBattlePower -= rivalBonus;
      rivalBonus = 0;
      rivalBattleCard.querySelector('.battleAttributeSymbol').className = 'portalPowerCircle battleAttributeSymbol no-attribute';
      rivalBattleCard.setAttribute('aria-label', `${currentRivalBakugan.name}, ${Math.round(rivalBattlePower)} G, sin atributo`);
    }
  } else if (isPortalEffect(activePortal, 'Catch-Up')) {
    if (playerPortalPoints === rivalPortalPoints) {
      await showEffectTie('Ambos jugadores tienen igual número de Cartas Portal ganadas; no se aplica el efecto de la Carta Portal.');
    } else if (playerPortalPoints < rivalPortalPoints) {
      playerBattlePower += 200;
    } else {
      rivalBattlePower += 200;
    }
  } else if (isPortalEffect(activePortal, 'Card Force')) {
    playerBattlePower += playerUsedAbilityCount * 50;
    rivalBattlePower += rivalUsedAbilityCount * 50;
  } else if (isGoldPortalEffect(activePortal, 'Card Force')) {
    playerBattlePower += rivalUsedAbilityCount * 20;
    rivalBattlePower += playerUsedAbilityCount * 20;
  } else if (isGoldPortalEffect(activePortal, 'Teamwork')) {
    playerBattlePower += 50 * new Set(ownerBakuganAttributes('player')).size;
    rivalBattlePower += 50 * new Set(ownerBakuganAttributes('rival')).size;
  } else if (isGoldPortalEffect(activePortal, 'Partners')) {
    if (/^(dragonoid|griffon)$/i.test(currentPlayerBakugan.name)) playerBattlePower += 50;
    if (/^(dragonoid|griffon)$/i.test(currentRivalBakugan.name)) rivalBattlePower += 50;
  } else if (isGoldPortalEffect(activePortal, 'Ethereas')) {
    const printedPlayerPower = Number(playerBaseGPower) || 0;
    const printedRivalPower = Number(rivalBaseGPower) || 0;
    if (printedPlayerPower !== printedRivalPower) {
      const ethereasExtra = boardPortals.length * 50;
      if (printedPlayerPower < printedRivalPower) {
        playerBattlePower += ethereasExtra;
      } else {
        rivalBattlePower += ethereasExtra;
      }
    } else {
      await showEffectTie(
        `Ambos Bakugan tienen ${printedPlayerPower} G de Poder impreso.`,
        'EMPATE'
      );
    }
  } else if (isGoldPortalEffect(activePortal, 'Worn Stone')) {
    if (playerBaseGPower < rivalBaseGPower
      && /ingram|helios/i.test(currentPlayerBakugan.name)) {
      playerBattlePower += 150;
    }
    if (rivalBaseGPower < playerBaseGPower
      && /ingram|helios/i.test(currentRivalBakugan.name)) {
      rivalBattlePower += 150;
    }
  } else if (isGoldPortalEffect(activePortal, 'Under Current')) {
    if (playerBaseGPower < rivalBaseGPower
      && /dragonoid|gorem/i.test(currentPlayerBakugan.name)) {
      playerBattlePower += 150;
    }
    if (rivalBaseGPower < playerBaseGPower
      && /dragonoid|gorem/i.test(currentRivalBakugan.name)) {
      rivalBattlePower += 150;
    }
  } else if (isGoldPortalEffect(activePortal, 'El Condor')) {
    const playerIsElCondor = normalizeBakuganName(currentPlayerBakugan.name) === normalizeBakuganName('El Condor');
    const rivalIsElCondor = normalizeBakuganName(currentRivalBakugan.name) === normalizeBakuganName('El Condor');
    if (playerIsElCondor !== rivalIsElCondor) {
      const condorOwner = playerIsElCondor ? 'player' : 'rival';
      const condorCard = playerIsElCondor ? currentPlayerBakugan : currentRivalBakugan;
      const opponentCard = playerIsElCondor ? currentRivalBakugan : currentPlayerBakugan;
      let accepted = condorOwner === 'rival';
      if (condorOwner === 'player') {
        accepted = await showElCondorAttributeSwapDecision(condorCard.attribute, opponentCard.attribute);
      }
      if (accepted) {
        const condorAttribute = condorCard.attribute;
        const opponentAttribute = opponentCard.attribute;
        if (condorOwner === 'player') {
          const playerResult = await applyBattleTrapAttribute('player', activePortal, playerBonus, rivalBonus, opponentAttribute);
          playerBonus = playerResult.playerBonus;
          rivalBonus = playerResult.rivalBonus;
          const rivalResult = await applyBattleTrapAttribute('rival', activePortal, playerBonus, rivalBonus, condorAttribute);
          playerBonus = rivalResult.playerBonus;
          rivalBonus = rivalResult.rivalBonus;
        } else {
          const rivalResult = await applyBattleTrapAttribute('rival', activePortal, playerBonus, rivalBonus, opponentAttribute);
          playerBonus = rivalResult.playerBonus;
          rivalBonus = rivalResult.rivalBonus;
          const playerResult = await applyBattleTrapAttribute('player', activePortal, playerBonus, rivalBonus, condorAttribute);
          playerBonus = playerResult.playerBonus;
          rivalBonus = playerResult.rivalBonus;
        }
      }
    }
  } else if (isGoldPortalEffect(activePortal, 'Friendly Fire')) {
    if (playerAttribute === 'pyrus' || rivalAttribute === 'pyrus') {
      if (playerAttribute === 'ventus' || playerAttribute === 'subterra') playerBattlePower += 300;
      if (rivalAttribute === 'ventus' || rivalAttribute === 'subterra') rivalBattlePower += 300;
    }
  } else if (isGoldPortalEffect(activePortal, 'Light in the Dark')) {
    if (playerAttribute === 'haos' || rivalAttribute === 'haos') {
      if (playerAttribute === 'pyrus' || playerAttribute === 'aquos') playerBattlePower += 300;
      if (rivalAttribute === 'pyrus' || rivalAttribute === 'aquos') rivalBattlePower += 300;
    }
  } else if (isGoldPortalEffect(activePortal, 'Beneficial Wind')) {
    if (playerAttribute === 'ventus' || rivalAttribute === 'ventus') {
      if (playerAttribute === 'pyrus' || playerAttribute === 'aquos') playerBattlePower += 300;
      if (rivalAttribute === 'pyrus' || rivalAttribute === 'aquos') rivalBattlePower += 300;
    }
  } else if (isGoldPortalEffect(activePortal, 'Starry Night')) {
    if (playerAttribute === 'darkus' || rivalAttribute === 'darkus') {
      if (playerAttribute === 'ventus' || playerAttribute === 'subterra') playerBattlePower += 300;
      if (rivalAttribute === 'ventus' || rivalAttribute === 'subterra') rivalBattlePower += 300;
    }
  } else if (isGoldPortalEffect(activePortal, 'Rock Slide')) {
    if (playerAttribute === 'subterra' || playerAttribute === 'ventus'
      || rivalAttribute === 'subterra' || rivalAttribute === 'ventus') {
      if (playerAttribute === 'darkus') playerBattlePower += 400;
      if (rivalAttribute === 'darkus') rivalBattlePower += 400;
    }
  } else if (isGoldPortalEffect(activePortal, 'Water Fall')) {
    if (playerAttribute === 'pyrus' || playerAttribute === 'aquos'
      || rivalAttribute === 'pyrus' || rivalAttribute === 'aquos') {
      if (playerAttribute === 'ventus') playerBattlePower += 400;
      if (rivalAttribute === 'ventus') rivalBattlePower += 400;
    }
  } else if (isGoldPortalEffect(activePortal, 'Night Fall')) {
    if (playerAttribute === 'darkus' || playerAttribute === 'haos'
      || rivalAttribute === 'darkus' || rivalAttribute === 'haos') {
      if (playerAttribute === 'pyrus') playerBattlePower += 400;
      if (rivalAttribute === 'pyrus') rivalBattlePower += 400;
    }
  } else if (isGoldPortalEffect(activePortal, 'Oberus')) {
    const oberusCount = playerPiles.portalsUsed.length + rivalPiles.portalsUsed.length;
    if (normalizeBakuganName(currentPlayerBakugan.name) === 'oberus') playerBattlePower += oberusCount * 20;
    if (normalizeBakuganName(currentRivalBakugan.name) === 'oberus') rivalBattlePower += oberusCount * 20;
  } else if (isGoldPortalEffect(activePortal, 'Viper Helios')) {
    if (playerPiles.bakuganUsed.some(card =>
      normalizeBakuganName(card.name).includes(normalizeBakuganName('Viper Helios')))) {
      playerBattlePower += 200;
    }
    if (rivalPiles.bakuganUsed.some(card =>
      normalizeBakuganName(card.name).includes(normalizeBakuganName('Viper Helios')))) {
      rivalBattlePower += 200;
    }
  } else if (isGoldPortalEffect(activePortal, 'Alto Brontes')) {
    if (playerPiles.bakuganUnused.some(card => normalizeBakuganName(card.name).includes(normalizeBakuganName('Alto Brontes')))) {
      playerBattlePower += 200;
    }
    if (rivalPiles.bakuganUnused.some(card => normalizeBakuganName(card.name).includes(normalizeBakuganName('Alto Brontes')))) {
      rivalBattlePower += 200;
    }
  } else if (isGoldPortalEffect(activePortal, 'Lighting Field')) {
    for (const entry of boardPortals) {
      if (entry.card === activePortal) continue;
      for (const card of entry.bakugan || []) {
        if (normalizeBakuganName(card.name) !== normalizeBakuganName('Brontes')) continue;
        if (card.owner === 'player') playerBattlePower += 200;
        if (card.owner === 'rival') rivalBattlePower += 200;
      }
    }
  } else if (isGoldPortalEffect(activePortal, 'Galeforce')) {
    let sentCount = 0;
    for (const entry of [...boardPortals]) {
      if (entry.card === activePortal) continue;
      for (const card of [...(entry.bakugan || [])]) {
        if (removeStandingBakuganFromField(card)) sentCount += 1;
      }
    }
    if (playerAttribute === 'ventus') playerBattlePower += sentCount * 100;
    if (rivalAttribute === 'ventus') rivalBattlePower += sentCount * 100;
  } else if (isGoldPortalEffect(activePortal, 'Tyr Sixteen')) {
    if ((Number(currentPlayerBakugan.gPower) || 0) <= 450) playerBattlePower += 200;
    if ((Number(currentRivalBakugan.gPower) || 0) <= 450) rivalBattlePower += 200;
  } else if (isGoldPortalEffect(activePortal, 'Krakix')) {
    const powerLevelPoints = getMatchPoints('player') + getMatchPoints('rival');
    if (normalizeBakuganName(currentPlayerBakugan.name) === normalizeBakuganName('Krakix')) {
      playerBattlePower += powerLevelPoints * 50;
    }
    if (normalizeBakuganName(currentRivalBakugan.name) === normalizeBakuganName('Krakix')) {
      rivalBattlePower += powerLevelPoints * 50;
    }
  } else if (isGoldPortalEffect(activePortal, 'Garvarion')) {
    if ([...playerPiles.bakuganUsed, ...playerPiles.bakuganUnused]
      .some(card => String(card.attribute).toLocaleLowerCase('en') === 'haos')) {
      playerBattlePower += 100;
    }
    if ([...rivalPiles.bakuganUsed, ...rivalPiles.bakuganUnused]
      .some(card => String(card.attribute).toLocaleLowerCase('en') === 'haos')) {
      rivalBattlePower += 100;
    }
  } else if (isGoldPortalEffect(activePortal, 'Horus M')) {
    if ([...playerPiles.bakuganUsed, ...playerPiles.bakuganUnused]
      .some(card => String(card.attribute).toLocaleLowerCase('en') === 'subterra')) {
      playerBattlePower += 100;
    }
    if ([...rivalPiles.bakuganUsed, ...rivalPiles.bakuganUnused]
      .some(card => String(card.attribute).toLocaleLowerCase('en') === 'subterra')) {
      rivalBattlePower += 100;
    }
  } else if (isGoldPortalEffect(activePortal, 'Quasar Machine')) {
    if ([...playerPiles.bakuganUsed, ...playerPiles.bakuganUnused]
      .some(card => String(card.attribute).toLocaleLowerCase('en') === 'aquos')) {
      playerBattlePower += 100;
    }
    if ([...rivalPiles.bakuganUsed, ...rivalPiles.bakuganUnused]
      .some(card => String(card.attribute).toLocaleLowerCase('en') === 'aquos')) {
      rivalBattlePower += 100;
    }
  } else if (isGoldPortalEffect(activePortal, 'Evolve Fire')) {
    for (const owner of ['player', 'rival']) {
      const piles = pilesForOwner(owner);
      const participant = owner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
      const candidates = piles.bakuganUnused.filter(card =>
        card !== participant && namesShareSignificantText(participant.name, card.name)
      );
      if (!candidates.length) continue;
      const candidate = owner === 'rival'
        ? candidates[0]
        : await (async () => {
          const accepted = await showBakuganSwapDecision(activePortal.name, participant, candidates[0]);
          return accepted ? candidates[0] : null;
        })();
      if (!candidate) continue;
      const previous = owner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
      const previousBonus = getPortalCardBonus(activePortal, previous);
      await replaceBattleParticipant(owner, candidate, 'bakuganUnused');
      const replacementBonus = getPortalCardBonus(activePortal, candidate);
      if (owner === 'player') {
        playerBattlePower += candidate.gPower - previous.gPower + replacementBonus - previousBonus + 100;
        playerBonus = replacementBonus + 100;
      } else {
        rivalBattlePower += candidate.gPower - previous.gPower + replacementBonus - previousBonus + 100;
        rivalBonus = replacementBonus + 100;
      }
    }
  } else if (isGoldPortalEffect(activePortal, 'Myriad Hades', 'Atmos', 'Ultra Dragonoid')) {
    for (const owner of ['player', 'rival']) {
      const piles = pilesForOwner(owner);
      const participant = owner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
      const candidates = [...piles.bakuganUsed, ...piles.bakuganUnused].filter(card =>
        card !== participant && normalizeBakuganName(card.name) === normalizeBakuganName(activePortal.name)
      );
      if (!candidates.length) continue;
      const candidate = candidates.find(card => piles.bakuganUnused.includes(card)) || candidates[0];
      const sourceKey = piles.bakuganUnused.includes(candidate) ? 'bakuganUnused' : 'bakuganUsed';
      if (owner === 'player') {
        const accepted = await showBakuganSwapDecision(activePortal.name, participant, candidate);
        if (!accepted) continue;
      }
      const previous = owner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
      const previousBonus = getPortalCardBonus(activePortal, previous);
      await replaceBattleParticipant(owner, candidate, sourceKey);
      const replacementBonus = getPortalCardBonus(activePortal, candidate);
      if (owner === 'player') {
        playerBattlePower += candidate.gPower - previous.gPower + replacementBonus - previousBonus;
        playerBonus = replacementBonus;
      } else {
        rivalBattlePower += candidate.gPower - previous.gPower + replacementBonus - previousBonus;
        rivalBonus = replacementBonus;
      }
    }
  } else if (isGoldPortalEffect(activePortal, 'Avior', 'Snapzoid', 'Linehalt')) {
    for (const owner of ['player', 'rival']) {
      const piles = pilesForOwner(owner);
      const participant = owner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
      const candidate = piles.bakuganUnused.find(card =>
        normalizeBakuganName(card.name) === normalizeBakuganName(activePortal.name)
        && card !== participant
      );
      if (!candidate) continue;
      if (owner === 'player') {
        const accepted = await showBakuganSwapDecision(activePortal.name, participant, candidate);
        if (!accepted) continue;
      }
      const previous = owner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
      const previousBonus = getPortalCardBonus(activePortal, previous);
      await replaceBattleParticipant(owner, candidate, 'bakuganUnused');
      const replacementBonus = getPortalCardBonus(activePortal, candidate);
      if (owner === 'player') {
        playerBattlePower += candidate.gPower - previous.gPower + replacementBonus - previousBonus;
        playerBonus = replacementBonus;
      } else {
        rivalBattlePower += candidate.gPower - previous.gPower + replacementBonus - previousBonus;
        rivalBonus = replacementBonus;
      }
    }
  } else if (isGoldPortalEffect(activePortal, 'Building Gate', 'Construction Gate')) {
    const gateEntry = boardPortals.find(entry => entry.card === activePortal);
    if (gateEntry) {
      for (const owner of ['player', 'rival']) {
        const piles = pilesForOwner(owner);
        const portalBakugan = gateEntry.bakugan || [];
        const hasRequiredPiece = portalBakugan.some(card =>
          card.owner === owner
          && (
            isGoldPortalEffect(activePortal, 'Building Gate')
              ? maxusDragonoidComponentNames.has(normalizeBakuganName(card.name))
              : maxusHeliosComponentNames.has(normalizeBakuganName(card.name))
          )
        );
        if (!hasRequiredPiece) continue;
        const candidates = piles.bakuganUnused.filter(card =>
          maxusHeliosComponentNames.has(normalizeBakuganName(card.name))
        );
        if (!candidates.length) continue;
        const selectedPiece = owner === 'rival'
          ? candidates[0]
          : await chooseBakuganForEffect(owner, candidates, activePortal.name, 'Elige una pieza de Maxus Helios para lanzar.');
        if (!selectedPiece) continue;
        const opened = owner === 'rival'
          ? true
          : await showMaxusGateOpeningDecision(activePortal.name);
        if (!opened) continue;
        const choice = owner === 'rival'
          ? {
              gPower: selectedPiece.gPower,
              attribute: selectedPiece.attribute
            }
          : await showMaxusGatePowerAttributeChoice(
              owner,
              selectedPiece,
              owner === 'player' ? currentPlayerBakugan : currentRivalBakugan
            );
        if (!choice) continue;
        const battleCard = owner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
        const previousBase = Number(owner === 'player' ? playerBaseGPower : rivalBaseGPower) || 0;
        const selectedBase = Number(choice.gPower) || 0;
        if (owner === 'player') {
          playerBattlePower += selectedBase - previousBase;
          playerBaseGPower = selectedBase;
        } else {
          rivalBattlePower += selectedBase - previousBase;
          rivalBaseGPower = selectedBase;
        }
        const attributeResult = await applyBattleTrapAttribute(
          owner,
          activePortal,
          playerBonus,
          rivalBonus,
          choice.attribute
        );
        playerBonus = attributeResult.playerBonus;
        rivalBonus = attributeResult.rivalBonus;
      }
    }
  } else if (isGoldPortalEffect(activePortal, 'Rattleoid')) {
    if (normalizeBakuganName(currentPlayerBakugan.name) === 'rattleoid') {
      playerBattlePower += rivalPiles.abilitiesUnused.length * 50;
    }
    if (normalizeBakuganName(currentRivalBakugan.name) === 'rattleoid') {
      rivalBattlePower += playerPiles.abilitiesUnused.length * 50;
    }
  } else if (isGoldPortalEffect(activePortal, 'Heated Fury')) {
    for (const [owner, piles] of [['player', playerPiles], ['rival', rivalPiles]]) {
      if ([...piles.bakuganUsed, ...piles.bakuganUnused].some(card => card.attribute === 'Pyrus')) {
        if (owner === 'player') playerBattlePower += 100;
        else rivalBattlePower += 100;
      }
    }
  } else if (isGoldPortalEffect(activePortal, 'Darkened Fury')) {
    for (const [owner, piles] of [['player', playerPiles], ['rival', rivalPiles]]) {
      if ([...piles.bakuganUsed, ...piles.bakuganUnused].some(card => card.attribute === 'Darkus')) {
        if (owner === 'player') playerBattlePower += 100;
        else rivalBattlePower += 100;
      }
    }
  } else if (isGoldPortalEffect(activePortal, 'Quickened Fury')) {
    for (const [owner, piles] of [['player', playerPiles], ['rival', rivalPiles]]) {
      if ([...piles.bakuganUsed, ...piles.bakuganUnused].some(card => card.attribute === 'Ventus')) {
        if (owner === 'player') playerBattlePower += 100;
        else rivalBattlePower += 100;
      }
    }
  } else if (isGoldPortalEffect(activePortal, 'Holding Power')) {
    if (battleStartAbilityUnusedCounts.player > battleStartAbilityUnusedCounts.rival) {
      playerBattlePower += 200;
    } else if (battleStartAbilityUnusedCounts.rival > battleStartAbilityUnusedCounts.player) {
      rivalBattlePower += 200;
    } else {
      await showEffectTie(
        `Ambos jugadores tenían ${battleStartAbilityUnusedCounts.player} Cartas de Habilidad sin usar al comienzo de la batalla.`,
        'EMPATE'
      );
    }
  } else if (isGoldPortalEffect(activePortal, 'Proper Motivation')) {
    if (battleStartUsedPortalCounts.player < battleStartUsedPortalCounts.rival) {
      playerBattlePower += 200;
    } else if (battleStartUsedPortalCounts.rival < battleStartUsedPortalCounts.player) {
      rivalBattlePower += 200;
    } else {
      await showEffectTie(
        `Ambos jugadores tenían ${battleStartUsedPortalCounts.player} Cartas Portal usadas al comienzo de la batalla.`,
        'EMPATE'
      );
    }
  } else if (isGoldPortalEffect(activePortal, 'Glamour Gate')) {
    const treatedInGame = owner => {
      const fieldCards = boardPortals
        .flatMap(entry => entry.bakugan || [])
        .filter(card => card.owner === owner);
      const participant = owner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
      const treatedFieldCards = fieldCards.filter(card => isSpecialTreatment(card));
      const participantIsTreated = isSpecialTreatment(participant);
      return new Set(treatedFieldCards).size + (
        participantIsTreated && !treatedFieldCards.includes(participant) ? 1 : 0
      );
    };
    playerBattlePower += treatedInGame('player') * 30;
    rivalBattlePower += treatedInGame('rival') * 30;
  } else if (isGoldPortalEffect(activePortal, 'Team Perfect Stand')) {
    const trioNames = ['Neo Dragonoid', 'Knight Percival', 'Wilda'];
    const battleEntry = boardPortals.find(entry => entry.card === activePortal);
    const hasTrioMember = (battleEntry?.bakugan || []).some(card =>
      trioNames.some(name => normalizeBakuganName(card.name) === normalizeBakuganName(name))
    );
    if (hasTrioMember) {
      if (!trioNames.some(name => normalizeBakuganName(currentPlayerBakugan.name) === normalizeBakuganName(name))) {
        playerBattlePower -= playerBonus;
        playerBonus = 0;
      }
      if (!trioNames.some(name => normalizeBakuganName(currentRivalBakugan.name) === normalizeBakuganName(name))) {
        rivalBattlePower -= rivalBonus;
        rivalBonus = 0;
      }
    }
  } else if (isGoldPortalEffect(activePortal, 'Cleansing Fire', 'Mudslide Nexus', 'Radiant Nexus', 'Hellstorm')) {
    const portalNames = {
      'Cleansing Fire': 'Flame Portal',
      'Mudslide Nexus': 'Cavern Portal',
      'Radiant Nexus': 'Light Portal',
      'Hellstorm': 'Wind Portal'
    };
    const namedPortal = portalNames[activePortal.name];
    const hasNamedPortal = owner => pilesForOwner(owner).portalsUsed.some(card =>
      portalEffectKey(card) === portalEffectKey(namedPortal)
    );
    if (hasNamedPortal('player')) playerBattlePower += 100;
    if (hasNamedPortal('rival')) rivalBattlePower += 100;
  } else if (isGoldPortalEffect(activePortal, 'Brontes')) {
    if (normalizeBakuganName(currentPlayerBakugan.name).includes('brontes')) {
      const choices = [activePortal, ...rivalPiles.portalsUsed];
      const chosen = await chooseUsedPortalCard(
        'player',
        choices,
        'Brontes',
        'Elige conservar la bonificación actual o sustituirla por la bonificación de una Carta Portal usada del rival.',
        activePortal
      );
      if (chosen && chosen !== activePortal) {
        const chosenBonus = getPortalCardBonus(chosen, currentPlayerBakugan);
        playerBattlePower -= playerBonus;
        playerBonus = chosenBonus;
        playerBattlePower += chosenBonus;
      }
    }
    if (normalizeBakuganName(currentRivalBakugan.name).includes('brontes')) {
      const choices = [activePortal, ...playerPiles.portalsUsed];
      const chosen = choices.reduce((best, card) =>
        getPortalCardBonus(card, currentRivalBakugan) > getPortalCardBonus(best, currentRivalBakugan) ? card : best
      , choices[0]);
      if (chosen !== activePortal) {
        const chosenBonus = getPortalCardBonus(chosen, currentRivalBakugan);
        rivalBattlePower -= rivalBonus;
        rivalBonus = chosenBonus;
        rivalBattlePower += chosenBonus;
      }
    }
  } else if (isGoldPortalEffect(activePortal, 'Washback', 'Blowback')) {
    if (battleStartUsedPortalCounts.player < battleStartUsedPortalCounts.rival) {
      await moveSelectedAbilities('player', playerPiles.abilitiesUsed, 'abilitiesUsed', 'abilitiesUnused', {
        title: 'Washback / Blowback',
        description: 'Mueve una Carta de Habilidad de tus usadas a tus cartas sin usar.',
        aiCount: 1
      });
    } else if (battleStartUsedPortalCounts.rival < battleStartUsedPortalCounts.player) {
      await moveSelectedAbilities('rival', rivalPiles.abilitiesUsed, 'abilitiesUsed', 'abilitiesUnused', {
        title: 'Washback / Blowback',
        description: 'Mueve una Carta de Habilidad de las usadas del rival a sus cartas sin usar.',
        aiCount: 1
      });
    } else {
      await showEffectTie(
        `Ambos jugadores tenían ${battleStartUsedPortalCounts.player} Cartas Portal usadas al comienzo de la batalla.`,
        'EMPATE'
      );
    }
  } else if (isGoldPortalEffect(activePortal, 'West Wave')) {
    for (const piles of [playerPiles, rivalPiles]) {
      piles.bakuganUsed.push(...piles.bakuganUnused.splice(0));
    }
  } else if (isGoldPortalEffect(activePortal, 'Slugger\'s Chance')) {
    if (battleStartUsedPortalCounts.player > battleStartUsedPortalCounts.rival) {
      playerBattlePower -= playerBonus;
      playerBonus = 0;
    } else if (battleStartUsedPortalCounts.rival > battleStartUsedPortalCounts.player) {
      rivalBattlePower -= rivalBonus;
      rivalBonus = 0;
    }
  } else if (isGoldPortalEffect(activePortal, 'Lumino Dragonoid')) {
    if (normalizeBakuganName(currentPlayerBakugan.name) === normalizeBakuganName('Lumino Dragonoid')) {
      const heads = await tossCoin('player') ? 1 : 0;
      const secondHeads = await tossCoin('player') ? 1 : 0;
      const additionalBonus = Number(activePortal.power?.[playerAttribute]) || 0;
      playerBattlePower += (heads + secondHeads) * additionalBonus;
    }
    if (normalizeBakuganName(currentRivalBakugan.name) === normalizeBakuganName('Lumino Dragonoid')) {
      const heads = await tossCoin('rival') ? 1 : 0;
      const secondHeads = await tossCoin('rival') ? 1 : 0;
      const additionalBonus = Number(activePortal.power?.[rivalAttribute]) || 0;
      rivalBattlePower += (heads + secondHeads) * additionalBonus;
    }
  } else if (isGoldPortalEffect(activePortal, 'Forest Fire')) {
    const cardWasUsed = [...playerPiles.portalsUsed, ...rivalPiles.portalsUsed]
      .some(card => portalEffectKey(card) === 'forestfire');
    if (cardWasUsed) {
      if (['pyrus', 'darkus', 'subterra'].includes(playerAttribute)) playerBattlePower += 50;
      if (['pyrus', 'darkus', 'subterra'].includes(rivalAttribute)) rivalBattlePower += 50;
    }
  } else if (isGoldPortalEffect(activePortal, 'Lightning Storm')) {
    const cardWasUsed = [...playerPiles.portalsUsed, ...rivalPiles.portalsUsed]
      .some(card => portalEffectKey(card) === 'lightningstorm');
    if (cardWasUsed) {
      if (['aquos', 'ventus', 'haos'].includes(playerAttribute)) playerBattlePower += 50;
      if (['aquos', 'ventus', 'haos'].includes(rivalAttribute)) rivalBattlePower += 50;
    }
  } else if (isPortalEffect(activePortal, 'Pounce')) {
    const playerHasMatchingUsedBakugan = playerPiles.bakuganUsed.some(card =>
      String(card.attribute).toLocaleLowerCase('en') === playerAttribute
    );
    const rivalHasMatchingUsedBakugan = rivalPiles.bakuganUsed.some(card =>
      String(card.attribute).toLocaleLowerCase('en') === rivalAttribute
    );
    if (playerBaseGPower <= rivalBaseGPower && playerHasMatchingUsedBakugan) playerBattlePower -= playerBonus;
    if (rivalBaseGPower <= playerBaseGPower && rivalHasMatchingUsedBakugan) rivalBattlePower -= rivalBonus;
  } else if (isPortalEffect(activePortal, 'Drain Power')) {
    if (playerUsedAbilityCount === rivalUsedAbilityCount) {
      await showEffectTie('Ambos jugadores tienen igual número de Cartas de Habilidad en sus pilas de usadas; no se aplica el efecto de la Carta Portal.');
    } else {
      const owner = playerUsedAbilityCount < rivalUsedAbilityCount ? 'player' : 'rival';
      const piles = pilesForOwner(owner);
      const available = piles.abilitiesUnused;
      if (available.length) {
        let moved;
        if (owner === 'player') {
          moved = await chooseAbilityPileCards(available, {
            title: 'Drain Power: elige habilidades',
            description: 'Puedes mover cualquier cantidad de tus Cartas de Habilidad no usadas a la pila de usadas. Recibes +100 G por cada carta movida.',
            minimum: 0,
            maximum: available.length
          });
        } else {
          moved = [...available];
        }
        moveAbilityCards(piles, moved, 'abilitiesUnused', 'abilitiesUsed');
        if (owner === 'player') playerBattlePower += moved.length * 100;
        else rivalBattlePower += moved.length * 100;
      }
    }
  } else if (isPortalEffect(activePortal, 'Sting')) {
    if (playerPortalPoints === rivalPortalPoints) {
      await showEffectTie('Ambos jugadores tienen igual número de Cartas Portal ganadas; no se aplica el efecto de la Carta Portal.');
    } else {
      const owner = playerPortalPoints > rivalPortalPoints ? 'player' : 'rival';
      const piles = pilesForOwner(owner);
      if (piles.abilitiesUnused.length) {
        await moveSelectedAbilities(owner, piles.abilitiesUnused, 'abilitiesUnused', 'abilitiesUsed', {
          title: 'Sting: descarta habilidades',
          description: 'Elige una o más Cartas de Habilidad no usadas. Debes confirmar al menos una para continuar.',
          minimum: 1,
          maximum: piles.abilitiesUnused.length,
          aiCount: 1
        });
      }
    }
  } else if (isPortalEffect(activePortal, 'Charging Ground', 'Chasing Ground')) {
    if (playerBaseGPower === rivalBaseGPower) {
      await showEffectTie('Ambos jugadores tienen igual poder G, no se aplica el efecto de la carta portal.');
    } else {
      const owner = playerBaseGPower < rivalBaseGPower ? 'player' : 'rival';
      const piles = pilesForOwner(owner);
      const eligible = piles.abilitiesUsed.filter(card => card.color === 'red' || card.color === 'blue');
      await selectParticipantAbilityCard(owner, eligible, 'abilitiesUsed', 'abilitiesUnused', 'Charging Ground: recupera una habilidad', 'Elige una Carta de Habilidad Roja o Azul de tu pila de usadas para moverla a la pila de no usadas.');
    }
  } else if (isPortalEffect(activePortal, 'Blurred Heat', 'Windswept Caverns', 'Wind Swept Caverns')) {
    if (playerBaseGPower === rivalBaseGPower) {
      await showEffectTie('Ambos jugadores tienen igual poder G, no se aplica el efecto de la carta portal.');
    } else {
      const owner = playerBaseGPower < rivalBaseGPower ? 'player' : 'rival';
      const piles = pilesForOwner(owner);
      const eligibleColors = isPortalEffect(activePortal, 'Blurred Heat') ? ['blue', 'green'] : ['red', 'green'];
      const eligible = piles.abilitiesUsed.filter(card => eligibleColors.includes(card.color));
      const cardColors = eligibleColors.map(color => color === 'blue' ? 'Azul' : color === 'red' ? 'Roja' : 'Verde').join(' o ');
      await selectParticipantAbilityCard(owner, eligible, 'abilitiesUsed', 'abilitiesUnused', `${activePortal.name}: recupera una habilidad`, `Elige una Carta de Habilidad ${cardColors} de tu pila de usadas para moverla a la pila de no usadas.`);
    }
  } else if (isPortalEffect(activePortal, 'Mana Surge')) {
    for (const [owner, piles] of [['player', playerPiles], ['rival', rivalPiles]]) {
      if (!piles.abilitiesUsed.length) continue;
      await selectParticipantAbilityCard(owner, piles.abilitiesUsed, 'abilitiesUsed', 'abilitiesUnused', 'Mana Surge: recupera una habilidad', 'Puedes mover una Carta de Habilidad de tu pila de usadas a la pila de no usadas.');
    }
  } else if (isPortalEffect(activePortal, 'Resupply')) {
    if (playerPortalPoints === rivalPortalPoints) {
      await showEffectTie('Ambos jugadores tienen igual número de Cartas Portal ganadas; no se aplica el efecto de la Carta Portal.');
    } else {
      const owner = playerPortalPoints < rivalPortalPoints ? 'player' : 'rival';
      const piles = pilesForOwner(owner);
      await selectParticipantAbilityCard(owner, piles.abilitiesUsed, 'abilitiesUsed', 'abilitiesUnused', 'Resupply: recupera una habilidad', 'Puedes mover cualquier Carta de Habilidad de tu pila de usadas a la pila de no usadas.');
    }
  } else if (isPortalEffect(activePortal, 'Titanium Field')) {
    if (playerPortalPoints === rivalPortalPoints) {
      await showEffectTie('Ambos jugadores tienen igual número de Cartas Portal ganadas; no se aplica el efecto de la Carta Portal.');
    } else {
      const owner = playerPortalPoints > rivalPortalPoints ? 'player' : 'rival';
      const piles = pilesForOwner(owner);
      const eligible = piles.abilitiesUnused.filter(card => card.color === 'blue');
      if (eligible.length) {
        await moveSelectedAbilities(owner, eligible, 'abilitiesUnused', 'abilitiesUsed', {
          title: 'Titanium Field: coloca una habilidad azul',
          description: 'Elige una Carta de Habilidad Azul no usada para moverla a la pila de usadas.',
          minimum: 1,
          maximum: 1,
          aiCount: 1
        });
      }
    }
  } else if (isPortalEffect(activePortal, 'Magma Fields')) {
    if (playerBaseGPower === rivalBaseGPower) {
      await showEffectTie('Ambos jugadores tienen igual poder G, no se aplica el efecto de la carta portal.');
    } else {
      magmaFieldsTarget = playerBaseGPower < rivalBaseGPower ? 'player' : 'rival';
    }
  } else if (isPortalEffect(activePortal, 'Bakugan Swap')) {
    for (const owner of ['player', 'rival']) {
      const piles = pilesForOwner(owner);
      if (!piles.bakuganUnused.length) continue;
      const replacement = await chooseBakuganForEffect(
        owner,
        piles.bakuganUnused,
        'Bakugan Swap',
        'Elige uno de tus Bakugan sin usar para reemplazar al que está sobre esta Carta Portal.'
      );
      if (!replacement) continue;
      const previous = owner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
      const previousBonus = getPortalCardBonus(activePortal, previous);
      await replaceBattleParticipant(owner, replacement, 'bakuganUnused');
      const replacementBonus = getPortalCardBonus(activePortal, replacement);
      if (owner === 'player') {
        playerBattlePower += replacement.gPower - previous.gPower + replacementBonus - previousBonus;
        playerBonus = replacementBonus;
      } else {
        rivalBattlePower += replacement.gPower - previous.gPower + replacementBonus - previousBonus;
        rivalBonus = replacementBonus;
      }
    }
  } else if (isPortalEffect(activePortal, 'Flee')) {
    if (playerBaseGPower !== rivalBaseGPower) {
      const owner = playerBaseGPower < rivalBaseGPower ? 'player' : 'rival';
      const piles = pilesForOwner(owner);
      const replacement = await chooseBakuganForEffect(
        owner,
        piles.bakuganUnused,
        'Flee',
        'Tu Bakugan con menor G-Power impreso puede intercambiarse por uno sin usar.'
      );
      if (replacement) {
        const previous = owner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
        const previousBonus = getPortalCardBonus(activePortal, previous);
        await replaceBattleParticipant(owner, replacement, 'bakuganUnused');
        const replacementBonus = getPortalCardBonus(activePortal, replacement);
        if (owner === 'player') {
          playerBattlePower += replacement.gPower - previous.gPower + replacementBonus - previousBonus;
          playerBonus = replacementBonus;
        } else {
          rivalBattlePower += replacement.gPower - previous.gPower + replacementBonus - previousBonus;
          rivalBonus = replacementBonus;
        }
      }
    }
  } else if (isPortalEffect(activePortal, 'Flux Chamber')) {
    if (playerBaseGPower !== rivalBaseGPower) {
      const owner = playerBaseGPower < rivalBaseGPower ? 'rival' : 'player';
      const chooserOwner = playerBaseGPower < rivalBaseGPower ? 'player' : 'rival';
      const piles = pilesForOwner(owner);
      const participant = owner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
      const candidates = [...piles.bakuganUnused, ...piles.bakuganUsed]
        .filter(card => card !== participant && Number(card.gPower) <= 400)
        .map(card => ({
          card,
          sourceKey: piles.bakuganUnused.includes(card) ? 'bakuganUnused' : 'bakuganUsed'
        }));
      const selected = await chooseBattleParticipantReplacement(
        chooserOwner,
        candidates,
        'Flux Chamber',
        'Elige cualquier Bakugan de 400 G o menos de la pila de usados o disponibles del oponente.'
      );
      if (selected) {
        const previous = owner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
        const previousBonus = getPortalCardBonus(activePortal, previous);
        await replaceBattleParticipant(owner, selected.card, selected.sourceKey);
        const replacementBonus = getPortalCardBonus(activePortal, selected.card);
        if (owner === 'player') {
          playerBattlePower += selected.card.gPower - previous.gPower + replacementBonus - previousBonus;
          playerBonus = replacementBonus;
        } else {
          rivalBattlePower += selected.card.gPower - previous.gPower + replacementBonus - previousBonus;
          rivalBonus = replacementBonus;
        }
      }
    }
  }

  if (isPortalEffect(activePortal, 'Earth, Wind & Fire')) {
    if (['pyrus', 'subterra', 'ventus'].includes(playerAttribute)) playerBattlePower += rivalPortalPoints * 100;
    if (['pyrus', 'subterra', 'ventus'].includes(rivalAttribute)) rivalBattlePower += playerPortalPoints * 100;
  } else if (isPortalEffect(activePortal, 'River Styx')) {
    if (['aquos', 'haos', 'darkus'].includes(playerAttribute)) playerBattlePower += rivalPortalPoints * 100;
    if (['aquos', 'haos', 'darkus'].includes(rivalAttribute)) rivalBattlePower += playerPortalPoints * 100;
  } else if (isPortalEffect(activePortal, 'Cheering Section')) {
    if (playerUsedBakuganCount > rivalUsedBakuganCount) playerBattlePower += 100;
    else if (rivalUsedBakuganCount > playerUsedBakuganCount) rivalBattlePower += 100;
  } else if (isPortalEffect(activePortal, 'Anger Rooms')) {
    if (playerUsedBakuganCount < rivalUsedBakuganCount) playerBattlePower += 100;
    else if (rivalUsedBakuganCount < playerUsedBakuganCount) rivalBattlePower += 100;
  } else if (isPortalEffect(activePortal, 'Crelos')) {
    if (playerBaseGPower >= rivalBaseGPower) playerBattlePower -= playerBonus * 2;
    if (rivalBaseGPower >= playerBaseGPower) rivalBattlePower -= rivalBonus * 2;
  } else if (isPortalEffect(activePortal, "Lumagrowl's Trick", 'Bridge of Light')) {
    if (playerPortalPoints < rivalPortalPoints) playerBattlePower -= playerBonus;
    if (rivalPortalPoints < playerPortalPoints) rivalBattlePower -= rivalBonus;
  } else if (isPortalEffect(activePortal, 'Moll Field')) {
    if (playerPortalPoints > rivalPortalPoints) playerBattlePower -= playerBonus;
    if (rivalPortalPoints > playerPortalPoints) rivalBattlePower -= rivalBonus;
  } else if (isPortalEffect(activePortal, 'Naga')) {
    const bonus = 20 * (playerPiles.abilitiesUsed.length + rivalPiles.abilitiesUsed.length);
    if (String(currentPlayerBakugan.name).toLowerCase().includes('naga')) playerBattlePower += bonus;
    if (String(currentRivalBakugan.name).toLowerCase().includes('naga')) rivalBattlePower += bonus;
  } else if (isPortalEffect(activePortal, 'Field of Flames')) {
    playerBattlePower += 50 * rivalPiles.abilitiesUsed.length;
    rivalBattlePower += 50 * playerPiles.abilitiesUsed.length;
  } else if (isPortalEffect(activePortal, 'Tri-Color Boost', 'Tri-Color Boot', 'Tri-Color Power')) {
    if (ownerHasTriColorTeam('player')) playerBattlePower += 150;
    if (ownerHasTriColorTeam('rival')) rivalBattlePower += 150;
  } else if (isPortalEffect(activePortal, 'Tri-Color Fist')) {
    if (ownerHasTriColorTeam('player')) playerBattlePower += 150;
    if (ownerHasTriColorTeam('rival')) rivalBattlePower += 150;
    if (ownerHasMonochromeTeam('player')) playerBattlePower += 200;
    if (ownerHasMonochromeTeam('rival')) rivalBattlePower += 200;
  } else if (isPortalEffect(activePortal, "Fury's Gate", 'Fury’s Gate', 'Hate Gate', "Anger's Gate", 'Anger’s Gate')) {
    const color = isPortalEffect(activePortal, "Fury's Gate", 'Fury’s Gate') ? 'red'
      : isPortalEffect(activePortal, 'Hate Gate') ? 'blue' : 'green';
    playerBattlePower += 100 * playerPiles.abilitiesUsed.filter(card => card.color === color).length;
    rivalBattlePower += 100 * rivalPiles.abilitiesUsed.filter(card => card.color === color).length;
  } else if (isPortalEffect(activePortal, 'Green Drain', 'Red Drain', 'Blue Drain')) {
    const color = isPortalEffect(activePortal, 'Green Drain') ? 'green'
      : isPortalEffect(activePortal, 'Red Drain') ? 'red' : 'blue';
    playerBattlePower -= 150 * playerPiles.abilitiesUsed.filter(card => card.color === color).length;
    rivalBattlePower -= 150 * rivalPiles.abilitiesUsed.filter(card => card.color === color).length;
  } else if (isPortalEffect(activePortal, 'Mixing Bowl', 'Swirling Desert')) {
    if (playerPiles.bakuganUsed.some(card => card.attribute !== currentPlayerBakugan.attribute)) playerBattlePower += playerBonus;
    if (rivalPiles.bakuganUsed.some(card => card.attribute !== currentRivalBakugan.attribute)) rivalBattlePower += rivalBonus;
  }

  return { magmaFieldsTarget, playerBonus, rivalBonus };
}

function animateBattleTrapVisualChange(participantImage, overlayImage, monsterSprite, overlaySprite, monsterTexture) {
  const startedAt = performance.now();
  return new Promise(resolve => {
    const renderFrame = now => {
      const progress = Math.min(1, (now - startedAt) / 1500);
      overlayImage.style.opacity = String(progress);
      overlaySprite.material.opacity = progress;
      if (progress >= 1) {
        participantImage.src = overlayImage.src;
        participantImage.alt = overlayImage.alt;
        overlayImage.remove();
        monsterSprite.material.map = monsterTexture;
        monsterSprite.material.needsUpdate = true;
        overlaySprite.removeFromParent();
        overlaySprite.material.dispose();
        resolve();
      } else {
        requestAnimationFrame(renderFrame);
      }
    };
    requestAnimationFrame(renderFrame);
  });
}

async function applyBattleTrapAttribute(owner, activePortal, playerBonus, rivalBonus, attribute) {
  const bakuganCard = owner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
  const participant = owner === 'player' ? playerBattleCard : rivalBattleCard;
  const playerPowerBefore = playerBattlePower;
  const rivalPowerBefore = rivalBattlePower;
  setBattleShowcaseScreen('battlePowerChangeScreen', true);
  const attributeChanged = bakuganCard.attribute !== attribute;
  let visualTransition = Promise.resolve();
  if (attributeChanged) {
    const updatedCard = { ...bakuganCard, attribute };
    const [monsterTexture, miniatureUrl] = await Promise.all([
      loadMonsterSpriteTexture(updatedCard, owner === 'player'),
      loadBakuganMiniature(updatedCard, owner === 'player')
    ]);
    const monsterSprite = getFieldBakuganSprite(bakuganCard);
    const participantImage = participant.querySelector('.battleParticipantImage');
    const artwork = participant.querySelector('.battleParticipantArtwork');
    const overlayImage = document.createElement('img');
    overlayImage.className = 'battleParticipantImageOverlay';
    overlayImage.alt = `${bakuganCard.name} en forma Bakugan abierto`;
    overlayImage.src = miniatureUrl;
    overlayImage.style.opacity = '0';
    artwork.append(overlayImage);

    const overlayMaterial = new THREE.SpriteMaterial({
      map: monsterTexture,
      transparent: true,
      opacity: 0,
      depthTest: false,
      depthWrite: false
    });
    const overlaySprite = new THREE.Sprite(overlayMaterial);
    overlaySprite.position.copy(monsterSprite.position);
    overlaySprite.rotation.copy(monsterSprite.rotation);
    overlaySprite.scale.copy(monsterSprite.scale);
    overlaySprite.center.copy(monsterSprite.center);
    overlaySprite.material.rotation = monsterSprite.material.rotation;
    overlaySprite.renderOrder = monsterSprite.renderOrder + 1;
    overlaySprite.frustumCulled = false;
    monsterSprite.parent.add(overlaySprite);

    if (!battleTrapAttributeChanges.has(bakuganCard)) {
      battleTrapAttributeChanges.set(bakuganCard, bakuganCard.attribute);
    }
    bakuganCard.attribute = attribute;
    setBallAttribute(owner === 'player' ? ball : opponentBall, attribute);
    visualTransition = animateBattleTrapVisualChange(
      participantImage,
      overlayImage,
      monsterSprite,
      overlaySprite,
      monsterTexture
    );
  }
  const attributeSymbol = participant.querySelector('.battleAttributeSymbol');
  attributeSymbol.className = `portalPowerCircle battleAttributeSymbol ${attribute.toLocaleLowerCase('en')}`;
  participant.setAttribute('aria-label', `${bakuganCard.name}, ${Math.round(owner === 'player' ? playerPowerBefore : rivalPowerBefore)} G, atributo ${attribute}`);
  const nextBonus = getPortalCardBonus(activePortal, bakuganCard, attribute);
  const bonusChange = nextBonus - (owner === 'player' ? playerBonus : rivalBonus);
  if (owner === 'player') {
    playerBonus = nextBonus;
    playerBattlePower += bonusChange;
  } else {
    rivalBonus = nextBonus;
    rivalBattlePower += bonusChange;
  }
  const deltaLabel = participant.querySelector('.battleTrapPowerDelta');
  deltaLabel.textContent = bonusChange === 0 ? '' : `${bonusChange > 0 ? '+' : ''}${bonusChange} G`;
  deltaLabel.classList.toggle('is-visible', bonusChange !== 0);
  deltaLabel.classList.toggle('is-decrease', bonusChange < 0);
  const powerTransition = animateBattlePowerValues(
    playerPowerBefore,
    rivalPowerBefore,
    playerBattlePower,
    rivalBattlePower,
    1500
  );
  await Promise.all([visualTransition, powerTransition]);
  deltaLabel.classList.remove('is-visible', 'is-decrease');
  deltaLabel.textContent = '';
  return { playerBonus, rivalBonus };
}

async function resolveBattleTraps(activePortal, playerBonus, rivalBonus) {
  const trapsDisabled = isPortalEffect(activePortal, 'Trap Door', 'Trap Void');
  const playerBlockedByOpenField = isPortalEffect(activePortal, 'Open Field')
    && playerPiles.portalsUsed.length > rivalPiles.portalsUsed.length;
  const rivalBlockedByOpenField = isPortalEffect(activePortal, 'Open Field')
    && rivalPiles.portalsUsed.length > playerPiles.portalsUsed.length;
  const playerTrap = playerPiles.bakuganTrapUnused[0];
  if (!trapsDisabled && !playerBlockedByOpenField && playerTrap && !battleNoAttributeBakugan.has(currentPlayerBakugan)) {
    if (playerTrap.attribute === currentPlayerBakugan.attribute) {
      const selectedAttribute = await showPlayerTrapDecision(playerTrap);
      if (selectedAttribute) {
        try {
          const result = await applyBattleTrapAttribute(
            'player',
            activePortal,
            playerBonus,
            rivalBonus,
            selectedAttribute
          );
          playerBonus = result.playerBonus;
          rivalBonus = result.rivalBonus;
        } catch (error) {
          console.error(`No se pudo aplicar la Trampa Bakugan ${playerTrap.name}.`, error);
          battleTitle.textContent = 'No se pudo aplicar la Trampa Bakugan';
          battleDescription.textContent = error.message;
          battleStatus.textContent = 'La batalla continuará con el atributo original.';
        }
      }
    }
  }

  const rivalTrap = rivalPiles.bakuganTrapUnused[0];
  if (!trapsDisabled && !rivalBlockedByOpenField && rivalTrap
    && !battleNoAttributeBakugan.has(currentRivalBakugan)
    && rivalTrap.attribute === currentRivalBakugan.attribute) {
    let selectedAttribute = rivalTrap.changeAttributes[0];
    let selectedBonus = getPortalCardBonus(activePortal, currentRivalBakugan, selectedAttribute);
    for (const attribute of rivalTrap.changeAttributes.slice(1)) {
      const bonus = getPortalCardBonus(activePortal, currentRivalBakugan, attribute);
      if (bonus > selectedBonus) {
        selectedAttribute = attribute;
        selectedBonus = bonus;
      }
    }
    if (selectedBonus > rivalBonus) {
      try {
        const imageUrl = await loadBakuganTrapMiniature(rivalTrap);
        moveBakuganTrapToUsed(rivalTrap);
        await playTrapActivationAnimation(imageUrl);
        showBattleTrapMiniature('rival', rivalTrap, imageUrl);
        const result = await applyBattleTrapAttribute(
          'rival',
          activePortal,
          playerBonus,
          rivalBonus,
          selectedAttribute
        );
        playerBonus = result.playerBonus;
        rivalBonus = result.rivalBonus;
      } catch (error) {
        console.error(`No se pudo aplicar la Trampa Bakugan rival ${rivalTrap.name}.`, error);
        battleTitle.textContent = 'No se pudo aplicar la Trampa Bakugan rival';
        battleDescription.textContent = error.message;
        battleStatus.textContent = 'La batalla continuará con el atributo original.';
      }
    }
  }
  return { playerBonus, rivalBonus };
}

function getAbilityPowerChange(card, target, activePortal, magmaFieldsTarget) {
  const targetsThisParticipant = card.powerTarget === target || card.powerTarget === 'both';
  const change = Number(card.powerChanges?.[target] ?? (targetsThisParticipant ? card.powerChange : 0)) || 0;
  if (change <= 0) return change;
  if (card.portalPowerAdjustment) return change;
  let multiplier = 1;
  if (isPortalEffect(activePortal, 'Lockdown')) multiplier *= 2;
  if (isPortalEffect(activePortal, 'High Ground') && card.color === 'red') multiplier *= 2;
  if (isPortalEffect(activePortal, 'Magma Fields') && target === magmaFieldsTarget) multiplier *= 2;
  return change * multiplier;
}

async function applyEndBattlePortalEffects(activePortal, playerWon, battleEntry) {
  if (isPortalEffect(activePortal, 'River Valley') && playerBattlePower !== rivalBattlePower) {
    riverValleyNextOwner = playerWon ? 'rival' : 'player';
  }
  if (playerBattlePower !== rivalBattlePower && isPortalEffect(activePortal, 'Haunted Castle')) {
    const loser = playerWon ? 'rival' : 'player';
    const piles = pilesForOwner(loser);
    let returned = [];
    if (loser === 'player') {
      returned = await chooseAbilityPileCards(piles.abilitiesUsed, {
        title: 'Haunted Castle',
        description: 'El perdedor puede devolver hasta dos Cartas de Habilidad usadas a su pila disponible.',
        minimum: 0,
        maximum: 2
      });
    } else {
      returned = piles.abilitiesUsed.slice(0, 2);
    }
    moveAbilityCards(piles, returned, 'abilitiesUsed', 'abilitiesUnused');
  }
  if (playerBattlePower !== rivalBattlePower && isPortalEffect(activePortal, 'Dragonoid Nexus')) {
    const loser = playerWon ? 'rival' : 'player';
    const piles = pilesForOwner(loser);
    const emptyPortals = boardPortals.filter(entry => entry !== battleEntry && entry.bakugan.length === 0);
    const selection = await chooseBakuganAndPortal(loser, piles.bakuganUnused, emptyPortals);
    if (selection.bakugan && selection.portal) {
      addBakuganToPortal(selection.portal, selection.bakugan);
      updateMatchTracker();
    }
  }
  if (playerBattlePower !== rivalBattlePower && isSilverPortalEffect(activePortal, 'Whiplash')) {
    const loser = playerWon ? 'rival' : 'player';
    const piles = pilesForOwner(loser);
    const emptyPortals = boardPortals.filter(entry => entry !== battleEntry && entry.bakugan.length === 0);
    const selection = await chooseBakuganAndPortal(loser, piles.bakuganUnused, emptyPortals);
    if (selection.bakugan && selection.portal) {
      addBakuganToPortal(selection.portal, selection.bakugan);
      updateMatchTracker();
    }
  }
  if (isGoldPortalEffect(activePortal, 'Zak! Zak! Zak!')
    && playerBattlePower !== rivalBattlePower
    && boardPortals.length > 1) {
    const winner = playerWon ? 'player' : 'rival';
    const zacker = winner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
    if (normalizeBakuganName(zacker.name) === normalizeBakuganName('Zacker')) {
      camera.position.set(0, 16.5, 38);
      cameraTarget.set(0, 0, -1);
      camera.lookAt(cameraTarget);
      const portal = winner === 'rival'
        ? boardPortals[0]
        : await chooseFieldPortal('Zak! Zak! Zak!', 'Elige cualquier Carta Portal del campo para moverla.', () => true);
      if (portal) {
        const occupied = new Set(boardPortals.map(entry => entry.cell));
        const available = cells.filter(cell => ![...occupied].some(occupiedCell =>
          occupiedCell.x === cell.x && occupiedCell.z === cell.z
        ));
        const targetCell = winner === 'rival' ? available[0] : await chooseEmptyFieldCell(
          'Zak! Zak! Zak!',
          'Elige una casilla vacía para colocar la Carta Portal.'
        );
        if (targetCell) {
          portal.cell = targetCell;
          portal.mesh.position.set(targetCell.x, PORTAL_CARD_Y, targetCell.z);
          for (const standing of portal.bakugan) {
            standing.fieldModel?.position.set(targetCell.x, PORTAL_CARD_Y, targetCell.z);
          }
          updateMatchTracker();
        }
      }
    }
  }
  if (isGoldPortalEffect(activePortal, 'Akwimos') && playerBattlePower !== rivalBattlePower) {
    const winner = playerWon ? 'player' : 'rival';
    const piles = pilesForOwner(winner);
    const emptyPortals = boardPortals.filter(entry => entry !== battleEntry && entry.bakugan.length === 0);
    if (piles.bakuganUnused.length && emptyPortals.length) {
      const selection = await chooseBakuganAndPortal(winner, piles.bakuganUnused, emptyPortals);
      if (selection.bakugan && selection.portal) {
        addBakuganToPortal(selection.portal, selection.bakugan);
        updateMatchTracker();
      }
    }
  }
  if (isSilverPortalEffect(activePortal, 'Gloomicron', 'Redirect', 'About Face')) {
    reverseTurnDirection();
  }
}

async function applyLearnFromExperience(playerWon) {
  if (playerBattlePower === rivalBattlePower) return;
  const loser = playerWon ? 'rival' : 'player';
  const piles = pilesForOwner(loser);
  const losingBakugan = loser === 'player' ? currentPlayerBakugan : currentRivalBakugan;
  const attribute = String(losingBakugan?.attribute || '').toLocaleLowerCase('en');
  if (!['pyrus', 'haos'].includes(attribute)) return;
  if (!piles.abilitiesUsed.some(card => portalEffectKey(card) === 'learnfromexperience')) return;

  const eligible = piles.abilitiesUsed.filter(card => card.color === 'red');
  if (!eligible.length) return;

  let selected;
  if (loser === 'player') {
    [selected] = await chooseAbilityPileCards(eligible, {
      title: 'Learn From Experience',
      description: 'Elige una Carta de Habilidad Roja de tu pila de usadas para moverla a tu pila sin usar.',
      minimum: 1,
      maximum: 1
    });
  } else {
    selected = eligible[0];
  }
  if (selected) moveAbilityCards(piles, [selected], 'abilitiesUsed', 'abilitiesUnused');
}

async function chooseGreenPileSwap(owner) {
  const piles = pilesForOwner(owner);
  const choices = [
    ...piles.bakuganUnused.map(card => ({ name: `Bakugan · ${card.name}`, kind: 'bakugan', source: 'bakuganUnused', card, color: 'green' })),
    ...piles.bakuganUsed.map(card => ({ name: `Bakugan usado · ${card.name}`, kind: 'bakugan', source: 'bakuganUsed', card, color: 'green' })),
    ...piles.portalsUnused.map(card => ({ name: `Portal · ${card.name}`, kind: 'portal', source: 'portalsUnused', card, color: 'green' })),
    ...piles.portalsUsed.map(card => ({ name: `Portal usado · ${card.name}`, kind: 'portal', source: 'portalsUsed', card, color: 'green' }))
  ];
  const selected = await chooseAbilityPileCards(choices, {
    title: 'Flowing Waters',
    description: 'Selecciona cualquier cantidad de Bakugan y Portales; cada seleccionado intercambiará su pila usada/no usada.',
    minimum: 0,
    maximum: choices.length
  });
  for (const item of selected) {
    const sourceKey = item.source;
    const destinationKey = sourceKey.endsWith('Unused') ? sourceKey.replace('Unused', 'Used') : sourceKey.replace('Used', 'Unused');
    const source = piles[sourceKey];
    const destination = piles[destinationKey];
    const index = source.indexOf(item.card);
    if (index >= 0) destination.push(source.splice(index, 1)[0]);
  }
  updateMatchTracker();
}

async function showChattyClatterPortalReview() {
  const opponentPortals = boardPortals.filter(entry => entry.owner === 'rival');
  if (!opponentPortals.length) return;
  clearBattleShowcase();
  battleScreen.classList.add('abilitySelectionScreen');
  battleScreen.classList.remove('hidden');
  battleTitle.textContent = 'Chatty Clatter';
  battleDescription.textContent = 'Minx Elfin perdió la batalla. Puedes revisar las Cartas Portal del oponente boca abajo en el campo.';
  battleDetails.replaceChildren();
  battleChoices.replaceChildren();
  abilityConfirmSlot.replaceChildren();

  for (const entry of opponentPortals) {
    const button = document.createElement('button');
    button.className = 'phaseChoice portalChoice';
    button.type = 'button';
    const name = document.createElement('strong');
    name.textContent = entry.card.name;
    const hint = document.createElement('small');
    hint.textContent = 'Ver Carta Portal';
    button.append(name, hint);
    button.addEventListener('click', async () => {
      try {
        const { url } = await window.findBakuganPortalCardImage(entry.card.name, entry.card.color);
        battleCardImage.src = url;
        battleCardImage.alt = `Carta Portal ${entry.card.name}`;
        battleDescription.textContent = `${entry.card.name}. Puedes pulsar otra carta o continuar con el juego.`;
      } catch (error) {
        battleStatus.textContent = `No se pudo mostrar ${entry.card.name}: ${error.message}`;
      }
    });
    battleChoices.append(button);
  }

  await new Promise(resolve => {
    const continueButton = document.createElement('button');
    continueButton.className = 'mainButton';
    continueButton.type = 'button';
    continueButton.textContent = 'Continuar con el juego';
    continueButton.addEventListener('click', () => {
      battleScreen.classList.remove('abilitySelectionScreen');
      battleChoices.replaceChildren();
      resolve();
    }, { once: true });
    abilityConfirmSlot.append(continueButton);
  });
}

async function applyGreenPostBattleCards(playerWon) {
  subTerraBattleDeflected.player = false;
  subTerraBattleDeflected.rival = false;
  const player = pilesForOwner('player');
  const difference = Math.abs(playerBattlePower - rivalBattlePower);
  const playerLosesSubterra = !playerWon
    && String(currentPlayerBakugan?.attribute || '').toLocaleLowerCase('en') === 'subterra';
  const playerLosesAquos = !playerWon
    && String(currentPlayerBakugan?.attribute || '').toLocaleLowerCase('en') === 'aquos';
  const rightToolEligible = !playerWon
    && ['aquos', 'subterra'].includes(String(currentPlayerBakugan?.attribute || '').toLocaleLowerCase('en'))
    && player.abilitiesUnused.some(card => portalEffectKey(card) === 'therighttoolforthejob');
  const chattyEligible = !playerWon
    && /minxelfin/i.test(normalizeBakuganName(currentPlayerBakugan?.name))
    && player.abilitiesUnused.some(card => portalEffectKey(card) === 'chattyclatter');
  const getRightEligible = !playerWon
    && ['darkus', 'ventus'].includes(String(currentPlayerBakugan?.attribute || '').toLocaleLowerCase('en'))
    && player.abilitiesUnused.some(card => portalEffectKey(card) === 'getitrightnexttime');
  if (rightToolEligible) {
    const [rightTool] = await chooseAbilityPileCards(
      player.abilitiesUnused.filter(card => portalEffectKey(card) === 'therighttoolforthejob'),
      {
        title: 'The Right Tool for the Job',
        description: 'Activa esta carta verde después de perder contra un Bakugan Aquos o Subterra.',
        minimum: 1,
        maximum: 1
      }
    );
    if (rightTool) {
      moveAbilityCards(player, [rightTool], 'abilitiesUnused', 'abilitiesUsed');
      const greenUsed = player.abilitiesUsed.filter(card => card.color === 'green');
      if (greenUsed.length) {
        const [recovered] = await chooseAbilityPileCards(greenUsed, {
          title: 'The Right Tool for the Job',
          description: 'Elige una Carta de Habilidad Verde de tu pila de usadas para moverla a tu pila de no usadas.',
          minimum: 1,
          maximum: 1
        });
        if (recovered) moveAbilityCards(player, [recovered], 'abilitiesUsed', 'abilitiesUnused');
      }
    }
  }
  const playerEligible = player.abilitiesUnused.filter(card => {
    const key = portalEffectKey(card);
    return (key === 'subterra' && playerLosesSubterra && difference < 100)
      || (key === 'flowingwaters' && playerLosesAquos)
      || (key === 'darknesstovictory' && !playerWon && String(currentPlayerBakugan?.attribute || '').toLocaleLowerCase('en') === 'darkus')
      || (key === 'darkus2' && playerWon && String(currentPlayerBakugan?.attribute || '').toLocaleLowerCase('en') === 'darkus')
      || (key === 'pyrus2' && playerWon && String(currentPlayerBakugan?.attribute || '').toLocaleLowerCase('en') === 'pyrus')
      || (key === 'hercules' && playerWon && String(currentPlayerBakugan?.attribute || '').toLocaleLowerCase('en') === 'subterra')
      || (key === 'chattyclatter' && chattyEligible)
      || (key === 'getitrightnexttime' && getRightEligible)
      || (key === 'mysticelico' && !playerWon && /mysticelico/i.test(normalizeBakuganName(currentPlayerBakugan?.name)))
      || (key === 'larslion' && normalizeBakuganName(currentPlayerBakugan?.name) === normalizeBakuganName('Lars Lion'));
  });
  if (playerEligible.length) {
    const [selected] = await chooseAbilityPileCards(playerEligible, {
      title: 'Cartas verdes posteriores',
      description: 'Elige una Carta Verde elegible para activar.',
      minimum: 1,
      maximum: 1
    });
    if (selected) {
      moveAbilityCards(player, [selected], 'abilitiesUnused', 'abilitiesUsed');
      const key = portalEffectKey(selected);
      if (key === 'subterra') subTerraBattleDeflected.player = true;
      if (key === 'flowingwaters') await chooseGreenPileSwap('player');
      if (key === 'darknesstovictory') greenPersistentEffects.darknessTarget.player = 'rival';
      if (key === 'darkus2') greenPersistentEffects.darkus2.player = true;
      if (key === 'pyrus2') greenPersistentEffects.pyrus2.player = true;
      if (key === 'hercules') {
        greenPersistentEffects.hercules.player = true;
        applyHerculesFaceUpState();
      }
      if (key === 'chattyclatter') await showChattyClatterPortalReview();
      if (key === 'getitrightnexttime') {
        const blueUsed = player.abilitiesUsed.filter(card => card.color === 'blue');
        if (blueUsed.length) {
          const [recovered] = await chooseAbilityPileCards(blueUsed, {
            title: 'Get It Right Next Time',
            description: 'Elige cualquier Carta de Habilidad Azul de tu pila de usadas para moverla a no usadas.',
            minimum: 1,
            maximum: 1
          });
          if (recovered) moveAbilityCards(player, [recovered], 'abilitiesUsed', 'abilitiesUnused');
        }
      }
      if (key === 'mysticelico') moveAbilityCards(player, [selected], 'abilitiesUsed', 'abilitiesUnused');
      if (key === 'larslion') greenPersistentEffects.larsLion.player = true;
    }
  }
  if (!playerWon
    && String(currentRivalBakugan?.attribute || '').toLocaleLowerCase('en') === 'subterra') {
    const rival = pilesForOwner('rival');
    const rivalHercules = rival.abilitiesUnused.find(card => portalEffectKey(card) === 'hercules');
    if (rivalHercules) {
      moveAbilityCards(rival, [rivalHercules], 'abilitiesUnused', 'abilitiesUsed');
      greenPersistentEffects.hercules.rival = true;
      applyHerculesFaceUpState();
    }
  }
}

async function beginBattle() {
  if (battleInProgress) return;
  battleInProgress = true;
  resetBattleTrapDisplay();
  const battleEntry = currentBattleEntry;
  const preparedBlueIce = (launchTurnState.player?.preparedCards || []).some(card =>
    card.color === 'blue' && ['iceflame', 'iceout'].includes(portalEffectKey(card))
  );
  if (preparedBlueIce) {
    blueIceOutSentCount.player = 0;
    const participants = new Set([currentPlayerBakugan, currentRivalBakugan]);
    for (const standing of [...rivalPiles.bakuganUsed, ...rivalPiles.bakuganUnused]) {
      if (boardPortals.some(entry => entry.bakugan.includes(standing)) && !participants.has(standing)) {
        if (removeStandingBakuganFromField(standing)) blueIceOutSentCount.player += 1;
      }
    }
  }
  const skipBattleCardEffects = darkStoneBattleNoEffects;
  darkStoneBattleNoEffects = false;
  try {
    await battleEntry.portalArtworkReady;
    battleEntry.portalBattleImageUrl = await loadBattlePortalArtwork(battleEntry);
  } catch (error) {
    console.error(`No se pudo cargar el arte Portal de batalla de ${battleEntry.card.name}.`, error);
    battleInProgress = false;
    setStatus('No se pudo cargar la imagen Portal para la batalla.');
    setHelp('Error al cargar la carta Portal', error.message);
    return;
  }
  state = 'battleIntro';
  opponentState = 'stopped';
  openedBakugan.visible = false;
  openedOpponentBakugan.visible = false;
  opponentBakugan.visible = false;
  showBrawlCard(true);

  const activePortal = battleEntry.card;
  const battleCell = battleEntry.cell;
  const battleCameraDistance = getBattleCameraDistance();
  const playerFieldModel = currentPlayerBakugan.fieldModel;
  const rivalFieldModel = currentRivalBakugan.fieldModel;
  const playerRotationBeforeBattle = playerFieldModel.rotation.clone();
  const rivalRotationBeforeBattle = rivalFieldModel.rotation.clone();
  playerFieldModel.position.set(battleCell.x, PORTAL_CARD_Y, battleCell.z + .72);
  playerFieldModel.rotation.set(0, -Math.PI / 2, 0);
  rivalFieldModel.position.set(battleCell.x, PORTAL_CARD_Y, battleCell.z - .72);
  rivalFieldModel.rotation.set(0, -Math.PI / 2, 0);

  if (String(currentPlayerBakugan?.attribute || '').toLocaleLowerCase('en') === 'subterra') {
    const subTerra2 = playerPiles.abilitiesUnused.find(card => portalEffectKey(card) === 'subterra2');
    if (subTerra2) {
      const [selected] = await chooseAbilityPileCards([subTerra2], {
        title: 'Sub Terra 2',
        description: 'Activa esta carta al comienzo de la batalla.',
        minimum: 1,
        maximum: 1
      });
      if (selected) {
        moveAbilityCards(playerPiles, [selected], 'abilitiesUnused', 'abilitiesUsed');
        greenPersistentEffects.subTerra2.player = true;
      }
    }
  }

  battleIntroCameraFrom.copy(camera.position);
  battleIntroTargetFrom.copy(cameraTarget);
  battleIntroCameraTo.set(battleCell.x + battleCameraDistance, PORTAL_CARD_Y + 2.5, battleCell.z);
  battleIntroTargetTo.set(battleCell.x, BATTLE_CAMERA_TARGET_Y, battleCell.z);
  battleIntroElapsed = 0;
  setStatus('¡BRAWL!');
  setHelp('Carta Portal Brawl', 'Los Bakugan se preparan para enfrentarse.');
  await wait(battleIntroDuration * 1000);
  try {
    await revealBattleMonsters([currentPlayerBakugan, currentRivalBakugan]);
    hideOtherSphereBakugans();
  } catch (error) {
    console.error('No se pudo mostrar la transformación de los Bakugan.', error);
    setStatus('Monstruos no disponibles');
    setHelp('Error al mostrar los monstruos', error.message);
  }
  await showBattleCallout('Bakugan', 1000);
  await showBattleCallout('Pelea', 2000);
  playerFieldModel.rotation.copy(playerRotationBeforeBattle);
  rivalFieldModel.rotation.copy(rivalRotationBeforeBattle);
  brawlBanner.textContent = 'BRAWL!';
  state = 'battle';
  battleStartAbilityUnusedCounts = {
    player: playerPiles.abilitiesUnused.length,
    rival: rivalPiles.abilitiesUnused.length
  };
  battleStartUsedPortalCounts = {
    player: playerPiles.portalsUsed.length,
    rival: rivalPiles.portalsUsed.length
  };
  voidGroundFirstCoinResolved = { player: false, rival: false };
  setHelp('Carta Portal Brawl', 'Se aplican primero los aumentos de la carta Portal, luego su efecto, la Trampa Bakugan si corresponde y, al final, las Cartas de Habilidad.');

  let playerBonus = skipBattleCardEffects ? 0 : getPortalCardBonus(activePortal, currentPlayerBakugan);
  let rivalBonus = skipBattleCardEffects ? 0 : getPortalCardBonus(activePortal, currentRivalBakugan);
  if (bluePersistentEffects.gusNoPortalBonus.player) playerBonus = 0;
  if (bluePersistentEffects.gusNoPortalBonus.rival) rivalBonus = 0;
  const playerAttributeChoiceCard = ['darkus2', 'pyrus2'].some(key =>
    ownerHasUsedAbility('player', key)
    && String(currentPlayerBakugan?.attribute || '').toLocaleLowerCase('en') === (key === 'darkus2' ? 'darkus' : 'pyrus')
  );
  if (playerAttributeChoiceCard) {
    const choice = await chooseAbilityAttribute(
      'Darkus 2 / Pyrus 2',
      ['Bonificación propia', 'Bonificación resaltada'],
      'Elige qué bonificación de atributo recibirá tu Bakugan.'
    );
    if (choice === 'Bonificación resaltada') playerBonus = getHighlightedPortalBonus(activePortal);
  }
  const rivalAttributeChoiceKey = ['darkus2', 'pyrus2'].find(key =>
    ownerHasUsedAbility('rival', key)
    && String(currentRivalBakugan?.attribute || '').toLocaleLowerCase('en') === (key === 'darkus2' ? 'darkus' : 'pyrus')
  );
  if (rivalAttributeChoiceKey && Math.random() < .5) rivalBonus = getHighlightedPortalBonus(activePortal);
  if (stealthBattleOwners.player) rivalBonus = 0;
  if (stealthBattleOwners.rival) playerBonus = 0;
  if (lightSnapActive.player && getHighlightedPortalBonus(activePortal)) {
    const highlighted = getHighlightedPortalBonus(activePortal);
    if (playerBonus > highlighted) playerBonus = 0;
  }
  if (lightSnapActive.rival && getHighlightedPortalBonus(activePortal)) {
    const highlighted = getHighlightedPortalBonus(activePortal);
    if (rivalBonus > highlighted) rivalBonus = 0;
  }
  let playerBaseGPower = Number(currentPlayerBakugan.gPower) || 0;
  let rivalBaseGPower = Number(currentRivalBakugan.gPower) || 0;
  if (comboBattleActive.player) {
    const candidates = [...playerPiles.bakuganUsed, ...playerPiles.bakuganUnused];
    const extra = candidates.length
      ? await chooseBakuganForEffect('player', candidates, 'Combo Battle', 'Elige un Bakugan adicional que sumará su G-Power.')
      : null;
    if (extra) {
      comboBattleParticipants.player = [extra];
      playerBaseGPower += Number(extra.gPower) || 0;
    }
  }
  if (comboBattleActive.rival) {
    const candidates = [...rivalPiles.bakuganUsed, ...rivalPiles.bakuganUnused];
    if (candidates.length) {
      const extra = candidates[0];
      comboBattleParticipants.rival = [extra];
      rivalBaseGPower += Number(extra.gPower) || 0;
    }
  }
  if (bookOfPower2Active.player) {
    const replacement = await chooseBattleParticipantReplacement(
      'player',
      [...playerPiles.bakuganUsed, ...playerPiles.bakuganUnused].map(card => ({ card, sourceKey: playerPiles.bakuganUnused.includes(card) ? 'bakuganUnused' : 'bakuganUsed' })),
      'Book of Power 2',
      'Intercambia tu Bakugan por uno de tus pilas usadas.'
    );
    if (replacement) await replaceBattleParticipant('player', replacement.card, replacement.sourceKey);
  }
  if (bookOfPower2Active.rival) {
    const candidates = [...rivalPiles.bakuganUsed, ...rivalPiles.bakuganUnused];
    if (candidates.length) {
      const replacement = candidates[0];
      await replaceBattleParticipant('rival', replacement, rivalPiles.bakuganUnused.includes(replacement) ? 'bakuganUnused' : 'bakuganUsed');
    }
  }
  playerBattlePower = playerBaseGPower;
  rivalBattlePower = rivalBaseGPower;
  await showPortalCardReveal(battleEntry, battleEntry.portalBattleImageUrl, playerBaseGPower, rivalBaseGPower);
  playerBattlePower = playerBaseGPower + playerBonus;
  rivalBattlePower = rivalBaseGPower + rivalBonus;
  await animatePortalAttributeBonuses(playerBaseGPower, rivalBaseGPower, playerBonus, rivalBonus);

  let portalEffectDescription = skipBattleCardEffects
    ? 'Dark Stone: durante esta batalla no se aplican los efectos de las Cartas Portal ni de las Cartas de Habilidad.'
    : 'Esta carta no tiene ningún efecto especial.';
  if (!skipBattleCardEffects) {
    try {
      const effect = await getPortalEffect(activePortal);
      Object.assign(activePortal, effect);
      portalEffectDescription = effectText(effect) || portalEffectDescription;
    } catch (error) {
      console.error(`No se pudo leer el efecto escrito de ${activePortal.name}.`, error);
      portalEffectDescription = `No se pudo cargar el efecto: ${error.message}`;
    }
  }
  await showPortalEffectBanner(battleEntry, portalEffectDescription);

  const playerPowerBeforePortalEffect = playerBattlePower;
  const rivalPowerBeforePortalEffect = rivalBattlePower;
  const [resolvedPlayerBaseGPower, resolvedRivalBaseGPower] = exchangePortalPrintedGPower(
    activePortal.name,
    playerBaseGPower,
    rivalBaseGPower
  );
  playerBattlePower = resolvedPlayerBaseGPower + playerBonus;
  rivalBattlePower = resolvedRivalBaseGPower + rivalBonus;
  const portalEffectResult = skipBattleCardEffects
    ? { magmaFieldsTarget: null, playerBonus, rivalBonus }
    : await applyRequestedPortalEffect(activePortal, {
      playerBaseGPower,
      rivalBaseGPower,
      playerBonus,
      rivalBonus
    });
  const magmaFieldsTarget = portalEffectResult.magmaFieldsTarget;
  playerBonus = portalEffectResult.playerBonus;
  rivalBonus = portalEffectResult.rivalBonus;
  playerBaseGPower = Number(currentPlayerBakugan.gPower) || 0;
  rivalBaseGPower = Number(currentRivalBakugan.gPower) || 0;
  await animateBattlePowerValues(
    playerPowerBeforePortalEffect,
    rivalPowerBeforePortalEffect,
    playerBattlePower,
    rivalBattlePower
  );
  const trapResult = await resolveBattleTraps(activePortal, playerBonus, rivalBonus);
  playerBonus = trapResult.playerBonus;
  rivalBonus = trapResult.rivalBonus;

  const portalPointAbilityBan = isPortalEffect(activePortal, 'Drag', 'Lift');
  const playerBanned = portalPointAbilityBan
    ? getMatchPoints('player') > getMatchPoints('rival')
    : effectBansAbilities(activePortal) && currentPlayerBakugan.gPower > currentRivalBakugan.gPower;
  const rivalBanned = portalPointAbilityBan
    ? getMatchPoints('rival') > getMatchPoints('player')
    : effectBansAbilities(activePortal) && currentRivalBakugan.gPower > currentPlayerBakugan.gPower;
  currentPlayerAbilities = skipBattleCardEffects
    ? []
    : await selectPlayerAbilities(playerPiles.abilitiesUnused, playerBanned, activePortal, magmaFieldsTarget);
  battleStatus.textContent = 'Turno del rival…';
  const rivalAbilityCards = skipBattleCardEffects
    ? []
    : await selectRivalAbilities(rivalPiles.abilitiesUnused, rivalBanned, activePortal, magmaFieldsTarget);
  currentRivalAbilities = rivalAbilityCards;
  const preparedAbilityEffects = skipBattleCardEffects ? [] : ['player', 'rival'].flatMap(owner =>
    (launchTurnState[owner]?.preparedCards || [])
      .filter(card => redLaunchPreparedBattleBonusKeys.has(portalEffectKey(card))
        || (card.color === 'blue' && ['gussguts', 'gussguns', 'iceflame', 'iceout'].includes(portalEffectKey(card))))
      .map(card => ({
        ...card,
        ...resolveAbilityPowerChange(card, owner, activePortal),
        abilityOwner: owner
      }))
  );
  currentPlayerAbilities.push(...preparedAbilityEffects.filter(card => card.abilityOwner === 'player'));
  currentRivalAbilities.push(...preparedAbilityEffects.filter(card => card.abilityOwner === 'rival'));
  const allAbilityCards = [...currentPlayerAbilities, ...currentRivalAbilities];
  if (currentPlayerAbilities.some(card => portalEffectKey(card) === 'sealevil')) {
    currentRivalAbilities = [];
    greenTurnRestrictions.rival = 1;
  }
  if (currentRivalAbilities.some(card => portalEffectKey(card) === 'sealevil')) {
    currentPlayerAbilities = [];
    greenTurnRestrictions.player = 1;
  }
  const effectiveAllAbilityCards = [...currentPlayerAbilities, ...currentRivalAbilities];
  for (const card of effectiveAllAbilityCards) {
    if (card.swapAttributes) {
      const playerAttribute = currentPlayerBakugan.attribute;
      const rivalAttribute = currentRivalBakugan.attribute;
      let result = await applyBattleTrapAttribute(
        'player',
        activePortal,
        playerBonus,
        rivalBonus,
        rivalAttribute
      );
      playerBonus = result.playerBonus;
      rivalBonus = result.rivalBonus;
      result = await applyBattleTrapAttribute(
        'rival',
        activePortal,
        playerBonus,
        rivalBonus,
        playerAttribute
      );
      playerBonus = result.playerBonus;
      rivalBonus = result.rivalBonus;
      continue;
    }
    if (card.specialTreatmentMirror) {
      for (const owner of ['player', 'rival']) {
        const bakugan = owner === 'player' ? currentPlayerBakugan : currentRivalBakugan;
        if (!isSpecialTreatment(bakugan)) continue;
        const opposite = {
          pyrus: 'Aquos',
          aquos: 'Pyrus',
          subterra: 'Ventus',
          ventus: 'Subterra',
          darkus: 'Haos',
          haos: 'Darkus'
        }[String(bakugan.attribute).toLocaleLowerCase('en')];
        if (!opposite) continue;
        const result = await applyBattleTrapAttribute(
          owner,
          activePortal,
          playerBonus,
          rivalBonus,
          opposite
        );
        playerBonus = result.playerBonus;
        rivalBonus = result.rivalBonus;
      }
      continue;
    }
    if (!card.attributeChange) continue;
    const targetOwner = card.attributeChangeTarget
      || (card.abilityOwner === 'player' ? 'rival' : 'player');
    const result = await applyBattleTrapAttribute(
      targetOwner,
      activePortal,
      playerBonus,
      rivalBonus,
      card.attributeChange
    );
    playerBonus = result.playerBonus;
    rivalBonus = result.rivalBonus;
  }
  const playerChange = effectiveAllAbilityCards.reduce((sum, card) => (
    sum + getAbilityPowerChange(card, 'player', activePortal, magmaFieldsTarget)
  ), 0);
  const rivalChange = effectiveAllAbilityCards.reduce((sum, card) => (
    sum + getAbilityPowerChange(card, 'rival', activePortal, magmaFieldsTarget)
  ), 0);
  let detectPlayerChange = 0;
  let detectRivalChange = 0;
  if (detectShrimpActive.player && currentPlayerBakugan.gPower <= currentRivalBakugan.gPower) {
    detectPlayerChange = 100 + (currentPlayerBakugan.attribute === 'Haos' ? 50 : 0);
  }
  if (detectShrimpActive.rival && currentRivalBakugan.gPower <= currentPlayerBakugan.gPower) {
    detectRivalChange = 100 + (currentRivalBakugan.attribute === 'Haos' ? 50 : 0);
  }
  playerBattlePower += detectPlayerChange;
  rivalBattlePower += detectRivalChange;
  const playerPowerBeforeAbilities = playerBattlePower + currentPlayerAbilities.reduce((sum, card) => (
    card.coinEffectResolved
      ? sum + getAbilityPowerChange(card, 'player', activePortal, magmaFieldsTarget)
      : sum
  ), 0);
  const rivalPowerBeforeAbilities = rivalBattlePower + currentRivalAbilities.reduce((sum, card) => (
    card.coinEffectResolved
      ? sum + getAbilityPowerChange(card, 'rival', activePortal, magmaFieldsTarget)
      : sum
  ), 0);
  playerBattlePower += playerChange;
  rivalBattlePower += rivalChange;
  if (isGoldPortalEffect(activePortal, 'Gate Mantha')) {
    playerBattlePower += currentPlayerAbilities.length * 100;
    rivalBattlePower += currentRivalAbilities.length * 100;
  }
  await animateBattlePowerValues(
    playerPowerBeforeAbilities,
    rivalPowerBeforeAbilities,
    playerBattlePower,
    rivalBattlePower
  );

  for (const [selected, piles] of [[currentPlayerAbilities, playerPiles], [currentRivalAbilities, rivalPiles]]) {
    moveAbilityCards(piles, selected, 'abilitiesUnused', 'abilitiesUsed');
  }
  if (isPortalEffect(activePortal, 'Mirror Gate')) {
    if (playerBaseGPower === rivalBaseGPower) {
      await showEffectTie('Ambos jugadores tienen igual poder G, no se aplica el efecto de la carta portal.');
    } else {
      const owner = playerBaseGPower < rivalBaseGPower ? 'player' : 'rival';
      const piles = pilesForOwner(owner);
      const usedThisTurn = owner === 'player' ? currentPlayerAbilities : currentRivalAbilities;
      const eligible = piles.abilitiesUsed.filter(card => usedThisTurn.some(used => used.id != null
        ? used.id === card.id
        : used.name === card.name && used.color === card.color));
      if (eligible.length) {
        let selected;
        if (owner === 'player') {
          selected = await chooseAbilityPileCards(eligible, {
            title: 'Mirror Gate: recupera una habilidad',
            description: 'Puedes devolver a tu pila de no usadas una Carta de Habilidad que hayas utilizado durante esta batalla.',
            minimum: 0,
            maximum: 1
          });
        } else {
          selected = eligible.slice(0, 1);
        }
        moveAbilityCards(piles, selected, 'abilitiesUsed', 'abilitiesUnused');
      }
    }
  }

  showBattleDetails('Resultado de la batalla', 'Gana el Bakugan con mayor G-Power después de resolver las habilidades.', [
    { title: `Tú · ${currentPlayerBakugan.name}`, text: `${playerBattlePower}G${currentPlayerAbilities.length ? ` (${currentPlayerAbilities.map(card => `${card.name}: ${effectText(card)}`).join('; ')})` : ''}` },
    { title: `Rival · ${currentRivalBakugan.name}`, text: `${rivalBattlePower}G${currentRivalAbilities.length ? ` (${currentRivalAbilities.map(card => `${card.name}: ${effectText(card)}`).join('; ')})` : ''}` }
  ]);
  await applyGreenPostBattleCards(playerBattlePower > rivalBattlePower);
  const playerWon = playerBattlePower > rivalBattlePower;
  const subTerraDeflected = subTerraBattleDeflected.player || subTerraBattleDeflected.rival;
  if (playerBattlePower === rivalBattlePower) {
    battleTitle.textContent = '¡Empate!';
    battleStatus.textContent = 'No se suma un punto esta ronda.';
  } else if (subTerraDeflected) {
    battleTitle.textContent = '¡Sub Terra!';
    battleStatus.textContent = 'La derrota queda anulada: la Carta Portal permanece boca arriba y no se otorga el punto.';
  } else {
    const winnerPiles = playerWon ? playerPiles : rivalPiles;
    winnerPiles.points.push(activePortal);
    battleTitle.textContent = playerWon ? '¡Ganaste la ronda!' : 'El rival gana la ronda';
    battleStatus.textContent = `${playerWon ? 'Tú' : 'El rival'} obtiene un punto y la Carta Portal va a su pila de puntos.`;
  }
  if (!battleInProgress) return;
  const battleTie = playerBattlePower === rivalBattlePower;
  const trappedOwner = battleTie
    ? null
    : playerWon
      ? (trappedArmed.player ? 'player' : null)
      : (trappedArmed.rival ? 'rival' : null);
  if (trappedOwner) {
    const selected = await chooseUsedCardToRemove(trappedOwner);
    if (selected) {
      const piles = pilesForOwner(selected.owner);
      if (selected.kind === 'ability') moveAbilityCards(piles, [selected.card], 'abilitiesUsed', 'abilitiesUnused');
      if (selected.kind === 'portal') {
        const index = piles.portalsUsed.indexOf(selected.card);
        if (index >= 0) {
          piles.portalsUsed.splice(index, 1);
          piles.portalsUnused.push(selected.card);
        }
      }
      if (selected.kind === 'bakugan') {
        const index = piles.bakuganUsed.indexOf(selected.card);
        if (index >= 0) {
          piles.bakuganUsed.splice(index, 1);
          piles.bakuganUnused.push(selected.card);
        }
      }
      if (selected.kind === 'trap') {
        const index = piles.bakuganTrapUsed.indexOf(selected.card);
        if (index >= 0) {
          piles.bakuganTrapUsed.splice(index, 1);
          piles.bakuganTrapUnused.push(selected.card);
        }
      }
    }
    trappedArmed[trappedOwner] = false;
    const trappedCard = pilesForOwner(trappedOwner).abilitiesUsed.find(item =>
      portalEffectKey(item) === 'trapped'
    );
    if (trappedCard) removeAbilityCardAnywhere(trappedCard);
  }
  await applyEndBattlePortalEffects(activePortal, playerWon, battleEntry);
  await applyLearnFromExperience(playerWon);
  await restoreBattleTrapAttributes();
  restoreOtherSphereBakugans();

  for (const card of [currentPlayerBakugan, currentRivalBakugan]) moveBakuganToUsed(card);
  for (const [owner, extras] of [['player', comboBattleParticipants.player], ['rival', comboBattleParticipants.rival]]) {
    for (const extra of extras) {
      moveBakuganToUsed(extra);
    }
  }
  const fieldEntry = battleEntry;
  if (!subTerraBattleDeflected.player && !subTerraBattleDeflected.rival) removeBoardPortal(fieldEntry);
  if (playerBattlePower === rivalBattlePower) {
    pilesForOwner(fieldEntry.owner).portalsUsed.push(activePortal);
  }
  recyclePilesIfComplete(playerPiles);
  recyclePilesIfComplete(rivalPiles);
  updateMatchTracker();
  setStatus(playerBattlePower === rivalBattlePower ? 'Empate' : 'Ronda terminada');
  battleCardImage.remove();
  battleTag.remove();
  await wait(2200);
  battleInProgress = false;
  if (getMatchPoints('player') >= 3 || getMatchPoints('rival') >= 3) {
    const playerWon = getMatchPoints('player') >= 3;
    hideBattle();
    finishGame(playerWon, {
      tag: 'PARTIDA TERMINADA',
      title: playerWon ? '¡GANASTE LA PARTIDA!' : '¡EL RIVAL GANÓ!',
      text: `Puntuación final: tú ${getMatchPoints('player')} — ${getMatchPoints('rival')} rival.`
    });
    return;
  }
  battleTitle.textContent = 'Ronda resuelta';
  battleDescription.textContent = 'Elige cuándo continuar. Los Bakugan y las cartas usadas permanecen en sus pilas.';
  battleChoices.replaceChildren();
  const nextRound = document.createElement('button');
  nextRound.className = 'mainButton';
  nextRound.textContent = roundThrowIndex === 0
    ? 'Continuar con el siguiente lanzamiento'
    : 'Siguiente ronda';
  nextRound.addEventListener('click', () => {
    hideBattle();
    startNextRound();
  }, { once: true });
  battleChoices.append(nextRound);
}

function startNextRound() {
  if (pendingRoundThrowAfterBattle) {
    const owner = pendingRoundThrowAfterBattle;
    pendingRoundThrowAfterBattle = null;
    resetSceneForRound();
    camera.position.set(0, 16.5, 38);
    cameraTarget.set(0, 0, -1);
    camera.lookAt(cameraTarget);
    currentRoundThrowOwner = owner;
    if (owner === 'player') showBakuganChoice();
    else void beginOpponentTurn();
    return;
  }
  const completedOwner = currentRoundThrowOwner;
  if (!completedOwner) {
    const placedRivalPortal = rivalPortalPlacement;
    const selectedRivalPortal = currentRivalPortal;
    resetSceneForRound();
    camera.position.set(0, 16.5, 38);
    cameraTarget.set(0, 0, -1);
    camera.lookAt(cameraTarget);
    if (placedRivalPortal && boardPortals.includes(placedRivalPortal)) {
      rivalPortalPlacement = placedRivalPortal;
      currentRivalPortal = selectedRivalPortal;
    } else if (roundOpeningOwner === 'rival') {
      placeRivalPortal();
    }
    showPortalChoice();
    return;
  }
  resetSceneForRound();
  camera.position.set(0, 16.5, 38);
  cameraTarget.set(0, 0, -1);
  camera.lookAt(cameraTarget);
  advanceRoundAfterLaunch(completedOwner);
}

function updateOpponent(dt) {
  if (state === 'brawlPenaltyAnimation') return;
  if (state === 'battleIntro' || state === 'battle' || state === 'win' || state === 'fall' || state === 'lose') {
    opponentState = 'stopped';
  }
  if (opponentState === 'idle' || opponentState === 'placed' || opponentState === 'countdown') {
    opponentBakugan.position.set(
      OPPONENT_PLATFORM_X,
      START_HEIGHT + Math.sin(performance.now() * .003) * .035,
      OPPONENT_START_Z
    );
    if (opponentState === 'countdown') {
      opponentTimer -= dt;
      if (opponentTimer <= 0) startOpponentFlight();
    }
  } else if (opponentState === 'flight') {
    opponentFlightElapsed += dt;
    const t = THREE.MathUtils.clamp(opponentFlightElapsed / opponentFlightDuration, 0, 1);
    const e = easeInOut(t);
    const arc = Math.sin(t * Math.PI) * (1 + opponentPower * 1.2);
    opponentBakugan.position.set(
      THREE.MathUtils.lerp(opponentFlightStart.x, opponentFlightEnd.x, e),
      THREE.MathUtils.lerp(opponentFlightStart.y, opponentFlightEnd.y, e) + arc,
      THREE.MathUtils.lerp(opponentFlightStart.z, opponentFlightEnd.z, e)
    );
    opponentBakugan.rotation.x += dt * 10;
    opponentBakugan.rotation.z += dt * 3;
    opponentX = opponentBakugan.position.x;
    opponentZ = opponentBakugan.position.z;
    if (t >= 1) {
      opponentX = opponentFlightEnd.x;
      opponentZ = opponentFlightEnd.z;
      opponentBakugan.position.set(opponentX, .63, opponentZ);
      if (!isInsideArena(opponentX, opponentZ, -BALL_EDGE_SUPPORT)) {
        opponentState = 'missed';
        registerBrawlFault('rival', currentRivalBakugan);
        opponentBakugan.visible = false;
        opponentStatusText.textContent = 'Falló el lanzamiento';
        opponentLandingHandled = true;
        opponentState = 'launchDecision';
        resolveRivalLaunchResult('failed').catch(error => {
          console.error('No se pudo resolver la ventana de reacción del lanzamiento rival.', error);
          opponentStatusText.textContent = `Error al resolver la reacción: ${error.message}`;
        });
      } else {
        opponentState = 'run';
        opponentStatusText.textContent = 'Guiando';
      }
    }
  } else if (opponentState === 'run') {
    const deltaX = opponentCell.x - opponentX;
    const desiredVelocity = clamp(deltaX * 1.8, -4.5, 4.5);
    opponentVelocityX = THREE.MathUtils.damp(opponentVelocityX, desiredVelocity, 7, dt);
    opponentX += opponentVelocityX * dt;
    const nearCard = Math.abs(deltaX) <= 1.35 && Math.abs(opponentCell.z - opponentZ) <= 1.7;
    opponentZ += opponentDirectionZ * (nearCard ? 1.25 : 3) * dt;
    opponentBakugan.position.set(opponentX, .57 + Math.abs(Math.sin(performance.now() * .018)) * .1, opponentZ);
    opponentBakugan.rotation.x += dt * 7.3;
    opponentBakugan.rotation.z = THREE.MathUtils.damp(opponentBakugan.rotation.z, -opponentVelocityX * .055, 7, dt);
    const touchedMagnet = getMagnetTouchingPortal(
      opponentBakugan,
      opponentX,
      opponentZ,
      currentRivalTargetPortal,
      currentRivalBakugan
    );
    if (!isInsideArena(opponentX, opponentZ, -BALL_EDGE_SUPPORT)) {
      opponentState = 'missed';
      registerBrawlFault('rival', currentRivalBakugan);
      opponentBakugan.visible = false;
      opponentStatusText.textContent = 'Fuera del campo';
      opponentLandingHandled = true;
      opponentState = 'launchDecision';
      resolveRivalLaunchResult('failed').catch(error => {
        console.error('No se pudo resolver la ventana de reacción del lanzamiento rival.', error);
        opponentStatusText.textContent = `Error al resolver la reacción: ${error.message}`;
      });
    } else if (touchedMagnet) {
      const displayForm = showPreyasDoubleForm(currentRivalBakugan, openedOpponentBakuganSprite, touchedMagnet, false);
      opponentState = 'transform';
      opponentTransformTime = 0;
      opponentLandingHandled = false;
      opponentBakugan.visible = false;
      openedOpponentBakugan.visible = true;
      openedOpponentBakugan.position.set(currentRivalTargetPortal.cell.x, PORTAL_CARD_Y, currentRivalTargetPortal.cell.z);
      openedOpponentBakugan.scale.setScalar(.01);
      opponentStatusText.textContent = displayForm
        ? `Preyas Doble: ${displayForm === 'angelo' ? 'Angelo' : 'Diablo'} (${currentRivalBakugan.gPower}G)`
        : 'Carta activada';
    }
  } else if (opponentState === 'transform') {
    opponentTransformTime += dt;
    if (currentRivalTargetPortal) {
      openedOpponentBakugan.position.y = PORTAL_CARD_Y + Math.sin(opponentTransformTime * 7) * .09;
      openedOpponentBakugan.rotation.y += dt * 1.25;
      openedOpponentBakugan.scale.setScalar(THREE.MathUtils.clamp(opponentTransformTime / .7, 0, 1));
    }
    if (opponentTransformTime >= .7 && !opponentLandingHandled && currentRivalTargetPortal) {
      opponentLandingHandled = true;
      openedOpponentBakugan.visible = false;
      const result = currentRivalTargetPortal.bakugan.some(card => card.owner === 'player') ? 'battle' : 'standing';
      opponentState = 'launchDecision';
      resolveRivalLaunchResult(result, currentRivalTargetPortal).catch(error => {
        console.error('No se pudo resolver la ventana de reacción del lanzamiento rival.', error);
        opponentStatusText.textContent = `Error al resolver la reacción: ${error.message}`;
      });
    }
  }
}

function setDirection(which, pressed) {
  if (which === 'left') leftDown = pressed;
  else rightDown = pressed;
}
for (const which of ['left', 'right']) {
  const button = document.getElementById(which);
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    setDirection(which, true);
    button.setPointerCapture?.(event.pointerId);
  });
  for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(eventName, () => setDirection(which, false));
  }
}
window.addEventListener('blur', () => {
  leftDown = rightDown = false;
  charging = false;
  chargePointerId = null;
  lastPointerX = null;
  if (state === 'charging') { state = 'aim'; setChargingUI(false); }
});

window.addEventListener('pointermove', event => {
  setPointerNdc(event);
  if (state === 'brawlPenaltyAnimation' && event.target === renderer.domElement) {
    updateBrawlPenaltyCursor();
  }
  if (state === 'aim' || state === 'charging') updateAimFromMouse();
  if (state === 'place') updateCellHover();
  if (state === 'run') {
    if (lastPointerX !== null) {
      const deltaX = event.clientX - lastPointerX;
      mouseSteerTargetX = clamp(
        mouseSteerTargetX + deltaX * (FIELD_RADIUS * 2.1 / Math.max(1, innerWidth)),
        -FIELD_RADIUS + .35, FIELD_RADIUS - .35
      );
    }
    lastPointerX = event.clientX;
  } else {
    lastPointerX = event.clientX;
  }
});

function updateCellHover() {
  raycaster.setFromCamera(mouseNdc, camera);
  const hit = raycaster.intersectObjects(cellMeshes, false)[0];
  const hovered = hit ? hit.object.userData.cellIndex : -1;
  cellMeshes.forEach((mesh, i) => {
    if (selectedCell && cells[i] === selectedCell) return;
    if (boardPortals.some(portal => portal.cell === cells[i])) {
      cellBaseMaterials[i].emissiveIntensity = .22;
      cellBaseMaterials[i].emissive.setHex(0x641d2a);
      return;
    }
    cellBaseMaterials[i].emissiveIntensity = i === hovered ? .95 : .42;
    if (i === hovered) cellBaseMaterials[i].emissive.setHex(0x0878b2);
    else cellBaseMaterials[i].emissive.setHex(0x05223d);
  });
}

renderer.domElement.addEventListener('click', event => {
  if (event.button !== 0) return;
  setPointerNdc(event);
  raycaster.setFromCamera(mouseNdc, camera);
  if (brawlPenaltyAnimation?.userChooses && brawlPenaltyAnimation.stage === 'playerChoice') {
    const entry = boardPortals.find(portal =>
      raycaster.intersectObjects([portal.mesh], true).length > 0
    );
    if (entry) showBrawlPenaltyPortalDetails(entry);
    return;
  }
  if (battleInProgress && currentBattleEntry && boardPortals.includes(currentBattleEntry)) {
    const portalImage = currentBattleEntry.mesh.getObjectByName('portalCardImage');
    const targets = [portalImage, currentBattleEntry.brawlOverlay].filter(Boolean);
    if (raycaster.intersectObjects(targets, false).length) {
      showPortalDetails(currentBattleEntry.card, true);
      return;
    }
  }
  if (state === 'reviewPortals') {
    const entry = boardPortals.find(portal =>
      portal.owner === 'player' && raycaster.intersectObjects([portal.mesh], true).length > 0
    );
    if (entry) showPortalDetails(entry.card);
    return;
  }
  if (state !== 'place') return;
  const hit = raycaster.intersectObjects(cellMeshes, false)[0];
  if (!hit) return;
  const cell = cells[hit.object.userData.cellIndex];
  if (boardPortals.some(portal => portal.cell === cell)) {
    setStatus('Espacio ocupado');
    setHelp('Carta ya colocada', 'No se puede colocar otra Carta Portal encima. Elige un espacio libre.');
    return;
  }
  beginPlacementAnimation(cell);
});

window.addEventListener('contextmenu', event => {
  if (state === 'aim' || state === 'charging') event.preventDefault();
});

// Pointer Events unifican ratón, lápiz y pantalla táctil. En móvil, mantener
// pulsado sobre la arena carga el lanzamiento y levantar el dedo lo ejecuta.
window.addEventListener('pointerdown', event => {
  if (state === 'run' && event.target === renderer.domElement) lastPointerX = event.clientX;
  if ((event.button !== 0 && event.pointerType !== 'touch') || state !== 'aim' || event.target !== renderer.domElement) return;
  event.preventDefault();
  setPointerNdc(event);
  updateAimFromMouse();
  charging = true;
  chargePointerId = event.pointerId;
  power = 0;
  powerDirection = 1;
  state = 'charging';
  renderer.domElement.setPointerCapture?.(event.pointerId);
  setChargingUI(true);
  powerBar.style.width = '0%';
  powerNumber.textContent = '0%';
  setStatus('Cargando fuerza');
});
window.addEventListener('pointerup', event => {
  if (charging && state === 'charging' && event.pointerId === chargePointerId) {
    event.preventDefault();
    launchBakugan();
  }
});
window.addEventListener('pointercancel', event => {
  if (!charging || event.pointerId !== chargePointerId) return;
  charging = false;
  chargePointerId = null;
  if (state === 'charging') state = 'aim';
  setChargingUI(false);
});

// ============================================================
// ACTUALIZACIÓN POR FASE
// ============================================================
function easeInOut(t) { return t * t * (3 - 2 * t); }
function beginFall(reason) {
  if (state === 'fall' || state === 'lose' || state === 'win') return;
  registerBrawlFault('player', currentPlayerBakugan);
  failMessage = reason || 'El Bakugan cayó fuera del campo de batalla.';
  state = 'fall';
  if (opponentState !== 'missed') opponentStatusText.textContent = 'Gana por caída';
  opponentState = 'stopped';
  fallVelocity = .5;
  phaseTime = 0;
  charging = false;
  setChargingUI(false);
  aimMarker.visible = false;
  aimLine.visible = false;
  setStatus('¡Cuidado!');
  setHelp('¡Fuera de control!', 'El Bakugan está cayendo. Intenta calcular mejor el ángulo y la fuerza en el próximo lanzamiento.');
}

function updateIntro(dt) {
  phaseTime += dt;
  if (state === 'introTrainer') {
    // Primer plano estable para presentar al entrenador.
    camera.lookAt(cameraTarget);
    if (phaseTime >= 1.65) {
      setIntroCameraPhase('introField', 2.05, [7.8, 6.4, 2.5], [0, 0, -3.8]);
      setStatus('Campo de batalla');
      setHelp('Campo de batalla', 'Una arena circular entre tu plataforma y la del rival.');
    }
  } else if (state === 'introField' || state === 'introWide') {
    introElapsed += dt;
    const t = THREE.MathUtils.clamp(introElapsed / introDuration, 0, 1);
    const e = easeInOut(t);
    camera.position.lerpVectors(introCamFrom, introCamTo, e);
    cameraTarget.lerpVectors(introLookFrom, introLookTo, e);
    camera.lookAt(cameraTarget);
    if (t >= 1 && state === 'introField') {
      if (innerWidth <= 600) {
        setIntroCameraPhase('introWide', 2.15, [0, 20, FIELD_CENTER_Z + 34], [0, 0, FIELD_CENTER_Z]);
      } else {
        setIntroCameraPhase('introWide', 2.15, [0, 16.5, 38], [0, 0, -1]);
      }
      setStatus('Arena lista');
    } else if (t >= 1 && state === 'introWide') {
      state = 'brawl';
      phaseTime = 0;
      brawlBanner.classList.remove('show');
      void brawlBanner.offsetWidth;
      brawlBanner.classList.add('show');
      setStatus('¡BRAWL!');
    }
  } else if (state === 'brawl') {
    camera.lookAt(cameraTarget);
    if (phaseTime >= 1.45) {
      brawlBanner.classList.remove('show');
      beginPortalRound('player');
      cells.forEach((cell, i) => { cellBaseMaterials[i].emissiveIntensity = .75; });
      camera.position.set(0, 26, FIELD_CENTER_Z);
      cameraTarget.set(0, 0, FIELD_CENTER_Z);
      camera.lookAt(cameraTarget);
      setIntroDecorationsVisible(true);
    }
  }
}

function darkStoneIsActive(owner) {
  return pilesForOwner(owner)?.abilitiesUsed.some(card => portalEffectKey(card) === 'darkstone') || false;
}

function consumeOneLaunchReroll(owner, key) {
  const launch = launchTurnState[owner];
  const remaining = launch?.rerollsByCard.get(key) || 0;
  if (remaining <= 1) launch?.rerollsByCard.delete(key);
  else launch.rerollsByCard.set(key, remaining - 1);
}

async function chooseStandingBakugan(owner, title, description) {
  const candidates = boardPortals.flatMap(entry => entry.bakugan)
    .filter(card => card.owner === owner);
  if (!candidates.length) return null;
  if (owner === 'rival') return candidates[0];
  return chooseBakuganForEffect(owner, candidates, title, description);
}

async function chooseFieldPortal(title, description, predicate = () => true) {
  const candidates = boardPortals.filter(predicate);
  if (!candidates.length) return null;
  if (candidates.length === 1) return candidates[0];
  return new Promise(resolve => {
    showPhase(title, description, 'ELIGE PORTAL');
    phaseScreen.classList.add('effectChoiceScreen');
    phaseChoices.classList.add('portalChoices');
    let selected = null;
    const confirm = document.createElement('button');
    confirm.className = 'mainButton effectChoiceConfirm';
    confirm.type = 'button';
    confirm.disabled = true;
    confirm.textContent = 'CONFIRMAR';
    confirm.addEventListener('click', () => {
      if (!selected) return;
      hidePhase();
      phaseScreen.classList.remove('effectChoiceScreen');
      resolve(selected);
    }, { once: true });
    const cancel = document.createElement('button');
    cancel.className = 'mainButton effectChoiceCancel';
    cancel.type = 'button';
    cancel.textContent = 'CANCELAR';
    cancel.addEventListener('click', () => {
      hidePhase();
      phaseScreen.classList.remove('effectChoiceScreen');
      resolve(null);
    }, { once: true });
    for (const entry of candidates) {
      const button = document.createElement('button');
      button.className = 'phaseChoice portalChoice';
      button.type = 'button';
      const name = document.createElement('strong');
      name.textContent = entry.card.name;
      const detail = document.createElement('small');
      detail.textContent = entry.bakugan.length
        ? entry.bakugan.map(card => card.name).join(', ')
        : 'Portal vacío';
      button.append(name, detail);
      button.addEventListener('click', () => {
        selected = entry;
        for (const choice of phaseChoices.querySelectorAll('.portalChoice')) {
          choice.setAttribute('aria-pressed', String(choice === button));
        }
        confirm.disabled = false;
      });
      phaseChoices.append(button);
    }
    phaseChoices.append(confirm, cancel);
  });
}

async function chooseEmptyFieldCell(title, description) {
  const occupied = new Set(boardPortals.map(entry => entry.cell));
  const available = cells.filter(cell => ![...occupied].some(occupiedCell =>
    occupiedCell.x === cell.x && occupiedCell.z === cell.z
  ));
  if (!available.length) return null;
  if (available.length === 1) return available[0];
  return new Promise(resolve => {
    showPhase(title, description, 'ELIGE UNA CASILLA');
    phaseChoices.replaceChildren();
    let selected = null;
    const confirm = document.createElement('button');
    confirm.className = 'mainButton effectChoiceConfirm';
    confirm.type = 'button';
    confirm.disabled = true;
    confirm.textContent = 'CONFIRMAR';
    confirm.addEventListener('click', () => {
      if (!selected) return;
      hidePhase();
      resolve(selected);
    }, { once: true });
    available.forEach((cell, index) => {
      const button = document.createElement('button');
      button.className = 'phaseChoice';
      button.type = 'button';
      button.innerHTML = `<strong>Casilla ${index + 1}</strong><small>Espacio vacío</small>`;
      button.addEventListener('click', () => {
        selected = cell;
        for (const choice of phaseChoices.querySelectorAll('.phaseChoice')) {
          choice.setAttribute('aria-pressed', String(choice === button));
        }
        confirm.disabled = false;
      });
      phaseChoices.append(button);
    });
    phaseChoices.append(confirm);
  });
}

async function chooseUsedPortalCard(owner, cards, title, description, currentCard = null) {
  if (!cards.length) return null;
  if (owner === 'rival') return cards[0];
  if (cards.length === 1) return cards[0];
  return new Promise(resolve => {
    showPhase(title, description, 'PORTALES USADOS');
    phaseScreen.classList.add('effectChoiceScreen');
    phaseChoices.classList.add('portalChoices');
    let selected = null;
    const confirm = document.createElement('button');
    confirm.className = 'mainButton effectChoiceConfirm';
    confirm.type = 'button';
    confirm.disabled = true;
    confirm.textContent = 'CONFIRMAR';
    confirm.addEventListener('click', () => {
      if (!selected) return;
      hidePhase();
      phaseScreen.classList.remove('effectChoiceScreen');
      resolve(selected);
    }, { once: true });
    for (const card of cards) {
      const button = document.createElement('button');
      button.className = 'phaseChoice portalChoice';
      button.type = 'button';
      const name = document.createElement('strong');
      name.textContent = card.name;
      const detail = document.createElement('small');
      detail.textContent = card === currentCard ? 'Bonificación actual de esta carta' : 'Carta Portal usada';
      button.append(name, detail);
      button.addEventListener('click', () => {
        selected = card;
        for (const choice of phaseChoices.querySelectorAll('.portalChoice')) {
          choice.setAttribute('aria-pressed', String(choice === button));
        }
        confirm.disabled = false;
      });
      phaseChoices.append(button);
    }
    phaseChoices.append(confirm);
  });
}

async function showElCondorAttributeSwapDecision(condorAttribute, opponentAttribute) {
  showPhase(
    '¿Quieres cambiar de atributo con tu oponente?',
    `${condorAttribute} → ${opponentAttribute}`,
    'EL CONDOR'
  );
  return new Promise(resolve => {
    phaseChoices.replaceChildren();
    const confirm = document.createElement('button');
    confirm.className = 'mainButton';
    confirm.type = 'button';
    confirm.textContent = 'CONFIRMAR';
    confirm.addEventListener('click', () => {
      hidePhase();
      resolve(true);
    }, { once: true });
    const decline = document.createElement('button');
    decline.className = 'phaseChoice';
    decline.type = 'button';
    decline.textContent = 'Negarse';
    decline.addEventListener('click', () => {
      hidePhase();
      resolve(false);
    }, { once: true });
    phaseChoices.append(confirm, decline);
  });
}

async function showMaxusGateOpeningDecision(cardName) {
  showPhase(
    `${cardName}: ¿La pieza Maxus quedó abierta?`,
    'Indica si la pieza lanzada quedó de pie.',
    'MAXUS'
  );
  return new Promise(resolve => {
    phaseChoices.replaceChildren();
    const opened = document.createElement('button');
    opened.className = 'mainButton';
    opened.type = 'button';
    opened.textContent = 'QUEDÓ ABIERTA';
    opened.addEventListener('click', () => {
      hidePhase();
      resolve(true);
    }, { once: true });
    const closed = document.createElement('button');
    closed.className = 'phaseChoice';
    closed.type = 'button';
    closed.textContent = 'No quedó abierta';
    closed.addEventListener('click', () => {
      hidePhase();
      resolve(false);
    }, { once: true });
    phaseChoices.append(opened, closed);
  });
}

async function showMaxusGatePowerAttributeChoice(owner, piece, battleBakugan) {
  showPhase(
    'Elige Poder G y atributo',
    `${piece.name}: elige individualmente uno de los dos poderes y uno de los dos atributos.`,
    'MAXUS'
  );
  return new Promise(resolve => {
    phaseChoices.replaceChildren();
    let selectedPower = null;
    let selectedAttribute = null;
    const powers = [Number(battleBakugan.gPower) || 0, Number(piece.gPower) || 0];
    const powerLabel = document.createElement('small');
    powerLabel.textContent = 'Poder G';
    phaseChoices.append(powerLabel);
    for (const power of powers) {
      const button = document.createElement('button');
      button.className = 'phaseChoice';
      button.type = 'button';
      button.textContent = `${power} G`;
      button.addEventListener('click', () => {
        selectedPower = power;
        for (const choice of phaseChoices.querySelectorAll('[data-maxus-power]')) choice.classList.remove('selected');
        button.classList.add('selected');
        button.dataset.maxusPower = 'true';
      });
      button.dataset.maxusPower = 'true';
      phaseChoices.append(button);
    }
    const attributeLabel = document.createElement('small');
    attributeLabel.textContent = 'Atributo';
    phaseChoices.append(attributeLabel);
    for (const attribute of [battleBakugan.attribute, piece.attribute]) {
      const button = document.createElement('button');
      button.className = 'phaseChoice';
      button.type = 'button';
      button.textContent = attribute;
      button.addEventListener('click', () => {
        selectedAttribute = attribute;
        for (const choice of phaseChoices.querySelectorAll('[data-maxus-attribute]')) choice.classList.remove('selected');
        button.classList.add('selected');
        button.dataset.maxusAttribute = 'true';
      });
      button.dataset.maxusAttribute = 'true';
      phaseChoices.append(button);
    }
    const confirm = document.createElement('button');
    confirm.className = 'mainButton';
    confirm.type = 'button';
    confirm.textContent = 'CONFIRMAR';
    confirm.disabled = true;
    const enable = () => { confirm.disabled = !(selectedPower !== null && selectedAttribute !== null); };
    for (const button of phaseChoices.querySelectorAll('button')) {
      button.addEventListener('click', enable);
    }
    confirm.addEventListener('click', () => {
      if (selectedPower === null || selectedAttribute === null) return;
      hidePhase();
      resolve({ gPower: selectedPower, attribute: selectedAttribute });
    }, { once: true });
    phaseChoices.append(confirm);
  });
}

function removeStandingBakuganFromField(card) {
  if (!card) return false;
  for (const entry of [...boardPortals]) {
    const index = entry.bakugan.indexOf(card);
    if (index >= 0) {
      entry.bakugan.splice(index, 1);
      card.fieldModel?.removeFromParent();
      card.fieldModel = null;
      moveBakuganToUsed(card);
      updateMatchTracker();
      return true;
    }
  }
  return false;
}

function isOrthogonallyAdjacentPortal(firstEntry, secondEntry) {
  if (!firstEntry?.cell || !secondEntry?.cell) return false;
  const firstCell = cells.find(cell =>
    Math.abs(cell.x - firstEntry.cell.x) < .001
    && Math.abs(cell.z - firstEntry.cell.z) < .001
  );
  const secondCell = cells.find(cell =>
    Math.abs(cell.x - secondEntry.cell.x) < .001
    && Math.abs(cell.z - secondEntry.cell.z) < .001
  );
  if (!firstCell || !secondCell) return false;
  return Math.abs(firstCell.row - secondCell.row) + Math.abs(firstCell.col - secondCell.col) === 1;
}

function returnHydroTyphoonAdjacentBakugan(owner) {
  const bakugan = abilityOwnerBakugan(owner);
  const sourceEntry = boardPortals.find(entry => entry.bakugan.includes(bakugan))
    || currentBattleEntry;
  if (!sourceEntry) return 0;

  let returned = 0;
  for (const adjacentEntry of boardPortals.filter(entry =>
    entry !== sourceEntry && isOrthogonallyAdjacentPortal(sourceEntry, adjacentEntry)
  )) {
    for (const standing of [...adjacentEntry.bakugan]) {
      if (removeStandingBakuganFromField(standing)) returned += 1;
    }
  }
  return returned;
}

async function chooseDirectDestination(owner, predicate = entry => entry.bakugan.length === 0) {
  const entry = await chooseFieldPortal(
    'Elige una Carta Portal',
    'La carta destino debe cumplir la condición del efecto.',
    predicate
  );
  return entry;
}

function removeAbilityCardAnywhere(card) {
  for (const owner of ['player', 'rival']) {
    const piles = pilesForOwner(owner);
    for (const key of ['abilitiesUnused', 'abilitiesUsed']) {
      const index = piles[key].indexOf(card);
      if (index >= 0) {
        piles[key].splice(index, 1);
        piles.abilitiesRemoved.push(card);
        updateMatchTracker();
        return true;
      }
    }
  }
  return false;
}

async function chooseUsedCardToRemove(owner) {
  const candidates = [];
  for (const candidateOwner of ['player', 'rival']) {
    const piles = pilesForOwner(candidateOwner);
    candidates.push(...piles.abilitiesUsed.map(card => ({ kind: 'ability', card, owner: candidateOwner })));
    candidates.push(...piles.portalsUsed.map(card => ({ kind: 'portal', card, owner: candidateOwner })));
    candidates.push(...piles.bakuganUsed.map(card => ({ kind: 'bakugan', card, owner: candidateOwner })));
    if (piles.bakuganTrapUsed.length) {
      candidates.push(...piles.bakuganTrapUsed.map(card => ({ kind: 'trap', card, owner: candidateOwner })));
    }
  }
  if (!candidates.length) return null;
  if (owner === 'rival') return candidates[0];
  return new Promise(resolve => {
    showPhase('Trapped', 'Elige una carta de una pila de usadas. Se devolverá a su pila sin usar.', 'CARTA USADA');
    phaseChoices.replaceChildren();
    for (const candidate of candidates) {
      const button = document.createElement('button');
      button.className = 'phaseChoice';
      button.type = 'button';
      const name = document.createElement('strong');
      name.textContent = candidate.card.name;
      const detail = document.createElement('small');
      detail.textContent = candidate.kind === 'ability'
        ? 'Carta de Habilidad'
        : candidate.kind === 'portal'
          ? 'Carta Portal'
          : candidate.kind === 'trap'
            ? 'Bakugan Trampa'
            : 'Bakugan';
      button.append(name, detail);
      button.addEventListener('click', () => {
        hidePhase();
        resolve(candidate);
      });
      phaseChoices.append(button);
    }
  });
}

function relaunchBakugan(owner) {
  const launch = launchTurnState[owner];
  if (launch) launch.attempt += 1;
  if (owner === 'player') {
    openedBakugan.visible = false;
    bakugan.visible = true;
    playerLandingHandled = false;
    beginAiming();
    return;
  }
  openedOpponentBakugan.visible = false;
  opponentBakugan.visible = true;
  opponentLandingHandled = false;
  const choice = chooseOpponentTarget();
  opponentIntentionalMiss = choice.intentionalMiss;
  currentRivalTargetPortal = choice.portal;
  opponentCell = choice.portal?.cell || null;
  opponentState = 'placed';
  beginOpponentLaunch();
}

async function chooseMaruchoThrowPortal(sourceEntry) {
  const destinations = boardPortals.filter(portal => portal !== sourceEntry);
  if (!destinations.length) return null;
  return new Promise(resolve => {
    showPhase('Marucho’s Throw', 'Elige la otra Carta Portal a la que moverás tu Bakugan.', 'MUÉVELO');
    phaseScreen.classList.add('effectChoiceScreen');
    phaseChoices.classList.add('portalChoices');
    let selected = null;
    const confirm = document.createElement('button');
    confirm.className = 'mainButton effectChoiceConfirm';
    confirm.type = 'button';
    confirm.disabled = true;
    confirm.textContent = 'MOVER BAKUGAN';
    confirm.addEventListener('click', () => {
      if (!selected) return;
      hidePhase();
      phaseScreen.classList.remove('effectChoiceScreen');
      resolve(selected);
    }, { once: true });

    for (const entry of destinations) {
      const button = document.createElement('button');
      button.className = 'phaseChoice portalChoice';
      button.type = 'button';
      button.setAttribute('aria-pressed', 'false');
      const name = document.createElement('strong');
      name.textContent = entry.card.name;
      const detail = document.createElement('small');
      detail.textContent = entry.bakugan.length
        ? `${entry.bakugan.length} Bakugan presente${entry.bakugan.length === 1 ? '' : 's'}`
        : 'Carta Portal vacía';
      button.append(name, detail);
      button.addEventListener('click', () => {
        selected = entry;
        for (const choice of phaseChoices.querySelectorAll('.portalChoice')) {
          choice.setAttribute('aria-pressed', String(choice === button));
        }
        confirm.disabled = false;
        phaseStatus.textContent = `${entry.card.name} seleccionada. Confirma para mover tu Bakugan.`;
      });
      phaseChoices.append(button);
    }

    const cancel = document.createElement('button');
    cancel.className = 'phaseChoice';
    cancel.type = 'button';
    cancel.textContent = 'Cancelar movimiento';
    cancel.addEventListener('click', () => {
      hidePhase();
      phaseScreen.classList.remove('effectChoiceScreen');
      resolve(null);
    }, { once: true });
    phaseChoices.append(confirm, cancel);
  });
}

async function applyRedLaunchSelection(selected, launchOwner, context) {
  let relaunchOwner = null;
  let maruchoOutcome = null;
  for (const card of selected) {
    const key = portalEffectKey(card);
    const actingOwner = launchOwner;
    const launch = launchTurnState[launchOwner];
    const actingPiles = pilesForOwner(actingOwner);
    if (!['abilitiesUsed', 'opponentUsed'].includes(card.launchSource)) {
      moveAbilityCards(actingPiles, [card], 'abilitiesUnused', 'abilitiesUsed');
    }

    if (key === 'cursedroll') {
      cursedRollArmed.player = false;
      redLaunchUsage.player.add(key);
      relaunchOwner = launchOwner;
      continue;
    }
    if (key === 'skullshogun') {
      relaunchOwner = launchOwner;
      continue;
    }
    if (key === 'sabator') {
      powerLevels.player += actingOwner === 'player' ? 1 : 0;
      powerLevels.rival += actingOwner === 'rival' ? 1 : 0;
      powerLevels[actingOwner === 'player' ? 'rival' : 'player'] -= 1;
      continue;
    }
    if (key === 'powerofearth') {
      powerLevels[actingOwner] += 1;
      moveAbilityCards(actingPiles, [card], 'abilitiesUnused', 'abilitiesUsed');
      continue;
    }
    if (['doomwindstart', 'stonerainstart', 'sunfirestart'].includes(key)) {
      extraTurns[actingOwner] += 1;
      continue;
    }
    if (key === 'lostjump') {
      if (context.result !== 'battle') extraTurns[actingOwner] += 1;
      continue;
    }
    if (key === 'moonlance') {
      if (context.result !== 'battle') extraTurns[actingOwner] += 1;
      continue;
    }
    if (key === 'wired') {
      wiredArmed[actingOwner] = true;
      continue;
    }
    if (key === 'exoswarm') {
      exoSwarmActive[actingOwner] = true;
      continue;
    }
    if (key === 'detectshrimp') {
      detectShrimpActive[actingOwner] = true;
      continue;
    }
    if (['darksneak', 'lightsneak', 'breezysneak', 'liquidsneak'].includes(key)) {
      stealthBattleOwners[actingOwner] = true;
      continue;
    }
    if (key === 'lightsnap') {
      lightSnapActive[actingOwner] = true;
      continue;
    }
    if (key === 'fearoftheunique') {
      const opponent = pilesForOwner(actingOwner === 'player' ? 'rival' : 'player');
      if (opponent.bakuganTrapUnused.length) {
        const trap = opponent.bakuganTrapUnused.splice(0, 1)[0];
        opponent.bakuganTrapUsed.push(trap);
        updateMatchTracker();
      }
      continue;
    }
    if (key === 'randompower') {
      const bakugan = context.bakugan;
      if (bakugan?.fieldModel) {
        openedBakugan.visible = false;
        openedBakugan.scale.setScalar(.01);
        await wait(300);
        bakugan.fieldModel.visible = true;
        openedBakugan.visible = true;
      }
      continue;
    }
    if (key === 'hakapoid') {
      const ownerPiles = pilesForOwner(launchOwner);
      const candidates = [...ownerPiles.bakuganUsed, ...ownerPiles.bakuganUnused]
        .filter(bakugan => bakugan !== context.bakugan);
      const replacement = launchOwner === 'player'
        ? await chooseBakuganForEffect(launchOwner, candidates, 'Hakapoid', 'Elige otro Bakugan de tu equipo para intercambiarlo.')
        : candidates[0];
      if (replacement && context.entry) {
        moveBakuganToUsed(context.bakugan);
        const usedIndex = ownerPiles.bakuganUsed.indexOf(replacement);
        if (usedIndex >= 0) ownerPiles.bakuganUsed.splice(usedIndex, 1);
        launch.bakugan = replacement;
        const outcome = addBakuganToPortal(context.entry, replacement);
        maruchoOutcome = {
          outcome,
          entry: context.entry,
          effectName: 'Hakapoid',
          helpText: 'Hakapoid fue intercambiado por otro Bakugan de tu equipo.'
        };
      }
      continue;
    }
    if (key === 'juliesthrow') {
      const target = await chooseStandingBakugan(
        launchOwner === 'player' ? 'rival' : 'player',
        'Julie’s Throw',
        'Elige un Bakugan rival de pie para enviarlo a su pila de usadas.'
      );
      if (target) {
        removeStandingBakuganFromField(target);
        const ownerPiles = pilesForOwner(target.owner);
        if (ownerPiles.bakuganUnused.length) {
          const replacement = await chooseBakuganForEffect(
            target.owner,
            ownerPiles.bakuganUnused,
            'Julie’s Throw',
            'Elige el Bakugan que reemplazará al retirado.'
          );
          if (replacement) {
            const entry = boardPortals.find(portal => portal.owner === target.owner)
              || await chooseFieldPortal('Julie’s Throw', 'Elige una Carta Portal para el reemplazo.', () => true);
            if (entry) addBakuganToPortal(entry, replacement);
          }
        }
      }
      continue;
    }
    if (key === 'runosthrow') {
      const source = pilesForOwner(launchOwner).bakuganUsed;
      if (source.length) {
        const selectedBakugan = launchOwner === 'player'
          ? await chooseBakuganForEffect(launchOwner, source, 'Runo’s Throw', 'Elige un Bakugan usado que volverá a estar disponible.')
          : source[0];
        if (selectedBakugan) {
          source.splice(source.indexOf(selectedBakugan), 1);
          pilesForOwner(launchOwner).bakuganUnused.push(selectedBakugan);
          updateMatchTracker();
        }
      }
      continue;
    }
    if (key === 'dansthrow') {
      const used = pilesForOwner(launchOwner).abilitiesUsed;
      if (used.length) {
        const recovered = launchOwner === 'player'
          ? await chooseAbilityPileCards(used, {
              title: 'Dan’s Throw',
              description: 'Elige una Carta de Habilidad usada para recuperarla.',
              minimum: 1,
              maximum: 1
            })
          : used.slice(0, 1);
        moveAbilityCards(pilesForOwner(launchOwner), recovered, 'abilitiesUsed', 'abilitiesUnused');
      }
      continue;
    }
    if (key === 'marionette') {
      const allStanding = boardPortals.flatMap(entry => entry.bakugan);
      if (boardPortals.length === 2 && allStanding.length === 1) {
        const standing = allStanding[0];
        const source = boardPortals.find(entry => entry.bakugan.includes(standing));
        const destination = boardPortals.find(entry => entry !== source);
        if (source && destination) {
          source.bakugan.splice(source.bakugan.indexOf(standing), 1);
          standing.fieldModel?.position.set(destination.cell.x, PORTAL_CARD_Y, destination.cell.z);
          destination.bakugan.push(standing);
        }
      }
      continue;
    }
    if (key === 'julieslauncher') {
      const entry = context.entry;
      if (entry && entry.bakugan.length === 2) {
        const rival = entry.bakugan.find(card => card.owner !== launchOwner);
        if (rival) removeStandingBakuganFromField(rival);
      }
      continue;
    }
    if (key === 'stealin') {
      const ownUsed = pilesForOwner(launchOwner).bakuganUsed;
      if (ownUsed.length) {
        const chosen = launchOwner === 'player'
          ? await chooseBakuganForEffect(launchOwner, ownUsed, 'Stealin’', 'Elige uno de tus Bakugan usados.')
          : ownUsed[0];
        if (chosen) {
          ownUsed.splice(ownUsed.indexOf(chosen), 1);
          pilesForOwner(launchOwner).bakuganUnused.push(chosen);
        }
      }
      const opponent = pilesForOwner(launchOwner === 'player' ? 'rival' : 'player');
      if (opponent.abilitiesUsed.length) {
        const stolen = opponent.abilitiesUsed.splice(0, 1)[0];
        pilesForOwner(launchOwner).abilitiesUnused.push(stolen);
      }
      continue;
    }
    if (key === 'meetingplace') {
      const rivalOwner = launchOwner === 'player' ? 'rival' : 'player';
      const rivalPiles = pilesForOwner(rivalOwner);
      if (rivalPiles.portalsUnused.length) {
        const oldEntry = await chooseFieldPortal(
          'Meeting Place',
          'Elige la Carta Portal rival del campo que será reemplazada.',
          entry => entry.owner === rivalOwner
        );
        if (oldEntry) {
          const replacement = rivalPiles.portalsUnused.splice(0, 1)[0];
          for (const standing of [...oldEntry.bakugan]) standing.fieldModel?.removeFromParent();
          removeBoardPortal(oldEntry);
          rivalPiles.portalsUsed.push(oldEntry.card);
          const free = freeBoardCells([]);
          if (free.length) {
            const newEntry = createBoardPortal(replacement, free[0], rivalOwner);
            for (const standing of [...oldEntry.bakugan]) {
              standing.fieldModel = createOpenedBakuganModel(standing, free[0]);
              newEntry.bakugan.push(standing);
            }
          }
        }
      }
      continue;
    }
    if (key === 'brainwash') {
      const rivalOwner = launchOwner === 'player' ? 'rival' : 'player';
      const candidates = boardPortals.flatMap(entry => entry.bakugan)
        .filter(card => card.owner === rivalOwner);
      if (candidates.length) {
        const target = candidates.length === 1
          ? candidates[0]
          : await chooseStandingBakugan(rivalOwner, 'Brainwash', 'Elige uno de los dos Bakugan rivales.');
        if (target) {
          const source = boardPortals.find(entry => entry.bakugan.includes(target));
          const destination = await chooseFieldPortal('Brainwash', 'Elige una Carta Portal diferente.', entry => entry !== source);
          if (source && destination) {
            source.bakugan.splice(source.bakugan.indexOf(target), 1);
            target.fieldModel?.position.set(destination.cell.x, PORTAL_CARD_Y, destination.cell.z);
            destination.bakugan.push(target);
          }
        }
      }
      continue;
    }
    if (key === 'mirage') {
      const rivalOwner = launchOwner === 'player' ? 'rival' : 'player';
      const rivalPiles = pilesForOwner(rivalOwner);
      const target = context.bakugan?.owner === rivalOwner ? context.bakugan : null;
      if (target) {
        const replacements = [...rivalPiles.bakuganUsed, ...rivalPiles.bakuganUnused];
        if (replacements.length) {
          const replacement = rivalOwner === 'rival'
            ? replacements[0]
            : await chooseBakuganForEffect(rivalOwner, replacements, 'Mirage', 'Elige el Bakugan que reemplazará al actual.');
          if (replacement) {
            const entry = boardPortals.find(portal => portal.bakugan.includes(target));
            removeStandingBakuganFromField(target);
            const usedIndex = rivalPiles.bakuganUsed.indexOf(replacement);
            if (usedIndex >= 0) rivalPiles.bakuganUsed.splice(usedIndex, 1);
            const unusedIndex = rivalPiles.bakuganUnused.indexOf(replacement);
            if (unusedIndex >= 0) rivalPiles.bakuganUnused.splice(unusedIndex, 1);
            if (entry) addBakuganToPortal(entry, replacement);
          }
        }
      }
      continue;
    }
    if (key === 'zeonhylash') {
      const ownerPiles = pilesForOwner(launchOwner);
      const zeon = ownerPiles.bakuganUnused.find(card => normalizeBakuganName(card.name).includes('zeon hylash'));
      if (zeon) {
        ownerPiles.bakuganUnused.splice(ownerPiles.bakuganUnused.indexOf(zeon), 1);
        const destination = await chooseFieldPortal('Zeon Hylash', 'Elige una Carta Portal para Zeon Hylash.', () => true);
        if (destination) addBakuganToPortal(destination, zeon);
      }
      continue;
    }
    if (key === 'elico') {
      if (launchOwner === 'player') {
        setStatus('Elico colocado');
        setHelp('Elico', 'Solo puedes lanzar otro Bakugan sin repetir la selección de Portal.');
        showBakuganChoice();
      }
      continue;
    }
    if (key === 'bonusshot') {
      const heads = await tossCoin(launchOwner);
      if (heads) {
        const destination = await chooseFieldPortal('Bonus Shot', 'Elige una Carta Portal vacía.', entry => entry.bakugan.length === 0);
        if (destination && launch?.bakugan) {
          maruchoOutcome = { outcome: addBakuganToPortal(destination, launch.bakugan), entry: destination };
        }
      } else {
        relaunchOwner = launchOwner;
      }
      continue;
    }
    if (key === 'maruchosthrow') {
      const destination = await chooseMaruchoThrowPortal(context.entry);
      if (destination) {
        const source = context.entry;
        const bakugan = context.bakugan;
        const sourceIndex = source?.bakugan.indexOf(bakugan) ?? -1;
        if (sourceIndex >= 0) source.bakugan.splice(sourceIndex, 1);
        bakugan.fieldModel?.removeFromParent();
        bakugan.fieldModel = null;
        maruchoOutcome = {
          outcome: addBakuganToPortal(destination, bakugan),
          entry: destination
        };
        redLaunchUsage.player.add(key);
      } else {
        moveAbilityCards(playerPiles, [card], 'abilitiesUsed', 'abilitiesUnused');
      }
      continue;
    }
    if (key === 'takingyouwithme') {
      const target = await chooseStandingBakugan(
        launchOwner === 'player' ? 'rival' : 'player',
        'Taking You With Me',
        'Elige un Bakugan rival de pie para enviarlo a su pila de usadas.'
      );
      if (target) removeStandingBakuganFromField(target);
      continue;
    }
    if (key === 'cleanslate') {
      for (const entry of [...boardPortals]) {
        for (const standing of [...entry.bakugan]) moveBakuganToUsed(standing);
        entry.bakugan.length = 0;
      }
      removeAbilityCardAnywhere(card);
      updateMatchTracker();
      continue;
    }
    if (key === 'minefield') {
      for (const owner of ['player', 'rival']) {
        const standing = await chooseStandingBakugan(owner, 'Minefield', `Elige el Bakugan de pie de ${owner === 'player' ? 'tu equipo' : 'el rival'}.`);
        if (standing) removeStandingBakuganFromField(standing);
      }
      continue;
    }
    if (key === 'distraction') {
      const candidates = boardPortals.flatMap(entry => entry.bakugan);
      if (candidates.length) {
        const target = await chooseBakuganForEffect(
          launchOwner,
          candidates,
          'Distraction',
          'Elige un Bakugan de pie con efecto especial.'
        );
        if (target) removeStandingBakuganFromField(target);
      }
      continue;
    }
    if (key === 'cleanthetable') {
      for (const entry of [...boardPortals]) {
        if (entry.bakugan.length === 0) {
          entry.card.owner = entry.owner;
          (entry.owner === 'player' ? playerPiles : rivalPiles).portalsUnused.push(entry.card);
          removeBoardPortal(entry);
        }
      }
      removeAbilityCardAnywhere(card);
      updateMatchTracker();
      continue;
    }
    if (key === 'supershake') {
      const entry = context.entry;
      for (const standing of [...entry?.bakugan || []]) {
        if (standing !== context.bakugan) removeStandingBakuganFromField(standing);
      }
      removeAbilityCardAnywhere(card);
      updateMatchTracker();
      continue;
    }
    if (key === 'destroyevil') {
      const allStanding = boardPortals.flatMap(entry => entry.bakugan);
      if (allStanding.length) {
        const highestPower = Math.max(...allStanding.map(item => Number(item.gPower) || 0));
        const target = allStanding.find(item => (Number(item.gPower) || 0) === highestPower);
        if (target) removeStandingBakuganFromField(target);
      }
      continue;
    }
    if (key === 'clawsaurus') {
      const standing = boardPortals.flatMap(entry => entry.bakugan);
      if (standing.length >= 2) {
        const first = await chooseStandingBakugan(launchOwner, 'Clawsaurus', 'Elige el primer Bakugan que cambiará de posición.');
        const others = standing.filter(card => card !== first);
        const second = others.length ? await chooseStandingBakugan(
          others[0].owner,
          'Clawsaurus',
          'Elige el segundo Bakugan que cambiará de posición.'
        ) : null;
        if (first && second && first !== second) {
          const firstEntry = boardPortals.find(entry => entry.bakugan.includes(first));
          const secondEntry = boardPortals.find(entry => entry.bakugan.includes(second));
          if (firstEntry && secondEntry) {
            firstEntry.bakugan[firstEntry.bakugan.indexOf(first)] = second;
            secondEntry.bakugan[secondEntry.bakugan.indexOf(second)] = first;
            first.fieldModel?.position.set(secondEntry.cell.x, PORTAL_CARD_Y, secondEntry.cell.z);
            second.fieldModel?.position.set(firstEntry.cell.x, PORTAL_CARD_Y, firstEntry.cell.z);
          }
        }
      }
      continue;
    }
    if (key === 'trapped') {
      if (launchOwner === 'player') trappedArmed.player = true;
      else trappedArmed.rival = true;
      continue;
    }
    if (key === 'maruchoslauncher' && boardPortals.length === 1) {
      const source = pilesForOwner(launchOwner);
      if (source.portalsUnused.length) {
        const portal = source.portalsUnused.splice(0, 1)[0];
        const free = freeBoardCells([]);
        if (free.length) createBoardPortal(portal, free[0], launchOwner);
        updateMatchTracker();
      }
      continue;
    }
    if (key === 'watersnap' || key === 'restock') {
      for (const owner of key === 'watersnap' ? [launchOwner] : ['player', 'rival']) {
        const ownerPiles = pilesForOwner(owner);
        if (!boardPortals.some(entry => entry.owner === owner) && ownerPiles.portalsUnused.length) {
          const cardIndex = ownerPiles.portalsUnused.findIndex(() => true);
          const portalCard = ownerPiles.portalsUnused.splice(cardIndex, 1)[0];
          const free = freeBoardCells([]);
          if (free.length) createBoardPortal(portalCard, free[0], owner);
        }
      }
      updateMatchTracker();
      continue;
    }
    if (key === 'perfectaim' || key === 'stealthmove') {
      const destination = await chooseDirectDestination(launchOwner, entry =>
        key === 'stealthmove' ? entry.bakugan.length === 0 : entry.bakugan.length >= 0
      );
      if (destination) {
        const standing = launch?.bakugan;
        if (standing) {
          const outcome = addBakuganToPortal(destination, standing);
          maruchoOutcome = { outcome, entry: destination };
        }
      }
      continue;
    }
    if (key === 'danslauncher') {
      const destination = await chooseFieldPortal(
        'Dan’s Launcher',
        'Elige una Carta Portal que tenga un Bakugan rival.',
        entry => entry.bakugan.some(card => card.owner !== launchOwner)
      );
      if (destination) {
        const standing = launch?.bakugan;
        if (standing) maruchoOutcome = { outcome: addBakuganToPortal(destination, standing), entry: destination };
      }
      continue;
    }
    if (key === 'spiritsabre') {
      const destination = await chooseFieldPortal(
        'Spirit Sabre',
        'Elige la Carta Portal donde colocará tu Bakugan.',
        () => true
      );
      if (destination) {
        const standing = launch?.bakugan;
        if (standing) maruchoOutcome = { outcome: addBakuganToPortal(destination, standing), entry: destination };
      }
      continue;
    }
    if (key === 'earthquakestomp') {
      const destination = await chooseFieldPortal(
        'Earthquake Stomp',
        'Elige la Carta Portal donde colocará tu Bakugan Subterra.',
        () => true
      );
      if (destination) {
        const standing = launch?.bakugan;
        if (standing) {
          maruchoOutcome = { outcome: addBakuganToPortal(destination, standing), entry: destination };
          for (const entry of [...boardPortals]) {
            for (const standingCard of [...entry.bakugan]) {
              if (standingCard !== standing) moveBakuganToUsed(standingCard);
            }
          }
        }
      }
      continue;
    }
    if (key === 'directattack') {
      const destination = await chooseFieldPortal(
        'Direct Attack',
        'Elige una Carta Portal rival que ya tenga un Bakugan rival.',
        entry => entry.owner !== launchOwner && entry.bakugan.some(card => card.owner !== launchOwner)
      );
      if (destination) {
        const standing = launch?.bakugan;
        if (standing) maruchoOutcome = { outcome: addBakuganToPortal(destination, standing), entry: destination };
      }
      continue;
    }
    if (key === 'combobattle') {
      comboBattleParticipants.player = [];
      comboBattleParticipants.rival = [];
      comboBattleActive[launchOwner] = true;
      continue;
    }
    if (key === 'bookofpower2') {
      bookOfPower2Active[launchOwner] = true;
      continue;
    }
    if (['flamesoflight', 'hurricaneoffire', 'magmablast', 'darkfireblast'].includes(key)) {
      const compatibleAttributes = key === 'flamesoflight'
        ? ['Pyrus', 'Haos']
        : key === 'hurricaneoffire'
          ? ['Pyrus', 'Ventus']
          : key === 'magmablast'
            ? ['Pyrus', 'Subterra']
            : ['Pyrus', 'Darkus'];
      const candidates = pilesForOwner(launchOwner === 'player' ? 'rival' : 'player')
        .bakuganUnused.filter(card => compatibleAttributes.includes(card.attribute));
      if (candidates.length) {
        const destination = context.entry;
        const chosen = launchOwner === 'player'
          ? await chooseBakuganForEffect('rival', candidates, card.name, 'Elige el Bakugan que iniciará la batalla.')
          : candidates[0];
        if (chosen && destination) {
          maruchoOutcome = { outcome: addBakuganToPortal(destination, chosen), entry: destination };
        }
      }
      continue;
    }
    if (key === 'windblade' || key === 'waterblade' || key === 'fireblade') {
      const attribute = key === 'windblade'
        ? 'Pyrus'
        : key === 'waterblade'
          ? 'Darkus'
          : 'Haos';
      const candidates = [
        ...pilesForOwner(launchOwner).bakuganUnused,
        ...pilesForOwner(launchOwner).bakuganUsed
      ].filter(card => card.attribute === attribute);
      if (candidates.length) {
        const chosen = launchOwner === 'player'
          ? await chooseBakuganForEffect(launchOwner, candidates, card.name, 'Elige el Bakugan que colocarás.')
          : candidates[0];
        const destination = await chooseFieldPortal(card.name, 'Elige cualquier Carta Portal.', () => true);
        if (chosen && destination) {
          if (pilesForOwner(launchOwner).bakuganUsed.includes(chosen)) {
            moveBakuganToUsed(chosen);
            pilesForOwner(launchOwner).bakuganUsed.splice(pilesForOwner(launchOwner).bakuganUsed.indexOf(chosen), 1);
            pilesForOwner(launchOwner).bakuganUnused.push(chosen);
          }
          maruchoOutcome = { outcome: addBakuganToPortal(destination, chosen), entry: destination };
        }
      }
      continue;
    }
    if (key === 'waterhome') {
      const sourceEntry = context.entry;
      const replacementCandidates = pilesForOwner(launchOwner).bakuganUsed;
      if (replacementCandidates.length && sourceEntry) {
        const replacement = launchOwner === 'player'
          ? await chooseBakuganForEffect(launchOwner, replacementCandidates, 'Water Home', 'Elige el Bakugan usado que reemplazará al actual.')
          : replacementCandidates[0];
        if (replacement) {
          removeStandingBakuganFromField(context.bakugan);
          pilesForOwner(launchOwner).bakuganUsed.splice(pilesForOwner(launchOwner).bakuganUsed.indexOf(replacement), 1);
          addBakuganToPortal(sourceEntry, replacement);
        }
      }
      continue;
    }
    if (key === 'chargeoffire') {
      const destination = await chooseMaruchoThrowPortal(context.entry);
      if (destination) {
        const source = context.entry;
        const bakugan = context.bakugan;
        const index = source?.bakugan.indexOf(bakugan) ?? -1;
        if (index >= 0) source.bakugan.splice(index, 1);
        bakugan.fieldModel?.removeFromParent();
        bakugan.fieldModel = null;
        maruchoOutcome = { outcome: addBakuganToPortal(destination, bakugan), entry: destination };
      }
      continue;
    }
    if (key === 'helixdragonoid') {
      const destination = await chooseFieldPortal(
        'Helix Dragonoid',
        'Elige otra Carta Portal que tenga otro Bakugan de pie.',
        entry => entry !== context.entry && entry.bakugan.some(card => card.owner !== launchOwner)
      );
      if (destination) {
        const source = context.entry;
        const bakugan = context.bakugan;
        const index = source?.bakugan.indexOf(bakugan) ?? -1;
        if (index >= 0) source.bakugan.splice(index, 1);
        bakugan.fieldModel?.removeFromParent();
        bakugan.fieldModel = null;
        maruchoOutcome = { outcome: addBakuganToPortal(destination, bakugan), entry: destination };
      }
      continue;
    }
    if (key === 'streamshot') {
      const target = await chooseStandingBakugan(
        launchOwner === 'player' ? 'rival' : 'player',
        'Stream Shot',
        'Elige un Bakugan rival de pie para devolverlo a su mano.'
      );
      if (target) {
        removeStandingBakuganFromField(target);
        const ownerPiles = pilesForOwner(target.owner);
        ownerPiles.bakuganUsed.splice(ownerPiles.bakuganUsed.indexOf(target), 1);
        if (!ownerPiles.bakuganUnused.includes(target)) ownerPiles.bakuganUnused.push(target);
      }
      continue;
    }
    if (key === 'gaiashot') {
      const occupied = boardPortals.filter(entry => entry.bakugan.length > 0);
      const portal = await chooseFieldPortal('Gaia Shot', 'Elige una Carta Portal ocupada.', entry => occupied.includes(entry));
      if (portal) {
        const freeNeighbors = cells.filter(cell =>
          boardPortals.every(entry => entry.cell !== cell)
          && Math.hypot(cell.x - portal.cell.x, cell.z - portal.cell.z) <= 2.71
        );
        if (freeNeighbors.length) {
          const targetCell = freeNeighbors[0];
          portal.cell = targetCell;
          portal.mesh.position.set(targetCell.x, PORTAL_CARD_Y, targetCell.z);
          for (const standing of portal.bakugan) {
            standing.fieldModel?.position.set(targetCell.x, PORTAL_CARD_Y, targetCell.z);
          }
          updateMatchTracker();
        }
      }
      continue;
    }

    const remaining = launch.rerollsByCard.get(key) || 0;
    if (!(card.launchSource === 'abilitiesUsed' && remaining > 0)) {
      launch.rerollsByCard.set(key, remaining + 1);
    }
    if (['abilitiesUsed', 'opponentUsed'].includes(card.launchSource)
      || ['easyground', 'rainbowportal', 'rainbowprism', 'riptide', 'hardrain', 'lightning', 'stormynight',
        ...Object.keys(redLaunchPersistentRerollAttributes)].includes(key)) {
      redLaunchUsage[actingOwner].add(key);
    }
    if (key === 'maxushelios') launch.maxusRerolls = (launch.maxusRerolls || 0) + 1;
    if (key === 'darkstone' && launch.attempt === 0) {
      launch.darkStoneFirstPortal = context.entry?.card?.name || null;
    }
    relaunchOwner = launchOwner;
  }

  if (relaunchOwner) {
    const chosenReroll = selected.find(card => {
      const key = portalEffectKey(card);
      return launchTurnState[launchOwner]?.rerollsByCard.has(key);
    });
    if (chosenReroll) consumeOneLaunchReroll(launchOwner, portalEffectKey(chosenReroll));
  }
  if (selected.length) updateMatchTracker();
  return { relaunchOwner, maruchoOutcome };
}

async function showPlayerEndTurnWindow() {
  const selected = await chooseRedLaunchCards('player', 'end');
  if (!selected.length) return;
  const cards = selected.filter(card => card.launchSource !== 'abilitiesUsed');
  moveAbilityCards(playerPiles, cards, 'abilitiesUnused', 'abilitiesUsed');
  cursedRollArmed.player = true;
  updateMatchTracker();
  setStatus('Cursed Roll preparado');
}

function armRivalCursedRoll() {
  const card = rivalPiles.abilitiesUnused.find(item => portalEffectKey(item) === 'cursedroll');
  if (!card) return;
  moveAbilityCards(rivalPiles, [card], 'abilitiesUnused', 'abilitiesUsed');
  cursedRollArmed.rival = true;
  updateMatchTracker();
}

async function finalizePlayerLaunch(result, entry) {
  if (darkStoneIsActive('player')) {
    const launch = launchTurnState.player;
    if (launch.attempt === 0) result = 'failed';
    else {
      const samePortal = result !== 'failed'
        && launch.darkStoneFirstPortal
        && launch.darkStoneFirstPortal === entry?.card?.name;
      if (!samePortal) result = 'failed';
      else launch.ignoreBattleEffects = true;
    }
  }
  if (result !== 'battle') registerNoBattleStandingFault('player');
  if (result === 'failed') {
    moveBakuganToUsed(currentPlayerBakugan);
    updateMatchTracker();
    setStatus('Lanzamiento fallido');
    setHelp('Bakugan usado', 'El lanzamiento no alcanzó una carta. El rival toma su turno y la partida continúa hasta que alguien consiga tres puntos.');
    await showPlayerEndTurnWindow();
    state = 'ready';
    camera.position.set(0, 16.5, 38);
    cameraTarget.set(0, 0, -1);
    camera.lookAt(cameraTarget);
    advanceRoundAfterLaunch('player');
    return;
  }

  const outcome = addBakuganToPortal(entry, currentPlayerBakugan);
  await showPlayerEndTurnWindow();
  if (outcome === 'battle') {
    if (launchTurnState.player.ignoreBattleEffects) darkStoneBattleNoEffects = true;
    const returned = launchTurnState.player.returnOnBattle || [];
    moveAbilityCards(playerPiles, returned, 'abilitiesUsed', 'abilitiesUnused');
    beginBattle();
  } else {
    setStatus(outcome === 'same-owner' ? 'Dos Bakugan aliados retirados' : 'Turno del rival');
    setHelp(outcome === 'same-owner' ? 'Pila de usados' : 'Bakugan solitario', outcome === 'same-owner'
      ? 'Ambos Bakugan pasan a usados y la Carta Portal vuelve a su dueño.'
      : 'El Bakugan permanece abierto en su carta; la batalla empieza solo si el rival la alcanza.');
    if (wiredArmed.player && outcome !== 'battle') {
      wiredArmed.player = false;
      skippedTurns.player = 1;
      routeToNextTurn('player');
    } else if (extraTurns.player > 0) {
      extraTurns.player -= 1;
      beginPortalRound('player');
    } else {
      routeToNextTurn('player');
    }
  }
}

async function resolvePlayerLaunchResult(result, entry = null) {
  const launch = launchTurnState.player;
  const context = { result, entry, bakugan: currentPlayerBakugan, launchOwner: 'player' };
  if (launch?.attempt > 0 && darkStoneIsActive('player')) {
    const samePortal = result !== 'failed'
      && launch.darkStoneFirstPortal
      && launch.darkStoneFirstPortal === entry?.card?.name;
    if (!samePortal) result = 'failed';
    else launch.ignoreBattleEffects = true;
    context.result = result;
  }
  state = 'launchDecision';
  const selected = await chooseRedLaunchCards('player', 'post', context);
  if (selected.length) {
    const action = await applyRedLaunchSelection(selected, 'player', context);
    if (action.relaunchOwner) {
      relaunchBakugan(action.relaunchOwner);
      return;
    }
    if (action.maruchoOutcome) {
      const { outcome, entry, effectName, helpText } = action.maruchoOutcome;
      if (outcome === 'battle') {
        beginBattle();
      } else {
        setStatus(outcome === 'same-owner' ? 'Dos Bakugan aliados retirados' : 'Bakugan movido');
        setHelp(effectName || 'Marucho’s Throw', helpText || (outcome === 'same-owner'
          ? 'Los dos Bakugan aliados fueron enviados a sus pilas de usadas.'
          : 'Tu Bakugan quedó de pie en otra Carta Portal.'));
        advanceRoundAfterLaunch('player');
      }
      return;
    }
  }
  if (activateRivalLaunchReaction(context)) return;
  if (cursedRollArmed.rival && result !== 'failed') {
    cursedRollArmed.rival = false;
    relaunchBakugan('player');
    return;
  }
  await finalizePlayerLaunch(context.result, entry);
}

async function finalizeRivalLaunch(result, entry) {
  if (darkStoneIsActive('rival')) {
    const launch = launchTurnState.rival;
    if (launch.attempt === 0) result = 'failed';
    else {
      const samePortal = result !== 'failed'
        && launch.darkStoneFirstPortal
        && launch.darkStoneFirstPortal === entry?.card?.name;
      if (!samePortal) result = 'failed';
      else launch.ignoreBattleEffects = true;
    }
  }
  if (result !== 'battle') registerNoBattleStandingFault('rival');
  if (result === 'failed') {
    moveBakuganToUsed(currentRivalBakugan);
    updateMatchTracker();
    armRivalCursedRoll();
    finishTurn();
    return;
  }
  const outcome = addBakuganToPortal(entry, currentRivalBakugan);
  armRivalCursedRoll();
  if (outcome === 'battle') {
    if (launchTurnState.rival.ignoreBattleEffects) darkStoneBattleNoEffects = true;
    if (launchTurnState.rival.returnOnBattle?.length) {
      moveAbilityCards(rivalPiles, launchTurnState.rival.returnOnBattle, 'abilitiesUsed', 'abilitiesUnused');
    }
  }
  if (outcome === 'battle') beginBattle();
  else {
    if (wiredArmed.rival) {
      wiredArmed.rival = false;
      skippedTurns.rival = 1;
    }
    finishTurn();
  }
}

function activateRivalLaunchReaction(context) {
  const { cards, disabledReason } = redLaunchWindowCards('rival', 'post', context);
  const card = cards.find(item => redLaunchRerollCardKeys.has(portalEffectKey(item))
    && !disabledReason(item));
  if (!card) return false;
  const key = portalEffectKey(card);
  const launch = launchTurnState[context.launchOwner];
  if (!launch) return false;
  if (!['abilitiesUsed', 'opponentUsed'].includes(card.launchSource)) moveAbilityCards(rivalPiles, [card], 'abilitiesUnused', 'abilitiesUsed');
  if (key === 'cursedroll') {
    cursedRollArmed.rival = false;
    relaunchBakugan(context.launchOwner);
    return true;
  }
  if (key === 'skullshogun') {
    relaunchBakugan(context.launchOwner);
    return true;
  }
  const remaining = launch?.rerollsByCard.get(key) || 0;
  if (!(['abilitiesUsed', 'opponentUsed'].includes(card.launchSource) && remaining > 0)) {
    launch?.rerollsByCard.set(key, remaining + 1);
  }
  if (['abilitiesUsed', 'opponentUsed'].includes(card.launchSource)
    || ['easyground', 'rainbowportal', 'rainbowprism', 'riptide', 'hardrain', 'lightning', 'stormynight',
      ...Object.keys(redLaunchPersistentRerollAttributes)].includes(key)) {
    redLaunchUsage.rival.add(key);
  }
  if (key === 'darkstone' && launch.attempt === 0) {
    launch.darkStoneFirstPortal = context.entry?.card?.name || null;
  }
  if (key === 'maxushelios') launch.maxusRerolls = (launch.maxusRerolls || 0) + 1;
  consumeOneLaunchReroll(context.launchOwner, key);
  updateMatchTracker();
  opponentStatusText.textContent = `${currentRivalBakugan?.name || 'El rival'}: ${card.name}`;
  relaunchBakugan(context.launchOwner);
  return true;
}

async function resolveRivalLaunchResult(result, entry = null) {
  const context = { result, entry, bakugan: currentRivalBakugan, launchOwner: 'rival' };
  if (launchTurnState.rival?.attempt > 0 && darkStoneIsActive('rival')) {
    const samePortal = result !== 'failed'
      && launchTurnState.rival.darkStoneFirstPortal
      && launchTurnState.rival.darkStoneFirstPortal === entry?.card?.name;
    if (!samePortal) result = 'failed';
    else launchTurnState.rival.ignoreBattleEffects = true;
    context.result = result;
  }
  if (activateRivalLaunchReaction(context)) return;
  const selected = await chooseRedLaunchCards('player', 'post', context);
  if (selected.length) {
    const action = await applyRedLaunchSelection(selected, 'rival', context);
    if (action.relaunchOwner) {
      relaunchBakugan(action.relaunchOwner);
      return;
    }
  }
  if (cursedRollArmed.player && result !== 'failed') cursedRollArmed.player = false;
  await finalizeRivalLaunch(context.result, entry);
}

function update(dt) {
  const clampedDt = Math.min(dt, .045);
  // Animaciones ambientales suaves.
  updateBrawlCardFade(clampedDt);
  updateBattleAuras(clampedDt);
  portalCard.rotation.y = state === 'transform' || state === 'win' ? portalCard.rotation.y : Math.sin(performance.now() * .0007) * .025;
  opponentPortalCard.rotation.y = opponentState === 'transform' ? opponentPortalCard.rotation.y : Math.sin(performance.now() * .0007) * .025;
  updatePortalReviewMarkers();

  if (state.startsWith('intro') || state === 'brawl') {
    updateIntro(clampedDt);
  } else if (state === 'place') {
    camera.lookAt(cameraTarget);
  } else if (state === 'placeAnim') {
    placeTime += clampedDt;
    const t = THREE.MathUtils.clamp(placeTime / .72, 0, 1);
    const e = easeInOut(t);
    for (const entry of [playerPortalPlacement, rivalPortalPlacement]) {
      if (!entry) continue;
      entry.mesh.position.y = 1.25 - e * 1.13;
      entry.mesh.scale.setScalar(.86 + .14 * Math.sin(Math.min(1, t) * Math.PI / 2));
      entry.mesh.rotation.y = (1 - e) * .26;
    }
    camera.lookAt(cameraTarget);
    if (t >= 1) {
      for (const entry of [playerPortalPlacement, rivalPortalPlacement]) {
        if (!entry) continue;
        entry.mesh.position.set(entry.cell.x, .12, entry.cell.z);
        entry.mesh.rotation.set(0, 0, 0);
        entry.mesh.scale.setScalar(1);
      }
      camera.position.set(0, 16.5, 38);
      cameraTarget.set(0, 0, -1);
      camera.lookAt(cameraTarget);
      state = 'ready';
      startRoundThrow();
    }
  } else if (state === 'brawlPenaltyAnimation') {
    updateBrawlPenaltyAnimation(clampedDt);
  } else if (state === 'aim' || state === 'charging') {
    bakugan.position.set(0, START_HEIGHT + Math.sin(performance.now() * .004) * .035, startZ);
    bakugan.rotation.y = Math.sin(performance.now() * .0015) * .15;
    updateAimVisuals();
    if (state === 'charging') {
      power += clampedDt * 1.05 * powerDirection;
      if (power >= 1) { power = 1; powerDirection = -1; }
      if (power <= 0) { power = 0; powerDirection = 1; }
      powerBar.style.width = `${power * 100}%`;
      powerNumber.textContent = `${Math.round(power * 100)}%`;
    }
    camera.lookAt(cameraTarget);
  } else if (state === 'flight') {
    flightElapsed += clampedDt;
    const t = THREE.MathUtils.clamp(flightElapsed / flightDuration, 0, 1);
    const e = easeInOut(t);
    const arc = Math.sin(t * Math.PI) * (1.0 + power * 1.2);
    bakugan.position.set(
      THREE.MathUtils.lerp(flightStart.x, flightEnd.x, e),
      THREE.MathUtils.lerp(flightStart.y, flightEnd.y, e) + arc,
      THREE.MathUtils.lerp(flightStart.z, flightEnd.z, e)
    );
    bakugan.rotation.x += clampedDt * 11;
    bakugan.rotation.z += clampedDt * 4;
    x = bakugan.position.x;
    z = bakugan.position.z;
    if (t >= 1) {
      x = flightEnd.x;
      z = flightEnd.z;
      bakugan.position.set(x, .63, z);
      const onField = isInsideArena(x, z, -BALL_EDGE_SUPPORT);
      if (!onField) {
        beginFall('El lanzamiento quedó corto o se desvió fuera de los bordes de la plataforma.');
      } else {
        state = 'run';
        runTime = 0;
        velocityX = 0;
        setStatus('Corrige la trayectoria');
        mouseSteerTargetX = x;
        lastPointerX = null;
        setHelp('¡Controla tu Bakugan!', 'Guíalo sobre cualquier Carta Portal: el círculo rojo de abajo (imán) debe tocarla para abrirlo. Mueve el ratón o desliza a los lados.');
        runControls.classList.remove('hidden');
      }
    }
  } else if (state === 'run') {
    runTime += clampedDt;
    const direction = (rightDown ? 1 : 0) - (leftDown ? 1 : 0);
    const mouseCorrection = (mouseSteerTargetX - x) * 4.8;
    const desiredVelocity = clamp(mouseCorrection + direction * 5.2, -7.2, 7.2);
    velocityX = THREE.MathUtils.damp(velocityX, desiredVelocity, 8.5, clampedDt);
    x += velocityX * clampedDt;
    const nearPortal = boardPortals.some(entry =>
      Math.abs(x - entry.cell.x) <= PORTAL_FACE_HALF_WIDTH + BALL_RADIUS
      && Math.abs(z - entry.cell.z) <= PORTAL_FACE_HALF_DEPTH + BALL_RADIUS
    );
    z -= (nearPortal ? 1.4 : 4.05) * clampedDt;
    bakugan.position.set(x, .57 + Math.abs(Math.sin(runTime * 18)) * .11, z);
    bakugan.rotation.x -= clampedDt * 7.3;
    bakugan.rotation.z = THREE.MathUtils.damp(bakugan.rotation.z, -velocityX * .055, 7, clampedDt);
    const touchedPortal = boardPortals.find(entry =>
      getMagnetTouchingPortal(bakugan, x, z, entry, currentPlayerBakugan)
    );
    if (!isInsideArena(x, z, -BALL_EDGE_SUPPORT)) {
      beginFall('Te desplazaste más allá del borde circular y el Bakugan cayó al vacío.');
    } else if (touchedPortal) {
      const touchedMagnet = getMagnetTouchingPortal(bakugan, x, z, touchedPortal, currentPlayerBakugan);
      const displayForm = showPreyasDoubleForm(currentPlayerBakugan, openedBakuganSprite, touchedMagnet, true);
      currentTargetPortal = touchedPortal;
      selectedCell = currentTargetPortal.cell;
      state = 'playerLanded';
      transformTime = 0;
      playerLandingHandled = false;
      runControls.classList.add('hidden');
      bakugan.visible = false;
      openedBakugan.visible = true;
      openedBakugan.position.set(selectedCell.x, PORTAL_CARD_Y, selectedCell.z);
      openedBakugan.scale.setScalar(.01);
      currentTargetPortal.mesh.scale.setScalar(1);
      setStatus(displayForm
        ? `Preyas Doble: ${displayForm === 'angelo' ? 'Angelo' : 'Diablo'} (${currentPlayerBakugan.gPower}G)`
        : 'Bakugan abierto');
      setHelp('¡Portal alcanzado!', displayForm
        ? `El imán ${touchedMagnet === 'white' ? 'blanco' : 'rojo'} activó a ${displayForm === 'angelo' ? 'Angelo' : 'Diablo'} (${currentPlayerBakugan.gPower}G) en ${currentTargetPortal.card.name}.`
        : `El imán tocó ${currentTargetPortal.card.name}. Tu Bakugan se abre en esa carta.`);
    }
    updateProgress();
  } else if (state === 'playerLanded' || state === 'battle') {
    transformTime += clampedDt;
    openedBakugan.position.y = PORTAL_CARD_Y + Math.sin(transformTime * 7) * .09;
    openedBakugan.rotation.y += clampedDt * 1.25;
    openedBakugan.scale.setScalar(THREE.MathUtils.clamp(transformTime / .7, 0, 1));
    if (state === 'playerLanded' && transformTime >= .7 && !playerLandingHandled) {
      playerLandingHandled = true;
      openedBakugan.visible = false;
      const result = currentTargetPortal.bakugan.some(card => card.owner === 'rival') ? 'battle' : 'standing';
      resolvePlayerLaunchResult(result, currentTargetPortal).catch(error => {
        console.error('No se pudo resolver la ventana de reacción post-lanzamiento.', error);
        setStatus(`Error al resolver la reacción: ${error.message}`);
      });
    }
  } else if (state === 'fall') {
    phaseTime += clampedDt;
    fallVelocity += 12.5 * clampedDt;
    bakugan.position.y -= fallVelocity * clampedDt;
    bakugan.rotation.x += clampedDt * 8;
    bakugan.rotation.z += clampedDt * 5;
    if (phaseTime > 1.05 || bakugan.position.y < -7) {
      bakugan.visible = false;
      if (currentPlayerBakugan && !playerLandingHandled) {
        playerLandingHandled = true;
        resolvePlayerLaunchResult('failed').catch(error => {
          console.error('No se pudo resolver la ventana de reacción del lanzamiento fallido.', error);
          setStatus(`Error al resolver la reacción: ${error.message}`);
        });
      }
    }
  } else if (state === 'transform') {
    transformTime += clampedDt;
    openedBakugan.position.y = .12 + Math.sin(transformTime * 7) * .09;
    openedBakugan.rotation.y += clampedDt * 1.25;
    openedBakugan.scale.setScalar(THREE.MathUtils.clamp(transformTime / .7, 0, 1));
    if (transformTime > 1.55) finishGame(true);
  } else if (state === 'win') {
    openedBakugan.rotation.y += clampedDt * .45;
  }

  updateOpponent(clampedDt);

  // Cámara: cinematográfica al inicio y seguimiento durante el recorrido.
  if (state === 'battleIntro') {
    battleIntroElapsed = Math.min(battleIntroElapsed + clampedDt, battleIntroDuration);
    const t = easeInOut(battleIntroElapsed / battleIntroDuration);
    camera.position.lerpVectors(battleIntroCameraFrom, battleIntroCameraTo, t);
    cameraTarget.lerpVectors(battleIntroTargetFrom, battleIntroTargetTo, t);
    camera.lookAt(cameraTarget);
  } else if (state === 'flight' || state === 'run' || state === 'playerLanded' || state === 'battle' || state === 'fall' || state === 'transform' || state === 'win' || state === 'lose' || state === 'botWinPending') {
    const followingOpponent = state === 'playerLanded' || state === 'battle' || state === 'botWinPending';
    const focusCell = currentBattleEntry?.cell || opponentCell || selectedCell || cells[4];
    const targetCamX = state === 'battle'
      ? focusCell.x + getBattleCameraDistance()
      : followingOpponent
      ? focusCell.x * .28
      : state === 'transform' || state === 'win' ? selectedCell.x * .28 : x * .42;
    const targetCamZ = state === 'battle'
      ? focusCell.z
      : followingOpponent
      ? focusCell.z + 7.8
      : state === 'transform' || state === 'win' ? selectedCell.z + 7.8 : z + 7.2;
    const targetCamY = state === 'battle'
      ? PORTAL_CARD_Y + 2.5
      : state === 'fall' ? Math.max(1.4, bakugan.position.y + 3.8) : 5.7;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 2.3, clampedDt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 2.3, clampedDt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 2.3, clampedDt);
    const lookX = followingOpponent
      ? focusCell.x
      : state === 'transform' || state === 'win' ? selectedCell.x : x * .35;
    const lookZ = followingOpponent
      ? state === 'battle' ? focusCell.z : focusCell.z - .5
      : state === 'transform' || state === 'win' ? selectedCell.z - .5 : z - 2.7;
    cameraFollowTarget.set(lookX, state === 'battle' ? BATTLE_CAMERA_TARGET_Y : .1, lookZ);
    cameraTarget.lerp(cameraFollowTarget, 1 - Math.exp(-3.5 * clampedDt));
    camera.lookAt(cameraTarget);
  }
}

let lastRenderTimestamp = 0;

function animate(timestamp = performance.now()) {
  requestAnimationFrame(animate);
  if (document.hidden) {
    lastRenderTimestamp = timestamp;
    clock.getDelta();
    return;
  }
  if (lastRenderTimestamp && timestamp - lastRenderTimestamp < 1000 / 24) return;
  lastRenderTimestamp = timestamp;
  const dt = clock.getDelta();
  update(dt);
  renderer.render(scene, camera);
}
loadDefaultTeam();
animate();

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = innerWidth <= 600 ? 68 : 58;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(getRenderPixelRatio());
  renderer.setSize(innerWidth, innerHeight);
});
