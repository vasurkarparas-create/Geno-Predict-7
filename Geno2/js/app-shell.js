/* ==========================================================================
   GENOPREDICT & HEALTH 2.0 — APP SHELL, ROUTER & WORKSPACE CONTROLLER
   Manages 8-view sidebar navigation, single-disease workspaces, dashboard,
   research database, reports history, notifications, and profile settings.
   ========================================================================== */

let currentView = 'dashboard';
let activeGeneticsSubFilter = 'all';
let activeDiseasesSubFilter = 'all';
const clinicalNotifications = [];

const VIEW_META = {
    dashboard: { title: "Research Dashboard", crumb: "Overview & Modules" },
    symptoms: { title: "Symptom Screening", crumb: "Early Triage & Matching" },
    genetics: { title: "Genetic Analysis", crumb: "25 Hereditary & Chromosomal Disorders" },
    diseases: { title: "Disease Screening", crumb: "18 Infectious, Mental & Lifestyle Modules" },
    urine: { title: "Urine Analysis", crumb: "Dipstick & Physical Urinalysis" },
    reports: { title: "Results & Reports", crumb: "Session Assessments & Exports" },
    database: { title: "Research Database", crumb: "44 Conditions Reference Catalog" },
    validation: { title: "Validation & Global Health Impact", crumb: "Epidemiology, Early Detection, Pre/Post Labs & Validation" },
    settings: { title: "Settings & Profile", crumb: "Account, Locale & Preferences" }
};

