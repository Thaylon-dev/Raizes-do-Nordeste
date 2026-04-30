import { loadFromLocalStorage } from './modules/storage.js';
import {
    initLGPD,
    initMobileMenu,
    initTabs,
    updateCartCount,
    updatePointsDisplay,
    updateUserDisplay,
    showPrivacyPolicy,
    closePrivacyModal
} from './modules/ui.js';
import { initUnitSelector, initMenu, selectUnit, addToCart } from './modules/menu.js';
import { initUserMenu, showLoginModal, closeLoginModal, login, logout } from './modules/auth.js';
import { renderCart, removeFromCart, goToCheckout } from './modules/cart.js';
import { initPaymentForms, renderCheckoutSummary, processPayment } from './modules/checkout.js';
import { loadTrackingInfo, reorder, submitRating, initRatingStars } from './modules/tracking.js';
import { renderLoyaltyPage, redeemReward } from './modules/loyalty.js';
import { renderAppPage } from './modules/app.js';
import {
    renderProfilePage,
    updateProfile,
    updateConsent,
    requestDataDeletion,
    addAddress,
    editAddress,
    removeAddress
} from './modules/profile.js';
import { renderOrdersPage, viewOrder, trackOrder, reorderById } from './modules/orders.js';
import { renderPromotionsPage } from './modules/promotions.js';
import { renderTotemPage } from './modules/totem.js';
import { bootstrapTheme, initThemeToggle } from './modules/theme.js';

function initPage() {
    loadFromLocalStorage();
    initThemeToggle();
    initLGPD();
    initUnitSelector();
    initMenu();
    initUserMenu();
    initMobileMenu();
    initTabs();
    initRatingStars();
    updateCartCount();
    updatePointsDisplay();
    updateUserDisplay();

    const page = window.location.pathname.split('/').pop();
    if (page === 'cart.html' || page === 'cart') {
        renderCart();
    } else if (page === 'app.html' || page === 'app') {
        renderAppPage();
    } else if (page === 'checkout.html' || page === 'checkout') {
        initPaymentForms();
        renderCheckoutSummary();
    } else if (page === 'tracking.html' || page === 'tracking') {
        loadTrackingInfo();
    } else if (page === 'loyalty.html' || page === 'loyalty') {
        renderLoyaltyPage();
    } else if (page === 'profile.html' || page === 'profile') {
        renderProfilePage();
    } else if (page === 'orders.html' || page === 'orders') {
        renderOrdersPage();
    } else if (page === 'promotions.html' || page === 'promotions') {
        renderPromotionsPage();
    } else if (page === 'totem.html' || page === 'totem') {
        renderTotemPage();
    }
}

bootstrapTheme();

Object.assign(window, {
    showPrivacyPolicy,
    closePrivacyModal,
    showLoginModal,
    closeLoginModal,
    login,
    logout,
    selectUnit,
    addToCart,
    removeFromCart,
    goToCheckout,
    processPayment,
    reorder,
    submitRating,
    redeemReward,
    updateProfile,
    updateConsent,
    requestDataDeletion,
    addAddress,
    editAddress,
    removeAddress,
    viewOrder,
    trackOrder,
    reorderById
});

document.addEventListener('DOMContentLoaded', initPage);
