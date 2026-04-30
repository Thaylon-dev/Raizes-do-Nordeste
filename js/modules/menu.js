import { menuData } from './data.js';
import { state } from './state.js';
import { saveToLocalStorage } from './storage.js';
import { showAttentionModal, showToast, updateCartCount } from './ui.js';
import { showLoginModal } from './auth.js';

function notifyStateUpdate() {
    window.dispatchEvent(new CustomEvent('raizes:state-updated'));
}

export function initUnitSelector() {
    const container = document.getElementById('unit-buttons');
    if (!container) return;

    container.innerHTML = '';
    menuData.unidades.forEach(unit => {
        const btn = document.createElement('button');
        btn.className = `unit-btn ${state.selectedUnit === unit.id ? 'active' : ''}`;
        btn.textContent = unit.nome;
        btn.onclick = () => selectUnit(unit.id);
        container.appendChild(btn);
    });
}

export function selectUnit(unitId) {
    state.selectedUnit = unitId;
    saveToLocalStorage();
    initUnitSelector();
    notifyStateUpdate();
    const unitName = menuData.unidades.find(unit => unit.id === unitId)?.nome;
    showToast(`Unidade selecionada: ${unitName}`, 'success');
}

export function initMenu() {
    const container = document.getElementById('menu-container');
    if (!container) return;

    const categorias = ['Todos', ...new Set(menuData.cardapio.map(item => item.categoria))];
    const filterContainer = document.getElementById('category-filters');
    if (filterContainer) {
        filterContainer.innerHTML = '';
        categorias.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = `filter-btn ${cat === 'Todos' ? 'active' : ''}`;
            btn.textContent = cat;
            btn.onclick = () => filterByCategory(cat, btn);
            filterContainer.appendChild(btn);
        });
    }

    renderMenuItems('Todos');
}

export function filterByCategory(categoria, activeBtn) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    activeBtn.classList.add('active');
    renderMenuItems(categoria);
}

export function renderMenuItems(categoria) {
    const container = document.getElementById('menu-container');
    if (!container) return;

    const filtered = categoria === 'Todos'
        ? menuData.cardapio
        : menuData.cardapio.filter(item => item.categoria === categoria);

    if (filtered.length === 0) {
        container.innerHTML = '<p class="text-center">Nenhum item encontrado nesta categoria.</p>';
        return;
    }

    container.innerHTML = '';
    filtered.forEach(item => {
        const card = document.createElement('div');
        card.className = 'menu-card';
        card.innerHTML = `
            <div class="menu-card-media">
                <img src="${item.imagem}" alt="${item.nome}" class="menu-card-image" loading="lazy" referrerpolicy="no-referrer">
                <div class="menu-card-overlay">
                    <span class="menu-card-category">${item.categoria}</span>
                    ${item.promo ? '<span class="promo-badge">🔥 PROMOÇÃO</span>' : ''}
                </div>
            </div>
            <div class="menu-card-body">
                <div class="menu-card-header">
                    <h4>${item.nome}</h4>
                    <p class="price">${item.promo ? `<span class="old-price">R$ ${item.preco.toFixed(2)}</span> R$ ${item.precoPromo.toFixed(2)}` : `R$ ${item.preco.toFixed(2)}`}</p>
                </div>
                <p class="desc">${item.descricao}</p>
                <button onclick="addToCart(${item.id})">➕ Adicionar ao pedido</button>
            </div>
        `;
        container.appendChild(card);
    });
}

export function addToCart(productId) {
    if (!state.currentUser) {
        showLoginModal();
        showToast('Faça login para fazer pedidos!', 'warning');
        return;
    }

    if (!state.selectedUnit) {
        const unitWarningMessage = 'Você precisa escolher uma unidade de atendimento para conseguir fazer o pedido.';
        showToast(unitWarningMessage, 'warning');
        showAttentionModal('Escolha uma unidade', unitWarningMessage);
        return;
    }

    const product = menuData.cardapio.find(item => item.id === productId);
    if (!product) return;

    if (!Array.isArray(state.cart)) {
        state.cart = [];
    }

    const precoAtual = product.promo ? product.precoPromo : product.preco;
    state.cart.push({ ...product, precoUsado: precoAtual, quantity: 1 });
    saveToLocalStorage();
    updateCartCount();
    notifyStateUpdate();
    showToast(`${product.nome} adicionado ao carrinho!`, 'success');
}
