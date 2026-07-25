// Configuración
const API_BASE = '';
let cpapData = { used: false, hours: 4 };
let nutritionData = { protein: 0, olive: 0 };
let selectedPurpose = '';
const PROTEIN_GOAL = 60; // gramos diarios objetivo

// Catálogo de alimentos protéicos — Protocolo Integral Post-Infarto Geriátrico
// Prioridad: Huevo > Pescado > Aves > Proteína Vegetal | Carnes rojas: CONTRAINDICADAS
const PROTEIN_FOODS = [
  // ── HUEVO (Estándar de oro según el protocolo) ──
  { id:'prot_001', nombre:'Clara de huevo (cocida)', categoria:'Huevo', porcion_estandar:'100g (aprox. 3 claras)', gramos_proteina_por_porcion:11.0, nota_salud:'⭐ ESTÁNDAR DE ORO. Máxima biodisponibilidad, bajo residuo nitrogenado. Protege el riñón mientras alimenta el músculo.' },
  { id:'prot_002', nombre:'Huevo entero (cocido)', categoria:'Huevo', porcion_estandar:'1 pieza grande (50g)', gramos_proteina_por_porcion:6.5, nota_salud:'Alto valor biológico. Excelente para desayuno. Consumir con moderación si hay colesterol alto.' },

  // ── PESCADOS AZULES (Omega-3 cardioprotector) ──
  { id:'prot_003', nombre:'Salmón fresco', categoria:'Pescados y Mariscos', porcion_estandar:'100g (cocido)', gramos_proteina_por_porcion:22.0, nota_salud:'🫀 Rico en Omega-3 (EPA/DHA). Reduce inflamación vascular, protege el riñón y estabiliza la placa arterial.' },
  { id:'prot_004', nombre:'Sardinas en agua', categoria:'Pescados y Mariscos', porcion_estandar:'100g (cocido)', gramos_proteina_por_porcion:24.0, nota_salud:'🫀 Antiinflamatorio vascular potente. Buscar bajas en sodio. Opción económica y muy completa.' },
  { id:'prot_005', nombre:'Atún en agua', categoria:'Pescados y Mariscos', porcion_estandar:'100g (1 lata chica)', gramos_proteina_por_porcion:23.0, nota_salud:'🫀 Alta proteína, bajo en grasa. Preferir en agua, no en aceite. Fácil de preparar en Taxco.' },

  // ── PESCADOS BLANCOS (Alta digestibilidad, bajo residuo renal) ──
  { id:'prot_006', nombre:'Mojarra / Tilapia (filete)', categoria:'Pescados y Mariscos', porcion_estandar:'100g (cocido)', gramos_proteina_por_porcion:21.0, nota_salud:'🫘 Muy fácil digestión y mínima carga de toxinas renales. Ideal a la talla o al horno. Disponible en Taxco.' },
  { id:'prot_007', nombre:'Filete de pescado blanco (Mero, Róbalo, Bacalao)', categoria:'Pescados y Mariscos', porcion_estandar:'100g (cocido)', gramos_proteina_por_porcion:21.0, nota_salud:'🫘 Alta digestibilidad. Baja carga de desechos renales. Preparar al vapor o asado, sin sal añadida.' },

  // ── AVES (Carne magra segura) ──
  { id:'prot_008', nombre:'Pechuga de pollo (sin piel)', categoria:'Aves (Carne Blanca)', porcion_estandar:'100g (cocido)', gramos_proteina_por_porcion:27.0, nota_salud:'✅ Carne magra de alto valor biológico. Hervida o a la plancha. Evitar embutidos o procesados de pollo.' },
  { id:'prot_009', nombre:'Pechuga de pavo (sin piel)', categoria:'Aves (Carne Blanca)', porcion_estandar:'100g (cocido)', gramos_proteina_por_porcion:29.0, nota_salud:'✅ Más magro que el pollo. Excelente para complementar si hay restricción calórica o de grasa.' },

  // ── PROTEÍNAS VEGETALES (Alcalinizantes, protegen el riñón) ──
  { id:'prot_010', nombre:'Frijoles negros / pinto (cocidos)', categoria:'Proteína Vegetal (Leguminosas)', porcion_estandar:'½ taza (cocidos)', gramos_proteina_por_porcion:7.5, nota_salud:'🌿 Reduce toxinas urémicas como el indoxil sulfato. Lavar bien y cambiar el agua de cocción para bajar potasio.' },
  { id:'prot_011', nombre:'Lentejas (cocidas)', categoria:'Proteína Vegetal (Leguminosas)', porcion_estandar:'½ taza (cocidos)', gramos_proteina_por_porcion:9.0, nota_salud:'🌿 Alcalinizante natural. Mejora la salud intestinal y reduce la carga ácida sobre el riñón.' },
  { id:'prot_012', nombre:'Garbanzos (cocidos)', categoria:'Proteína Vegetal (Leguminosas)', porcion_estandar:'½ taza (cocidos)', gramos_proteina_por_porcion:9.0, nota_salud:'🌿 Fibra que controla la glucosa de forma estable. Controlar porción por aporte de potasio.' },
  { id:'prot_013', nombre:'Tofu firme', categoria:'Proteína Vegetal (Leguminosas)', porcion_estandar:'100g', gramos_proteina_por_porcion:15.0, nota_salud:'🌿 Sustituto excelente de carne. Sin grasas saturadas que dañen el corazón. Cero colesterol.' },

  // ── GRANOS Y LÁCTEOS ──
  { id:'prot_014', nombre:'Quinoa (cocida)', categoria:'Granos y Semillas', porcion_estandar:'½ taza (cocida)', gramos_proteina_por_porcion:4.4, nota_salud:'🌾 Contiene todos los aminoácidos esenciales. Muy bajo índice glucémico. Mejor opción que arroz blanco.' },
  { id:'prot_015', nombre:'Leche descremada', categoria:'Granos y Semillas', porcion_estandar:'1 taza (240ml)', gramos_proteina_por_porcion:8.0, nota_salud:'🥛 Fuente líquida de calcio y proteína. Verificar tolerancia a lactosa. Preferir sin azúcar añadida.' },
];

// Estado del modal de proteína
let proteinEntries = [];
let proteinTotal = 0;

// Estado de alarmas y medicamentos
let currentMeds = [];
let alarmInterval = null;
let audioCtx = null;
let isAlarmRinging = false;
let lastTriggeredAlarms = new Set(); // Keys: "YYYY-MM-DD-HH:MM" per slot

