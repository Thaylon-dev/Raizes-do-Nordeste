import { rewardsData } from './data.js';
import { state } from './state.js';
import { saveToLocalStorage } from './storage.js';
import { showToast, updatePointsDisplay } from './ui.js';
import { showLoginModal } from './auth.js';

export function renderLoyaltyPage() {
    if (!state.currentUser) {
        showLoginModal();
        return;
    }

    if (!Array.isArray(state.pointsHistory)) {
        state.pointsHistory = [];
    }

    updatePointsDisplay();

    const rewardsContainer = document.getElementById('rewards-list');
    if (rewardsContainer) {
        rewardsContainer.innerHTML = '';
        rewardsData.forEach(reward => {
            const canRedeem = state.userPoints >= reward.pontos;
            const rewardDiv = document.createElement('div');
            rewardDiv.className = `reward-item ${!canRedeem ? 'disabled' : ''}`;
            rewardDiv.innerHTML = `
                <div class="reward-info">
                    <span class="reward-name">${reward.nome}</span>
                    <span class="reward-points">${reward.pontos} pontos</span>
                    <span class="reward-description">${reward.descricao}</span>
                </div>
                <div class="reward-actions">
                    <button class="btn-primary btn-small" onclick="redeemReward(${reward.id})" ${!canRedeem ? 'disabled' : ''}>
                        Resgatar
                    </button>
                </div>
            `;
            rewardsContainer.appendChild(rewardDiv);
        });
    }

    const historyContainer = document.getElementById('points-history');
    if (historyContainer) {
        if (state.pointsHistory.length === 0) {
            historyContainer.innerHTML = '<div class="empty-history">Nenhum registro de pontos ainda.</div>';
        } else {
            historyContainer.innerHTML = '';
            state.pointsHistory.slice(0, 20).forEach(record => {
                const date = new Date(record.data).toLocaleDateString();
                const div = document.createElement('div');
                div.className = 'history-item';
                div.innerHTML = `
                    <span class="history-date">${date}</span>
                    <span class="history-description">${record.descricao}</span>
                    <span class="history-points ${record.pontos > 0 ? 'earned' : 'spent'}">${record.pontos > 0 ? '+' : ''}${record.pontos}</span>
                `;
                historyContainer.appendChild(div);
            });
        }
    }
}

export function redeemReward(rewardId) {
    const reward = rewardsData.find(item => item.id === rewardId);
    if (!reward) return;

    if (state.userPoints < reward.pontos) {
        showToast('Pontos insuficientes!', 'error');
        return;
    }

    if (!Array.isArray(state.pointsHistory)) {
        state.pointsHistory = [];
    }

    state.userPoints -= reward.pontos;
    state.pointsHistory.unshift({
        data: new Date().toISOString(),
        descricao: `Resgate: ${reward.nome}`,
        pontos: -reward.pontos
    });
    saveToLocalStorage();
    updatePointsDisplay();
    renderLoyaltyPage();
    showToast(`🎉 Recompensa resgatada: ${reward.nome}!`, 'success');
}
