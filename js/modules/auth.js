import { state, applyUserState, clearCurrentUserState, findUserIndexByEmail, normalizeEmail } from './state.js';
import { saveToLocalStorage } from './storage.js';
import { showToast, updateCartCount, updateUserDisplay } from './ui.js';

function ensureLoginModal() {
    let modal = document.getElementById('login-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'login-modal';
    modal.className = 'modal hidden';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="closeLoginModal()">&times;</span>
            <h3>🌵 Entrar ou Cadastrar</h3>
            <input type="text" id="login-name" placeholder="Nome completo" class="modal-input">
            <input type="email" id="login-email" placeholder="E-mail" class="modal-input">
            <input type="tel" id="login-phone" placeholder="Telefone (opcional)" class="modal-input">
            <button onclick="login()" class="btn-primary btn-large">Continuar</button>
            <p class="lgpd-note">Seus dados ficam salvos apenas para simular pedidos e fidelidade.</p>
        </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', event => {
        if (event.target === modal) closeLoginModal();
    });

    return modal;
}

function ensureDesktopAccountMenu(trigger) {
    const container = trigger.parentElement;
    if (!container) return null;

    let menu = container.querySelector('#user-account-menu');
    if (menu) return menu;

    menu = document.createElement('div');
    menu.id = 'user-account-menu';
    menu.className = 'user-account-menu hidden';
    menu.innerHTML = `
        <a href="profile.html" class="user-account-link">Meu perfil</a>
        <button type="button" class="user-account-logout" id="desktop-logout-button">Sair da conta</button>
    `;
    container.appendChild(menu);

    menu.querySelector('#desktop-logout-button')?.addEventListener('click', event => {
        event.preventDefault();
        logout();
    });

    return menu;
}

function closeDesktopAccountMenu() {
    document.getElementById('user-account-menu')?.classList.add('hidden');
}

function toggleDesktopAccountMenu(trigger) {
    const menu = ensureDesktopAccountMenu(trigger);
    if (!menu) return;
    menu.classList.toggle('hidden');
}

function toggleMobileAccountPanel() {
    const panel = document.getElementById('mobile-account-panel');
    if (panel) panel.classList.toggle('hidden');
}

export function showLoginModal() {
    const modal = ensureLoginModal();
    modal.classList.remove('hidden');
}

export function closeLoginModal() {
    const modal = document.getElementById('login-modal');
    if (modal) modal.classList.add('hidden');
}

export function login() {
    const name = document.getElementById('login-name')?.value?.trim();
    const email = document.getElementById('login-email')?.value?.trim();
    const phone = document.getElementById('login-phone')?.value?.trim();

    if (!name || !email) {
        showToast('Preencha nome e e-mail!', 'warning');
        return;
    }

    const normalizedEmail = normalizeEmail(email);
    const existingUserIndex = findUserIndexByEmail(normalizedEmail);

    if (existingUserIndex !== -1) {
        const existingUser = state.users[existingUserIndex];
        existingUser.name = name;
        existingUser.phone = phone || existingUser.phone || '';
        applyUserState(existingUser);
        saveToLocalStorage();
        closeLoginModal();
        updateUserDisplay();
        showToast(`Conta encontrada. Bem-vindo(a) de volta, ${state.currentUser.name}! 🌵`, 'success');
        setTimeout(() => { location.reload(); }, 500);
        return;
    }

    state.currentUser = {
        id: Date.now(),
        name,
        email: normalizedEmail,
        phone: phone || '',
        since: new Date().toISOString()
    };
    state.userPoints = 0;
    state.pointsHistory = [];
    state.currentOrder = null;
    state.cart = [];
    state.orders = [];
    state.userAddresses = [];
    state.userPreferences = { marketing: false };

    saveToLocalStorage();
    closeLoginModal();
    updateUserDisplay();
    showToast(`Bem-vindo(a), ${name}! 🌵`, 'success');
    setTimeout(() => { location.reload(); }, 500);
}

export function logout() {
    closeDesktopAccountMenu();
    document.getElementById('mobile-account-panel')?.classList.add('hidden');
    clearCurrentUserState();
    saveToLocalStorage();
    updateCartCount();
    updateUserDisplay();
    showToast('Você saiu da sua conta.', 'info');
    setTimeout(() => { location.reload(); }, 500);
}

export function initUserMenu() {
    const trigger = document.getElementById('user-menu-trigger');
    if (trigger) {
        trigger.addEventListener('click', event => {
            event.stopPropagation();
            if (state.currentUser) {
                toggleDesktopAccountMenu(trigger);
            } else {
                showLoginModal();
            }
        });
    }

    const mobileTrigger = document.getElementById('user-mobile-trigger');
    if (mobileTrigger) {
        mobileTrigger.addEventListener('click', event => {
            event.preventDefault();
            if (state.currentUser) {
                toggleMobileAccountPanel();
            } else {
                showLoginModal();
            }
        });
    }

    const mobileLogoutButton = document.getElementById('mobile-logout-button');
    if (mobileLogoutButton) {
        mobileLogoutButton.addEventListener('click', () => logout());
    }

    document.addEventListener('click', event => {
        const menu = document.getElementById('user-account-menu');
        if (!menu || menu.classList.contains('hidden')) return;
        if (menu.contains(event.target) || trigger?.contains(event.target)) return;
        closeDesktopAccountMenu();
    });
}
