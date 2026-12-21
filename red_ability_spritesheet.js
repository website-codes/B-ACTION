(function (global) {
  const columns = 12;
  const rows = 12;
  const scriptUrl = new URL(document.currentScript.src);
  const optimized = scriptUrl.searchParams.get('optimized') === '1';
  const cellWidth = optimized ? 96 : 525;
  const cellHeight = optimized ? 128 : 701;
  const outputWidth = optimized ? 96 : cellWidth;
  const outputHeight = optimized ? 128 : cellHeight;
  const sheetFile = optimized ? 'spritesheet_cartas_rojas_tier1_optimized.webp' : 'spritesheet_cartas_rojas_tier1.png';
  const sheetUrl = new URL(`./${sheetFile}`, scriptUrl.href);
  const legacyAliases = new Set(['Ace\u2019s Twice Luck']);
  const cardCells = Object.freeze({
    'A Hand Up': 2,
    'Ace and Baron': 3,
    "Ace's Double Luck": 4,
    'Ace\u2019s Twice Luck': 4,
    'Alpha Percival Cyclone': 5,
    'Big and Bright': 6,
    'Big and Mysterious': 7,
    'Big and Solid': 8,
    'Big and Windy': 9,
    'Bolcanon': 10,
    'Bonus Shot': 11,
    'Book of Power 2': 12,
    'Brainwash': 13,
    'Breezy Sneak': 14,
    'Call of the Defenders': 15,
    'Call of the Hex': 16,
    'Charge of Fire': 17,
    'Circle of Fire': 18,
    'Clawsaurus': 19,
    'Clean Slate': 20,
    'Clean the Table': 21,
    'Colorvoid': 22,
    'Combo Battle': 23,
    'Crush Under Foot': 24,
    'Cursed Roll': 25,
    'Dan and Marucho': 26,
    'Dan\u2019s Launcher': 27,
    'Dan\u2019s Throw': 28,
    'Dark Sneak': 29,
    'Dark Stone': 30,
    'Dark Wind Master': 31,
    'Darkfire Blast': 32,
    'Deadly Draive #7': 33,
    'Death from Above': 34,
    'Destroy Evil': 35,
    'Detect Shrimp': 36,
    'Direct Attack': 37,
    'Distraction': 38,
    'Do Over': 39,
    'Doom Wind Start': 40,
    'Double Edge': 41,
    'Dual Elfin Revolution': 42,
    'Earthquake Stomp': 43,
    'Easy Ground': 44,
    'Elico': 45,
    'Evil Power': 46,
    'Exo Swarm': 47,
    'Fear of the Unique': 48,
    'Fire Blade': 49,
    'Flames of Light': 50,
    'Flash Lance': 51,
    'Gaia Shot': 52,
    'Gate Shift': 53,
    'Go For Perfect': 54,
    'Hades Turbine': 55,
    'Hakapoid': 56,
    'Hard Rain': 57,
    'Helix Dragonoid': 58,
    'History Lesson': 59,
    'Hot to Touch': 60,
    'Hot Wind Master': 61,
    'Hurricane of Fire': 62,
    'Julie\u2019s Launcher': 63,
    'Julie\u2019s Throw': 64,
    'Learn From Experience': 65,
    'Legends of Darkness': 66,
    'Legends of Fire': 67,
    'Light Snap': 68,
    'Light Sneak': 69,
    'Light the Ground': 70,
    'Lightning': 71,
    'Liquid Sneak': 72,
    'Lost Jump': 73,
    'Magma Blast': 74,
    'Marionette': 75,
    'Marucho\u2019s Launcher': 76,
    'Marucho\u2019s Throw': 77,
    'Maxus Helios': 78,
    'Meeting Place': 79,
    'Minefield': 80,
    'Mira and Shun': 81,
    'Mirage': 82,
    'Moon Lance': 83,
    'Mud Master': 84,
    'Neo Dragonoid Vortex': 85,
    'Peek': 86,
    'Perfect Aim': 87,
    'Power of Earth': 88,
    'Practice': 89,
    'Practiced Earth': 90,
    'Practiced Flame': 91,
    'Practiced Gloom': 92,
    'Practiced Light': 93,
    'Practiced Water': 94,
    'Practiced Wind': 95,
    'Predictable Damp': 96,
    'Predictable Muck': 97,
    'Predictable Smoke': 98,
    'Predictable Stink': 99,
    'Rainbow Portal': 100,
    'Rainbow Prism': 101,
    'Random Power': 102,
    'Raptorix': 103,
    'Re-Roll': 104,
    'Restock': 105,
    'Rip Tide': 106,
    'Runo\u2019s Throw': 107,
    'Runo\u2019s Launcher': 108,
    'Sabator': 109,
    'Shun\u2019s Throw': 110,
    'Skull Shogun': 111,
    'Spirit Sabre': 112,
    'Spy Plain': 113,
    'Stealin\u2019': 114,
    'Stealth Move': 115,
    'Stone Rain Start': 116,
    'Stormy Night': 117,
    'Stream Shot': 118,
    'Sun Fire Master': 119,
    'Sun Fire Start': 120,
    'Super Shake': 121,
    'Take Two': 122,
    'Taking You With Me': 123,
    'Trapped!': 124,
    'Try Again': 125,
    'Turbine Helios': 126,
    'Unexpected Guest': 127,
    'Vortex Dragonoid': 128,
    'Vortex Percival': 129,
    'Water Blade': 130,
    'Water Home': 131,
    'Water Snap': 132,
    'Water the Darkness': 133,
    'Wind Blade': 134,
    'Wired': 135,
    'Zeon Hylash': 1
  });
  const imageRequests = new Map();
  let sheetRequest;

  function loadSheet() {
    if (!sheetRequest) {
      sheetRequest = new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => {
          const decoded = typeof image.decode === 'function' ? image.decode() : Promise.resolve();
          decoded.then(() => {
            if (image.naturalWidth !== columns * cellWidth || image.naturalHeight !== rows * cellHeight) {
              reject(new Error('El spritesheet de cartas rojas no tiene las dimensiones esperadas.'));
              return;
            }
            resolve(image);
          }).catch(reject);
        };
        image.onerror = () => reject(new Error(`No se pudo cargar ${sheetFile}.`));
        image.src = sheetUrl.href;
      });
      sheetRequest.catch(() => {
        sheetRequest = undefined;
      });
    }
    return sheetRequest;
  }

  function hasRedAbilityCard(card) {
    return Object.prototype.hasOwnProperty.call(cardCells, card);
  }

  function getRedAbilityCardNames() {
    return Object.keys(cardCells).filter(card => !legacyAliases.has(card));
  }

  function getRedAbilityCardImage(card) {
    if (imageRequests.has(card)) return imageRequests.get(card);
    const cell = cardCells[card];
    if (!cell) return Promise.reject(new Error(`No hay una celda asignada para la carta roja "${card}".`));

    const request = (async () => {
      const sheet = await loadSheet();
      const column = (cell - 1) % columns;
      const row = Math.floor((cell - 1) / columns);
      const canvas = document.createElement('canvas');
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No se pudo preparar el recorte de la carta roja.');
      context.drawImage(
        sheet,
        column * cellWidth,
        row * cellHeight,
        cellWidth,
        cellHeight,
        0,
        0,
        outputWidth,
        outputHeight
      );
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(result => {
          if (result) resolve(result);
          else reject(new Error('No se pudo crear la imagen recortada de la carta roja.'));
        }, 'image/webp', 0.82);
      });
      return { cell, url: URL.createObjectURL(blob) };
    })();

    imageRequests.set(card, request);
    request.catch(() => {
      if (imageRequests.get(card) === request) imageRequests.delete(card);
    });
    return request;
  }

  function getRedAbilityCardSprite(card) {
    const cell = cardCells[card];
    if (!cell) throw new Error(`No hay una celda asignada para la carta roja "${card}".`);
    return { cell, url: sheetUrl.href, columns, rows };
  }

  global.getBakuganRedAbilityCardNames = getRedAbilityCardNames;
  global.hasBakuganRedAbilityCard = hasRedAbilityCard;
  global.getBakuganRedAbilityCardImage = getRedAbilityCardImage;
  global.getBakuganRedAbilityCardSprite = getRedAbilityCardSprite;
  global.preloadBakuganRedAbilityCardSprites = loadSheet;
})(window);
