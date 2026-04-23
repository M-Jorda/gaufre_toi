/* ============================================================
   GAUFRE TOI !! — Scripts principaux
   ============================================================ */

'use strict';

/* ===== NAV : effet scroll ===== */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });


/* ===== NAV : menu mobile ===== */
const navToggle  = document.getElementById('navToggle');
const navLinks   = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.classList.toggle('open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Ferme le menu mobile sur clic d'un lien
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Ouvrir le menu');
    document.body.style.overflow = '';
  });
});


/* ===== SCROLL REVEAL ===== */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });

// Délai de cascade pour les enfants reveal dans un même parent
document.querySelectorAll('.reveal').forEach(el => {
  const siblings = Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal'));
  const idx = siblings.indexOf(el);
  el.style.transitionDelay = `${idx * 0.11}s`;
  revealObserver.observe(el);
});


/* ===== ANTI-SCRAPER : décodage email & téléphone ===== */
/*
 * Les coordonnées ne sont PAS en clair dans le HTML.
 * Elles sont stockées ici sous forme de tableaux de codes ASCII
 * et injectées dans le DOM au chargement — invisible aux scrapers
 * qui lisent le HTML statique.
 */
document.addEventListener('DOMContentLoaded', () => {

  // Email : gaufretoi40@gmail.com
  const emailCodes = [
    103,97,117,102,114,101,116,111,105,52,48,64,103,109,
    97,105,108,46,99,111,109
  ];

  // Téléphone : +33 7 49 96 06 09
  const phoneCodes = [
    43,51,51,32,55,32,52,57,32,57,54,32,48,54,32,48,57
  ];

  const decode = codes => codes.map(c => String.fromCharCode(c)).join('');
  const email  = decode(emailCodes);
  const phone  = decode(phoneCodes);
  const telHref = phone.replace(/\s/g, '');   // +33656802797

  const emailEl = document.getElementById('contact-email');
  const phoneEl = document.getElementById('contact-phone');

  if (emailEl) {
    emailEl.textContent = email;
    emailEl.href = 'mailto:' + email;
  }

  if (phoneEl) {
    phoneEl.textContent = phone;
    phoneEl.href = 'tel:' + telHref;
  }
});


/* ===== FORMULAIRE DE CONTACT — EmailJS ===== */
const EMAILJS_SERVICE_ID  = 'service_ai8l3g5';
const EMAILJS_TEMPLATE_ID = 'template_2oiuc8r';

const contactForm  = document.getElementById('contactForm');
const formSuccess  = document.getElementById('form-success');
const formErrorBox = document.getElementById('form-error');

if (contactForm) {
  contactForm.addEventListener('submit', async e => {
    e.preventDefault();

    // --- 1. Honeypot check ---
    const honeypot = document.getElementById('hp-website');
    if (honeypot && honeypot.value.trim() !== '') return;

    // --- 2. Validation des champs obligatoires ---
    const fields = {
      nom:  document.getElementById('f-nom'),
      mail: document.getElementById('f-email'),
      type: document.getElementById('f-type'),
      msg:  document.getElementById('f-msg'),
    };

    let valid = true;
    Object.values(fields).forEach(field => {
      const empty = !field.value.trim();
      field.classList.toggle('error', empty);
      if (empty) valid = false;
      field.addEventListener('input', () => field.classList.remove('error'), { once: true });
    });

    if (!valid) {
      formErrorBox.hidden = false;
      formErrorBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    formErrorBox.hidden = true;

    // --- 3. Envoi via EmailJS ---
    const submitBtn = contactForm.querySelector('[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Envoi en cours…';

    const templateParams = {
      from_name:  fields.nom.value.trim(),
      from_email: fields.mail.value.trim(),
      phone:      document.getElementById('f-tel').value.trim() || '—',
      event_type: document.getElementById('f-type').value,
      event_date: document.getElementById('f-date').value || '—',
      guests:     document.getElementById('f-nb').value || '—',
      message:    fields.msg.value.trim(),
    };

    try {
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);
      formSuccess.hidden = false;
      submitBtn.style.display = 'none';
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (err) {
      console.error('EmailJS error:', err);
      submitBtn.disabled = false;
      submitBtn.textContent = 'Envoyer la demande ✦';
      formErrorBox.querySelector('p').textContent = "L'envoi a échoué, réessaie ou contacte-nous directement.";
      formErrorBox.hidden = false;
      formErrorBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
}
