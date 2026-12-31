/* ==========================================================================
   GENOPREDICT & HEALTH 2.0 — DIAGNOSTIC & GENETIC ASSESSMENT ENGINE
   Preserves all original calculations with verified bug fixes, missing-data
   detection, screening vs. confirmatory labeling, and emergency alerts.
   ========================================================================== */

let selectedDisorder = null;
let fatherGenotype = null;
let motherGenotype = null;
let lastAssessmentRecord = null;

function readNumericField(id, label) {
    const el = document.getElementById(id);
    if (!el) return { missing: false, value: 0 };
    const raw = (el.value || '').trim();
    const num = parseFloat(raw);
    if (raw === '' || Number.isNaN(num)) {
        el.classList.add('missing-input');
        return { missing: true, id, label, value: NaN };
    }
    el.classList.remove('missing-input');
    return { missing: false, value: num };
}

function validateActiveFormInputs(disorderKey) {
    const form = document.getElementById(`form-${disorderKey}`);
    const banner = document.getElementById('validationAlertBanner');
    if (!form) {
        if (banner) banner.classList.remove('visible');
        return { valid: true, missingLabels: [] };
    }

    const numericInputs = form.querySelectorAll('input[type="number"]');
    const missingLabels = [];
    numericInputs.forEach(inp => {
        const raw = (inp.value || '').trim();
        const val = parseFloat(raw);
        const group = inp.closest('.input-group');
        const labelEl = group ? group.querySelector('label') : null;
        const label = labelEl ? labelEl.textContent.trim() : inp.id;
        if (raw === '' || Number.isNaN(val)) {
            inp.classList.add('missing-input');
            missingLabels.push(label);
        } else {
            inp.classList.remove('missing-input');
        }
    });

    if (missingLabels.length > 0) {
        if (banner) {
            banner.innerHTML = `<strong>Missing Required Parameters (${missingLabels.length}):</strong> Please enter valid numeric values for: ${missingLabels.join(', ')}.`;
            banner.classList.add('visible');
        }
        return { valid: false, missingLabels };
    }

    if (banner) banner.classList.remove('visible');
    return { valid: true, missingLabels: [] };
}

function buildResultMetaFooter(disorderKey, classificationType, emergencyText) {
    const meta = getReferenceMeta(disorderKey);
    const d = disorders[disorderKey] || {};
    const classBadge = classificationType === 'confirmed'
        ? `<span class="badge badge-diagnostic">Confirmatory Marker / Molecular Criteria</span>`
        : classificationType === 'mendelian'
            ? `<span class="badge badge-teal">Theoretical Mendelian Probability</span>`
            : `<span class="badge badge-screening">Screening Indicator (Not a Clinical Diagnosis)</span>`;

    let html = `<div style="margin-top: 14px; display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">${classBadge}`;
    if (d.source) {
        html += `<span class="badge badge-neutral">Source: ${d.source}</span>`;
    }
    html += `</div>`;

    if (emergencyText) {
        html += `<div class="emergency-indicator-box" style="margin-top: 14px;">
            <strong>URGENT CLINICAL WARNING</strong>
            <span>${emergencyText}</span>
        </div>`;
    }

    html += `<div style="margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--border-color); font-size: 12.5px; color: var(--text-secondary);">
        <div><strong>Confirmatory Gold-Standard Test:</strong> ${meta.confirmatory}</div>
    </div>`;

    return html;
}

function saveAssessmentToHistory(record) {
    lastAssessmentRecord = record;
    let history = [];
    try {
        history = JSON.parse(localStorage.getItem('geno_assessment_history') || '[]');
        if (!Array.isArray(history)) history = [];
    } catch (e) {
        history = [];
    }
    history.unshift(record);
    if (history.length > 25) history = history.slice(0, 25);
    localStorage.setItem('geno_assessment_history', JSON.stringify(history));

    if (typeof addClinicalNotification === 'function' && record.urgent) {
        addClinicalNotification({
            title: `${record.name} — Urgent Alert`,
            detail: record.summary,
            level: 'urgent',
            disorderKey: record.key,
            time: record.timestamp
        });
    }
    if (typeof refreshDashboardData === 'function') refreshDashboardData();
    if (typeof refreshReportsHistory === 'function') refreshReportsHistory();
}

