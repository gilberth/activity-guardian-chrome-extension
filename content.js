// Virtual Mouse Jiggler - Content Script
// Verificamos si la clase ya existe para evitar el error "Identifier has already been declared"
if (typeof window.VirtualMouseJiggler === 'undefined') {

  console.log('GYTECH Content Module Loaded');

  class VirtualMouseJiggler {
    constructor() {
      this.isActive = false;
      this.intervalId = null;
      this.wakeLock = null;
      this.movementPattern = 0;
      this.movementStep = 0;

      this.setupMessageListener();
      // Inicializar cursor visualmente si ya estaba activo (recuperación de estado)
      this.initializeWakeLock();
    }

    setupMessageListener() {
      chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        // console.log('Content received:', request.action);

        switch (request.action) {
          case 'startMouseJiggling':
            this.start();
            sendResponse({ success: true });
            break;

          case 'stopMouseJiggling':
            this.stop();
            sendResponse({ success: true });
            break;

          case 'getStatus':
            sendResponse({ isActive: this.isActive });
            break;
        }

        return true;
      });
    }

    async initializeWakeLock() {
      if ('wakeLock' in navigator) {
        // console.log('Wake Lock API supported');
      }
    }

    async start() {
      if (this.isActive) return;
      this.isActive = true;

      // 1. Mostrar UI visual PRIMERO para evitar error de "elements not found"
      this.addVirtualCursor();

      // 2. Wake Lock
      await this.requestWakeLock();

      // 3. Iniciar movimiento
      this.startMouseMovement();
    }

    async stop() {
      if (!this.isActive) return;
      this.isActive = false;

      if (this.intervalId) {
        clearTimeout(this.intervalId);
        this.intervalId = null;
      }

      await this.releaseWakeLock();
      this.removeDebugIndicator(); // Limpia el cursor visual
    }

    async requestWakeLock() {
      try {
        if ('wakeLock' in navigator) {
          this.wakeLock = await navigator.wakeLock.request('screen');
        }
      } catch (err) {
        // Fallback silencioso
      }
    }

    async releaseWakeLock() {
      if (this.wakeLock) {
        try {
          await this.wakeLock.release();
          this.wakeLock = null;
        } catch (err) { }
      }
    }

    startMouseMovement() {
      const loop = () => {
        if (!this.isActive) return;
        // Movimiento aleatorio cada 2-5 segundos
        const delay = Math.random() * 3000 + 2000;
        this.intervalId = setTimeout(() => {
          if (this.isActive) {
            this.performMove();
            loop();
          }
        }, delay);
      };

      // Primer movimiento inmediato
      this.performMove();
      loop();
    }

    performMove() {
      const margin = 50;
      const x = margin + Math.random() * (window.innerWidth - margin * 2);
      const y = margin + Math.random() * (window.innerHeight - margin * 2);

      // --- 1. SIMULACIÓN INTERNA (Mantiene sesión) ---
      const moveEvent = new MouseEvent('mousemove', {
        view: window, bubbles: true, cancelable: true, clientX: x, clientY: y
      });
      document.dispatchEvent(moveEvent);

      // Clic fantasma al documento (seguro)
      document.dispatchEvent(new MouseEvent('mousedown', { view: window, bubbles: true, clientX: x, clientY: y }));
      document.dispatchEvent(new MouseEvent('mouseup', { view: window, bubbles: true, clientX: x, clientY: y }));

      // Tecla Shift (seguro)
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', code: 'ShiftLeft', keyCode: 16 }));

      // --- 2. ACTUALIZAR VISUAL ---
      this.updateVirtualCursor({ x, y });
    }

    // --- LÓGICA VISUAL ---

    addVirtualCursor() {
      if (document.getElementById('vmj-cursor-container')) return;

      const container = document.createElement('div');
      container.id = 'vmj-cursor-container';
      container.style.cssText = `position: fixed; pointer-events: none; z-index: 2147483647; transition: all 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); top: 50%; left: 50%;`;

      // Etiqueta
      const label = document.createElement('div');
      label.innerText = "GYTECH ACTIVE";
      label.style.cssText = `
        position: absolute; bottom: 45px; left: 50%; transform: translateX(-50%);
        background: rgba(15, 23, 42, 0.9); color: #3B82F6;
        padding: 4px 10px; border-radius: 8px; font-size: 10px; font-weight: 800;
        border: 1px solid rgba(59, 130, 246, 0.3);
        white-space: nowrap; backdrop-filter: blur(4px);
      `;

      // Cursor y Logo
      const cursor = document.createElement('div');
      cursor.style.cssText = `
        width: 32px; height: 32px;
        background: linear-gradient(135deg, #2623BE 0%, #3B82F6 100%);
        border-radius: 50%;
        box-shadow: 0 0 20px rgba(38, 35, 190, 0.6);
        display: flex; align-items: center; justify-content: center;
      `;

      // IMAGEN DEL LOGO - AQUÍ ESTABA EL ERROR
      const logoImg = document.createElement('img');
      // CORREGIDO: Ahora apunta a logo.png en lugar de logo_60x60.png
      logoImg.src = chrome.runtime.getURL('logo.png');
      logoImg.style.cssText = `width: 18px; height: 18px; filter: brightness(0) invert(1);`;

      cursor.appendChild(logoImg);
      container.appendChild(label);
      container.appendChild(cursor);
      document.body.appendChild(container);
    }

    removeDebugIndicator() {
      const el = document.getElementById('vmj-cursor-container');
      if (el) el.remove();
    }

    updateVirtualCursor(position) {
      const el = document.getElementById('vmj-cursor-container');
      if (el) {
        el.style.left = position.x + 'px';
        el.style.top = position.y + 'px';
      }
    }
  }

  // Guardamos la instancia en window para evitar recrearla
  window.VirtualMouseJiggler = VirtualMouseJiggler;
  window.virtualMouseJigglerInstance = new VirtualMouseJiggler();

} else {
  console.log('GYTECH Jiggler script already injected.');
}