// Horarios por defecto según la periodicidad del medicamento
const DEFAULT_MED_TIMES = {
    'Mañana':     '08:00',
    'Mediodía':   '12:00',
    'Noche':      '20:00',
    'Cada 24 hr': '08:00',
};

// Helpers para horas personalizadas (persisten en localStorage)
function getMedCustomTimes() {
    try { return JSON.parse(localStorage.getItem('medCustomTimes')) || {}; }
    catch { return {}; }
}

function saveMedCustomTime(medId, timeValue) {
    const times = getMedCustomTimes();
    times[medId] = timeValue;
    localStorage.setItem('medCustomTimes', JSON.stringify(times));
    // Confirmar visualmente
    const input = document.querySelector(`input[data-med-id="${medId}"]`);
    if (input) {
        input.style.borderColor = 'var(--success)';
        setTimeout(() => { input.style.borderColor = ''; }, 1500);
    }
}

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    showCurrentDate();
    loadAllData();
    buildFoodGrid();
    checkNotificationBanner();
    initRehabAccordion();
    initRehabChecklist();
    // Revisa la alarma de medicamentos cada 15 segundos
    setInterval(checkAlarmScheduler, 15000);
});

function showCurrentDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('currentDate').textContent = new Date().toLocaleDateString('es-ES', options);
}

// Cargar todos los datos
async function loadAllData() {
    await loadCPAP();
    await loadVitals();
    await loadMedications();
    await loadNutrition();
    await loadPurpose();
    await loadProteinEntries();
    await loadVitalsTrends();
}

// ==================== CPAP ====================
async function loadCPAP() {
    try {
        const res = await fetch(`${API_BASE}/api/cpap`);
        const data = await res.json();
        cpapData = data;
        updateCPAPUI();
    } catch (e) { console.error('Error CPAP:', e); }
}

function setCPAP(used) {
    cpapData.used = used;
    document.getElementById('cpap-yes').classList.toggle('active', used);
    document.getElementById('cpap-no').classList.toggle('active', !used);
    document.getElementById('cpap-hours-section').style.display = used ? 'block' : 'none';
    if (!used) saveCPAP();
}

function updateHoursDisplay() {
    const val = document.getElementById('hours-slider').value;
    document.getElementById('hours-value').textContent = val;
    cpapData.hours = parseFloat(val);
}

async function saveCPAP() {
    try {
        await fetch(`${API_BASE}/api/cpap`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cpapData)
        });
        updateCPAPUI();
    } catch (e) { console.error('Error guardando CPAP:', e); }
}

function updateCPAPUI() {
    const status = document.getElementById('cpap-status');
    if (cpapData.used) {
        const enough = cpapData.hours >= 4;
        const msg = enough
            ? `✅ CPAP usado: ${cpapData.hours}h — <em>"Has protegido tu miocardio esta noche. Tu CPAP ha reducido tu presión arterial nocturna y ha prevenido la hipoxia que desencadena arritmias. Excelente decisión médica."</em>`
            : `⚠️ CPAP usado solo ${cpapData.hours}h. Intenta llegar a 4h para protección cardíaca completa.`;
        status.innerHTML = `<p style="color:var(--success);font-weight:700;line-height:1.5;">${msg}</p>`;
        document.getElementById('cpap-yes').classList.add('active');
        document.getElementById('cpap-no').classList.remove('active');
        document.getElementById('cpap-hours-section').style.display = 'block';
        document.getElementById('hours-slider').value = cpapData.hours;
        document.getElementById('hours-value').textContent = cpapData.hours;
    } else if (cpapData.used === false) {
        status.innerHTML = `<p style="color:var(--danger);font-weight:700;">❌ CPAP no usado esta noche<br><em style="font-size:0.9rem;">“Recuerda: cada noche sin CPAP aumenta la presión pulmonar y el riesgo de fibrilación. Más éxito mañana.”</em></p>`;
        document.getElementById('cpap-no').classList.add('active');
        document.getElementById('cpap-yes').classList.remove('active');
        document.getElementById('cpap-hours-section').style.display = 'none';
    }
}

// ==================== SIGNOS VITALES ====================
async function loadVitals() {
    try {
        const res = await fetch(`${API_BASE}/api/vitals`);
        const data = await res.json();
        renderVitalsHistory(data);
    } catch (e) { console.error('Error vitals:', e); }
}

function adjustValue(id, delta) {
    const input = document.getElementById(id);
    let val = parseInt(input.value) || 0;
    val = Math.max(0, val + delta);
    input.value = val;
    checkVitalsAlert();
}

function checkVitalsAlert() {
    const systolic    = parseInt(document.getElementById('systolic').value)    || 0;
    const diastolic   = parseInt(document.getElementById('diastolic').value)   || 0;
    const heartRate   = parseInt(document.getElementById('heart_rate').value)  || 0;
    const glucosePre  = parseInt(document.getElementById('glucose_pre').value) || 0;
    const glucosePost = parseInt(document.getElementById('glucose_post').value)|| 0;

    // Set color state on the simple input + dot
    function setVitalState(inputId, isOk) {
        const input = document.getElementById(inputId);
        const dot   = document.getElementById('dot-' + inputId);
        if (input) {
            input.classList.toggle('vs-ok',   isOk);
            input.classList.toggle('vs-warn', !isOk);
        }
        if (dot) {
            dot.classList.toggle('ok',   isOk);
            dot.classList.toggle('warn', !isOk);
        }
    }

    const systolicOk    = systolic > 0    && systolic < 120;
    const diastolicOk   = diastolic > 0   && diastolic < 70;
    const heartRateOk   = heartRate >= 60 && heartRate <= 100;
    const glucosePreOk  = glucosePre > 0  && glucosePre < 100;
    const glucosePostOk = glucosePost > 0 && glucosePost < 180;

    setVitalState('systolic',    systolicOk);
    setVitalState('diastolic',   diastolicOk);
    setVitalState('heart_rate',  heartRateOk);
    setVitalState('glucose_pre', glucosePreOk);
    setVitalState('glucose_post',glucosePostOk);

    const alertBox = document.getElementById('vitals-alert');
    const alertMsg = document.getElementById('alert-message');
    const okBox    = document.getElementById('vitals-ok-box');
    const okMsg    = document.getElementById('vitals-ok-message');
    let messages = [];

    if (!systolicOk  && systolic > 0)   messages.push(`PA sistólica elevada (${systolic})`);
    if (!diastolicOk && diastolic > 0)  messages.push(`PA diastólica elevada (${diastolic})`);
    if (!heartRateOk && heartRate > 0)  messages.push(`FC fuera de rango (${heartRate} lpm)`);
    if (!glucosePreOk && glucosePre > 0) messages.push(`Glucosa preprandial alta (${glucosePre})`);
    if (!glucosePostOk && glucosePost > 0) messages.push(`Glucosa postprandial alta (${glucosePost})`);

    if (messages.length > 0) {
        alertBox.style.display = 'block';
        alertMsg.textContent = messages.join(' • ');
        if (okBox) okBox.style.display = 'none';
    } else if (systolic > 0 && diastolic > 0) {
        alertBox.style.display = 'none';
        if (okBox && okMsg) {
            okBox.style.display = 'block';
            okMsg.textContent = `PA ${systolic}/${diastolic} mmHg — FC ${heartRate} lpm — Glucosa ${glucosePre}/${glucosePost} — Todo en rango ✅`;
        }
    } else {
        alertBox.style.display = 'none';
        if (okBox) okBox.style.display = 'none';
    }
}