function predict() {
    if (!selectedDisorder || !disorders[selectedDisorder]) return;
    const d = disorders[selectedDisorder];

    // Validate numeric inputs for non-Mendelian forms
    if (d.type === 'chromosomal' || d.type === 'multifactorial' || d.type === 'clinical_infection') {
        const check = validateActiveFormInputs(selectedDisorder);
        if (!check.valid) return;
    }

    const headingEl = document.getElementById('resultsHeading');
    if (headingEl) headingEl.textContent = `${d.name} — Clinical Screening & Assessment`;

    // Update session info with checked disorder name (preserving original compatibility)
    let session = JSON.parse(localStorage.getItem('geno_user_session') || '{}');
    session.disorderName = d.name;
    localStorage.setItem('geno_user_session', JSON.stringify(session));
    if (typeof populateUserProfile === 'function') populateUserProfile();

    if (d.type === 'chromosomal' || d.type === 'multifactorial' || d.type === 'clinical_infection') {
        document.getElementById('standardResults').style.display = 'none';
        document.getElementById('chromoResults').style.display = 'block';
        switchTab('c_analysis');
        renderChromoLogic(selectedDisorder);
    } else {
        document.getElementById('standardResults').style.display = 'block';
        document.getElementById('chromoResults').style.display = 'none';
        switchTab('pedigree');
        renderCharts(d);
    }

    const resSec = document.getElementById('resultsSection');
    if (resSec) {
        resSec.classList.add('visible');
        setTimeout(() => resSec.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    }
    if (typeof renderResultAnalyticsAddon === 'function') renderResultAnalyticsAddon(selectedDisorder);
    if (typeof renderResultExternalInfo === 'function') renderResultExternalInfo(selectedDisorder);
}

function renderChromoLogic(disorderKey) {
    const rArea = document.getElementById('chromoRiskArea');
    const tArea = document.getElementById('chromoTreatmentArea');
    const d = disorders[disorderKey];
    let riskHTML = "";
    let statusLabel = "Evaluated";
    let badgeClass = "risk-low";
    let summaryText = "";
    let urgentFlag = false;

    // 1. DENGUE
    if (disorderKey === 'dengue') {
        const p = parseFloat(document.getElementById('dengue_platelets').value);
        const w = parseFloat(document.getElementById('dengue_wbc').value);
        const ns1 = document.getElementById('dengue_ns1').value;

        let res = "LOW POSSIBILITY OF DENGUE", badge = "risk-low", text = "Platelet and WBC parameters are within standard reference ranges.";
        let cType = "screening", emergency = null;
        if (ns1 === "positive") {
            res = "DENGUE DETECTED (NS1 Positive)"; badge = "risk-high"; cType = "confirmed";
            text = "NS1 Antigen Positive — acute Dengue viral antigen detected.";
            if (p < 100000) {
                emergency = "Thrombocytopenia (< 100,000 cells/µL) with positive NS1 requires urgent hospital monitoring for plasma leakage or bleeding.";
                urgentFlag = true;
            }
        } else if (p < 100000 || w < 4000) {
            res = "HIGH SCREENING CONCERN — POSSIBLE DENGUE"; badge = "risk-high";
            text = "Significant thrombocytopenia (< 100,000) or leukopenia (< 4,000) detected. Urgent clinical review required.";
            emergency = "Platelets < 100,000 cells/µL or WBC < 4,000 cells/µL warrants prompt physician assessment and serial CBC monitoring.";
            urgentFlag = true;
        } else if (p < 150000 && w < 5000) {
            res = "MODERATE SCREENING CONCERN — POSSIBLE DENGUE"; badge = "risk-med";
            text = "Mildly reduced platelets (< 150,000) and WBC (< 5,000).";
        }

        statusLabel = res; badgeClass = badge; summaryText = `Platelets: ${p} cells/µL | WBC: ${w} cells/µL | NS1: ${ns1.toUpperCase()}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Dengue Diagnostic & Screening Impression</div>
            <span class="risk-badge ${badge}">${res}</span>
            <div class="t-desc" style="margin-top:10px;">${text}</div>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, cType, emergency)}
        </div>`;
    }
    // 2. TUBERCULOSIS
    else if (disorderKey === 'tb') {
        const temp = parseFloat(document.getElementById('tb_temp').value);
        const wbc = parseFloat(document.getElementById('tb_wbc').value);
        const esr = parseFloat(document.getElementById('tb_esr').value);
        const crp = parseFloat(document.getElementById('tb_crp').value);
        const hb = parseFloat(document.getElementById('tb_hb').value);
        const mol = document.getElementById('tb_molecular').value;
        const smear = document.getElementById('tb_smear').value;
        const xray = document.getElementById('tb_xray').value;
        const cough = parseInt(document.getElementById('tb_cough').value, 10);

        let res = "LOW POSSIBILITY OF TB", badge = "risk-low", text = "No characteristic TB markers detected in entered parameters.";
        let cType = "screening", emergency = null;
        if (mol === "positive") {
            res = "TB DETECTED (Molecular NAAT Positive)"; badge = "risk-high"; cType = "confirmed";
            text = "Sputum molecular DNA test positive for Mycobacterium tuberculosis.";
            emergency = "Positive sputum molecular test indicates active pulmonary TB risk — initiate respiratory isolation and clinical ATT evaluation.";
            urgentFlag = true;
        } else if (smear === "positive" && xray === "abnormal") {
            res = "HIGH POSSIBILITY OF TB"; badge = "risk-high"; cType = "confirmed";
            text = "AFB Smear positive with abnormal chest radiograph findings.";
            emergency = "AFB smear positivity carries high transmission risk; prompt infectious-disease management recommended.";
            urgentFlag = true;
        } else if (cough >= 2 && xray === "abnormal") {
            res = "TB SUSPECTED (Screening Alert)"; badge = "risk-med";
            text = "Persistent cough (>= 2 weeks) with abnormal chest X-ray. Sputum NAAT/culture advised.";
        }

        statusLabel = res; badgeClass = badge;
        summaryText = `Temp: ${temp}°C | WBC: ${wbc}/µL | ESR: ${esr} mm/hr | CRP: ${crp} mg/L | Hb: ${hb} g/dL | Cough: ${cough} wks`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Tuberculosis Screening Impression</div>
            <span class="risk-badge ${badge}">${res}</span>
            <div class="t-desc" style="margin-top:10px;">${text}</div>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, cType, emergency)}
        </div>`;
    }
    // 3. TYPHOID
    else if (disorderKey === 'typhoid') {
        const temp = parseFloat(document.getElementById('ty_temp').value);
        const wbc = parseFloat(document.getElementById('ty_wbc').value);
        const eos = parseFloat(document.getElementById('ty_eos').value);
        const plt = parseFloat(document.getElementById('ty_platelets').value);

        let res = "LOW SCREENING INDICATOR FOR TYPHOID", badge = "risk-low", text = "Hematologic parameters within reference thresholds.";
        let emergency = null;
        if (temp >= 38.0 && wbc < 4000 && eos < 1) {
            res = "HIGH TYPHOID SCREENING CONCERN"; badge = "risk-high";
            text = "High fever (>= 38.0°C), leukopenia (< 4,000), and aneosinophilia (< 1%) pattern observed. Blood culture confirmation needed.";
            if (temp >= 40.0) {
                emergency = "Body temperature >= 40.0°C requires urgent clinical evaluation and antipyretic/hydration care.";
                urgentFlag = true;
            }
        } else if (temp >= 38.0 && (wbc < 5000 || plt < 150000)) {
            res = "POSSIBLE TYPHOID / ENTERIC FEVER"; badge = "risk-med";
            text = "Fever with mild cytopenia. Blood culture / serology confirmation advised.";
        }

        statusLabel = res; badgeClass = badge;
        summaryText = `Temp: ${temp}°C | WBC: ${wbc} cells/µL | Eosinophils: ${eos}% | Platelets: ${plt} cells/µL`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Typhoid Screening Impression</div>
            <span class="risk-badge ${badge}">${res}</span>
            <div class="t-desc" style="margin-top:10px;">${text}</div>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, 'screening', emergency)}
        </div>`;
    }
    // 4. UTI
    else if (disorderKey === 'uti') {
        const cult = document.getElementById('uti_culture').value;
        const nitr = document.getElementById('uti_nitrite').value;
        const leuk = document.getElementById('uti_leuko').value;
        const uWbc = parseFloat(document.getElementById('uti_u_wbc').value);
        const temp = parseFloat(document.getElementById('uti_temp').value);

        let res = "LOW POSSIBILITY OF UTI", badge = "risk-low", text = "Urine screening markers are negative.";
        let cType = "screening", emergency = null;
        if (cult === "positive") {
            res = "BACTERIAL UTI CONFIRMED (Culture Positive)"; badge = "risk-high"; cType = "confirmed";
            text = "Urine culture positive for bacterial growth.";
        } else if (nitr === "positive" && leuk === "positive" && uWbc > 5) {
            res = "HIGH POSSIBILITY OF BACTERIAL UTI"; badge = "risk-high";
            text = "Positive nitrite, positive leukocyte esterase, and pyuria (> 5 WBC/HPF). Urine culture recommended.";
        } else if (leuk === "positive" || uWbc > 5) {
            res = "POSSIBLE UTI (Pyuria Indicator)"; badge = "risk-med";
            text = "Pyuria detected. Clinical correlation and urine culture advised.";
        }
        if (temp >= 38.5 && (cult === "positive" || leuk === "positive")) {
            emergency = "High fever (>= 38.5°C) with urinary infection markers may indicate upper urinary tract involvement (pyelonephritis). Seek prompt medical care.";
            urgentFlag = true;
        }

        statusLabel = res; badgeClass = badge;
        summaryText = `Culture: ${cult.toUpperCase()} | Nitrite: ${nitr.toUpperCase()} | Leukocyte Esterase: ${leuk.toUpperCase()} | Urine WBC: ${uWbc}/HPF`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">UTI Diagnostic & Screening Impression</div>
            <span class="risk-badge ${badge}">${res}</span>
            <div class="t-desc" style="margin-top:10px;">${text}</div>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, cType, emergency)}
        </div>`;
    }
    // 5. PNEUMONIA
    else if (disorderKey === 'pneumonia') {
        const xray = document.getElementById('pneu_xray').value;
        const spo2 = parseFloat(document.getElementById('pneu_spo2').value);
        const temp = parseFloat(document.getElementById('pneu_temp').value);
        const wbc = parseFloat(document.getElementById('pneu_wbc').value);
        const rr = parseFloat(document.getElementById('pneu_rr').value);

        let res = "LOW POSSIBILITY OF PNEUMONIA", badge = "risk-low", text = "Entered respiratory vitals and radiograph are within normal limits.";
        let emergency = null;
        if (xray === "abnormal" && spo2 < 95 && temp >= 38.0) {
            res = "HIGH POSSIBILITY OF PNEUMONIA"; badge = "risk-high";
            text = "Abnormal chest X-ray, reduced SpO2 (< 95%), and high fever (>= 38.0°C).";
        } else if (xray === "abnormal" && (rr > 20 || wbc > 11000)) {
            res = "POSSIBLE PNEUMONIA"; badge = "risk-med";
            text = "Abnormal chest X-ray with tachypnea (> 20/min) or leukocytosis (> 11,000).";
        }
        if (spo2 < 92 || rr >= 30) {
            emergency = `Critical hypoxemia (SpO2: ${spo2}%) or severe tachypnea (RR: ${rr}/min) detected. Seek IMMEDIATE emergency respiratory care.`;
            badge = "risk-high";
            urgentFlag = true;
        } else if (spo2 < 95) {
            emergency = `Reduced oxygen saturation (SpO2: ${spo2}% < 95%) requires urgent medical assessment.`;
            urgentFlag = true;
        }

        statusLabel = res; badgeClass = badge;
        summaryText = `SpO2: ${spo2}% | RR: ${rr}/min | Temp: ${temp}°C | WBC: ${wbc}/µL | X-ray: ${xray.toUpperCase()}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Pneumonia Assessment Impression</div>
            <span class="risk-badge ${badge}">${res}</span>
            <div class="t-desc" style="margin-top:10px;">${text}</div>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, xray === 'abnormal' ? 'confirmed' : 'screening', emergency)}
        </div>`;
    }
    // 6. MALARIA
    else if (disorderKey === 'malaria') {
        const smear = document.getElementById('mal_smear').value;
        const rdt = document.getElementById('mal_rdt').value;
        const temp = parseFloat(document.getElementById('mal_temp').value);
        const plt = parseFloat(document.getElementById('mal_platelets').value);

        let res = "MALARIA NOT CONFIRMED", badge = "risk-low", text = "Blood smear and RDT are negative.";
        let cType = "screening", emergency = null;
        if (smear.includes("positive") || rdt === "positive") {
            res = "MALARIA DETECTED"; badge = "risk-high"; cType = "confirmed";
            text = `Parasites / Malaria Antigen detected. Smear finding: ${smear.toUpperCase()}.`;
            if (plt < 100000) {
                emergency = "Severe thrombocytopenia (< 100,000 cells/µL) in confirmed malaria requires urgent hospital evaluation.";
                urgentFlag = true;
            }
        } else if (temp >= 38.0) {
            res = "POSSIBLE MALARIA (Febrile Screening)"; badge = "risk-med";
            text = "Fever present (>= 38.0°C). Repeat thick/thin peripheral smear recommended.";
        }

        statusLabel = res; badgeClass = badge;
        summaryText = `Smear: ${smear.toUpperCase()} | RDT: ${rdt.toUpperCase()} | Temp: ${temp}°C | Platelets: ${plt}/µL`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Malaria Diagnostic Impression</div>
            <span class="risk-badge ${badge}">${res}</span>
            <div class="t-desc" style="margin-top:10px;">${text}</div>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, cType, emergency)}
        </div>`;
    }
    // 7. DIABETES
    else if (disorderKey === 'diabetes') {
        const fasting = parseFloat(document.getElementById('dm_fasting').value);
        const ogtt = parseFloat(document.getElementById('dm_ogtt').value);
        const hba1c = parseFloat(document.getElementById('dm_hba1c').value);
        const rand = parseFloat(document.getElementById('dm_random').value);

        let diagTests = 0;
        if (fasting >= 126) diagTests++;
        if (ogtt >= 200) diagTests++;
        if (hba1c >= 6.5) diagTests++;
        if (rand >= 200) diagTests++;

        let res = "NO DIABETES RANGE FOUND", badge = "risk-low", cType = "screening", emergency = null;
        if (diagTests >= 2) {
            res = "HIGHLY SUSPICIOUS FOR DIABETES (2+ Glycemic Thresholds Met)"; badge = "risk-high"; cType = "confirmed";
        } else if (diagTests === 1) {
            res = "DIABETES RANGE FOUND — CONFIRMATORY TEST REQUIRED"; badge = "risk-med";
        } else if (fasting >= 100 || ogtt >= 140 || hba1c >= 5.7) {
            res = "PREDIABETES RANGE"; badge = "risk-med";
        }
        if (fasting >= 250 || rand >= 300) {
            emergency = "Marked hyperglycemia (>= 250–300 mg/dL) detected. Assess urgently for ketone elevation / DKA symptoms (vomiting, abdominal pain, rapid breathing).";
            urgentFlag = true;
        }

        statusLabel = res; badgeClass = badge;
        summaryText = `Fasting: ${fasting} mg/dL | 2h-OGTT: ${ogtt} mg/dL | HbA1c: ${hba1c}% | Random: ${rand} mg/dL`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Diabetes Mellitus Glycemic Assessment</div>
            <span class="risk-badge ${badge}">${res}</span>
            <div class="t-desc mono" style="margin-top:12px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, cType, emergency)}
        </div>`;
    }
    // 8. VIRAL FEVER
    else if (disorderKey === 'viral_fever') {
        const temp = parseFloat(document.getElementById('vf_temp').value);
        const wbc = parseFloat(document.getElementById('vf_wbc').value);

        let res = "NORMAL TEMPERATURE", badge = "risk-low", text = "Body temperature within reference limits (36.1–37.2°C).", emergency = null;
        if (temp >= 38.0) {
            res = "FEBRILE PATTERN — POSSIBLE VIRAL FEVER"; badge = "risk-med";
            text = `Body Temp ${temp}°C with WBC ${wbc} cells/µL. Supportive hydration and antipyretic monitoring advised.`;
        }
        if (temp >= 40.0) {
            emergency = "Hyperpyrexia (>= 40.0°C) requires urgent physician evaluation.";
            badge = "risk-high";
            urgentFlag = true;
        }

        statusLabel = res; badgeClass = badge; summaryText = `Temp: ${temp}°C | WBC: ${wbc} cells/µL`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Viral Fever Screening Impression</div>
            <span class="risk-badge ${badge}">${res}</span>
            <div class="t-desc" style="margin-top:10px;">${text}</div>
            ${buildResultMetaFooter(disorderKey, 'screening', emergency)}
        </div>`;
    }
    // 9. DOWN SYNDROME
    else if (disorderKey === 'down_syndrome') {
        const matAge = parseInt(document.getElementById('ds_mat_age').value, 10);
        const ntVal = parseFloat(document.getElementById('ds_nt').value);
        const faHas = document.getElementById('ds_father').value === 'yes';
        const badge = matAge >= 38 || ntVal >= 3.2 ? 'risk-high' : matAge >= 32 || ntVal >= 2.3 ? 'risk-med' : 'risk-low';
        const res = badge === 'risk-high' ? 'HIGH SCREENING TIER' : badge === 'risk-med' ? 'MODERATE SCREENING TIER' : 'LOW SCREENING TIER';
        statusLabel = res; badgeClass = badge;
        summaryText = `Maternal Age: ${matAge} yrs | NT: ${ntVal} mm | Father DS: ${faHas ? 'Yes (2–4% paternal baseline note)' : 'No'}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Down Syndrome Prenatal Screening Assessment</div>
            <span class="risk-badge ${badge}">${res}</span>
            <div class="t-desc mono" style="margin-top:10px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, 'screening', badge === 'risk-high' ? 'Elevated maternal age or NT >= 3.2 mm warrants prompt genetic counseling and diagnostic CVS/amniocentesis discussion.' : null)}
        </div>`;
    }
    // 10. KLINEFELTER (Aligned with klinefelters syndrome.py)
    else if (disorderKey === 'klinefelter') {
        const matAge = parseFloat(document.getElementById('ks_mat_age').value);
        const gestAge = parseFloat(document.getElementById('ks_gest_age').value);
        const fetalFrac = parseFloat(document.getElementById('ks_fetal_frac').value);
        const xRatio = parseFloat(document.getElementById('ks_x_ratio').value);
        const yRatio = parseFloat(document.getElementById('ks_y_ratio').value);
        const xxyProb = parseFloat(document.getElementById('ks_xxy_prob').value);

        let badge = 'risk-low', res = 'LOW SCREENING TIER';
        if (matAge >= 35 || xRatio > 1.20 || yRatio < 0.20 || yRatio > 0.80 || xxyProb >= 70) {
            badge = 'risk-high'; res = 'HIGH NIPT SCREENING TIER';
        } else if ((matAge >= 30 && matAge <= 34) || (xRatio >= 1.06 && xRatio <= 1.20) || (yRatio >= 0.20 && yRatio <= 0.29) || (yRatio >= 0.61 && yRatio <= 0.80) || (xxyProb >= 10 && xxyProb <= 69)) {
            badge = 'risk-med'; res = 'MODERATE NIPT SCREENING TIER';
        } else if (matAge < 30 && xRatio >= 0.90 && xRatio <= 1.05 && yRatio >= 0.30 && yRatio <= 0.60 && xxyProb < 10) {
            badge = 'risk-low'; res = 'LOW NIPT SCREENING TIER';
        } else {
            badge = 'risk-med'; res = 'INCONCLUSIVE NIPT PARAMETERS';
        }
        const ffNote = fetalFrac < 4 ? ' Note: Fetal fraction < 4% may reduce NIPT reliability.' : '';
        statusLabel = res; badgeClass = badge;
        summaryText = `Maternal Age: ${matAge} yrs | GA: ${gestAge} wks | FF: ${fetalFrac}% | X Ratio: ${xRatio} | Y Ratio: ${yRatio} | XXY: ${xxyProb}%`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Klinefelter Syndrome NIPT Screening</div>
            <span class="risk-badge ${badge}">${res}</span>
            <div class="t-desc" style="margin-top:10px;">${summaryText}.${ffNote}</div>
            ${buildResultMetaFooter(disorderKey, 'screening', null)}
        </div>`;
    }
    // 11. TURNER (Aligned with Turner's syndrome.py)
    else if (disorderKey === 'turner') {
        const matAge = parseFloat(document.getElementById('ts_mat_age').value);
        const gestAge = parseFloat(document.getElementById('ts_gest_age').value);
        const fetalFrac = parseFloat(document.getElementById('ts_fetal_frac').value);
        const xProb = parseFloat(document.getElementById('ts_x_prob').value);

        let badge = 'risk-low', res = 'LOW NIPT SCREENING TIER';
        if (gestAge < 10 || gestAge > 22 || fetalFrac < 4) {
            badge = 'risk-med'; res = 'INSUFFICIENT SAMPLE / OUT-OF-WINDOW (REPEAT TEST)';
        } else if (xProb >= 70) {
            badge = 'risk-high'; res = 'HIGH NIPT SCREENING TIER';
        } else if (xProb >= 1) {
            badge = 'risk-med'; res = 'MODERATE NIPT SCREENING TIER';
        }
        statusLabel = res; badgeClass = badge;
        summaryText = `Maternal Age: ${matAge} yrs | GA: ${gestAge} wks | FF: ${fetalFrac}% | X Monosomy: ${xProb}%`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Turner Syndrome NIPT Screening</div>
            <span class="risk-badge ${badge}">${res}</span>
            <div class="t-desc" style="margin-top:10px;">${summaryText}.</div>
            ${buildResultMetaFooter(disorderKey, 'screening', null)}
        </div>`;
    }
    // 12. VITILIGO
    else if (disorderKey === 'vitiligo') {
        const consang = document.getElementById('vit_consanguineous').value === 'yes';
        const parentAff = document.getElementById('vit_parent_affected').value;
        const twins = document.getElementById('vit_twins').value === 'yes';
        let minR = 1, maxR = 6, badge = 'risk-low', label = 'LOW EMPIRICAL RISK (1%–6%)';
        if (parentAff === 'both') {
            minR = 30; maxR = 50; badge = 'risk-high'; label = 'ELEVATED HEREDITARY RISK (30%–50%)';
        } else if (parentAff === 'father' || parentAff === 'mother') {
            minR = 11; maxR = 38; badge = 'risk-high'; label = 'ELEVATED HEREDITARY RISK (11%–38%)';
        } else if (consang) {
            badge = 'risk-med'; label = 'MODERATE MULTIFACTORIAL RISK';
        }
        if (consang) { minR += 5; maxR += 10; }
        statusLabel = label; badgeClass = badge;
        summaryText = `Empirical hereditary range: ${minR}% to ${maxR}%${twins ? ' | MZ Twin concordance ~23%–38%' : ''}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Vitiligo Hereditary Screening Assessment</div>
            <span class="risk-badge ${badge}">${label}</span>
            <div class="t-desc" style="margin-top:10px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, 'screening', null)}
        </div>`;
    }
    // 13. CORONARY ARTERY DISEASE (Fixed: sums all 10 parameters matching coronary_artery_disease.py)
    else if (disorderKey === 'cad') {
        let risk = 0;
        if (document.getElementById('cad_fam').value === 'yes') risk += 3;
        if (document.getElementById('cad_smoke').value === 'yes') risk += 3;
        if (document.getElementById('cad_alcohol').value === 'yes') risk += 2;
        if (document.getElementById('cad_exercise').value === 'no') risk += 2;
        if (document.getElementById('cad_diet').value === 'no') risk += 2;
        if (document.getElementById('cad_obesity').value === 'yes') risk += 2;
        if (document.getElementById('cad_stress').value === 'yes') risk += 2;
        if (document.getElementById('cad_diabetes').value === 'yes') risk += 3;
        if (document.getElementById('cad_bp').value === 'yes') risk += 3;
        if (document.getElementById('cad_cholesterol').value === 'yes') risk += 3;

        const badge = risk > 10 ? 'risk-high' : risk >= 5 ? 'risk-med' : 'risk-low';
        const res = risk > 10 ? 'HIGH SCREENING INDEX' : risk >= 5 ? 'MODERATE SCREENING INDEX' : 'LOW SCREENING INDEX';
        statusLabel = res; badgeClass = badge;
        summaryText = `Educational CAD Risk-Factor Index: ${risk} / 25 points (unvalidated heuristic score, not a clinical probability).`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Coronary Artery Disease (CAD) Factor Screening</div>
            <span class="risk-badge ${badge}">${res}</span>
            <div class="t-desc" style="margin-top:10px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, 'screening', risk > 10 ? 'High cardiovascular risk-factor burden detected. Schedule formal cardiology evaluation and lipid/ECG testing. Seek emergency care if chest pain or dyspnea occurs.' : null)}
        </div>`;
    }
    // 14. ANGELMAN
    else if (disorderKey === 'angelman') {
        const faAff = document.getElementById('as_father_affected').value === 'yes';
        const phys = document.getElementById('as_physique').value;
        const badge = (faAff || phys === 'characteristic') ? 'risk-high' : 'risk-low';
        const res = faAff ? 'ELEVATED FAMILIAL SCREENING TIER (3–5%)' : phys === 'characteristic' ? 'CLINICAL FEATURES NOTED — GENETIC EVALUATION ADVISED' : 'LOW POPULATION RISK';
        statusLabel = res; badgeClass = badge;
        summaryText = `Paternal affected: ${faAff ? 'Yes' : 'No'} | Clinical signs: ${phys}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Angelman Syndrome Screening Assessment</div>
            <span class="risk-badge ${badge}">${res}</span>
            <div class="t-desc" style="margin-top:10px;">Note: Most Angelman cases (~70%) arise from de novo maternal 15q11.2-q13 deletions; DNA methylation & UBE3A testing are required for confirmation.</div>
            ${buildResultMetaFooter(disorderKey, 'screening', null)}
        </div>`;
    }
    // 15. CRI DU CHAT
    else if (disorderKey === 'cri_du_chat') {
        const trans = document.getElementById('cdc_translocation').value;
        const cry = document.getElementById('cdc_cat_cry').value === 'yes';
        const facial = document.getElementById('cdc_facial').value;
        const hypo = document.getElementById('cdc_hypotonia').value === 'hypotonia';
        const cma = document.getElementById('cdc_cma_test').value;

        let badge = "risk-low", res = "LOW SPORADIC RISK (~0.005%)", text = "No characteristic symptoms or parental translocation detected.", cType = "screening";
        if (cma === "positive") {
            badge = "risk-high"; cType = "confirmed";
            res = "CONFIRMED CRI DU CHAT SYNDROME (5p15.2 Deletion)";
            text = "Chromosomal Microarray (CMA) / FISH analysis confirmed 5p15.2 microdeletion.";
        } else if (trans === "carrier") {
            badge = "risk-high";
            res = "HIGH HEREDITARY RECURRENCE RISK (8% – 15%)";
            text = "Parental balanced 5p translocation carrier identified.";
        } else if (cry && (facial === "characteristic" || hypo)) {
            badge = "risk-high";
            res = "HIGH CLINICAL SUSPICION OF CRI DU CHAT";
            text = "Characteristic high-pitched cry with facial dysmorphism or hypotonia.";
        } else if (cry || facial !== "normal" || trans === "family_history") {
            badge = "risk-med";
            res = "MODERATE SUSPICION — CYTOGENETIC TESTING ADVISED";
            text = "Observed features or family history warrant CMA / FISH testing.";
        }
        statusLabel = res; badgeClass = badge;
        summaryText = `Translocation: ${trans.toUpperCase()} | Cat-like Cry: ${cry ? 'Yes' : 'No'} | CMA: ${cma.toUpperCase()}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Cri du Chat Syndrome Assessment</div>
            <span class="risk-badge ${badge}">${res}</span>
            <div class="t-desc" style="margin-top:10px;">${text}</div>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, cType, null)}
        </div>`;
    }
    // 16. ACHONDROPLASIA
    else if (disorderKey === 'achondroplasia') {
        const faAge = parseInt(document.getElementById('ach_father_age').value, 10);
        const faAff = document.getElementById('ach_father_aff').value === 'yes';
        const moAff = document.getElementById('ach_mother_aff').value === 'yes';

        let badge = "risk-low", res = "LOW SPORADIC BASELINE RISK", text = "Neither parent affected.", emergency = null;
        if (faAff && moAff) {
            badge = "risk-high"; res = "HIGH RISK: 25% Average, 50% Achondroplasia, 25% Lethal Homozygous";
            text = "Both parents affected (25% chance of severe homozygous FGFR3 achondroplasia).";
            emergency = "Homozygous achondroplasia carries severe life-limiting neonatal thoracic restriction; specialized prenatal genetic counseling is essential.";
            urgentFlag = true;
        } else if (faAff || moAff) {
            badge = "risk-high"; res = "50% AUTOSOMAL DOMINANT INHERITANCE RISK";
            text = "One parent affected with Achondroplasia (50% Mendelian transmission chance per pregnancy).";
        } else if (faAge >= 40) {
            badge = "risk-med"; res = "ELEVATED DE NOVO PATERNAL-AGE TIER";
            text = `Paternal age (${faAge} yrs >= 40) is associated with elevated de novo FGFR3 mutation incidence.`;
        } else if (faAge >= 35) {
            badge = "risk-med"; res = "MODERATE DE NOVO PATERNAL-AGE TIER";
            text = `Paternal age (${faAge} yrs >= 35) moderately elevates de novo replication error incidence.`;
        }
        statusLabel = res; badgeClass = badge; summaryText = text;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Achondroplasia (FGFR3) Assessment</div>
            <span class="risk-badge ${badge}">${res}</span>
            <div class="t-desc" style="margin-top:10px;">${text}</div>
            ${buildResultMetaFooter(disorderKey, (faAff || moAff) ? 'mendelian' : 'screening', emergency)}
        </div>`;
    }
    // 17. BLOOM SYNDROME
    else if (disorderKey === 'bloom_syndrome') {
        const test = document.getElementById('blm_testing').value;
        const resType = document.getElementById('blm_result').value;
        const ivf = document.getElementById('blm_ivf').value === 'yes';
        const badge = resType === 'pathogenic' ? 'risk-high' : resType === 'vus' ? 'risk-med' : 'risk-low';
        const resText = resType === 'pathogenic' ? 'PATHOGENIC BLM VARIANT DETECTED' : resType === 'vus' ? 'VARIANT OF UNCERTAIN SIGNIFICANCE (VUS)' : 'NO PATHOGENIC BLM VARIANT DETECTED';
        statusLabel = resText; badgeClass = badge;
        summaryText = `Testing: ${test.toUpperCase()} | Result: ${resType.toUpperCase()} | PGT-M: ${ivf ? 'Requested' : 'Not requested'}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Bloom Syndrome (BLM) Molecular Impression</div>
            <span class="risk-badge ${badge}">${resText}</span>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, resType === 'pathogenic' && test === 'yes' ? 'confirmed' : 'screening', null)}
        </div>`;
    }
    // 18. NEUROFIBROMATOSIS
    else if (disorderKey === 'neurofibromatosis') {
        let pts = 0;
        if (document.getElementById('nf1_cafe_spots').value !== 'less') pts++;
        if (document.getElementById('nf1_freckling').value === 'yes') pts++;
        if (document.getElementById('nf1_tumors').value === 'yes') pts++;
        if (document.getElementById('nf1_eye').value === 'yes') pts++;
        if (document.getElementById('nf1_bone').value === 'yes') pts++;
        if (document.getElementById('nf1_genetic').value === 'yes') pts++;
        if (document.getElementById('nf1_parent').value === 'yes') pts++;

        const badge = pts >= 2 ? 'risk-high' : 'risk-low';
        const resText = pts >= 2 ? 'NF1 CLINICAL CRITERIA MET (2+ Criteria)' : 'NF1 CRITERIA NOT FULLY MET (< 2 Criteria)';
        statusLabel = resText; badgeClass = badge;
        summaryText = `Revised 2021 NF1 Criteria Met: ${pts} / 7`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Neurofibromatosis Type 1 (NF1) 2021 Criteria</div>
            <span class="risk-badge ${badge}">${resText}</span>
            <div class="t-desc" style="margin-top:10px;">${summaryText}. Requires >= 2 diagnostic criteria under 2021 international consensus.</div>
            ${buildResultMetaFooter(disorderKey, pts >= 2 ? 'confirmed' : 'screening', null)}
        </div>`;
    }
    // 19. HYPOTRICHOSIS
    else if (disorderKey === 'hypotrichosis') {
        const den = parseFloat(document.getElementById('hyp_density').value);
        const shed = parseFloat(document.getElementById('hyp_shedding').value);
        const shaft = parseFloat(document.getElementById('hyp_shaft').value);
        const grw = parseFloat(document.getElementById('hyp_growth').value);
        let sc = 0;
        if (den < 150) sc += 2;
        if (shed > 100) sc += 1;
        if (shaft < 60) sc += 1;
        if (grw < 0.25) sc += 1;
        if (document.getElementById('hyp_scalp').value === 'yes') sc += 3;
        if (document.getElementById('hyp_eyebrow').value === 'yes') sc += 2;
        if (document.getElementById('hyp_eyelash').value === 'yes') sc += 2;
        if (document.getElementById('hyp_body').value === 'yes') sc += 2;

        const badge = sc >= 8 ? 'risk-high' : sc >= 4 ? 'risk-med' : 'risk-low';
        const resText = sc >= 8 ? 'HIGH SCREENING SUSPICION' : sc >= 4 ? 'MODERATE SCREENING SUSPICION' : 'LOW SCREENING SUSPICION';
        statusLabel = resText; badgeClass = badge;
        summaryText = `Screening Index: ${sc}/14 | Density: ${den} hairs/cm² | Shaft: ${shaft} µm | Growth: ${grw} mm/day`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Hypotrichosis Hair Density Screening</div>
            <span class="risk-badge ${badge}">${resText}</span>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, 'screening', null)}
        </div>`;
    }
    // 20. TASTE DISORDER
    else if (disorderKey === 'taste_disorder') {
        let sc = 0;
        if (document.getElementById('tst_loss').value === 'yes') sc += 3;
        if (document.getElementById('tst_altered').value === 'yes') sc += 2;
        if (document.getElementById('tst_bitter').value === 'yes') sc += 1;
        if (document.getElementById('tst_other_flavors').value === 'yes') sc += 1;
        if (document.getElementById('tst_metallic').value === 'yes') sc += 1;
        const birth = document.getElementById('tst_birth').value === 'yes';
        const fam = document.getElementById('tst_family').value === 'yes';
        if (birth) sc += 4;
        if (fam) sc += 4;
        if (document.getElementById('tst_smell').value === 'no') sc += 1;
        if (document.getElementById('tst_meds').value === 'yes') sc -= 1;
        if (document.getElementById('tst_smoking').value === 'yes') sc -= 1;
        const clampedScore = Math.max(sc, 0);

        const badge = (birth && fam) || clampedScore >= 8 ? 'risk-high' : clampedScore >= 4 ? 'risk-med' : 'risk-low';
        const resText = (birth && fam) ? 'POSSIBLE INHERITED TASTE DYSFUNCTION PATTERN' : clampedScore >= 8 ? 'SIGNIFICANT TASTE DYSFUNCTION DETECTED' : clampedScore >= 4 ? 'TASTE DYSFUNCTION SYMPTOMS DETECTED' : 'LOW SCREENING ALERT';
        statusLabel = resText; badgeClass = badge;
        summaryText = `Screening Score: ${clampedScore}/17 | Since Birth: ${birth ? 'Yes' : 'No'} | Family History: ${fam ? 'Yes' : 'No'}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Genetic Taste Disorder (TAS2R38) Screening</div>
            <span class="risk-badge ${badge}">${resText}</span>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, 'screening', null)}
        </div>`;
    }
    // 21. CHOLERA & PARASITES
    else if (disorderKey === 'cholera_parasites') {
        const vChol = document.getElementById('chol_v_cholerae').value;
        const ent = document.getElementById('chol_entamoeba').value;
        const gia = document.getElementById('chol_giardia').value;
        const watery = document.getElementById('chol_watery').value === 'yes';
        const bloody = document.getElementById('chol_bloody').value === 'yes';
        const dehyd = document.getElementById('chol_dehydration').value === 'yes';

        let resText = "NO ACUTE INFECTION INDICATED", badge = "risk-low", cType = "screening", emergency = null;
        if (vChol === "positive" || (watery && dehyd)) {
            resText = "CHOLERA SUSPECTED / CONFIRMED"; badge = "risk-high";
            if (vChol === "positive") cType = "confirmed";
            if (dehyd) {
                emergency = "Rapid dehydration with watery diarrhea requires immediate Oral Rehydration Solution (ORS) or IV fluid resuscitation.";
                urgentFlag = true;
            }
        } else if (ent === "positive" || bloody) {
            resText = "AMOEBIASIS (DYSENTERY) SUSPECTED / CONFIRMED"; badge = "risk-high";
            if (ent === "positive") cType = "confirmed";
        } else if (gia === "positive" || document.getElementById('chol_bloating').value === 'yes') {
            resText = "GIARDIASIS SUSPECTED / CONFIRMED"; badge = "risk-med";
            if (gia === "positive") cType = "confirmed";
        }
        statusLabel = resText; badgeClass = badge;
        summaryText = `V. cholerae: ${vChol.toUpperCase()} | Entamoeba: ${ent.toUpperCase()} | Giardia: ${gia.toUpperCase()}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">GI Bacterial & Parasitic Screening</div>
            <span class="risk-badge ${badge}">${resText}</span>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, cType, emergency)}
        </div>`;
    }
    // 22. FUNGAL SKIN INFECTION
    else if (disorderKey === 'fungal_infection') {
        const koh = document.getElementById('fng_koh').value;
        const cult = document.getElementById('fng_culture').value;
        const ring = document.getElementById('fng_ring').value === 'yes';

        let badge = "risk-low", resText = "FUNGAL INFECTION NOT STRONGLY SUPPORTED", cType = "screening";
        if (koh === "positive" || cult === "positive") {
            badge = "risk-high"; resText = "FUNGAL SKIN INFECTION CONFIRMED (Lab Evidence)"; cType = "confirmed";
        } else if (ring && document.getElementById('fng_scaling').value === 'yes') {
            badge = "risk-med"; resText = "FUNGAL INFECTION POSSIBLE (Ring Lesion Pattern)";
        }
        statusLabel = resText; badgeClass = badge;
        summaryText = `KOH Microscopy: ${koh.toUpperCase()} | Fungal Culture: ${cult.toUpperCase()}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Fungal Skin Infection (Tinea) Assessment</div>
            <span class="risk-badge ${badge}">${resText}</span>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, cType, null)}
        </div>`;
    }
    // 23. STREP THROAT
    else if (disorderKey === 'strep_throat') {
        const radt = document.getElementById('stp_radt').value;
        const cult = document.getElementById('stp_culture').value;
        const pcr = document.getElementById('stp_pcr').value;
        let sc = 0;
        if (parseFloat(document.getElementById('stp_temp').value) >= 38.0) sc++;
        if (document.getElementById('stp_cough').value === 'no') sc++;
        if (document.getElementById('stp_tonsils').value === 'yes') sc++;
        if (document.getElementById('stp_nodes').value === 'yes') sc++;
        const ageVal = parseInt(document.getElementById('stp_age').value, 10);
        if (ageVal >= 3 && ageVal <= 14) sc++; else if (ageVal >= 45) sc--;

        const confirmed = (radt === "positive" || cult === "positive" || pcr === "positive");
        const badge = confirmed ? 'risk-high' : sc >= 4 ? 'risk-high' : sc >= 2 ? 'risk-med' : 'risk-low';
        const resText = confirmed ? 'STREP THROAT CONFIRMED / DETECTED' : sc >= 4 ? 'HIGH CLINICAL SCREENING SCORE (McIsaac >= 4)' : sc >= 2 ? 'INTERMEDIATE MCISAAC SCORE (RADT/Culture Advised)' : 'LOW RISK OF GROUP A STREP';
        statusLabel = resText; badgeClass = badge;
        summaryText = `McIsaac Score: ${sc} | RADT: ${radt.toUpperCase()} | Culture: ${cult.toUpperCase()} | NAAT: ${pcr.toUpperCase()}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Strep Throat (Group A Strep) Assessment</div>
            <span class="risk-badge ${badge}">${resText}</span>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, confirmed ? 'confirmed' : 'screening', null)}
        </div>`;
    }
    // 24. SCABIES (Fixed denominator /15 to match active 5 items)
    else if (disorderKey === 'scabies') {
        let sc = 0;
        if (document.getElementById('scb_night').value === 'yes') sc += 3;
        if (document.getElementById('scb_burrows').value === 'yes') sc += 4;
        if (document.getElementById('scb_webs').value === 'yes') sc += 3;
        if (document.getElementById('scb_body_rash').value === 'yes') sc += 2;
        if (document.getElementById('scb_contacts').value === 'yes') sc += 3;

        const badge = sc >= 14 ? 'risk-high' : sc >= 8 ? 'risk-med' : 'risk-low';
        const resText = sc >= 14 ? 'HIGH SCABIES SUSPICION' : sc >= 8 ? 'MODERATE SCABIES SUSPICION' : 'LOW SCABIES SUSPICION';
        statusLabel = resText; badgeClass = badge;
        summaryText = `Scabies Symptom Score: ${sc} / 15 | Burrows: ${document.getElementById('scb_burrows').value.toUpperCase()}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Scabies Infestation Screening</div>
            <span class="risk-badge ${badge}">${resText}</span>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, 'screening', null)}
        </div>`;
    }
    // 25. COVID-19
    else if (disorderKey === 'covid19') {
        const pcr = document.getElementById('cvd_pcr').value;
        const ant = document.getElementById('cvd_antigen').value;
        const sal = document.getElementById('cvd_saliva').value;
        const days = parseInt(document.getElementById('cvd_days').value, 10);

        const pos = (pcr === "positive" || ant === "positive" || sal === "positive");
        const badge = pos ? 'risk-high' : 'risk-low';
        const resText = pos ? 'COVID-19 POSITIVE (Test Detected)' : 'COVID-19 NOT DETECTED';
        statusLabel = resText; badgeClass = badge;
        summaryText = `RT-PCR: ${pcr.toUpperCase()} | Antigen: ${ant.toUpperCase()} | Saliva NAAT: ${sal.toUpperCase()} | Day: ${days}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">COVID-19 Test Detection Impression</div>
            <span class="risk-badge ${badge}">${resText}</span>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, pos ? 'confirmed' : 'screening', null)}
        </div>`;
    }
    // 26. INFLUENZA
    else if (disorderKey === 'influenza') {
        const pcr = document.getElementById('flu_pcr').value;
        const mol = document.getElementById('flu_molecular').value;
        const rap = document.getElementById('flu_rapid').value;
        const cult = document.getElementById('flu_culture').value;

        const pos = (pcr === "positive" || mol === "positive" || rap === "positive" || cult === "positive");
        const badge = pos ? 'risk-high' : 'risk-low';
        const resText = pos ? 'INFLUENZA (FLU) POSITIVE' : 'INFLUENZA NOT DETECTED';
        statusLabel = resText; badgeClass = badge;
        summaryText = `RT-PCR: ${pcr.toUpperCase()} | Rapid Molecular: ${mol.toUpperCase()} | Rapid Antigen: ${rap.toUpperCase()}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Influenza Detection Impression</div>
            <span class="risk-badge ${badge}">${resText}</span>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, pos ? 'confirmed' : 'screening', null)}
        </div>`;
    }
    // 27. HEPATITIS (Aligned with Hepatitis A,B & C.py)
    else if (disorderKey === 'hepatitis') {
        const havIgM = document.getElementById('hep_hav_igm').value;
        const havIgG = document.getElementById('hep_hav_igg').value;
        const hbsag = document.getElementById('hep_hbsag').value;
        const totalHbc = document.getElementById('hep_total_hbc').value;
        const igmHbc = document.getElementById('hep_igm_hbc').value;
        const antiHbs = document.getElementById('hep_anti_hbs').value;
        const hbvDna = document.getElementById('hep_hbv_dna').value;
        const hcvAb = document.getElementById('hep_hcv_ab').value;
        const hcvRNA = document.getElementById('hep_hcv_rna').value;

        const statusList = [];
        // HAV
        if (havIgM === "positive") statusList.push("Acute Hep A Infection");
        else if (havIgG === "positive") statusList.push("HAV Immunity / Past Infection");
        // HBV
        if (hbsag === "positive" && totalHbc === "positive" && igmHbc === "positive") statusList.push("Acute Hep B Pattern");
        else if (hbsag === "positive") statusList.push("Active / Chronic Hep B Infection");
        else if (hbvDna === "detected") statusList.push("HBV DNA Detected");
        else if (hbsag === "negative" && totalHbc === "positive" && antiHbs === "positive") statusList.push("HBV Resolved Past Infection");
        else if (hbsag === "negative" && totalHbc === "negative" && antiHbs === "positive") statusList.push("HBV Vaccination Immunity");
        // HCV
        if (hcvRNA === "detected") statusList.push("Current Hep C Infection");
        else if (hcvAb === "reactive" && hcvRNA === "not_detected") statusList.push("HCV Ab Reactive (No Current Viremia)");

        const hasActive = (havIgM === "positive" || hbsag === "positive" || hbvDna === "detected" || hcvRNA === "detected");
        const badge = hasActive ? 'risk-high' : 'risk-low';
        const resText = statusList.length > 0 ? statusList.join(" | ") : "NO ACTIVE HEPATITIS A, B OR C DETECTED";
        statusLabel = resText; badgeClass = badge;
        summaryText = `HAV IgM: ${havIgM.toUpperCase()} | HBsAg: ${hbsag.toUpperCase()} | IgM anti-HBc: ${igmHbc.toUpperCase()} | HBV DNA: ${hbvDna.toUpperCase()} | HCV RNA: ${hcvRNA.toUpperCase()}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Viral Hepatitis Serology & NAT Result</div>
            <span class="risk-badge ${badge}">${resText}</span>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, hasActive ? 'confirmed' : 'screening', null)}
        </div>`;
    }
    // 28. HIV
    else if (disorderKey === 'hiv') {
        const agab = document.getElementById('hiv_ag_ab').value;
        const ab = document.getElementById('hiv_antibody').value;
        const nat = document.getElementById('hiv_nat').value;
        const days = parseInt(document.getElementById('hiv_days').value, 10);

        let badge = "risk-low", resText = "NON-REACTIVE BY ENTERED TESTS", emergency = null;
        if (agab === "positive" || ab === "positive" || nat === "positive") {
            badge = "risk-high"; resText = "REACTIVE HIV SCREENING TEST (Confirmatory Differentiation Required)";
        } else if (days < 45) {
            badge = "risk-med"; resText = "NON-REACTIVE — WINDOW PERIOD MAY APPLY (< 45 days)";
            if (days <= 3 && document.getElementById('hiv_exposure_factor').value === 'yes') {
                emergency = "Exposure reported within 72 hours (<= 3 days): seek IMMEDIATE evaluation for Post-Exposure Prophylaxis (PEP).";
                urgentFlag = true;
            }
        }
        statusLabel = resText; badgeClass = badge;
        summaryText = `Ag/Ab Combo: ${agab.toUpperCase()} | Antibody: ${ab.toUpperCase()} | NAT RNA: ${nat.toUpperCase()} | Days Post-Exposure: ${days}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">HIV Screening & Window-Period Assessment</div>
            <span class="risk-badge ${badge}">${resText}</span>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, 'screening', emergency)}
        </div>`;
    }
    // 29. DEPRESSION & ANXIETY
    else if (disorderKey === 'depression_anxiety') {
        const dScore = parseInt(document.getElementById('dep_score').value, 10);
        const aScore = parseInt(document.getElementById('anx_score').value, 10);
        const selfHarm = document.getElementById('dep_self_harm').value === 'yes';

        const badge = selfHarm || (dScore >= 5 && aScore >= 5) ? 'risk-high' : (dScore >= 5 || aScore >= 5) ? 'risk-med' : 'risk-low';
        const resText = selfHarm ? 'URGENT ALERT: SELF-HARM RISK REPORTED' : (dScore >= 5 && aScore >= 5) ? 'MULTIPLE DEPRESSION & ANXIETY SYMPTOMS' : (dScore >= 5) ? 'MULTIPLE DEPRESSION SYMPTOMS' : (aScore >= 5) ? 'MULTIPLE ANXIETY SYMPTOMS' : 'LOW SYMPTOM ALERT';
        let emergency = null;
        if (selfHarm) {
            emergency = "URGENT: Self-harm or suicidal thoughts reported. Contact emergency services (988 in US, 112/14416 in India, or local emergency department) or a trusted person immediately.";
            urgentFlag = true;
        }
        statusLabel = resText; badgeClass = badge;
        summaryText = `Depression Score: ${dScore}/8 | Anxiety Score: ${aScore}/8`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Depression & Anxiety Screening Checklist</div>
            <span class="risk-badge ${badge}">${resText}</span>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, 'screening', emergency)}
        </div>`;
    }
    // 30. MIGRAINE (Aligned with MIGRAINE PRE-ALERT .py)
    else if (disorderKey === 'migraine') {
        const pattern = document.getElementById('mig_pattern').value;
        const sens = document.getElementById('mig_sens').value === 'yes';
        const aura = document.getElementById('mig_aura').value === 'yes';
        const redFlag = document.getElementById('mig_redflag').value === 'yes';
        const dur = parseFloat(document.getElementById('mig_duration').value);

        let migScore = 0;
        if (pattern === 'one_sided') migScore += 4;
        if (sens) migScore += 3;
        if (aura) migScore += 2;
        if (dur >= 4 && dur <= 72) migScore += 1;

        const badge = redFlag ? 'risk-high' : migScore >= 6 ? 'risk-med' : 'risk-low';
        const resText = redFlag ? 'URGENT EMERGENCY ALERT: NEUROLOGICAL RED FLAGS' : migScore >= 6 ? 'SYMPTOMS SUGGEST MIGRAINE PATTERN' : 'LOW MIGRAINE PATTERN ALERT';
        let emergency = null;
        if (redFlag) {
            emergency = "Sudden worst-ever headache, focal weakness, confusion, seizure, or speech difficulty requires IMMEDIATE emergency medical care.";
            urgentFlag = true;
        }
        statusLabel = resText; badgeClass = badge;
        summaryText = `Pattern: ${pattern.toUpperCase()} | Sensitivity: ${sens ? 'Yes' : 'No'} | Aura: ${aura ? 'Yes' : 'No'} | Duration: ${dur} hrs | Red Flags: ${redFlag ? 'PRESENT' : 'None'}`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Migraine Pre-Alert Screening</div>
            <span class="risk-badge ${badge}">${resText}</span>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, 'screening', emergency)}
        </div>`;
    }
    // 31. LIFESTYLE CHECKUP (Aligned with Comman chek up .py)
    else if (disorderKey === 'lifestyle_checkup') {
        const weight = parseFloat(document.getElementById('ls_weight').value);
        const height = parseFloat(document.getElementById('ls_height').value);
        const bmi = height > 0 ? weight / ((height / 100) ** 2) : 0;
        const sleep = parseFloat(document.getElementById('ls_sleep').value);
        const activity = parseFloat(document.getElementById('ls_activity').value);
        const stress = parseInt(document.getElementById('ls_stress').value, 10);
        const tobacco = document.getElementById('ls_tobacco').value;
        const alcohol = document.getElementById('ls_alcohol').value;
        const water = parseFloat(document.getElementById('ls_water').value);

        const highFlags = (bmi >= 30 || stress >= 8 || sleep < 6 || tobacco === 'active' || alcohol === 'frequent');
        const modFlags = (bmi >= 25 || stress >= 4 || sleep < 7 || activity < 30 || tobacco === 'passive' || alcohol === 'moderate' || water < 2);
        const badge = highFlags ? 'risk-high' : modFlags ? 'risk-med' : 'risk-low';
        const resText = badge === 'risk-high' ? 'HIGH LIFESTYLE RISK FLAGS DETECTED' : badge === 'risk-med' ? 'MODERATE LIFESTYLE RISK FLAGS' : 'OPTIMAL LIFESTYLE PROFILE';
        statusLabel = resText; badgeClass = badge;
        summaryText = `BMI: ${bmi.toFixed(1)} kg/m² | Sleep: ${sleep} hrs | Activity: ${activity} min/d | Stress: ${stress}/10 | Tobacco: ${tobacco.toUpperCase()} | Water: ${water} L/d`;
        riskHTML = `<div class="chromo-result-box">
            <div class="t-title">Daily Lifestyle Preventive Screening</div>
            <span class="risk-badge ${badge}">${resText}</span>
            <div class="t-desc mono" style="margin-top:10px; font-size:12.5px;">${summaryText}</div>
            ${buildResultMetaFooter(disorderKey, 'screening', null)}
        </div>`;
    }
    // 32. URINE-BASED HEALTH SCREENING (Exact logic preserved from urine based detection.py)
    else if (disorderKey === 'urine_detection') {
        const uColor = document.getElementById('urine_color').value;
        const uGlucose = document.getElementById('urine_glucose').value;
        const uKetones = document.getElementById('urine_ketones').value;
        const uProtein = document.getElementById('urine_protein').value;
        const uBlood = document.getElementById('urine_blood').value;
        const uLeuk = document.getElementById('urine_leukocyte').value;
        const uNitrite = document.getElementById('urine_nitrite').value;
        const uBilirubin = document.getElementById('urine_bilirubin').value;
        const uSg = document.getElementById('urine_sg').value;
        const uPh = document.getElementById('urine_ph').value;

        const symBurning = document.getElementById('urine_sym_burning').value === 'yes';
        const symFrequent = document.getElementById('urine_sym_frequent').value === 'yes';
        const symThirst = document.getElementById('urine_sym_thirst').value === 'yes';
        const symFever = document.getElementById('urine_sym_fever').value === 'yes';
        const symBackpain = document.getElementById('urine_sym_backpain').value === 'yes';
        const symYelloweyes = document.getElementById('urine_sym_yelloweyes').value === 'yes';
        const symVomiting = document.getElementById('urine_sym_vomiting').value === 'yes';
        const symVisibleblood = document.getElementById('urine_sym_visibleblood').value === 'yes';
        const symPregnant = document.getElementById('urine_sym_pregnant').value === 'yes';

        const facDehydration = document.getElementById('urine_fac_dehydration').value === 'yes';
        const facFooddyes = document.getElementById('urine_fac_fooddyes').value === 'yes';
        const facMeds = document.getElementById('urine_fac_meds').value === 'yes';

        const data = {
            color: uColor, glucose: uGlucose, ketones: uKetones, protein: uProtein,
            blood: uBlood, leukocyte_esterase: uLeuk, nitrite: uNitrite,
            bilirubin: uBilirubin, specific_gravity: uSg, ph: uPh
        };

        const symptoms = {
            "Burning or pain during urination": symBurning,
            "Frequent urination": symFrequent,
            "Excessive thirst": symThirst,
            "Fever or chills": symFever,
            "Side or back pain": symBackpain,
            "Yellow eyes or skin": symYelloweyes,
            "Repeated vomiting or inability to drink": symVomiting,
            "Visible blood in urine": symVisibleblood,
            "Pregnant or possibly pregnant": symPregnant
        };

        const factors = {
            "Low fluid intake or heavy sweating": facDehydration,
            "Recently ate beetroot or strong food dyes": facFooddyes,
            "New medicine or supplement": facMeds
        };

        const positive = new Set(["Trace", "1+", "2+", "3+", "4+"]);
        let alerts = [];
        let advice = [];
        let urgency = "Routine follow-up if concerns persist";

        function add(alert, recommendation) {
            alerts.push(alert);
            advice.push(recommendation);
        }

        if (symptoms["Visible blood in urine"] || uColor === "Pink/red") {
            urgency = "Prompt medical assessment recommended";
            add("Possible blood in urine.", "Arrange medical assessment; urine microscopy may be needed.");
        }
        if (symptoms["Fever or chills"] && symptoms["Side or back pain"]) {
            urgency = "Prompt medical assessment recommended";
            add("Fever with side/back pain may indicate a significant infection.", "Seek prompt medical care.");
        }
        if (symptoms["Repeated vomiting or inability to drink"]) {
            urgency = "Prompt medical assessment recommended";
            add("Repeated vomiting or inability to maintain fluids.", "Seek prompt medical assessment, especially if worsening.");
        }
        if (symptoms["Yellow eyes or skin"] && uBilirubin === "Positive") {
            urgency = "Prompt medical assessment recommended";
            add("Yellow eyes/skin with urine bilirubin.", "Seek prompt assessment and appropriate liver tests.");
        }

        if (uColor === "Clear/colorless") {
            add("Colorless urine can follow high fluid intake.", "If excessive thirst and frequent urination occur together, discuss blood glucose testing with a clinician.");
        } else if (uColor === "Dark yellow/amber") {
            add("Dark urine may reflect concentrated urine or dehydration.", "Consider fluid intake unless fluids are medically restricted. Seek advice if persistent.");
        } else if (uColor === "Orange") {
            add("Orange urine may relate to medicines, dehydration, or liver/bile conditions.", "Seek medical assessment if persistent, especially with yellow eyes or pale stools.");
        } else if (uColor === "Brown/tea-colored") {
            add("Brown urine may have liver-related, blood-pigment, or muscle-related causes.", "Arrange prompt medical assessment, particularly with pain or weakness.");
        } else if (uColor === "Cloudy/milky") {
            add("Cloudiness can occur with crystals, cells, or infection.", "If urinary symptoms are present, discuss urinalysis and urine culture.");
        } else if (uColor === "Blue/green") {
            add("Unusual urine color can be associated with medicines or dyes.", "Discuss unexplained or persistent changes with a clinician.");
        }

        if (positive.has(uGlucose)) {
            add("Urine glucose detected; this does not independently diagnose diabetes.", "Arrange appropriate blood glucose testing and consider HbA1c.");
        }
        if (uKetones === "Moderate" || uKetones === "Large") {
            add("Moderate/large urine ketones may occur with fasting, illness, or diabetes-related problems.", "Discuss promptly with a clinician. Vomiting, abdominal pain, deep/rapid breathing, or drowsiness require urgent assessment.");
        }
        if (positive.has(uProtein)) {
            add("Urine protein detected; temporary causes are possible, but persistent protein may indicate kidney problems.", "Discuss repeat testing, urine albumin-to-creatinine ratio, and kidney function tests.");
        }
        if (positive.has(uBlood)) {
            add("Urine dipstick blood marker is positive; confirmation may be needed.", "Arrange medical assessment and urine microscopy as advised.");
        }
        if (positive.has(uLeuk) && uNitrite === "Positive") {
            add("Leukocyte esterase and nitrite are both positive; a UTI is possible.", "Discuss clinical assessment and urine culture. Do not self-start antibiotics.");
        } else if (positive.has(uLeuk) || uNitrite === "Positive") {
            add("A urine infection marker is positive; this alone does not confirm UTI.", "If symptoms are present, seek clinical advice and consider urine culture.");
        }
        if (symptoms["Burning or pain during urination"] && symptoms["Frequent urination"]) {
            add("Urinary symptoms may be consistent with UTI or another condition.", "Arrange clinical assessment; testing may be needed.");
        }
        if (symptoms["Pregnant or possibly pregnant"] && (symptoms["Burning or pain during urination"] || symptoms["Fever or chills"])) {
            add("Possible pregnancy with urinary symptoms needs timely evaluation.", "Contact a healthcare professional promptly.");
        }
        if (uBilirubin === "Positive") {
            add("Urine bilirubin detected; liver or bile-flow problems may need investigation.", "Discuss appropriate liver and bilirubin blood tests with a clinician.");
        }
        if (uSg === "1.000-1.005") {
            add("Urine may be dilute; one specific gravity result is not diagnostic.", "Interpret with fluid intake, symptoms, and laboratory findings.");
        }
        if (uSg === "Above 1.030") {
            add("Urine may be concentrated or contain additional dissolved substances.", "Discuss persistent abnormalities with a clinician.");
        }
        if (uPh === "Below 5.0" || uPh === "Above 8.0") {
            add("Urine pH is at an extreme of the selected range.", "Diet, medicines, infection, and sample handling can affect pH; interpret alongside the full urinalysis.");
        }
        if (factors["Low fluid intake or heavy sweating"]) {
            add("Low fluid intake or sweating may contribute to concentrated urine.", "Maintain appropriate hydration unless medically restricted.");
        }
        if (factors["Recently ate beetroot or strong food dyes"] && uColor === "Pink/red") {
            add("Food pigments may change urine color but cannot rule out blood.", "Seek assessment if redness persists or blood is suspected.");
        }
        if (factors["New medicine or supplement"]) {
            add("Medicines and supplements can affect urine color or test results.", "Tell your healthcare professional about all medicines and supplements.");
        }

        if (alerts.length === 0) {
            alerts.push("No specific alert identified from the entered information. This does not rule out disease.");
            advice.push("If symptoms persist or concerns remain, seek professional assessment.");
        }

        alerts = Array.from(new Set(alerts));
        advice = Array.from(new Set(advice));

        const badge = urgency === "Prompt medical assessment recommended" ? "risk-high" : (alerts.length > 1 || !alerts[0].includes("No specific alert") ? "risk-med" : "risk-low");
        if (urgency === "Prompt medical assessment recommended") urgentFlag = true;

        const userSess = JSON.parse(localStorage.getItem('geno_user_session') || '{}');
        window.lastUrineReport = {
            project: "GENO PREDICT & HEALTH",
            generated_at: new Date().toISOString(),
            participant: { name: userSess.name || "Participant", age: userSess.age || null },
            urine_parameters: data,
            symptoms: symptoms,
            contributing_factors: factors,
            screening_status: urgency,
            alerts: alerts,
            recommendations: advice,
            disclaimer: "Educational screening only. Not clinically validated. Urine color and dipstick findings cannot independently diagnose or exclude disease."
        };

        const alertsHtml = alerts.map(a => `<li style="margin-bottom:6px;">• ${a}</li>`).join('');
        const adviceHtml = advice.map(adv => `<li style="margin-bottom:6px;">• ${adv}</li>`).join('');

        statusLabel = urgency.toUpperCase(); badgeClass = badge;
        summaryText = `Color: ${uColor} | Glucose: ${uGlucose} | Protein: ${uProtein} | Blood: ${uBlood} | Nitrite: ${uNitrite} | SG: ${uSg} | pH: ${uPh}`;

        riskHTML = `
        <div class="chromo-result-box">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
                <div class="t-title" style="margin-bottom:0;">Urine-Based Health Screening Impression</div>
                <span class="risk-badge ${badge}">${urgency.toUpperCase()}</span>
            </div>

            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(125px, 1fr)); gap:10px; margin:14px 0; background:var(--bg-surface); padding:14px; border-radius:8px; border:1px solid var(--border-color);">
                <div><div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Color</div><div class="mono" style="font-weight:700;">${uColor}</div></div>
                <div><div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Glucose</div><div class="mono" style="font-weight:700; color:${positive.has(uGlucose)?'var(--red)':'var(--green)'};">${uGlucose}</div></div>
                <div><div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Ketones</div><div class="mono" style="font-weight:700; color:${uKetones==='Moderate'||uKetones==='Large'?'var(--red)':'var(--green)'};">${uKetones}</div></div>
                <div><div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Protein</div><div class="mono" style="font-weight:700; color:${positive.has(uProtein)?'var(--red)':'var(--green)'};">${uProtein}</div></div>
                <div><div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Blood</div><div class="mono" style="font-weight:700; color:${positive.has(uBlood)?'var(--red)':'var(--green)'};">${uBlood}</div></div>
                <div><div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Leukocytes</div><div class="mono" style="font-weight:700; color:${positive.has(uLeuk)?'var(--red)':'var(--green)'};">${uLeuk}</div></div>
                <div><div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Nitrite</div><div class="mono" style="font-weight:700; color:${uNitrite==='Positive'?'var(--red)':'var(--green)'};">${uNitrite}</div></div>
                <div><div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Bilirubin</div><div class="mono" style="font-weight:700; color:${uBilirubin==='Positive'?'var(--red)':'var(--green)'};">${uBilirubin}</div></div>
                <div><div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Sp. Gravity</div><div class="mono" style="font-weight:700;">${uSg}</div></div>
                <div><div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">pH</div><div class="mono" style="font-weight:700;">${uPh}</div></div>
            </div>

            <div style="margin-top:14px;">
                <div style="font-size:13.5px; font-weight:700; color:var(--yellow); margin-bottom:6px;">Possible Explanations & Alerts</div>
                <ul style="list-style:none; padding-left:0; font-size:13px; color:var(--text-secondary);">${alertsHtml}</ul>
            </div>

            <div style="margin-top:14px;">
                <div style="font-size:13.5px; font-weight:700; color:var(--green); margin-bottom:6px;">Recommended Next Steps</div>
                <ul style="list-style:none; padding-left:0; font-size:13px; color:var(--text-secondary);">${adviceHtml}</ul>
            </div>

            <div style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap;">
                <button type="button" class="btn btn-secondary" onclick="downloadUrineReportJSON()">Download Urinalysis JSON</button>
                <button type="button" class="pdf-btn" onclick="downloadPDFReport()">Download PDF Report</button>
            </div>
            ${buildResultMetaFooter(disorderKey, 'screening', urgentFlag ? 'Prompt clinical assessment recommended based on entered red-flag symptoms or dipstick markers.' : null)}
        </div>`;
    }

    rArea.innerHTML = riskHTML;
    tArea.innerHTML = `<div class="treatment-box"><div class="t-title">Clinical Management & Therapeutic Reference</div><div class="t-desc"><strong>${d.name}:</strong> ${treatments[disorderKey] || 'Consult a licensed clinician.'}</div></div>`;
    renderGeneInfo(disorderKey, 'cGeneInfoRenderArea');

    const exportBar = document.getElementById('chromoExportBar');
    if (exportBar) {
        exportBar.innerHTML = `
            <button type="button" class="pdf-btn" onclick="downloadPDFReport()">Download Comprehensive PDF Report</button>
        `;
    }

    saveAssessmentToHistory({
        id: 'GP-' + Date.now(),
        key: disorderKey,
        name: d.name,
        category: d.category,
        status: statusLabel,
        badgeClass,
        summary: summaryText,
        urgent: urgentFlag,
        timestamp: new Date().toISOString()
    });
}

