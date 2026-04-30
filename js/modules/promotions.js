import { promotionsData } from './data.js';

export function renderPromotionsPage() {
    const container = document.getElementById('promotions-container');
    if (!container) return;

    container.innerHTML = '';
    promotionsData.forEach(promo => {
        const card = document.createElement('div');
        card.className = 'promotion-card';
        card.innerHTML = `
            <div class="promotion-card-top">
                <span class="promo-badge">🔥 PROMOÇÃO</span>
                <span class="promotion-validity">📅 ${promo.validade}</span>
            </div>
            <h4>${promo.titulo}</h4>
            <p class="promotion-description">${promo.descricao}</p>
            <div class="promotion-footer">
                <span class="promotion-pill">Oferta especial</span>
                <button class="btn-primary" onclick="location.href='index.html'">Aproveitar</button>
            </div>
        `;
        container.appendChild(card);
    });
}
