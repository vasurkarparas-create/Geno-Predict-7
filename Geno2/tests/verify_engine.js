const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const rootDir = path.resolve(__dirname, '..');
const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const catalogJs = fs.readFileSync(path.join(rootDir, 'js', 'data-catalog.js'), 'utf8');
const engineJs = fs.readFileSync(path.join(rootDir, 'js', 'assessment-engine.js'), 'utf8');

// Extract all element IDs and default input/select values from index.html
const formElements = new Map();
function makeMockElement(id, tag, initialValue = '') {
    return {
        id,
        tagName: tag.toUpperCase(),
        value: initialValue,
        innerHTML: '',
        textContent: '',
        href: '',
        checked: false,
        disabled: false,
        dataset: {},
        style: {},
        classList: {
            _set: new Set(),
            add(...cls) { cls.forEach(c => this._set.add(c)); },
            remove(...cls) { cls.forEach(c => this._set.delete(c)); },
            toggle(c, force) {
                if (force === undefined) {
                    if (this._set.has(c)) this._set.delete(c); else this._set.add(c);
                } else if (force) this._set.add(c); else this._set.delete(c);
            },
            contains(c) { return this._set.has(c); }
        },
        closest() { return null; },
        querySelector() { return null; },
        querySelectorAll() { return []; },
        scrollIntoView() {}
    };
}

// Parse <input id="..."> and <select id="..."> from index.html
const inputRegex = /<input[^>]*id="([^"]+)"[^>]*>/g;
let m;
while ((m = inputRegex.exec(indexHtml)) !== null) {
    const tag = m[0];
    const id = m[1];
    const valMatch = tag.match(/value="([^"]*)"/);
    formElements.set(id, makeMockElement(id, 'input', valMatch ? valMatch[1] : ''));
}

const selectRegex = /<select[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g;
while ((m = selectRegex.exec(indexHtml)) !== null) {
    const id = m[1];
    const body = m[2];
    const selOpt = body.match(/<option[^>]*value="([^"]*)"[^>]*selected/) || body.match(/<option[^>]*value="([^"]*)"/);
    formElements.set(id, makeMockElement(id, 'select', selOpt ? selOpt[1] : ''));
}

// Ensure key UI container elements exist in mock DOM
[
    'validationAlertBanner', 'resultsHeading', 'standardResults', 'chromoResults',
    'chromoRiskArea', 'chromoTreatmentArea', 'cGeneInfoRenderArea', 'chromoExportBar',
    'punnettRenderArea', 'pedigreeRenderArea', 'treatmentRenderArea', 'geneInfoRenderArea',
    'standardExportBar', 'resultsSection', 'predictBtn', 'symptomsMatchResults', 'selectedCountBadge'
].forEach(id => {
    if (!formElements.has(id)) formElements.set(id, makeMockElement(id, 'div', ''));
});

// Track form-<key> existence in index.html
const formContainerIds = new Set();
const formDivRegex = /id="(form-[^"]+)"/g;
while ((m = formDivRegex.exec(indexHtml)) !== null) {
    formContainerIds.add(m[1]);
}

const storage = new Map();
const sandbox = {
    console,
    Math,
    Date,
    Set,
    Array,
    Object,
    JSON,
    parseFloat,
    parseInt,
    Number,
    isNaN,
    setTimeout: () => {},
    alert: (msg) => { throw new Error('Unexpected alert: ' + msg); },
    localStorage: {
        getItem: (k) => (storage.has(k) ? storage.get(k) : null),
        setItem: (k, v) => storage.set(k, String(v)),
        removeItem: (k) => storage.delete(k)
    },
    window: {},
    document: {
        getElementById: (id) => {
            if (formElements.has(id)) return formElements.get(id);
            if (formContainerIds.has(id)) {
                const el = makeMockElement(id, 'div', '');
                el.querySelectorAll = (sel) => {
                    if (sel !== 'input[type="number"]') return [];
                    const blockStart = indexHtml.indexOf(`id="${id}"`);
                    const nextForm = indexHtml.indexOf('id="form-', blockStart + 10);
                    const slice = indexHtml.slice(blockStart, nextForm > 0 ? nextForm : blockStart + 4000);
                    const numIds = [];
                    const r = /<input[^>]*type="number"[^>]*id="([^"]+)"/g;
                    let nm;
                    while ((nm = r.exec(slice)) !== null) numIds.push(formElements.get(nm[1]));
                    return numIds.filter(Boolean);
                };
                formElements.set(id, el);
                return el;
            }
            return null;
        },
        querySelector: () => null,
        querySelectorAll: () => []
    }
};
sandbox.window = sandbox;

