document.addEventListener("DOMContentLoaded", () => {
  const menuBtn = document.getElementById("menu-btn");
  const sidebar = document.getElementById("sidebar");
  
  // Upewnij się, że masz <div id="overlay"></div> w HTML
  const overlay = document.getElementById("overlay"); 

  // --- 1. OBSŁUGA MENU I OVERLAYA ---
  if (menuBtn && sidebar) {
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      sidebar.classList.toggle("active"); // Sidebar używa 'active' do wysuwania
      if (overlay) overlay.classList.toggle("active");
    });
  }

  // --- 2. ZAMYKANIE PO KLIKNIĘCIU W OVERLAY ---
  if (overlay) {
    overlay.addEventListener("click", () => {
      sidebar.classList.remove("active");
      overlay.classList.remove("active");
    });
  }

  // --- 3. OBSŁUGA DROPDOWNÓW ---
  document.querySelectorAll('.dropdown-btn').forEach(button => {
    button.addEventListener('click', e => {
      e.preventDefault(); 
      const parent = button.parentElement;
      parent.classList.toggle('open'); 
    });
  });
});