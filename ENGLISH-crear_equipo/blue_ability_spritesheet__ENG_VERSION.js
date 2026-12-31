(function (global) {
  const columns = 13;
  const rows = 13;
  const scriptUrl = new URL(document.currentScript.src);
  const optimized = scriptUrl.searchParams.get('optimized') === '1';
  const cellWidth = optimized ? 96 : 525;
  const cellHeight = optimized ? 128 : 701;
  const outputWidth = optimized ? 96 : cellWidth;
  const outputHeight = optimized ? 128 : cellHeight;
  const outputFormat = optimized ? 'image/webp' : 'image/png';
  const sheetFile = optimized ? 'spritesheet_cartas_azules_tier1_optimized.webp' : 'spritesheet_cartas_azules_tier1.png';
  const sheetUrl = new URL(`../${sheetFile}`, scriptUrl.href);
  const legacyAliases = new Set(["Gus\u2019s Guns"]);
  const cardCells = Object.freeze({
    "Air Force": 1,
    "Alice\u2019s Surprise": 2,
    "Ambush Power": 3,
    "Amplify Power": 4,
    "Bathed in Light": 5,
    "Big Brawl": 6,
    "Big Switch": 7,
    "Blaze": 8,
    "Boost All": 9,
    "Bright Eyes": 10,
    "Bright Light": 11,
    "Bronz Launcher": 12,
    "Bronze Boost": 13,
    "Brushfire": 14,
    "Burning Sands": 15,
    "Char the Earth": 16,
    "Circle of Fire": 17,
    "Clean House": 18,
    "Cobrakus": 19,
    "Color Shift": 20,
    "Colorstorm": 21,
    "Companion Ace": 22,
    "Conquering Power Battle": 23,
    "Copper Boost": 24,
    "Copper Launcher": 25,
    "Cycloid Rescue": 26,
    "Cyclone Percival": 27,
    "Dark Growth": 28,
    "Dark Help": 29,
    "Dark Hole": 30,
    "Dark Stomp": 31,
    "Darkfire Color Shift": 32,
    "Dark-Power Boost": 33,
    "Dharak Power": 34,
    "Distracting Friend": 35,
    "Dragonoid Charge": 36,
    "Dragonoid Power": 37,
    "Dragonoid Scream": 38,
    "Dragonoid Vortex": 39,
    "Dusty Sparkle": 40,
    "Earth Help": 41,
    "Earth Stomp": 42,
    "Element Crash Aqua": 43,
    "Element Crash Dark-On": 44,
    "Element Crash Nova": 45,
    "Element Crash Subterra": 46,
    "Elico Pop": 47,
    "Evil Break Condition": 48,
    "Falare Metal Cross": 49,
    "Falconeer Scream": 50,
    "Fire Help": 51,
    "Fire-Power Boost": 52,
    "Flash Ingram": 53,
    "Flash": 54,
    "Get It Right Next Time": 55,
    "Golden Boost": 56,
    "Golden Launcher": 57,
    "Gorem Recharge": 58,
    "G-Power Bonus": 59,
    "G-Power Boost": 60,
    "G-Power Bump": 61,
    "G-Power Increase": 62,
    "G-Power Lift": 63,
    "G-Power Surge": 64,
    "G-Power Up": 65,
    "G-Power Up (variante 2)": 66,
    "Graveyard Candle": 67,
    "Graveyard Fire": 68,
    "Graveyard Howl": 69,
    "Gren Metal Cross": 70,
    "Griffon Scream": 71,
    "Gus\u2019s Guts": 72,
    "Hades Vortex": 73,
    "Hal-G\u2019s Surprise": 74,
    "Heavy Water": 75,
    "Helios": 76,
    "Home Advantage": 77,
    "Horus Bind NOW!": 78,
    "Hot Wind": 79,
    "Hunch": 80,
    "Hydranoid Scream": 81,
    "Ice Flame": 82,
    "Ice Out": 83,
    "Iron Dragonoid": 84,
    "Julie\u2019s Charge": 85,
    "Keel Mermaid": 86,
    "Klawgor": 87,
    "Landmine Pyro": 88,
    "Late Surge": 89,
    "Leefram": 90,
    "Legends of Earth": 91,
    "Legends of Light": 92,
    "Legends of Water": 93,
    "Legends of Wind": 94,
    "Light Help": 95,
    "Lightning Berserker": 96,
    "Lightwind Color Shift": 97,
    "Masquerade Charge": 98,
    "Mega Impact": 99,
    "Merlix": 100,
    "Meta Dragonoid": 101,
    "Moonlit Monarus": 102,
    "Mutant Elfin": 103,
    "Naga Rundown": 104,
    "Night Help": 105,
    "Oberon Rescue": 106,
    "Opposite Crush": 107,
    "Orbit Helios": 108,
    "Percival Vortex": 109,
    "P.I.P.": 110,
    "Pip": 111,
    "Pit Fight": 112,
    "Powder Keg": 113,
    "Power from Darkness": 114,
    "Power Triangle": 115,
    "Predictable Opponent": 116,
    "Pushing Wind": 117,
    "Quick Boost": 118,
    "Quick Climb": 119,
    "Quick Glare": 120,
    "Quick Jump": 121,
    "Quick Power Up": 122,
    "Random Light": 123,
    "Reaper Burndown": 124,
    "Rising Tide": 125,
    "Scraper": 126,
    "Shade": 127,
    "Similar Crush": 128,
    "Sky & Gaia Dragonoid": 129,
    "Skyress Charge": 130,
    "Sneak": 131,
    "Soil Help": 132,
    "Sparks": 133,
    "Sparks (variante 2)": 134,
    "Special Boost": 135,
    "Special Boost (variante 2)": 136,
    "Special Crush": 137,
    "Step-Up G-Power": 138,
    "Summon Wave": 139,
    "Teamwork Aquos": 140,
    "Teamwork Haos": 141,
    "Teamwork Ventus": 142,
    "The Glow": 143,
    "The Gust": 144,
    "The Shadow": 145,
    "Thundercrack": 146,
    "Timber Berserker": 147,
    "Trap Slam": 148,
    "Trap Squash": 149,
    "Trap Squeeze": 150,
    "Triangle of Power": 151,
    "Turn Around": 152,
    "Updraft": 153,
    "Ventus Scream": 154,
    "Water Gun": 155,
    "Water Help": 156,
    "Water Order": 157,
    "Water Stomp": 158,
    "Water-Power Boost": 159,
    "Wind Help": 160,
    "Wind-Power Boost": 161,
    "Wind-Power Boost (variante 2)": 162,
    "Gus\u2019s Guns": 72,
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
              reject(new Error('The Blue Ability Card sprite sheet has unexpected dimensions.'));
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

  function hasBlueAbilityCard(card) {
    return Object.prototype.hasOwnProperty.call(cardCells, card);
  }

  function getBlueAbilityCardNames() {
    return Object.keys(cardCells)
      .filter(card => !legacyAliases.has(card))
      .sort((a, b) => a.localeCompare(b, 'en'));
  }

  function getBlueAbilityCardImage(card) {
    if (imageRequests.has(card)) return imageRequests.get(card);
    const cell = cardCells[card];
    if (!cell) return Promise.reject(new Error(`No sprite cell is assigned to the Blue Ability Card "${card}".`));

    const request = (async () => {
      const sheet = await loadSheet();
      const column = (cell - 1) % columns;
      const row = Math.floor((cell - 1) / columns);
      const canvas = document.createElement('canvas');
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Could not prepare the Blue Ability Card crop.');
      context.drawImage(sheet, column * cellWidth, row * cellHeight, cellWidth, cellHeight, 0, 0, outputWidth, outputHeight);
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(result => result ? resolve(result) : reject(new Error('Could not create the cropped Blue Ability Card image.')), outputFormat, optimized ? 0.82 : undefined);
      });
      return { cell, url: URL.createObjectURL(blob) };
    })();

    imageRequests.set(card, request);
    request.catch(() => {
      if (imageRequests.get(card) === request) imageRequests.delete(card);
    });
    return request;
  }

  function getBlueAbilityCardSprite(card) {
    const cell = cardCells[card];
    if (!cell) throw new Error(`No sprite cell is assigned to the Blue Ability Card "${card}".`);
    return { cell, url: sheetUrl.href, columns, rows };
  }

  global.getBakuganBlueAbilityCardNames = getBlueAbilityCardNames;
  global.hasBakuganBlueAbilityCard = hasBlueAbilityCard;
  global.getBakuganBlueAbilityCardImage = getBlueAbilityCardImage;
  global.getBakuganBlueAbilityCardSprite = getBlueAbilityCardSprite;
  global.preloadBakuganBlueAbilityCardSprites = loadSheet;
})(window);
