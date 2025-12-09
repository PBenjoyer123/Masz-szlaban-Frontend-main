document.addEventListener("DOMContentLoaded", () => {
    loadLayout();
});

function loadLayout() {
    // 1. Definicja HTML dla Nagłówka
    const headerHTML = `
        <header class="header">
            <button id="menu-btn" class="menu-btn">&#9776;</button>
            <h1>Masz szlaban</h1>
        </header>
    `;

    // 2. Definicja HTML dla Sidebara (Paska bocznego) + Overlay
    // Zwróć uwagę: dodajemy też <div id="overlay"> dla poprawnego działania na mobile
    const sidebarHTML = `
        <div id="overlay"></div>
        <nav id="sidebar" class="sidebar">
            <h2>Panel obsługi</h2>
            <ul>
                <li class="dropdown">
                    <a href="#" class="dropdown-btn">Zarządzaj samochodami</a>
                    <ul class="dropdown-content">
                        <li><a href="/CarManage/Allow/allow.html">Dozwolone</a></li>
                        <li><a href="/CarManage/Deny/deny.html">Zablokowane</a></li>
                    </ul>
                </li>
                <li><a href="/DeviceManage/device.html">Urządzenia</a></li> 
                <li><a href="/CarManage/Costs/costs.html">Taryfikator</a></li>
            </ul>
        </nav>
    `;

    // 3. Wstrzykiwanie HTML w odpowiednie miejsca
    const headerContainer = document.getElementById("layout-header");
    const sidebarContainer = document.getElementById("layout-sidebar");

    if (headerContainer) headerContainer.innerHTML = headerHTML;
    if (sidebarContainer) sidebarContainer.innerHTML = sidebarHTML;

    // 4. INICJALIZACJA LOGIKI (Otwieranie/Zamykanie)
    // Ponieważ wstrzyknęliśmy HTML dynamicznie, musimy podpiąć event listenery TERAZ.
    initLayoutLogic();
}

function initLayoutLogic() {
    const menuBtn = document.getElementById("menu-btn");
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("overlay");

    // Obsługa Hamburgera
    if (menuBtn && sidebar) {
        menuBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            sidebar.classList.toggle("active");
            if (overlay) overlay.classList.toggle("active");
        });
    }

    // Obsługa Overlaya (kliknięcie w tło zamyka)
    if (overlay) {
        overlay.addEventListener("click", () => {
            sidebar.classList.remove("active");
            overlay.classList.remove("active");
        });
    }

    // Obsługa Dropdownów
    const dropdownBtns = document.querySelectorAll(".dropdown-btn");
    dropdownBtns.forEach((btn) => {
        // Sprawdzamy czy nie ma już listenera, żeby nie dublować
        // (prostym sposobem jest sklonowanie węzła, ale tu zrobimy prościej)
        btn.addEventListener("click", (e) => {
            // Jeśli href="#", nie przewijaj strony
            const href = btn.getAttribute("href");
            if (!href || href === "#") {
                e.preventDefault();
            }
            
            const parentLi = btn.parentElement;
            parentLi.classList.toggle("open"); // lub "active" zależnie od CSS
        });
        
        // Opcjonalnie: Otwórz menu, jeśli jesteśmy na podstronie z tej sekcji
        if (window.location.pathname.includes("/CarManage/")) {
            btn.parentElement.classList.add("open");
        }
    });
}