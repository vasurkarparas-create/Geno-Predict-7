/* ==========================================================================
   GENOPREDICT & HEALTH 2.0 — INTERACTIVE HUMAN BODY SYMPTOM SELECTOR
   Addition-only independent component inside #view-symptoms.
   Reuses existing .symptom-cb checkboxes & matchSymptoms() engine.
   ========================================================================== */


/* Localized labels for the body-map workflow. The main site dictionary in
   data-catalog.js already provides translated condition and symptom names. */
const BODYMAP_I18N = {
    en: {
        eyebrow:"Interactive Anatomical Screening", title:"Interactive Human Body Symptom Selector",
        intro:"Step 1: Select anatomical regions on the body. Step 2: Search and select symptoms. Step 3: Send selections to the symptom-matching engine.",
        front:"Front View", back:"Back View", rotate:"3D Rotate", reset:"Reset Regions",
        searchTitle:"Symptom Search & Region Suggestions", allRegions:"All Body Regions",
        searchPlaceholder:"Search symptoms (e.g. headache, fever, chest pain, joint pain, itching)...",
        noMatch:"No symptoms matched this region/search filter. Clear the region filter or try another keyword.",
        selected:"Selected Symptoms", clear:"Clear All", none:"No symptoms selected yet. Choose suggestions above or checkboxes below.",
        context:"Optional Clinical Context (Skippable)", optional:"All fields optional",
        duration:"Duration", severity:"Severity", frequency:"Frequency", onset:"Onset",
        skip:"Skip / Not Specified", associated:"Associated Symptoms / Notes (Optional)",
        notesPlaceholder:"Optional notes (e.g. fever started after travel)",
        emergency:"EMERGENCY WARNING INDICATOR",
        emergencyText:"Potentially serious symptoms or severe intensity selected. Do not delay emergency medical evaluation.",
        summary:"Summary", regions:"anatomical region(s)", symptoms:"symptom(s) active",
        continue:"Continue & Match Conditions", educational:"Educational Screening Only — Not a Diagnosis",
        sourceNote:"Choose Front View for the front anatomy or Back View for the back anatomy."
    },
    hi: {
        eyebrow:"इंटरैक्टिव शारीरिक स्क्रीनिंग", title:"इंटरैक्टिव मानव शरीर लक्षण चयनकर्ता",
        intro:"चरण 1: शरीर के भाग चुनें। चरण 2: लक्षण खोजें और चुनें। चरण 3: चयन को लक्षण-मिलान प्रणाली में भेजें।",
        front:"सामने का दृश्य", back:"पीछे का दृश्य", rotate:"3D घुमाएँ", reset:"भाग रीसेट करें",
        searchTitle:"लक्षण खोजें और शरीर के भाग के सुझाव", allRegions:"शरीर के सभी भाग",
        searchPlaceholder:"लक्षण खोजें (जैसे सिरदर्द, बुखार, सीने में दर्द)...",
        noMatch:"इस भाग या खोज के लिए कोई लक्षण नहीं मिला। फ़िल्टर हटाएँ या दूसरा शब्द खोजें।",
        selected:"चुने गए लक्षण", clear:"सभी हटाएँ", none:"अभी कोई लक्षण नहीं चुना गया। ऊपर दिए सुझाव या नीचे के विकल्प चुनें।",
        context:"वैकल्पिक स्वास्थ्य संदर्भ", optional:"सभी फ़ील्ड वैकल्पिक हैं",
        duration:"अवधि", severity:"तीव्रता", frequency:"आवृत्ति", onset:"शुरुआत",
        skip:"छोड़ें / निर्दिष्ट नहीं", associated:"संबंधित लक्षण / टिप्पणी (वैकल्पिक)",
        notesPlaceholder:"वैकल्पिक टिप्पणी (जैसे यात्रा के बाद बुखार शुरू हुआ)",
        emergency:"आपातकालीन चेतावनी",
        emergencyText:"संभावित गंभीर लक्षण या अधिक तीव्रता चुनी गई है। चिकित्सा सहायता लेने में देरी न करें।",
        summary:"सारांश", regions:"शरीर के भाग", symptoms:"सक्रिय लक्षण",
        continue:"आगे बढ़ें और स्थितियों का मिलान करें", educational:"केवल शैक्षिक स्क्रीनिंग — निदान नहीं",
        sourceNote:"सामने के शरीर-चित्र के लिए सामने का दृश्य और पीछे के शरीर-चित्र के लिए पीछे का दृश्य चुनें।"
    },
    mr: {
        eyebrow:"परस्परसंवादी शारीरिक तपासणी", title:"मानवी शरीर लक्षण निवडकर्ता",
        intro:"पायरी 1: शरीराचे भाग निवडा. पायरी 2: लक्षणे शोधा आणि निवडा. पायरी 3: निवड लक्षण-जुळवणी प्रणालीकडे पाठवा.",
        front:"समोरील दृश्य", back:"मागील दृश्य", rotate:"3D फिरवा", reset:"भाग रीसेट करा",
        searchTitle:"लक्षण शोध आणि शरीराच्या भागांच्या सूचना", allRegions:"शरीराचे सर्व भाग",
        searchPlaceholder:"लक्षणे शोधा (उदा. डोकेदुखी, ताप, छातीत दुखणे)...",
        noMatch:"या भागासाठी किंवा शोधासाठी लक्षणे आढळली नाहीत. फिल्टर काढा किंवा दुसरा शब्द वापरा.",
        selected:"निवडलेली लक्षणे", clear:"सर्व काढा", none:"अद्याप कोणतीही लक्षणे निवडलेली नाहीत. वरील सूचना किंवा खालील पर्याय निवडा.",
        context:"ऐच्छिक आरोग्य संदर्भ", optional:"सर्व माहिती ऐच्छिक आहे",
        duration:"कालावधी", severity:"तीव्रता", frequency:"वारंवारता", onset:"सुरुवात",
        skip:"वगळा / नमूद नाही", associated:"संबंधित लक्षणे / नोंदी (ऐच्छिक)",
        notesPlaceholder:"ऐच्छिक नोंदी (उदा. प्रवासानंतर ताप सुरू झाला)",
        emergency:"आपत्कालीन सूचना",
        emergencyText:"संभाव्य गंभीर लक्षणे किंवा तीव्रता निवडली आहे. वैद्यकीय मदत घेण्यास विलंब करू नका.",
        summary:"सारांश", regions:"शरीराचे भाग", symptoms:"सक्रिय लक्षणे",
        continue:"पुढे जा आणि स्थिती जुळवा", educational:"फक्त शैक्षणिक स्क्रीनिंग — निदान नाही",
        sourceNote:"समोरील शरीरचित्रासाठी समोरील दृश्य आणि मागील शरीरचित्रासाठी मागील दृश्य निवडा."
    }
};
function bmT(key) {
    const lang = localStorage.getItem('geno_lang') || 'en';
    return (BODYMAP_I18N[lang] && BODYMAP_I18N[lang][key]) || BODYMAP_I18N.en[key] || key;
}

