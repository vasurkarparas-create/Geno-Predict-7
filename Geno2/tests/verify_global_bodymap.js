const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const rootDir = path.resolve(__dirname, '..');
const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const catalogJs = fs.readFileSync(path.join(rootDir, 'js', 'data-catalog.js'), 'utf8');
const engineJs = fs.readFileSync(path.join(rootDir, 'js', 'assessment-engine.js'), 'utf8');
const analyticsJs = fs.readFileSync(path.join(rootDir, 'js', 'health-analytics.js'), 'utf8');
const validationJs = fs.readFileSync(path.join(rootDir, 'js', 'validation-global.js'), 'utf8');
const bodyMapJs = fs.readFileSync(path.join(rootDir, 'js', 'body-symptom-selector.js'), 'utf8');

// 1. Verify sidebar placement: Validation & Global Impact immediately ABOVE Settings & Profile
const valBtnPos = indexHtml.indexOf('data-view="validation"');
const setBtnPos = indexHtml.indexOf('data-view="settings"');
const dbBtnPos = indexHtml.indexOf('data-view="database"');
assert.ok(dbBtnPos > 0 && valBtnPos > dbBtnPos && setBtnPos > valBtnPos, 'Validation & Global Impact must appear immediately above Settings & Profile');

// 2. Verify all 31 required anatomical regions exist in Front/Back SVG & catalog
const requiredRegions = [
    "Head", "Forehead", "Eyes", "Ears", "Nose", "Mouth", "Teeth", "Throat",
    "Neck", "Shoulders", "Chest", "Heart region", "Lungs region", "Upper back", "Lower back",
    "Upper abdomen", "Lower abdomen", "Right abdomen", "Left abdomen", "Pelvic region",
    "Upper arms", "Elbows", "Forearms", "Wrists", "Hands", "Fingers", "Thighs", "Knees", "Lower legs", "Ankles", "Feet"
];

// Mock DOM & jsPDF capture
const storage = new Map([
    ['geno_user_session', JSON.stringify({ isLoggedIn: true, email: 'test@research.org', name: 'Dr. Tester' })]
]);
const elements = new Map();
function makeEl(id, val = '') {
    return {
        id, value: val, checked: false, innerHTML: '', textContent: '',
        style: {},
        classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
        closest() { return null; },
        querySelector() { return null; },
        querySelectorAll() { return []; },
        scrollIntoView() {},
        focus() {},
        setSelectionRange() {},
        addEventListener() {}
    };
}

[
    'vg-sub-impact', 'vg-sub-early', 'vg-sub-prepost', 'vg-sub-science',
    'vgImpactFilter', 'ppBiomarkerSelect', 'ppNewDate', 'ppNewValue', 'ppNewNote',
    'bodySelectorMount', 'bmSearchInput', 'bm3dRotor', 'bmAngleDisplay',
    'bmCtxDuration', 'bmCtxSeverity', 'bmCtxFrequency', 'bmCtxOnset', 'bmCtxAssociated',
    'symptomsMatchResults', 'selectedCountBadge',
    'haIncludeGraphInPdf', 'haResultParamSelect', 'haMonitorParamSelect', 'haFollowUpParamSelect',
    'haMonitorFromDate', 'haMonitorToDate'
].forEach(id => elements.set(id, makeEl(id)));

// Build mock symptom checkboxes from index.html
const symCheckboxes = [];
const symRegex = /class="symptom-cb" value="([^"]+)"/g;
let m;
while ((m = symRegex.exec(indexHtml)) !== null) {
    symCheckboxes.push({
        value: m[1],
        checked: false,
        addEventListener() {}
    });
}
assert.strictEqual(symCheckboxes.length, 35, 'Expected 35 existing symptom checkboxes');

const pdfTexts = [];
let pdfPages = 1;
let pdfImages = 0;

