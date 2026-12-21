(function (global) {
  const imageRequests = new Map();
  const battleImageRequests = new Map();
  const abilityImageRequests = new Map();
  const originalSheetRequests = new Map();
  const scriptUrl = new URL(document.currentScript.src);
  const imageLoaders = {
    bronze: {
      getImage: global.getBronzePortalCardImage,
      getSprite: global.getBronzePortalCardSprite,
      preload: global.preloadBronzePortalCardSprites,
      sheet: 'spritesheet_cartas_bronce_tier1.png'
    },
    silver: {
      getImage: global.getSilverPortalCardImage,
      getSprite: global.getSilverPortalCardSprite,
      preload: global.preloadSilverPortalCardSprites,
      sheet: 'spritesheet_cartas_plata_tier1.png'
    },
    gold: {
      getImage: global.getGoldPortalCardImage,
      getSprite: global.getGoldPortalCardSprite,
      preload: global.preloadGoldPortalCardSprites,
      sheet: 'spritesheet_cartas_oro_tier1.png'
    }
  };

  function findBakuganPortalCardImage(card, color) {
    const cacheKey = `${color}:${card.toLocaleLowerCase('en')}`;
    if (imageRequests.has(cacheKey)) return imageRequests.get(cacheKey);

    const loader = imageLoaders[color];
    if (!loader) return Promise.reject(new Error(`Color de carta Portal no válido: ${color}.`));
    const request = loader.getImage(card).then(({ cell, url }) => ({
      title: `${loader.sheet} (celda ${cell})`,
      url
    }));
    imageRequests.set(cacheKey, request);
    request.catch(() => imageRequests.delete(cacheKey));
    return request;
  }

  function loadOriginalPortalSheet(sheetFile) {
    if (originalSheetRequests.has(sheetFile)) return originalSheetRequests.get(sheetFile);
    const image = new Image();
    const request = new Promise((resolve, reject) => {
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`No se pudo cargar ${sheetFile}.`));
      image.src = new URL(`./${sheetFile}`, scriptUrl.href).href;
    });
    originalSheetRequests.set(sheetFile, request);
    request.then(
      () => {
        if (originalSheetRequests.get(sheetFile) === request) originalSheetRequests.delete(sheetFile);
      },
      () => {
        if (originalSheetRequests.get(sheetFile) === request) originalSheetRequests.delete(sheetFile);
      }
    );
    return request;
  }

  function findBakuganPortalBattleCardImage(card, color) {
    const cacheKey = `${color}:${card.toLocaleLowerCase('en')}`;
    if (battleImageRequests.has(cacheKey)) return battleImageRequests.get(cacheKey);

    const loader = imageLoaders[color];
    if (!loader) return Promise.reject(new Error(`Color de carta Portal no válido: ${color}.`));
    const request = (async () => {
      const { cell, columns, rows } = loader.getSprite(card);
      const sheet = await loadOriginalPortalSheet(loader.sheet);
      const cellWidth = sheet.naturalWidth / columns;
      const cellHeight = sheet.naturalHeight / rows;
      const outputWidth = Math.round(cellWidth);
      const outputHeight = Math.round(cellHeight);
      const column = (cell - 1) % columns;
      const row = Math.floor((cell - 1) / columns);
      const canvas = document.createElement('canvas');
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No se pudo preparar el recorte Portal para la batalla.');
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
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
          else reject(new Error('No se pudo crear el recorte Portal para la batalla.'));
        }, 'image/png');
      });
      return {
        title: `${loader.sheet} (celda ${cell}, tamaño original)`,
        url: URL.createObjectURL(blob),
        width: outputWidth,
        height: outputHeight
      };
    })();
    battleImageRequests.set(cacheKey, request);
    request.catch(() => {
      if (battleImageRequests.get(cacheKey) === request) battleImageRequests.delete(cacheKey);
    });
    return request;
  }

  function findBakuganPortalCardSprite(card, color) {
    if (color === 'red') return global.getBakuganRedAbilityCardSprite(card);
    const loader = imageLoaders[color];
    if (!loader) throw new Error(`Color de carta Portal no válido: ${color}.`);
    return loader.getSprite(card);
  }

  function preloadBakuganPortalCardSprites() {
    return Promise.all(Object.values(imageLoaders).map(loader => loader.preload()));
  }

  function normalizeAbilityCardName(name) {
    return String(name || '')
      .toLocaleLowerCase('en')
      .replace(/[’‘]/g, "'")
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  async function findWikiAbilityCardImage(card, color) {
    const templateName = { red: 'RAC', green: 'GAC', blue: 'BAC' }[color];
    if (!templateName) throw new Error(`Color de carta de Habilidad no válido: ${color}.`);

    const searchNames = [...new Set([card, card.replace(/[’‘]/g, "'")])];
    for (const searchName of searchNames) {
      const searchEndpoint = new URL('https://bakugan.fandom.com/api.php');
      searchEndpoint.search = new URLSearchParams({
        action: 'query',
        list: 'search',
        srsearch: searchName,
        srnamespace: '0',
        srlimit: '20',
        format: 'json',
        origin: '*'
      });
      const searchResponse = await fetch(searchEndpoint);
      if (!searchResponse.ok) throw new Error(`Bakugan Wiki respondió ${searchResponse.status}.`);
      const searchData = await searchResponse.json();
      if (searchData.error) throw new Error(searchData.error.info || 'No se pudo buscar la carta de Habilidad.');

      const candidates = [...(searchData.query?.search || [])]
        .filter(page => normalizeAbilityCardName(page.title.split(' (')[0]) === normalizeAbilityCardName(searchName));
      for (const page of candidates) {
        const parseEndpoint = new URL('https://bakugan.fandom.com/api.php');
        parseEndpoint.search = new URLSearchParams({
          action: 'parse',
          page: page.title,
          prop: 'wikitext',
          format: 'json',
          origin: '*'
        });
        const parseResponse = await fetch(parseEndpoint);
        if (!parseResponse.ok) throw new Error(`Bakugan Wiki respondió ${parseResponse.status}.`);
        const parsed = await parseResponse.json();
        if (parsed.error) throw new Error(parsed.error.info || 'No se pudieron leer los datos de la carta.');

        const wikitext = parsed.parse?.wikitext?.['*'] || '';
        const template = wikitext.match(new RegExp(`\\{\\{\\s*${templateName}\\b([\\s\\S]*?)\\}\\}`, 'i'));
        if (!template) continue;

        const fields = {};
        const fieldPattern = /\|\s*([^=\r\n|]+?)\s*=\s*([\s\S]*?)(?=\|\s*[^=\r\n|]+?\s*=|\s*$)/g;
        let fieldMatch;
        while ((fieldMatch = fieldPattern.exec(template[1])) !== null) {
          fields[fieldMatch[1].trim().toLowerCase()] = fieldMatch[2].trim();
        }
        const imageFile = fields.image?.match(/\[\[(?:File|Image):([^|\]]+)/i)?.[1]?.trim();
        if (!imageFile) continue;

        const imageEndpoint = new URL('https://bakugan.fandom.com/api.php');
        imageEndpoint.search = new URLSearchParams({
          action: 'query',
          titles: `File:${imageFile}`,
          prop: 'imageinfo',
          iiprop: 'url',
          format: 'json',
          origin: '*'
        });
        const imageResponse = await fetch(imageEndpoint);
        if (!imageResponse.ok) throw new Error(`Bakugan Wiki respondió ${imageResponse.status}.`);
        const imageData = await imageResponse.json();
        if (imageData.error) throw new Error(imageData.error.info || 'No se pudo cargar el arte de la carta.');
        const url = Object.values(imageData.query?.pages || {})[0]?.imageinfo?.[0]?.url;
        if (url) return { title: `File:${imageFile}`, url };
      }
    }
    return null;
  }

  function findBakuganAbilityCardImage(card, color) {
    const cacheKey = `${color}:${normalizeAbilityCardName(card)}`;
    if (abilityImageRequests.has(cacheKey)) return abilityImageRequests.get(cacheKey);

    const request = (async () => {
      if (color === 'red' && global.hasBakuganRedAbilityCard(card)) {
        const { cell, url } = await global.getBakuganRedAbilityCardImage(card);
        return { title: `spritesheet_cartas_rojas_tier1.png (celda ${cell})`, url };
      }
      if (color === 'blue' && typeof global.hasBakuganBlueAbilityCard === 'function' && global.hasBakuganBlueAbilityCard(card)) {
        const { cell, url } = await global.getBakuganBlueAbilityCardImage(card);
        return { title: `spritesheet_cartas_azules_tier1.png (celda ${cell})`, url };
      }
      if (color === 'green' && typeof global.hasBakuganGreenAbilityCard === 'function' && global.hasBakuganGreenAbilityCard(card)) {
        const { cell, url } = await global.getBakuganGreenAbilityCardImage(card);
        return { title: `spritesheet_cartas_verdes_tier1.png (celda ${cell})`, url };
      }
      return findWikiAbilityCardImage(card, color);
    })();
    abilityImageRequests.set(cacheKey, request);
    request.catch(() => abilityImageRequests.delete(cacheKey));
    return request;
  }

  global.findBakuganPortalCardImage = findBakuganPortalCardImage;
  global.findBakuganPortalBattleCardImage = findBakuganPortalBattleCardImage;
  global.findBakuganPortalCardSprite = findBakuganPortalCardSprite;
  global.preloadBakuganPortalCardSprites = preloadBakuganPortalCardSprites;
  global.findBakuganAbilityCardImage = findBakuganAbilityCardImage;
})(window);
