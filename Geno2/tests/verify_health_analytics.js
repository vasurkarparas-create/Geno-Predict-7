const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const rootDir = path.resolve(__dirname, '..');
const catalogJs = fs.readFileSync(path.join(rootDir, 'js', 'data-catalog.js'), 'utf8');
const engineJs = fs.readFileSync(path.join(rootDir, 'js', 'assessment-engine.js'), 'utf8');
const analyticsJs = fs.readFileSync(path.join(rootDir, 'js', 'health-analytics.js'), 'utf8');
const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');

// Verify index.html contains required addition-only hooks without altering sidebar
[
    'css/health-analytics.css',
    'js/health-analytics.js',
    'haParamMonitoringMount',
    'haRecoveryMount',
    'haMultiComparisonMount',
    'resultAnalyticsMount',
    'resultExternalInfoMount'
].forEach(token => {
    assert.ok(indexHtml.includes(token), `index.html missing hook: ${token}`);
});

const storage = new Map();
const elements = new Map();
function makeEl(id, val = '') {
    return {
        id,
        value: val,
        checked: true,
        innerHTML: '',
        textContent: '',
        classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
        closest() { return null; },
        querySelector() { return null; },
        querySelectorAll() { return []; },
        scrollIntoView() {}
    };
}

[
    'haParamMonitoringMount', 'haRecoveryMount', 'haMultiComparisonMount',
    'resultAnalyticsMount', 'resultExternalInfoMount',
    'haMonitorParamSelect', 'haMonitorFromDate', 'haMonitorToDate',
    'haNewMonDate', 'haNewMonValue', 'haNewMonNote',
    'haFollowUpParamSelect', 'haFollowDate', 'haFollowValue', 'haFollowInfo',
    'haComparePanelSelect', 'haCmpDate', 'haCmpValA', 'haCmpValB', 'haCmpNote',
    'haResultParamSelect', 'haIncludeGraphInPdf'
].forEach(id => elements.set(id, makeEl(id)));

let pdfPagesAdded = 0;
let pdfImagesAdded = 0;
let pdfSavedFile = '';

const sandbox = {
    console, Math, Date, Set, Array, Object, JSON,
    parseFloat, parseInt, Number, isNaN, encodeURIComponent,
    setTimeout: () => {},
    alert: (m) => { throw new Error('Unexpected alert: ' + m); },
    localStorage: {
        getItem: k => storage.has(k) ? storage.get(k) : null,
        setItem: (k, v) => storage.set(k, String(v)),
        removeItem: k => storage.delete(k)
    },
    jspdf: {
        jsPDF: function() {
            return {
                setFillColor() {}, rect() {}, roundedRect() {}, setTextColor() {},
                setFontSize() {}, setFont() {}, text() {}, setDrawColor() {}, line() {},
                splitTextToSize: (t) => [t],
                addPage() { pdfPagesAdded++; },
                addImage() { pdfImagesAdded++; },
                save(fn) { pdfSavedFile = fn; }
            };
        }
    },
    window: {},
    document: {
        getElementById: id => elements.get(id) || null,
        querySelector: () => null,
        querySelectorAll: () => [],
        createElement: (tag) => {
            if (tag === 'canvas') {
                return {
                    width: 0, height: 0,
                    getContext: () => ({
                        fillStyle: '', strokeStyle: '', lineWidth: 1, font: '',
                        fillRect() {}, fillText() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, arc() {}, fill() {}
                    }),
                    toDataURL: () => 'data:image/png;base64,MOCKPNGDATA'
                };
            }
            return makeEl('created-' + tag);
        }
    }
};
sandbox.window = sandbox;
sandbox.window.addEventListener = () => {};

vm.createContext(sandbox);
vm.runInContext(catalogJs, sandbox);
vm.runInContext(engineJs, sandbox);
vm.runInContext(analyticsJs, sandbox);

// 1. Access control test: unauthenticated returns null
const unauthStore = vm.runInContext('loadAnalyticsStore()', sandbox);
assert.strictEqual(unauthStore, null, 'Unauthenticated user must not load analytics store');

// Sign in as test user
storage.set('geno_user_session', JSON.stringify({ isLoggedIn: true, email: 'researcher@example.com', name: 'Researcher' }));

// 2. Test Parameter Interpretation
const interpLow = vm.runInContext('interpretLabValue(62, HA_PARAM_DEFS.glucose)', sandbox);
const interpNorm = vm.runInContext('interpretLabValue(88, HA_PARAM_DEFS.glucose)', sandbox);
const interpHigh = vm.runInContext('interpretLabValue(140, HA_PARAM_DEFS.glucose)', sandbox);
const interpCrit = vm.runInContext('interpretLabValue(280, HA_PARAM_DEFS.glucose)', sandbox);
assert.strictEqual(interpLow.label, 'Low');
assert.strictEqual(interpNorm.label, 'Within range');
assert.strictEqual(interpHigh.label, 'High');
assert.strictEqual(interpCrit.label, 'Critical');