async function saveVitals() {
    const systolic    = parseInt(document.getElementById('systolic').value) || 0;
    const diastolic   = parseInt(document.getElementById('diastolic').value) || 0;
    const heart_rate  = parseInt(document.getElementById('heart_rate').value) || 0;
    const glucose_pre = parseInt(document.getElementById('glucose_pre').value) || 0;
    const glucose_post= parseInt(document.getElementById('glucose_post').value) || 0;
    const data = {
        time: new Date().toLocaleTimeString('es-ES', {hour:'2-digit', minute:'2-digit'}),
        systolic, diastolic, heart_rate, glucose_pre, glucose_post
    };
    try {
        await fetch(`${API_BASE}/api/vitals`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        await loadVitals();
        await loadVitalsTrends();

        // Mensaje de empoderamiento basado en resultados
        const allGood = systolic < 120 && diastolic < 70 && heart_rate >= 60 && heart_rate <= 100
                     && glucose_pre < 100 && glucose_post < 180;
        if (allGood) {
            showEmpower('vitals-status',
                '"Sus signos vitales están en rango óptimo. Sus vasos sanguíneos, su corazón y sus riñones están funcionando bajo condiciones ideales hoy. El control metabólico que logra es la mejor medicina preventiva."');
        } else {
            showStatus('vitals-status', '✅ Signos vitales guardados correctamente');
        }
    } catch (e) { console.error('Error guardando vitals:', e); }
}

function renderVitalsHistory(data) {
    const container = document.getElementById('vitals-history');
    if (!data || data.length === 0) {
        container.innerHTML = '<p style="color:#888;text-align:center;">Sin registros hoy</p>';
        return;
    }
    container.innerHTML = data.map(v => {
        let alertClass = '';
        if (v.systolic > 120 || v.diastolic > 70 || v.glucose_post > 180) {
            alertClass = 'style="border-left:4px solid var(--warning);"';
        }
        return `<div class="history-item" ${alertClass}>
            <strong>${v.time}</strong> — PA: ${v.systolic}/${v.diastolic} | FC: ${v.heart_rate} lpm | Glucosa: ${v.glucose_pre}/${v.glucose_post} mg/dL
            ${v.systolic > 120 || v.diastolic > 70 ? ' ⚠️ PA' : ''}
            ${v.glucose_post > 180 ? ' ⚠️ Glucosa' : ''}
        </div>`;
    }).join('');
}

// ==================== MEDICAMENTOS ====================
async function loadMedications() {
    try {
        const res = await fetch(`${API_BASE}/api/medications`);
        const data = await res.json();
        currentMeds = data; // Guardar en variable global para la alarma
        renderMedications(data);
    } catch (e) { console.error('Error meds:', e); }
}

function renderMedications(data) {
    const container = document.getElementById('meds-list');
    const savedTimes = getMedCustomTimes();
    container.innerHTML = data.map(med => {
        const defaultTime = DEFAULT_MED_TIMES[med.time_of_day] || '08:00';
        const customTime  = savedTimes[med.id] || defaultTime;
        return `
        <div class="med-card ${med.taken ? 'taken' : ''}" id="med-${med.id}">
            <div class="med-info">
                <h3>${med.name}</h3>
                <p>${med.dose} — ${med.time_of_day}</p>
                <div class="med-time-row">
                    <span class="med-time-label">⏰ Alarma:</span>
                    <input type="time" class="med-time-input"
                           value="${customTime}"
                           data-med-id="${med.id}"
                           onchange="saveMedCustomTime(${med.id}, this.value)"
                           title="Toca para cambiar la hora de esta alarma">
                </div>
            </div>
            <button class="med-toggle" onclick="toggleMedication(${med.id}, ${!med.taken})">
                ${med.taken ? '✓' : '○'}
            </button>
        </div>`;
    }).join('');
}

async function toggleMedication(id, taken) {
    try {
        await fetch(`${API_BASE}/api/medications`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, taken })
        });
        await loadMedications();
        // Mensaje de empoderamiento al tomar medicamento
        if (taken) {
            const EMPOWER_MEDS = {
                'Aspirina':       '"La aspirina mantiene su sangre fluida y protege la circulación coronaria. Escudo antitrombótico activado."',
                'Clopidogrel':    '"El clopidogrel bloquea la agregación plaquetaria. Su corazón está mejor protegido hoy."',
                'Atrovastatina':  '"La estatina cuida el endotelio de sus arterias y reduce la inflamación sistémica. Farmacología de precisión."',
                'Metformina':     '"La metformina controla su glucosa y protege su corazón de la inflamación crónica. Excelente."',
                'Dapaglifozina':  '"La dapaglifozina protege su riñón y corazón simultáneamente. Evidencia sólida a su favor."',
                'Telmisartán':   '"El telmisartán relaja sus arterias y reduce la poscarga cardíaca. Sus vasos lo agradecen."',
            };
            // buscar el nombre del medicamento en el DOM
            const card = document.getElementById(`med-${id}`);
            if (card) {
                const name = card.querySelector('h3')?.textContent?.trim() || '';
                const phrase = Object.entries(EMPOWER_MEDS).find(([k]) => name.includes(k))?.[1];
                if (phrase) showEmpower('meds-empower', phrase);
            }
        }
    } catch (e) { console.error('Error toggle med:', e); }
}

