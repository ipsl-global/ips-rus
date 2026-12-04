(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const t = (ru, english) => en ? english : ru;
  const menuButton = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const toggleMenu = (open) => {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? t('Закрыть меню','Close menu') : t('Открыть меню','Open menu'));
    mobileMenu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
  };
  menuButton.addEventListener('click', () => toggleMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
  window.addEventListener('keydown', (event) => { if(event.key === 'Escape') toggleMenu(false); });
  window.addEventListener('resize', () => { if(window.innerWidth > 1080) toggleMenu(false); });

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('js-motion');
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: 0.045, rootMargin: '0px 0px -30px 0px' });
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
  } else {
    document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
  }

  const filters = Array.from(document.querySelectorAll('[data-filter]'));
  filters.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filters.forEach(b => { b.classList.toggle('is-active', b === button); b.setAttribute('aria-pressed', String(b === button)); });
    document.querySelectorAll('.industry-card').forEach(card => { card.hidden = filter !== 'all' && card.dataset.category !== filter; });
  }));

  const dialog = document.getElementById('demo-dialog');
  const dialogMessage = document.getElementById('dialog-message');
  const showDialog = (message) => {
    dialogMessage.textContent = message;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else alert(message);
  };
  document.getElementById('dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  document.querySelectorAll('[data-info]').forEach(button => button.addEventListener('click', () => {
    const message = button.dataset.info === 'privacy'
      ? t('На этой странице будет размещена политика обработки и защиты персональных данных.','The privacy and data-processing policy will be published on this page.')
      : t('На этой странице будут размещены юридические сведения и корпоративная информация.','Legal details and corporate information will be published on this page.');
    showDialog(message);
  }));

  // Future analytics: event names only, never transmit form data. No tracker installed.
  const track = (name, details = {}) => { if (typeof window.ipsAnalytics === 'function') window.ipsAnalytics(name, details); };
  document.querySelectorAll('[data-cta]').forEach(link => link.addEventListener('click', () => track('cta_click', { placement: link.dataset.cta })));
  const form = document.getElementById('request-form');
  document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click', () => {
    const service = link.dataset.service;
    const request = document.getElementById('request');
    if (!request.value.trim()) request.value = t('Интересует направление: ','Interested in: ') + service + '. ';
  }));

  // Native HTTPS POST: Google returns an actual result page, not an opaque fetch response.
  const config = window.IPS_FORM || {};
  const submit = form.querySelector('button[type=submit]');
  const status = document.getElementById('ips-form-status');
  const testField = document.getElementById('ips-test-field');
  const testCode = document.getElementById('ips-test-code');
  const consentField = document.getElementById('ips-consent-field');
  const consent = document.getElementById('ips-consent');
  const endpointOK = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(config.endpoint || '');
  const legalURL = value => {
    try { const url = new URL(value); return url.protocol === 'https:' && url.origin === location.origin ? url.href : ''; }
    catch (_) { return ''; }
  };
  const policy = legalURL(en ? config.policyEn : config.policyRu);
  const agreement = legalURL(en ? config.consentEn : config.consentRu);
  const mode = config.mode;
  const ready = endpointOK && (mode === 'test' || (mode === 'live' && policy && agreement));
  submit.disabled = !ready;
  if (ready) {
    form.action = config.endpoint;
    if (mode === 'test') {
      testField.style.display = 'block'; testCode.disabled = false; testCode.required = true;
      status.textContent = t('Тестовый режим: только вымышленные данные. После отправки откроется страница результата Google.', 'Test mode: fictitious data only. Submission opens a Google result page.');
    } else {
      consentField.style.display = 'block'; consent.disabled = false; consent.required = true;
      document.getElementById('ips-policy-link').href = policy;
      document.getElementById('ips-consent-link').href = agreement;
      status.textContent = t('После отправки откроется страница результата.', 'Submission opens a result page.');
    }
  } else {
    status.textContent = t('Отправка пока не подключена.', 'Submission is not available yet.');
  }
  let sending = false;
  form.addEventListener('submit', event => {
    if (!ready || sending) { event.preventDefault(); return; }
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    if (!form.checkValidity()) { event.preventDefault(); form.reportValidity(); return; }
    if (mode === 'test' && !/^[^@\s]+@example\.invalid$/i.test(form.elements.email.value.trim())) {
      event.preventDefault();
      showDialog(t('Для теста укажи вымышленную почту вида test@example.invalid.', 'Use a fictitious email such as test@example.invalid.'));
      return;
    }
    sending = true; submit.disabled = true;
    status.textContent = t('Отправляем запрос…', 'Submitting enquiry…');
  });
  window.addEventListener('pageshow', () => { sending = false; submit.disabled = !ready; });
})();

