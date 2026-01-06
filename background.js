// Usamos un Set para guardar los IDs de las pestañas que tienen el Jiggler activo
let activeTabIds = new Set();
let heartbeatInterval = null;

chrome.runtime.onInstalled.addListener(() => {
  updateBadge();
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getStatus') {
    // Devolvemos la lista de IDs activos para que el popup sepa qué pintar
    sendResponse({ activeTabs: Array.from(activeTabIds) });

  } else if (request.action === 'toggle') {
    handleToggle(request.scope).then(() => {
      sendResponse({ isActive: true }); // El popup hará su propia verificación
    });
  }
  return true;
});

async function handleToggle(scope) {
  // Obtenemos la pestaña actual del usuario
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;

  if (scope === 'current') {
    // --- MODO: SOLO ESTA PESTAÑA ---
    if (activeTabIds.has(tab.id)) {
      // Si ya está activa, la apagamos
      stopJigglerOnTab(tab.id);
    } else {
      // Si no, la encendemos
      startJigglerOnTab(tab);
    }
  } else {
    // --- MODO: TODAS LAS PESTAÑAS ---
    // Si hay alguna activa, asumimos que quiere APAGAR todo (comportamiento interruptor)
    // Si no hay ninguna, ENCENDEMOS todo.
    if (activeTabIds.size > 0) {
      stopAll();
    } else {
      startAll();
    }
  }

  updateBadge();
}

// --- Funciones de Control ---

async function startJigglerOnTab(tab) {
  if (!isValidTab(tab)) return;

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });
    await chrome.tabs.sendMessage(tab.id, { action: 'startMouseJiggling' });
    activeTabIds.add(tab.id);
    manageHeartbeat();
  } catch (e) { console.error(e); }
}

async function stopJigglerOnTab(tabId) {
  try {
    await chrome.tabs.sendMessage(tabId, { action: 'stopMouseJiggling' });
  } catch (e) { }
  activeTabIds.delete(tabId);
  manageHeartbeat();
}

async function startAll() {
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    startJigglerOnTab(tab);
  }
}

async function stopAll() {
  // Hacemos copia del set para iterar
  const ids = Array.from(activeTabIds);
  for (const id of ids) {
    stopJigglerOnTab(id);
  }
  activeTabIds.clear();
}

// --- Utilidades ---

function manageHeartbeat() {
  // Si hay pestañas activas, iniciamos el intervalo de refuerzo
  if (activeTabIds.size > 0 && !heartbeatInterval) {
    heartbeatInterval = setInterval(reinforceActiveTabs, 30000);
  } else if (activeTabIds.size === 0 && heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }
  updateBadge();
}

function reinforceActiveTabs() {
  activeTabIds.forEach(tabId => {
    chrome.tabs.sendMessage(tabId, { action: 'startMouseJiggling' }).catch(() => {
      // Si falla el mensaje (pestaña cerrada), la sacamos de la lista
      activeTabIds.delete(tabId);
    });
  });
}

function isValidTab(tab) {
  return tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('edge://');
}

function updateBadge() {
  const count = activeTabIds.size;
  if (count > 0) {
    chrome.action.setBadgeText({ text: count.toString() }); // Muestra cuántas pestañas están activas
    chrome.action.setBadgeBackgroundColor({ color: '#3B82F6' });
  } else {
    chrome.action.setBadgeText({ text: 'OFF' });
    chrome.action.setBadgeBackgroundColor({ color: '#FF0000' });
  }
}