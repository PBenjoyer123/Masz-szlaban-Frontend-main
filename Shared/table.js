
document.querySelectorAll('.options-menu').forEach(menu => {
  menu.addEventListener('click', (e) => {
    e.stopPropagation();
    document.querySelectorAll('.options-menu').forEach(m => m.classList.remove('active'));
    menu.classList.toggle('active');
  });
});

document.addEventListener('click', () => {
  document.querySelectorAll('.options-menu').forEach(m => m.classList.remove('active'));
});

