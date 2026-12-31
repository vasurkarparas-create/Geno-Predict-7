/* ==========================================================================
   GENOPREDICT & HEALTH 2.0 — VALIDATION, GLOBAL HEALTH IMPACT & PRE/POST LABS
   Addition-only independent module for:
   - Feature 1: Global Health Impact (WHO, CDC, NIH, IHME verified references)
   - Feature 2: Early Detection & Recovery (illustrations + outcome distinctions)
   - Feature 3: Pre & Post Detection Analysis (12 core + condition biomarkers)
   - Feature 6: Scientific Validation Dashboard
   ========================================================================== */

const GLOBAL_HEALTH_IMPACT_DATA = [
    {
        key: "tb",
        name: "Tuberculosis (T.B.)",
        category: "Bacterial Infection",
        prevalenceIncidence: "~10.8 million incident TB cases globally (2023)",
        annualMortality: "~1.25 million deaths globally (2023)",
        geography: "Highest burden in WHO South-East Asia, African, and Western Pacific regions",
        ageDistribution: "Predominantly adults (ages 15–54); elevated severity in children <5 and immunocompromised",
        burden: "Leading single infectious agent cause of mortality globally; major DALY loss",
        sourceName: "WHO Global Tuberculosis Report",
        pubYear: "2024",
        url: "https://www.who.int/teams/global-tuberculosis-programme/tb-reports"
    },
    {
        key: "malaria",
        name: "Malaria",
        category: "Parasitic Infection",
        prevalenceIncidence: "~263 million cases globally across 83 endemic countries (2023)",
        annualMortality: "~597,000 deaths globally (2023)",
        geography: "~94% of cases and ~95% of deaths in the WHO African Region",
        ageDistribution: "Children under 5 years account for the majority of malaria deaths in high-transmission areas",
        burden: "Major cause of childhood anemia, severe febrile morbidity, and DALYs in tropical regions",
        sourceName: "WHO World Malaria Report",
        pubYear: "2024",
        url: "https://www.who.int/teams/global-malaria-programme/reports/world-malaria-report-2024"
    },
    {
        key: "dengue",
        name: "Dengue",
        category: "Viral Infection",
        prevalenceIncidence: "Endemic in >100 countries; >7.6 million reported cases in early 2024 surge",
        annualMortality: "Thousands of severe dengue fatalities annually during epidemic waves",
        geography: "WHO Regions of the Americas, South-East Asia, and Western Pacific",
        ageDistribution: "All ages; heightened plasma-leakage risk in children and secondary heterotypic infections",
        burden: "Rapidly expanding arboviral burden driven by urbanization and vector distribution",
        sourceName: "WHO Dengue Fact Sheet",
        pubYear: "2024",
        url: "https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue"
    },
    {
        key: "diabetes",
        name: "Diabetes Mellitus",
        category: "Metabolic / Complex",
        prevalenceIncidence: "Over 800 million adults living with diabetes globally (2022 global estimates)",
        annualMortality: "Direct cause of >1.5 million deaths annually plus major cardiovascular/renal mortality",
        geography: "Global; fastest prevalence rise in low- and middle-income countries",
        ageDistribution: "Adults 18+ (rising with age); Type 1 occurs across childhood and adolescence",
        burden: "Leading driver of chronic kidney disease, blindness, neuropathy, and lower-limb amputation",
        sourceName: "WHO Diabetes Fact Sheet",
        pubYear: "2024",
        url: "https://www.who.int/news-room/fact-sheets/detail/diabetes"
    },
    {
        key: "cad",
        name: "Cardiovascular / CAD",
        category: "Cardiovascular / Complex",
        prevalenceIncidence: "Leading global cause of non-communicable disease morbidity",
        annualMortality: "~17.9 million cardiovascular deaths per year globally (~32% of global deaths)",
        geography: "Worldwide; >75% of CVD deaths occur in low- and middle-income countries",
        ageDistribution: "Predominantly adults >45 years; premature events linked to modifiable risk factors",
        burden: "Highest global DALY burden among non-communicable diseases (IHME GBD)",
        sourceName: "WHO Cardiovascular Diseases & IHME GBD",
        pubYear: "2024",
        url: "https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)"
    },
    {
        key: "hiv",
        name: "HIV / AIDS",
        category: "Viral Infection",
        prevalenceIncidence: "~39.9 million people living with HIV; ~1.3 million new infections (2023)",
        annualMortality: "~630,000 HIV-related deaths globally (2023)",
        geography: "Highest prevalence in WHO African Region; global distribution",
        ageDistribution: "Adults 15–49 represent largest share; vertical transmission affects infants without ART",
        burden: "Chronic immune suppression requiring lifelong antiretroviral therapy (ART) access",
        sourceName: "WHO HIV Fact Sheet",
        pubYear: "2024",
        url: "https://www.who.int/news-room/fact-sheets/detail/hiv-aids"
    },
    {
        key: "hepatitis",
        name: "Viral Hepatitis (B & C)",
        category: "Viral Infection",
        prevalenceIncidence: "~254 million living with chronic HBV and ~50 million with chronic HCV (2022)",
        annualMortality: "~1.3 million deaths per year combined (cirrhosis & hepatocellular carcinoma)",
        geography: "Highest HBV/HCV burden in WHO Western Pacific, African, and South-East Asia regions",
        ageDistribution: "Perinatal/early childhood HBV acquisition drives adult chronic liver disease",
        burden: "Major preventable driver of chronic liver failure and primary liver cancer",
        sourceName: "WHO Global Hepatitis Report",
        pubYear: "2024",
        url: "https://www.who.int/news-room/fact-sheets/detail/hepatitis-b"
    },
    {
        key: "pneumonia",
        name: "Pneumonia / Lower Respiratory",
        category: "Respiratory Infection",
        prevalenceIncidence: "Major cause of acute hospital admissions across all WHO regions",
        annualMortality: "~740,180 deaths in children under 5 (WHO 2019 data) plus high older-adult mortality",
        geography: "Highest pediatric mortality in Sub-Saharan Africa and South Asia",
        ageDistribution: "Bimodal peak: children under 5 years and adults aged 65+ years",
        burden: "Top infectious killer of young children worldwide",
        sourceName: "WHO Pneumonia Fact Sheet",
        pubYear: "2022",
        url: "https://www.who.int/news-room/fact-sheets/detail/pneumonia"
    },
    {
        key: "influenza",
        name: "Seasonal Influenza",
        category: "Viral Infection",
        prevalenceIncidence: "~1 billion seasonal cases annually worldwide, including 3–5 million severe cases",
        annualMortality: "~290,000 to 650,000 respiratory deaths annually globally",
        geography: "Global seasonal circulation (temperate winter peaks; year-round in tropics)",
        ageDistribution: "Severe complications concentrated in infants, pregnant women, and adults ≥65 years",
        burden: "Substantial annual acute respiratory hospitalization and economic productivity loss",
        sourceName: "WHO Seasonal Influenza Fact Sheet",
        pubYear: "2023",
        url: "https://www.who.int/news-room/fact-sheets/detail/influenza-(seasonal)"
    },
    {
        key: "sickle_cell",
        name: "Sickle Cell Disease",
        category: "Genetic (Autosomal Recessive)",
        prevalenceIncidence: "Affects millions worldwide; one of the most common inherited hemoglobinopathies",
        annualMortality: "Significant under-5 mortality in regions lacking newborn screening & prophylaxis",
        geography: "Sub-Saharan Africa, India, Mediterranean, Middle East, and diaspora populations",
        ageDistribution: "Present from birth (HBB mutation); acute crises emerge in infancy and persist lifelong",
        burden: "Chronic hemolytic anemia, vaso-occlusive crises, stroke risk, and multi-organ damage",
        sourceName: "NIH MedlinePlus Genetics",
        pubYear: "2024",
        url: "https://medlineplus.gov/genetics/condition/sickle-cell-disease/"
    },
    {
        key: "down_syndrome",
        name: "Down Syndrome (Trisomy 21)",
        category: "Genetic (Chromosomal)",
        prevalenceIncidence: "CDC reports ~1 in 700 live births in the United States (~6,000 births/year)",
        annualMortality: "Median life expectancy improved markedly with congenital cardiac & pediatric care",
        geography: "Global across all ethnicities and regions",
        ageDistribution: "Congenital at birth; incidence rises with advancing maternal age",
        burden: "Neurodevelopmental support needs, congenital heart defects, and endocrine/hematologic monitoring",
        sourceName: "CDC Birth Defects Portal",
        pubYear: "2024",
        url: "https://www.cdc.gov/birth-defects/about/down-syndrome.html"
    }
];

