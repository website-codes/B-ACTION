(function (global) {
  const columns = 11;
  const rows = 10;
  const scriptUrl = new URL(document.currentScript.src);
  const optimized = scriptUrl.searchParams.get('optimized') === '1';
  const cellWidth = optimized ? 96 : 525;
  const cellHeight = optimized ? 128 : 701;
  const outputWidth = optimized ? 96 : cellWidth;
  const outputHeight = optimized ? 128 : cellHeight;
  const sheetFile = optimized ? 'spritesheet_cartas_oro_tier1_optimized.webp' : 'spritesheet_cartas_oro_tier1.png';
  const sheetUrl = new URL(`./${sheetFile}`, scriptUrl.href);
  if (optimized) sheetUrl.searchParams.set('v', 'portal-96-q76');
  const cardCells = Object.freeze({
  "Gargonoid": 47,
  "Manion": 70,
  "Mantris": 71,
  "Terrorclaw": 104,
  "Cycloid": 32,
  "Hynoid": 60,
  "Teamwork": 103,
  "Tuskor": 106,
  "Gorem": 51,
  "Card Force": 27,
  "Partners": 80,
  "Limulus": 66,
  "Ravenoid": 88,
  "Warius": 6,
  "Wormquake": 12,
  "Forest Fire": 43,
  "Lightning Storm": 65,
  "Monarus": 73,
  "Harpus": 53,
  "Fourtress": 44,
  "Sirenoid": 93,
  "Rattleoid": 87,
  "Lone Wolf": 68,
  "Ethereas": 40,
  "El Condor": 39,
  "Wavern": 9,
  "Exedra": 42,
  "Apollonir": 17,
  "Clayf": 29,
  "Oberus": 79,
  "Dust in the Wind": 38,
  "Windy Gate": 11,
  "Walled Gate": 5,
  "High Altitude Gate": 56,
  "Rock Storm Gate": 90,
  "Stinging Breeze": 98,
  "Scouted Lands": 91,
  "High Gate": 57,
  "Prism Gate": 82,
  "Bracing Gate": 22,
  "Sun Chains": 100,
  "Dark 30 Gate": 33,
  "Clay Gate": 28,
  "Shadows at Night": 92,
  "The Caves": 105,
  "Mystery Gate": 76,
  "Brick Gate": 23,
  "Vanishing Moon": 1,
  "Bumpy Road": 26,
  "Void and Earth": 3,
  "Stormy Weather": 99,
  "Sunny Day": 101,
  "Dust and Light": 37,
  "Nemus": 77,
  "Dragonoid": 35,
  "Percival": 81,
  "Ingram": 61,
  "Holding Power": 58,
  "Brontes": 24,
  "Proper Motivation": 83,
  "Glamour Gate": 50,
  "Dual Elfin": 36,
  "Hades": 52,
  "Mega Nemus": 72,
  "Cleansing Fire": 30,
  "Mudslide Nexus": 74,
  "Radiant Nexus": 86,
  "Hellstorm": 55,
  "Friendly Fire": 45,
  "Light in the Dark": 63,
  "Building Gate": 25,
  "Construction Gate": 31,
  "Lighting Field": 64,
  "Galeforce": 46,
  "Beneficial Wind": 20,
  "Starry Night": 97,
  "Viper Helios": 2,
  "Worn Stone": 13,
  "Rock Slide": 89,
  "Water Fall": 8,
  "Night Fall": 78,
  "Washback": 7,
  "Blowback": 21,
  "Alto Brontes": 16,
  "Evolve Fire!": 41,
  "Tyr Sixteen": 107,
  "Garvarion": 48,
  "Horus M": 59,
  "Quasar Machine": 84,
  "Myriad Hades": 75,
  "Atmos": 18,
  "Gate Mantha": 49,
  "Ultra Dragonoid": 108,
  "Avior": 19,
  "Snapzoid": 95,
  "Heated Fury": 54,
  "Darkened Fury": 34,
  "Akwimos": 15,
  "Lumino Dragonoid": 69,
  "Krakix": 62,
  "Quickened Fury": 85,
  "Linehalt": 67,
  "Slugger's Chance": 94,
  "West Wave": 10,
  "Void Ground": 4,
  "Under Current": 109,
  "Team Perfect Stand": 102,
  "Zak! Zak! Zak!": 14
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
              reject(new Error('El spritesheet de cartas oro no tiene las dimensiones esperadas.'));
              return;
            }
            resolve(image);
          }).catch(reject);
        };
        image.onerror = () => reject(new Error(`No se pudo cargar ${sheetFile}.`));
        image.src = sheetUrl.href;
      });
      sheetRequest.catch(() => { sheetRequest = undefined; });
    }
    return sheetRequest;
  }

  function getGoldPortalCardImage(card) {
    if (imageRequests.has(card)) return imageRequests.get(card);
    const cell = cardCells[card];
    if (!cell) return Promise.reject(new Error(`No hay una celda asignada para la carta oro \"${card}\".`));

    const request = (async () => {
      const sheet = await loadSheet();
      const column = (cell - 1) % columns;
      const row = Math.floor((cell - 1) / columns);
      const canvas = document.createElement('canvas');
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No se pudo preparar el recorte de la carta oro.');

      context.drawImage(sheet, column * cellWidth, row * cellHeight, cellWidth, cellHeight, 0, 0, outputWidth, outputHeight);
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(result => {
          if (result) resolve(result);
          else reject(new Error('No se pudo crear la imagen recortada de la carta oro.'));
        }, 'image/png');
      });
      return { cell, url: URL.createObjectURL(blob) };
    })();
    imageRequests.set(card, request);
    request.catch(() => { if (imageRequests.get(card) === request) imageRequests.delete(card); });
    return request;
  }

  function getGoldPortalCardSprite(card) {
    const cell = cardCells[card];
    if (!cell) throw new Error(`No hay una celda asignada para la carta oro "${card}".`);
    return { cell, url: sheetUrl.href, columns, rows };
  }

  function preloadGoldPortalCardSprites() {
    return loadSheet();
  }

  global.getGoldPortalCardImage = getGoldPortalCardImage;
  global.getGoldPortalCardSprite = getGoldPortalCardSprite;
  global.preloadGoldPortalCardSprites = preloadGoldPortalCardSprites;
})(window);
