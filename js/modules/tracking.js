import { state } from './state.js';
import { saveToLocalStorage } from './storage.js';
import { showToast, updateCartCount } from './ui.js';

export function getStatusName(status) {
    const names = {
        received: 'Pedido Recebido',
        preparing: 'Em Preparo',
        ready: 'Pronto para Retirada',
        completed: 'Pedido Retirado'
    };

    return names[status] || status;
}

export function loadTrackingInfo() {
    const order = state.currentOrder;
    const detailsContainer = document.getElementById('order-details');
    if (!detailsContainer) return;

    if (!order) {
        detailsContainer.innerHTML = '<p class="text-center">Nenhum pedido ativo. <a href="index.html">Faça um pedido</a></p>';
        return;
    }

    const steps = ['received', 'preparing', 'ready', 'completed'];
    const currentStepIndex = Math.max(steps.indexOf(order.status), 0);
    const orderItems = Array.isArray(order.items) ? order.items : [];
    const orderTotal = Number.isFinite(Number(order.total)) ? Number(order.total) : 0;
    const pointsEarned = Number.isFinite(Number(order.pontosGanhos)) ? Number(order.pontosGanhos) : 0;
    steps.forEach((step, index) => {
        const stepElement = document.querySelector(`.status-step[data-step="${step}"]`);
        if (!stepElement) return;

        if (index < currentStepIndex) {
            stepElement.classList.add('completed');
            stepElement.classList.remove('active');
        } else if (index === currentStepIndex) {
            stepElement.classList.add('active');
            stepElement.classList.remove('completed');
        } else {
            stepElement.classList.remove('active', 'completed');
        }
    });

    detailsContainer.innerHTML = `
        <h3>Pedido #${order.id}</h3>
        <div class="order-info-row"><span>Data:</span><span>${order.data}</span></div>
        <div class="order-info-row"><span>Unidade:</span><span>${order.unitName}</span></div>
        <div class="order-info-row"><span>Pagamento:</span><span>${order.paymentMethod === 'card' ? '💳 Cartão' : order.paymentMethod === 'pix' ? '📱 PIX' : '💵 Dinheiro'}</span></div>
        <div class="order-items-list">
            <strong>Itens do pedido:</strong>
            ${orderItems.map(item => `<div class="order-item"><span>${item.nome}</span><span>R$ ${item.precoUsado.toFixed(2)}</span></div>`).join('')}
        </div>
        <div class="order-info-row"><strong>Total:</strong><strong>R$ ${orderTotal.toFixed(2)}</strong></div>
        <div class="order-info-row"><span>⭐ Pontos ganhos:</span><span>+${pointsEarned}</span></div>
    `;

    if (order.status === 'ready' || order.status === 'completed') {
        document.getElementById('qr-retirada')?.classList.remove('hidden');
    } else {
        document.getElementById('qr-retirada')?.classList.add('hidden');
    }
    if (order.status === 'completed') {
        document.getElementById('order-rating')?.classList.remove('hidden');
    } else {
        document.getElementById('order-rating')?.classList.add('hidden');
    }

    simulateStatusUpdate(order);
}

export function simulateStatusUpdate(order) {
    const statusFlow = ['received', 'preparing', 'ready', 'completed'];
    let currentIndex = Math.max(statusFlow.indexOf(order.status), 0);
    if (order.status === 'completed') return;

    if (state.orderStatusInterval) clearInterval(state.orderStatusInterval);

    state.orderStatusInterval = setInterval(() => {
        if (currentIndex < statusFlow.length - 1) {
            currentIndex++;
            order.status = statusFlow[currentIndex];
            state.currentOrder = order;
            saveToLocalStorage();
            loadTrackingInfo();
            showToast(`Status do pedido atualizado: ${getStatusName(order.status)}`, 'info');
            if (order.status === 'completed') {
                clearInterval(state.orderStatusInterval);
                state.orderStatusInterval = null;
            }
        } else {
            clearInterval(state.orderStatusInterval);
            state.orderStatusInterval = null;
        }
    }, 10000);
}

export function reorder() {
    if (state.currentOrder && Array.isArray(state.currentOrder.items)) {
        state.cart = [...state.currentOrder.items];
        saveToLocalStorage();
        updateCartCount();
        showToast('Itens adicionados ao carrinho!', 'success');
        window.location.href = 'cart.html';
    }
}

export function submitRating() {
    const selectedStar = document.querySelector('.star.active');
    if (!selectedStar) {
        showToast('Selecione uma avaliação!', 'warning');
        return;
    }

    const rating = selectedStar.dataset.rating;
    showToast(`Obrigado pela avaliação de ${rating} estrelas! ⭐`, 'success');
}

export function initRatingStars() {
    const stars = document.querySelectorAll('.star');
    stars.forEach(star => {
        star.addEventListener('click', () => {
            const rating = star.dataset.rating;
            stars.forEach(currentStar => {
                currentStar.classList.remove('active');
                if (currentStar.dataset.rating <= rating) {
                    currentStar.classList.add('active');
                    currentStar.textContent = '★';
                } else {
                    currentStar.textContent = '☆';
                }
            });
        });
    });
}
