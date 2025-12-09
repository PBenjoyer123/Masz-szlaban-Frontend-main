// deny.js - Obsługa zablokowanych pojazdów

// KONFIGURACJA API
const API_BASE_URL = 'http://localhost:3000'; 
const DEVICES_API_URL = API_BASE_URL + '/denylist/';

// ŁADOWANIE LISTY
async function loadExcludedCars() {
    try {
        const response = await fetch(DEVICES_API_URL);
        if (!response.ok) throw new Error("Błąd pobierania danych");

        const data = await response.json();
        const cars = data.vehicles || [];

        const tableBody = document.getElementById("car-table-body");
        tableBody.innerHTML = "";

        cars.forEach(car => addCarRow(car.plate, car.comment));
    } catch (err) {
        console.error("Błąd ładowania pojazdów:", err);
    }
}

// DODAWANIE WIERSZA
function addCarRow(plate, comment) {
    const tableBody = document.getElementById("car-table-body");
    const tr = document.createElement("tr");

    tr.innerHTML = `
        <td>${plate}</td>
        <td>${comment || ""}</td>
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

    menu.addEventListener("click", (e) => {
        e.stopPropagation();
        document.querySelectorAll('.options-menu').forEach(m => m.classList.remove('active'));
        menu.classList.toggle('active');
    });

    // USUWANIE
    row.querySelector(".delete-btn").addEventListener("click", async () => {
        const plateToRemove = row.children[0].textContent;
        try {
            const response = await fetch(DEVICES_API_URL, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ plate: plateToRemove })
            });
            if (!response.ok) throw new Error("Nie udało się usunąć");
            row.remove();
        } catch (err) {
            console.error(err);
            alert("Błąd usuwania");
        }
    });

}

document.addEventListener("click", () => {
    document.querySelectorAll('.options-menu').forEach(m => m.classList.remove('active'));
});

// --- MODAL DODAWANIA ---
const addBtn = document.getElementById('add-car-btn');
const modal = document.getElementById('add-modal');
const regInput = document.getElementById('reg-input');
const regCommentInput = document.getElementById('reg-comment-input');
const saveBtn = document.getElementById('save-car');
const cancelBtn = document.getElementById('cancel-car');

if(addBtn) {
    addBtn.addEventListener('click', () => {
        regInput.value = "";
        if(regCommentInput) regCommentInput.value = "";
        modal.classList.remove('hidden');
        regInput.focus();
    });
}

if(cancelBtn) {
    cancelBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// ZAPIS NOWEGO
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

// --- MODAL EDYCJI ---
const editModal = document.getElementById('edit-modal');
const editRegInput = document.getElementById('edit-reg-input');
const editCommentInput = document.getElementById('edit-comment-input');
const saveEditBtn = document.getElementById('save-edit-car');
const cancelEditBtn = document.getElementById('cancel-edit-car');
let rowBeingEdited = null;

function openEditModal(row) {
    rowBeingEdited = row;
    editRegInput.value = row.children[0].textContent;
    editCommentInput.value = row.children[1].textContent;
    editModal.classList.remove('hidden');
    editRegInput.focus();
}

if(cancelEditBtn) {
    cancelEditBtn.addEventListener('click', () => {
        editModal.classList.add('hidden');
        rowBeingEdited = null;
    });
}

if(saveEditBtn) {
    saveEditBtn.addEventListener('click', async () => {
        const newPlate = editRegInput.value.trim();
        const newComment = editCommentInput.value.trim();
        if (!newPlate) { alert("Podaj numer"); return; }
        if (!rowBeingEdited) return;

        const oldPlate = rowBeingEdited.children[0].textContent;

        try {
            const response = await fetch(`${DEVICES_API_URL}${oldPlate}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ plate: newPlate, comment: newComment })
            });
            if (!response.ok) throw new Error("Błąd edycji");

            rowBeingEdited.children[0].textContent = newPlate;
            rowBeingEdited.children[1].textContent = newComment;
            editModal.classList.add('hidden');
            rowBeingEdited = null;
        } catch (err) {
            console.error(err);
            alert("Błąd edycji");
        }
    });
}

loadExcludedCars();