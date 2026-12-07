const menuButton = document.querySelector('.menu-toggle');
const menu = document.getElementById('hauptmenue');
const compact = window.matchMedia('(max-width: 720px)');

function showMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open && compact.matches));
  menu.hidden = compact.matches && !open;
}

menuButton.hidden = false;
showMenu(false);
compact.addEventListener('change', () => showMenu(false));
menuButton.addEventListener('click', () => showMenu(menu.hidden));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && compact.matches && !menu.hidden) {
    showMenu(false);
    menuButton.focus();
  }
});

const filterButtons = document.querySelectorAll('[data-job-filter]');
const jobCards = document.querySelectorAll('[data-job-location]');

for (const button of filterButtons) {
  button.addEventListener('click', () => {
    for (const filter of filterButtons) {
      filter.setAttribute('aria-pressed', String(button === filter));
    }
    for (const card of jobCards) {
      card.hidden = button.dataset.jobFilter !== 'all' && card.dataset.jobLocation !== button.dataset.jobFilter;
    }
  });
}

const jobChoice = document.getElementById('job-choice');
const demoForm = document.querySelector('[data-demo-form]');

if (demoForm) {
  const demoStatus = demoForm.querySelector('[data-demo-status]') ?? document.querySelector('[data-demo-status]');
  for (const choice of document.querySelectorAll('[data-job-choice]')) {
    choice.addEventListener('click', event => {
      event.preventDefault();
      jobChoice.value = choice.dataset.jobChoice;
      jobChoice.focus();
    });
  }
  demoForm.addEventListener('submit', event => {
    event.preventDefault();
    demoStatus.textContent = `Test abgeschlossen. Ausgewählt: ${jobChoice.selectedOptions[0].textContent}. Deine Auswahl bleibt in dieser Vorschau.`;
  });
  demoForm.addEventListener('change', () => { demoStatus.textContent = ''; });
}