const BODY_REGIONS_CATALOG = [
    // HEAD
    { id: "Head", group: "Head", view: "both", symptoms: ["throbbing_headache", "memory_loss", "microcephaly", "hair_loss", "viral_fever_symptom", "depression_mood"] },
    { id: "Forehead", group: "Head", view: "front", symptoms: ["throbbing_headache", "viral_fever_symptom", "flu_symptoms"] },
    { id: "Eyes", group: "Head", view: "front", symptoms: ["color_blind", "jaundice", "throbbing_headache"] },
    { id: "Ears", group: "Head", view: "both", symptoms: ["throbbing_headache", "strep_sore_throat"] },
    { id: "Nose", group: "Head", view: "front", symptoms: ["covid_symptoms", "flu_symptoms"] },
    { id: "Mouth", group: "Head", view: "front", symptoms: ["taste_loss", "covid_symptoms", "cat_cry"] },
    { id: "Teeth", group: "Head", view: "front", symptoms: ["taste_loss", "strep_sore_throat"] },
    { id: "Throat", group: "Head", view: "front", symptoms: ["strep_sore_throat", "cough", "covid_symptoms"] },

    // UPPER BODY
    { id: "Neck", group: "Upper Body", view: "both", symptoms: ["strep_sore_throat", "hiv_exposure", "hypotonia"] },
    { id: "Shoulders", group: "Upper Body", view: "both", symptoms: ["joint_pain", "flu_symptoms", "viral_fever_symptom"] },
    { id: "Chest", group: "Upper Body", view: "front", symptoms: ["chest_pain", "cough", "pneumonia_symptom"] },
    { id: "Heart region", group: "Upper Body", view: "front", symptoms: ["chest_pain", "lifestyle_fatigue"] },
    { id: "Lungs region", group: "Upper Body", view: "front", symptoms: ["cough", "pneumonia_symptom", "salty_skin", "covid_symptoms"] },
    { id: "Upper back", group: "Upper Body", view: "back", symptoms: ["cough", "pneumonia_symptom", "flu_symptoms"] },
    { id: "Lower back", group: "Upper Body", view: "back", symptoms: ["dysuria", "joint_pain", "jaundice"] },

    // ABDOMEN
    { id: "Upper abdomen", group: "Abdomen", view: "front", symptoms: ["typhoid_fever", "jaundice", "watery_diarrhea"] },
    { id: "Lower abdomen", group: "Abdomen", view: "front", symptoms: ["dysuria", "watery_diarrhea", "typhoid_fever"] },
    { id: "Right abdomen", group: "Abdomen", view: "front", symptoms: ["jaundice", "typhoid_fever"] },
    { id: "Left abdomen", group: "Abdomen", view: "front", symptoms: ["typhoid_fever", "anemia", "watery_diarrhea"] },
    { id: "Pelvic region", group: "Abdomen", view: "both", symptoms: ["dysuria", "hiv_exposure", "night_itching"] },

    // LIMBS
    { id: "Upper arms", group: "Limbs", view: "both", symptoms: ["hypotonia", "tall_limbs", "viral_fever_symptom"] },
    { id: "Elbows", group: "Limbs", view: "both", symptoms: ["joint_pain", "ring_lesion", "depigmentation"] },
    { id: "Forearms", group: "Limbs", view: "both", symptoms: ["ring_lesion", "cafe_au_lait", "depigmentation", "sun_sensitivity"] },
    { id: "Wrists", group: "Limbs", view: "both", symptoms: ["night_itching", "joint_pain", "low_platelets"] },
    { id: "Hands", group: "Limbs", view: "both", symptoms: ["salty_skin", "night_itching", "depigmentation"] },
    { id: "Fingers", group: "Limbs", view: "both", symptoms: ["night_itching", "joint_pain", "tall_limbs"] },
    { id: "Thighs", group: "Limbs", view: "both", symptoms: ["hypotonia", "joint_pain", "flu_symptoms"] },
    { id: "Knees", group: "Limbs", view: "both", symptoms: ["joint_pain", "low_platelets", "dwarfism"] },
    { id: "Lower legs", group: "Limbs", view: "both", symptoms: ["hypotonia", "lifestyle_fatigue", "tall_limbs"] },
    { id: "Ankles", group: "Limbs", view: "both", symptoms: ["joint_pain", "low_platelets"] },
    { id: "Feet", group: "Limbs", view: "both", symptoms: ["ring_lesion", "depigmentation", "anemia"] }
];

