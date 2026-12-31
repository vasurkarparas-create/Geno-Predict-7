/* ==========================================================================
   GENOPREDICT & HEALTH 2.0 — HEALTH ANALYTICS MODULE
   Addition-only independent module providing:
   1. Patient Parameter Monitoring (interactive line graph + parameter table)
   2. Recovery & Follow-Up Graph (delta, % change, trend, non-recovery safeguard)
   3. Multi-Parameter Comparison (separate scaled charts, e.g. Kidney Function)
   4. Result-Page Graph Export & Separate NCBI / WHO / Pharma Info Links
   ========================================================================== */

const HA_PARAM_DEFS = {
    glucose: {
        label: "Fasting Blood Glucose",
        unit: "mg/dL",
        refMin: 70,
        refMax: 99,
        refText: "70 – 99 mg/dL",
        critLow: 54,
        critHigh: 250
    },
    glucose_pp: {
        label: "2-Hr Post-Prandial Glucose",
        unit: "mg/dL",
        refMin: 70,
        refMax: 139,
        refText: "70 – 139 mg/dL",
        critLow: 54,
        critHigh: 250
    },
    hba1c: {
        label: "HbA1c",
        unit: "%",
        refMin: 4.0,
        refMax: 5.6,
        refText: "4.0 – 5.6 %",
        critLow: null,
        critHigh: 9.0
    },
    hemoglobin: {
        label: "Hemoglobin",
        unit: "g/dL",
        refMin: 12.0,
        refMax: 17.5,
        refText: "12.0 – 17.5 g/dL",
        critLow: 7.0,
        critHigh: 20.0
    },
    systolic_bp: {
        label: "Systolic Blood Pressure",
        unit: "mmHg",
        refMin: 90,
        refMax: 120,
        refText: "90 – 120 mmHg",
        critLow: 80,
        critHigh: 180
    },
    spo2: {
        label: "Oxygen Saturation (SpO2)",
        unit: "%",
        refMin: 95,
        refMax: 100,
        refText: "95 – 100 %",
        critLow: 90,
        critHigh: null
    }
};

const HA_FOLLOWUP_DEFS = {
    platelets: {
        label: "Platelet Count",
        unit: "cells/µL",
        refMin: 150000,
        refMax: 450000,
        refText: "150,000 – 450,000 cells/µL",
        critLow: 50000,
        critHigh: 1000000
    },
    wbc: {
        label: "WBC Count",
        unit: "cells/µL",
        refMin: 4000,
        refMax: 11000,
        refText: "4,000 – 11,000 cells/µL",
        critLow: 2000,
        critHigh: 30000
    },
    crp: {
        label: "C-Reactive Protein (CRP)",
        unit: "mg/L",
        refMin: 0,
        refMax: 10,
        refText: "0 – 10 mg/L",
        critLow: null,
        critHigh: 100
    },
    esr: {
        label: "ESR",
        unit: "mm/hr",
        refMin: 0,
        refMax: 20,
        refText: "0 – 20 mm/hr",
        critLow: null,
        critHigh: 100
    },
    hemoglobin: {
        label: "Hemoglobin",
        unit: "g/dL",
        refMin: 12.0,
        refMax: 17.5,
        refText: "12.0 – 17.5 g/dL",
        critLow: 7.0,
        critHigh: 20.0
    }
};

const HA_COMPARISON_PANELS = {
    kidney: {
        title: "Kidney Function Monitoring (Creatinine & Urea)",
        paramA: {
            key: "creatinine",
            label: "Serum Creatinine",
            unit: "mg/dL",
            refMin: 0.7,
            refMax: 1.3,
            refText: "0.7 – 1.3 mg/dL",
            critLow: null,
            critHigh: 4.0
        },
        paramB: {
            key: "urea",
            label: "Blood Urea",
            unit: "mg/dL",
            refMin: 15,
            refMax: 40,
            refText: "15 – 40 mg/dL",
            critLow: null,
            critHigh: 100
        }
    },
    hepatic: {
        title: "Hepatic Function Monitoring (ALT & Total Bilirubin)",
        paramA: {
            key: "alt",
            label: "ALT (SGPT)",
            unit: "U/L",
            refMin: 7,
            refMax: 56,
            refText: "7 – 56 U/L",
            critLow: null,
            critHigh: 300
        },
        paramB: {
            key: "bilirubin",
            label: "Total Bilirubin",
            unit: "mg/dL",
            refMin: 0.1,
            refMax: 1.2,
            refText: "0.1 – 1.2 mg/dL",
            critLow: null,
            critHigh: 10.0
        }
    }
};