function navigateTo(viewName) {
    if (!VIEW_META[viewName]) viewName = 'dashboard';
    currentView = viewName;

    document.querySelectorAll('.app-view').forEach(v => v.classList.remove('active'));
    const targetView = document.getElementById(`view-${viewName}`);
    if (targetView) targetView.classList.add('active');

    document.querySelectorAll('.sidebar-item').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    const titleEl = document.getElementById('topbarPageTitle');
    const crumbEl = document.getElementById('topbarBreadcrumb');
    if (titleEl) titleEl.textContent = getTranslation(`view_${viewName}_title`) || VIEW_META[viewName].title;
    if (crumbEl) crumbEl.textContent = getTranslation(`view_${viewName}_crumb`) || VIEW_META[viewName].crumb;

    closeMobileSidebar();

    if (viewName === 'urine') {
        openConditionWorkspace('urine_detection', { stayInUrineView: true });
    } else if (viewName === 'dashboard') {
        refreshDashboardData();
    } else if (viewName === 'reports') {
        refreshReportsHistory();
    } else if (viewName === 'database') {
        renderResearchDatabase();
    } else if (viewName === 'validation') {
        if (typeof renderValidationView === 'function') renderValidationView();
    } else if (viewName === 'settings') {
        populateSettingsForm();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMobileSidebar() {
    const sb = document.getElementById('appSidebar');
    const bd = document.getElementById('sidebarBackdrop');
    if (sb) sb.classList.toggle('open');
    if (bd) bd.classList.toggle('active');
}

function closeMobileSidebar() {
    const sb = document.getElementById('appSidebar');
    const bd = document.getElementById('sidebarBackdrop');
    if (sb) sb.classList.remove('open');
    if (bd) bd.classList.remove('active');
}

// ==========================================================================
// NOTIFICATIONS CENTER (REAL SESSION ALERTS ONLY — NO INVENTED COUNTS)
// ==========================================================================
function toggleNotifications(e) {
    if (e) e.stopPropagation();
    const dd = document.getElementById('notifDropdown');
    if (dd) dd.classList.toggle('open');
}

function addClinicalNotification(item) {
    clinicalNotifications.unshift(item);
    if (clinicalNotifications.length > 10) clinicalNotifications.pop();
    renderNotifications();
}

function renderNotifications() {
    const dot = document.getElementById('notifCountDot');
    const body = document.getElementById('notifDropdownBody');
    if (dot) {
        dot.textContent = clinicalNotifications.length;
        dot.classList.toggle('visible', clinicalNotifications.length > 0);
    }
    if (!body) return;

    if (clinicalNotifications.length === 0) {
        const emptyTxt = getTranslation('notif_empty') || 'No urgent clinical alerts triggered in this session.';
        body.innerHTML = `<div class="notif-empty">${emptyTxt}</div>`;
        return;
    }

    body.innerHTML = clinicalNotifications.map(n => `
        <div class="notif-item ${n.level === 'urgent' ? 'urgent' : 'warning'}">
            <div style="font-weight:700; margin-bottom:2px;">${n.title}</div>
            <div style="opacity:0.9; font-size:12px;">${n.detail}</div>
            <div style="margin-top:6px; display:flex; justify-content:space-between; align-items:center;">
                <span class="mono" style="font-size:11px;">${new Date(n.time).toLocaleTimeString()}</span>
                <button type="button" class="btn btn-secondary btn-sm" onclick="openConditionWorkspace('${n.disorderKey}'); toggleNotifications();">Inspect</button>
            </div>
        </div>
    `).join('');
}

function clearClinicalNotifications() {
    clinicalNotifications.length = 0;
    renderNotifications();
}

// ==========================================================================
// DASHBOARD RENDERER (ZERO INVENTED STATS)
// ==========================================================================
function refreshDashboardData() {
    const recentContainer = document.getElementById('dashboardRecentList');
    if (!recentContainer) return;

    let history = [];
    try {
        history = JSON.parse(localStorage.getItem('geno_assessment_history') || '[]');
        if (!Array.isArray(history)) history = [];
    } catch (e) {
        history = [];
    }

    if (history.length === 0) {
        recentContainer.innerHTML = `
            <div class="empty-state-box">
                <strong>No Assessments Recorded Yet</strong>
                <p>Run any Genetic Analysis, Disease Screening, or Urine Analysis module to log real session assessments here.</p>
                <div style="margin-top:12px;">
                    <button type="button" class="btn btn-secondary btn-sm" onclick="navigateTo('symptoms')">Start with Symptom Screening</button>
                </div>
            </div>`;
        return;
    }

    recentContainer.innerHTML = history.slice(0, 5).map(item => `
        <div class="recent-item">
            <div>
                <div class="recent-item-title">${item.name}</div>
                <div class="recent-item-meta">${item.category} • ${new Date(item.timestamp).toLocaleString()}</div>
            </div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span class="risk-badge ${item.badgeClass}">${item.status}</span>
                <button type="button" class="btn btn-secondary btn-sm" onclick="openConditionWorkspace('${item.key}')">Open</button>
            </div>
        </div>
    `).join('');
}

// ==========================================================================
// CONDITION DIRECTORIES (GENETICS & DISEASE SCREENING)
// ==========================================================================
function getLocalizedDisorderName(key) {
    const lang = localStorage.getItem('geno_lang') || 'en';
    if (I18N[lang] && I18N[lang].disorders && I18N[lang].disorders[key]) {
        return I18N[lang].disorders[key];
    }
    return (disorders[key] && disorders[key].name) || key;
}

function renderConditionDirectory(moduleGroup) {
    const containerId = moduleGroup === 'genetics' ? 'geneticsDirectoryGrid' : 'diseasesDirectoryGrid';
    const searchId = moduleGroup === 'genetics' ? 'geneticsSearchInput' : 'diseasesSearchInput';
    const container = document.getElementById(containerId);
    if (!container) return;

    const query = ((document.getElementById(searchId) || {}).value || '').toLowerCase().trim();
    const subFilter = moduleGroup === 'genetics' ? activeGeneticsSubFilter : activeDiseasesSubFilter;

    const groups = {};
    Object.keys(disorders).forEach(key => {
        const d = disorders[key];
        if (d.moduleGroup !== moduleGroup) return;
        if (subFilter !== 'all' && d.subGroup !== subFilter) return;

        const locName = getLocalizedDisorderName(key);
        const searchTarget = `${locName} ${d.name} ${d.gene || ''} ${d.locus || ''} ${d.category} ${key}`.toLowerCase();
        if (query && !searchTarget.includes(query)) return;

        if (!groups[d.subGroup]) groups[d.subGroup] = [];
        groups[d.subGroup].push({ key, d, locName });
    });

    const groupKeys = Object.keys(groups);
    if (groupKeys.length === 0) {
        container.innerHTML = `<div class="empty-state-box"><strong>No matching conditions found</strong><p>Try clearing the search query or switching category filters.</p></div>`;
        return;
    }

    container.innerHTML = groupKeys.map(gName => {
        const cards = groups[gName].map(({ key, d, locName }) => `
            <div class="disorder-btn ${selectedDisorder === key ? 'selected' : ''}" data-disorder="${key}" onclick="openConditionWorkspace('${key}')">
                <div class="disorder-card-top">
                    <span class="disorder-code-tag">${d.gene || d.subGroup}</span>
                    <a href="${d.infoUrl}" target="_blank" rel="noopener noreferrer" class="info-link" onclick="event.stopPropagation()">Reference</a>
                </div>
                <div class="disorder-name">${locName}</div>
                <div class="disorder-meta">${d.locus || d.category}</div>
                <div class="disorder-card-actions">
                    <span>Open Input Workspace</span>
                    <span>→</span>
                </div>
            </div>
        `).join('');

        return `
            <div class="disorder-section-block">
                <div class="category-title">
                    <span>${gName}</span>
                    <span class="badge badge-neutral">${groups[gName].length} modules</span>
                </div>
                <div class="disorder-grid">${cards}</div>
            </div>
        `;
    }).join('');
}

function setDirectorySubFilter(moduleGroup, subGroup, btn) {
    const barId = moduleGroup === 'genetics' ? 'geneticsFilterBar' : 'diseasesFilterBar';
    document.querySelectorAll(`#${barId} .symptom-chip`).forEach(b => b.classList.remove('active-filter'));
    if (btn) btn.classList.add('active-filter');

    if (moduleGroup === 'genetics') {
        activeGeneticsSubFilter = subGroup;
    } else {
        activeDiseasesSubFilter = subGroup;
    }
    renderConditionDirectory(moduleGroup);
}

// ==========================================================================
// DEDICATED SINGLE-CONDITION WORKSPACE CONTROLLER
// ==========================================================================
function openConditionWorkspace(disorderKey, options = {}) {
    const d = disorders[disorderKey];
    if (!d) return;

    // Route to appropriate module view
    const targetView = d.moduleGroup === 'genetics' ? 'genetics' : d.moduleGroup === 'urine' ? 'urine' : 'diseases';
    if (currentView !== targetView) {
        currentView = targetView;
        document.querySelectorAll('.app-view').forEach(v => v.classList.remove('active'));
        const vEl = document.getElementById(`view-${targetView}`);
        if (vEl) vEl.classList.add('active');
        document.querySelectorAll('.sidebar-item').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === targetView);
        });
        const titleEl = document.getElementById('topbarPageTitle');
        const crumbEl = document.getElementById('topbarBreadcrumb');
        if (titleEl) titleEl.textContent = VIEW_META[targetView].title;
        if (crumbEl) crumbEl.textContent = `${VIEW_META[targetView].crumb} • ${d.name}`;
    }

    // Toggle directory vs workspace shell
    if (targetView === 'genetics') {
        document.getElementById('geneticsDirectoryPanel').style.display = 'none';
    } else if (targetView === 'diseases') {
        document.getElementById('diseasesDirectoryPanel').style.display = 'none';
    }

    // Mount the single shared workspace cleanly into the active view's mount node
    const workspaceShell = document.getElementById('sharedAssessmentWorkspace');
    const mountId = targetView === 'genetics'
        ? 'geneticsWorkspaceMount'
        : targetView === 'urine'
            ? 'urineWorkspaceMount'
            : 'diseasesWorkspaceMount';
    const mountEl = document.getElementById(mountId);
    if (workspaceShell && mountEl) {
        mountEl.appendChild(workspaceShell);
        workspaceShell.classList.add('active');
    }

    const backBtn = document.getElementById('workspaceBackBtn');
    if (backBtn) {
        backBtn.style.display = targetView === 'urine' ? 'none' : 'inline-flex';
    }

    // Configure condition state & form visibility
    selectedDisorder = disorderKey;
    fatherGenotype = null;
    motherGenotype = null;

    const locName = getLocalizedDisorderName(disorderKey);
    document.getElementById('workspaceEyebrow').textContent = d.category;
    document.getElementById('workspaceTitle').textContent = locName;
    document.getElementById('workspaceGeneMeta').textContent = `${d.gene || 'Clinical'} • ${d.locus || 'Standard'}`;
    document.getElementById('workspaceExtLink').href = d.infoUrl;

    // Clear previous validation / results
    const valBanner = document.getElementById('validationAlertBanner');
    if (valBanner) valBanner.classList.remove('visible');
    const resSec = document.getElementById('resultsSection');
    if (resSec) resSec.classList.remove('visible');

    // Populate Reference Sidebar
    renderWorkspaceReferenceSidebar(disorderKey);

    // Show appropriate input interface (Mendelian parentsGrid OR specific chromo-form)
    const pGrid = document.getElementById('parentsGrid');
    const cForms = document.getElementById('chromoForms');
    const pBtn = document.getElementById('predictBtn');

    document.querySelectorAll('.chromo-form').forEach(f => f.classList.remove('active'));

    if (d.type === 'chromosomal' || d.type === 'multifactorial' || d.type === 'clinical_infection') {
        pGrid.style.display = 'none';
        cForms.style.display = 'block';
        const targetForm = document.getElementById(`form-${disorderKey}`);
        if (targetForm) targetForm.classList.add('active');
        pBtn.disabled = false;
    } else {
        pGrid.style.display = 'grid';
        cForms.style.display = 'none';
        pBtn.disabled = true;

        const fOpts = document.getElementById('fatherOptions');
        const mOpts = document.getElementById('motherOptions');
        fOpts.innerHTML = '';
        mOpts.innerHTML = '';

        if (d.type === 'autosomal') {
            const opts = [
                { v: 'normal', l: 'Normal', c: d.dom + d.dom },
                { v: 'carrier', l: 'Carrier', c: d.dom + d.rec },
                { v: 'affected', l: 'Affected', c: d.rec + d.rec }
            ];
            opts.forEach(o => {
                fOpts.innerHTML += `<div class="genotype-btn" data-parent="father" data-val="${o.v}" onclick="selGeno(this)"><span class="geno-code">${o.c}</span> ${o.l}</div>`;
                mOpts.innerHTML += `<div class="genotype-btn" data-parent="mother" data-val="${o.v}" onclick="selGeno(this)"><span class="geno-code">${o.c}</span> ${o.l}</div>`;
            });
        } else if (d.type === 'autosomal_dominant') {
            const opts = [
                { v: 'normal', l: 'Normal', c: d.rec + d.rec },
                { v: 'affected_het', l: 'Affected (Het)', c: d.dom + d.rec },
                { v: 'affected_hom', l: 'Affected (Hom)', c: d.dom + d.dom }
            ];
            opts.forEach(o => {
                fOpts.innerHTML += `<div class="genotype-btn" data-parent="father" data-val="${o.v}" onclick="selGeno(this)"><span class="geno-code">${o.c}</span> ${o.l}</div>`;
                mOpts.innerHTML += `<div class="genotype-btn" data-parent="mother" data-val="${o.v}" onclick="selGeno(this)"><span class="geno-code">${o.c}</span> ${o.l}</div>`;
            });
        } else if (d.type === 'mitochondrial') {
            fOpts.innerHTML += `<div class="genotype-btn selected" data-parent="father" data-val="normal" onclick="selGeno(this)"><span class="geno-code">N/A</span> Paternal mtDNA Not Transmitted</div>`;
            fatherGenotype = 'normal';
            mOpts.innerHTML += `<div class="genotype-btn" data-parent="mother" data-val="normal" onclick="selGeno(this)"><span class="geno-code">Mt</span> Normal</div>`;
            mOpts.innerHTML += `<div class="genotype-btn" data-parent="mother" data-val="affected" onclick="selGeno(this)"><span class="geno-code">Mt*</span> Affected</div>`;
        } else if (d.type === 'xlinked') {
            fOpts.innerHTML += `<div class="genotype-btn" data-parent="father" data-val="normal" onclick="selGeno(this)"><span class="geno-code">X<sup>${d.dom}</sup>Y</span> Normal</div>`;
            fOpts.innerHTML += `<div class="genotype-btn" data-parent="father" data-val="affected" onclick="selGeno(this)"><span class="geno-code">X<sup>${d.rec}</sup>Y</span> Affected</div>`;
            mOpts.innerHTML += `<div class="genotype-btn" data-parent="mother" data-val="normal" onclick="selGeno(this)"><span class="geno-code">X<sup>${d.dom}</sup>X<sup>${d.dom}</sup></span> Normal</div>`;
            mOpts.innerHTML += `<div class="genotype-btn" data-parent="mother" data-val="carrier" onclick="selGeno(this)"><span class="geno-code">X<sup>${d.dom}</sup>X<sup>${d.rec}</sup></span> Carrier</div>`;
            mOpts.innerHTML += `<div class="genotype-btn" data-parent="mother" data-val="affected" onclick="selGeno(this)"><span class="geno-code">X<sup>${d.rec}</sup>X<sup>${d.rec}</sup></span> Affected</div>`;
        } else if (d.type === 'xlinked_dominant') {
            fOpts.innerHTML += `<div class="genotype-btn" data-parent="father" data-val="normal" onclick="selGeno(this)"><span class="geno-code">X<sup>${d.rec}</sup>Y</span> Normal</div>`;
            fOpts.innerHTML += `<div class="genotype-btn" data-parent="father" data-val="affected" onclick="selGeno(this)"><span class="geno-code">X<sup>${d.dom}</sup>Y</span> Affected</div>`;
            mOpts.innerHTML += `<div class="genotype-btn" data-parent="mother" data-val="normal" onclick="selGeno(this)"><span class="geno-code">X<sup>${d.rec}</sup>X<sup>${d.rec}</sup></span> Normal</div>`;
            mOpts.innerHTML += `<div class="genotype-btn" data-parent="mother" data-val="affected_het" onclick="selGeno(this)"><span class="geno-code">X<sup>${d.dom}</sup>X<sup>${d.rec}</sup></span> Affected (Het)</div>`;
            mOpts.innerHTML += `<div class="genotype-btn" data-parent="mother" data-val="affected_hom" onclick="selGeno(this)"><span class="geno-code">X<sup>${d.dom}</sup>X<sup>${d.dom}</sup></span> Affected (Hom)</div>`;
        }
    }

    if (!options.stayInUrineView) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function renderWorkspaceReferenceSidebar(disorderKey) {
    const el = document.getElementById('workspaceReferenceSidebar');
    if (!el) return;
    const d = disorders[disorderKey];
    const meta = getReferenceMeta(disorderKey);

    const rows = (meta.ranges || []).map(r => `
        <tr>
            <td>${r.param}</td>
            <td class="mono-cell">${r.normal}</td>
            <td>${r.unit}</td>
        </tr>`).join('');

    el.innerHTML = `
        <div class="ref-section-title">Scientific Reference & Standards</div>
        <div style="margin-bottom:12px;">
            <span class="badge badge-teal">${meta.nature}</span>
        </div>
        ${rows ? `
        <table class="ref-table">
            <thead><tr><th>Marker</th><th>Reference</th><th>Unit</th></tr></thead>
            <tbody>${rows}</tbody>
        </table>` : ''}
        <div class="emergency-indicator-box">
            <strong>Emergency / Escalation Indicator</strong>
            <span>${meta.emergency}</span>
        </div>
        <div style="font-size:12.5px; color:var(--text-secondary); margin-bottom:10px;">
            <strong>Confirmatory Gold Standard:</strong><br>${meta.confirmatory}
        </div>
        <div style="font-size:12px; color:var(--text-muted);">
            <strong>Source:</strong> ${d.source || 'CDC / WHO / NIH MedlinePlus'}
        </div>
    `;
}

