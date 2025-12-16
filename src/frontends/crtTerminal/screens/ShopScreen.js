// Shop Screen
// Displays purchasable orbs organized by tier

import { ShopTier } from '../../../gameStateManager.js';
import { COLORS, FONT, TIER_COLORS, ORB_COLORS } from '../constants.js';
import { renderShopOrb } from '../components/SmallOrb.js';
import { getOrbDescription } from '../utils.js';
import { scrambleNumber, triggerGlitch } from '../effects/index.js';

/**
 * Render the shop screen
 * @param {Object} snapshot - Game state snapshot
 * @returns {{ html: string, attachListeners: (container, callbacks) => void, updateChrome: () => { headerRight: string, footer: string } }}
 */
export function renderShopScreen(snapshot) {
  const { game, shop } = snapshot;
  
  // Group items by tier
  const tierOrder = [ShopTier.COMMON, ShopTier.RARE, ShopTier.COSMIC];
  const tierNames = {
    [ShopTier.COMMON]: 'COMMON',
    [ShopTier.RARE]: 'RARE',
    [ShopTier.COSMIC]: 'COSMIC'
  };
  
  let itemsHtml = '';
  tierOrder.forEach(tier => {
    const tierItems = (shop?.items || []).filter(item => item.tier === tier);
    if (tierItems.length === 0) return;
    
    const tierColor = TIER_COLORS[tier];
    itemsHtml += `<div class="crt-shop-tier-header" style="grid-column: 1 / -1; color: ${tierColor}; border-color: ${tierColor}44;">> ${tierNames[tier]}</div>`;
    
    tierItems.forEach(item => {
      const orbColor = ORB_COLORS[item.orb.type];
      const desc = getOrbDescription(item.orb);
      const price = item.currentPrice || item.currentCost;
      const disabled = !item.affordable ? 'disabled' : '';
      
      itemsHtml += `
        <div class="crt-shop-item ${disabled}" data-item-id="${item.id}" style="border-color: ${tierColor}55; color: ${tierColor};">
          <div class="crt-shop-item-orb">
            ${renderShopOrb(item.orb)}
          </div>
          <div class="crt-shop-item-desc" style="color: ${orbColor};">
            ${desc}
          </div>
          <div class="crt-shop-item-price">${price} GC</div>
        </div>
      `;
    });
  });
  
  const html = `
    <div class="crt-title crt-text glitch-text" data-text="ORB_SHOP">ORB_SHOP</div>
    
    <div style="text-align: center; margin-bottom: 12px;">
      <span class="crt-label">> AVAILABLE_CHIPS</span>
      <div style="font-size: ${FONT.xl}; color: ${COLORS.currency}; text-shadow: 0 0 15px ${COLORS.currency}; margin-top: 4px;" id="chips-display">
        ${shop?.glitchChips || 0}
      </div>
    </div>
    
    <div class="crt-shop-grid">
      ${itemsHtml}
    </div>
    
    <div class="crt-actions">
      <button class="crt-btn crt-btn-primary" id="btn-exit-shop">
        START_LEVEL_${game.level}
      </button>
    </div>
  `;
  
  function attachListeners(container, { onPurchase, onExitShop, onGlitch }) {
    // Scramble chips display
    scrambleNumber(container.querySelector('#chips-display'), shop?.glitchChips || 0, 400);
    
    // Add click handlers for shop items
    container.querySelectorAll('.crt-shop-item:not(.disabled)').forEach(el => {
      el.addEventListener('click', () => {
        const itemId = el.dataset.itemId;
        const result = onPurchase(itemId);
        if (result.success) {
          onGlitch(el);
        }
      });
    });
    
    const exitBtn = container.querySelector('#btn-exit-shop');
    exitBtn?.addEventListener('click', () => {
      onGlitch(container);
      onExitShop();
    });
  }
  
  function updateChrome() {
    return {
      headerRight: `L${game.level} R${game.round}`,
      footer: `${game.moonRocks} MR // BUY_ORBS_FOR_BAG`,
    };
  }
  
  return { html, attachListeners, updateChrome };
}
