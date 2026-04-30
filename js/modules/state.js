export const state = {
    currentUser: null,
    userPoints: 0,
    pointsHistory: [],
    currentOrder: null,
    selectedUnit: null,
    cart: [],
    orders: [],
    userAddresses: [],
    userPreferences: { marketing: false },
    currentTrackingOrder: null,
    pixTimerInterval: null,
    orderStatusInterval: null,
    users: []
};

function ensureArray(value) {
    return Array.isArray(value) ? value : [];
}

function ensurePreferences(value) {
    return value && typeof value === 'object' ? value : { marketing: false };
}

function ensureNumber(value, fallback = 0) {
    return Number.isFinite(value) ? value : fallback;
}

function normalizeCartItem(item) {
    if (!item || typeof item !== 'object') return null;

    const fallbackPrice = Number(item.precoPromo ?? item.preco ?? item.precoUsado);
    const usedPrice = Number(item.precoUsado ?? fallbackPrice);
    const normalizedPrice = Number.isFinite(usedPrice) ? usedPrice : 0;

    return {
        ...item,
        id: Number(item.id),
        nome: item.nome || 'Item sem nome',
        preco: Number.isFinite(Number(item.preco)) ? Number(item.preco) : normalizedPrice,
        precoPromo: Number.isFinite(Number(item.precoPromo)) ? Number(item.precoPromo) : undefined,
        precoUsado: normalizedPrice,
        quantity: Number.isFinite(Number(item.quantity)) && Number(item.quantity) > 0 ? Number(item.quantity) : 1
    };
}

function normalizeCartItems(items) {
    return ensureArray(items)
        .map(normalizeCartItem)
        .filter(item => item && Number.isFinite(item.id));
}

function normalizeOrder(order) {
    if (!order || typeof order !== 'object') return null;

    return {
        ...order,
        items: normalizeCartItems(order.items),
        total: ensureNumber(Number(order.total), 0)
    };
}

function normalizeOrders(orders) {
    return ensureArray(orders)
        .map(normalizeOrder)
        .filter(Boolean);
}

function normalizePointRecord(record) {
    if (!record || typeof record !== 'object') return null;

    return {
        data: record.data || new Date().toISOString(),
        descricao: record.descricao || 'Movimentacao de pontos',
        pontos: ensureNumber(Number(record.pontos), 0)
    };
}

function normalizePointsHistory(history) {
    return ensureArray(history)
        .map(normalizePointRecord)
        .filter(Boolean);
}

function normalizeAddress(address) {
    if (!address || typeof address !== 'object') return null;

    return {
        street: address.street?.trim() || '',
        number: address.number?.toString().trim() || '',
        neighborhood: address.neighborhood?.trim() || ''
    };
}

function normalizeAddresses(addresses) {
    return ensureArray(addresses)
        .map(normalizeAddress)
        .filter(address => address && address.street && address.number && address.neighborhood);
}

export function normalizeEmail(email) {
    return (email || '').trim().toLowerCase();
}

export function createUserRecord({ id, name, email, phone, since }, userState = {}) {
    return {
        id: id || Date.now(),
        name: name?.trim() || '',
        email: normalizeEmail(email),
        phone: phone?.trim() || '',
        since: since || new Date().toISOString(),
        points: ensureNumber(Number(userState.points), 0),
        history: normalizePointsHistory(userState.history),
        cart: normalizeCartItems(userState.cart),
        orders: normalizeOrders(userState.orders),
        addresses: normalizeAddresses(userState.addresses),
        preferences: ensurePreferences(userState.preferences),
        currentOrder: normalizeOrder(userState.currentOrder)
    };
}

export function findUserIndexByEmail(email) {
    const normalizedEmail = normalizeEmail(email);
    return state.users.findIndex(user => user.email === normalizedEmail);
}

export function getCurrentUserIndex() {
    if (!state.currentUser) return -1;
    return state.users.findIndex(
        user => user.id === state.currentUser.id || user.email === normalizeEmail(state.currentUser.email)
    );
}

export function applyUserState(user) {
    if (!user) return;

    const normalizedUser = createUserRecord(user, user);
    state.currentUser = {
        id: normalizedUser.id,
        name: normalizedUser.name,
        email: normalizedUser.email,
        phone: normalizedUser.phone,
        since: normalizedUser.since
    };
    state.userPoints = normalizedUser.points;
    state.pointsHistory = normalizedUser.history;
    state.cart = normalizedUser.cart;
    state.orders = normalizedUser.orders;
    state.userAddresses = normalizedUser.addresses;
    state.userPreferences = normalizedUser.preferences;
    state.currentOrder = normalizedUser.currentOrder;
}

export function clearCurrentUserState() {
    if (state.pixTimerInterval) {
        clearInterval(state.pixTimerInterval);
        state.pixTimerInterval = null;
    }

    if (state.orderStatusInterval) {
        clearInterval(state.orderStatusInterval);
        state.orderStatusInterval = null;
    }

    state.currentUser = null;
    state.userPoints = 0;
    state.pointsHistory = [];
    state.currentOrder = null;
    state.currentTrackingOrder = null;
    state.cart = [];
    state.orders = [];
    state.userAddresses = [];
    state.userPreferences = { marketing: false };
}