// ==================== NUTRICIÓN ====================
async function loadNutrition() {
    try {
        const res = await fetch(`${API_BASE}/api/nutrition`);
        const data = await res.json();
        nutritionData = {
            protein: data.protein_portions || 0,
            olive: data.olive_oil_portions || 0
        };
        updateNutritionUI();
    } catch (e) { console.error('Error nutrition:', e); }
}

function adjustNutrition(type, delta) {
    if (type === 'protein') {
        nutritionData.protein = Math.max(0, Math.min(5, nutritionData.protein + delta));
    } else {
        nutritionData.olive = Math.max(0, Math.min(5, nutritionData.olive + delta));
    }
    updateNutritionUI();
}

function updateNutritionUI() {
    const oliveMax = 2;
    document.getElementById('olive-count').textContent = `${nutritionData.olive} / ${oliveMax}`;
    document.getElementById('olive-bar').style.width = `${(nutritionData.olive / oliveMax) * 100}%`;
}

async function saveNutrition() {
    try {
        await fetch(`${API_BASE}/api/nutrition`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                protein_portions: nutritionData.protein,
                olive_oil_portions: nutritionData.olive
            })
        });
        showStatus('nutrition-status', '✅ Nutrición guardada');
    } catch (e) { console.error('Error guardando nutrition:', e); }
}

// ==================== PROPÓSITO ====================
async function loadPurpose() {
    try {
        const res = await fetch(`${API_BASE}/api/achievements`);
        const data = await res.json();
        if (data.activity) {
            selectedPurpose = data.activity;
            document.querySelectorAll('.purpose-btn').forEach(btn => {
                if (btn.textContent.includes(data.activity)) btn.classList.add('selected');
            });
            document.getElementById('purpose-notes').value = data.notes || '';
            showStatus('purpose-status', `✅ Hoy: ${data.activity}`);
        }
    } catch (e) { console.error('Error purpose:', e); }
}

function selectPurpose(btn, activity) {
    document.querySelectorAll('.purpose-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedPurpose = activity;
}

async function savePurpose() {
    try {
        await fetch(`${API_BASE}/api/achievements`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                activity: selectedPurpose,
                notes: document.getElementById('purpose-notes').value
            })
        });
        const EMPOWER_PURPOSE = {
            'Lectura':           '"La lectura activa sus redes neuronales prefrontales y es cardioprotectora. La mente activa protege el corazón."',
            'Caminata':          '"La caminata aumenta el tono parasimпático y reduce la frecuencia cardíaca en reposo. Cada paso cuenta."',
            'Juegos mentales':   '"La estimulación cognitiva reduce el cortisol crónico, protegiendo directamente su miocardio del estrés."',
            'Llamada familiar':  '"El vínculo afectivo seguro activa el nervio vago y el tono parasimпático. La conexión es medicina."',
            'Visita social':     '"La interacción social positiva reduce la presión arterial tanto como muchos fármacos. Excelente elección."',
            'Hobby/Oficio':      '"Ejercer su oficio mantiene activo su sentido de autonomía y propósito, factores clave en la resiliencia cardíaca."',
        };
        const phrase = selectedPurpose ? (EMPOWER_PURPOSE[selectedPurpose] || '"\u00a1Logro registrado! Cada actividad con propósito fortalece su resiliencia."') : '✅ \u00a1Excelente! Logro guardado';
        showEmpower('purpose-status', phrase);
    } catch (e) { console.error('Error guardando purpose:', e); }
}

// ==================== EMERGENCIA ====================
function scrollToEmergency() {
    document.getElementById('emergency-module').scrollIntoView({ behavior: 'smooth' });
}

async function logEmergency() {
    try {
        await fetch(`${API_BASE}/api/emergency`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reason: 'Alerta activada por usuario' })
        });
        alert('⚠️ Alerta registrada. Si tiene síntomas graves, llame a urgencias inmediatamente.');
    } catch (e) { console.error('Error emergency:', e); }
}

// ==================== UTILIDADES ====================
function showStatus(elementId, message) {
    const el = document.getElementById(elementId);
    if (el) {
        el.className = 'status-box';
        el.style.display = 'block';
        el.innerHTML = `<p style="color:var(--success);font-weight:700;margin:0;">${message}</p>`;
        setTimeout(() => {
            if (el.innerHTML.includes(message)) {
                el.innerHTML = '';
                el.style.display = 'none';
            }
        }, 3000);
    }
}

function showEmpower(elementId, message) {
    const el = document.getElementById(elementId);
    if (el) {
        el.className = 'empower-box';
        el.style.display = 'block';
        el.innerHTML = message;
        setTimeout(() => {
            if (el.innerHTML === message) {
                el.innerHTML = '';
                el.style.display = 'none';
                el.className = 'status-box';
            }
        }, 7000);
    }
}

// ==================== PROTEÍNA MODAL ====================

// Mapeo de categorías a IDs de grid en el HTML
const CAT_GRID_MAP = {
    'Huevo':                          'grid-Huevo',
    'Pescados y Mariscos':            'grid-Pescados',
    'Aves (Carne Blanca)':            'grid-Aves',
    'Proteína Vegetal (Leguminosas)': 'grid-Vegetal',
    'Proteína Vegetal':              'grid-Vegetal',
    'Granos y Semillas':             'grid-Granos',
};

function buildFoodGrid() {
    PROTEIN_FOODS.forEach(food => {
        const gridId = CAT_GRID_MAP[food.categoria] || 'grid-Vegetal';
        const grid = document.getElementById(gridId);
        if (!grid) return;
        const card = document.createElement('button');
        card.className = 'food-card';
        card.onclick = () => addFoodProtein(food);
        card.innerHTML = `
            <div class="food-card-name">${food.nombre}</div>
            <div class="food-card-portion">${food.porcion_estandar}</div>
            <div class="food-card-protein">+${food.gramos_proteina_por_porcion}g proteína</div>
            <div class="food-card-tip">${food.nota_salud}</div>
        `;
        grid.appendChild(card);
    });
}

async function loadProteinEntries() {
    try {
        const res = await fetch(`${API_BASE}/api/protein-entries`);
        const data = await res.json();
        proteinEntries = data.entries || [];
        proteinTotal = data.total_grams || 0;
        updateProteinSummaryUI();
        renderModalEntries();
    } catch(e) { console.error('Error proteína:', e); }
}

