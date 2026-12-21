(function (global) {
  const columns = 11;
  const rows = 10;
  const scriptUrl = new URL(document.currentScript.src);
  const optimized = scriptUrl.searchParams.get('optimized') === '1';
  const cellWidth = optimized ? 96 : 525;
  const cellHeight = optimized ? 128 : 701;
  const outputWidth = optimized ? 96 : cellWidth;
  const outputHeight = optimized ? 128 : cellHeight;
  const sheetFile = optimized ? 'spritesheet_cartas_bronce_tier1_optimized.webp' : 'spritesheet_cartas_bronce_tier1.png';
  const sheetUrl = new URL(`./${sheetFile}`, scriptUrl.href);
  if (optimized) sheetUrl.searchParams.set('v', 'portal-96-q76');
  const cardCells = Object.freeze({
    'Catch-Up': 21,
    'G-Power Exchange': 48,
    'Bakugan Swap': 11,
    'Card Force': 20,
    'Pounce': 75,
    'Drag': 29,
    'Lockdown': 58,
    'Earth, Wind & Fire': 33,
    'River Styx': 81,
    'G-Power Swap': 49,
    'Lift': 56,
    'Drain Power': 32,
    'Special Help': 87,
    'Sting': 89,
    'Magma Fields': 62,
    'Chasing Ground': 22,
    'Blurred Heat': 16,
    'Windswept Caverns': 6,
    'Naga': 70,
    'Mana Surge': 63,
    'Partial Eclipse': 72,
    'Darkness Gate': 28,
    'Gate of Swollen Eyes': 47,
    'Blindfold Gate': 13,
    'Searing Dawn': 84,
    'Dark Dream Gate': 26,
    'Pool of Dreams': 74,
    'Blackness Gate': 12,
    'Shimmering Gate': 85,
    'Empty Gate': 34,
    'Slippery Gate': 86,
    'Warm Gate': 1,
    'Yellow Gate': 8,
    'Fiery Sunset': 38,
    'Stars and Planets': 88,
    'Fire Swamp Gate': 41,
    'Rous Gate': 83,
    'Eye of the Storm': 35,
    'Tidal Surge': 93,
    'Prism Lake': 77,
    'Muggy Night': 69,
    'Low Point Ridge': 59,
    'Blue Flame': 15,
    'Windy Beach': 7,
    'Open Field': 71,
    'Field of Flames': 37,
    'Field of Dread': 36,
    'Resupply': 80,
    'River Valley': 82,
    'High Ground': 54,
    'Mirror Gate': 65,
    'Prism Gate': 76,
    'Trap Door': 96,
    'Cheering Section': 23,
    'Anger Rooms': 78,
    'Tri-Color Power': 101,
    'Tri-Color Boost': 98,
    "Fury's Gate": 46,
    'Building Blocks': 19,
    'Altair': 9,
    'Tri-Color Fist': 100,
    'Tri-Color Boot': 99,
    'Hate Gate': 51,
    'Mixing Bowl': 66,
    'Swirling Desert': 91,
    'Green Drain': 50,
    'Red Drain': 79,
    'Blue Drain': 14,
    "Anger's Gate": 10,
    'Crelos': 24,
    'Flux Chamber': 44,
    'Haunted Castle': 52,
    'Dragonoid Nexus': 30,
    'Metal Powered Suit': 64,
    'Fire Reflection': 40,
    'Poison Ground': 73,
    "Strikeflier's Trick": 90,
    'Dark Reflection': 25,
    "Lumagrowl's Trick": 60,
    'Transfer Air': 95,
    'Bridge of Light': 17,
    'Hazard Field': 53,
    'Moll Field': 67,
    'Techtonics': 92,
    'Forth and Back': 45,
    'Trap Void': 97,
    'Fire Switch': 42,
    'Flee': 43,
    'Light Side': 57,
    'Dark Side': 27,
    'Titanium Field': 94,
    'Water Switch': 3,
    'Fire Lion': 39,
    'Water Side': 2,
    'Land Switch': 55,
    'Bright Switch': 18,
    'Wind Switch': 5,
    'Wind Side': 4,
    'Mountain Side': 68,
    'Lure of Fire': 61,
    'Drain Color': 31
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
              reject(new Error('El spritesheet de cartas bronce no tiene las dimensiones esperadas.'));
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

  function getBronzePortalCardImage(card) {
    if (imageRequests.has(card)) return imageRequests.get(card);
    const cell = cardCells[card];
    if (!cell) return Promise.reject(new Error(`No hay una celda asignada para la carta bronce "${card}".`));

    const request = (async () => {
      const sheet = await loadSheet();
      const column = (cell - 1) % columns;
      const row = Math.floor((cell - 1) / columns);
      const canvas = document.createElement('canvas');
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No se pudo preparar el recorte de la carta bronce.');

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
          else reject(new Error('No se pudo crear la imagen recortada de la carta bronce.'));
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

  function getBronzePortalCardSprite(card) {
    const cell = cardCells[card];
    if (!cell) throw new Error(`No hay una celda asignada para la carta bronce "${card}".`);
    return { cell, url: sheetUrl.href, columns, rows };
  }

  function preloadBronzePortalCardSprites() {
    return loadSheet();
  }

  global.getBronzePortalCardImage = getBronzePortalCardImage;
  global.getBronzePortalCardSprite = getBronzePortalCardSprite;
  global.preloadBronzePortalCardSprites = preloadBronzePortalCardSprites;
})(window);