// Clearly labeled synthetic demonstration data (never presented as real patient records)
function createSyntheticDemoStore() {
    return {
        demoActive: true,
        monitoring: {
            glucose: [
                { id: "demo-g1", date: "2026-10-01", value: 118, note: "Synthetic Demo — Fasting Lab", sourceType: "demo" },
                { id: "demo-g2", date: "2026-10-15", value: 112, note: "Synthetic Demo — Fasting Lab", sourceType: "demo" },
                { id: "demo-g3", date: "2026-11-01", value: 104, note: "Synthetic Demo — Morning Glucometer", sourceType: "demo" },
                { id: "demo-g4", date: "2026-11-18", value: 96, note: "Synthetic Demo — Fasting Lab", sourceType: "demo" },
                { id: "demo-g5", date: "2026-12-05", value: 93, note: "Synthetic Demo — Outpatient Panel", sourceType: "demo" }
            ],
            glucose_pp: [
                { id: "demo-gpp1", date: "2026-10-01", value: 158, note: "Synthetic Demo — 2-hr Post-Prandial", sourceType: "demo" },
                { id: "demo-gpp2", date: "2026-11-01", value: 144, note: "Synthetic Demo — 2-hr Post-Prandial", sourceType: "demo" },
                { id: "demo-gpp3", date: "2026-12-05", value: 132, note: "Synthetic Demo — 2-hr Post-Prandial", sourceType: "demo" }
            ],
            hba1c: [
                { id: "demo-a1", date: "2026-06-15", value: 6.4, note: "Synthetic Demo — Baseline HbA1c", sourceType: "demo" },
                { id: "demo-a2", date: "2026-09-15", value: 6.0, note: "Synthetic Demo — 3-Month Follow-Up", sourceType: "demo" },
                { id: "demo-a3", date: "2026-12-05", value: 5.6, note: "Synthetic Demo — Quarterly Lab", sourceType: "demo" }
            ],
            hemoglobin: [
                { id: "demo-h1", date: "2026-10-10", value: 11.4, note: "Synthetic Demo — CBC Panel", sourceType: "demo" },
                { id: "demo-h2", date: "2026-11-10", value: 12.2, note: "Synthetic Demo — CBC Panel", sourceType: "demo" },
                { id: "demo-h3", date: "2026-12-05", value: 12.9, note: "Synthetic Demo — CBC Panel", sourceType: "demo" }
            ],
            systolic_bp: [
                { id: "demo-bp1", date: "2026-10-05", value: 136, note: "Synthetic Demo — Outpatient BP", sourceType: "demo" },
                { id: "demo-bp2", date: "2026-11-05", value: 128, note: "Synthetic Demo — Outpatient BP", sourceType: "demo" },
                { id: "demo-bp3", date: "2026-12-05", value: 118, note: "Synthetic Demo — Outpatient BP", sourceType: "demo" }
            ],
            spo2: [
                { id: "demo-sp1", date: "2026-11-28", value: 93, note: "Synthetic Demo — Pulse Oximetry", sourceType: "demo" },
                { id: "demo-sp2", date: "2026-12-02", value: 96, note: "Synthetic Demo — Pulse Oximetry", sourceType: "demo" },
                { id: "demo-sp3", date: "2026-12-05", value: 98, note: "Synthetic Demo — Pulse Oximetry", sourceType: "demo" }
            ]
        },
        followup: {
            platelets: [
                { id: "demo-p1", date: "2026-11-28", value: 92000, testInfo: "Synthetic Demo — CBC Day 3", sourceType: "demo" },
                { id: "demo-p2", date: "2026-11-30", value: 118000, testInfo: "Synthetic Demo — CBC Day 5", sourceType: "demo" },
                { id: "demo-p3", date: "2026-12-02", value: 158000, testInfo: "Synthetic Demo — CBC Day 7", sourceType: "demo" },
                { id: "demo-p4", date: "2026-12-06", value: 205000, testInfo: "Synthetic Demo — Outpatient Follow-Up", sourceType: "demo" }
            ],
            crp: [
                { id: "demo-c1", date: "2026-11-28", value: 42, testInfo: "Synthetic Demo — Acute CRP", sourceType: "demo" },
                { id: "demo-c2", date: "2026-12-02", value: 19, testInfo: "Synthetic Demo — Repeat CRP", sourceType: "demo" },
                { id: "demo-c3", date: "2026-12-06", value: 8, testInfo: "Synthetic Demo — Follow-Up CRP", sourceType: "demo" }
            ]
        },
        comparison: {
            kidney: [
                { id: "demo-k1", date: "2026-10-05", valA: 1.45, valB: 46, note: "Synthetic Demo — Renal Panel 1", sourceType: "demo" },
                { id: "demo-k2", date: "2026-10-25", valA: 1.32, valB: 41, note: "Synthetic Demo — Renal Panel 2", sourceType: "demo" },
                { id: "demo-k3", date: "2026-11-15", valA: 1.18, valB: 35, note: "Synthetic Demo — Renal Panel 3", sourceType: "demo" },
                { id: "demo-k4", date: "2026-12-05", valA: 1.08, valB: 30, note: "Synthetic Demo — Renal Panel 4", sourceType: "demo" }
            ],
            hepatic: [
                { id: "demo-l1", date: "2026-10-05", valA: 68, valB: 1.4, note: "Synthetic Demo — LFT 1", sourceType: "demo" },
                { id: "demo-l2", date: "2026-11-05", valA: 49, valB: 1.1, note: "Synthetic Demo — LFT 2", sourceType: "demo" },
                { id: "demo-l3", date: "2026-12-05", valA: 36, valB: 0.9, note: "Synthetic Demo — LFT 3", sourceType: "demo" }
            ]
        }
    };
}

function getAnalyticsSession() {
    try {
        const s = JSON.parse(localStorage.getItem('geno_user_session') || 'null');
        return (s && s.isLoggedIn && s.email) ? s : null;
    } catch (e) {
        return null;
    }
}

function getAnalyticsStorageKey() {
    const sess = getAnalyticsSession();
    if (!sess) return null;
    return `geno_health_analytics_${sess.email.toLowerCase()}`;
}

function loadAnalyticsStore() {
    const key = getAnalyticsStorageKey();
    if (!key) return null;
    try {
        const raw = localStorage.getItem(key);
        if (!raw) {
            const init = createSyntheticDemoStore();
            localStorage.setItem(key, JSON.stringify(init));
            return init;
        }
        const parsed = JSON.parse(raw);
        if (!parsed.monitoring) parsed.monitoring = {};
        if (!parsed.followup) parsed.followup = {};
        if (!parsed.comparison) parsed.comparison = {};
        return parsed;
    } catch (e) {
        return createSyntheticDemoStore();
    }
}

function saveAnalyticsStore(store) {
    const key = getAnalyticsStorageKey();
    if (!key) return;
    localStorage.setItem(key, JSON.stringify(store));
    syncAnalyticsToFirebase(store);
}

function syncAnalyticsToFirebase(store) {
    // Backward-compatible optional Firebase hook (no hardcoded keys; only runs if host initialized Firebase)
    try {
        const sess = getAnalyticsSession();
        if (sess && typeof window !== 'undefined' && window.firebase && typeof window.firebase.firestore === 'function') {
            const db = window.firebase.firestore();
            db.collection('patient_analytics').doc(sess.email.toLowerCase()).set({
                updatedAt: new Date().toISOString(),
                monitoring: store.monitoring,
                followup: store.followup,
                comparison: store.comparison
            }, { merge: true }).catch(() => {});
        }
    } catch (e) {}
}

function interpretLabValue(value, def) {
    if (typeof value !== 'number' || Number.isNaN(value) || !def) {
        return { label: "Unknown", cls: "ha-interp-normal", color: "#94a3b8" };
    }
    if ((def.critLow !== null && def.critLow !== undefined && value < def.critLow) ||
        (def.critHigh !== null && def.critHigh !== undefined && value >= def.critHigh)) {
        return { label: "Critical", cls: "ha-interp-critical", color: "#ef4444" };
    }
    if (value < def.refMin) {
        return { label: "Low", cls: "ha-interp-low", color: "#f59e0b" };
    }
    if (value > def.refMax) {
        return { label: "High", cls: "ha-interp-high", color: "#f59e0b" };
    }
    return { label: "Within range", cls: "ha-interp-normal", color: "#22d3ee" };
}

function formatNumberDisplay(val) {
    if (typeof val !== 'number' || Number.isNaN(val)) return '—';
    return Math.abs(val) >= 1000 ? val.toLocaleString('en-US') : Number.isInteger(val) ? String(val) : val.toFixed(2);
}