const sandbox = {
    console, Math, Date, Set, Array, Object, JSON,
    parseFloat, parseInt, Number, isNaN, encodeURIComponent,
    setTimeout: () => {},
    alert: (msg) => { throw new Error('Unexpected alert: ' + msg); },
    localStorage: {
        getItem: k => storage.has(k) ? storage.get(k) : null,
        setItem: (k, v) => storage.set(k, String(v)),
        removeItem: k => storage.delete(k)
    },
    jspdf: {
        jsPDF: function() {
            return {
                setFillColor() {}, rect() {}, roundedRect() {}, setTextColor() {},
                setFontSize() {}, setFont() {}, setDrawColor() {}, line() {},
                text(txt) {
                    if (Array.isArray(txt)) pdfTexts.push(...txt);
                    else pdfTexts.push(String(txt));
                },
                splitTextToSize: (t) => [String(t)],
                addPage() { pdfPages++; },
                addImage() { pdfImages++; },
                save() {}
            };
        }
    },
    window: {},
    document: {
        getElementById: id => elements.get(id) || null,
        querySelector: (sel) => {
            const vmMatch = sel.match(/\.symptom-cb\[value="([^"]+)"\]/);
            if (vmMatch) return symCheckboxes.find(cb => cb.value === vmMatch[1]) || null;
            return null;
        },
        querySelectorAll: (sel) => {
            if (sel === '.symptom-cb') return symCheckboxes;
            if (sel === '.symptom-cb:checked') return symCheckboxes.filter(cb => cb.checked);
            return [];
        },
        createElement: (tag) => {
            if (tag === 'canvas') {
                return {
                    width: 0, height: 0,
                    getContext: () => ({
                        fillStyle: '', strokeStyle: '', lineWidth: 1, font: '',
                        fillRect() {}, fillText() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, arc() {}, fill() {}
                    }),
                    toDataURL: () => 'data:image/png;base64,MOCKCHART'
                };
            }
            return makeEl('gen-' + tag);
        }
    }
};
sandbox.window = sandbox;
sandbox.window.addEventListener = () => {};

vm.createContext(sandbox);
vm.runInContext(catalogJs, sandbox);
vm.runInContext(engineJs, sandbox);
vm.runInContext(analyticsJs, sandbox);
vm.runInContext(validationJs, sandbox);
vm.runInContext(bodyMapJs, sandbox);

// 3. Test Feature 1, 2, 3 & 6 rendering
vm.runInContext('renderValidationView()', sandbox);

const impactHtml = elements.get('vg-sub-impact').innerHTML;
assert.ok(impactHtml.includes('WHO Global Tuberculosis Report (2024)'), 'Global Impact must display WHO TB Report 2024');
assert.ok(impactHtml.includes('IHME Global Burden of Disease'), 'Global Impact must link IHME GBD');
assert.ok(impactHtml.includes('CDC Birth Defects Portal'), 'Global Impact must link CDC');
assert.ok(impactHtml.includes('NIH MedlinePlus Genetics'), 'Global Impact must link NIH');

const earlyHtml = elements.get('vg-sub-early').innerHTML;
assert.ok(earlyHtml.includes('Clinician Evaluation') && earlyHtml.includes('Patient Participation') && earlyHtml.includes('Diagnostic Laboratory'), 'Early Detection must include Doctor, Patient, and Laboratory SVG cards');
assert.ok(earlyHtml.includes('Survival') && earlyHtml.includes('Remission') && earlyHtml.includes('Recovery') && earlyHtml.includes('Disease Control'), 'Early Detection must distinguish Survival, Remission, Recovery, and Disease Control');
assert.ok(earlyHtml.includes('never guarantee or predict an individual patient\'s recovery'), 'Must not promise individual recovery');

// Test all 12 core + condition biomarkers in Pre & Post Detection Analysis
const core12 = ['haemoglobin', 'wbc', 'rbc', 'platelets', 'creatinine', 'urea', 'egfr', 'alt', 'ast', 'bilirubin', 'glucose', 'hba1c'];
core12.forEach(b => {
    elements.get('ppBiomarkerSelect').value = b;
    vm.runInContext('renderPrePostDetectionAnalysis()', sandbox);
    const html = elements.get('vg-sub-prepost').innerHTML;
    assert.ok(html.includes('ppTrendSvg'), `Pre/Post trend graph must render for ${b}`);
});

// Add multiple follow-up records to Pre/Post Detection
elements.get('ppBiomarkerSelect').value = 'haemoglobin';
elements.get('ppNewDate').value = '2026-12-14';
elements.get('ppNewValue').value = '13.4';
elements.get('ppNewNote').value = 'Post-Treatment Follow-Up 3';
vm.runInContext('addPrePostRecord()', sandbox);
assert.ok(elements.get('vg-sub-prepost').innerHTML.includes('13.4'), 'Added follow-up record must render in Pre/Post table');

const scienceHtml = elements.get('vg-sub-science').innerHTML;
assert.ok(scienceHtml.includes('have not undergone independent prospective clinical validation'), 'Scientific Validation must never claim clinical validation of prototype');

// 4. Test Feature 4: Every single one of the 31 clickable anatomical regions
const frontSvg = vm.runInContext('buildBodySVG(false)', sandbox);
const backSvg = vm.runInContext('buildBodySVG(true)', sandbox);
requiredRegions.forEach(reg => {
    assert.ok(frontSvg.includes(`data-region="${reg}"`) || backSvg.includes(`data-region="${reg}"`), `Anatomical region missing in Front/Back SVG: ${reg}`);
    vm.runInContext(`bmSelectedRegions = []; toggleBodyRegion("${reg}");`, sandbox);
    const html = elements.get('bodySelectorMount').innerHTML;
    assert.ok(html.includes(`data-region-pill="${reg}"`) && html.includes('class="bm-sym-btn'), `Region ${reg} must toggle and filter symptom suggestions`);
});

