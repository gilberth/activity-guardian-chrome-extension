# 🖱️ Activity Guardian - Chrome Extension

<p align="center">
  <img src="icons/icon128.png" alt="Activity Guardian Logo" width="128" height="128">
</p>

<p align="center">
  <strong>Virtual Mouse Jiggler para entornos corporativos</strong><br>
  Mantén tu sesión activa sin interrupciones
</p>

---

## ✨ Características

- 🖱️ **Simulación de actividad** - Genera eventos de mouse y teclado para mantener sesiones activas
- 🎯 **Dos modos de operación**:
  - Solo pestaña actual
  - Todas las pestañas simultáneamente
- 🔒 **Wake Lock API** - Evita que la pantalla entre en modo suspensión
- 👁️ **Indicador visual** - Cursor animado que muestra el estado activo
- 📊 **Badge informativo** - Muestra el número de pestañas protegidas
- 🎨 **UI moderna** - Interfaz con efecto glassmorphism

## 📸 Vista previa

La extensión muestra un indicador visual flotante "GYTECH ACTIVE" cuando está funcionando, junto con un cursor animado que se mueve por la pantalla.

## 🚀 Instalación

### Desde código fuente (Modo desarrollador)

1. Clona este repositorio:

   ```bash
   git clone https://github.com/TU_USUARIO/activity-guardian-chrome-extension.git
   ```

2. Abre Chrome y navega a `chrome://extensions/`

3. Activa el **Modo desarrollador** (esquina superior derecha)

4. Haz clic en **"Cargar extensión sin empaquetar"**

5. Selecciona la carpeta del proyecto

## 🎮 Uso

1. Haz clic en el icono de la extensión en la barra de herramientas
2. Selecciona el modo:
   - **🎯 ESTA PESTAÑA** - Protege solo la pestaña actual
   - **🌐 TODAS** - Protege todas las pestañas abiertas
3. Activa el interruptor para comenzar
4. El badge mostrará el número de pestañas activas

## ⚙️ Cómo funciona

La extensión simula actividad de usuario mediante:

- Eventos `mousemove` con coordenadas aleatorias
- Eventos `mousedown` y `mouseup` (clics fantasma)
- Eventos `keydown` (tecla Shift)
- Wake Lock API para evitar suspensión de pantalla

Estos eventos son suficientes para mantener activas las sesiones en:

- Microsoft Teams
- Slack
- Azure Virtual Desktop
- Proxmox VE
- Y otros entornos corporativos

## 🔐 Permisos

| Permiso      | Uso                              |
| ------------ | -------------------------------- |
| `storage`    | Guardar preferencias (futuro)    |
| `activeTab`  | Acceder a la pestaña actual      |
| `scripting`  | Inyectar el script de simulación |
| `<all_urls>` | Funcionar en cualquier sitio web |

## 📁 Estructura del proyecto

```
├── manifest.json       # Configuración de la extensión (MV3)
├── background.js       # Service Worker - lógica principal
├── content.js          # Script inyectado en las páginas
├── popup.html          # Interfaz de usuario
├── popup.js            # Lógica del popup
├── icons/              # Iconos de la extensión
│   ├── icon16.png
│   ├── icon48.png
│   ├── icon92.png
│   └── icon128.png
├── logo.png            # Logo para el cursor virtual
└── README.md
```

## 🛠️ Tecnologías

- **Manifest V3** - Última versión de Chrome Extensions API
- **Wake Lock API** - API web para control de pantalla
- **CSS Glassmorphism** - Efectos visuales modernos

## ⚠️ Aviso legal

Esta herramienta está diseñada para uso legítimo en entornos donde las desconexiones por inactividad causan pérdida de trabajo. Úsala de manera responsable y de acuerdo con las políticas de tu organización.

## 📄 Licencia

MIT License - Ver [LICENSE](LICENSE) para más detalles.

## 👨‍💻 Autor

**Gilberth** - GYTECH

---

<p align="center">
  Hecho con ❤️ para la productividad
</p>