function updateProteinSummaryUI() {
    const pct = Math.min(100, (proteinTotal / PROTEIN_GOAL) * 100);
    // Barra del módulo principal
    const bar = document.getElementById('protein-grams-bar');
    const label = document.getElementById('protein-grams-label');
    if (bar) bar.style.width = pct + '%';
    if (label) label.textContent = `${proteinTotal} / ${PROTEIN_GOAL} g`;
    // Mini lista del módulo principal
    const list = document.getElementById('protein-entries-list');
    if (list) {
        if (proteinEntries.length === 0) {
            list.innerHTML = '<p style="color:#888;font-size:0.9rem;text-align:center;margin:4px 0;">Sin registros aún</p>';
        } else {
            list.innerHTML = proteinEntries.map(e => `
                <div class="protein-mini-entry">
                    <span class="pme-name">${e.food_name}</span>
                    <span class="pme-grams">+${e.grams_protein}g</span>
                    <button class="pme-del" onclick="deleteProteinEntry(${e.id})" title="Eliminar">×</button>
                </div>
            `).join('');
        }
    }
    // Barra del modal
    const mBar = document.getElementById('modal-total-progress');
    const mLabel = document.getElementById('modal-total-grams');
    if (mBar) mBar.style.width = pct + '%';
    if (mLabel) mLabel.textContent = proteinTotal;
}

function renderModalEntries() {
    const el = document.getElementById('modal-entries-list');
    if (!el) return;
    if (proteinEntries.length === 0) {
        el.innerHTML = '<p style="color:#888;text-align:center;">Sin registros aún</p>';
        return;
    }
    el.innerHTML = proteinEntries.map(e => `
        <div class="modal-entry-row">
            <div>
                <div class="mer-name">${e.food_name}</div>
                <div class="mer-portion">${e.portion_label}</div>
            </div>
            <span class="mer-grams">+${e.grams_protein}g</span>
            <button class="mer-del" onclick="deleteProteinEntry(${e.id})" title="Eliminar">🗑️</button>
        </div>
    `).join('');
}

async function addFoodProtein(food) {
    try {
        await fetch(`${API_BASE}/api/protein-entries`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                food_id: food.id,
                food_name: food.nombre,
                grams_protein: food.gramos_proteina_por_porcion,
                portion_label: food.porcion_estandar
            })
        });
        await loadProteinEntries();
        // Flash visual en la tarjeta de alimento
        showStatus('nutrition-status', `✅ +${food.gramos_proteina_por_porcion}g de ${food.nombre} registrado`);
    } catch(e) { console.error('Error añadiendo alimento:', e); }
}

async function addManualProtein() {
    const name = document.getElementById('manual-food-name').value.trim() || 'Batido / Manual';
    const grams = parseFloat(document.getElementById('manual-grams').value) || 0;
    if (grams <= 0) { alert('Por favor ingrese un valor válido de gramos.'); return; }
    try {
        await fetch(`${API_BASE}/api/protein-entries`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                food_id: 'manual',
                food_name: name,
                grams_protein: grams,
                portion_label: 'Manual'
            })
        });
        document.getElementById('manual-food-name').value = '';
        document.getElementById('manual-grams').value = '20';
        await loadProteinEntries();
        showStatus('nutrition-status', `✅ +${grams}g de ${name} registrado`);
    } catch(e) { console.error('Error manual:', e); }
}

