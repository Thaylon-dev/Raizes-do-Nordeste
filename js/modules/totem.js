import { menuData } from './data.js';
import { state } from './state.js';
import { saveToLocalStorage } from './storage.js';
import { addToCart } from './menu.js';
import { goToCheckout, removeFromCart } from './cart.js';

function getTotemUnit() {
    return menuData.unidades[0] ?? null;
}

function ensureTotemSession() {
    if (state.currentUser) return;
    state.currentUser = {
        id: Date.now(),
        name: 'Atendimento Totem',
        email: `totem-${Date.now()}@raizes.local`,
        phone: '',
        since: new Date().toISOString()
    };
    saveToLocalStorage();
}

function ensureTotemUnit() {
    const totemUnit = getTotemUnit();
    if (!totemUnit) return;
    if (state.selectedUnit === totemUnit.id) return;

    state.selectedUnit = totemUnit.id;
    saveToLocalStorage();
}

function renderTotemFilters(activeCategory = 'Todos') {
    const filterContainer = document.getElementById('totem-category-filters');
    if (!filterContainer) return;

    const categories = ['Todos', ...new Set(menuData.cardapio.map(item => item.categoria))];
    filterContainer.innerHTML = '';
    categories.forEach(category => {
        const button = document.createElement('button');
        button.className = `totem-filter ${category === activeCategory ? 'active' : ''}`;
        button.textContent = category;
        button.onclick = () => {
            renderTotemFilters(category);
            renderTotemMenu(category);
        };
        filterContainer.appendChild(button);
    });
}

function renderTotemMenu(activeCategory = 'Todos') {
    const container = document.getElementById('totem-menu-container');
    if (!container) return;

    const items = activeCategory === 'Todos'
        ? menuData.cardapio
        : menuData.cardapio.filter(item => item.categoria === activeCategory);

    container.innerHTML = '';
    items.forEach(item => {
        const card = document.createElement('article');
        card.className = 'totem-menu-card';
        card.innerHTML = `
            <img src="${item.imagem}" alt="${item.nome}" class="totem-menu-image" loading="lazy" referrerpolicy="no-referrer">
            <div class="totem-menu-body">
                <div class="totem-menu-top">
                    <span class="totem-menu-category">${item.categoria}</span>
                    ${item.promo ? '<span class="totem-menu-badge">Oferta</span>' : ''}
                </div>
                <h3>${item.nome}</h3>
                <p>${item.descricao}</p>
                <div class="totem-menu-footer">
                    <strong>${item.promo ? `R$ ${item.precoPromo.toFixed(2)}` : `R$ ${item.preco.toFixed(2)}`}</strong>
                    <button class="btn-primary">Adicionar</button>
                </div>
            </div>
        `;
        card.querySelector('button')?.addEventListener('click', () => {
            ensureTotemSession();
            addToCart(item.id);
        });
        container.appendChild(card);
    });
}

function renderTotemSummary() {
    const cartContainer = document.getElementById('totem-cart-items');
    if (!cartContainer) return;

    if (!Array.isArray(state.cart)) {
        state.cart = [];
    }

    if (state.cart.length === 0) {
        cartContainer.innerHTML = '<div class="totem-empty">Nenhum item ainda. Toque em um prato para montar o pedido.</div>';
        const subtotalElement = document.getElementById('totem-subtotal');
        const totalElement = document.getElementById('totem-total');
        if (subtotalElement) subtotalElement.textContent = 'R$ 0,00';
        if (totalElement) totalElement.textContent = 'R$ 0,00';
        document.getElementById('totem-checkout-button')?.setAttribute('disabled', 'disabled');
        return;
    }

    document.getElementById('totem-checkout-button')?.removeAttribute('disabled');

    const grouped = {};
    state.cart.forEach(item => {
        if (grouped[item.id]) grouped[item.id].quantity++;
        else grouped[item.id] = { ...item, quantity: 1 };
    });

    cartContainer.innerHTML = '';
    Object.values(grouped).forEach(item => {
        const div = document.createElement('div');
        div.className = 'totem-cart-item';
        div.innerHTML = `
            <div>
                <strong>${item.nome}</strong>
                <span>${item.quantity}x R$ ${item.precoUsado.toFixed(2)}</span>
            </div>
            <button class="btn-remove">Remover</button>
        `;
        div.querySelector('button')?.addEventListener('click', () => removeFromCart(item.id));
        cartContainer.appendChild(div);
    });

    const subtotal = state.cart.reduce((sum, item) => sum + item.precoUsado, 0);
    const discount = Math.floor(state.userPoints / 100) * 10;
    const total = subtotal - Math.min(discount, subtotal);
    const subtotalElement = document.getElementById('totem-subtotal');
    const totalElement = document.getElementById('totem-total');
    if (subtotalElement) subtotalElement.textContent = `R$ ${subtotal.toFixed(2)}`;
    if (totalElement) totalElement.textContent = `R$ ${total.toFixed(2)}`;
}

export function renderTotemPage() {
    ensureTotemUnit();
    renderTotemFilters();
    renderTotemMenu();
    renderTotemSummary();

    document.getElementById('totem-checkout-button')?.addEventListener('click', () => goToCheckout());
    window.addEventListener('raizes:state-updated', renderTotemSummary);
}
