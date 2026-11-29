const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#main-nav');
const compact = window.matchMedia('(max-width: 39.99rem)');

function setMenu(open) {
  menuButton.hidden = !compact.matches;
  menuButton.setAttribute('aria-expanded', String(compact.matches && open));
  menu.hidden = compact.matches && !open;
}

setMenu(false);
compact.addEventListener('change', () => setMenu(false));
menuButton.addEventListener('click', () => setMenu(menu.hidden));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && compact.matches && !menu.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (!motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.04 });
  document.querySelectorAll('[data-reveal]').forEach((section) => {
    section.classList.add('reveal-ready');
    section.addEventListener('focusin', () => section.classList.add('revealed'), { once: true });
    observer.observe(section);
  });
}

const hero = document.querySelector('[data-parallax]');
if (hero && !motion.matches) {
  let scheduled = false;
  window.addEventListener('scroll', () => {
    if (scheduled || window.scrollY > hero.offsetHeight) return;
    scheduled = true;
    requestAnimationFrame(() => {
      hero.style.setProperty('--parallax', Math.min(window.scrollY * 0.08, 34) + 'px');
      scheduled = false;
    });
  }, { passive: true });
}

// Add only the public business email and verified brand social profiles.
const contact = { email: '', socials: [] }; // Social entry example: { label: 'Instagram', url: 'https://…' }
const contactForm = document.querySelector('#contact-form');
if (contactForm) {
  const businessContact = document.querySelector('#business-contact');
  const action = document.querySelector('#contact-action');
  const status = document.querySelector('#contact-status');
  const draft = document.querySelector('#contact-draft');
  if (contact.email) {
    const link = document.createElement('a');
    link.href = 'mailto:' + contact.email;
    link.textContent = contact.email;
    businessContact.replaceChildren(link);
    action.textContent = 'Open in email app';
    status.textContent = 'Your draft opens in your email app for you to review and send.';
  }
  const socialNav = document.querySelector('#social-links');
  contact.socials.forEach(({ label, url }) => {
    if (!url.startsWith('https://')) return;
    const link = document.createElement('a');
    link.textContent = label;
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    socialNav.append(link);
  });
  socialNav.hidden = !socialNav.children.length;
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(contactForm);
    draft.value = [data.get('message').trim(), '', data.get('name').trim(), data.get('email').trim()].join('\n');
    document.querySelector('#contact-draft-label').hidden = false;
    status.textContent = contact.email ? 'Draft ready. Use your email app to send it.' : 'Draft ready to copy. Direct email is currently unavailable.';
    if (contact.email) {
      window.location.href = 'mailto:' + contact.email + '?subject=Drive%20Trail%20product%20enquiry&body=' + encodeURIComponent(draft.value);
    } else {
      draft.focus();
      draft.select();
    }
  });
}