async function deleteProteinEntry(id) {
    try {
        await fetch(`${API_BASE}/api/protein-entries`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        await loadProteinEntries();
    } catch(e) { console.error('Error eliminando entrada:', e); }
}

function adjustManual(delta) {
    const input = document.getElementById('manual-grams');
    let val = parseFloat(input.value) || 0;
    val = Math.max(1, Math.min(200, val + delta));
    input.value = val;
}

function openProteinModal() {
    document.getElementById('protein-modal').style.display = 'flex';
    document.body.style.overflow = 'hidden';
    loadProteinEntries();
}

function closeProteinModal() {
    document.getElementById('protein-modal').style.display = 'none';
    document.body.style.overflow = '';
}

function closeProteinModalOutside(event) {
    if (event.target === document.getElementById('protein-modal')) closeProteinModal();
}

function switchTab(tab) {
    document.getElementById('panel-foods').style.display = tab === 'foods' ? 'block' : 'none';
    document.getElementById('panel-manual').style.display = tab === 'manual' ? 'block' : 'none';
    document.getElementById('tab-foods').classList.toggle('active', tab === 'foods');
    document.getElementById('tab-manual').classList.toggle('active', tab === 'manual');
}

// ==================== HISTORIAL MODAL ====================

async function openHistoryModal() {
    document.getElementById('history-modal').style.display = 'flex';
    document.body.style.overflow = 'hidden';
    // Set today as default date
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('history-date-input').value = today;
    await loadHistoryDates();
    await loadHistoryForDate();
}

function closeHistoryModal() {
    document.getElementById('history-modal').style.display = 'none';
    document.body.style.overflow = '';
}

function closeHistoryModalOutside(event) {
    if (event.target === document.getElementById('history-modal')) closeHistoryModal();
}

async function loadHistoryDates() {
    try {
        const res = await fetch(`${API_BASE}/api/dates`);
        const dates = await res.json();
        const select = document.getElementById('history-dates-select');
        select.innerHTML = '<option value="">-- Fechas con registros --</option>';
        dates.forEach(d => {
            const opt = document.createElement('option');
            opt.value = d;
            opt.textContent = formatDateLabel(d);
            select.appendChild(opt);
        });
    } catch(e) { console.error('Error cargando fechas:', e); }
}

function selectHistoryDate(val) {
    if (!val) return;
    document.getElementById('history-date-input').value = val;
    loadHistoryForDate();
}

function changeHistoryDate(delta) {
    const input = document.getElementById('history-date-input');
    if (!input.value) return;
    const d = new Date(input.value + 'T12:00:00');
    d.setDate(d.getDate() + delta);
    input.value = d.toISOString().split('T')[0];
    loadHistoryForDate();
}

async function loadHistoryForDate() {
    const date = document.getElementById('history-date-input').value;
    if (!date) return;
    const content = document.getElementById('history-content');
    content.innerHTML = '<p style="color:#aaa;text-align:center;padding:30px 0;">Cargando...</p>';
    try {
        const res = await fetch(`${API_BASE}/api/history?date=${date}`);
        const data = await res.json();
        content.innerHTML = renderHistoryContent(data);
        // sync select
        document.getElementById('history-dates-select').value = date;
    } catch(e) {
        content.innerHTML = '<p style="color:red;text-align:center;">Error al cargar el historial.</p>';
    }
}

function formatDateLabel(iso) {
    const [y,m,d] = iso.split('-');
    const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    return `${d} ${months[parseInt(m)-1]} ${y}`;
}

function renderHistoryContent(data) {
    const label = formatDateLabel(data.date);
    let html = `<h3 style="text-align:center;color:var(--primary);margin:0 0 16px;">📅 ${label}</h3>`;

    // ── CPAP ──
    html += `<div class="hist-section">
        <div class="hist-section-header">💨 Monitor CPAP</div>
        <div class="hist-section-body">`;
    if (data.cpap) {
        const ok = data.cpap.used && data.cpap.hours >= 4;
        html += `<div class="hist-row">
            <span class="hist-label">Uso de CPAP</span>
            <span class="${ok ? 'hist-ok' : 'hist-warn'}">${data.cpap.used ? `✅ Sí — ${data.cpap.hours}h` : '❌ No usado'}</span>
        </div>`;
    } else {
        html += `<p class="hist-empty">Sin registro</p>`;
    }
    html += `</div></div>`;

    // ── VITALES ──
    html += `<div class="hist-section">
        <div class="hist-section-header">🩺 Signos Vitales y Glucosa</div>
        <div class="hist-section-body">`;
    if (data.vitals && data.vitals.length > 0) {
        data.vitals.forEach(v => {
            const paOk = v.systolic < 120 && v.diastolic < 70;
            const gOk  = v.glucose_post < 180;
            html += `<div class="hist-row">
                <span class="hist-label">${v.time || ''}</span>
                <span class="hist-value">
                    <span class="${paOk ? 'hist-ok' : 'hist-warn'}">PA ${v.systolic}/${v.diastolic}</span>
                    &nbsp;·&nbsp; FC ${v.heart_rate} lpm
                    &nbsp;·&nbsp; <span class="${gOk ? 'hist-ok' : 'hist-warn'}">Glu ${v.glucose_pre}/${v.glucose_post}</span>
                </span>
            </div>`;
        });
    } else {
        html += `<p class="hist-empty">Sin registros del día</p>`;
    }
    html += `</div></div>`;

    // ── MEDICAMENTOS ──
    html += `<div class="hist-section">
        <div class="hist-section-header">💊 Medicamentos</div>
        <div class="hist-section-body">`;
    if (data.medications && data.medications.length > 0) {
        data.medications.forEach(m => {
            html += `<div class="hist-row">
                <span class="hist-label">${m.name} — ${m.dose} (${m.time_of_day})</span>
                <span class="${m.taken ? 'hist-med-taken' : 'hist-med-missed'}">${m.taken ? '✓ Tomado' : '○ No tomado'}</span>
            </div>`;
        });
    } else {
        html += `<p class="hist-empty">Sin registros</p>`;
    }
    html += `</div></div>`;

    // ── PROTEÍNA ──
    html += `<div class="hist-section">
        <div class="hist-section-header">🥩 Proteína del Día</div>
        <div class="hist-section-body">`;
    if (data.protein_entries && data.protein_entries.length > 0) {
        data.protein_entries.forEach(e => {
            html += `<div class="hist-row">
                <span class="hist-label">${e.food_name} <small>(${e.portion_label})</small></span>
                <span class="hist-ok">+${e.grams_protein}g</span>
            </div>`;
        });
        const totalOk = data.protein_total >= 60;
        html += `<div class="hist-row" style="margin-top:6px;border-top:2px solid #e0e0e0;padding-top:8px;">
            <span class="hist-label"><strong>Total</strong></span>
            <span class="${totalOk ? 'hist-ok' : 'hist-warn'}"><strong>${data.protein_total}g / 60g</strong></span>
        </div>`;
    } else {
        html += `<p class="hist-empty">Sin registros de proteína</p>`;
    }
    html += `</div></div>`;

    // ── ACEITE DE OLIVA ──
    html += `<div class="hist-section">
        <div class="hist-section-header">🫒 Nutrición</div>
        <div class="hist-section-body">`;
    if (data.nutrition) {
        const olOk = data.nutrition.olive_oil_portions >= 2;
        html += `<div class="hist-row">
            <span class="hist-label">Aceite de oliva</span>
            <span class="${olOk ? 'hist-ok' : 'hist-warn'}">${data.nutrition.olive_oil_portions} / 2 cucharadas</span>
        </div>`;
    } else {
        html += `<p class="hist-empty">Sin registro</p>`;
    }
    html += `</div></div>`;

    // ── PROPÓSITO Y LOGROS ──
    html += `<div class="hist-section">
        <div class="hist-section-header">🌟 Propósito y Logros</div>
        <div class="hist-section-body">`;
    if (data.achievement && data.achievement.activity) {
        html += `<div class="hist-row">
            <span class="hist-label">Actividad</span>
            <span class="hist-ok">✅ ${data.achievement.activity}</span>
        </div>`;
        if (data.achievement.notes) {
            html += `<div style="color:var(--text-light);font-size:0.95rem;margin-top:8px;font-style:italic;">"${data.achievement.notes}"</div>`;
        }
    } else {
        html += `<p class="hist-empty">Sin actividad registrada</p>`;
    }
    html += `</div></div>`;

    return html;
}

// ==================== ALARM ENGINE ====================
function checkNotificationBanner() {
    const banner = document.getElementById('notification-warning');
    if (!banner) return;
    if ('Notification' in window) {
        if (Notification.permission === 'granted') {
            banner.style.display = 'none';
        } else {
            banner.style.display = 'block';
        }
    } else {
        banner.innerHTML = '⚠️ Este navegador no soporta alertas de notificación.';
        banner.style.display = 'block';
    }
}

function requestNotificationPermission() {
    if ('Notification' in window) {
        Notification.requestPermission().then(permission => {
            checkNotificationBanner();
            if (permission === 'granted') {
                sendBrowserNotification("🔔 Alertas Activas", "Las notificaciones han sido habilitadas con éxito.");
            }
        });
    }
}

function sendBrowserNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
        try {
            new Notification(title, {
                body: body,
                icon: '/static/icon-192.png',
                tag: 'medication-alarm',
                requireInteraction: true // Keeps it on screen
            });
        } catch (e) {
            console.error("Browser notification failed:", e);
        }
    }
}

function playBeep(freq = 880, duration = 0.15) {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = 'square'; // buzz sound, very audible
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        
        // High volume beep
        gain.gain.setValueAtTime(0.6, audioCtx.currentTime);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
        console.error("Audio Context beep error:", e);
    }
}

