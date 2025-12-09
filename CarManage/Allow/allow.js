// allow.js - Obsługa dozwolonych pojazdów (Allowlist)
// Kod bazuje na logice deny.js

// KONFIGURACJA API
const API_BASE_URL = 'http://localhost:3000'; 
const DEVICES_API_URL = API_BASE_URL + '/allowlist/';

// ŁADOWANIE LISTY POJAZDÓW Z BACKENDU
async function loadAllowedCars() {
    try {
        const response = await fetch(DEVICES_API_URL);
        if (!response.ok) throw new Error("Błąd pobierania danych");

        const data = await response.json();
        // Spodziewamy się formatu { vehicles: [...] } tak jak w deny
        const cars = data.vehicles || [];

        const tableBody = document.getElementById("car-table-body");
        tableBody.innerHTML = "";

        cars.forEach(car => addCarRow(car.plate, car.comment));
    } catch (err) {
        console.error("Błąd ładowania pojazdów:", err);
    }
}

// dodanie pojazdu do tabeli
function addCarRow(plate, comment) {
    const tableBody = document.getElementById("car-table-body");
    const tr = document.createElement("tr");

    // Struktura wiersza identyczna jak w deny.js
    tr.innerHTML = `
        <td>${plate}</td>
        <td>${comment ?? ""}</td>
        <td class="options-cell">
            <div class="options-menu">
                <button class="delete-btn">Usuń</button>
            </div>
        </td>
    `;

    tableBody.appendChild(tr);
    activateRowEvents(tr);
}

function activateRowEvents(row) {
    const menu = row.querySelector(".options-menu");

    // menu ...
    menu.addEventListener("click", (e) => {
        e.stopPropagation();
        document.querySelectorAll('.options-menu').forEach(m => m.classList.remove('active'));
        menu.classList.toggle('active');
    });

    // USUWANIE
    row.querySelector(".delete-btn").addEventListener("click", async () => {
        // W deny.js plate jest w pierwszej kolumnie
        const plateToRemove = row.children[0].textContent;

        try {
            const response = await fetch(DEVICES_API_URL, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ plate: plateToRemove })
            });
            if (!response.ok) throw new Error("Nie udało się usunąć pojazdu");
            row.remove();
        } catch (err) {
            console.error(err);
            alert("Błąd podczas usuwania pojazdu");
        }
    });

}

document.addEventListener("click", () => {
    document.querySelectorAll('.options-menu').forEach(m => m.classList.remove('active'));
});

// --- OBSŁUGA MODALA DODAWANIA ---
const addBtn = document.getElementById('add-car-btn');
const modal = document.getElementById('add-modal');
const regInput = document.getElementById('reg-input');
const regCommentInput = document.getElementById('reg-comment-input');
const saveBtn = document.getElementById('save-car');
const cancelBtn = document.getElementById('cancel-car');

addBtn.addEventListener('click', () => {
    regInput.value = "";
    if(regCommentInput) regCommentInput.value = "";
    modal.classList.remove('hidden');
    regInput.focus();
});

cancelBtn.addEventListener('click', () => {
    modal.classList.add('hidden');
});

// ZAPIS NOWEGO (POST)
if(saveBtn) {
    saveBtn.addEventListener('click', async () => {
        const plate = regInput.value.trim();
        const comment = regCommentInput ? regCommentInput.value.trim() : "";

        if (!plate) { alert("Podaj numer"); return; }

        try {
            const response = await fetch(DEVICES_API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ plate, comment })
            });

            if (!response.ok) throw new Error("Błąd dodawania");

            // Odświeżamy widok
            addCarRow(plate, comment);
            modal.classList.add('hidden');
        } catch (err) {
            console.error(err);
            alert("Błąd dodawania");
        }
    });
}

// --- OBSŁUGA MODALA EDYCJI ---
const editModal = document.getElementById('edit-modal');
const editRegInput = document.getElementById('edit-reg-input');
const editCommentInput = document.getElementById('edit-comment-input');
const saveEditBtn = document.getElementById('save-edit-car');
const cancelEditBtn = document.getElementById('cancel-edit-car');
let rowBeingEdited = null;

function openEditModal(row) {
    rowBeingEdited = row;
    // Kolumna 0: Plate, Kolumna 1: Comment
    editRegInput.value = row.children[0].textContent;
    editCommentInput.value = row.children[1].textContent;
    editModal.classList.remove('hidden');
    editRegInput.focus();
}

cancelEditBtn.addEventListener('click', () => {
    editModal.classList.add('hidden');
    rowBeingEdited = null;
});

// ZAPIS EDYCJI (PUT)
saveEditBtn.addEventListener('click', async () => {
    const newPlate = editRegInput.value.trim();
    const newComment = editCommentInput.value.trim();
    
    if (!newPlate) { alert("Podaj numer rejestracyjny"); return; }
    if (!rowBeingEdited) return;

    // Stara rejestracja potrzebna do URL (tak jak w deny.js)
    const oldPlate = rowBeingEdited.children[0].textContent;

    try {
        // PUT na /allowlist/:plate
        const response = await fetch(`${DEVICES_API_URL}${oldPlate}`, {
            method: "PUT", 
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                plate: newPlate,
                comment: newComment || ""
            })
        });
        if (!response.ok) throw new Error("Nie udało się zaktualizować pojazdu");

        // Aktualizacja widoku
        rowBeingEdited.children[0].textContent = newPlate;
        rowBeingEdited.children[1].textContent = newComment;

        editModal.classList.add('hidden');
        rowBeingEdited = null;
    } catch (err) {
        console.error(err);
        alert("Błąd podczas aktualizacji pojazdu");
    }
});

// Start
loadAllowedCars();