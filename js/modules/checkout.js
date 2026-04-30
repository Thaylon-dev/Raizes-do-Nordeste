import { menuData } from './data.js';
import { state } from './state.js';
import { saveToLocalStorage } from './storage.js';
import { showToast, updateCartCount, updatePointsDisplay } from './ui.js';

export function updateMoneyChange() {
    const totalElement = document.getElementById('final-total');
    if (!totalElement) return;

    const totalText = totalElement.innerText;
    const total = parseFloat(totalText.replace('Total: R$ ', '').replace(',', '.'));
    if (Number.isNaN(total)) return;

    const cashInput = document.getElementById('money-amount');
    if (!cashInput) return;

    const cash = parseFloat(cashInput.value);
    let changeDisplay = document.getElementById('change-display');
    if (!changeDisplay) {
        changeDisplay = document.createElement('div');
        changeDisplay.id = 'change-display';
        cashInput.parentElement?.appendChild(changeDisplay);
    }

    if (!isNaN(cash) && cash >= total) {
        const change = cash - total;
        changeDisplay.innerHTML = `<span style="color: green;">✅ Troco: R$ ${change.toFixed(2)}</span>`;
    } else if (!isNaN(cash) && cash < total) {
        const falta = (total - cash).toFixed(2);
        changeDisplay.innerHTML = `<span style="color: red;">❌ Faltam R$ ${falta}</span>`;
    } else {
        changeDisplay.innerHTML = '';
    }
}

export function initPaymentForms() {
    const paymentRadios = document.querySelectorAll('input[name="payment"]');
    paymentRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            const pixForm = document.getElementById('pix-form');
            const moneyForm = document.getElementById('money-form');
            if (!pixForm || !moneyForm) return;

            if (state.pixTimerInterval && radio.value !== 'pix') {
                clearInterval(state.pixTimerInterval);
                state.pixTimerInterval = null;
                document.getElementById('pix-timer')?.parentElement?.classList.remove('warning');
            }

            pixForm.classList.add('hidden');
            moneyForm.classList.add('hidden');

            if (radio.value === 'pix') {
                pixForm.classList.remove('hidden');
                startPixTimer();
            }
            if (radio.value === 'money') {
                moneyForm.classList.remove('hidden');
                const moneyInput = document.getElementById('money-amount');
                if (moneyInput && !moneyInput.dataset.boundChangeListener) {
                    moneyInput.addEventListener('input', updateMoneyChange);
                    moneyInput.dataset.boundChangeListener = 'true';
                }
                updateMoneyChange();
            }
        });
    });

    const defaultPayment = document.querySelector('input[name="payment"]:checked');
    if (defaultPayment) {
        defaultPayment.dispatchEvent(new Event('change'));
    }
}

export function startPixTimer() {
    if (state.pixTimerInterval) clearInterval(state.pixTimerInterval);

    let timeLeft = 300;
    const timerElement = document.getElementById('pix-timer');
    if (!timerElement) return;

    timerElement.parentElement?.classList.remove('warning');
    state.pixTimerInterval = setInterval(() => {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        if (timeLeft <= 60) timerElement.parentElement?.classList.add('warning');
        if (timeLeft <= 0) {
            clearInterval(state.pixTimerInterval);
            state.pixTimerInterval = null;
            timerElement.textContent = 'Expirado!';
            timerElement.parentElement?.classList.add('warning');
            showToast('Tempo do PIX expirado!', 'error');
        }
        timeLeft--;
    }, 1000);
}

export function renderCheckoutSummary() {
    const container = document.getElementById('checkout-summary');
    const totalElement = document.getElementById('final-total');
    if (!container || !totalElement) return;

    if (!Array.isArray(state.cart)) {
        state.cart = [];
    }

    const subtotal = state.cart.reduce((sum, item) => sum + item.precoUsado, 0);
    const discount = Math.floor(state.userPoints / 100) * 10;
    const maxDiscount = Math.min(discount, subtotal);
    const total = subtotal - maxDiscount;

    container.innerHTML = '';
    state.cart.forEach(item => {
        const div = document.createElement('div');
        div.className = 'order-info-row';
        div.innerHTML = `<span>${item.nome}</span><span>R$ ${item.precoUsado.toFixed(2)}</span>`;
        container.appendChild(div);
    });

    const subtotalRow = document.createElement('div');
    subtotalRow.className = 'order-info-row';
    subtotalRow.innerHTML = `<strong>Subtotal</strong><strong>R$ ${subtotal.toFixed(2)}</strong>`;
    container.appendChild(subtotalRow);

    const discountRow = document.createElement('div');
    discountRow.className = 'order-info-row';
    discountRow.innerHTML = `Desconto pontos<strong>- R$ ${maxDiscount.toFixed(2)}</strong>`;
    container.appendChild(discountRow);

    totalElement.innerHTML = `Total: R$ ${total.toFixed(2)}`;
}