function startAlarmSound() {
    if (isAlarmRinging) return;
    isAlarmRinging = true;
    
    let toggle = true;
    alarmInterval = setInterval(() => {
        if (toggle) {
            // Pulse: beep-beep
            playBeep(950, 0.18);
            setTimeout(() => { playBeep(950, 0.18); }, 220);
        }
        toggle = !toggle;
    }, 700);
}

function stopAlarmSound() {
    isAlarmRinging = false;
    if (alarmInterval) {
        clearInterval(alarmInterval);
        alarmInterval = null;
    }
}

function checkAlarmScheduler() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const currentTime = `${hh}:${mm}`;
    const todayStr = now.toISOString().split('T')[0];

    const savedTimes = getMedCustomTimes();

    // Agrupar medicamentos que disparan en este minuto y no han sido tomados
    const dueMeds = currentMeds.filter(med => {
        if (med.taken) return false;
        const defaultTime = DEFAULT_MED_TIMES[med.time_of_day] || '08:00';
        const customTime  = savedTimes[med.id] || defaultTime;
        return customTime === currentTime;
    });

    if (dueMeds.length === 0) return;

    // Evitar re-disparar en el mismo minuto para este slot
    const triggerKey = `${todayStr}-${currentTime}`;
    if (lastTriggeredAlarms.has(triggerKey)) return;
    lastTriggeredAlarms.add(triggerKey);

    // Generar etiqueta de hora legible (ej. "8:00 AM")
    const h = now.getHours();
    const period = h < 12 ? 'AM' : 'PM';
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    const label = `${h12}:${mm} ${period}`;

    triggerAlarmForMeds(dueMeds, label);
}

function triggerAlarmForMeds(meds, label) {
    if (!meds || meds.length === 0) return;

    document.getElementById('alarm-time-tag').textContent = label;
    const listEl = document.getElementById('alarm-meds-list');
    listEl.innerHTML = meds.map(m => `<li><strong>${m.name}</strong> — ${m.dose}</li>`).join('');
    document.getElementById('alarm-overlay').style.display = 'flex';

    const medNames = meds.map(m => m.name).join(', ');
    sendBrowserNotification('⏰ HORA DE MEDICAMENTOS', `Falta tomar: ${medNames}`);
    startAlarmSound();
}

// Mantener para compatibilidad con testAlarmSound
function triggerAlarm(timeOfDay, label) {
    let targetMeds = currentMeds.filter(m => !m.taken &&
        (m.time_of_day === timeOfDay || timeOfDay === 'Mañana' && m.time_of_day === 'Cada 24 hr'));
    if (targetMeds.length === 0) targetMeds = currentMeds.filter(m => !m.taken);
    triggerAlarmForMeds(targetMeds.length > 0 ? targetMeds : currentMeds, label);
}

function dismissAlarm() {
    stopAlarmSound();
    document.getElementById('alarm-overlay').style.display = 'none';
}

function testAlarmSound() {
    requestNotificationPermission();
    if (currentMeds.length === 0) {
        currentMeds = [
            { id: 99, name: 'Clopidogrel', dose: '1 tableta', time_of_day: 'Mañana', taken: false },
            { id: 98, name: 'Telmisartán', dose: '1 tableta', time_of_day: 'Cada 24 hr', taken: false }
        ];
    }
    triggerAlarmForMeds(currentMeds.filter(m => !m.taken).slice(0, 3), 'PRUEBA DE ALARMA ⏰');
}

// ==================== TRENDS AND GRAPHING ====================
let vitalsChartInstance = null;
let glucoseChartInstance = null;
let trendsDataCache = [];

function switchTrendTab(tab) {
    const vitalsPanel = document.getElementById('trend-vitals-panel');
    const glucosePanel = document.getElementById('trend-glucose-panel');
    if (vitalsPanel) vitalsPanel.style.display = tab === 'vitals' ? 'block' : 'none';
    if (glucosePanel) glucosePanel.style.display = tab === 'glucose' ? 'block' : 'none';
    
    const btnVitals = document.getElementById('btn-trend-vitals');
    const btnGlucose = document.getElementById('btn-trend-glucose');
    if (btnVitals) btnVitals.classList.toggle('active', tab === 'vitals');
    if (btnGlucose) btnGlucose.classList.toggle('active', tab === 'glucose');
    
    // Force Chart.js resizing/drawing updates
    if (tab === 'vitals' && vitalsChartInstance) vitalsChartInstance.resize();
    if (tab === 'glucose' && glucoseChartInstance) glucoseChartInstance.resize();
}

async function loadVitalsTrends() {
    try {
        const res = await fetch(`${API_BASE}/api/vitals/trends`);
        const data = await res.json();
        trendsDataCache = data;
        renderTrendsCharts(data);
    } catch(e) {
        console.error("Error loading trends:", e);
    }
}

