const THEME_STORAGE_KEY = 'raizes_theme';
const DARK_THEME = 'dark';
const LIGHT_THEME = 'light';

function getStoredTheme() {
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    return storedTheme === DARK_THEME ? DARK_THEME : LIGHT_THEME;
}

function getThemeLabel(theme) {
    return theme === DARK_THEME ? 'Modo claro' : 'Modo escuro';
}

function getThemeIcon(theme) {
    return theme === DARK_THEME ? '☀️' : '🌙';
}

function updateToggleContent(element, theme) {
    if (!element) return;

    element.setAttribute('aria-label', getThemeLabel(theme));
    element.setAttribute('title', getThemeLabel(theme));

    const icon = element.querySelector('[data-theme-icon]');
    const text = element.querySelector('[data-theme-text]');

    if (icon) icon.textContent = getThemeIcon(theme);
    if (text) text.textContent = getThemeLabel(theme);
}

function updateAllThemeToggles(theme) {
    document.querySelectorAll('[data-theme-toggle]').forEach(toggle => updateToggleContent(toggle, theme));
}

export function applyTheme(theme) {
    const resolvedTheme = theme === DARK_THEME ? DARK_THEME : LIGHT_THEME;
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    localStorage.setItem(THEME_STORAGE_KEY, resolvedTheme);
    updateAllThemeToggles(resolvedTheme);
}

export function bootstrapTheme() {
    applyTheme(getStoredTheme());
}

function createDesktopThemeToggle(theme) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'header-action theme-toggle-button';
    button.dataset.themeToggle = 'desktop';
    button.innerHTML = `
        <span class="header-action-icon" data-theme-icon>${getThemeIcon(theme)}</span>
        <span class="header-action-text" data-theme-text>${getThemeLabel(theme)}</span>
    `;
    button.addEventListener('click', () => toggleTheme());
    return button;
}

function createMobileThemeToggle(theme) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mobile-menu-link mobile-theme-toggle';
    button.dataset.themeToggle = 'mobile';
    button.innerHTML = `
        <span data-theme-icon>${getThemeIcon(theme)}</span>
        <span data-theme-text>${getThemeLabel(theme)}</span>
    `;
    button.addEventListener('click', () => toggleTheme());
    return button;
}

export function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    applyTheme(currentTheme === DARK_THEME ? LIGHT_THEME : DARK_THEME);
}

export function initThemeToggle() {
    const currentTheme = getStoredTheme();
    const headerActions = document.querySelector('.header-actions');
    const mobileMenu = document.getElementById('mobile-menu');

    if (headerActions && !headerActions.querySelector('[data-theme-toggle]')) {
        headerActions.prepend(createDesktopThemeToggle(currentTheme));
    }

    if (mobileMenu && !mobileMenu.querySelector('[data-theme-toggle]')) {
        mobileMenu.appendChild(createMobileThemeToggle(currentTheme));
    }

    updateAllThemeToggles(currentTheme);
}
