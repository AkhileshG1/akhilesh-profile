// Lightweight typing effect
const titles = [
  'Backend Software Engineer',
  'Software Engineer',
  'Full-Stack Software Engineer',
  'AI Engineer'
];
let titleIndex = 0;
let charIndex = 0;
let deleting = false;
const typed = document.getElementById('typed');

function typeTitle() {
  if (!typed) return;
  const title = titles[titleIndex];
  if (!deleting) {
    typed.textContent = title.slice(0, charIndex + 1);
    charIndex += 1;
    if (charIndex === title.length) {
      deleting = true;
      setTimeout(typeTitle, 1800);
      return;
    }
  } else {
    typed.textContent = title.slice(0, charIndex - 1);
    charIndex -= 1;
    if (charIndex === 0) {
      deleting = false;
      titleIndex = (titleIndex + 1) % titles.length;
    }
  }
  setTimeout(typeTitle, deleting ? 55 : 90);
}
typeTitle();

// Reveal content as it enters the viewport.
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

// Highlight the current navigation section.
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach((section) => {
    if (window.scrollY >= section.offsetTop - 120) current = section.id;
  });
  navLinks.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === `#${current}`));
}, { passive: true });

// Smooth internal navigation.
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth' });
  });
});

// Animate the headline statistics once.
function animateCounters() {
  document.querySelectorAll('.stat-num[data-target]').forEach((element) => {
    const target = Number(element.dataset.target);
    const suffix = element.dataset.suffix || '';
    let value = 0;
    const step = Math.max(target / 50, 0.5);
    const timer = setInterval(() => {
      value = Math.min(value + step, target);
      element.innerHTML = `${Math.round(value)}<span>${suffix}</span>`;
      if (value >= target) clearInterval(timer);
    }, 20);
  });
}
const stats = document.querySelector('.hero-stats');
if (stats) {
  const statsObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      animateCounters();
      statsObserver.disconnect();
    }
  }, { threshold: 0.5 });
  statsObserver.observe(stats);
}

// Mobile navigation.
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-links');
navToggle?.addEventListener('click', () => {
  const open = navMenu.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(open));
});
navMenu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  navMenu.classList.remove('open');
  navToggle?.setAttribute('aria-expanded', 'false');
}));