function renderTrendsCharts(data) {
    const vitalsPanel = document.getElementById('trend-vitals-panel');
    const glucosePanel = document.getElementById('trend-glucose-panel');
    
    if (!data || data.length === 0) {
        if (vitalsPanel) vitalsPanel.innerHTML = '<p style="color:#aaa;text-align:center;padding:80px 0;font-weight:600;">Registre sus signos vitales para ver las tendencias gráficas.</p>';
        if (glucosePanel) glucosePanel.innerHTML = '<p style="color:#aaa;text-align:center;padding:80px 0;font-weight:600;">Registre sus signos vitales para ver las tendencias gráficas.</p>';
        return;
    }
    
    // Restore default canvases if they were replaced by empty messages
    if (vitalsPanel && !document.getElementById('vitalsChart')) {
        vitalsPanel.innerHTML = '<canvas id="vitalsChart" style="width: 100%; height: 260px;"></canvas>';
    }
    if (glucosePanel && !document.getElementById('glucoseChart')) {
        glucosePanel.innerHTML = '<canvas id="glucoseChart" style="width: 100%; height: 260px;"></canvas>';
    }
    
    // Format labels: "18 Ene 19:40"
    const labels = data.map(d => {
        const [y, m, day] = d.date.split('-');
        const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
        const shortDate = `${parseInt(day)} ${months[parseInt(m)-1]}`;
        return `${shortDate} ${d.time}`;
    });
    
    const systolicVals = data.map(d => d.systolic);
    const diastolicVals = data.map(d => d.diastolic);
    const hrVals = data.map(d => d.heart_rate);
    const glucosePreVals = data.map(d => d.glucose_pre);
    const glucosePostVals = data.map(d => d.glucose_post);
    
    // 1. Render Vitals Chart (Systolic, Diastolic, Heart Rate)
    const ctxVitals = document.getElementById('vitalsChart');
    if (ctxVitals) {
        if (vitalsChartInstance) {
            vitalsChartInstance.destroy();
        }
        vitalsChartInstance = new Chart(ctxVitals, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Sistólica (mmHg)',
                        data: systolicVals,
                        borderColor: '#d32f2f', // Red
                        backgroundColor: 'rgba(211, 47, 47, 0.1)',
                        borderWidth: 3,
                        tension: 0.35,
                        pointRadius: 4,
                        pointBackgroundColor: '#d32f2f',
                        fill: false
                    },
                    {
                        label: 'Diastólica (mmHg)',
                        data: diastolicVals,
                        borderColor: '#1976d2', // Blue
                        backgroundColor: 'rgba(25, 118, 210, 0.1)',
                        borderWidth: 3,
                        tension: 0.35,
                        pointRadius: 4,
                        pointBackgroundColor: '#1976d2',
                        fill: false
                    },
                    {
                        label: 'Pulso (lpm)',
                        data: hrVals,
                        borderColor: '#ff9800', // Orange
                        backgroundColor: 'rgba(255, 152, 0, 0.1)',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        tension: 0.35,
                        pointRadius: 3,
                        pointBackgroundColor: '#ff9800',
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: { boxWidth: 12, font: { weight: 'bold', family: 'inherit' } }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { font: { size: 10 } }
                    },
                    y: {
                        suggestedMin: 50,
                        suggestedMax: 150,
                        grid: { color: '#f0f0f0' },
                        ticks: { font: { weight: 'bold' } }
                    }
                }
            }
        });
    }
    
    // 2. Render Glucose Chart (Preprandial, Postprandial)
    const ctxGlucose = document.getElementById('glucoseChart');
    if (ctxGlucose) {
        if (glucoseChartInstance) {
            glucoseChartInstance.destroy();
        }
        glucoseChartInstance = new Chart(ctxGlucose, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Preprandial (Ayunas)',
                        data: glucosePreVals,
                        borderColor: '#2e7d32', // Green
                        backgroundColor: 'rgba(46, 125, 50, 0.1)',
                        borderWidth: 3,
                        tension: 0.35,
                        pointRadius: 4,
                        pointBackgroundColor: '#2e7d32',
                        fill: false
                    },
                    {
                        label: 'Postprandial (Post-comida)',
                        data: glucosePostVals,
                        borderColor: '#7b1fa2', // Purple
                        backgroundColor: 'rgba(123, 31, 162, 0.1)',
                        borderWidth: 3,
                        tension: 0.35,
                        pointRadius: 4,
                        pointBackgroundColor: '#7b1fa2',
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: { boxWidth: 12, font: { weight: 'bold', family: 'inherit' } }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { font: { size: 10 } }
                    },
                    y: {
                        suggestedMin: 70,
                        suggestedMax: 200,
                        grid: { color: '#f0f0f0' },
                        ticks: { font: { weight: 'bold' } }
                    }
                }
            }
        });
    }
}


// ==================== REHABILITACIÓN Y FUERZA ====================

const REHAB_TASKS = [
    { id: 'rehab-1', text: 'Me levanté y me moví al menos 3 min cada 40 minutos.' },
    { id: 'rehab-2', text: '15 min de bicicleta estática a ritmo suave y constante.' },
    { id: 'rehab-3', text: 'Realicé mis ejercicios con banda elástica ligera.' },
    { id: 'rehab-4', text: 'Exhalé el aire en cada esfuerzo — sin aguantar la respiración. ✓ Corazón protegido.' },
];

function initRehabAccordion() {
    const headers = document.querySelectorAll('.rehab-header');
    headers.forEach(header => {
        header.addEventListener('click', () => {
            const isExpanded = header.getAttribute('aria-expanded') === 'true';
            // Cerrar todos
            headers.forEach(h => {
                h.setAttribute('aria-expanded', 'false');
                const c = document.getElementById(h.getAttribute('aria-controls'));
                if (c) c.style.maxHeight = null;
                const icon = h.querySelector('.rehab-icon');
                if (icon) icon.style.transform = '';
            });
            // Abrir el actual si estaba cerrado
            if (!isExpanded) {
                header.setAttribute('aria-expanded', 'true');
                const content = document.getElementById(header.getAttribute('aria-controls'));
                if (content) content.style.maxHeight = content.scrollHeight + 'px';
                const icon = header.querySelector('.rehab-icon');
                if (icon) icon.style.transform = 'rotate(45deg)';
            }
        });
    });
}

function initRehabChecklist() {
    const container = document.getElementById('rehab-checklist');
    if (!container) return;

    // Reset de 24 horas basado en fecha (YYYY-MM-DD)
    const todayKey = new Date().toISOString().split('T')[0];
    const storedDay = localStorage.getItem('rehabChecklistDay');
    if (storedDay !== todayKey) {
        localStorage.removeItem('rehabChecklistState');
        localStorage.setItem('rehabChecklistDay', todayKey);
    }

    const savedState = JSON.parse(localStorage.getItem('rehabChecklistState')) || {};

    container.innerHTML = '';
    REHAB_TASKS.forEach(task => {
        const isChecked = !!savedState[task.id];
        const label = document.createElement('label');
        label.className = 'rehab-task-label' + (isChecked ? ' rehab-done' : '');
        label.innerHTML = `
            <input type="checkbox" id="${task.id}" ${isChecked ? 'checked' : ''} style="opacity:0;position:absolute;width:0;height:0;">
            <span class="rehab-checkbox" aria-hidden="true"></span>
            <span class="rehab-task-text">${task.text}</span>
        `;
        container.appendChild(label);

        label.querySelector('input').addEventListener('change', e => {
            const state = JSON.parse(localStorage.getItem('rehabChecklistState')) || {};
            state[task.id] = e.target.checked;
            localStorage.setItem('rehabChecklistState', JSON.stringify(state));
            label.classList.toggle('rehab-done', e.target.checked);
            checkRehabCompletion();
        });
    });

    checkRehabCompletion();
}

function checkRehabCompletion() {
    const inputs = document.querySelectorAll('#rehab-checklist input[type="checkbox"]');
    const successEl = document.getElementById('rehab-success');
    if (!successEl || inputs.length === 0) return;
    const allDone = Array.from(inputs).every(i => i.checked);
    successEl.classList.toggle('rehab-success-visible', allDone);
    successEl.setAttribute('aria-hidden', allDone ? 'false' : 'true');
}

