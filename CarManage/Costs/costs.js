const API_URL = "http://localhost:3000/settings/costs/";
//const API_URL = "http://localhost:3000/api/costs";
const DAYS_CONFIG = [
    { key: 'monday', label: 'Poniedziałek' },
    { key: 'tuesday', label: 'Wtorek' },
    { key: 'wednesday', label: 'Środa' },
    { key: 'thursday', label: 'Czwartek' },
    { key: 'friday', label: 'Piątek' },
    { key: 'saturday', label: 'Sobota' },
    { key: 'sunday', label: 'Niedziela' }
];

// --- POMOCNICZE (CZAS) ---
function minutesToTime(totalMinutes) {
    if (isNaN(totalMinutes) || totalMinutes === null) return "00:00";
    const h = Math.floor(totalMinutes / 60).toString().padStart(2, '0');
    const m = (totalMinutes % 60).toString().padStart(2, '0');
    return `${h}:${m}`;
}

function timeToMinutes(timeStr) {
    if (!timeStr) return 0;
    const [h, m] = timeStr.split(':').map(Number);
    return (h * 60) + (m || 0);
}

// --- INIT ---
async function init() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Błąd sieci");
        const data = await response.json();
        
        renderTabs(data);
        activateTab('monday');

    } catch (err) {
        console.error(err);
        document.getElementById('tabs-content').innerHTML = 
            `<p style="color:red; text-align:center; padding:20px;">Błąd pobierania danych. Upewnij się, że serwer działa.</p>`;
    }
}

// --- RENDEROWANIE ---
function renderTabs(data) {
    const navContainer = document.getElementById('tabs-nav');
    const contentContainer = document.getElementById('tabs-content');
    
    navContainer.innerHTML = '';
    contentContainer.innerHTML = '';

    DAYS_CONFIG.forEach(day => {
        // 1. Przycisk
        const btn = document.createElement('div');
        btn.className = 'tab-btn';
        btn.textContent = day.label;
        btn.dataset.target = day.key;
        btn.addEventListener('click', () => activateTab(day.key));
        navContainer.appendChild(btn);

        // 2. Panel
        const pane = document.createElement('div');
        pane.className = 'tab-pane';
        pane.id = `pane-${day.key}`;
        
        const rulesContainer = document.createElement('div');
        rulesContainer.className = 'rules-list';
        pane.appendChild(rulesContainer);

        const rules = data[day.key] || [];
        

        rules.forEach(rule => {
            rulesContainer.insertAdjacentHTML('beforeend', generateRuleRowHTML(rule));
        });

        // Inicjalizacja stanu (disabled/enabled)
        updateAllToggles(pane);

        // Przycisk Dodaj
        const addBtnContainer = document.createElement('div');
        addBtnContainer.className = 'add-rule-container';
        addBtnContainer.innerHTML = `<button type="button" class="add-rule-btn">+ Dodaj kolejną taryfę</button>`;
        
        addBtnContainer.querySelector('button').addEventListener('click', () => {
            rulesContainer.insertAdjacentHTML('beforeend', generateRuleRowHTML({ 
                after: 0, 
                set: 0, 
                every: 0, 
                increase: 0 
            }));
            updateAllToggles(pane);
        });

        pane.appendChild(addBtnContainer);
        contentContainer.appendChild(pane);
    });

    // Event Delegation
    contentContainer.addEventListener('click', (e) => {
        if (e.target.closest('.remove-rule-btn')) {
            const row = e.target.closest('.rule-row');
            row.remove();
        }
    });

    contentContainer.addEventListener('change', (e) => {
        if (e.target.classList.contains('increase-toggle')) {
            toggleIncreaseFields(e.target);
        }
    });
}

function generateRuleRowHTML(rule) {
    const afterTime = minutesToTime(rule.after);
    const everyTime = minutesToTime(rule.every);
    const isChecked = (rule.increase > 0) ? 'checked' : '';

    return `
    <div class="rule-row">
        <div class="input-group-horizontal">
            <label>Po czasie</label>
            <div class="input-wrapper">
                <input type="time" class="field-after time-input" value="${afterTime}" step="60" required>
            </div>
        </div>

        <span class="text-separator">koszt</span>

        <div class="input-group-horizontal">
            <div class="input-wrapper">
                <input type="number" class="field-set" value="${rule.set}" step="0.01" placeholder="0.00">
                <div class="unit">PLN</div>
            </div>
        </div>

        <div class="checkbox-group" style="margin-left: 10px;">
            <label>
                <input type="checkbox" class="increase-toggle" ${isChecked}>
                Zwiększaj
            </label>
        </div>

        <div class="increase-section">
            <span class="text-separator">o</span>
            <div class="input-group-horizontal">
                <!-- Klasa field-increase używana do walidacji -->
                <div class="input-wrapper input-wrapper-increase">
                    <input type="number" class="field-increase" value="${rule.increase}" step="0.01" placeholder="0.00">
                    <div class="unit">PLN</div>
                </div>
            </div>

            <span class="text-separator">co</span>

            <div class="input-group-horizontal">
                <div class="input-wrapper input-wrapper-every">
                    <input type="time" class="field-every time-input" value="${everyTime}" step="60">
                </div>
            </div>
        </div>

        <button type="button" class="remove-rule-btn" title="Usuń">🗑️</button>
    </div>
    `;
}

