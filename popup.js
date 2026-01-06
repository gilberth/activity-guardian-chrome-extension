document.addEventListener('DOMContentLoaded', async () => {
  const toggleSwitch = document.getElementById('toggleSwitch');
  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');
  const statusDesc = document.getElementById('statusDesc');
  const modeBtns = document.querySelectorAll('.mode-option');

  let currentMode = 'current'; // Por defecto

  // 1. Configurar botones de modo
  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      modeBtns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      currentMode = btn.dataset.mode;
      checkStatus();
    });
  });

  // 2. Verificar estado al iniciar
  checkStatus();

  // 3. Acción del Interruptor
  toggleSwitch.addEventListener('click', () => {
    chrome.runtime.sendMessage({
      action: 'toggle',
      scope: currentMode
    }, (response) => {
      // Pequeño delay para dar tiempo al background de actualizarse
      setTimeout(() => checkStatus(), 50);
    });
  });

  function checkStatus() {
    chrome.runtime.sendMessage({ action: 'getStatus' }, (response) => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const currentTabId = tabs[0]?.id;
        if (!currentTabId) return;

        const activeList = response.activeTabs || [];

        // Lógica para determinar si mostrar ON u OFF
        let isRunning = false;
        if (currentMode === 'current') {
          isRunning = activeList.includes(currentTabId);
        } else {
          isRunning = activeList.length > 0;
        }

        updateUI(isRunning);

        // --- AUTOCORRECCIÓN (NUEVO) ---
        // Si el sistema dice que esta pestaña está INACTIVA, forzamos un comando de "STOP"
        // Esto borra los cursores "zombies" que hayan quedado de sesiones anteriores.
        if (!activeList.includes(currentTabId)) {
          chrome.tabs.sendMessage(currentTabId, { action: 'stopMouseJiggling' }).catch(() => {
            // Ignoramos errores si la pestaña no tiene el script inyectado
          });
        }
      });
    });
  }

  function updateUI(isActive) {
    if (isActive) {
      toggleSwitch.classList.add('active');
      statusDot.classList.add('active');
      statusText.textContent = 'ACTIVO';
      statusText.style.color = '#10B981';

      if (currentMode === 'current') {
        statusDesc.textContent = 'Protegiendo SOLO esta pestaña.';
      } else {
        statusDesc.textContent = 'Protegiendo TODAS las pestañas.';
      }
    } else {
      toggleSwitch.classList.remove('active');
      statusDot.classList.remove('active');
      statusText.textContent = 'INACTIVO';
      statusText.style.color = 'white';
      statusDesc.textContent = 'Sistema en espera.';
    }
  }

  // Escuchar cambios globales
  chrome.runtime.onMessage.addListener((request) => {
    if (request.action === 'statusChanged') {
      checkStatus();
    }
  });
});