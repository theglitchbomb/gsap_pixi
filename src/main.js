// Glitch Bomb - Main Entry Point
// CRT Terminal Frontend

import { createCRTTerminalUI } from './frontends/crtTerminal/index.js';

// State
let cleanup = null;

// Initialize
function init() {
  const app = document.querySelector('#app');
  app.innerHTML = '';
  app.style.cssText = `
    width: 100%;
    height: 100vh;
    max-height: 100vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background: #0a0a14;
    position: fixed;
    top: 0;
    left: 0;
  `;

  // Create styles
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700&display=swap');

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    .frontend-container {
      flex: 1;
      overflow: hidden;
      position: relative;
      width: 100%;
      height: 100%;
    }
  `;
  document.head.appendChild(styleEl);

  // Frontend container
  const frontendContainer = document.createElement('div');
  frontendContainer.id = 'frontend-container';
  frontendContainer.className = 'frontend-container';
  app.appendChild(frontendContainer);

  // Load CRT Terminal frontend
  cleanup = createCRTTerminalUI(frontendContainer);
}

// Initialize
init();