function toggleIncreaseFields(checkbox) {
    const row = checkbox.closest('.rule-row');
    const section = row.querySelector('.increase-section');
    const inputs = section.querySelectorAll('input');
    const wrappers = section.querySelectorAll('.input-wrapper');
    const increaseInputWrapper = row.querySelector('.input-wrapper-increase'); // Wrapper pola kwoty

    if (checkbox.checked) {
        section.classList.remove('disabled');
        inputs.forEach(input => input.disabled = false);
        wrappers.forEach(w => w.classList.remove('disabled'));
    } else {
        section.classList.add('disabled');
        inputs.forEach(input => input.disabled = true);
        wrappers.forEach(w => w.classList.add('disabled'));
        
        // Resetujemy ewentualne czerwone ramki po błędach walidacji, jeśli użytkownik wyłączył opcję
        if(increaseInputWrapper) {
            increaseInputWrapper.style.border = "";
            increaseInputWrapper.style.boxShadow = "";
        }
    }
}

function updateAllToggles(container) {
    container.querySelectorAll('.increase-toggle').forEach(checkbox => {
        toggleIncreaseFields(checkbox);
    });
}

function activateTab(dayKey) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.target === dayKey);
    });
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.toggle('active', pane.id === `pane-${dayKey}`);
    });
}

// --- ZAPIS ---
document.getElementById('save-costs-btn').addEventListener('click', async (e) => {
    e.preventDefault();
    const btn = e.target;
    const newCostsData = {};
    let isValid = true;
    let firstErrorTab = null;

    DAYS_CONFIG.forEach(day => {
        const dayKey = day.key;
        const pane = document.getElementById(`pane-${dayKey}`);
        const rows = pane.querySelectorAll('.rule-row');
        const dayRules = [];

        rows.forEach(row => {
            const afterStr = row.querySelector('.field-after').value;
            const everyStr = row.querySelector('.field-every').value;
            const isEnabled = row.querySelector('.increase-toggle').checked;
            
            // Pobieramy wartości
            const setVal = parseFloat(row.querySelector('.field-set').value) || 0;
            const increaseVal = parseFloat(row.querySelector('.field-increase').value) || 0;

            // --- WALIDACJA ---
            // Jeśli zwiększanie jest włączone, kwota wzrostu musi być > 0
            const increaseWrapper = row.querySelector('.input-wrapper-increase');
            if (isEnabled && increaseVal <= 0) {
                isValid = false;
                if (!firstErrorTab) firstErrorTab = dayKey; // Zapamiętaj pierwszą zakładkę z błędem
                
                // Podświetl błąd
                increaseWrapper.style.border = "1px solid #ef4444"; // Czerwona ramka
                increaseWrapper.style.boxShadow = "0 0 0 2px rgba(239, 68, 68, 0.2)";
            } else {
                // Czyścimy błąd jeśli jest ok
                increaseWrapper.style.border = "";
                increaseWrapper.style.boxShadow = "";
            }

            dayRules.push({
                after: timeToMinutes(afterStr),
                set: setVal,
                every: timeToMinutes(everyStr),
                increase: increaseVal
            });
        });

        // Sortowanie po czasie
        dayRules.sort((a, b) => a.after - b.after);
        newCostsData[dayKey] = dayRules;
    });

    if (!isValid) {
        // Jeśli są błędy: przełącz na odpowiednią zakładkę i pokaż komunikat
        if (firstErrorTab) activateTab(firstErrorTab);
        alert("Błąd walidacji: Jeśli opcja 'Zwiększaj' jest włączona, stawka wzrostu musi być większa od 0.");
        return; // PRZERYWAMY ZAPIS
    }

    try {
        btn.textContent = "Zapisywanie...";
        btn.disabled = true;
        const response = await fetch(API_URL, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newCostsData)
        });

        if (!response.ok) throw new Error("Błąd");
        alert("Zapisano zmiany!");

    } catch (err) {
        console.error(err);
        alert("Wystąpił błąd podczas zapisywania.");
    } finally {
        btn.textContent = "Zapisz Zmiany";
        btn.disabled = false;
    }
});

init();