// Feature 3: 12 Core Biomarkers + Condition-Specific Biomarkers
const PRE_POST_BIOMARKERS = {
    haemoglobin: { label: "Haemoglobin", unit: "g/dL", refMin: 12.0, refMax: 17.5, refText: "12.0 – 17.5 g/dL", critLow: 7.0, critHigh: 20.0, group: "Hematology" },
    wbc: { label: "WBC Count", unit: "cells/µL", refMin: 4000, refMax: 11000, refText: "4,000 – 11,000 cells/µL", critLow: 2000, critHigh: 30000, group: "Hematology" },
    rbc: { label: "RBC Count", unit: "million/µL", refMin: 4.2, refMax: 5.9, refText: "4.2 – 5.9 million/µL", critLow: 2.5, critHigh: 7.5, group: "Hematology" },
    platelets: { label: "Platelets", unit: "cells/µL", refMin: 150000, refMax: 450000, refText: "150,000 – 450,000 cells/µL", critLow: 50000, critHigh: 1000000, group: "Hematology" },
    creatinine: { label: "Creatinine", unit: "mg/dL", refMin: 0.7, refMax: 1.3, refText: "0.7 – 1.3 mg/dL", critLow: null, critHigh: 4.0, group: "Renal" },
    urea: { label: "Urea", unit: "mg/dL", refMin: 15, refMax: 40, refText: "15 – 40 mg/dL", critLow: null, critHigh: 100, group: "Renal" },
    egfr: { label: "eGFR", unit: "mL/min/1.73m²", refMin: 90, refMax: 130, refText: "≥ 90 mL/min/1.73m²", critLow: 15, critHigh: null, group: "Renal" },
    alt: { label: "ALT (SGPT)", unit: "U/L", refMin: 7, refMax: 56, refText: "7 – 56 U/L", critLow: null, critHigh: 300, group: "Hepatic" },
    ast: { label: "AST (SGOT)", unit: "U/L", refMin: 8, refMax: 48, refText: "8 – 48 U/L", critLow: null, critHigh: 300, group: "Hepatic" },
    bilirubin: { label: "Total Bilirubin", unit: "mg/dL", refMin: 0.1, refMax: 1.2, refText: "0.1 – 1.2 mg/dL", critLow: null, critHigh: 10.0, group: "Hepatic" },
    glucose: { label: "Fasting Glucose", unit: "mg/dL", refMin: 70, refMax: 99, refText: "70 – 99 mg/dL", critLow: 54, critHigh: 250, group: "Glycemic" },
    hba1c: { label: "HbA1c", unit: "%", refMin: 4.0, refMax: 5.6, refText: "4.0 – 5.6 %", critLow: null, critHigh: 9.0, group: "Glycemic" },
    crp: { label: "CRP (Inflammatory)", unit: "mg/L", refMin: 0, refMax: 10, refText: "< 10 mg/L", critLow: null, critHigh: 100, group: "Condition-Specific" },
    esr: { label: "ESR (Inflammatory)", unit: "mm/hr", refMin: 0, refMax: 20, refText: "0 – 20 mm/hr", critLow: null, critHigh: 100, group: "Condition-Specific" },
    spo2: { label: "SpO2 (Respiratory)", unit: "%", refMin: 95, refMax: 100, refText: "95 – 100 %", critLow: 90, critHigh: null, group: "Condition-Specific" }
};