function backToDirectory() {
    const workspaceShell = document.getElementById('sharedAssessmentWorkspace');
    if (workspaceShell) workspaceShell.classList.remove('active');
    selectedDisorder = null;
    if (currentView === 'genetics') {
        document.getElementById('geneticsDirectoryPanel').style.display = 'block';
        renderConditionDirectory('genetics');
    } else if (currentView === 'diseases') {
        document.getElementById('diseasesDirectoryPanel').style.display = 'block';
        renderConditionDirectory('diseases');
    }
}

function resetAll() {
    if (currentView === 'urine') {
        openConditionWorkspace('urine_detection', { stayInUrineView: true });
    } else {
        backToDirectory();
    }
}

// ==========================================================================
// RESULTS & REPORTS VIEW
// ==========================================================================
function refreshReportsHistory() {
    const container = document.getElementById('reportsHistoryContainer');
    if (!container) return;

    let history = [];
    try {
        history = JSON.parse(localStorage.getItem('geno_assessment_history') || '[]');
        if (!Array.isArray(history)) history = [];
    } catch (e) {
        history = [];
    }

    if (history.length === 0) {
        container.innerHTML = `
            <div class="empty-state-box">
                <strong>No Saved Session Reports</strong>
                <p>Complete any screening or genetic inheritance assessment to view its structured summary and export PDF/JSON reports here.</p>
            </div>`;
        return;
    }

    container.innerHTML = `
        <div class="db-table-wrap">
            <table class="db-table">
                <thead>
                    <tr>
                        <th>Timestamp</th>
                        <th>Condition</th>
                        <th>Assessment Result</th>
                        <th>Parameters Evaluated</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${history.map(item => `
                        <tr>
                            <td class="mono" style="font-size:12px; white-space:nowrap;">${new Date(item.timestamp).toLocaleString()}</td>
                            <td><strong>${item.name}</strong><div style="font-size:11.5px; color:var(--text-muted);">${item.category}</div></td>
                            <td><span class="risk-badge ${item.badgeClass}">${item.status}</span></td>
                            <td class="mono" style="font-size:12px;">${item.summary}</td>
                            <td style="white-space:nowrap;">
                                <button type="button" class="btn btn-secondary btn-sm" onclick="openConditionWorkspace('${item.key}')">Re-open</button>
                                <button type="button" class="btn btn-primary btn-sm" onclick="exportSavedPDF('${item.key}')">PDF</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function exportSavedPDF(disorderKey) {
    selectedDisorder = disorderKey;
    let history = [];
    try {
        history = JSON.parse(localStorage.getItem('geno_assessment_history') || '[]');
    } catch (e) { history = []; }
    const found = history.find(h => h.key === disorderKey);
    if (found) lastAssessmentRecord = found;
    downloadPDFReport();
}

function clearAssessmentHistory() {
    localStorage.removeItem('geno_assessment_history');
    lastAssessmentRecord = null;
    refreshReportsHistory();
    refreshDashboardData();
}

// ==========================================================================
// RESEARCH DATABASE VIEW (44 CONDITIONS)
// ==========================================================================
function renderResearchDatabase() {
    const tbody = document.getElementById('researchDatabaseBody');
    if (!tbody) return;

    const query = ((document.getElementById('dbSearchInput') || {}).value || '').toLowerCase().trim();
    const catFilter = (document.getElementById('dbCategoryFilter') || {}).value || 'all';

    const rows = Object.keys(disorders).filter(key => {
        const d = disorders[key];
        if (catFilter !== 'all' && d.moduleGroup !== catFilter) return false;
        const text = `${d.name} ${d.gene || ''} ${d.locus || ''} ${d.category} ${d.source || ''}`.toLowerCase();
        return !query || text.includes(query);
    }).map(key => {
        const d = disorders[key];
        const meta = getReferenceMeta(key);
        const refSummary = (meta.ranges || []).map(r => `${r.param}: ${r.normal} ${r.unit}`).join(' | ');
        return `
            <tr>
                <td><strong>${d.name}</strong><div style="font-size:11.5px; color:var(--text-muted);">${d.category}</div></td>
                <td class="mono" style="font-size:12px;">${d.gene || 'N/A'}<div style="color:var(--text-muted); font-size:11px;">${d.locus || ''}</div></td>
                <td style="font-size:12.5px;">${meta.nature}</td>
                <td style="font-size:12px;">${refSummary || 'Mendelian cross'}</td>
                <td style="font-size:12px;">${meta.confirmatory}</td>
                <td style="white-space:nowrap;">
                    <button type="button" class="btn btn-secondary btn-sm" onclick="openConditionWorkspace('${key}')">Assess</button>
                    <a href="${d.infoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Source</a>
                </td>
            </tr>
        `;
    });

    tbody.innerHTML = rows.length > 0
        ? rows.join('')
        : `<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--text-muted);">No matching records in database.</td></tr>`;
}

// ==========================================================================
// PROFILE, SETTINGS, LANGUAGE & THEME
// ==========================================================================
function populateUserProfile() {
    const session = JSON.parse(localStorage.getItem('geno_user_session') || 'null');
    if (!session) return;

    const initial = session.name ? session.name.charAt(0).toUpperCase() : 'U';
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

    setTxt('navAvatar', initial);
    setTxt('navUserName', session.name || 'User');
    setTxt('profileAvatarLarge', initial);
    setTxt('profileNameDisplay', session.name || 'User Name');
    setTxt('profileEmailDisplay', session.email || 'N/A');
    setTxt('profileAgeDisplay', session.age ? `${session.age} yrs` : 'N/A');
    setTxt('profileGenderDisplay', session.gender || 'N/A');
    setTxt('profileMobileDisplay', session.mobile && session.mobile !== 'N/A' ? session.mobile : 'Not specified');
    setTxt('profileDisorderDisplay', session.disorderName && session.disorderName !== 'None' ? session.disorderName : 'None specified');
}

function populateSettingsForm() {
    const session = JSON.parse(localStorage.getItem('geno_user_session') || 'null');
    if (!session) return;
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
    setVal('setProfName', session.name);
    setVal('setProfAge', session.age);
    setVal('setProfGender', session.gender);
    setVal('setProfMobile', session.mobile === 'N/A' ? '' : session.mobile);
    setVal('setProfDisorder', session.disorderName === 'None' ? '' : session.disorderName);
    setVal('setProfEmail', session.email);
}

function saveSettingsProfile(e) {
    if (e) e.preventDefault();
    const session = JSON.parse(localStorage.getItem('geno_user_session') || '{}');
    session.name = (document.getElementById('setProfName').value || '').trim() || session.name;
    session.age = document.getElementById('setProfAge').value || session.age;
    session.gender = document.getElementById('setProfGender').value || session.gender;
    session.mobile = (document.getElementById('setProfMobile').value || '').trim() || 'N/A';
    session.disorderName = (document.getElementById('setProfDisorder').value || '').trim() || 'None';
    localStorage.setItem('geno_user_session', JSON.stringify(session));

    // Sync to geno_registered_users if matching email
    try {
        const users = JSON.parse(localStorage.getItem('geno_registered_users') || '[]');
        const idx = users.findIndex(u => u.email && session.email && u.email.toLowerCase() === session.email.toLowerCase());
        if (idx !== -1) {
            users[idx] = { ...users[idx], name: session.name, age: session.age, gender: session.gender, mobile: session.mobile, disorderName: session.disorderName };
            localStorage.setItem('geno_registered_users', JSON.stringify(users));
        }
    } catch (err) {}

    populateUserProfile();
    const msg = document.getElementById('settingsSaveStatus');
    if (msg) {
        msg.textContent = 'Profile settings saved to session.';
        msg.style.display = 'inline-block';
        setTimeout(() => { msg.style.display = 'none'; }, 2800);
    }
}

function openProfileModal() {
    populateUserProfile();
    const overlay = document.getElementById('profileModalOverlay');
    if (overlay) overlay.classList.add('active');
}

function closeProfileModal(e) {
    if (e && e.target !== e.currentTarget) return;
    const overlay = document.getElementById('profileModalOverlay');
    if (overlay) overlay.classList.remove('active');
}

function handleLogout() {
    localStorage.removeItem('geno_user_session');
    window.location.href = 'login.html';
}

function initTheme() {
    const savedTheme = localStorage.getItem('geno_theme');
    const themeText = document.getElementById('themeText');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        if (themeText) themeText.textContent = getTranslation('theme_light') || 'Light Mode';
    } else {
        document.body.classList.remove('dark-mode');
        if (themeText) themeText.textContent = getTranslation('theme_dark') || 'Dark Mode';
    }
}

