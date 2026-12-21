(() => {
  const translations = {
    "B-action!": "B-action!",
    "Peleadores de Arena": "Arena Fighters",
    "Jugar": "Play",
    "Crear equipo": "Create Team",
    "English": "English",
    "(Cambiar de idioma)": "(Change language)",
    "Elige tus Bakugan": "Choose Your Bakugan",
    "Selecciona exactamente 3 Bakugan y un atributo para cada uno.": "Select exactly 3 Bakugan and one attribute for each.",
    "Las imágenes se cargan localmente desde los spritesheets transparentes.": "Images are loaded locally from the transparent spritesheets.",
    "Bakugan disponibles": "Available Bakugan",
    "Buscar Bakugan...": "Search Bakugan...",
    "Elige exactamente 3 Bakugan para continuar.": "Choose exactly 3 Bakugan to continue.",
    "Volver al inicio": "Back to Start",
    "Continuar con Trampas Bakugan": "Continue with Bakugan Traps",
    "Elige tu Trampa Bakugan": "Choose Your Bakugan Trap",
    "Trampa Bakugan": "Bakugan Trap",
    "Continuar con cartas Portal": "Continue with Portal Cards",
    "Elige tus cartas": "Choose Your Cards",
    "Continuar con Cartas de Habilidad": "Continue with Ability Cards",
    "Revisa tus Bakugan, tu Trampa Bakugan y tus cartas.": "Review your Bakugan, Bakugan Trap, and cards.",
    "Bakugan": "Bakugan",
    "Cartas Portal": "Portal Cards",
    "Cartas de Habilidad": "Ability Cards",
    "Rojas": "Red",
    "Verdes": "Green",
    "Azules (Grises)": "Blue (Gray)",
    "Volver a Cartas de Habilidad": "Back to Ability Cards",
    "Descargar equipo JSON": "Download Team JSON",
    "Descargar equipo": "Download Team",
    "Continuar y revisar equipo": "Continue and Review Team"
  };

  function translateTextNodes(root = document.body) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const text = node.textContent.trim();
      if (translations[text]) node.textContent = node.textContent.replace(text, translations[text]);
    }
  }

  document.documentElement.lang = "en";
  document.title = "B-action! — Create Team";
  translateTextNodes();

  const observer = new MutationObserver(() => translateTextNodes());
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });

  const playButton = document.querySelector("#start-button");
  if (playButton) playButton.addEventListener("click", () => {
    window.location.href = "../EN_batalla_de_arena/index.html";
  });

  const createTeamButton = document.querySelector("#create-team-button");
  if (createTeamButton) createTeamButton.textContent = "Create Team";
})();