function createDemoPrePostData() {
    return {
        demoActive: true,
        records: {
            haemoglobin: [
                { id: "pp-hb1", date: "2026-10-05", value: 10.8, note: "Synthetic Demo — Pre-Detection Baseline", sourceType: "demo" },
                { id: "pp-hb2", date: "2026-11-05", value: 11.7, note: "Synthetic Demo — Follow-Up 1", sourceType: "demo" },
                { id: "pp-hb3", date: "2026-12-05", value: 12.6, note: "Synthetic Demo — Follow-Up 2", sourceType: "demo" }
            ],
            wbc: [
                { id: "pp-wbc1", date: "2026-10-05", value: 13800, note: "Synthetic Demo — Initial Febrile Panel", sourceType: "demo" },
                { id: "pp-wbc2", date: "2026-10-15", value: 10200, note: "Synthetic Demo — Follow-Up 1", sourceType: "demo" },
                { id: "pp-wbc3", date: "2026-10-28", value: 7800, note: "Synthetic Demo — Follow-Up 2", sourceType: "demo" }
            ],
            rbc: [
                { id: "pp-rbc1", date: "2026-10-05", value: 3.9, note: "Synthetic Demo — Baseline CBC", sourceType: "demo" },
                { id: "pp-rbc2", date: "2026-12-05", value: 4.5, note: "Synthetic Demo — Follow-Up CBC", sourceType: "demo" }
            ],
            platelets: [
                { id: "pp-plt1", date: "2026-11-28", value: 94000, note: "Synthetic Demo — Initial CBC", sourceType: "demo" },
                { id: "pp-plt2", date: "2026-12-01", value: 138000, note: "Synthetic Demo — Follow-Up 1", sourceType: "demo" },
                { id: "pp-plt3", date: "2026-12-06", value: 210000, note: "Synthetic Demo — Follow-Up 2", sourceType: "demo" }
            ],
            creatinine: [
                { id: "pp-cr1", date: "2026-10-05", value: 1.45, note: "Synthetic Demo — Baseline Renal", sourceType: "demo" },
                { id: "pp-cr2", date: "2026-11-10", value: 1.24, note: "Synthetic Demo — Follow-Up 1", sourceType: "demo" },
                { id: "pp-cr3", date: "2026-12-05", value: 1.08, note: "Synthetic Demo — Follow-Up 2", sourceType: "demo" }
            ],
            urea: [
                { id: "pp-ur1", date: "2026-10-05", value: 46, note: "Synthetic Demo — Baseline Renal", sourceType: "demo" },
                { id: "pp-ur2", date: "2026-12-05", value: 31, note: "Synthetic Demo — Follow-Up Renal", sourceType: "demo" }
            ],
            egfr: [
                { id: "pp-eg1", date: "2026-10-05", value: 64, note: "Synthetic Demo — Baseline eGFR", sourceType: "demo" },
                { id: "pp-eg2", date: "2026-12-05", value: 86, note: "Synthetic Demo — Follow-Up eGFR", sourceType: "demo" }
            ],
            alt: [
                { id: "pp-alt1", date: "2026-10-10", value: 78, note: "Synthetic Demo — Baseline LFT", sourceType: "demo" },
                { id: "pp-alt2", date: "2026-12-05", value: 42, note: "Synthetic Demo — Follow-Up LFT", sourceType: "demo" }
            ],
            ast: [
                { id: "pp-ast1", date: "2026-10-10", value: 64, note: "Synthetic Demo — Baseline LFT", sourceType: "demo" },
                { id: "pp-ast2", date: "2026-12-05", value: 35, note: "Synthetic Demo — Follow-Up LFT", sourceType: "demo" }
            ],
            bilirubin: [
                { id: "pp-bil1", date: "2026-10-10", value: 1.6, note: "Synthetic Demo — Baseline Bilirubin", sourceType: "demo" },
                { id: "pp-bil2", date: "2026-12-05", value: 0.9, note: "Synthetic Demo — Follow-Up Bilirubin", sourceType: "demo" }
            ],
            glucose: [
                { id: "pp-glu1", date: "2026-10-01", value: 124, note: "Synthetic Demo — Initial Fasting", sourceType: "demo" },
                { id: "pp-glu2", date: "2026-11-01", value: 108, note: "Synthetic Demo — Follow-Up 1", sourceType: "demo" },
                { id: "pp-glu3", date: "2026-12-05", value: 94, note: "Synthetic Demo — Follow-Up 2", sourceType: "demo" }
            ],
            hba1c: [
                { id: "pp-hb1c1", date: "2026-08-15", value: 6.5, note: "Synthetic Demo — Baseline HbA1c", sourceType: "demo" },
                { id: "pp-hb1c2", date: "2026-12-05", value: 5.7, note: "Synthetic Demo — Quarterly Follow-Up", sourceType: "demo" }
            ]
        }
    };
}