// ==========================================================================
// INTERACTIVE SVG LINE GRAPH RENDERER + OFFSCREEN CANVAS EXPORT (FOR PNG/PDF)
// ==========================================================================
function buildInteractiveLineChartSVG(svgId, points, def, options = {}) {
    const W = options.width || 720;
    const H = options.height || 260;
    const padL = 64, padR = 26, padT = 24, padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    if (!points || points.length === 0) {
        return `<svg id="${svgId}" viewBox="0 0 ${W} ${H}" class="ha-svg-chart" role="img" aria-label="${def.label} Chart">
            <rect x="0" y="0" width="${W}" height="${H}" fill="#0b192c" rx="8"/>
            <text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="#94a3b8" font-size="13" font-family="Inter, sans-serif">No measurements recorded for this filter. Add a measurement below.</text>
        </svg>`;
    }

    const sorted = [...points].sort((a, b) => a.date.localeCompare(b.date));
    const vals = sorted.map(p => p.value);
    let yMin = Math.min(...vals, def.refMin);
    let yMax = Math.max(...vals, def.refMax);
    const span = yMax - yMin || Math.max(Math.abs(yMax) * 0.2, 10);
    yMin = Math.max(0, yMin - span * 0.15);
    yMax = yMax + span * 0.15;

    const toX = (idx) => sorted.length === 1 ? padL + plotW / 2 : padL + (idx / (sorted.length - 1)) * plotW;
    const toY = (v) => padT + plotH - ((v - yMin) / (yMax - yMin || 1)) * plotH;

    // Reference band coordinates
    const refTopY = Math.max(padT, Math.min(padT + plotH, toY(def.refMax)));
    const refBotY = Math.max(padT, Math.min(padT + plotH, toY(def.refMin)));
    const refH = Math.max(0, refBotY - refTopY);

    // Horizontal grid lines (5 ticks)
    let gridSvg = '';
    for (let t = 0; t <= 4; t++) {
        const tickVal = yMin + (t / 4) * (yMax - yMin);
        const ty = toY(tickVal);
        gridSvg += `<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${W - padR}" y2="${ty.toFixed(1)}" stroke="rgba(148,163,184,0.18)" stroke-dasharray="3,3"/>`;
        gridSvg += `<text x="${padL - 8}" y="${(ty + 4).toFixed(1)}" text-anchor="end" fill="#94a3b8" font-size="10.5" font-family="JetBrains Mono, monospace">${formatNumberDisplay(Math.round(tickVal * 100) / 100)}</text>`;
    }

    // X-axis date labels (limit clutter if many points)
    const step = sorted.length > 8 ? Math.ceil(sorted.length / 6) : 1;
    let xLabelsSvg = '';
    sorted.forEach((p, idx) => {
        if (idx % step === 0 || idx === sorted.length - 1) {
            const x = toX(idx);
            xLabelsSvg += `<text x="${x.toFixed(1)}" y="${H - 14}" text-anchor="middle" fill="#cbd5e1" font-size="10.5" font-family="JetBrains Mono, monospace">${p.date}</text>`;
        }
    });

    const polyPoints = sorted.map((p, idx) => `${toX(idx).toFixed(1)},${toY(p.value).toFixed(1)}`).join(' ');
    const circlesSvg = sorted.map((p, idx) => {
        const cx = toX(idx).toFixed(1);
        const cy = toY(p.value).toFixed(1);
        const interp = interpretLabValue(p.value, def);
        const safeNote = String(p.note || p.testInfo || '').replace(/"/g, '&quot;');
        const badgeTag = p.sourceType === 'demo' ? 'Synthetic Demo' : 'User Entry';
        return `<circle class="ha-chart-point" cx="${cx}" cy="${cy}" r="5.5" fill="${interp.color}" stroke="#0b192c" stroke-width="2"
            data-date="${p.date}" data-val="${formatNumberDisplay(p.value)}" data-unit="${def.unit}"
            data-label="${def.label}" data-interp="${interp.label}" data-ref="${def.refText}"
            data-note="${safeNote}" data-source="${badgeTag}"
            onmouseenter="showHaTooltip(event, this)" onmousemove="moveHaTooltip(event, this)" onmouseleave="hideHaTooltip(this)"/>`;
    }).join('');

    return `<svg id="${svgId}" viewBox="0 0 ${W} ${H}" class="ha-svg-chart" role="img" aria-label="${def.label} Line Chart">
        <rect x="0" y="0" width="${W}" height="${H}" fill="#0b192c" rx="8"/>
        <rect x="${padL}" y="${refTopY.toFixed(1)}" width="${plotW}" height="${refH.toFixed(1)}" fill="rgba(16, 185, 129, 0.14)"/>
        <line x1="${padL}" y1="${refTopY.toFixed(1)}" x2="${W - padR}" y2="${refTopY.toFixed(1)}" stroke="rgba(16, 185, 129, 0.45)" stroke-dasharray="4,3"/>
        <line x1="${padL}" y1="${refBotY.toFixed(1)}" x2="${W - padR}" y2="${refBotY.toFixed(1)}" stroke="rgba(16, 185, 129, 0.45)" stroke-dasharray="4,3"/>
        ${gridSvg}
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="rgba(148,163,184,0.45)" stroke-width="1.2"/>
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="rgba(148,163,184,0.45)" stroke-width="1.2"/>
        <text x="14" y="${padT + plotH / 2}" transform="rotate(-90 14 ${padT + plotH / 2})" text-anchor="middle" fill="#5eead4" font-size="10.5" font-weight="600" font-family="Inter, sans-serif">${def.unit}</text>
        ${xLabelsSvg}
        ${sorted.length > 1 ? `<polyline fill="none" stroke="#22d3ee" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${polyPoints}"/>` : ''}
        ${circlesSvg}
    </svg>`;
}

function showHaTooltip(evt, circleEl) {
    const frame = circleEl.closest('.ha-chart-frame');
    if (!frame) return;
    let tip = frame.querySelector('.ha-tooltip');
    if (!tip) return;
    const d = circleEl.dataset;
    tip.innerHTML = `
        <div style="font-weight:700; color:#22d3ee; margin-bottom:2px;">${d.label}</div>
        <div><strong>Date:</strong> <span class="mono">${d.date}</span></div>
        <div><strong>Value:</strong> <span class="mono">${d.val} ${d.unit}</span></div>
        <div><strong>Reference:</strong> ${d.ref}</div>
        <div><strong>Status:</strong> ${d.interp}</div>
        ${d.note ? `<div style="color:#94a3b8; margin-top:2px;">${d.note}</div>` : ''}
    `;
    tip.classList.add('visible');
    moveHaTooltip(evt, circleEl);
}

function moveHaTooltip(evt, circleEl) {
    const frame = circleEl.closest('.ha-chart-frame');
    if (!frame) return;
    const tip = frame.querySelector('.ha-tooltip');
    if (!tip) return;
    const rect = frame.getBoundingClientRect();
    const x = Math.min(rect.width - 195, Math.max(8, evt.clientX - rect.left + 12));
    const y = Math.max(8, evt.clientY - rect.top - 72);
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
}

function hideHaTooltip(circleEl) {
    const frame = circleEl.closest('.ha-chart-frame');
    if (!frame) return;
    const tip = frame.querySelector('.ha-tooltip');
    if (tip) tip.classList.remove('visible');
}

// Offscreen HTML5 Canvas renderer for crisp PNG download & jsPDF embedding
function renderMonitoringChartToDataURL(paramKey, fromDate, toDate) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    const canvas = document.createElement('canvas');
    if (!canvas || typeof canvas.getContext !== 'function') return null;

    const store = loadAnalyticsStore();
    if (!store) return null;
    const def = HA_PARAM_DEFS[paramKey] || HA_PARAM_DEFS.glucose;
    let points = (store.monitoring[paramKey] || []).slice();
    if (fromDate) points = points.filter(p => p.date >= fromDate);
    if (toDate) points = points.filter(p => p.date <= toDate);
    points.sort((a, b) => a.date.localeCompare(b.date));
    if (points.length === 0) return null;

    const W = 760, H = 300;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0b192c';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 15px Inter, sans-serif';
    ctx.fillText(`${def.label} (${def.unit}) — Laboratory Reference: ${def.refText}`, 20, 26);

    const padL = 68, padR = 28, padT = 46, padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const vals = points.map(p => p.value);
    let yMin = Math.min(...vals, def.refMin);
    let yMax = Math.max(...vals, def.refMax);
    const span = yMax - yMin || 10;
    yMin = Math.max(0, yMin - span * 0.15);
    yMax = yMax + span * 0.15;

    const toX = (i) => points.length === 1 ? padL + plotW / 2 : padL + (i / (points.length - 1)) * plotW;
    const toY = (v) => padT + plotH - ((v - yMin) / (yMax - yMin || 1)) * plotH;

    // Reference band
    const refTop = Math.max(padT, Math.min(padT + plotH, toY(def.refMax)));
    const refBot = Math.max(padT, Math.min(padT + plotH, toY(def.refMin)));
    ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
    ctx.fillRect(padL, refTop, plotW, Math.max(0, refBot - refTop));

    // Grid & Y labels
    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px monospace';
    for (let t = 0; t <= 4; t++) {
        const tv = yMin + (t / 4) * (yMax - yMin);
        const ty = toY(tv);
        ctx.beginPath();
        ctx.moveTo(padL, ty);
        ctx.lineTo(W - padR, ty);
        ctx.stroke();
        ctx.fillText(String(Math.round(tv * 10) / 10), 14, ty + 4);
    }

    // Trend line
    if (points.length > 1) {
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        points.forEach((p, i) => {
            const x = toX(i), y = toY(p.value);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
    }

    // Data points & X labels
    points.forEach((p, i) => {
        const x = toX(i), y = toY(p.value);
        const interp = interpretLabValue(p.value, def);
        ctx.fillStyle = interp.color;
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(p.date, Math.max(padL, x - 28), H - 16);
    });

    return canvas.toDataURL('image/png');
}

function exportMonitoringChartPNG(paramKeyOverride) {
    const paramKey = paramKeyOverride || (document.getElementById('haMonitorParamSelect') || {}).value || 'glucose';
    const fromDate = (document.getElementById('haMonitorFromDate') || {}).value || '';
    const toDate = (document.getElementById('haMonitorToDate') || {}).value || '';
    const dataUrl = renderMonitoringChartToDataURL(paramKey, fromDate, toDate);
    if (!dataUrl) {
        alert("No measurement points available to export.");
        return;
    }
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `GenoPredict_${paramKey}_Parameter_Trend.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

// ==========================================================================
// FEATURE 1: PATIENT PARAMETER MONITORING RENDERER & HANDLERS
// ==========================================================================
function renderPatientParameterMonitoring() {
    const mount = document.getElementById('haParamMonitoringMount');
    if (!mount) return;
    const store = loadAnalyticsStore();
    if (!store) return;

    const paramKey = (document.getElementById('haMonitorParamSelect') || {}).value || 'glucose';
    const fromDate = (document.getElementById('haMonitorFromDate') || {}).value || '';
    const toDate = (document.getElementById('haMonitorToDate') || {}).value || '';
    const def = HA_PARAM_DEFS[paramKey] || HA_PARAM_DEFS.glucose;

    let rows = (store.monitoring[paramKey] || []).slice();
    if (fromDate) rows = rows.filter(r => r.date >= fromDate);
    if (toDate) rows = rows.filter(r => r.date <= toDate);
    rows.sort((a, b) => a.date.localeCompare(b.date));

    const hasDemo = rows.some(r => r.sourceType === 'demo');
    const chartSvg = buildInteractiveLineChartSVG('haMonitorSvg', rows, def);

    const paramOptions = Object.keys(HA_PARAM_DEFS).map(k =>
        `<option value="${k}" ${k === paramKey ? 'selected' : ''}>${HA_PARAM_DEFS[k].label} (${HA_PARAM_DEFS[k].unit})</option>`
    ).join('');

    const tableRows = rows.length === 0
        ? `<tr><td colspan="7" style="text-align:center; padding:18px; color:var(--text-muted);">No measurements found in this date range.</td></tr>`
        : rows.map(r => {
            const interp = interpretLabValue(r.value, def);
            const srcBadge = r.sourceType === 'demo'
                ? `<span class="ha-demo-pill">Synthetic Demo</span>`
                : `<span class="badge badge-teal">User Entry</span>`;
            return `<tr>
                <td><strong>${def.label}</strong></td>
                <td class="mono">${formatNumberDisplay(r.value)}</td>
                <td>${def.unit}</td>
                <td class="mono">${def.refText}</td>
                <td class="mono">${r.date}</td>
                <td><span class="ha-interp ${interp.cls}">${interp.label}</span></td>
                <td>
                    ${srcBadge}
                    <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">${r.note || ''}</div>
                    ${r.sourceType !== 'demo' ? `<button type="button" class="btn btn-secondary btn-sm" style="margin-top:4px;" onclick="deleteMonitoringEntry('${paramKey}','${r.id}')">Remove</button>` : ''}
                </td>
            </tr>`;
        }).join('');

    mount.innerHTML = `
        <div class="panel-header">
            <div>
                <div class="panel-eyebrow">Analytics Module 1</div>
                <h2 class="panel-title">Patient Parameter Monitoring</h2>
                <p class="panel-subtitle">Interactive longitudinal laboratory parameter trend graph with laboratory reference interval and date filtering.</p>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn btn-secondary btn-sm" onclick="exportMonitoringChartPNG()">Download Graph PNG</button>
                <button type="button" class="btn btn-primary btn-sm" onclick="downloadPDFReport()">Download PDF Report (with Graph)</button>
            </div>
        </div>

        <div class="ha-demo-banner">
            <div>
                <span class="ha-demo-pill">${hasDemo ? 'Synthetic Demonstration Data Active' : 'User-Entered Data Mode'}</span>
                <span style="margin-left:8px;">Sample trend curves are clearly labeled synthetic demonstration entries. Add your own measurements below or clear demo entries anytime.</span>
            </div>
            <div style="display:flex; gap:8px;">
                <button type="button" class="btn btn-secondary btn-sm" onclick="toggleAnalyticsDemoData(false)">Clear Demo Data</button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="toggleAnalyticsDemoData(true)">Restore Demo Data</button>
            </div>
        </div>

        <div class="ha-controls-bar">
            <div class="ha-control-group">
                <label for="haMonitorParamSelect">Laboratory Parameter</label>
                <select id="haMonitorParamSelect" onchange="renderPatientParameterMonitoring(); syncResultAnalyticsParam(this.value);">
                    ${paramOptions}
                </select>
            </div>
            <div class="ha-control-group">
                <label for="haMonitorFromDate">From Date</label>
                <input type="date" id="haMonitorFromDate" value="${fromDate}" onchange="renderPatientParameterMonitoring()">
            </div>
            <div class="ha-control-group">
                <label for="haMonitorToDate">To Date</label>
                <input type="date" id="haMonitorToDate" value="${toDate}" onchange="renderPatientParameterMonitoring()">
            </div>
            <button type="button" class="btn btn-secondary btn-sm" onclick="resetMonitoringDateFilter()">Reset Dates</button>
        </div>

        <div class="ha-chart-frame">
            <div class="ha-chart-header">
                <div class="ha-chart-title">${def.label} (${def.unit}) — Reference Interval: ${def.refText}</div>
                <div class="ha-chart-legend">
                    <span class="ha-legend-item"><span class="ha-legend-swatch" style="background:rgba(16,185,129,0.35);"></span>Ref Interval</span>
                    <span class="ha-legend-item"><span class="ha-legend-swatch" style="background:#22d3ee;"></span>Within Range</span>
                    <span class="ha-legend-item"><span class="ha-legend-swatch" style="background:#f59e0b;"></span>Low / High</span>
                    <span class="ha-legend-item"><span class="ha-legend-swatch" style="background:#ef4444;"></span>Critical</span>
                </div>
            </div>
            <div class="ha-svg-wrap">${chartSvg}</div>
            <div class="ha-tooltip"></div>
        </div>

        <form class="ha-entry-form" onsubmit="addMonitoringMeasurement(event)">
            <div class="input-group">
                <label>Test Date</label>
                <input type="date" id="haNewMonDate" value="${new Date().toISOString().slice(0, 10)}" required>
            </div>
            <div class="input-group">
                <label>Measured Value (${def.unit})</label>
                <input type="number" step="0.01" id="haNewMonValue" placeholder="e.g. 95" required>
            </div>
            <div class="input-group">
                <label>Test / Lab Note</label>
                <input type="text" id="haNewMonNote" placeholder="e.g. Fasting Venous Lab">
            </div>
            <button type="submit" class="btn btn-primary">Add Measurement</button>
        </form>

        <div class="db-table-wrap">
            <table class="db-table">
                <thead>
                    <tr>
                        <th>Parameter Name</th>
                        <th>Measured Value</th>
                        <th>Unit</th>
                        <th>Reference Interval</th>
                        <th>Test Date</th>
                        <th>Interpretation</th>
                        <th>Source & Notes</th>
                    </tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>
        </div>
    `;
}

function resetMonitoringDateFilter() {
    const f = document.getElementById('haMonitorFromDate');
    const t = document.getElementById('haMonitorToDate');
    if (f) f.value = '';
    if (t) t.value = '';
    renderPatientParameterMonitoring();
}

function addMonitoringMeasurement(e) {
    if (e) e.preventDefault();
    const store = loadAnalyticsStore();
    if (!store) return;
    const paramKey = (document.getElementById('haMonitorParamSelect') || {}).value || 'glucose';
    const date = (document.getElementById('haNewMonDate') || {}).value;
    const val = parseFloat((document.getElementById('haNewMonValue') || {}).value);
    const note = ((document.getElementById('haNewMonNote') || {}).value || '').trim() || 'User-entered laboratory record';
    if (!date || Number.isNaN(val)) return;

    if (!store.monitoring[paramKey]) store.monitoring[paramKey] = [];
    store.monitoring[paramKey].push({
        id: 'usr-' + Date.now(),
        date,
        value: val,
        note,
        sourceType: 'user'
    });
    saveAnalyticsStore(store);
    renderPatientParameterMonitoring();
    renderResultAnalyticsAddon();
}

function deleteMonitoringEntry(paramKey, id) {
    const store = loadAnalyticsStore();
    if (!store || !store.monitoring[paramKey]) return;
    store.monitoring[paramKey] = store.monitoring[paramKey].filter(r => r.id !== id);
    saveAnalyticsStore(store);
    renderPatientParameterMonitoring();
    renderResultAnalyticsAddon();
}

function toggleAnalyticsDemoData(enable) {
    const store = loadAnalyticsStore();
    if (!store) return;
    const freshDemo = createSyntheticDemoStore();

    if (enable) {
        // Merge demo records back without deleting user entries
        ['monitoring', 'followup', 'comparison'].forEach(section => {
            Object.keys(freshDemo[section]).forEach(k => {
                const existingUser = (store[section][k] || []).filter(item => item.sourceType !== 'demo');
                store[section][k] = [...freshDemo[section][k], ...existingUser];
            });
        });
        store.demoActive = true;
    } else {
        ['monitoring', 'followup', 'comparison'].forEach(section => {
            Object.keys(store[section]).forEach(k => {
                store[section][k] = (store[section][k] || []).filter(item => item.sourceType !== 'demo');
            });
        });
        store.demoActive = false;
    }
    saveAnalyticsStore(store);
    renderAllHealthAnalytics();
}

// ==========================================================================
// FEATURE 2: RECOVERY & FOLLOW-UP GRAPH
// ==========================================================================
function computeFollowUpMetrics(entries) {
    if (!entries || entries.length === 0) {
        return { previous: null, latest: null, absChange: null, pctChange: null, direction: "Insufficient Data" };
    }
    const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
    const latest = sorted[sorted.length - 1];
    if (sorted.length === 1) {
        return { previous: null, latest, absChange: null, pctChange: null, direction: "Single Measurement Only" };
    }
    const previous = sorted[sorted.length - 2];
    const absChange = latest.value - previous.value;
    const pctChange = previous.value !== 0 ? (absChange / previous.value) * 100 : null;
    let direction = "Stable";
    if (pctChange !== null) {
        if (pctChange > 2) direction = "Increasing";
        else if (pctChange < -2) direction = "Decreasing";
    }
    return { previous, latest, absChange, pctChange, direction };
}

function renderRecoveryFollowUp() {
    const mount = document.getElementById('haRecoveryMount');
    if (!mount) return;
    const store = loadAnalyticsStore();
    if (!store) return;

    const fKey = (document.getElementById('haFollowUpParamSelect') || {}).value || 'platelets';
    const def = HA_FOLLOWUP_DEFS[fKey] || HA_FOLLOWUP_DEFS.platelets;
    const rows = (store.followup[fKey] || []).slice().sort((a, b) => a.date.localeCompare(b.date));
    const stats = computeFollowUpMetrics(rows);

    const chartSvg = buildInteractiveLineChartSVG('haFollowUpSvg', rows.map(r => ({ ...r, note: r.testInfo })), def);
    const paramOpts = Object.keys(HA_FOLLOWUP_DEFS).map(k =>
        `<option value="${k}" ${k === fKey ? 'selected' : ''}>${HA_FOLLOWUP_DEFS[k].label} (${HA_FOLLOWUP_DEFS[k].unit})</option>`
    ).join('');

    const absStr = stats.absChange === null ? 'N/A' : `${stats.absChange >= 0 ? '+' : ''}${formatNumberDisplay(stats.absChange)} ${def.unit}`;
    const pctStr = stats.pctChange === null ? 'N/A' : `${stats.pctChange >= 0 ? '+' : ''}${stats.pctChange.toFixed(1)}%`;

    mount.innerHTML = `
        <div class="panel-header">
            <div>
                <div class="panel-eyebrow">Analytics Module 2</div>
                <h2 class="panel-title">Recovery & Follow-Up Graph</h2>
                <p class="panel-subtitle">Longitudinal follow-up tracking (e.g., Platelet count monitoring) showing interval deltas and directional trend.</p>
            </div>
        </div>

        <div class="ha-caution-box">
            <strong>Clinical Safeguard:</strong>
            <span>An improving or rising single measurement does <strong>not</strong> automatically indicate clinical recovery. Do not interpret single-parameter changes as confirmed recovery without comprehensive clinical assessment.</span>
        </div>

        <div class="ha-controls-bar">
            <div class="ha-control-group">
                <label for="haFollowUpParamSelect">Follow-Up Parameter</label>
                <select id="haFollowUpParamSelect" onchange="renderRecoveryFollowUp()">
                    ${paramOpts}
                </select>
            </div>
        </div>

        <div class="ha-metrics-grid">
            <div class="ha-metric-card">
                <div class="ha-metric-label">Previous Measurement</div>
                <div class="ha-metric-val">${stats.previous ? `${formatNumberDisplay(stats.previous.value)} ${def.unit}` : 'N/A'}</div>
                <div class="ha-metric-sub">${stats.previous ? stats.previous.date : 'Need 2+ records'}</div>
            </div>
            <div class="ha-metric-card">
                <div class="ha-metric-label">Latest Measurement</div>
                <div class="ha-metric-val">${stats.latest ? `${formatNumberDisplay(stats.latest.value)} ${def.unit}` : 'N/A'}</div>
                <div class="ha-metric-sub">${stats.latest ? `${stats.latest.date} • ${stats.latest.testInfo}` : 'No records'}</div>
            </div>
            <div class="ha-metric-card">
                <div class="ha-metric-label">Absolute Change</div>
                <div class="ha-metric-val">${absStr}</div>
                <div class="ha-metric-sub">Latest vs. Previous</div>
            </div>
            <div class="ha-metric-card">
                <div class="ha-metric-label">Percentage Change</div>
                <div class="ha-metric-val">${pctStr}</div>
                <div class="ha-metric-sub">Relative Interval Delta</div>
            </div>
            <div class="ha-metric-card">
                <div class="ha-metric-label">Trend Direction</div>
                <div class="ha-metric-val" style="color:var(--accent-cyan);">${stats.direction}</div>
                <div class="ha-metric-sub">±2% Stability Band</div>
            </div>
        </div>

        <div class="ha-chart-frame">
            <div class="ha-chart-header">
                <div class="ha-chart-title">${def.label} Follow-Up Trend (${def.unit}) — Ref: ${def.refText}</div>
            </div>
            <div class="ha-svg-wrap">${chartSvg}</div>
            <div class="ha-tooltip"></div>
        </div>

        <form class="ha-entry-form" onsubmit="addFollowUpMeasurement(event)">
            <div class="input-group">
                <label>Follow-Up Date</label>
                <input type="date" id="haFollowDate" value="${new Date().toISOString().slice(0, 10)}" required>
            </div>
            <div class="input-group">
                <label>Measured Value (${def.unit})</label>
                <input type="number" step="0.01" id="haFollowValue" placeholder="e.g. 220000" required>
            </div>
            <div class="input-group">
                <label>Test Information</label>
                <input type="text" id="haFollowInfo" placeholder="e.g. Repeat CBC Follow-Up" required>
            </div>
            <button type="submit" class="btn btn-primary">Add Follow-Up</button>
        </form>
    `;
}

function addFollowUpMeasurement(e) {
    if (e) e.preventDefault();
    const store = loadAnalyticsStore();
    if (!store) return;
    const fKey = (document.getElementById('haFollowUpParamSelect') || {}).value || 'platelets';
    const date = (document.getElementById('haFollowDate') || {}).value;
    const val = parseFloat((document.getElementById('haFollowValue') || {}).value);
    const testInfo = ((document.getElementById('haFollowInfo') || {}).value || '').trim() || 'Follow-Up Measurement';
    if (!date || Number.isNaN(val)) return;

    if (!store.followup[fKey]) store.followup[fKey] = [];
    store.followup[fKey].push({
        id: 'fol-' + Date.now(),
        date,
        value: val,
        testInfo,
        sourceType: 'user'
    });
    saveAnalyticsStore(store);
    renderRecoveryFollowUp();
}

// ==========================================================================
// FEATURE 3: MULTI-PARAMETER COMPARISON (KIDNEY FUNCTION & INDEPENDENT SCALES)
// ==========================================================================
function renderMultiParameterComparison() {
    const mount = document.getElementById('haMultiComparisonMount');
    if (!mount) return;
    const store = loadAnalyticsStore();
    if (!store) return;

    const panelKey = (document.getElementById('haComparePanelSelect') || {}).value || 'kidney';
    const panel = HA_COMPARISON_PANELS[panelKey] || HA_COMPARISON_PANELS.kidney;
    const rows = (store.comparison[panelKey] || []).slice().sort((a, b) => a.date.localeCompare(b.date));

    const pointsA = rows.map(r => ({ date: r.date, value: r.valA, note: r.note, sourceType: r.sourceType }));
    const pointsB = rows.map(r => ({ date: r.date, value: r.valB, note: r.note, sourceType: r.sourceType }));

    const svgA = buildInteractiveLineChartSVG('haCompareSvgA', pointsA, panel.paramA, { width: 520, height: 230 });
    const svgB = buildInteractiveLineChartSVG('haCompareSvgB', pointsB, panel.paramB, { width: 520, height: 230 });

    const statsA = computeFollowUpMetrics(pointsA);
    const statsB = computeFollowUpMetrics(pointsB);

    const panelOpts = Object.keys(HA_COMPARISON_PANELS).map(k =>
        `<option value="${k}" ${k === panelKey ? 'selected' : ''}>${HA_COMPARISON_PANELS[k].title}</option>`
    ).join('');

    const tableRows = rows.length === 0
        ? `<tr><td colspan="5" style="text-align:center; padding:18px; color:var(--text-muted);">No paired comparison records available.</td></tr>`
        : rows.map(r => {
            const intA = interpretLabValue(r.valA, panel.paramA);
            const intB = interpretLabValue(r.valB, panel.paramB);
            return `<tr>
                <td class="mono">${r.date}</td>
                <td>
                    <span class="mono"><strong>${formatNumberDisplay(r.valA)}</strong> ${panel.paramA.unit}</span>
                    <span class="ha-interp ${intA.cls}" style="margin-left:6px;">${intA.label}</span>
                    <div style="font-size:11px; color:var(--text-muted);">Ref: ${panel.paramA.refText}</div>
                </td>
                <td>
                    <span class="mono"><strong>${formatNumberDisplay(r.valB)}</strong> ${panel.paramB.unit}</span>
                    <span class="ha-interp ${intB.cls}" style="margin-left:6px;">${intB.label}</span>
                    <div style="font-size:11px; color:var(--text-muted);">Ref: ${panel.paramB.refText}</div>
                </td>
                <td>
                    ${r.sourceType === 'demo' ? '<span class="ha-demo-pill">Synthetic Demo</span>' : '<span class="badge badge-teal">User Entry</span>'}
                    <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">${r.note || ''}</div>
                </td>
                <td>${r.sourceType !== 'demo' ? `<button type="button" class="btn btn-secondary btn-sm" onclick="deleteComparisonEntry('${panelKey}','${r.id}')">Remove</button>` : '—'}</td>
            </tr>`;
        }).join('');

    mount.innerHTML = `
        <div class="panel-header">
            <div>
                <div class="panel-eyebrow">Analytics Module 3</div>
                <h2 class="panel-title">Multi-Parameter Comparison</h2>
                <p class="panel-subtitle">Separate, individually scaled charts preventing unrelated Y-axis distortion (Default: Kidney Function — Creatinine & Urea).</p>
            </div>
        </div>

        <div class="ha-controls-bar">
            <div class="ha-control-group">
                <label for="haComparePanelSelect">Comparison Panel</label>
                <select id="haComparePanelSelect" onchange="renderMultiParameterComparison()">
                    ${panelOpts}
                </select>
            </div>
        </div>

        <div class="ha-metrics-grid">
            <div class="ha-metric-card">
                <div class="ha-metric-label">${panel.paramA.label} (Prev → Latest)</div>
                <div class="ha-metric-val">${statsA.previous ? formatNumberDisplay(statsA.previous.value) : '—'} → ${statsA.latest ? formatNumberDisplay(statsA.latest.value) : '—'} ${panel.paramA.unit}</div>
                <div class="ha-metric-sub">Trend: <strong>${statsA.direction}</strong> | Ref: ${panel.paramA.refText}</div>
            </div>
            <div class="ha-metric-card">
                <div class="ha-metric-label">${panel.paramB.label} (Prev → Latest)</div>
                <div class="ha-metric-val">${statsB.previous ? formatNumberDisplay(statsB.previous.value) : '—'} → ${statsB.latest ? formatNumberDisplay(statsB.latest.value) : '—'} ${panel.paramB.unit}</div>
                <div class="ha-metric-sub">Trend: <strong>${statsB.direction}</strong> | Ref: ${panel.paramB.refText}</div>
            </div>
        </div>

        <div class="ha-comparison-grid">
            <div class="ha-chart-frame" style="margin-bottom:0;">
                <div class="ha-chart-header">
                    <div class="ha-chart-title">${panel.paramA.label} (${panel.paramA.unit})</div>
                    <span style="font-size:11px; color:#5eead4;">Ref: ${panel.paramA.refText}</span>
                </div>
                <div class="ha-svg-wrap">${svgA}</div>
                <div class="ha-tooltip"></div>
            </div>

            <div class="ha-chart-frame" style="margin-bottom:0;">
                <div class="ha-chart-header">
                    <div class="ha-chart-title">${panel.paramB.label} (${panel.paramB.unit})</div>
                    <span style="font-size:11px; color:#5eead4;">Ref: ${panel.paramB.refText}</span>
                </div>
                <div class="ha-svg-wrap">${svgB}</div>
                <div class="ha-tooltip"></div>
            </div>
        </div>

        <form class="ha-entry-form" onsubmit="addComparisonMeasurement(event)">
            <div class="input-group">
                <label>Test Date</label>
                <input type="date" id="haCmpDate" value="${new Date().toISOString().slice(0, 10)}" required>
            </div>
            <div class="input-group">
                <label>${panel.paramA.label} (${panel.paramA.unit})</label>
                <input type="number" step="0.01" id="haCmpValA" required>
            </div>
            <div class="input-group">
                <label>${panel.paramB.label} (${panel.paramB.unit})</label>
                <input type="number" step="0.01" id="haCmpValB" required>
            </div>
            <div class="input-group">
                <label>Panel / Lab Note</label>
                <input type="text" id="haCmpNote" placeholder="e.g. Serum Renal Panel">
            </div>
            <button type="submit" class="btn btn-primary">Add Paired Entry</button>
        </form>

        <div class="db-table-wrap">
            <table class="db-table">
                <thead>
                    <tr>
                        <th>Test Date</th>
                        <th>${panel.paramA.label}</th>
                        <th>${panel.paramB.label}</th>
                        <th>Source & Notes</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>
        </div>
    `;
}

function addComparisonMeasurement(e) {
    if (e) e.preventDefault();
    const store = loadAnalyticsStore();
    if (!store) return;
    const panelKey = (document.getElementById('haComparePanelSelect') || {}).value || 'kidney';
    const date = (document.getElementById('haCmpDate') || {}).value;
    const valA = parseFloat((document.getElementById('haCmpValA') || {}).value);
    const valB = parseFloat((document.getElementById('haCmpValB') || {}).value);
    const note = ((document.getElementById('haCmpNote') || {}).value || '').trim() || 'Paired Laboratory Panel';
    if (!date || Number.isNaN(valA) || Number.isNaN(valB)) return;

    if (!store.comparison[panelKey]) store.comparison[panelKey] = [];
    store.comparison[panelKey].push({
        id: 'cmp-' + Date.now(),
        date,
        valA,
        valB,
        note,
        sourceType: 'user'
    });
    saveAnalyticsStore(store);
    renderMultiParameterComparison();
}

function deleteComparisonEntry(panelKey, id) {
    const store = loadAnalyticsStore();
    if (!store || !store.comparison[panelKey]) return;
    store.comparison[panelKey] = store.comparison[panelKey].filter(r => r.id !== id);
    saveAnalyticsStore(store);
    renderMultiParameterComparison();
}

// ==========================================================================
// RESULT PAGE GRAPH SNAPSHOT + SEPARATE NCBI / WHO / PHARMA INFO CARD
// ==========================================================================
function getRecommendedParamForDisorder(disorderKey) {
    if (disorderKey === 'diabetes') return 'glucose';
    if (disorderKey === 'cad') return 'systolic_bp';
    if (disorderKey === 'pneumonia' || disorderKey === 'covid19') return 'spo2';
    if (disorderKey === 'tb' || disorderKey === 'sickle_cell' || disorderKey === 'thalassemia' || disorderKey === 'malaria') return 'hemoglobin';
    return 'glucose';
}

function syncResultAnalyticsParam(val) {
    const sel = document.getElementById('haResultParamSelect');
    if (sel && HA_PARAM_DEFS[val]) {
        sel.value = val;
        renderResultAnalyticsAddon();
    }
}

function renderResultAnalyticsAddon(disorderKey) {
    const mount = document.getElementById('resultAnalyticsMount');
    if (!mount) return;
    const store = loadAnalyticsStore();
    if (!store) return;

    const currentSel = document.getElementById('haResultParamSelect');
    const paramKey = currentSel
        ? currentSel.value
        : getRecommendedParamForDisorder(disorderKey || selectedDisorder);
    const def = HA_PARAM_DEFS[paramKey] || HA_PARAM_DEFS.glucose;
    const rows = (store.monitoring[paramKey] || []).slice().sort((a, b) => a.date.localeCompare(b.date));
    const svg = buildInteractiveLineChartSVG('haResultMonitorSvg', rows, def, { width: 680, height: 220 });

    const opts = Object.keys(HA_PARAM_DEFS).map(k =>
        `<option value="${k}" ${k === paramKey ? 'selected' : ''}>${HA_PARAM_DEFS[k].label} (${HA_PARAM_DEFS[k].unit})</option>`
    ).join('');

    mount.innerHTML = `
        <div class="ha-result-addon-card">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-bottom:12px;">
                <div>
                    <div class="panel-eyebrow">Patient Parameter Monitoring Snapshot</div>
                    <div style="font-size:15px; font-weight:700; color:var(--text-primary);">Longitudinal Trend Graph (Included in PDF Download)</div>
                </div>
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <select id="haResultParamSelect" class="topbar-control" onchange="renderResultAnalyticsAddon()">${opts}</select>
                    <button type="button" class="btn btn-secondary btn-sm" onclick="exportMonitoringChartPNG(document.getElementById('haResultParamSelect').value)">Download Graph PNG</button>
                </div>
            </div>
            <div class="ha-chart-frame" style="margin-bottom:10px;">
                <div class="ha-chart-header">
                    <div class="ha-chart-title">${def.label} (${def.unit}) — Ref: ${def.refText}</div>
                    <span class="ha-demo-pill">Synthetic Demo / User Records</span>
                </div>
                <div class="ha-svg-wrap">${svg}</div>
                <div class="ha-tooltip"></div>
            </div>
            <label style="display:inline-flex; align-items:center; gap:7px; font-size:12.5px; color:var(--text-secondary); cursor:pointer;">
                <input type="checkbox" id="haIncludeGraphInPdf" checked>
                <span>Embed this parameter monitoring graph inside the downloaded PDF report</span>
            </label>
        </div>
    `;
}

function renderResultExternalInfo(disorderKey) {
    const mount = document.getElementById('resultExternalInfoMount');
    if (!mount) return;
    const d = (typeof disorders !== 'undefined' && disorders[disorderKey]) ? disorders[disorderKey] : { name: "Medical Condition" };
    const query = encodeURIComponent(d.name);

    mount.innerHTML = `
        <div class="ha-external-links-card">
            <div class="panel-eyebrow">External Scientific & Pharmaceutical Information</div>
            <div style="font-size:15px; font-weight:700; color:var(--text-primary);">NCBI, WHO & Pharmaceutical Reference Portals for ${d.name}</div>
            <p style="font-size:12.5px; color:var(--text-muted); margin-top:4px;">Dedicated official biomedical, global health, and medication reference links (opens in a new tab).</p>
            <div class="ha-external-grid">
                <a class="ha-ext-link-tile" href="https://www.ncbi.nlm.nih.gov/search/all/?term=${query}" target="_blank" rel="noopener noreferrer">
                    <span class="ha-ext-badge">NCBI Biomedical Portal</span>
                    <span class="ha-ext-title">NCBI / PubMed & Gene Search</span>
                    <span class="ha-ext-desc">Search peer-reviewed literature, gene records, and clinical summaries for ${d.name}.</span>
                </a>
                <a class="ha-ext-link-tile" href="https://www.who.int/health-topics" target="_blank" rel="noopener noreferrer">
                    <span class="ha-ext-badge">World Health Organization</span>
                    <span class="ha-ext-title">WHO Health Topics & Guidelines</span>
                    <span class="ha-ext-desc">Access global clinical surveillance guidance and WHO fact sheets.</span>
                </a>
                <a class="ha-ext-link-tile" href="https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=${query}" target="_blank" rel="noopener noreferrer">
                    <span class="ha-ext-badge">Pharma & Drug Reference</span>
                    <span class="ha-ext-title">NIH DailyMed / Pharma Drug Info</span>
                    <span class="ha-ext-desc">Review FDA/NIH official drug labeling, contraindications, and pharmacology references.</span>
                </a>
            </div>
        </div>
    `;
}

function scrollToHaSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderAllHealthAnalytics() {
    renderPatientParameterMonitoring();
    renderRecoveryFollowUp();
    renderMultiParameterComparison();
}

window.addEventListener('DOMContentLoaded', () => {
    renderAllHealthAnalytics();
});
