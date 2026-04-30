import { state, clearCurrentUserState, getCurrentUserIndex, normalizeEmail } from './state.js';
import { saveToLocalStorage } from './storage.js';
import { showToast, updateUserDisplay } from './ui.js';
import { showLoginModal } from './auth.js';

export function renderProfilePage() {
    if (!state.currentUser) {
        showLoginModal();
        return;
    }

    if (!Array.isArray(state.userAddresses)) {
        state.userAddresses = [];
    }

    const profileName = document.getElementById('profile-name');
    const profileEmail = document.getElementById('profile-email');
    const profilePhone = document.getElementById('profile-phone');
    const consentMarketing = document.getElementById('consent-marketing');

    if (profileName) profileName.value = state.currentUser.name || '';
    if (profileEmail) profileEmail.value = state.currentUser.email || '';
    if (profilePhone) profilePhone.value = state.currentUser.phone || '';
    if (consentMarketing) consentMarketing.checked = state.userPreferences.marketing || false;

    const addressContainer = document.getElementById('address-list');
    if (addressContainer) {
        if (state.userAddresses.length === 0) {
            addressContainer.innerHTML = '<p class="text-muted">Nenhum endereço cadastrado.</p>';
        } else {
            addressContainer.innerHTML = '';
            state.userAddresses.forEach((addr, index) => {
                const div = document.createElement('div');
                div.className = 'address-item';
                div.innerHTML = `
                    <div>${addr.street}, ${addr.number} - ${addr.neighborhood}</div>
                    <div class="address-actions">
                        <button class="btn-small btn-secondary" onclick="editAddress(${index})">Editar</button>
                        <button class="btn-small btn-remove" onclick="removeAddress(${index})">Excluir</button>
                    </div>
                `;
                addressContainer.appendChild(div);
            });
        }
    }
}

export function updateProfile() {
    const name = document.getElementById('profile-name')?.value?.trim();
    const email = document.getElementById('profile-email')?.value?.trim();
    const phone = document.getElementById('profile-phone')?.value?.trim();
    if (!state.currentUser) return;

    if (!name || !email) {
        showToast('Preencha nome e e-mail!', 'warning');
        return;
    }

    const normalizedEmail = normalizeEmail(email);
    const duplicatedUserIndex = state.users.findIndex(
        user => user.email === normalizedEmail && user.id !== state.currentUser.id
    );
    if (duplicatedUserIndex !== -1) {
        showToast('Este e-mail já está sendo usado por outra conta.', 'error');
        return;
    }

    state.currentUser.name = name;
    state.currentUser.email = normalizedEmail;
    state.currentUser.phone = phone || '';
    saveToLocalStorage();
    showToast('Perfil atualizado com sucesso!', 'success');
    updateUserDisplay();
}

export function updateConsent() {
    const marketing = document.getElementById('consent-marketing')?.checked;
    state.userPreferences.marketing = marketing;
    saveToLocalStorage();
    showToast('Preferências atualizadas!', 'success');
}

export function requestDataDeletion() {
    if (confirm('ATENÇÃO: Esta ação irá excluir permanentemente todos os seus dados (perfil, histórico de pedidos, pontos). Esta ação é irreversível. Deseja continuar?')) {
        const currentUserIndex = getCurrentUserIndex();
        if (currentUserIndex !== -1) state.users.splice(currentUserIndex, 1);

        clearCurrentUserState();
        localStorage.removeItem('raizes_user');
        localStorage.removeItem('raizes_current_order');
        localStorage.removeItem('raizes_cart');
        localStorage.removeItem('raizes_orders');
        localStorage.removeItem('raizes_points');
        localStorage.removeItem('raizes_history');
        localStorage.removeItem('raizes_addresses');
        localStorage.removeItem('raizes_preferences');
        localStorage.setItem('raizes_users', JSON.stringify(state.users));
        localStorage.removeItem('raizes_unit');
        showToast('Seus dados foram removidos conforme solicitado.', 'info');
        setTimeout(() => { window.location.href = 'index.html'; }, 2000);
    }
}

export function addAddress() {
    if (!Array.isArray(state.userAddresses)) {
        state.userAddresses = [];
    }

    const street = prompt('Digite o nome da rua:');
    const number = prompt('Digite o número:');
    const neighborhood = prompt('Digite o bairro:');

    if (street && number && neighborhood) {
        state.userAddresses.push({ street, number, neighborhood });
        saveToLocalStorage();
        renderProfilePage();
        showToast('Endereço adicionado!', 'success');
    }
}

export function editAddress(index) {
    if (!Array.isArray(state.userAddresses)) {
        state.userAddresses = [];
        return;
    }

    const addr = state.userAddresses[index];
    if (!addr) return;

    const street = prompt('Rua:', addr.street);
    const number = prompt('Número:', addr.number);
    const neighborhood = prompt('Bairro:', addr.neighborhood);

    if (street && number && neighborhood) {
        state.userAddresses[index] = { street, number, neighborhood };
        saveToLocalStorage();
        renderProfilePage();
        showToast('Endereço atualizado!', 'success');
    }
}

export function removeAddress(index) {
    if (!Array.isArray(state.userAddresses)) {
        state.userAddresses = [];
        return;
    }

    if (confirm('Remover este endereço?')) {
        state.userAddresses.splice(index, 1);
        saveToLocalStorage();
        renderProfilePage();
        showToast('Endereço removido!', 'success');
    }
}