function getPrePostStorageKey() {
    if (typeof getAnalyticsSession === 'function') {
        const sess = getAnalyticsSession();
        return sess ? `geno_prepost_${sess.email.toLowerCase()}` : null;
    }
    return null;
}

function loadPrePostStore() {
    const key = getPrePostStorageKey();
    if (!key) return null;
    try {
        const raw = localStorage.getItem(key);
        if (!raw) {
            const init = createDemoPrePostData();
            localStorage.setItem(key, JSON.stringify(init));
            return init;
        }
        return JSON.parse(raw);
    } catch (e) {
        return createDemoPrePostData();
    }
}

function savePrePostStore(store) {
    const key = getPrePostStorageKey();
    if (!key) return;
    localStorage.setItem(key, JSON.stringify(store));
    // Backward-compatible optional Firebase Firestore sync
    try {
        const sess = typeof getAnalyticsSession === 'function' ? getAnalyticsSession() : null;
        if (sess && typeof window !== 'undefined' && window.firebase && typeof window.firebase.firestore === 'function') {
            window.firebase.firestore().collection('patient_pre_post_labs').doc(sess.email.toLowerCase()).set({
                updatedAt: new Date().toISOString(),
                records: store.records
            }, { merge: true }).catch(() => {});
        }
    } catch (e) {}
}