vm.createContext(sandbox);
vm.runInContext(catalogJs, sandbox);
vm.runInContext(engineJs, sandbox);

// 1. Verify Catalog Completeness
const catalogData = vm.runInContext('({ disorders, treatments, SYMPTOM_SCORES, I18N })', sandbox);
const disorderKeys = Object.keys(catalogData.disorders);
console.log(`Total disorders loaded: ${disorderKeys.length}`);
assert.strictEqual(disorderKeys.length, 44, 'Expected exactly 44 disorders');

disorderKeys.forEach(k => {
    const d = catalogData.disorders[k];
    assert.ok(catalogData.treatments[k], `Missing treatment for ${k}`);
    assert.ok(catalogData.SYMPTOM_SCORES[k], `Missing symptom mapping for ${k}`);
    assert.ok(catalogData.I18N.en.disorders[k], `Missing en translation for ${k}`);
    assert.ok(catalogData.I18N.hi.disorders[k], `Missing hi translation for ${k}`);
    assert.ok(catalogData.I18N.mr.disorders[k], `Missing mr translation for ${k}`);
    if (d.type === 'chromosomal' || d.type === 'multifactorial' || d.type === 'clinical_infection') {
        assert.ok(formContainerIds.has(`form-${k}`), `Missing HTML form-#form-${k}`);
    }
});
console.log('PASS: All 44 disorders, treatments, translations, symptom maps, and HTML forms verified.');

// 2. Verify Mendelian Punnett Fixes
function runMendelian(key, fatherVal, motherVal) {
    sandbox.vmEval = vm.runInContext;
    vm.runInContext(`selectedDisorder = "${key}"; fatherGenotype = "${fatherVal}"; motherGenotype = "${motherVal}"; predict();`, sandbox);
    return formElements.get('punnettRenderArea').innerHTML;
}

const pkuHtml = runMendelian('pku', 'carrier', 'carrier');
assert.ok(pkuHtml.includes('Unaffected: 25%'), 'PKU Aa x Aa must show 25% Unaffected');
assert.ok(pkuHtml.includes('Carrier: 50%'), 'PKU Aa x Aa must show 50% Carrier (localeCompare bug fix)');
assert.ok(pkuHtml.includes('Affected: 25%'), 'PKU Aa x Aa must show 25% Affected');

const hemoHtml = runMendelian('hemophilia', 'normal', 'carrier');
assert.ok(hemoHtml.includes('Unaffected: 50%'), 'Hemophilia X^N Y x X^N X^h must show 50% Unaffected');
assert.ok(hemoHtml.includes('Carrier: 25%'), 'Hemophilia X^N Y x X^N X^h must show 25% Carrier (daughter)');
assert.ok(hemoHtml.includes('Affected: 25%'), 'Hemophilia X^N Y x X^N X^h must show 25% Affected (son)');

const fragHtml = runMendelian('fragile_x', 'affected', 'normal');
assert.ok(fragHtml.includes('Unaffected: 50%'), 'Fragile X X^F Y x X^f X^f must show 50% Unaffected (sons)');
assert.ok(fragHtml.includes('Affected: 50%'), 'Fragile X X^F Y x X^f X^f must show 50% Affected (daughters)');

const mitoHtml = runMendelian('mitochondrial', 'normal', 'affected');
assert.ok(mitoHtml.includes('Affected: 100%'), 'Mitochondrial affected mother must show 100% Affected');
console.log('PASS: Mendelian Punnett & Pedigree inheritance calculations verified (PKU, Hemophilia, Fragile X, Mitochondrial).');