// Searchable alias metadata mapped strictly onto existing .symptom-cb keys (no duplicate engine)
const SYMPTOM_SEARCH_ALIASES = {
    throbbing_headache: "Headache / Migraine / Aura / Eye pain",
    viral_fever_symptom: "Fever / High temperature / Body ache / Fatigue",
    strep_sore_throat: "Sore throat / Tonsil swelling / Pain swallowing",
    chest_pain: "Chest pain / Heart discomfort / High cholesterol",
    typhoid_fever: "Abdominal pain / Step-ladder fever / Stomach cramps",
    joint_pain: "Joint pain / Bone crisis / Arthritis / Swelling",
    night_itching: "Skin itching / Night pruritus / Burrows / Rash",
    ring_lesion: "Skin itching / Ringworm / Fungal rash / Scaling",
    hypotonia: "Muscle weakness / Low tone / Motor delay",
    anemia: "Fatigue / Weakness / Pallor / Swelling",
    low_platelets: "Fever / Joint pain / Bleeding risk / Swelling",
    dysuria: "Painful urination / Pelvic discomfort / Flank pain",
    cough: "Persistent cough / Lung symptoms / Night sweats",
    pneumonia_symptom: "Chest chills / Productive cough / Breathing difficulty",
    covid_symptoms: "Loss of taste or smell / Fever / Cough",
    flu_symptoms: "Sudden fever / Chills / Muscle aches",
    taste_loss: "Loss of taste / Mouth or dental taste distortion",
    color_blind: "Eye color vision deficiency",
    jaundice: "Yellow eyes / Right upper abdominal liver sign / Dark urine",
    hiv_exposure: "Swollen neck or pelvic lymph nodes / Exposure",
    depression_mood: "Low mood / Panic / Fatigue",
    lifestyle_fatigue: "Stress / Sedentary fatigue / Weakness",
    watery_diarrhea: "Diarrhea / Abdominal cramps / Dehydration",
    malaria_fever: "Cyclic fever / Chills / Sweating",
    salty_skin: "Salty skin / Thick mucus / Respiratory cough",
    memory_loss: "Memory loss / Cognitive decline",
    happy_seizures: "Seizures / Unprovoked laughter",
    cat_cry: "High-pitched infant cry",
    microcephaly: "Small head circumference",
    tall_limbs: "Unusually long arms, legs, or fingers",
    depigmentation: "White skin patches / Vitiligo",
    dwarfism: "Short stature / Limb proportion",
    sun_sensitivity: "Sun sensitivity / Facial redness",
    cafe_au_lait: "Light-brown skin spots / Skin bumps",
    hair_loss: "Scalp hair thinning / Hair loss"
};

