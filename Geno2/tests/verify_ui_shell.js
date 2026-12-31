const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const rootDir = path.resolve(__dirname, '..');
const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const loginHtml = fs.readFileSync(path.join(rootDir, 'login.html'), 'utf8');
const cssText = fs.readFileSync(path.join(rootDir, 'css', 'clinical-theme.css'), 'utf8');

// 1. Verify all 8 sidebar navigation views exist in index.html
const requiredViews = [
    'dashboard', 'symptoms', 'genetics', 'diseases',
    'urine', 'reports', 'database', 'settings'
];
requiredViews.forEach(v => {
    assert.ok(indexHtml.includes(`data-view="${v}"`), `Missing sidebar button data-view="${v}"`);
    assert.ok(indexHtml.includes(`id="view-${v}"`), `Missing view section id="view-${v}"`);
});

// 2. Verify topbar elements (branding/title, language, theme, notifications, profile)
[
    'topbarPageTitle', 'topbarBreadcrumb', 'languageSelect',
    'themeToggleBtn', 'notifDropdown', 'navAvatar', 'navUserName'
].forEach(id => {
    assert.ok(indexHtml.includes(`id="${id}"`), `Missing topbar element #${id}`);
});

// 3. Verify responsive breakpoints & clinical palette in CSS
assert.ok(cssText.includes('@media (max-width: 1200px)'), 'Missing tablet/laptop breakpoint');
assert.ok(cssText.includes('@media (max-width: 1024px)'), 'Missing mobile drawer breakpoint');
assert.ok(cssText.includes('@media (max-width: 640px)'), 'Missing small mobile breakpoint');
assert.ok(cssText.includes('--sidebar-bg: #0b192c'), 'Missing deep navy sidebar token');
assert.ok(cssText.includes('--bg-canvas: #f3f7fb'), 'Missing light clinical canvas token');
assert.ok(cssText.includes('--accent-teal: #0d9488'), 'Missing teal accent token');
assert.ok(cssText.includes('--accent-cyan: #0891b2'), 'Missing cyan accent token');

// 4. Verify login.html preserves auth keys and handlers
[
    'geno_registered_users', 'geno_user_session', 'handleSignIn',
    'handleCreateAccount', 'openForgotModal', 'submitForgot', 'theparasvasurkar@gmail.com'
].forEach(token => {
    assert.ok(loginHtml.includes(token), `Missing auth compatibility token in login.html: ${token}`);
});

// 5. Verify zero invented patient stats in Dashboard HTML
const dashboardStart = indexHtml.indexOf('id="view-dashboard"');
const dashboardEnd = indexHtml.indexOf('id="view-symptoms"');
const dashboardHtml = indexHtml.slice(dashboardStart, dashboardEnd);
assert.ok(!dashboardHtml.match(/\b(99\.|98\.|95% accuracy|10,000\+ patients|12,450)\b/i), 'Dashboard must not contain invented patient stats or fake accuracy');
assert.ok(dashboardHtml.includes('id="dashboardRecentList"'), 'Dashboard must include real recent assessments container');

// 6. Execute login.html inline script in VM to verify preset auth flow
const loginScriptMatch = loginHtml.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(loginScriptMatch, 'Missing script block in login.html');
const storage = new Map();
const loginElements = {
    signinEmail: { value: 'theparasvasurkar@gmail.com' },
    signinPassword: { value: 'Password123' },
    toastMsg: { textContent: '', classList: { add() {}, remove() {} } },
    signinEmailWrap: { classList: { add() {}, remove() {} } },
    signinEmailErr: { textContent: '', classList: { add() {}, remove() {} } },
    signinPasswordWrap: { classList: { add() {}, remove() {} } },
    signinPasswordErr: { textContent: '', classList: { add() {}, remove() {} } }
};
const loginSandbox = {
    console, JSON, Date,
    setTimeout: (fn) => fn(),
    alert: (m) => { throw new Error('Unexpected login alert: ' + m); },
    localStorage: {
        getItem: k => storage.has(k) ? storage.get(k) : null,
        setItem: (k, v) => storage.set(k, String(v)),
        removeItem: k => storage.delete(k)
    },
    window: { location: { href: '' }, addEventListener() {} },
    document: {
        getElementById: id => loginElements[id] || null,
        querySelectorAll: () => []
    }
};
vm.createContext(loginSandbox);
vm.runInContext(loginScriptMatch[1], loginSandbox);
vm.runInContext('handleSignIn({ preventDefault() {} });', loginSandbox);

const savedSess = JSON.parse(storage.get('geno_user_session') || 'null');
assert.ok(savedSess && savedSess.isLoggedIn === true && savedSess.email === 'theparasvasurkar@gmail.com', 'Preset sign-in must create valid geno_user_session');
assert.strictEqual(loginSandbox.window.location.href, 'index.html', 'Successful sign-in must redirect to index.html');

console.log('PASS: 8-view desktop/mobile shell, clinical CSS tokens, Dashboard integrity, and login.html auth flow verified.');