// Test Front/Back/3D view modes with realistic images and on-body selected labels
assert.ok(elements.get('bodySelectorMount').innerHTML.includes('assets/anatomy_front_view.png'), 'Front view must render the supplied front anatomy PNG');
assert.ok(elements.get('bodySelectorMount').innerHTML.includes('Front View'), 'Front option must be clearly labelled');
vm.runInContext('bmSelectedRegions = []; toggleBodyRegion("Chest");', sandbox);
assert.ok(elements.get('bodySelectorMount').innerHTML.includes('class="bm-callout-badge"') && elements.get('bodySelectorMount').innerHTML.includes('>Chest</text>'), 'Selected region must render an on-body label');
vm.runInContext('setBodyViewMode("back")', sandbox);
assert.ok(elements.get('bodySelectorMount').innerHTML.includes('assets/anatomy_back_view.png'), 'Back view must render the separate supplied back anatomy PNG');
assert.ok(elements.get('bodySelectorMount').innerHTML.includes('Back View'), 'Back option must be clearly labelled');
vm.runInContext('setBodyViewMode("3d"); rotateBody3D(45);', sandbox);
assert.strictEqual(elements.get('bmAngleDisplay').textContent, '45°', '3D rotation slider must update angle');

// Test Symptom Search + Multiple Selection + Emergency Indicator + Unified matchSymptoms()
vm.runInContext('bmSelectedRegions = []; toggleBodyRegion("Chest"); toggleBodyRegion("Head");', sandbox);
elements.get('bmSearchInput').value = 'chest pain';
vm.runInContext('renderBodySymptomSelector()', sandbox);
assert.ok(elements.get('bodySelectorMount').innerHTML.includes('Chest Pain'), 'Search for chest pain must suggest Chest Pain');

vm.runInContext('toggleBodySymptom("chest_pain"); toggleBodySymptom("throbbing_headache");', sandbox);
elements.get('bmCtxDuration').value = '1–3 days';
elements.get('bmCtxSeverity').value = 'Severe';
elements.get('bmCtxFrequency').value = 'Constant';
elements.get('bmCtxOnset').value = 'Sudden';
vm.runInContext('renderBodySymptomSelector(); runBodySymptomMatch();', sandbox);

const bmHtml = elements.get('bodySelectorMount').innerHTML;
assert.ok(bmHtml.includes('EMERGENCY WARNING INDICATOR'), 'Serious symptoms / Severe intensity must trigger Emergency Warning Indicator');
const matchHtml = elements.get('symptomsMatchResults').innerHTML;
assert.ok(matchHtml.includes('Coronary Artery Disease') && matchHtml.includes('Migraine Pre-Alert'), 'Unified matchSymptoms() must match CAD and Migraine');

// 5. Test Feature 5: Comprehensive PDF Report (sections A–K)
elements.get('haIncludeGraphInPdf').checked = true;
vm.runInContext('selectedDisorder = "cad"; downloadPDFReport();', sandbox);
const fullPdfText = pdfTexts.join('\n');
assert.ok(pdfPages >= 2, 'Extended PDF must generate multi-page report');
assert.strictEqual(pdfImages, 1, 'Extended PDF must embed parameter monitoring graph');
assert.ok(fullPdfText.includes('Selected Body Regions:'), 'PDF must include selected body regions');
assert.ok(fullPdfText.includes('Selected Symptoms:'), 'PDF must include selected symptoms');
assert.ok(fullPdfText.includes('Duration=1–3 days'), 'PDF must include symptom duration & severity');
assert.ok(fullPdfText.includes('Matched Screening Conditions:'), 'PDF must include matched conditions');
assert.ok(fullPdfText.includes('GLOBAL DISEASE CONTEXT & EARLY DETECTION'), 'PDF must include Global Disease Context & Early Detection');
assert.ok(fullPdfText.includes('SCIENTIFIC REFERENCES & PROTOTYPE LIMITATIONS'), 'PDF must include Scientific References & Limitations');
assert.ok(fullPdfText.includes('Synthetic Demo'), 'PDF must clearly label synthetic demonstration data');

console.log('PASS: All 31 body regions, Front/Back/3D views, symptom search, unified matching, Global Impact, Early Detection, Pre/Post 12+ biomarkers, Scientific Validation, and extended PDF verified.');
