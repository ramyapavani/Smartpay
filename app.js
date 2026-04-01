/**
 * SmartPay Core Logic - Aurora Edition
 * Features: Phone Authentication, Theme Management, SVG Icon Registry
 */

// 1. Theme Management System
const ThemeManager = {
    init() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateToggleIcon(savedTheme);
        window.dispatchEvent(new CustomEvent('themechanged', { detail: { theme: savedTheme } }));
    },
    toggle() {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        this.updateToggleIcon(next);
        window.dispatchEvent(new CustomEvent('themechanged', { detail: { theme: next } }));
    },
    updateToggleIcon(theme) {
        document.querySelectorAll('.sun-icon').forEach(el => el.style.display = theme === 'dark' ? 'none' : 'block');
        document.querySelectorAll('.moon-icon').forEach(el => el.style.display = theme === 'dark' ? 'block' : 'none');
    }
};

// 2. SVG Icon Registry - Premium Aurora Set
const UI = {
    icons: {
        payment: `<svg class="icon" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`,
        dashboard: `<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
        history: `<svg class="icon" viewBox="0 0 24 24"><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="9"/></svg>`,
        user: `<svg class="icon" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
        phone: `<svg class="icon" viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
        sun: `<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
        moon: `<svg class="icon" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`,
        check: `<svg class="icon" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>`,
        upi: `<svg class="icon" viewBox="0 0 24 24"><path d="M2 12h20M7 7l5 5-5 5"/></svg>`,
        visa: `<svg class="icon" viewBox="0 0 24 24"><path d="M10 9h4l2 6h-2l-1-3H11l-1 3H8l2-6z"/></svg>`,
        master: `<svg class="icon" viewBox="0 0 24 24"><circle cx="8" cy="12" r="5"/><circle cx="16" cy="12" r="5"/></svg>`
    },
    injectIcons() {
        document.querySelectorAll('[data-icon]').forEach(el => {
            const name = el.getAttribute('data-icon');
            if (this.icons[name]) el.innerHTML = this.icons[name];
        });
    },
    showAlert(msg, type = 'info') {
        const div = document.createElement('div');
        div.className = `alert alert-${type} fade-in`;
        div.style = `position: fixed; top: 20px; right: 20px; padding: 1rem 2rem; border-radius: 8px; background: ${type === 'error' ? '#ef4444' : '#10b981'}; color: white; box-shadow: 0 4px 12px rgba(0,0,0,0.1); z-index: 9999;`;
        div.textContent = msg;
        document.body.appendChild(div);
        setTimeout(() => div.remove(), 3000);
    }
};

// 3. Authentication & Session - Phone Pivot
const Auth = {
    // Mock User for testing
    MOCK_USER: { phone: '9876543210', password: '123456', name: 'Test User' },

    init() {
        // Prepare mock data if not present
        const users = JSON.parse(localStorage.getItem('users')) || [];
        if (!users.find(u => u.phone === this.MOCK_USER.phone)) {
            users.push(this.MOCK_USER);
            localStorage.setItem('users', JSON.stringify(users));
        }
    },
    login(phone, password) {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.phone === phone && u.password === password);
        if (user) {
            localStorage.setItem('currentUser', JSON.stringify(user));
            return true;
        }
        return false;
    },
    register(name, phone, password) {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        if (users.find(u => u.phone === phone)) return false;
        const newUser = { name, phone, password };
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        return true;
    },
    logout() {
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    },
    checkSession() {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        if (!user && !window.location.pathname.includes('login.html') && !window.location.pathname.includes('register.html') && !window.location.pathname.includes('index.html')) {
            window.location.href = 'login.html';
        }
        return user;
    }
};

// 4. Payment Management
const Payments = {
    save(method, amount) {
        const payments = JSON.parse(localStorage.getItem('payments')) || [];
        const newPayment = {
            id: 'TXN' + Date.now(),
            method,
            amount: parseFloat(amount),
            date: new Date().toISOString()
        };
        payments.push(newPayment);
        localStorage.setItem('payments', JSON.stringify(payments));
        return newPayment;
    },
    getHistory() {
        return JSON.parse(localStorage.getItem('payments')) || [];
    }
};

// Initialization on DOM Load
document.addEventListener('DOMContentLoaded', () => {
    ThemeManager.init();
    UI.injectIcons();
    Auth.init();
    Auth.checkSession();
});

function toggleTheme() { ThemeManager.toggle(); }
function logout() { Auth.logout(); }