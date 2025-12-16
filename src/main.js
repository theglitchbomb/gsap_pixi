// Glitch Bomb - Main Entry Point with Tab Navigation
// All frontends share the same game state via gameStateManager

import gsap from 'gsap';
import { createNeonCircuitUI } from './frontends/neonCircuit.js';
import { createCRTTerminalUI } from './frontends/crtTerminal.js';
import { createHolographicUI } from './frontends/holographic.js';

// Frontend configurations
const FRONTENDS = [
  { id: 'neon', name: 'Neon Circuit', icon: '⚡', create: createNeonCircuitUI },
  { id: 'crt', name: 'CRT Terminal', icon: '📺', create: createCRTTerminalUI },
  { id: 'holo', name: 'Holographic', icon: '💠', create: createHolographicUI },
];

// State
let currentFrontendId = 'neon';
let currentCleanup = null;

// Create main structure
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

    .tab-bar {
      display: flex;
      background: linear-gradient(180deg, #1a1a2e 0%, #0a0a14 100%);
      border-bottom: 1px solid #00f0ff33;
      flex-shrink: 0;
      z-index: 1000;
      position: relative;
    }

    .tab-btn {
      flex: 1;
      font-family: 'Orbitron', sans-serif;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      padding: 10px 8px;
      background: transparent;
      border: none;
      color: #00f0ff66;
      cursor: pointer;
      position: relative;
      transition: all 0.2s;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
    }

    .tab-btn:hover {
      color: #00f0ff;
      background: rgba(0, 240, 255, 0.05);
    }

    .tab-btn.active {
      color: #00f0ff;
      background: rgba(0, 240, 255, 0.1);
    }

    .tab-btn.active::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, #00f0ff, #ff00ff, #00f0ff);
      box-shadow: 0 0 10px #00f0ff;
    }

    .tab-icon {
      font-size: 16px;
      filter: grayscale(0.5);
    }

    .tab-btn.active .tab-icon {
      filter: grayscale(0);
    }

    .tab-name {
      font-size: 8px;
      white-space: nowrap;
    }

    .frontend-container {
      flex: 1;
      overflow: hidden;
      position: relative;
    }

    /* Transition effect */
    .frontend-container.transitioning {
      opacity: 0;
      transform: translateY(10px);
    }
  `;
  document.head.appendChild(styleEl);

  // Tab bar
  const tabBar = document.createElement('div');
  tabBar.className = 'tab-bar';

  FRONTENDS.forEach(frontend => {
    const btn = document.createElement('button');
    btn.className = `tab-btn ${frontend.id === currentFrontendId ? 'active' : ''}`;
    btn.dataset.id = frontend.id;
    btn.innerHTML = `
      <span class="tab-icon">${frontend.icon}</span>
      <span class="tab-name">${frontend.name}</span>
    `;
    btn.addEventListener('click', () => switchFrontend(frontend.id));
    tabBar.appendChild(btn);
  });

  app.appendChild(tabBar);

  // Frontend container
  const frontendContainer = document.createElement('div');
  frontendContainer.id = 'frontend-container';
  frontendContainer.className = 'frontend-container';
  app.appendChild(frontendContainer);

  // Load initial frontend
  loadFrontend(currentFrontendId);
}

function loadFrontend(frontendId) {
  const container = document.getElementById('frontend-container');
  const frontend = FRONTENDS.find(f => f.id === frontendId);

  if (!frontend) return;

  // Cleanup previous frontend
  if (currentCleanup) {
    currentCleanup();
    currentCleanup = null;
  }

  // Clear container
  container.innerHTML = '';

  // Create new frontend
  currentCleanup = frontend.create(container);
  currentFrontendId = frontendId;
}

function switchFrontend(frontendId) {
  if (frontendId === currentFrontendId) return;

  const container = document.getElementById('frontend-container');

  // Update tab states
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.id === frontendId);
  });

  // Animate transition
  gsap.to(container, {
    opacity: 0,
    y: 10,
    duration: 0.15,
    ease: 'power2.in',
    onComplete: () => {
      loadFrontend(frontendId);
      gsap.fromTo(container,
        { opacity: 0, y: -10 },
        { opacity: 1, y: 0, duration: 0.2, ease: 'power2.out' }
      );
    }
  });
}

// Initialize
init();
