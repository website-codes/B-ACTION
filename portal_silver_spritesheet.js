(function (global) {
  const columns = 13;
  const rows = 12;
  const scriptUrl = new URL(document.currentScript.src);
  const optimized = scriptUrl.searchParams.get('optimized') === '1';
  const cellWidth = optimized ? 96 : 525;
  const cellHeight = optimized ? 128 : 701;
  const outputWidth = optimized ? 96 : cellWidth;
  const outputHeight = optimized ? 128 : cellHeight;
  const sheetFile = optimized ? 'spritesheet_cartas_plata_tier1_optimized.webp' : 'spritesheet_cartas_plata_tier1.png';
  const sheetUrl = new URL(`./${sheetFile}`, scriptUrl.href);
  if (optimized) sheetUrl.searchParams.set('v', 'portal-96-q76');
  const cardCells = Object.freeze({
  "Fire Pit": 41,
  "Muddy Ground": 74,
  "Light Burst": 69,
  "Tsunami": 129,
  "Dusk": 36,
  "High Energy": 62,
  "Tornado Alley": 121,
  "Whirlpool (Cangrejo herradura)": 3,
  "Earthen Mound": 37,
  "Elevated Field": 39,
  "Force Wind": 46,
  "Low Energy": 71,
  "Sand Storm": 90,
  "Haunted Night": 60,
  "Sunrise": 114,
  "Volcanic Lake": 133,
  "Aquos Vortex": 10,
  "Powder Keg": 81,
  "Heavy Surf": 61,
  "The Cliffs": 116,
  "Vacuum": 131,
  "Pit Dweller": 79,
  "Nightmare": 75,
  "The Spires": 117,
  "Spitting Fire": 101,
  "Earthen Wave": 38,
  "Black Hole": 17,
  "Wind Farm": 4,
  "Whirlpool (Preyas)": 2,
  "Fields of Lava": 40,
  "Blue Sky": 18,
  "Volcanic Island": 132,
  "Gate of Fire": 50,
  "Gate of Wind": 53,
  "Gate of Doom": 48,
  "Triangle Gate": 128,
  "Gate of Light": 51,
  "Gate of Earth": 49,
  "River Gate": 87,
  "Three Gate": 119,
  "Torch Gate": 120,
  "Geyser Gate": 55,
  "Flares": 45,
  "Deep Lake Gate": 30,
  "Burning Sea Gate": 20,
  "Sunburn Gate": 112,
  "Red Soil": 83,
  "Dirty Flames": 34,
  "Turn Up the Heat": 130,
  "Buried Vault": 19,
  "Lava Flow": 68,
  "Hot Rocks": 64,
  "Flame Portal": 44,
  "Cavern Portal": 22,
  "Light Portal": 70,
  "Wind Portal": 5,
  "Atlantic Arena": 12,
  "Shadow Arena": 94,
  "Flame Arena": 43,
  "Sun Arena": 111,
  "High Flying Gate": 63,
  "Swimmers Gate": 115,
  "Cloud Burst": 25,
  "Ripples and Waves": 86,
  "Kite Flying Gate": 67,
  "Splash Gate": 102,
  "Ashen Gate": 11,
  "Summer Gate": 110,
  "Spark and Cinder": 100,
  "Water Gate": 151,
  "Autumn Gate": 13,
  "Mud and Sprinkle": 73,
  "Gloomy Gate": 57,
  "Tidal Breeze": 118,
  "Baked Soil": 14,
  "Reflection Gate": 85,
  "Deep Tan": 32,
  "Moonburn": 72,
  "Ocean Spray": 76,
  "Deep Well": 33,
  "Clean Woods": 23,
  "Clear River": 24,
  "Sunny Plains": 113,
  "Warming Trends": 150,
  "Deep Cave": 29,
  "Deep Roots": 31,
  "Half Moon": 59,
  "Steam Gate": 104,
  "Impact Site": 65,
  "Stone Wing Gate": 109,
  "Gate of Rays": 52,
  "Baxter Sea": 15,
  "Carpus Crypt": 21,
  "Gatecrash": 54,
  "Sacra Raga": 89,
  "Abbot's Cavern": 8,
  "Whiplash": 1,
  "Gloomicron": 56,
  "VR Arena #1": 134,
  "VR Arena #2": 135,
  "VR Arena #3": 136,
  "VR Arena #4": 137,
  "Weak Wind": 152,
  "Dull Flame": 35,
  "Fire Swamp": 42,
  "Windy Sunrise": 6,
  "Rainy Sunset": 82,
  "Steady Land": 103,
  "Point of Light": 80,
  "Once Mainland": 77,
  "VR Arena #5": 138,
  "VR Arena #6": 139,
  "VR Arena #7": 140,
  "VR Arena #8": 141,
  "Pebbles": 78,
  "Small Wave": 99,
  "VR Arena #9": 142,
  "VR Arena #10": 143,
  "VR Arena #11": 144,
  "Short Shadow": 95,
  "Redirect": 84,
  "VR Arena #13": 145,
  "VR Arena #14": 146,
  "VR Arena #15": 147,
  "VR Arena #16": 148,
  "About Face": 9,
  "Shades of Gray": 93,
  "Small Quake": 98,
  "Small Gust": 97,
  "Seashore": 92,
  "Great Hall": 58,
  "Tourney Field 1": 122,
  "Tourney Field 2": 123,
  "Front Burner": 47,
  "Tourney Field 3": 124,
  "Tourney Field 4": 125,
  "Tourney Field 5": 126,
  "Tourney Field 6": 127,
  "Steam Tower": 105,
  "Dawn Tower": 28,
  "Stone Tower": 108,
  "Steep Climb": 106,
  "Joyous Noise": 66,
  "Screetch": 91,
  "Wail": 149,
  "Bells": 16,
  "Steep Dissent": 107,
  "A War Cry": 7,
  "Dark Zone": 27,
  "Dark Curtain": 26,
  "Silver Dragon Battle!": 96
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
              reject(new Error('El spritesheet de cartas plata no tiene las dimensiones esperadas.'));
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

  function getSilverPortalCardImage(card) {
    if (imageRequests.has(card)) return imageRequests.get(card);
    const cell = cardCells[card];
    if (!cell) return Promise.reject(new Error(`No hay una celda asignada para la carta plata \"${card}\".`));

    const request = (async () => {
      const sheet = await loadSheet();
      const column = (cell - 1) % columns;
      const row = Math.floor((cell - 1) / columns);
      const canvas = document.createElement('canvas');
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No se pudo preparar el recorte de la carta plata.');

      context.drawImage(sheet, column * cellWidth, row * cellHeight, cellWidth, cellHeight, 0, 0, outputWidth, outputHeight);
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(result => {
          if (result) resolve(result);
          else reject(new Error('No se pudo crear la imagen recortada de la carta plata.'));
        }, 'image/png');
      });
      return { cell, url: URL.createObjectURL(blob) };
    })();

    imageRequests.set(card, request);
    request.catch(() => {
      if (imageRequests.get(card) === request) imageRequests.delete(card);
    });
    return request;
  }

  function getSilverPortalCardSprite(card) {
    const cell = cardCells[card];
    if (!cell) throw new Error(`No hay una celda asignada para la carta plata "${card}".`);
    return { cell, url: sheetUrl.href, columns, rows };
  }

  function preloadSilverPortalCardSprites() {
    return loadSheet();
  }

  global.getSilverPortalCardImage = getSilverPortalCardImage;
  global.getSilverPortalCardSprite = getSilverPortalCardSprite;
  global.preloadSilverPortalCardSprites = preloadSilverPortalCardSprites;
})(window);