(() => {
  const c = window.IPS_CONTACTS;
  const en = document.documentElement.lang === 'en';
  document.querySelectorAll('[data-contact]').forEach(el => {
    const k = el.dataset.contact;
    if (k === 'email') { el.textContent = c.email; el.href = 'mailto:' + c.email; }
    if (k === 'phone') { el.textContent = c.phoneDisplay; el.href = 'tel:' + c.phoneLink; }
    if (k === 'address') el.textContent = en ? c.addressEn : c.addressRu;
  });
  const legal = {name: en ? c.legalNameEn : c.legalNameRu,
    address: en ? c.legalAddressEn : c.legalAddressRu, inn: c.inn};
  document.querySelectorAll('[data-legal]').forEach(el => {
    const value = legal[el.dataset.legal];
    if (typeof value === 'string' && value.trim()) el.textContent = value;
  });
  const q = encodeURIComponent(c.mapQuery);
  const sources = {google:c.googleEmbed || `https://www.google.com/maps?q=${q}&z=15&output=embed&hl=${en?'en':'ru'}`,yandex:c.yandexEmbed || `https://yandex.ru/map-widget/v1/?text=${q}&z=15&lang=${en?'en_US':'ru_RU'}`};
  const urls = {google:`https://www.google.com/maps/search/?api=1&query=${q}`,yandex:`https://yandex.ru/maps/?text=${q}`};
  const frame = document.getElementById('office-map');
  const buttons = [...document.querySelectorAll('[data-map-provider]')];
  const links = [...document.querySelectorAll('[data-map-link]')];
  links.forEach(a=>a.href=urls[a.dataset.mapLink]);
  const selectMap = provider => {
    document.getElementById('map-placeholder').hidden=true;
    frame.hidden=false;
    if(frame.getAttribute('src') !== sources[provider]) frame.src=sources[provider];
    buttons.forEach(b=>{
      const active = b.dataset.mapProvider === provider;
      b.classList.toggle('is-active',active);
      b.setAttribute('aria-pressed',String(active));
    });
    links.forEach(a=>a.hidden=a.dataset.mapLink!==provider);
  };
  buttons.forEach(button=>button.addEventListener('click',()=>selectMap(button.dataset.mapProvider)));
  selectMap(en ? 'google' : 'yandex');
  const modal=document.getElementById('industry-dialog');
  let selected='';
  document.querySelectorAll('.industry-trigger').forEach(button=>button.addEventListener('click',()=>{
    selected=button.closest('.industry-card').dataset.industry;
    modal.querySelector('#industry-title').textContent=selected;
    modal.showModal();
  }));
  modal.querySelector('.industry-dialog-close').addEventListener('click',()=>modal.close());
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
  modal.querySelector('.industry-dialog-cta').addEventListener('click',()=>{
    const r=document.getElementById('request');if(!r.value.trim())r.value=(en?'Interested in: ':'Интересует направление: ')+selected+'. ';
    modal.close();
  });
})();


// Scroll to the start of the document rather than the sticky header.
document.querySelectorAll('a[href="#top"]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({top: 0, left: 0, behavior: reduced ? 'instant' : 'smooth'});
  });
});
