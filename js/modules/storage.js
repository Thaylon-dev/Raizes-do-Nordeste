import {
    state,
    applyUserState,
    clearCurrentUserState,
    createUserRecord,
    normalizeEmail,
    getCurrentUserIndex
} from './state.js';

function parseJSONSafely(value, fallback) {
    if (!value) return fallback;

    try {
        return JSON.parse(value);
    } catch {
        return fallback;
    }
}

function normalizeUsers(users) {
    return Array.isArray(users)
        ? users.map(user => createUserRecord(user, user))
        : [];
}

function migrateLegacyUser() {
    const savedUser = localStorage.getItem('raizes_user');
    if (!savedUser || state.users.length > 0) return;

    const legacyUser = parseJSONSafely(savedUser, null);
    if (!legacyUser) return;

    const migratedUser = createUserRecord(legacyUser, {
        points: parseInt(localStorage.getItem('raizes_points'), 10) || 0,
        history: parseJSONSafely(localStorage.getItem('raizes_history'), []),
        cart: parseJSONSafely(localStorage.getItem('raizes_cart'), []),
        orders: parseJSONSafely(localStorage.getItem('raizes_orders'), []),
        addresses: parseJSONSafely(localStorage.getItem('raizes_addresses'), []),
        preferences: parseJSONSafely(localStorage.getItem('raizes_preferences'), { marketing: false }),
        currentOrder: parseJSONSafely(localStorage.getItem('raizes_current_order'), null)
    });

    state.users = [migratedUser];
    localStorage.setItem('raizes_users', JSON.stringify(state.users));
}

export function loadFromLocalStorage() {
    const savedUnit = localStorage.getItem('raizes_unit');
    const savedUsers = localStorage.getItem('raizes_users');
    const savedSessionUser = localStorage.getItem('raizes_user');

    state.users = normalizeUsers(parseJSONSafely(savedUsers, []));
    localStorage.setItem('raizes_users', JSON.stringify(state.users));
    migrateLegacyUser();
    if (savedUnit) state.selectedUnit = parseInt(savedUnit, 10) || null;

    if (!savedSessionUser) {
        clearCurrentUserState();
        return;
    }

    const sessionUser = parseJSONSafely(savedSessionUser, null);
    if (!sessionUser) {
        clearCurrentUserState();
        localStorage.removeItem('raizes_user');
        return;
    }

    const userIndex = state.users.findIndex(
        user => user.id === sessionUser.id || user.email === normalizeEmail(sessionUser.email)
    );

    if (userIndex === -1) {
        clearCurrentUserState();
        localStorage.removeItem('raizes_user');
        return;
    }

    applyUserState(state.users[userIndex]);
    saveToLocalStorage();
}

export function saveToLocalStorage() {
    localStorage.setItem('raizes_unit', state.selectedUnit);

    if (state.currentUser) {
        const userIndex = getCurrentUserIndex();
        const userRecord = createUserRecord(state.currentUser, {
            points: state.userPoints,
            history: state.pointsHistory,
            cart: state.cart,
            orders: state.orders,
            addresses: state.userAddresses,
            preferences: state.userPreferences,
            currentOrder: state.currentOrder
        });

        if (userIndex === -1) state.users.push(userRecord);
        else state.users[userIndex] = userRecord;

        state.currentUser = {
            id: userRecord.id,
            name: userRecord.name,
            email: userRecord.email,
            phone: userRecord.phone,
            since: userRecord.since
        };

        localStorage.setItem('raizes_user', JSON.stringify(state.currentUser));
    } else {
        localStorage.removeItem('raizes_user');
    }

    localStorage.setItem('raizes_users', JSON.stringify(state.users));
}
