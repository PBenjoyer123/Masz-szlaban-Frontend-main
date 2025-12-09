
document.addEventListener('DOMContentLoaded', () => {
    const API_URL = 'http://localhost:3000/settings/devices/';
    const API_BASE_URL = 'http://localhost:3000'; 
    const DEVICES_API_URL = API_BASE_URL + '/settings/devices/';
    let devicesData = [];

    const tableBody = document.getElementById('devicesTableBody');
    const addBtn = document.getElementById('addDeviceBtn');
    const modal = document.getElementById('deviceModal');
    const modalTitle = document.getElementById('modalTitle');
    const form = document.getElementById('deviceForm');
    const closeStartBtn = document.getElementById('closeModalBtn');

    const inpIndex = document.getElementById('editIndex');
    const inpName = document.getElementById('devName');
    const inpKind = document.getElementById('devKind');
    const inpAddress = document.getElementById('devAddress');


    function escapeHtml(text) {

        if (!text) return "";
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function closeModal() {
        modal.classList.add('hidden');
        closeAllDropdowns();
    }

    //walidacja ip
    function isValidIPAddress(address) {
        const parts = address.split(':');
        let ip = parts[0];
        let port = null;
        if (address.startsWith('[')) {
            const match = address.match(/^\[(.*?)\]:(\d+)$/);
            if (match) {
                ip = match[1];
                port = match[2];
            } else if (address.endsWith(']')) {
                ip = address.slice(1, -1);
            } else {
                return false;
            }
        } else if (parts.length > 1 && parts.every((p, i) => i < parts.length - 1 ? /^[0-9a-fA-F\.]+$/.test(p) : /^\d+$/.test(p) )) {
            port = parts[parts.length - 1];
            ip = parts.slice(0, parts.length - 1).join(':'); 
        } else if (parts.length > 1 && !ip.includes('.')) {
            ip = address;
            port = null; 
        } else {
            ip = address;
            port = null;
        }

        if (port !== null) {
            const portNum = parseInt(port);
            if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
                return false;
            }
        }
        
        const ipv4Regex = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        const ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/i;
        
        if (ipv4Regex.test(ip) || ipv6Regex.test(ip)) {
            return true;
        }

        return false;
    }//w walidacji występuję błąd gdy próboje się dodać ipv6 w nieskróconej formie bez [], np. 2001:0db8:0000:0000:0000:0000:0000:0001 do poprawienia?


    //obsługa menu

    //zamykanie wszystkich dropdownów
    function closeAllDropdowns() {
        document.querySelectorAll('.options-menu.active').forEach(menu => {
            menu.classList.remove('active');
        });
    }

    //obsługa kliknięcia w ...
    function toggleOptionsMenu(e) {
        e.stopPropagation(); 
        const clickedMenu = e.currentTarget.closest('.options-menu');

        document.querySelectorAll('.options-menu').forEach(m => {
            if (m !== clickedMenu) {
                m.classList.remove('active');
            }
        });

        clickedMenu.classList.toggle('active');
    }

    //akcje edytuj i usuń
    function handleEdit(e) {
        e.stopPropagation();
        const index = parseInt(e.currentTarget.getAttribute('data-index'));

        const device = devicesData[index];
        inpIndex.value = index;
        inpName.value = device.name;
        inpKind.value = device.kind; 
        inpAddress.value = device.address;
        
        modalTitle.innerText = "Edytuj urządzenie";
        modal.classList.remove('hidden');
        closeAllDropdowns();
    }

    async function handleDelete(e) {
        e.stopPropagation();
        const index = parseInt(e.currentTarget.getAttribute('data-index'));
        
        if (confirm(`Czy na pewno chcesz usunąć urządzenie: ${devicesData[index].name}?`)) {
            devicesData.splice(index, 1);
            await saveDevicesToBackend();
        }
        closeAllDropdowns();
    }
    
    //przypisanie listenerów do nowych elementów
    function setupOptionsMenuListeners() {
        document.querySelectorAll('.options-menu').forEach(menu => {
            menu.addEventListener('click', toggleOptionsMenu);
        });

        document.querySelectorAll('.btn-edit').forEach(button => {
            button.addEventListener('click', handleEdit);
        });
        
        document.querySelectorAll('.btn-delete').forEach(button => {
            button.addEventListener('click', handleDelete);
        });
    }
    
    window.addEventListener('click', closeAllDropdowns);


    //renderowanie tabeli
    function renderTable() {
        tableBody.innerHTML = '';

        if (devicesData.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="4" style="text-align:center">Brak urządzeń</td></tr>';
            return;
        }

        devicesData.forEach((device, index) => {
            const row = document.createElement('tr');
            
            row.innerHTML = `
                <td>${escapeHtml(device.name)}</td>
                <td>${escapeHtml(device.kind)}</td>
                <td>${escapeHtml(device.address)}</td>
                <td class="options-cell">
                        <div class="options-menu">
                            <span class="options-icon">⋮</span>
                            <div class="options-dropdown">
                                <button class="btn-edit" data-index="${index}">Edytuj</button>
                                <button class="btn-delete" data-index="${index}">Usuń</button> 
                            </div>
                        </div>
                    </td>
            `;
            tableBody.appendChild(row);
        });
        
        setupOptionsMenuListeners();
    }


    //pobieranie danych
    async function fetchDevices() {
        try {
            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            devicesData = data.devices || [];
            renderTable();
        } catch (error) {
            console.error("Błąd pobierania urządzeń:", error);
            alert("Nie udało się pobrać listy urządzeń.");
        }
    }

    //zapisywanie zmian
    async function saveDevicesToBackend() {
        try {
            const payload = {
                devices: devicesData
            };

            const response = await fetch(API_URL, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (response.status === 204 || response.ok) {
                fetchDevices(); 
                closeModal();
            } else {
                throw new Error("Błąd zapisu");
            }
        } catch (error) {
            console.error("Błąd zapisu:", error);
            alert("Wystąpił błąd podczas zapisywania zmian.");
        }
    }

    //listenery przycisków startowych

    addBtn.addEventListener('click', () => {
        inpIndex.value = "-1";
        inpName.value = "";
        inpKind.value = "in-gate";
        inpAddress.value = "";
        modalTitle.innerText = "Dodaj urządzenie";
        modal.classList.remove('hidden');
    });
    
    closeStartBtn.addEventListener('click', closeModal);

    //zatwierdzenieformularza
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const address = inpAddress.value.trim();

        if (!isValidIPAddress(address)) {
            alert("Nieprawidłowy adres. Wprowadź poprawny adres IPv4 lub IPv6 (opcjonalnie z portem, np. 192.168.1.1:8080 lub [::1]:80).");
            inpAddress.focus();
            return; 
        }

        const newDevice = {
            name: inpName.value.trim(),
            kind: inpKind.value,
            address: address
        };

        const index = parseInt(inpIndex.value);

        if (index === -1) {
            devicesData.push(newDevice);
        } else {
            devicesData[index] = newDevice;
        } 
        await saveDevicesToBackend();
    });

    fetchDevices();
});