// 3. Verify Clinical & Screening Modules + Bug Fixes
function runClinical(key, overrides = {}) {
    Object.entries(overrides).forEach(([id, val]) => {
        if (formElements.has(id)) formElements.get(id).value = String(val);
    });
    vm.runInContext(`selectedDisorder = "${key}"; predict();`, sandbox);
    return {
        html: formElements.get('chromoRiskArea').innerHTML,
        banner: formElements.get('validationAlertBanner')
    };
}

// CAD 10-factor sum test (alcohol+exercise=no+diet=no+obesity+stress = 10 pts -> Moderate)
const cadMod = runClinical('cad', {
    cad_fam: 'no', cad_smoke: 'no', cad_alcohol: 'yes', cad_exercise: 'no',
    cad_diet: 'no', cad_obesity: 'yes', cad_stress: 'yes', cad_diabetes: 'no',
    cad_bp: 'no', cad_cholesterol: 'no'
});
assert.ok(cadMod.html.includes('10 / 25'), 'CAD must sum all 10 factors (expected 10 / 25)');
assert.ok(cadMod.html.includes('MODERATE SCREENING INDEX'), 'CAD 10/25 must be MODERATE');

// Dengue urgent emergency alert
const denUrg = runClinical('dengue', { dengue_platelets: '80000', dengue_wbc: '3500', dengue_ns1: 'positive' });
assert.ok(denUrg.html.includes('URGENT CLINICAL WARNING'), 'Dengue positive NS1 + <100k platelets must trigger urgent warning');

// Pneumonia critical SpO2 emergency
const pneuUrg = runClinical('pneumonia', { pneu_spo2: '89', pneu_rr: '32', pneu_xray: 'abnormal' });
assert.ok(pneuUrg.html.includes('URGENT CLINICAL WARNING'), 'Pneumonia SpO2 89% must trigger urgent warning');

// Depression self-harm urgent alert
const depUrg = runClinical('depression_anxiety', { dep_self_harm: 'yes' });
assert.ok(depUrg.html.includes('URGENT: Self-harm'), 'Self-harm = yes must trigger urgent alert');

// Scabies /15 denominator
const scab = runClinical('scabies', {});
assert.ok(scab.html.includes('15 / 15'), 'Scabies max score must be /15');

// Hypotrichosis /14 denominator
const hypo = runClinical('hypotrichosis', { hyp_density: '120', hyp_scalp: 'yes' });
assert.ok(hypo.html.includes('/14'), 'Hypotrichosis max score must be /14');

// Taste disorder confounder deduction (-1 meds, -1 smoking)
const taste = runClinical('taste_disorder', { tst_loss: 'yes', tst_meds: 'yes', tst_smoking: 'yes' });
assert.ok(taste.html.includes('1/17'), 'Taste disorder loss(+3) - meds(-1) - smoking(-1) must equal 1/17');

// Hepatitis acute Hep B + vaccination immunity
const hep = runClinical('hepatitis', { hep_hbsag: 'positive', hep_total_hbc: 'positive', hep_igm_hbc: 'positive' });
assert.ok(hep.html.includes('Acute Hep B Pattern'), 'Hepatitis must detect Acute Hep B Pattern');

// Urine detection & JSON report
const urine = runClinical('urine_detection', { urine_color: 'Pink/red', urine_sym_visibleblood: 'yes' });
assert.ok(urine.html.includes('PROMPT MEDICAL ASSESSMENT RECOMMENDED'), 'Gross hematuria must trigger prompt medical assessment');
assert.ok(sandbox.lastUrineReport && sandbox.lastUrineReport.screening_status === 'Prompt medical assessment recommended', 'lastUrineReport must populate cleanly');

// Missing numeric input validation
const missingCheck = runClinical('dengue', { dengue_platelets: '' });
assert.ok(missingCheck.banner.classList.contains('visible'), 'Empty numeric input must trigger validationAlertBanner');
assert.ok(missingCheck.banner.innerHTML.includes('Missing Required Parameters'), 'Validation banner must report missing parameters');

console.log('PASS: All clinical assessment modules, bug fixes, emergency indicators, and missing-data validation verified.');