function switchValidationSubtab(tabKey, btn) {
    document.querySelectorAll('.vg-subtab-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    document.querySelectorAll('.vg-subview').forEach(v => v.classList.remove('active'));
    const target = document.getElementById(`vg-sub-${tabKey}`);
    if (target) target.classList.add('active');
}

function renderValidationView() {
    renderGlobalHealthImpact();
    renderEarlyDetectionRecovery();
    renderPrePostDetectionAnalysis();
    renderScientificValidation();
}

// ==========================================================================
// SUBSECTION 1: GLOBAL HEALTH IMPACT
// ==========================================================================
function renderGlobalHealthImpact() {
    const mount = document.getElementById('vg-sub-impact');
    if (!mount) return;
    const filterVal = (document.getElementById('vgImpactFilter') || {}).value || 'all';
    const items = GLOBAL_HEALTH_IMPACT_DATA.filter(item => filterVal === 'all' || item.category.toLowerCase().includes(filterVal));

    const cardsHtml = items.map(item => `
        <div class="vg-impact-card">
            <div class="vg-impact-header">
                <div class="vg-impact-title">${item.name}</div>
                <span class="badge badge-cyan">${item.category}</span>
            </div>
            <div class="vg-meta-row"><strong>Prevalence / Incidence:</strong> ${item.prevalenceIncidence}</div>
            <div class="vg-meta-row"><strong>Annual Mortality:</strong> ${item.annualMortality}</div>
            <div class="vg-meta-row"><strong>Geographic Distribution:</strong> ${item.geography}</div>
            <div class="vg-meta-row"><strong>Age Distribution:</strong> ${item.ageDistribution}</div>
            <div class="vg-meta-row"><strong>Disease Burden:</strong> ${item.burden}</div>
            <div style="margin-top:auto; padding-top:8px; border-top:1px solid var(--border-color); display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <span class="mono" style="font-size:11px; color:var(--text-muted);">${item.sourceName} (${item.pubYear})</span>
                <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Official Source →</a>
            </div>
        </div>
    `).join('');

    mount.innerHTML = `
        <div class="panel">
            <div class="panel-header">
                <div>
                    <div class="panel-eyebrow">Epidemiological Context</div>
                    <h2 class="panel-title">Global Health Impact & Disease Burden</h2>
                    <p class="panel-subtitle">Published prevalence, incidence, mortality, geographic, and age-group profiles from WHO, CDC, NIH, and IHME Global Burden of Disease portals.</p>
                </div>
                <select id="vgImpactFilter" class="topbar-control" onchange="renderGlobalHealthImpact()">
                    <option value="all" ${filterVal === 'all' ? 'selected' : ''}>All Categories</option>
                    <option value="infection" ${filterVal === 'infection' ? 'selected' : ''}>Infectious Diseases</option>
                    <option value="genetic" ${filterVal === 'genetic' ? 'selected' : ''}>Genetic Conditions</option>
                    <option value="complex" ${filterVal === 'complex' ? 'selected' : ''}>Metabolic & Cardiovascular</option>
                </select>
            </div>

            <div class="vg-stats-grid">${cardsHtml}</div>

            <div class="ha-external-links-card" style="margin-top:0;">
                <div class="panel-eyebrow">Authoritative Surveillance Repositories</div>
                <div class="ha-external-grid" style="grid-template-columns:repeat(auto-fit, minmax(210px, 1fr));">
                    <a class="ha-ext-link-tile" href="https://www.who.int/data/gho" target="_blank" rel="noopener noreferrer">
                        <span class="ha-ext-badge">WHO Global Health Observatory</span>
                        <span class="ha-ext-title">WHO GHO Data Portal</span>
                        <span class="ha-ext-desc">Official country-level incidence, mortality, and SDG health indicators.</span>
                    </a>
                    <a class="ha-ext-link-tile" href="https://vizhub.healthdata.org/gbd-results/" target="_blank" rel="noopener noreferrer">
                        <span class="ha-ext-badge">IHME Global Burden of Disease</span>
                        <span class="ha-ext-title">IHME GBD Compare / Results</span>
                        <span class="ha-ext-desc">Age-group & geographic DALYs, YLLs, and prevalence datasets.</span>
                    </a>
                    <a class="ha-ext-link-tile" href="https://www.cdc.gov/datastatistics/index.html" target="_blank" rel="noopener noreferrer">
                        <span class="ha-ext-badge">US CDC Data & Statistics</span>
                        <span class="ha-ext-title">CDC Surveillance Index</span>
                        <span class="ha-ext-desc">Public health surveillance reports and congenital/infectious tracking.</span>
                    </a>
                    <a class="ha-ext-link-tile" href="https://medlineplus.gov/genetics/" target="_blank" rel="noopener noreferrer">
                        <span class="ha-ext-badge">NIH National Library of Medicine</span>
                        <span class="ha-ext-title">NIH MedlinePlus Genetics</span>
                        <span class="ha-ext-desc">Peer-reviewed hereditary disorder frequency and gene references.</span>
                    </a>
                </div>
            </div>
        </div>
    `;
}

// ==========================================================================
// SUBSECTION 2: EARLY DETECTION & RECOVERY
// ==========================================================================
function renderEarlyDetectionRecovery() {
    const mount = document.getElementById('vg-sub-early');
    if (!mount) return;

    mount.innerHTML = `
        <div class="panel">
            <div class="panel-header">
                <div>
                    <div class="panel-eyebrow">Clinical Education & Outcomes</div>
                    <h2 class="panel-title">Early Detection vs. Late Presentation & Outcome Distinctions</h2>
                    <p class="panel-subtitle">Understanding early warning indicators, biomarkers, complications, and how survival, remission, recovery, and disease control differ.</p>
                </div>
            </div>

            <!-- Doctor, Patient & Laboratory SVG Illustrations -->
            <div class="vg-illustrations-strip">
                <div class="vg-illus-card">
                    <svg width="52" height="52" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                        <circle cx="32" cy="32" r="30" fill="rgba(13,148,136,0.2)" stroke="#5eead4" stroke-width="1.5"/>
                        <circle cx="32" cy="22" r="8" stroke="#5eead4" stroke-width="2.2"/>
                        <path d="M18 48c0-7.7 6.3-13 14-13s14 5.3 14 13" stroke="#5eead4" stroke-width="2.2" stroke-linecap="round"/>
                        <path d="M26 37v6a6 6 0 0 0 12 0v-6" stroke="#22d3ee" stroke-width="2" stroke-linecap="round"/>
                        <circle cx="38" cy="43" r="2.5" fill="#22d3ee"/>
                    </svg>
                    <div>
                        <div class="vg-illus-title">Clinician Evaluation</div>
                        <div class="vg-illus-desc">Interprets history, physical signs, and confirmatory diagnostics to guide treatment.</div>
                    </div>
                </div>
                <div class="vg-illus-card">
                    <svg width="52" height="52" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                        <circle cx="32" cy="32" r="30" fill="rgba(8,145,178,0.2)" stroke="#22d3ee" stroke-width="1.5"/>
                        <circle cx="32" cy="21" r="8" stroke="#22d3ee" stroke-width="2.2"/>
                        <path d="M19 48c0-7.2 5.8-12 13-12s13 4.8 13 12" stroke="#22d3ee" stroke-width="2.2" stroke-linecap="round"/>
                        <path d="M29 42h6M32 39v6" stroke="#5eead4" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                    <div>
                        <div class="vg-illus-title">Patient Participation</div>
                        <div class="vg-illus-desc">Early symptom awareness, adherence to follow-up testing, and preventive care.</div>
                    </div>
                </div>
                <div class="vg-illus-card">
                    <svg width="52" height="52" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                        <circle cx="32" cy="32" r="30" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="1.5"/>
                        <path d="M26 16h12M28 16v12l-8 16a3 3 0 0 0 2.7 4.4h18.6a3 3 0 0 0 2.7-4.4l-8-16V16" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M23 39h18" stroke="#5eead4" stroke-width="2"/>
                    </svg>
                    <div>
                        <div class="vg-illus-title">Diagnostic Laboratory</div>
                        <div class="vg-illus-desc">Accredited PCR, culture, CBC, serology, and sequencing establish clinical confirmation.</div>
                    </div>
                </div>
            </div>

            <!-- Early vs Late Comparison -->
            <div class="vg-compare-grid">
                <div class="vg-stage-box early">
                    <h3 style="font-size:15.5px; color:var(--accent-teal); margin-bottom:10px;">Early Detection Profile</h3>
                    <ul style="padding-left:18px; font-size:13px; color:var(--text-secondary); display:flex; flex-direction:column; gap:7px;">
                        <li><strong>Early Warning Indicators:</strong> Mild persistent cough, prediabetes glycemic elevation, early platelet drop, or family carrier history prior to symptom onset.</li>
                        <li><strong>Screening Methods:</strong> Targeted questionnaires, dipstick urinalysis, CBC/metabolic panels, and genetic carrier screening.</li>
                        <li><strong>Relevant Biomarkers:</strong> Fasting glucose (100–125 mg/dL), HbA1c (5.7–6.4%), Dengue NS1 (Days 1–5), eGFR/UACR, <em>HBB</em>/<em>CFTR</em>/<em>PAH</em> carrier genotyping.</li>
                        <li><strong>Treatment Opportunities:</strong> Lifestyle intervention, early antimicrobial/antiviral initiation, dietary management (e.g., newborn PKU low-Phe diet), and genetic counseling.</li>
                    </ul>
                </div>
                <div class="vg-stage-box late">
                    <h3 style="font-size:15.5px; color:var(--yellow); margin-bottom:10px;">Late-Stage Presentation Profile</h3>
                    <ul style="padding-left:18px; font-size:13px; color:var(--text-secondary); display:flex; flex-direction:column; gap:7px;">
                        <li><strong>Potential Complications:</strong> Severe thrombocytopenia/plasma leakage (Dengue), hypoxemia (Pneumonia SpO2 &lt;90%), diabetic nephropathy/neuropathy, or irreversible organ injury.</li>
                        <li><strong>Prognostic Factors:</strong> Baseline organ reserve (eGFR, cardiac function), pathogen load, age, comorbidities, and timely access to definitive hospital care.</li>
                        <li><strong>Published Outcome Context:</strong> WHO/CDC surveillance demonstrates markedly lower complication and mortality rates when infectious diseases (e.g., TB, Malaria, HIV) and metabolic conditions are detected and treated early.</li>
                        <li><strong>Clinical Escalation:</strong> Requires inpatient stabilization, specialist referral, and multi-parameter clinical monitoring.</li>
                    </ul>
                </div>
            </div>

            <!-- Outcome Distinction Cards -->
            <div class="vg-outcome-distinction-grid">
                <div class="vg-outcome-pill-card">
                    <h4>Survival</h4>
                    <p>Proportion of individuals alive at a defined follow-up timepoint in published cohort studies; does not measure symptom freedom.</p>
                </div>
                <div class="vg-outcome-pill-card">
                    <h4>Remission</h4>
                    <p>Reduction or temporary disappearance of clinical signs/biomarker activity; underlying genetic or chronic predisposition may persist.</p>
                </div>
                <div class="vg-outcome-pill-card">
                    <h4>Recovery</h4>
                    <p>Restoration of physiological function and clinical wellbeing confirmed by full medical examination—never inferred from a single lab value.</p>
                </div>
                <div class="vg-outcome-pill-card">
                    <h4>Disease Control</h4>
                    <p>Stabilization of biomarkers within target clinical ranges (e.g., HbA1c or HIV viral suppression on ART) through ongoing management.</p>
                </div>
            </div>

            <div class="ha-caution-box" style="margin-bottom:0;">
                <strong>Population vs. Individual Safeguard:</strong>
                <span>Published survival, remission, and disease-control statistics reflect population-level cohorts and <strong>never guarantee or predict an individual patient's recovery</strong>.</span>
            </div>
        </div>
    `;
}

// ==========================================================================
// SUBSECTION 3: PRE & POST DETECTION ANALYSIS (12 CORE + CONDITION BIOMARKERS)
// ==========================================================================
function renderPrePostDetectionAnalysis() {
    const mount = document.getElementById('vg-sub-prepost');
    if (!mount) return;
    const store = loadPrePostStore();
    if (!store) return;

    const bKey = (document.getElementById('ppBiomarkerSelect') || {}).value || 'haemoglobin';
    const def = PRE_POST_BIOMARKERS[bKey] || PRE_POST_BIOMARKERS.haemoglobin;
    const rows = (store.records[bKey] || []).slice().sort((a, b) => a.date.localeCompare(b.date));

    const initial = rows.length > 0 ? rows[0] : null;
    const latest = rows.length > 0 ? rows[rows.length - 1] : null;
    const absDelta = (initial && latest && rows.length > 1) ? (latest.value - initial.value) : null;
    const pctDelta = (absDelta !== null && initial.value !== 0) ? (absDelta / initial.value) * 100 : null;
    const latestInterp = latest ? interpretLabValue(latest.value, def) : { label: "N/A", cls: "ha-interp-normal" };

    const chartSvg = typeof buildInteractiveLineChartSVG === 'function'
        ? buildInteractiveLineChartSVG('ppTrendSvg', rows, def)
        : '';

    const optsHtml = Object.keys(PRE_POST_BIOMARKERS).map(k =>
        `<option value="${k}" ${k === bKey ? 'selected' : ''}>${PRE_POST_BIOMARKERS[k].label} (${PRE_POST_BIOMARKERS[k].group})</option>`
    ).join('');

    const tableRows = rows.length === 0
        ? `<tr><td colspan="6" style="text-align:center; padding:18px; color:var(--text-muted);">No records for ${def.label}. Add an initial or follow-up measurement below.</td></tr>`
        : rows.map((r, i) => {
            const interp = interpretLabValue(r.value, def);
            const stageTag = i === 0 ? 'Initial' : `Follow-Up #${i}`;
            return `<tr>
                <td><span class="badge badge-neutral">${stageTag}</span></td>
                <td class="mono">${r.date}</td>
                <td class="mono"><strong>${formatNumberDisplay(r.value)}</strong> ${def.unit}</td>
                <td class="mono">${def.refText}</td>
                <td><span class="ha-interp ${interp.cls}">${interp.label}</span></td>
                <td>
                    ${r.sourceType === 'demo' ? '<span class="ha-demo-pill">Synthetic Demo</span>' : '<span class="badge badge-teal">User Entry</span>'}
                    <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">${r.note || ''}</div>
                </td>
            </tr>`;
        }).join('');

    mount.innerHTML = `
        <div class="panel">
            <div class="panel-header">
                <div>
                    <div class="panel-eyebrow">Longitudinal Biomarker Tracking</div>
                    <h2 class="panel-title">Pre & Post Detection Analysis</h2>
                    <p class="panel-subtitle">Track initial values, multiple dated follow-up records, absolute/percentage changes, and reference interpretations across 15 core & condition biomarkers.</p>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-secondary btn-sm" onclick="togglePrePostDemo(false)">Clear Demo</button>
                    <button type="button" class="btn btn-secondary btn-sm" onclick="togglePrePostDemo(true)">Restore Demo</button>
                </div>
            </div>

            <div class="ha-controls-bar">
                <div class="ha-control-group" style="min-width:260px;">
                    <label for="ppBiomarkerSelect">Select Biomarker</label>
                    <select id="ppBiomarkerSelect" onchange="renderPrePostDetectionAnalysis()">${optsHtml}</select>
                </div>
            </div>

            <div class="ha-metrics-grid">
                <div class="ha-metric-card">
                    <div class="ha-metric-label">Initial Value</div>
                    <div class="ha-metric-val">${initial ? `${formatNumberDisplay(initial.value)} ${def.unit}` : 'N/A'}</div>
                    <div class="ha-metric-sub">${initial ? initial.date : 'No baseline'}</div>
                </div>
                <div class="ha-metric-card">
                    <div class="ha-metric-label">Latest Value</div>
                    <div class="ha-metric-val">${latest ? `${formatNumberDisplay(latest.value)} ${def.unit}` : 'N/A'}</div>
                    <div class="ha-metric-sub">${latest ? latest.date : 'No follow-up'}</div>
                </div>
                <div class="ha-metric-card">
                    <div class="ha-metric-label">Absolute Change</div>
                    <div class="ha-metric-val">${absDelta === null ? 'N/A' : `${absDelta >= 0 ? '+' : ''}${formatNumberDisplay(absDelta)} ${def.unit}`}</div>
                    <div class="ha-metric-sub">Initial → Latest</div>
                </div>
                <div class="ha-metric-card">
                    <div class="ha-metric-label">Percentage Change</div>
                    <div class="ha-metric-val">${pctDelta === null ? 'N/A' : `${pctDelta >= 0 ? '+' : ''}${pctDelta.toFixed(1)}%`}</div>
                    <div class="ha-metric-sub">Relative Shift</div>
                </div>
                <div class="ha-metric-card">
                    <div class="ha-metric-label">Latest Status</div>
                    <div class="ha-metric-val"><span class="ha-interp ${latestInterp.cls}">${latestInterp.label}</span></div>
                    <div class="ha-metric-sub">Ref: ${def.refText}</div>
                </div>
            </div>

            <div class="ha-chart-frame">
                <div class="ha-chart-header">
                    <div class="ha-chart-title">${def.label} (${def.unit}) — Pre & Post Detection Trend</div>
                    <span class="ha-demo-pill">Ref: ${def.refText}</span>
                </div>
                <div class="ha-svg-wrap">${chartSvg}</div>
                <div class="ha-tooltip"></div>
            </div>

            <form class="ha-entry-form" onsubmit="addPrePostRecord(event)">
                <div class="input-group">
                    <label>Test Date</label>
                    <input type="date" id="ppNewDate" value="${new Date().toISOString().slice(0, 10)}" required>
                </div>
                <div class="input-group">
                    <label>Measured Value (${def.unit})</label>
                    <input type="number" step="0.01" id="ppNewValue" required>
                </div>
                <div class="input-group">
                    <label>Phase / Lab Note</label>
                    <input type="text" id="ppNewNote" placeholder="e.g. Post-Treatment Follow-Up">
                </div>
                <button type="submit" class="btn btn-primary">Add Follow-Up Record</button>
            </form>

            <div class="db-table-wrap">
                <table class="db-table">
                    <thead>
                        <tr>
                            <th>Stage</th>
                            <th>Test Date</th>
                            <th>Measured Value</th>
                            <th>Reference Interval</th>
                            <th>Interpretation</th>
                            <th>Source & Notes</th>
                        </tr>
                    </thead>
                    <tbody>${tableRows}</tbody>
                </table>
            </div>
        </div>
    `;
}

function addPrePostRecord(e) {
    if (e) e.preventDefault();
    const store = loadPrePostStore();
    if (!store) return;
    const bKey = (document.getElementById('ppBiomarkerSelect') || {}).value || 'haemoglobin';
    const date = (document.getElementById('ppNewDate') || {}).value;
    const val = parseFloat((document.getElementById('ppNewValue') || {}).value);
    const note = ((document.getElementById('ppNewNote') || {}).value || '').trim() || 'User-entered follow-up record';
    if (!date || Number.isNaN(val)) return;

    if (!store.records[bKey]) store.records[bKey] = [];
    store.records[bKey].push({ id: 'pp-' + Date.now(), date, value: val, note, sourceType: 'user' });
    savePrePostStore(store);
    renderPrePostDetectionAnalysis();
}

function togglePrePostDemo(enable) {
    const store = loadPrePostStore();
    if (!store) return;
    const demo = createDemoPrePostData();
    if (enable) {
        Object.keys(demo.records).forEach(k => {
            const usr = (store.records[k] || []).filter(r => r.sourceType !== 'demo');
            store.records[k] = [...demo.records[k], ...usr];
        });
    } else {
        Object.keys(store.records).forEach(k => {
            store.records[k] = (store.records[k] || []).filter(r => r.sourceType !== 'demo');
        });
    }
    savePrePostStore(store);
    renderPrePostDetectionAnalysis();
}

// ==========================================================================
// SUBSECTION 4 (FEATURE 6): SCIENTIFIC VALIDATION DASHBOARD
// ==========================================================================
function renderScientificValidation() {
    const mount = document.getElementById('vg-sub-science');
    if (!mount) return;

    const validationRows = [
        {
            module: "Mendelian & Mitochondrial Inheritance (13 Disorders)",
            method: "2×2 Gamete Punnett Cross & Maternal mtDNA Rule",
            principles: "Classical Mendelian segregation (Autosomal Recessive/Dominant, X-Linked Recessive/Dominant) & cytoplasmic maternal mtDNA transmission.",
            biomarkers: "Parental genotypes (HBB, CFTR, PAH, HEXA, HTT, FBN1, F8/F9, FMR1, mtDNA)",
            perf: "Exact mathematical probability under Hardy-Weinberg/Mendelian assumptions (assumes 100% penetrance and accurate parental genotyping).",
            evidence: "NIH MedlinePlus Genetics",
            limitations: "Does not model incomplete penetrance, variable expressivity, germline mosaicism, or de novo mutations."
        },
        {
            module: "Chromosomal & NIPT Screening (Down, Klinefelter, Turner, Cri du Chat)",
            method: "Threshold & Screening Tier Categorization",
            principles: "Maternal age, ultrasound nuchal translucency (NT), NIPT fetal fraction & sex-chromosome ratios, 5p15.2 CMA status.",
            biomarkers: "NT (mm), Fetal Fraction (%), X/Y Ratios, CMA / FISH 5p15.2",
            perf: "Prototype thresholds are educational indicators; clinical NIPT sensitivity/specificity varies by laboratory assay and fetal fraction.",
            evidence: "NIH MedlinePlus / CDC Birth Defects",
            limitations: "Not a diagnostic karyotype; CVS or amniocentesis is required for prenatal confirmation."
        },
        {
            module: "Infectious Disease Modules (TB, Malaria, Dengue, COVID-19, Flu, HIV, Hepatitis)",
            method: "Rule-Based Laboratory & Clinical Triage",
            principles: "Direct interpretation of entered PCR/NAAT, NS1 antigen, RDT, blood smear, serology (HAV/HBV/HCV, HIV Ag/Ab window), and CBC markers.",
            biomarkers: "RT-PCR, NS1, AFB Smear, Peripheral Smear, SpO2, Platelets, HBsAg, HCV RNA, HIV Ag/Ab",
            perf: "Relies on accuracy of user-entered accredited lab results; symptom-only inputs have low specificity and are NOT independently validated.",
            evidence: "CDC & WHO Testing Portals",
            limitations: "Software interprets entered values only; cannot replace laboratory quality control or physician assessment."
        },
        {
            module: "Glycemic & Metabolic Screening (Diabetes Mellitus)",
            method: "Multi-Threshold Glycemic Range Classifier",
            principles: "Evaluates Fasting Glucose (>=126 mg/dL), 2-hr OGTT (>=200 mg/dL), HbA1c (>=6.5%), and Random Glucose (>=200 mg/dL).",
            biomarkers: "FPG, 2h-OGTT, HbA1c, eGFR, UACR",
            perf: "Thresholds align with standard clinical diagnostic cutoffs; repeat confirmatory testing is required when only one marker is elevated.",
            evidence: "NIH MedlinePlus / WHO Diabetes Guidelines",
            limitations: "Does not adjust for hemoglobinopathies affecting HbA1c or acute stress hyperglycemia."
        },
        {
            module: "Composite Screening Indices (CAD, Scabies, Hypotrichosis, Taste, Mental Health, Urinalysis)",
            method: "Weighted Heuristic Symptom & Risk-Factor Checklists",
            principles: "Additive point indices aggregating self-reported symptoms, lifestyle factors, and dipstick urinalysis markers.",
            biomarkers: "Dipstick Glucose/Protein/Blood/Nitrite/Leukocytes, BMI, Symptom Counts",
            perf: "Not independently validated — educational screening indices only (no diagnostic sensitivity/specificity established).",
            evidence: "NIMH / WHO / NIH MedlinePlus Urinalysis",
            limitations: "Must never be interpreted as clinical probabilities or medical diagnoses."
        }
    ];

    mount.innerHTML = `
        <div class="panel">
            <div class="panel-header">
                <div>
                    <div class="panel-eyebrow">Methodology, Evidence & Limitations</div>
                    <h2 class="panel-title">Scientific Validation & Prototype Governance</h2>
                    <p class="panel-subtitle">Transparent documentation of biological principles, established vs. unvalidated screening metrics, and clinical limitations.</p>
                </div>
            </div>

            <div class="vg-proto-status">
                <span class="vg-proto-badge">PROTOTYPE STATUS: RESEARCH & EDUCATIONAL ONLY</span>
                <div style="font-size:13px;">
                    GenoPredict & Health 2.0 is a university-level biotechnology research prototype. While individual laboratory thresholds and Mendelian ratios follow established genetics and public-health references (WHO, CDC, NIH), <strong>GenoPredict's composite scores and software workflows have not undergone independent prospective clinical validation</strong>.
                </div>
            </div>

            <div class="db-table-wrap">
                <table class="db-table">
                    <thead>
                        <tr>
                            <th>Module Group</th>
                            <th>Screening Methodology</th>
                            <th>Biological Principles</th>
                            <th>Biomarkers</th>
                            <th>Sensitivity / Specificity & Validation Status</th>
                            <th>Evidence & Limitations</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${validationRows.map(r => `
                            <tr>
                                <td><strong>${r.module}</strong></td>
                                <td>${r.method}</td>
                                <td>${r.principles}</td>
                                <td class="mono" style="font-size:12px;">${r.biomarkers}</td>
                                <td>${r.perf}</td>
                                <td>
                                    <strong>Source:</strong> ${r.evidence}
                                    <div style="margin-top:4px; color:var(--text-muted); font-size:12px;"><strong>Limitations:</strong> ${r.limitations}</div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

window.addEventListener('DOMContentLoaded', () => {
    renderValidationView();
});