export function processPayment() {
    if (!state.currentUser) {
        showToast('Faça login para finalizar o pedido!', 'warning');
        window.location.href = 'index.html';
        return;
    }

    if (!Array.isArray(state.cart)) {
        state.cart = [];
    }

    if (!Array.isArray(state.orders)) {
        state.orders = [];
    }

    if (!Array.isArray(state.pointsHistory)) {
        state.pointsHistory = [];
    }

    if (state.cart.length === 0) {
        showToast('Carrinho vazio!', 'error');
        return;
    }

    const selectedPayment = document.querySelector('input[name="payment"]:checked');
    if (!selectedPayment) {
        showToast('Selecione uma forma de pagamento.', 'warning');
        return;
    }

    const paymentMethod = selectedPayment.value;
    let paymentMessage = '';

    if (paymentMethod === 'pix') {
        paymentMessage = 'Pagamento via PIX confirmado!';
    } else if (paymentMethod === 'money') {
        const cashAmount = parseFloat(document.getElementById('money-amount')?.value);
        const subtotalValue = state.cart.reduce((sum, item) => sum + item.precoUsado, 0);
        const discountValue = Math.floor(state.userPoints / 100) * 10;
        const maxDiscountValue = Math.min(discountValue, subtotalValue);
        const totalValue = subtotalValue - maxDiscountValue;
        if (isNaN(cashAmount) || cashAmount < totalValue) {
            showToast(`Valor insuficiente! Total: R$ ${totalValue.toFixed(2)}`, 'error');
            return;
        }

        const change = cashAmount - totalValue;
        paymentMessage = `Pagamento em dinheiro. Troco: R$ ${change.toFixed(2)}`;
    }

    const subtotal = state.cart.reduce((sum, item) => sum + item.precoUsado, 0);
    const discount = Math.floor(state.userPoints / 100) * 10;
    const maxDiscount = Math.min(discount, subtotal);
    const total = subtotal - maxDiscount;
    const pointsSpent = maxDiscount * 10;

    if (pointsSpent > 0) {
        state.userPoints -= pointsSpent;
        state.pointsHistory.unshift({
            data: new Date().toISOString(),
            descricao: `Desconto de R$ ${maxDiscount.toFixed(2)} no pedido`,
            pontos: -pointsSpent
        });
    }

    const newPoints = Math.floor(total / 10);
    if (newPoints > 0) {
        state.userPoints += newPoints;
        state.pointsHistory.unshift({
            data: new Date().toISOString(),
            descricao: `Pedido #${Date.now()} - Valor R$ ${total.toFixed(2)}`,
            pontos: newPoints
        });
    }

    const order = {
        id: Date.now(),
        data: new Date().toLocaleString(),
        items: [...state.cart],
        subtotal,
        desconto: maxDiscount,
        total,
        pontosGanhos: newPoints,
        pontosUsados: pointsSpent,
        paymentMethod,
        status: 'received',
        unitId: state.selectedUnit,
        unitName: menuData.unidades.find(unit => unit.id === state.selectedUnit)?.nome,
        userName: state.currentUser?.name
    };

    state.orders.unshift(order);
    state.currentOrder = order;
    if (state.pixTimerInterval) {
        clearInterval(state.pixTimerInterval);
        state.pixTimerInterval = null;
    }
    saveToLocalStorage();
    updatePointsDisplay();
    state.cart = [];
    updateCartCount();
    saveToLocalStorage();
    showToast(paymentMessage, 'success');
    setTimeout(() => { window.location.href = 'tracking.html'; }, 1500);
}
