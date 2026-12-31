(function (global) {
  const columns = 10;
  const rows = 9;
  const scriptUrl = new URL(document.currentScript.src);
  const optimized = scriptUrl.searchParams.get('optimized') === '1';
  const cellWidth = optimized ? 96 : 525;
  const cellHeight = optimized ? 128 : 701;
  const outputWidth = optimized ? 96 : cellWidth;
  const outputHeight = optimized ? 128 : cellHeight;
  const outputFormat = optimized ? 'image/webp' : 'image/png';
  const sheetFile = optimized ? 'spritesheet_cartas_verdes_tier1_optimized.webp' : 'spritesheet_cartas_verdes_tier1.png';
  const sheetUrl = new URL(`../${sheetFile}`, scriptUrl.href);
  const cardCells = Object.freeze({
    "Anemoy\u2019s Call": 1,
    "Aquos": 2,
    "Balance Echo": 3,
    "Banish Trickery": 4,
    "Bee Striker": 5,
    "Blinding Reflection": 6,
    "Boil": 7,
    "Bright Earth": 8,
    "Bright Torch": 9,
    "Brilliant Night": 10,
    "Burning Assault": 11,
    "Chance Dragonoid": 12,
    "Chatty Clatter": 13,
    "Color Swap": 14,
    "Conform": 15,
    "Copper Risk": 16,
    "Copper Wish": 17,
    "Copy Cat": 18,
    "Counter Trap Alpha": 19,
    "Counter Trap Beta": 20,
    "Darkness to Victory": 21,
    "Darkus 2": 22,
    "Darkus": 23,
    "Double Switch": 24,
    "Dust Devil": 25,
    "Earth Shutdown": 26,
    "Earth-Power Boost": 27,
    "Fire Shutdown": 28,
    "Flowing Waters": 29,
    "Freeze Weave": 30,
    "Freezer": 31,
    "Golden Wish": 32,
    "Ground": 33,
    "Gun Lock": 34,
    "Haos": 35,
    "Hefestus\u2019 Call": 36,
    "Helios": 37,
    "Hercules": 38,
    "Hydro Typhoon": 39,
    "Ingram Beam": 40,
    "Lars Lion": 41,
    "Light Shutdown": 42,
    "Lumagrowl": 43,
    "Metal Scar": 44,
    "Mirror Element": 45,
    "Mystic Elico": 46,
    "Nada": 47,
    "Never Give Up!": 48,
    "Old Enemies": 49,
    "Posidon\u2019s Call": 50,
    "Power Card Alpha": 51,
    "Power Card Zeta": 52,
    "Preyas Switch": 53,
    "Pyrus 2": 54,
    "Pyrus": 55,
    "Seal a Evil": 56,
    "Second Best": 57,
    "See the Light": 58,
    "Shiny Devil": 59,
    "Siege Switch": 60,
    "Silver Wish": 61,
    "Solar Winds": 62,
    "Special Mirror": 63,
    "Spidero": 64,
    "Spiral Saucer": 65,
    "Stand Up!": 66,
    "Strong Winds Blow": 67,
    "Stug": 68,
    "Sub Terra 2": 69,
    "Sub Terra": 70,
    "Suction Surge": 71,
    "Sun-Power Boost": 72,
    "Tentaclear": 73,
    "The Right Tool for the Job": 74,
    "Thunder Wilda": 75,
    "Tigrerra": 76,
    "Toil": 77,
    "Touch with Fire": 78,
    "Turbine Dragonoid": 79,
    "Ultra Dragonoid Typhoon": 80,
    "Vendetta": 81,
    "Verias": 82,
    "Villains": 83,
    "Wash": 84,
    "Water Shutdown": 85,
    "Whiplash": 86,
    "Wind Shutdown": 87,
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
              reject(new Error('The Green Ability Card sprite sheet has unexpected dimensions.'));
              return;
            }
            resolve(image);
          }).catch(reject);
        };
        image.onerror = () => reject(new Error(`Failed to load ${sheetFile}.`));
        image.src = sheetUrl.href;
      });
      sheetRequest.catch(() => {
        sheetRequest = undefined;
      });
    }
    return sheetRequest;
  }

  function hasGreenAbilityCard(card) {
    return Object.prototype.hasOwnProperty.call(cardCells, card);
  }

  function getGreenAbilityCardNames() {
    return Object.keys(cardCells).sort((a, b) => a.localeCompare(b, 'en'));
  }

  function getGreenAbilityCardImage(card) {
    if (imageRequests.has(card)) return imageRequests.get(card);
    const cell = cardCells[card];
    if (!cell) return Promise.reject(new Error(`No sprite cell is assigned to the Green Ability Card "${card}".`));

    const request = (async () => {
      const sheet = await loadSheet();
      const column = (cell - 1) % columns;
      const row = Math.floor((cell - 1) / columns);
      const canvas = document.createElement('canvas');
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Could not prepare the Green Ability Card crop.');
      context.drawImage(sheet, column * cellWidth, row * cellHeight, cellWidth, cellHeight, 0, 0, outputWidth, outputHeight);
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(result => result ? resolve(result) : reject(new Error('Could not create the cropped Green Ability Card image.')), outputFormat, optimized ? 0.82 : undefined);
      });
      return { cell, url: URL.createObjectURL(blob) };
    })();

    imageRequests.set(card, request);
    request.catch(() => {
      if (imageRequests.get(card) === request) imageRequests.delete(card);
    });
    return request;
  }

  function getGreenAbilityCardSprite(card) {
    const cell = cardCells[card];
    if (!cell) throw new Error(`No sprite cell is assigned to the Green Ability Card "${card}".`);
    return { cell, url: sheetUrl.href, columns, rows };
  }

  global.getBakuganGreenAbilityCardNames = getGreenAbilityCardNames;
  global.hasBakuganGreenAbilityCard = hasGreenAbilityCard;
  global.getBakuganGreenAbilityCardImage = getGreenAbilityCardImage;
  global.getBakuganGreenAbilityCardSprite = getGreenAbilityCardSprite;
  global.preloadBakuganGreenAbilityCardSprites = loadSheet;
})(window);