function downloadUrineReportJSON() {
    if (!window.lastUrineReport) {
        alert("Please run the urinalysis screening first.");
        return;
    }
    const safeName = (window.lastUrineReport.participant.name || "participant").replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 40);
    const dateStr = new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 15);
    const filename = `urine_screening_${safeName}_${dateStr}.json`;
    const blob = new Blob([JSON.stringify(window.lastUrineReport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function renderGeneInfo(disorderKey, containerId) {
    const d = disorders[disorderKey];
    const meta = getReferenceMeta(disorderKey);
    const el = document.getElementById(containerId);
    if (!d || !el) return;

    const rangeRows = (meta.ranges || []).map(r => `
        <tr>
            <td><strong>${r.param}</strong></td>
            <td class="mono-cell">${r.normal}</td>
            <td>${r.unit}</td>
        </tr>`).join('');

    el.innerHTML = `
        <div class="chromo-result-box">
            <div class="t-title">${d.name} — Scientific Profile</div>
            <div class="t-desc" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px; margin-bottom:14px;">
                <div><strong>Category:</strong> ${d.category}</div>
                <div><strong>Gene / Pathogen:</strong> <span class="mono">${d.gene || 'N/A'}</span></div>
                <div><strong>Locus / System:</strong> <span class="mono">${d.locus || 'N/A'}</span></div>
                <div><strong>Model Type:</strong> ${meta.nature}</div>
                <div><strong>Primary Source:</strong> ${d.source || 'CDC / WHO / NIH'}</div>
                <div><strong>Confirmatory Test:</strong> ${meta.confirmatory}</div>
            </div>
            ${rangeRows ? `
            <table class="ref-table">
                <thead><tr><th>Parameter</th><th>Reference Range</th><th>Unit</th></tr></thead>
                <tbody>${rangeRows}</tbody>
            </table>` : ''}
            <div style="margin-top:10px;">
                <a href="${d.infoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Open Authoritative Reference (${d.source || 'External'})</a>
            </div>
        </div>`;
}

// Mendelian Inheritance Punnett Square & Pedigree (Verified fixes applied)
function renderCharts(d) {
    let fA, mA;
    const fStat = fatherGenotype;
    const mStat = motherGenotype;

    if (d.type === 'autosomal') {
        fA = fStat === 'normal' ? [d.dom, d.dom] : fStat === 'carrier' ? [d.dom, d.rec] : [d.rec, d.rec];
        mA = mStat === 'normal' ? [d.dom, d.dom] : mStat === 'carrier' ? [d.dom, d.rec] : [d.rec, d.rec];
    } else if (d.type === 'autosomal_dominant') {
        fA = fStat === 'normal' ? [d.rec, d.rec] : fStat === 'affected_het' ? [d.dom, d.rec] : [d.dom, d.dom];
        mA = mStat === 'normal' ? [d.rec, d.rec] : mStat === 'affected_het' ? [d.dom, d.rec] : [d.dom, d.dom];
    } else if (d.type === 'mitochondrial') {
        fA = ['Mt', 'Mt'];
        mA = mStat === 'normal' ? ['Mt', 'Mt'] : ['Mt*', 'Mt*'];
    } else if (d.type === 'xlinked_dominant') {
        // dom = affected allele (F), rec = normal allele (f)
        fA = [{ label: `X<sup>${fStat === 'normal' ? d.rec : d.dom}</sup>`, allele: fStat === 'normal' ? d.rec : d.dom, isY: false }, { label: 'Y', allele: 'Y', isY: true }];
        const m1 = mStat === 'normal' ? d.rec : d.dom;
        const m2 = mStat === 'affected_hom' ? d.dom : d.rec;
        mA = [{ label: `X<sup>${m1}</sup>`, allele: m1, isY: false }, { label: `X<sup>${m2}</sup>`, allele: m2, isY: false }];
    } else {
        // xlinked recessive: dom = normal (N), rec = recessive disease allele (c / h)
        const fAllele = fStat === 'normal' ? d.dom : d.rec;
        fA = [{ label: `X<sup>${fAllele}</sup>`, allele: fAllele, isY: false }, { label: 'Y', allele: 'Y', isY: true }];
        const m1 = mStat === 'affected' ? d.rec : d.dom;
        const m2 = mStat === 'normal' ? d.dom : d.rec;
        mA = [{ label: `X<sup>${m1}</sup>`, allele: m1, isY: false }, { label: `X<sup>${m2}</sup>`, allele: m2, isY: false }];
    }

    const stats = { normal: 0, carrier: 0, affected: 0 };
    const isSexLinked = (d.type === 'xlinked' || d.type === 'xlinked_dominant');

    let pGrid = `<div class="punnett-grid" style="grid-template-columns: repeat(3, minmax(92px, 118px));">
        <div class="punnett-cell punnett-corner">♂ ╲ ♀</div>
        <div class="punnett-cell punnett-header">${isSexLinked ? mA[0].label : mA[0]}</div>
        <div class="punnett-cell punnett-header">${isSexLinked ? mA[1].label : mA[1]}</div>`;

    const children = [];
    const deterministicGenders = ['male', 'female', 'male', 'female'];
    let idx = 0;

    for (let i = 0; i < 2; i++) {
        pGrid += `<div class="punnett-cell punnett-header">${isSexLinked ? fA[i].label : fA[i]}</div>`;
        for (let j = 0; j < 2; j++) {
            let gStr = '', status = '', gender = '';
            if (d.type === 'autosomal') {
                // Sort dominant allele (d.dom) first so heterozygotes are always dom+rec (e.g. Aa, never aA)
                const arr = [fA[i], mA[j]].sort((a, b) => (a === d.dom ? -1 : b === d.dom ? 1 : 0));
                gStr = arr.join('');
                status = (gStr === d.dom + d.dom) ? 'normal' : (gStr === d.dom + d.rec) ? 'carrier' : 'affected';
                gender = deterministicGenders[idx];
            } else if (d.type === 'autosomal_dominant') {
                const arr = [fA[i], mA[j]].sort((a, b) => (a === d.dom ? -1 : b === d.dom ? 1 : 0));
                gStr = arr.join('');
                status = (gStr === d.rec + d.rec) ? 'normal' : 'affected';
                gender = deterministicGenders[idx];
            } else if (d.type === 'mitochondrial') {
                gStr = mA[j];
                status = gStr === 'Mt*' ? 'affected' : 'normal';
                gender = deterministicGenders[idx];
            } else if (d.type === 'xlinked') {
                // X-linked recessive: male with X^rec Y is AFFECTED; female with X^rec X^rec is AFFECTED; female X^dom X^rec is CARRIER
                const fa = fA[i], ma = mA[j];
                gender = fa.isY ? 'male' : 'female';
                gStr = fa.isY ? (ma.label + 'Y') : (fa.label + ma.label);
                if (fa.isY) {
                    status = (ma.allele === d.rec) ? 'affected' : 'normal';
                } else {
                    const recCount = (fa.allele === d.rec ? 1 : 0) + (ma.allele === d.rec ? 1 : 0);
                    status = recCount === 2 ? 'affected' : recCount === 1 ? 'carrier' : 'normal';
                }
            } else if (d.type === 'xlinked_dominant') {
                // X-linked dominant: any copy of d.dom causes affected phenotype
                const fa = fA[i], ma = mA[j];
                gender = fa.isY ? 'male' : 'female';
                gStr = fa.isY ? (ma.label + 'Y') : (fa.label + ma.label);
                if (fa.isY) {
                    status = (ma.allele === d.dom) ? 'affected' : 'normal';
                } else {
                    status = (fa.allele === d.dom || ma.allele === d.dom) ? 'affected' : 'normal';
                }
            }

            idx++;
            stats[status] = (stats[status] || 0) + 1;
            const cls = status === 'normal' ? 'punnett-normal' : status === 'carrier' ? 'punnett-carrier' : 'punnett-affected';
            pGrid += `<div class="punnett-cell ${cls}">${gStr}<div class="punnett-phenotype">${status.toUpperCase()}</div></div>`;
            children.push({ gender, status });
        }
    }
    pGrid += `</div>`;

    const pctNormal = Math.round((stats.normal / 4) * 100);
    const pctCarrier = Math.round((stats.carrier / 4) * 100);
    const pctAffected = Math.round((stats.affected / 4) * 100);

    const summaryBar = `
        <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap; margin-top:16px;">
            <span class="risk-badge risk-low">Unaffected: ${pctNormal}%</span>
            ${d.type !== 'autosomal_dominant' && d.type !== 'xlinked_dominant' && d.type !== 'mitochondrial' ? `<span class="risk-badge risk-med">Carrier: ${pctCarrier}%</span>` : ''}
            <span class="risk-badge risk-high">Affected: ${pctAffected}%</span>
        </div>
        ${buildResultMetaFooter(selectedDisorder, 'mendelian', null)}
    `;

    document.getElementById('punnettRenderArea').innerHTML = `<div style="width:100%; max-width:520px;">${pGrid}${summaryBar}</div>`;

    const getCls = (g, s) => `ped-shape ${g} ${s}`;
    let pedHTML = `<div class="pedigree-chart"><div class="ped-parents">
        <div class="ped-figure"><div class="${getCls('male', fStat)}"></div><div class="ped-label">Father (${fStat})</div></div>
        <div class="ped-marriage-line"></div><div class="ped-descent-line"></div>
        <div class="ped-figure"><div class="${getCls('female', mStat)}"></div><div class="ped-label">Mother (${mStat})</div></div>
    </div><div class="ped-offspring-container"><div class="ped-dist-line" style="width: 75%; left: 12.5%;"></div><div class="ped-offspring">`;

    children.forEach((c, cIdx) => {
        pedHTML += `<div class="ped-child"><div class="${getCls(c.gender, c.status)}"></div><div class="ped-label">${c.gender === 'male' ? 'Son' : 'Daughter'} #${cIdx + 1} (${c.status})</div></div>`;
    });

    pedHTML += `</div></div></div>
    <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap; margin-top:12px;">
        <span class="risk-badge risk-low">Unaffected: ${pctNormal}%</span>
        ${pctCarrier > 0 || d.type === 'autosomal' || d.type === 'xlinked' ? `<span class="risk-badge risk-med">Carrier: ${pctCarrier}%</span>` : ''}
        <span class="risk-badge risk-high">Affected: ${pctAffected}%</span>
    </div>`;
    document.getElementById('pedigreeRenderArea').innerHTML = pedHTML;

    document.getElementById('treatmentRenderArea').innerHTML = `<div class="treatment-box"><div class="t-title">Recommended Treatments & Management</div><div class="t-desc"><strong>${d.name}:</strong> ${treatments[selectedDisorder]}</div></div>`;
    renderGeneInfo(selectedDisorder, 'geneInfoRenderArea');

    const stdExport = document.getElementById('standardExportBar');
    if (stdExport) {
        stdExport.innerHTML = `<button type="button" class="pdf-btn" onclick="downloadPDFReport()">Download Comprehensive PDF Report</button>`;
    }

    saveAssessmentToHistory({
        id: 'GP-' + Date.now(),
        key: selectedDisorder,
        name: d.name,
        category: d.category,
        status: `Affected ${pctAffected}% | Carrier ${pctCarrier}% | Normal ${pctNormal}%`,
        badgeClass: pctAffected > 0 ? 'risk-high' : pctCarrier > 0 ? 'risk-med' : 'risk-low',
        summary: `Father: ${fStat} | Mother: ${mStat}`,
        urgent: false,
        timestamp: new Date().toISOString()
    });
}

function switchTab(name) {
    document.querySelectorAll('.result-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    const activeBtn = document.querySelector(`.result-tab[onclick*="switchTab('${name}')"]`);
    if (activeBtn) activeBtn.classList.add('active');
    const tabEl = document.getElementById('tab-' + name);
    if (tabEl) tabEl.classList.add('active');
}

function matchSymptoms() {
    const selected = Array.from(document.querySelectorAll('.symptom-cb:checked')).map(cb => cb.value);
    const resDiv = document.getElementById('symptomsMatchResults');
    const countBadge = document.getElementById('selectedCountBadge');
    const lang = localStorage.getItem('geno_lang') || 'en';

    if (countBadge) {
        const suffix = (I18N[lang] && I18N[lang].ui && I18N[lang].ui.sym_selected_suffix) || 'Symptoms Selected';
        countBadge.textContent = `${selected.length} ${suffix}`;
    }

    if (!resDiv) return;

    if (selected.length === 0) {
        const msg = (I18N[lang] && I18N[lang].ui && I18N[lang].ui.no_symptoms_msg) ||
            'Select one or more symptoms above to view matching conditions and open their dedicated assessment workspace.';
        resDiv.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; padding: 24px; color: var(--text-muted); font-size: 13.5px;">
            ${msg}
        </div>`;
        return;
    }

    const matches = [];
    for (const key in SYMPTOM_SCORES) {
        const item = SYMPTOM_SCORES[key];
        let hit = 0;
        item.symptoms.forEach(s => { if (selected.includes(s)) hit++; });
        if (hit > 0) {
            const pct = Math.min(99, Math.round((hit / item.symptoms.length) * 80 + 15));
            const localizedName = (I18N[lang] && I18N[lang].disorders && I18N[lang].disorders[key]) ? I18N[lang].disorders[key] : item.name;
            matches.push({ key, name: localizedName, category: item.category, hit, total: item.symptoms.length, pct });
        }
    }
    matches.sort((a, b) => b.pct - a.pct);
    window.lastMatchedConditions = matches;

    if (matches.length === 0) {
        resDiv.innerHTML = '<div style="grid-column: 1 / -1; color: var(--yellow); font-weight: 600; font-size: 13.5px; text-align: center; padding: 18px;">No matching conditions found for this symptom combination.</div>';
        return;
    }

    const btnSelectLabel = (I18N[lang] && I18N[lang].ui && I18N[lang].ui.match_btn_select) || 'Open Workspace';
    resDiv.innerHTML = matches.map(m => {
        const meta = typeof getReferenceMeta === 'function' ? getReferenceMeta(m.key) : null;
        const matchedLabels = (SYMPTOM_SCORES[m.key].symptoms || []).filter(s => selected.includes(s)).map(s => (I18N[lang] && I18N[lang].symptoms && I18N[lang].symptoms[s]) || s);
        return `
        <div class="symptom-match-card">
            <div class="symptom-match-card-top">
                <span class="badge badge-neutral">${m.hit}/${m.total} matched</span>
                <span class="symptom-match-pct">${m.pct}% Index</span>
            </div>
            <div class="symptom-match-name">${m.name}</div>
            <div class="symptom-match-cat">${m.category}</div>
            <div style="font-size:11.5px; color:var(--text-secondary); line-height:1.45;">
                <strong>Matched:</strong> ${matchedLabels.join(', ')}
                ${meta ? `<div style="margin-top:3px; color:var(--text-muted);"><strong>Next Step:</strong> ${meta.confirmatory}</div>` : ''}
            </div>
            <button type="button" class="goto-disease-btn" onclick="openConditionWorkspace('${m.key}')">
                ${btnSelectLabel}
            </button>
        </div>
    `;
    }).join('');
}

function switchSymptomTab(category, btn) {
    document.querySelectorAll('#symptomsTabsBar .symptom-category-tab').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const geneticCard = document.querySelector('.symptoms-category-card.genetic-card');
    const bacterialCard = document.querySelector('.symptoms-category-card.bacterial-card');
    const viralCard = document.querySelector('.symptoms-category-card.viral-card');
    const container = document.querySelector('.symptoms-horizontal-container');

    if (category === 'all') {
        if (container) container.style.gridTemplateColumns = '';
        if (geneticCard) geneticCard.style.display = 'flex';
        if (bacterialCard) bacterialCard.style.display = 'flex';
        if (viralCard) viralCard.style.display = 'flex';
    } else {
        if (container) container.style.gridTemplateColumns = '1fr';
        if (geneticCard) geneticCard.style.display = category === 'genetic' ? 'flex' : 'none';
        if (bacterialCard) bacterialCard.style.display = category === 'bacterial' ? 'flex' : 'none';
        if (viralCard) viralCard.style.display = category === 'viral' ? 'flex' : 'none';
    }
}

function clearSelectedSymptoms() {
    document.querySelectorAll('.symptom-cb').forEach(cb => { cb.checked = false; });
    matchSymptoms();
}

function selGeno(el) {
    const p = el.dataset.parent;
    document.querySelectorAll(`#${p}Options .genotype-btn`).forEach(b => b.classList.remove('selected'));
    el.classList.add('selected');
    if (p === 'father') fatherGenotype = el.dataset.val; else motherGenotype = el.dataset.val;
    if (fatherGenotype && motherGenotype) document.getElementById('predictBtn').disabled = false;
}

function downloadPDFReport() {
    if (!window.jspdf) {
        alert("PDF library failed to load. Please check your internet connection.");
        return;
    }
    const session = JSON.parse(localStorage.getItem('geno_user_session') || '{}');
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const activeKey = selectedDisorder || (lastAssessmentRecord && lastAssessmentRecord.key);
    const d = disorders[activeKey] || { name: "Diagnostic Assessment", category: "Medical Screening" };
    const meta = getReferenceMeta(activeKey);
    const uName = session.name || "Participant";
    const uAge = session.age || "Not specified";
    const uGender = session.gender || "Not specified";
    const uMobile = session.mobile || "Not specified";
    const uEmail = session.email || "Not specified";
    const dateStr = new Date().toLocaleString();
    const reportID = "GP-REP-" + Math.floor(100000 + Math.random() * 900000);

    doc.setFillColor(11, 25, 44);
    doc.rect(0, 0, 210, 42, 'F');
    doc.setTextColor(94, 234, 212);
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("GenoPredict & Health 2.0", 14, 18);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.text("CLINICAL RESEARCH SCREENING & ASSESSMENT REPORT", 14, 26);

    doc.setFontSize(8.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(203, 213, 225);
    doc.text(`Report ID: ${reportID}  |  Generated: ${dateStr}`, 14, 35);

    doc.setFillColor(241, 245, 249);
    doc.roundedRect(14, 48, 182, 38, 3, 3, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("1. PARTICIPANT PROFILE", 20, 57);

    doc.setFontSize(9.5);
    doc.setFont("helvetica", "normal");
    doc.text(`Name: ${uName}`, 20, 66);
    doc.text(`Age: ${uAge}${uAge !== 'Not specified' ? ' yrs' : ''}`, 20, 73);
    doc.text(`Gender: ${uGender}`, 20, 80);
    doc.text(`Email: ${uEmail}`, 110, 66);
    doc.text(`Mobile: ${uMobile}`, 110, 73);
    doc.text(`Condition: ${d.name}`, 110, 80);

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(13, 148, 136);
    doc.text("2. ASSESSMENT & SCREENING SUMMARY", 14, 98);
    doc.setDrawColor(13, 148, 136);
    doc.line(14, 101, 196, 101);

    doc.setFontSize(9.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(`Condition: ${d.name} (${d.category})`, 14, 109);
    doc.text(`Nature: ${meta.nature}`, 14, 116);

    let resText = (lastAssessmentRecord && lastAssessmentRecord.key === activeKey)
        ? `Result: ${lastAssessmentRecord.status} | Parameters: ${lastAssessmentRecord.summary}`
        : "Assessment computation completed.";

    if (activeKey === 'urine_detection' && window.lastUrineReport) {
        const uRep = window.lastUrineReport;
        resText = `Status: ${uRep.screening_status.toUpperCase()} | Color: ${uRep.urine_parameters.color} | Glucose: ${uRep.urine_parameters.glucose} | Protein: ${uRep.urine_parameters.protein} | Ketones: ${uRep.urine_parameters.ketones} | Blood: ${uRep.urine_parameters.blood} | Nitrite: ${uRep.urine_parameters.nitrite}.`;
        if (uRep.alerts && uRep.alerts.length > 0) {
            resText += ` Alerts: ${uRep.alerts.join('; ')}`;
        }
    }

    const splitResult = doc.splitTextToSize(resText, 182);
    doc.text(splitResult, 14, 124);

    const yAfterRes = 124 + splitResult.length * 5 + 8;
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(8, 145, 178);
    doc.text("3. CONFIRMATORY TESTING & THERAPEUTIC REFERENCE", 14, yAfterRes);
    doc.setDrawColor(8, 145, 178);
    doc.line(14, yAfterRes + 3, 196, yAfterRes + 3);

    doc.setFontSize(9.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    const confLines = doc.splitTextToSize(`Confirmatory Standard: ${meta.confirmatory}`, 182);
    doc.text(confLines, 14, yAfterRes + 11);

    const treatText = treatments[activeKey] || "Consult a licensed clinician for individualized evaluation.";
    const splitTreat = doc.splitTextToSize(`Management Reference: ${treatText}`, 182);
    doc.text(splitTreat, 14, yAfterRes + 11 + confLines.length * 5 + 4);

    doc.setFillColor(254, 243, 199);
    doc.roundedRect(14, 235, 182, 32, 3, 3, 'F');
    doc.setTextColor(146, 64, 14);
    doc.setFontSize(9.5);
    doc.setFont("helvetica", "bold");
    doc.text("4. SCIENTIFIC & CLINICAL DISCLAIMER", 20, 244);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text("Screening indicators and educational risk scores are NOT clinical diagnoses. Confirm all findings via accredited laboratory testing (RT-PCR, Karyotyping, DNA Sequencing, or Culture) under qualified medical supervision.", 20, 251, { maxWidth: 170 });

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("GenoPredict & Health 2.0 — Research Platform | All rights reserved to The Paras Vasurkar", 14, 282);

    // Page 2+: Longitudinal Parameter Monitoring Graph, Recovery Trend, Body/Symptom Context, Global Impact & References (Feature 5 A–K)
    const incChk = document.getElementById('haIncludeGraphInPdf');
    const shouldIncludeGraph = !incChk || incChk.checked;
    const bodyCtx = typeof getBodyContextAnswers === 'function' ? getBodyContextAnswers() : (window.lastBodySelectorContext || { regions: [] });
    const checkedSyms = Array.from(document.querySelectorAll('.symptom-cb:checked')).map(cb => cb.value);
    const matchedConds = Array.isArray(window.lastMatchedConditions) ? window.lastMatchedConditions : [];
    const globalItem = (typeof GLOBAL_HEALTH_IMPACT_DATA !== 'undefined' && activeKey)
        ? GLOBAL_HEALTH_IMPACT_DATA.find(g => g.key === activeKey)
        : null;

    let chartImg = null;
    let activeParamKey = 'glucose';
    if (shouldIncludeGraph && typeof renderMonitoringChartToDataURL === 'function') {
        const resParamEl = document.getElementById('haResultParamSelect');
        const monParamEl = document.getElementById('haMonitorParamSelect');
        activeParamKey = (resParamEl && resParamEl.value) || (monParamEl && monParamEl.value) || (typeof getRecommendedParamForDisorder === 'function' ? getRecommendedParamForDisorder(activeKey) : 'glucose');
        const fromD = (document.getElementById('haMonitorFromDate') || {}).value || '';
        const toD = (document.getElementById('haMonitorToDate') || {}).value || '';
        chartImg = renderMonitoringChartToDataURL(activeParamKey, fromD, toD);
    }

    doc.addPage();
    doc.setFillColor(11, 25, 44);
    doc.rect(0, 0, 210, 26, 'F');
    doc.setTextColor(94, 234, 212);
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("LONGITUDINAL ANALYTICS, SYMPTOM TRIAGE & GLOBAL VALIDATION", 14, 17);

    let yCur = 36;
    const ensurePageSpace = (needed) => {
        if (yCur + needed > 272) {
            doc.addPage();
            yCur = 20;
        }
    };

    // D & E. Initial/Follow-up Graph & Recovery Trend Info
    if (chartImg) {
        doc.setTextColor(13, 148, 136);
        doc.setFontSize(10.5);
        doc.setFont("helvetica", "bold");
        doc.text("5. PATIENT PARAMETER & FOLLOW-UP TREND GRAPH", 14, yCur);
        yCur += 4;
        doc.addImage(chartImg, 'PNG', 14, yCur, 182, 64);
        yCur += 70;
    }

    if (typeof loadAnalyticsStore === 'function' && typeof computeFollowUpMetrics === 'function') {
        const aStore = loadAnalyticsStore();
        const fKey = (document.getElementById('haFollowUpParamSelect') || {}).value || 'platelets';
        if (aStore && aStore.followup && aStore.followup[fKey] && aStore.followup[fKey].length > 0) {
            const fDef = (typeof HA_FOLLOWUP_DEFS !== 'undefined' && HA_FOLLOWUP_DEFS[fKey]) ? HA_FOLLOWUP_DEFS[fKey] : { label: fKey, unit: '' };
            const fStats = computeFollowUpMetrics(aStore.followup[fKey]);
            const hasDemoFollow = aStore.followup[fKey].some(x => x.sourceType === 'demo');
            ensurePageSpace(24);
            doc.setTextColor(15, 23, 42);
            doc.setFontSize(9.5);
            doc.setFont("helvetica", "bold");
            doc.text(`Follow-Up Trend (${fDef.label})${hasDemoFollow ? ' [Includes Synthetic Demo Data]' : ''}:`, 14, yCur);
            yCur += 5;
            doc.setFont("helvetica", "normal");
            const trendLine = `Previous: ${fStats.previous ? fStats.previous.value + ' ' + fDef.unit + ' (' + fStats.previous.date + ')' : 'N/A'} | Latest: ${fStats.latest ? fStats.latest.value + ' ' + fDef.unit + ' (' + fStats.latest.date + ')' : 'N/A'} | Direction: ${fStats.direction}. Note: Single-parameter improvement does not confirm clinical recovery.`;
            const tLines = doc.splitTextToSize(trendLine, 182);
            doc.text(tLines, 14, yCur);
            yCur += tLines.length * 5 + 5;
        }
    }

    // F, G, H, I. Body Regions, Symptoms, Context & Matched Conditions (when present)
    if (bodyCtx.regions.length > 0 || checkedSyms.length > 0 || bodyCtx.duration || bodyCtx.severity) {
        ensurePageSpace(38);
        doc.setTextColor(8, 145, 178);
        doc.setFontSize(10.5);
        doc.setFont("helvetica", "bold");
        doc.text("6. ANATOMICAL BODY REGIONS & SYMPTOM SCREENING", 14, yCur);
        yCur += 6;
        doc.setTextColor(15, 23, 42);
        doc.setFontSize(9.5);
        doc.setFont("helvetica", "normal");

        if (bodyCtx.regions.length > 0) {
            const rLines = doc.splitTextToSize(`Selected Body Regions: ${bodyCtx.regions.join(', ')}`, 182);
            doc.text(rLines, 14, yCur);
            yCur += rLines.length * 5 + 2;
        }
        if (checkedSyms.length > 0) {
            const symNames = checkedSyms.map(k => (typeof getExistingSymptomLabel === 'function' ? getExistingSymptomLabel(k) : k));
            const sLines = doc.splitTextToSize(`Selected Symptoms: ${symNames.join(', ')}`, 182);
            doc.text(sLines, 14, yCur);
            yCur += sLines.length * 5 + 2;
        }
        if (bodyCtx.duration || bodyCtx.severity || bodyCtx.frequency || bodyCtx.onset) {
            const ctxStr = `Symptom Context: Duration=${bodyCtx.duration || 'Skipped'} | Severity=${bodyCtx.severity || 'Skipped'} | Frequency=${bodyCtx.frequency || 'Skipped'} | Onset=${bodyCtx.onset || 'Skipped'}`;
            const cLines = doc.splitTextToSize(ctxStr, 182);
            doc.text(cLines, 14, yCur);
            yCur += cLines.length * 5 + 2;
        }
        if (matchedConds.length > 0) {
            const topMatched = matchedConds.slice(0, 5).map(m => `${m.name} (${m.hit}/${m.total} matched, ${m.pct}% index)`).join('; ');
            const mLines = doc.splitTextToSize(`Matched Screening Conditions: ${topMatched}`, 182);
            doc.text(mLines, 14, yCur);
            yCur += mLines.length * 5 + 4;
        }
    }

    // A & B. Global Disease Context & Early Detection Information
    ensurePageSpace(38);
    doc.setTextColor(13, 148, 136);
    doc.setFontSize(10.5);
    doc.setFont("helvetica", "bold");
    doc.text("7. GLOBAL DISEASE CONTEXT & EARLY DETECTION EDUCATION", 14, yCur);
    yCur += 6;
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(9.2);
    doc.setFont("helvetica", "normal");

    const globalText = globalItem
        ? `Global Epidemiology (${globalItem.sourceName}, ${globalItem.pubYear}): ${globalItem.prevalenceIncidence}; Mortality: ${globalItem.annualMortality}; Geography: ${globalItem.geography}.`
        : `Global Surveillance Context: Condition tracked under WHO, CDC, and NIH MedlinePlus public health references (${d.source || 'WHO / CDC / NIH'}).`;
    const gLines = doc.splitTextToSize(globalText, 182);
    doc.text(gLines, 14, yCur);
    yCur += gLines.length * 5 + 3;

    const earlyLines = doc.splitTextToSize("Early Detection Note: Timely screening and confirmatory biomarker testing enable earlier clinical management and complication prevention. Population-level outcomes (survival, remission, disease control) do not guarantee individual recovery.", 182);
    doc.text(earlyLines, 14, yCur);
    yCur += earlyLines.length * 5 + 5;

    // J & K. Scientific References & Evidence Limitations
    ensurePageSpace(32);
    doc.setTextColor(8, 145, 178);
    doc.setFontSize(10.5);
    doc.setFont("helvetica", "bold");
    doc.text("8. SCIENTIFIC REFERENCES & PROTOTYPE LIMITATIONS", 14, yCur);
    yCur += 6;
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(8.8);
    doc.setFont("helvetica", "normal");
    const refUrl = (globalItem && globalItem.url) || d.infoUrl || "https://www.who.int/";
    const refLines = doc.splitTextToSize(`Primary References: ${d.source || 'WHO / CDC / NIH MedlinePlus'} (${refUrl}) | WHO GHO (https://www.who.int/data/gho) | IHME GBD (https://vizhub.healthdata.org/gbd-results/) | NIH DailyMed (https://dailymed.nlm.nih.gov/dailymed/).`, 182);
    doc.text(refLines, 14, yCur);
    yCur += refLines.length * 4.8 + 3;

    const limLines = doc.splitTextToSize("Limitations & Demonstration Data Notice: GenoPredict & Health 2.0 is an educational research prototype and is NOT independently clinically validated as a standalone diagnostic device. Any synthetic demonstration measurements included in trend graphs are labeled as Synthetic Demo and do not represent real patient records.", 182);
    doc.text(limLines, 14, yCur);

    doc.save(`GenoPredict_Report_${d.name.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
}