const EMERGENCY_SYMPTOM_KEYS = new Set([
    "chest_pain",
    "pneumonia_symptom",
    "throbbing_headache",
    "watery_diarrhea",
    "low_platelets"
]);

let bmCurrentView = 'front'; // 'front' | 'back' | '3d'
let bmRotationDeg = 0;
let bmSelectedRegions = [];

function getExistingSymptomLabel(symKey) {
    const lang = localStorage.getItem('geno_lang') || 'en';
    if (typeof I18N !== 'undefined' && I18N[lang] && I18N[lang].symptoms && I18N[lang].symptoms[symKey]) {
        return I18N[lang].symptoms[symKey];
    }
    const cb = document.querySelector(`.symptom-chip[data-sym="${symKey}"] .sym-text`);
    return cb ? cb.textContent.trim() : symKey;
}

function getAllExistingSymptomKeys() {
    return Array.from(document.querySelectorAll('.symptom-cb')).map(cb => cb.value);
}

function getCheckedSymptomKeys() {
    return Array.from(document.querySelectorAll('.symptom-cb:checked')).map(cb => cb.value);
}

function setBodyViewMode(mode) {
    bmCurrentView = mode;
    if (mode === 'front') bmRotationDeg = 0;
    else if (mode === 'back') bmRotationDeg = 180;
    renderBodySymptomSelector();
}

function rotateBody3D(deg) {
    bmRotationDeg = parseInt(deg, 10) || 0;
    const rotor = document.getElementById('bm3dRotor');
    if (rotor) {
        rotor.style.transform = `rotateY(${bmRotationDeg}deg)`;
    }
    const angleLbl = document.getElementById('bmAngleDisplay');
    if (angleLbl) angleLbl.textContent = `${bmRotationDeg}°`;
}

function toggleBodyRegion(regionId) {
    const idx = bmSelectedRegions.indexOf(regionId);
    if (idx === -1) bmSelectedRegions.push(regionId);
    else bmSelectedRegions.splice(idx, 1);
    renderBodySymptomSelector();
}

function toggleBodySymptom(symKey) {
    const cb = document.querySelector(`.symptom-cb[value="${symKey}"]`);
    if (cb) {
        cb.checked = !cb.checked;
        if (typeof matchSymptoms === 'function') matchSymptoms();
    }
    renderBodySymptomSelector();
}

function clearBodyRegions() {
    bmSelectedRegions = [];
    renderBodySymptomSelector();
}

function getBodyContextAnswers() {
    const val = (id) => {
        const el = document.getElementById(id);
        return el ? el.value : '';
    };
    return {
        regions: [...bmSelectedRegions],
        duration: val('bmCtxDuration'),
        severity: val('bmCtxSeverity'),
        frequency: val('bmCtxFrequency'),
        onset: val('bmCtxOnset'),
        associated: val('bmCtxAssociated')
    };
}

