(() => {
  const translations = {
    "PUNTOS": "SCORE",
    "RIVAL": "RIVAL",
    "ESTADO DE LA PARTIDA": "MATCH STATUS",
    "Preparado": "Ready",
    "Desafío Bakugan": "Bakugan Challenge",
    "Inicia el combate y observa la presentación de la arena.": "Start the battle and watch the arena presentation.",
    "Revisar cartas en campo": "Review Cards in Field",
    "FUERZA DE LANZAMIENTO": "LAUNCH POWER",
    "Mantén pulsado y suelta para lanzar": "Hold and release to launch",
    "BRAWL!": "BRAWL!",
    "DESAFÍO BAKUGAN": "BAKUGAN CHALLENGE",
    "¡Prepárate para el Brawl!": "Get Ready for the Brawl!",
    "Importa tu equipo desde el JSON descargado en el configurador. También se carga automáticamente el equipo de prueba del proyecto.": "Import your team from the JSON downloaded in the team configurator. The project test team is also loaded automatically.",
    "Elegir archivo de equipo JSON": "Choose Team JSON File",
    "Cargando equipo de prueba…": "Loading test team…",
    "INICIAR BRAWL": "START BRAWL",
    "TU TURNO": "YOUR TURN",
    "CARTA PORTAL": "GATE CARD",
    "Cerrar detalles de la carta": "Close Card Details",
    "CARTAS DE HABILIDAD": "ABILITY CARDS",
    "Selecciona cartas de habilidad": "Choose Ability Cards",
    "Confirmar": "Confirm",
    "Cancelar": "Cancel",
    "Continuar": "Continue",
    "Continuar con el juego": "Continue the Game",
    "Anterior": "Previous",
    "Siguiente": "Next",
    "RESULTADO": "RESULT",
    "¡Victoria!": "Victory!",
    "Derrota": "Defeat",
    "Empate": "Tie",
    "VOLVER A JUGAR": "PLAY AGAIN"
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
  document.title = "Bakugan 3D — Brawl Arena";
  translateTextNodes();
  const observer = new MutationObserver(() => translateTextNodes());
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
})();
