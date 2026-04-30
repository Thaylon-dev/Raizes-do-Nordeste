import { state } from './state.js';
import { saveToLocalStorage } from './storage.js';
import { showToast, updateCartCount } from './ui.js';
import { showLoginModal } from './auth.js';

export function renderOrderCard(order) {
    const statusNames = {
        received: '📋 Recebido',
        preparing: '👨‍🍳 Em preparo',
        ready: '✅ Pronto para retirada',
        completed: '🎉 Concluído'
    };
    const items = Array.isArray(order.items) ? order.items : [];
    const total = Number.isFinite(Number(order.total)) ? Number(order.total) : 0;
    const itemCount = items.length;
    const summaryLabel = itemCount === 1 ? '1 item no pedido' : `${itemCount} itens no pedido`;
    const firstItems = items.slice(0, 3).map(item => `<span class="order-chip">${item.nome}</span>`).join('');

    return `
        <div class="order-card">
            <div class="order-header">
                <span class="order-number">Pedido #${order.id}</span>
                <span class="order-status status-${order.status}">${statusNames[order.status]}</span>
            </div>
            <div class="order-meta">
                <span class="order-date">${order.data}</span>
                <span class="order-summary">${summaryLabel}</span>
            </div>
            <div class="order-items">${firstItems}</div>
            <div class="order-total-row">
                <span class="order-total-label">Total</span>
                <span class="order-total">R$ ${total.toFixed(2)}</span>
            </div>
            <div class="order-actions">
                <button class="btn-secondary btn-small" onclick="viewOrder(${order.id})">Ver detalhes</button>
                ${order.status !== 'completed' ? `<button class="btn-primary btn-small" onclick="trackOrder(${order.id})">Acompanhar</button>` : ''}
                ${order.status === 'completed' ? `<button class="btn-primary btn-small" onclick="reorderById(${order.id})">Reordenar</button>` : ''}
            </div>
        </div>
    `;
}

export function renderOrdersPage() {
    if (!state.currentUser) {
        showLoginModal();
        return;
    }

    const orders = Array.isArray(state.orders) ? state.orders : [];
    const activeOrders = orders.filter(order => order.status !== 'completed');
    const historyOrders = orders.filter(order => order.status === 'completed');
    const activeContainer = document.getElementById('active-orders');
    const historyContainer = document.getElementById('history-orders');

    if (activeContainer) {
        if (activeOrders.length === 0) {
            activeContainer.innerHTML = '<div class="empty-panel"><strong>Nenhum pedido ativo.</strong><p class="text-muted">Quando um novo pedido for confirmado, ele vai aparecer aqui.</p></div>';
        } else {
            activeContainer.innerHTML = '';
            activeOrders.forEach(order => {
                activeContainer.insertAdjacentHTML('beforeend', renderOrderCard(order));
            });
        }
    }

    if (historyContainer) {
        if (historyOrders.length === 0) {
            historyContainer.innerHTML = '<div class="empty-panel"><strong>Sem historico por enquanto.</strong><p class="text-muted">Os pedidos concluidos ficam salvos aqui para consulta e reordenacao.</p></div>';
        } else {
            historyContainer.innerHTML = '';
            historyOrders.slice(0, 10).forEach(order => {
                historyContainer.insertAdjacentHTML('beforeend', renderOrderCard(order));
            });
        }
    }
}

export function viewOrder(orderId) {
    const order = (Array.isArray(state.orders) ? state.orders : []).find(item => item.id === orderId);
    if (order) {
        state.currentOrder = order;
        saveToLocalStorage();
        window.location.href = 'tracking.html';
    }
}

export function trackOrder(orderId) {
    viewOrder(orderId);
}

export function reorderById(orderId) {
    const order = (Array.isArray(state.orders) ? state.orders : []).find(item => item.id === orderId);
    if (order && order.items) {
        state.cart = [...order.items];
        saveToLocalStorage();
        updateCartCount();
        showToast('Itens adicionados ao carrinho!', 'success');
        window.location.href = 'cart.html';
    }
}