function buildBodySVG(isBack) {
    const sel = (id) => bmSelectedRegions.includes(id) ? 'bm-region selected' : 'bm-region';
    const anchors = {};

    const rect = (id, x, y, w, h, rx = 8, rot = '') => {
        if (!anchors[id]) anchors[id] = { x: x + w / 2, y: y + h / 2 };
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"${rot ? ` transform="${rot}"` : ''} class="${sel(id)}" data-region="${id}" onclick="toggleBodyRegion('${id}')"><title>${id}</title></rect>`;
    };
    const ell = (id, cx, cy, rx, ry) => {
        if (!anchors[id]) anchors[id] = { x: cx, y: cy };
        return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" class="${sel(id)}" data-region="${id}" onclick="toggleBodyRegion('${id}')"><title>${id}</title></ellipse>`;
    };

    const renderCallouts = (vbW, vbH, scale) => {
        const active = bmSelectedRegions.filter(id => anchors[id]);
        if (!active.length) return '';
        const fontSize = Math.round(28 * scale);
        const pillH = Math.round(40 * scale);
        const charW = Math.round(15.5 * scale);
        const padX = Math.round(26 * scale);
        const dotR = Math.round(6 * scale);
        const placed = [];

        return `<g class="bm-callout-layer" pointer-events="none">${active.map(id => {
            const pt = anchors[id];
            const pillW = Math.max(Math.round(90 * scale), id.length * charW + padX);
            const px = Math.max(8, Math.min(vbW - pillW - 8, Math.round(pt.x - pillW / 2)));
            let py = Math.round(pt.y - pillH / 2);
            // Nudge vertically if another callout pill already occupies this band
            for (const prev of placed) {
                if (Math.abs(px - prev.x) < (pillW + prev.w) * 0.45 && Math.abs(py - prev.y) < pillH + 6) {
                    py = prev.y + pillH + Math.round(8 * scale);
                }
            }
            py = Math.max(8, Math.min(vbH - pillH - 8, py));
            placed.push({ x: px, y: py, w: pillW });
            return `<g class="bm-callout-badge">
                <circle cx="${Math.round(pt.x)}" cy="${Math.round(pt.y)}" r="${dotR}" class="bm-callout-dot" />
                <rect x="${px}" y="${py}" width="${pillW}" height="${pillH}" rx="${Math.round(pillH / 2)}" class="bm-callout-bg" />
                <text x="${Math.round(px + pillW / 2)}" y="${Math.round(py + pillH * 0.68)}" text-anchor="middle" font-size="${fontSize}" class="bm-callout-text">${id}</text>
            </g>`;
        }).join('')}</g>`;
    };

    if (!isBack) {
        return `<div class="bm-image-stage" style="aspect-ratio: 1024 / 1536; max-width: 310px;">
            <img src="assets/anatomy_front_view.png" alt="GenoPredict anatomical human body illustration, front view" class="bm-body-img bm-body-img-front">
            <svg viewBox="0 0 1000 1500" preserveAspectRatio="none" class="bm-overlay-svg" role="img" aria-label="Selectable anatomical regions on the front-view body illustration">
                ${ell("Head", 500, 96, 68, 86)}
                ${rect("Forehead", 454, 24, 92, 46, 12)}
                ${rect("Eyes", 456, 74, 88, 28, 8)}
                ${ell("Ears", 434, 102, 12, 22)}
                ${ell("Ears", 566, 102, 12, 22)}
                ${rect("Nose", 482, 94, 36, 36, 8)}
                ${rect("Mouth", 472, 134, 56, 22, 6)}
                ${rect("Teeth", 478, 138, 44, 14, 4)}
                ${rect("Throat", 468, 166, 64, 40, 10)}

                ${rect("Neck", 458, 192, 84, 54, 12)}
                ${rect("Shoulders", 316, 242, 368, 66, 22)}
                ${rect("Chest", 386, 294, 228, 152, 20)}
                ${ell("Lungs region", 446, 362, 46, 64)}
                ${ell("Lungs region", 554, 362, 46, 64)}
                ${ell("Heart region", 522, 376, 34, 38)}

                ${rect("Upper abdomen", 408, 448, 184, 92, 14)}
                ${rect("Right abdomen", 408, 536, 90, 92, 12)}
                ${rect("Left abdomen", 502, 536, 90, 92, 12)}
                ${rect("Lower abdomen", 414, 628, 172, 74, 14)}
                ${rect("Pelvic region", 386, 704, 228, 102, 22)}

                ${rect("Upper arms", 290, 304, 64, 176, 20, "rotate(16 322 392)")}
                ${rect("Upper arms", 646, 304, 64, 176, 20, "rotate(-16 678 392)")}
                ${ell("Elbows", 268, 504, 32, 26)}
                ${ell("Elbows", 732, 504, 32, 26)}
                ${rect("Forearms", 196, 524, 58, 148, 18, "rotate(22 225 598)")}
                ${rect("Forearms", 746, 524, 58, 148, 18, "rotate(-22 775 598)")}
                ${rect("Wrists", 154, 666, 44, 32, 10)}
                ${rect("Wrists", 802, 666, 44, 32, 10)}
                ${rect("Hands", 118, 696, 54, 64, 14)}
                ${rect("Hands", 828, 696, 54, 64, 14)}
                ${rect("Fingers", 76, 754, 62, 64, 14)}
                ${rect("Fingers", 862, 754, 62, 64, 14)}

                ${rect("Thighs", 364, 814, 114, 240, 26)}
                ${rect("Thighs", 522, 814, 114, 240, 26)}
                ${ell("Knees", 414, 1078, 42, 34)}
                ${ell("Knees", 586, 1078, 42, 34)}
                ${rect("Lower legs", 368, 1114, 84, 258, 20)}
                ${rect("Lower legs", 548, 1114, 84, 258, 20)}
                ${rect("Ankles", 374, 1374, 60, 38, 10)}
                ${rect("Ankles", 566, 1374, 60, 38, 10)}
                ${rect("Feet", 316, 1412, 108, 62, 16)}
                ${rect("Feet", 576, 1412, 108, 62, 16)}
                ${renderCallouts(1000, 1500, 1)}
            </svg>
        </div>`;
    }

    return `<div class="bm-image-stage" style="aspect-ratio: 605 / 1024; max-width: 280px;">
        <img src="assets/anatomy_back_view.png" alt="GenoPredict anatomical human body illustration, back view" class="bm-body-img bm-body-img-back">
        <svg viewBox="0 0 605 1024" preserveAspectRatio="none" class="bm-overlay-svg" role="img" aria-label="Selectable anatomical regions on the back-region selector">
            ${ell("Head", 302, 66, 48, 58)}
            ${ell("Ears", 248, 72, 10, 16)}
            ${ell("Ears", 356, 72, 10, 16)}
            ${rect("Neck", 262, 122, 80, 42, 10)}
            ${rect("Shoulders", 154, 164, 296, 56, 18)}
            ${rect("Upper back", 184, 220, 236, 138, 18)}
            ${rect("Lower back", 204, 360, 196, 98, 16)}
            ${rect("Pelvic region", 190, 460, 224, 96, 18)}

            ${rect("Upper arms", 136, 220, 48, 122, 16, "rotate(16 160 281)")}
            ${rect("Upper arms", 420, 220, 48, 122, 16, "rotate(-16 444 281)")}
            ${ell("Elbows", 124, 356, 22, 18)}
            ${ell("Elbows", 480, 356, 22, 18)}
            ${rect("Forearms", 76, 372, 42, 102, 14, "rotate(22 97 423)")}
            ${rect("Forearms", 486, 372, 42, 102, 14, "rotate(-22 507 423)")}
            ${rect("Wrists", 56, 464, 32, 24, 8)}
            ${rect("Wrists", 516, 464, 32, 24, 8)}
            ${rect("Hands", 36, 486, 42, 42, 10)}
            ${rect("Hands", 526, 486, 42, 42, 10)}
            ${rect("Fingers", 20, 524, 44, 40, 10)}
            ${rect("Fingers", 540, 524, 44, 40, 10)}

            ${rect("Thighs", 188, 558, 92, 166, 20)}
            ${rect("Thighs", 324, 558, 92, 166, 20)}
            ${ell("Knees", 236, 738, 30, 24)}
            ${ell("Knees", 368, 738, 30, 24)}
            ${rect("Lower legs", 206, 764, 62, 162, 16)}
            ${rect("Lower legs", 336, 764, 62, 162, 16)}
            ${rect("Ankles", 210, 928, 42, 26, 8)}
            ${rect("Ankles", 352, 928, 42, 26, 8)}
            ${rect("Feet", 186, 954, 68, 46, 12)}
            ${rect("Feet", 350, 954, 68, 46, 12)}
            ${renderCallouts(605, 1024, 0.65)}
        </svg>
    </div>`;
}