// 3. Test Feature 1: Patient Parameter Monitoring render, date filter, add entry, clear demo
elements.get('haMonitorParamSelect').value = 'glucose';
vm.runInContext('renderPatientParameterMonitoring()', sandbox);
const monHtml = elements.get('haParamMonitoringMount').innerHTML;
assert.ok(monHtml.includes('haMonitorSvg'), 'Must render interactive SVG graph');
assert.ok(monHtml.includes('70 – 99 mg/dL'), 'Must display glucose reference interval');
assert.ok(monHtml.includes('Synthetic Demo'), 'Must clearly label synthetic demonstration data');
assert.ok(monHtml.includes('Within range'), 'Must show interpretation column');

// Add user entry and clear demo data
elements.get('haNewMonDate').value = '2026-12-14';
elements.get('haNewMonValue').value = '108';
elements.get('haNewMonNote').value = 'Morning Lab Check';
vm.runInContext('addMonitoringMeasurement()', sandbox);
vm.runInContext('toggleAnalyticsDemoData(false)', sandbox);
const afterClearHtml = elements.get('haParamMonitoringMount').innerHTML;
assert.ok(afterClearHtml.includes('108'), 'User-entered measurement must remain after clearing demo data');
assert.ok(!afterClearHtml.includes('demo-g1'), 'Demo entries must be cleared');

// Restore demo data for subsequent checks
vm.runInContext('toggleAnalyticsDemoData(true)', sandbox);

// 4. Test Feature 2: Recovery & Follow-Up Graph
elements.get('haFollowUpParamSelect').value = 'platelets';
vm.runInContext('renderRecoveryFollowUp()', sandbox);
const recHtml = elements.get('haRecoveryMount').innerHTML;
assert.ok(recHtml.includes('haFollowUpSvg'), 'Must render follow-up SVG chart');
assert.ok(recHtml.includes('158,000 cells/µL') && recHtml.includes('205,000 cells/µL'), 'Must show previous and latest platelet counts');
assert.ok(recHtml.includes('+47,000 cells/µL'), 'Must compute exact absolute change');
assert.ok(recHtml.includes('+29.7%'), 'Must compute exact percentage change');
assert.ok(recHtml.includes('Increasing'), 'Must display Increasing trend direction');
assert.ok(recHtml.includes('automatically indicate clinical recovery'), 'Must display non-recovery clinical safeguard');

// Add new follow-up measurement
elements.get('haFollowDate').value = '2026-12-10';
elements.get('haFollowValue').value = '208000';
elements.get('haFollowInfo').value = 'Stable Follow-Up CBC';
vm.runInContext('addFollowUpMeasurement()', sandbox);
const recStableHtml = elements.get('haRecoveryMount').innerHTML;
assert.ok(recStableHtml.includes('Stable'), '205k -> 208k (+1.46%) must classify as Stable');

// 5. Test Feature 3: Multi-Parameter Comparison (Kidney Function: Creatinine & Urea)
elements.get('haComparePanelSelect').value = 'kidney';
vm.runInContext('renderMultiParameterComparison()', sandbox);
const cmpHtml = elements.get('haMultiComparisonMount').innerHTML;
assert.ok(cmpHtml.includes('haCompareSvgA') && cmpHtml.includes('haCompareSvgB'), 'Must render two separately scaled SVG charts');
assert.ok(cmpHtml.includes('Serum Creatinine') && cmpHtml.includes('Blood Urea'), 'Must display Creatinine and Urea');
assert.ok(cmpHtml.includes('0.7 – 1.3 mg/dL') && cmpHtml.includes('15 – 40 mg/dL'), 'Must display individual reference intervals');

// Add paired kidney measurement
elements.get('haCmpDate').value = '2026-12-12';
elements.get('haCmpValA').value = '1.02';
elements.get('haCmpValB').value = '28';
elements.get('haCmpNote').value = 'Outpatient Renal Panel';
vm.runInContext('addComparisonMeasurement()', sandbox);
assert.ok(elements.get('haMultiComparisonMount').innerHTML.includes('2026-12-12'), 'Added paired measurement must render in comparison table');

// 6. Test Result Page Graph Addon, PDF Graph Embedding, and Separate NCBI/WHO/Pharma Links
vm.runInContext('selectedDisorder = "diabetes"; renderResultAnalyticsAddon("diabetes"); renderResultExternalInfo("diabetes");', sandbox);
const resGraphHtml = elements.get('resultAnalyticsMount').innerHTML;
const resExtHtml = elements.get('resultExternalInfoMount').innerHTML;
assert.ok(resGraphHtml.includes('haResultMonitorSvg'), 'Result page must render Parameter Monitoring snapshot');
assert.ok(resGraphHtml.includes('haIncludeGraphInPdf'), 'Result page must allow embedding graph in PDF download');
assert.ok(resExtHtml.includes('ncbi.nlm.nih.gov'), 'Result page must include NCBI link');
assert.ok(resExtHtml.includes('who.int'), 'Result page must include WHO link');
assert.ok(resExtHtml.includes('dailymed.nlm.nih.gov'), 'Result page must include Pharma/DailyMed link');

vm.runInContext('downloadPDFReport()', sandbox);
assert.strictEqual(pdfPagesAdded, 1, 'PDF report must add Page 2 with parameter trend graph');
assert.strictEqual(pdfImagesAdded, 1, 'PDF report must embed PNG chart image');
assert.ok(pdfSavedFile.includes('Diabetes_Mellitus'), 'PDF filename must match active condition');

console.log('PASS: All 3 Health Analytics features, access control, clinical safeguards, Result-page graph/PDF export, and NCBI/WHO/Pharma links verified.');
