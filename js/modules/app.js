import { menuData } from './data.js';
import { state } from './state.js';
import { selectUnit, addToCart } from './menu.js';
import { goToCheckout } from './cart.js';

function updateAppStats() {
    const cartCount = Array.isArray(state.cart) ? state.cart.length : 0;
    document.getElementById('app-cart-count')?.replaceChildren(document.createTextNode(String(cartCount)));
    document.getElementById('app-points')?.replaceChildren(document.createTextNode(String(state.userPoints)));
    document.getElementById('app-user')?.replaceChildren(
        document.createTextNode(state.currentUser ? state.currentUser.name.split(' ')[0] : 'Convidado')
    );
}

function renderAppUnits() {
    const container = document.getElementById('app-unit-buttons');
    if (!container) return;

    container.innerHTML = '';
    menuData.unidades.forEach(unit => {
        const button = document.createElement('button');
        button.className = `app-chip ${state.selectedUnit === unit.id ? 'active' : ''}`;
        button.textContent = unit.nome;
        button.onclick = () => {
            selectUnit(unit.id);
            renderAppUnits();
        };
        container.appendChild(button);
    });
}

function renderAppFilters(activeCategory = 'Todos') {
    const filterContainer = document.getElementById('app-category-filters');
    if (!filterContainer) return;

    const categories = ['Todos', ...new Set(menuData.cardapio.map(item => item.categoria))];
    filterContainer.innerHTML = '';
    categories.forEach(category => {
        const button = document.createElement('button');
        button.className = `app-filter ${category === activeCategory ? 'active' : ''}`;
        button.textContent = category;
        button.onclick = () => {
            renderAppFilters(category);
            renderAppMenu(category);
        };
        filterContainer.appendChild(button);
    });
}

function renderAppMenu(activeCategory = 'Todos') {
    const container = document.getElementById('app-menu-container');
    if (!container) return;

    const items = activeCategory === 'Todos'
        ? menuData.cardapio
        : menuData.cardapio.filter(item => item.categoria === activeCategory);

    container.innerHTML = '';
    items.forEach(item => {
        const card = document.createElement('article');
        card.className = 'app-menu-card';
        card.innerHTML = `
            <img src="${item.imagem}" alt="${item.nome}" class="app-menu-image" loading="lazy" referrerpolicy="no-referrer">
            <div class="app-menu-body">
                <div class="app-menu-top">
                    <span class="app-menu-category">${item.categoria}</span>
                    ${item.promo ? '<span class="app-menu-badge">Promo</span>' : ''}
                </div>
                <h3>${item.nome}</h3>
                <p>${item.descricao}</p>
                <div class="app-menu-footer">
                    <strong>${item.promo ? `R$ ${item.precoPromo.toFixed(2)}` : `R$ ${item.preco.toFixed(2)}`}</strong>
                    <button class="btn-primary btn-small">Adicionar</button>
                </div>
            </div>
        `;
        card.querySelector('button')?.addEventListener('click', () => addToCart(item.id));
        container.appendChild(card);
    });
}

export function renderAppPage() {
    renderAppUnits();
    renderAppFilters();
    renderAppMenu();
    updateAppStats();

    document.getElementById('app-checkout-button')?.addEventListener('click', () => goToCheckout());
    window.addEventListener('raizes:state-updated', updateAppStats);
    window.addEventListener('raizes:state-updated', renderAppUnits);
}