function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('geno_theme', isDark ? 'dark' : 'light');
    const themeText = document.getElementById('themeText');
    if (themeText) {
        themeText.textContent = isDark ? (getTranslation('theme_light') || 'Light Mode') : (getTranslation('theme_dark') || 'Dark Mode');
    }
}

function getTranslation(key) {
    const lang = localStorage.getItem('geno_lang') || 'en';
    if (I18N[lang] && I18N[lang].ui && I18N[lang].ui[key]) return I18N[lang].ui[key];
    if (I18N.en && I18N.en.ui && I18N.en.ui[key]) return I18N.en.ui[key];
    return '';
}

function applyTranslations(lang) {
    if (!I18N[lang]) lang = 'en';
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (I18N[lang].ui && I18N[lang].ui[key]) {
            el.textContent = I18N[lang].ui[key];
        } else if (I18N.en.ui && I18N.en.ui[key]) {
            el.textContent = I18N.en.ui[key];
        }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (I18N[lang].ui && I18N[lang].ui[key]) {
            el.setAttribute('placeholder', I18N[lang].ui[key]);
        } else if (I18N.en.ui && I18N.en.ui[key]) {
            el.setAttribute('placeholder', I18N.en.ui[key]);
        }
    });

    const titleEl = document.getElementById('topbarPageTitle');
    const crumbEl = document.getElementById('topbarBreadcrumb');
    if (titleEl && VIEW_META[currentView]) titleEl.textContent = getTranslation(`view_${currentView}_title`) || VIEW_META[currentView].title;
    if (crumbEl && VIEW_META[currentView]) crumbEl.textContent = getTranslation(`view_${currentView}_crumb`) || VIEW_META[currentView].crumb;

    const themeText = document.getElementById('themeText');
    if (themeText) {
        const isDark = document.body.classList.contains('dark-mode');
        themeText.textContent = isDark ? (getTranslation('theme_light') || 'Light Mode') : (getTranslation('theme_dark') || 'Dark Mode');
    }

    document.querySelectorAll('.symptom-chip[data-sym]').forEach(chip => {
        const symKey = chip.getAttribute('data-sym');
        const textSpan = chip.querySelector('.sym-text');
        if (textSpan && I18N[lang].symptoms && I18N[lang].symptoms[symKey]) {
            textSpan.textContent = I18N[lang].symptoms[symKey];
        }
    });

    renderConditionDirectory('genetics');
    renderConditionDirectory('diseases');
    renderResearchDatabase();
    refreshReportsHistory();
    refreshDashboardData();
    renderNotifications();

    if (selectedDisorder) {
        const wsTitleEl = document.getElementById('workspaceTitle');
        if (wsTitleEl) wsTitleEl.textContent = getLocalizedDisorderName(selectedDisorder);
    }

    if (typeof matchSymptoms === 'function') {
        matchSymptoms();
    }
    if (typeof renderBodySymptomSelector === 'function') {
        renderBodySymptomSelector();
    }
    if (typeof renderHealthAnalytics === 'function') {
        renderHealthAnalytics();
    }
    if (typeof renderValidationView === 'function') {
        renderValidationView();
    }
}

function changeLanguage(lang) {
    localStorage.setItem('geno_lang', lang);
    const select = document.getElementById('languageSelect');
    const setSelect = document.getElementById('settingsLangSelect');
    if (select) select.value = lang;
    if (setSelect) setSelect.value = lang;
    applyTranslations(lang);
}

function initLanguage() {
    const savedLang = localStorage.getItem('geno_lang') || 'en';
    const select = document.getElementById('languageSelect');
    const setSelect = document.getElementById('settingsLangSelect');
    if (select) select.value = savedLang;
    if (setSelect) setSelect.value = savedLang;
    applyTranslations(savedLang);
}

document.addEventListener('click', () => {
    const dd = document.getElementById('notifDropdown');
    if (dd) dd.classList.remove('open');
});

window.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initLanguage();
    populateUserProfile();
    renderConditionDirectory('genetics');
    renderConditionDirectory('diseases');
    refreshDashboardData();
    refreshReportsHistory();
    renderResearchDatabase();
    renderNotifications();
    navigateTo('dashboard');
});