function renderBodySymptomSelector() {
    const mount = document.getElementById('bodySelectorMount');
    if (!mount) return;

    // Preserve search & optional question states across re-renders
    const prevSearch = (document.getElementById('bmSearchInput') || {}).value || '';
    const ctx = getBodyContextAnswers();

    const isBack = bmCurrentView === 'back' || (bmCurrentView === '3d' && Math.abs(bmRotationDeg) > 90);
    const bodySvg = buildBodySVG(isBack);
    const checkedKeys = getCheckedSymptomKeys();

    // Filter candidate symptoms by selected regions AND search input
    let candidateKeys = getAllExistingSymptomKeys();
    if (bmSelectedRegions.length > 0) {
        const regionSymSet = new Set();
        bmSelectedRegions.forEach(rId => {
            const regObj = BODY_REGIONS_CATALOG.find(r => r.id === rId);
            if (regObj) regObj.symptoms.forEach(s => regionSymSet.add(s));
        });
        candidateKeys = candidateKeys.filter(k => regionSymSet.has(k));
    }

    const q = prevSearch.toLowerCase().trim();
    if (q) {
        candidateKeys = candidateKeys.filter(k => {
            const lbl = getExistingSymptomLabel(k).toLowerCase();
            const alias = (SYMPTOM_SEARCH_ALIASES[k] || '').toLowerCase();
            return lbl.includes(q) || alias.includes(q) || k.includes(q);
        });
    }

    const suggestionsHtml = candidateKeys.length === 0
        ? `<div style="font-size:12.5px; color:var(--text-muted); padding:8px 0;">No symptoms matched this region/search filter. Try clearing region filter or searching a different keyword.</div>`
        : candidateKeys.map(k => {
            const isSel = checkedKeys.includes(k);
            return `<button type="button" class="bm-sym-btn ${isSel ? 'selected' : ''}" onclick="toggleBodySymptom('${k}')">${isSel ? '✓ ' : '+ '}${getExistingSymptomLabel(k)}</button>`;
        }).join('');

    const tagsHtml = checkedKeys.length === 0
        ? `<span style="font-size:12.5px; color:var(--text-muted);">No symptoms selected yet. Click suggestions above or checkboxes below.</span>`
        : checkedKeys.map(k => `
            <span class="bm-tag">
                <span>${getExistingSymptomLabel(k)}</span>
                <button type="button" aria-label="Remove ${k}" onclick="toggleBodySymptom('${k}')">×</button>
            </span>
        `).join('');

    // Emergency check for serious symptoms or severe user-reported severity
    const hasEmergencySym = checkedKeys.some(k => EMERGENCY_SYMPTOM_KEYS.has(k)) || ctx.severity === 'Severe';

    // Quick anatomical region pills grouped cleanly so every single one of the 31 regions is accessible
    const regionPills = BODY_REGIONS_CATALOG.map(r =>
        `<button type="button" class="bm-region-pill ${bmSelectedRegions.includes(r.id) ? 'active' : ''}" data-region-pill="${r.id}" onclick="toggleBodyRegion('${r.id}')">${r.id}</button>`
    ).join('');

    mount.innerHTML = `
        <div class="bm-wrapper">
            <div class="panel-header">
                <div>
                    <div class="panel-eyebrow">Interactive Anatomical Triage</div>
                    <h2 class="panel-title">Interactive Human Body Symptom Selector</h2>
                    <p class="panel-subtitle">Step 1: Select anatomical regions on the Front/Back/3D body. Step 2: Search and select multiple symptoms. Step 3: Pass into the unified symptom-matching engine.</p>
                </div>
                <span class="badge badge-screening">Educational Screening Only — Not a Diagnosis</span>
            </div>

            <div class="bm-grid">
                <!-- LEFT: INTERACTIVE ANATOMICAL BODY VISUALIZATION -->
                <div class="bm-body-panel">
                    <div class="bm-view-controls">
                        <div style="display:flex; gap:6px;">
                            <button type="button" class="bm-view-btn ${bmCurrentView === 'front' ? 'active' : ''}" onclick="setBodyViewMode('front')">${bmT("front")}</button>
                            <button type="button" class="bm-view-btn ${bmCurrentView === 'back' ? 'active' : ''}" onclick="setBodyViewMode('back')">${bmT("back")}</button>
                        </div>
                        <button type="button" class="bm-view-btn" onclick="clearBodyRegions()">${bmT("reset")} (${bmSelectedRegions.length})</button>
                    </div>
                    <p class="bm-image-source-note">${bmT("sourceNote")}</p>

                    ${bmCurrentView === '3d' ? `
                        <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px; font-size:12px;">
                            <span>3D Angle:</span>
                            <input type="range" min="-180" max="180" value="${bmRotationDeg}" style="flex:1; accent-color:#22d3ee;" oninput="rotateBody3D(this.value)">
                            <span id="bmAngleDisplay" class="mono">${bmRotationDeg}°</span>
                        </div>
                    ` : ''}

                    <div class="bm-3d-stage">
                        <div id="bm3dRotor" class="bm-3d-rotor" style="transform: rotateY(${bmCurrentView === '3d' ? bmRotationDeg : 0}deg);">
                            ${bodySvg}
                        </div>
                    </div>

                    <div class="bm-region-label-strip" aria-label="Anatomical Region Quick Select">
                        ${regionPills}
                    </div>
                </div>

                <!-- RIGHT: SYMPTOM SEARCH, SUGGESTIONS, TAGS & OPTIONAL CONTEXT -->
                <div class="bm-right-panel">
                    <div class="bm-box">
                        <div class="bm-box-title">
                            <span>Symptom Search & Region Suggestions</span>
                            <span class="mono" style="font-size:11px; color:var(--text-muted);">${bmSelectedRegions.length ? bmSelectedRegions.join(', ') : bmT("allRegions")}</span>
                        </div>
                        <div class="search-input-wrap" style="margin-bottom:10px;">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                            <input type="text" id="bmSearchInput" class="search-input" value="${prevSearch.replace(/"/g, '&quot;')}" oninput="renderBodySymptomSelector()" placeholder="${bmT("searchPlaceholder")}">
                        </div>
                        <div class="bm-suggestions-list">${suggestionsHtml}</div>
                    </div>

                    <div class="bm-box">
                        <div class="bm-box-title">
                            <span>Selected Symptoms (${checkedKeys.length})</span>
                            ${checkedKeys.length ? `<button type="button" class="btn btn-secondary btn-sm" onclick="clearSelectedSymptoms(); renderBodySymptomSelector();">Clear All</button>` : ''}
                        </div>
                        <div class="bm-tags-flow">${tagsHtml}</div>
                    </div>

                    <div class="bm-box">
                        <div class="bm-box-title">
                            <span>Optional Clinical Context (Skippable)</span>
                            <span style="font-size:11px; color:var(--text-muted); text-transform:none;">All fields optional</span>
                        </div>
                        <div class="bm-questions-grid">
                            <div class="input-group">
                                <label>Duration</label>
                                <select id="bmCtxDuration" onchange="updateBodySummaryState()">
                                    <option value="" ${ctx.duration === '' ? 'selected' : ''}>Skip / Not Specified</option>
                                    <option value="< 24 hours" ${ctx.duration === '< 24 hours' ? 'selected' : ''}>&lt; 24 hours</option>
                                    <option value="1–3 days" ${ctx.duration === '1–3 days' ? 'selected' : ''}>1–3 days</option>
                                    <option value="4–14 days" ${ctx.duration === '4–14 days' ? 'selected' : ''}>4–14 days</option>
                                    <option value="> 2 weeks" ${ctx.duration === '> 2 weeks' ? 'selected' : ''}>&gt; 2 weeks</option>
                                </select>
                            </div>
                            <div class="input-group">
                                <label>Severity</label>
                                <select id="bmCtxSeverity" onchange="renderBodySymptomSelector()">
                                    <option value="" ${ctx.severity === '' ? 'selected' : ''}>Skip / Not Specified</option>
                                    <option value="Mild" ${ctx.severity === 'Mild' ? 'selected' : ''}>Mild</option>
                                    <option value="Moderate" ${ctx.severity === 'Moderate' ? 'selected' : ''}>Moderate</option>
                                    <option value="Severe" ${ctx.severity === 'Severe' ? 'selected' : ''}>Severe</option>
                                </select>
                            </div>
                            <div class="input-group">
                                <label>Frequency</label>
                                <select id="bmCtxFrequency" onchange="updateBodySummaryState()">
                                    <option value="" ${ctx.frequency === '' ? 'selected' : ''}>Skip / Not Specified</option>
                                    <option value="Constant" ${ctx.frequency === 'Constant' ? 'selected' : ''}>Constant</option>
                                    <option value="Intermittent" ${ctx.frequency === 'Intermittent' ? 'selected' : ''}>Intermittent</option>
                                    <option value="Cyclic / Nocturnal" ${ctx.frequency === 'Cyclic / Nocturnal' ? 'selected' : ''}>Cyclic / Nocturnal</option>
                                </select>
                            </div>
                            <div class="input-group">
                                <label>Onset</label>
                                <select id="bmCtxOnset" onchange="updateBodySummaryState()">
                                    <option value="" ${ctx.onset === '' ? 'selected' : ''}>Skip / Not Specified</option>
                                    <option value="Sudden" ${ctx.onset === 'Sudden' ? 'selected' : ''}>Sudden</option>
                                    <option value="Gradual" ${ctx.onset === 'Gradual' ? 'selected' : ''}>Gradual</option>
                                </select>
                            </div>
                        </div>
                        <div class="input-group" style="margin-top:10px;">
                            <label>Associated Symptoms / Notes (Optional)</label>
                            <input type="text" id="bmCtxAssociated" value="${(ctx.associated || '').replace(/"/g, '&quot;')}" oninput="updateBodySummaryState()" placeholder="${bmT("notesPlaceholder")}">
                        </div>
                    </div>
                </div>
            </div>

            ${hasEmergencySym ? `
                <div class="emergency-indicator-box" style="margin-top:16px; margin-bottom:0;">
                    <strong>EMERGENCY WARNING INDICATOR</strong>
                    <span>Potentially serious symptoms or severe intensity selected (e.g., chest pain, severe headache with aura, respiratory symptoms, bleeding/low-platelet signs, or severe dehydration). Do not delay emergency medical evaluation.</span>
                </div>
            ` : ''}

            <div class="bm-bottom-bar">
                <div style="font-size:13px; color:var(--text-secondary);">
                    <strong>Summary:</strong> ${bmSelectedRegions.length} anatomical region(s), ${checkedKeys.length} symptom(s) active.
                    ${ctx.duration ? ` • Duration: ${ctx.duration}` : ''}${ctx.severity ? ` • Severity: ${ctx.severity}` : ''}
                </div>
                <button type="button" class="btn btn-primary" onclick="runBodySymptomMatch()">
                    Continue & Match Conditions →
                </button>
            </div>
        </div>
    `;

    // Restore focus to search input if user was typing
    if (prevSearch) {
        const inp = document.getElementById('bmSearchInput');
        if (inp) {
            inp.focus();
            inp.setSelectionRange(prevSearch.length, prevSearch.length);
        }
    }
}

function updateBodySummaryState() {
    window.lastBodySelectorContext = getBodyContextAnswers();
}

function runBodySymptomMatch() {
    updateBodySummaryState();
    if (typeof matchSymptoms === 'function') matchSymptoms();
    const resPanel = document.getElementById('symptomsMatchResults');
    if (resPanel) {
        resPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

window.addEventListener('DOMContentLoaded', () => {
    renderBodySymptomSelector();
    // Keep body selector tags synchronized when traditional symptom checkboxes change
    document.querySelectorAll('.symptom-cb').forEach(cb => {
        cb.addEventListener('change', () => renderBodySymptomSelector());
    });
});
