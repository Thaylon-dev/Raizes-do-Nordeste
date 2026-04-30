import { state } from './state.js';
import { saveToLocalStorage } from './storage.js';
import { showToast, updateCartCount } from './ui.js';

function notifyStateUpdate() {
    window.dispatchEvent(new CustomEvent('raizes:state-updated'));
}

function updateCartTotals(subtotal = 0) {
    const discount = Math.floor(state.userPoints / 100) * 10;
    const maxDiscount = Math.min(discount, subtotal);
    const total = subtotal - maxDiscount;

    document.getElementById('subtotal')?.replaceChildren(document.createTextNode(`R$ ${subtotal.toFixed(2)}`));
    document.getElementById('discount')?.replaceChildren(document.createTextNode(`- R$ ${maxDiscount.toFixed(2)}`));
    document.getElementById('total')?.replaceChildren(document.createTextNode(`R$ ${total.toFixed(2)}`));
    document.getElementById('user-points')?.replaceChildren(document.createTextNode(String(state.userPoints)));
}

export function renderCart() {
    const container = document.getElementById('cart-items');
    if (!container) return;

    if (!Array.isArray(state.cart)) {
        state.cart = [];
    }

    if (state.cart.length === 0) {
        container.innerHTML = '<p class="text-center">Seu carrinho está vazio. <a href="index.html">Voltar ao cardápio</a></p>';
        document.getElementById('checkout-btn')?.setAttribute('disabled', 'disabled');
        updateCartTotals(0);
        return;
    }

    document.getElementById('checkout-btn')?.removeAttribute('disabled');

    const grouped = {};
    state.cart.forEach(item => {
        if (grouped[item.id]) grouped[item.id].quantity++;
        else grouped[item.id] = { ...item, quantity: 1 };
    });

    container.innerHTML = '';
    Object.values(grouped).forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'cart-item';
        itemDiv.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-name">${item.nome}</div>
                <div class="cart-item-price">R$ ${item.precoUsado.toFixed(2)} x ${item.quantity} = R$ ${(item.precoUsado * item.quantity).toFixed(2)}</div>
            </div>
            <div class="cart-item-actions">
                <button class="btn-remove" onclick="removeFromCart(${item.id})">Remover</button>
            </div>
        `;
        container.appendChild(itemDiv);
    });

    const subtotal = state.cart.reduce((sum, item) => sum + item.precoUsado, 0);
    updateCartTotals(subtotal);
}

export function removeFromCart(productId) {
    if (!Array.isArray(state.cart)) {
        state.cart = [];
    }

    const index = state.cart.findIndex(item => item.id === productId);
    if (index === -1) return;

    state.cart.splice(index, 1);
    saveToLocalStorage();
    renderCart();
    updateCartCount();
    notifyStateUpdate();
    showToast('Item removido do carrinho', 'info');
}

export function goToCheckout() {
    if (!Array.isArray(state.cart)) {
        state.cart = [];
    }

    if (state.cart.length === 0) {
        showToast('Seu carrinho está vazio!', 'warning');
        return;
    }

    window.location.href = 'checkout.html';
}
