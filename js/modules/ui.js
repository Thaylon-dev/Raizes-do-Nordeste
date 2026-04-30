import { state } from './state.js';

export function showPrivacyPolicy() {
    const modal = document.getElementById('privacy-modal');
    if (modal) modal.classList.remove('hidden');
}

export function closePrivacyModal() {
    const modal = document.getElementById('privacy-modal');
    if (modal) modal.classList.add('hidden');
}

export function showAttentionModal(title, message) {
    let modal = document.getElementById('attention-modal');

    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'attention-modal';
        modal.className = 'modal hidden';
        modal.innerHTML = `
            <div class="modal-content modal-confirm">
                <span class="close" id="attention-modal-close">&times;</span>
                <div class="icon warning">⚠️</div>
                <h3 id="attention-modal-title"></h3>
                <p id="attention-modal-message"></p>
                <button type="button" class="btn-primary" id="attention-modal-button">Entendi</button>
            </div>
        `;
        document.body.appendChild(modal);

        const closeModal = () => modal.classList.add('hidden');
        modal.querySelector('#attention-modal-close')?.addEventListener('click', closeModal);
        modal.querySelector('#attention-modal-button')?.addEventListener('click', closeModal);
        modal.addEventListener('click', event => {
            if (event.target === modal) closeModal();
        });
    }

    const titleElement = modal.querySelector('#attention-modal-title');
    const messageElement = modal.querySelector('#attention-modal-message');
    if (titleElement) titleElement.textContent = title;
    if (messageElement) messageElement.textContent = message;

    modal.classList.remove('hidden');
}

export function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️'}</span>
        <span class="toast-message">${message}</span>
        <span class="toast-close">&times;</span>
    `;

    container.appendChild(toast);
    toast.querySelector('.toast-close').addEventListener('click', () => toast.remove());

    setTimeout(() => {
        toast.classList.add('toast-exit');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

export function updateCartCount() {
    const cartCount = Array.isArray(state.cart) ? state.cart.length : 0;
    const countElements = document.querySelectorAll('#cart-count, #cart-count-header');
    countElements.forEach(el => {
        if (el) el.textContent = cartCount;
    });
}

export function updatePointsDisplay() {
    const pointsElements = document.querySelectorAll('#points-display, #points-display-header, #user-points, #loyalty-points');
    pointsElements.forEach(el => {
        if (el) el.textContent = state.userPoints;
    });

    const progressBar = document.getElementById('points-progress-bar');
    if (progressBar) {
        const nextMilestone = 100;
        const progress = (state.userPoints % nextMilestone) / nextMilestone * 100;
        progressBar.style.width = `${progress}%`;
    }
}

export function updateUserDisplay() {
    const userName = state.currentUser ? state.currentUser.name.split(' ')[0] : 'Entrar';
    document.querySelectorAll('#user-name-display').forEach(element => {
        element.textContent = userName;
    });

    const mobileLabel = document.getElementById('user-mobile-label');
    if (mobileLabel) {
        mobileLabel.textContent = state.currentUser ? `👤 ${userName}` : '👤 Entrar';
    }

    const mobileAccountPanel = document.getElementById('mobile-account-panel');
    if (mobileAccountPanel) {
        if (state.currentUser) {
            mobileAccountPanel.classList.add('hidden');
        } else {
            mobileAccountPanel.classList.add('hidden');
        }
    }
}

export function initMobileMenu() {
    const toggle = document.getElementById('mobile-menu-toggle');
    const menu = document.getElementById('mobile-menu');

    if (toggle && menu) {
        toggle.addEventListener('click', () => {
            toggle.classList.toggle('active');
            menu.classList.toggle('open');
        });
    }
}

export function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-button');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;
            const container = btn.closest('.profile-tabs, .orders-tabs, .tabs-container');
            if (!container) return;

            container.querySelectorAll('.tab-button').forEach(button => button.classList.remove('active'));
            container.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
            btn.classList.add('active');

            const content = container.querySelector(`#tab-${tabId}`);
            if (content) content.classList.add('active');
        });
    });
}

export function initLGPD() {
    const lgpdAccepted = localStorage.getItem('lgpd_accepted');
    const lgpdBanner = document.getElementById('lgpd-banner');

    if (lgpdAccepted === 'true') {
        if (lgpdBanner) lgpdBanner.classList.add('hidden');
        return;
    }

    if (lgpdBanner) {
        document.getElementById('lgpd-aceitar')?.addEventListener('click', () => {
            localStorage.setItem('lgpd_accepted', 'true');
            lgpdBanner.classList.add('hidden');
            showToast('Obrigado por aceitar nossa política de privacidade!', 'success');
        });

        document.getElementById('lgpd-recusar')?.addEventListener('click', () => {
            alert('Para usar o sistema, você precisa aceitar os termos de privacidade.');
        });
    }
}
