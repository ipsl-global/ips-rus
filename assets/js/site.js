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

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    form.querySelectorAll('[aria-invalid]').forEach(node => node.removeAttribute('aria-invalid'));
    const invalid = Array.from(form.querySelectorAll('input,textarea,select')).filter(el => !el.checkValidity());
    if (invalid.length) {
      invalid.forEach(el => { if(el.matches('input:not([type="checkbox"]),textarea')) el.setAttribute('aria-invalid', 'true'); });
      invalid[0].focus();
      invalid[0].reportValidity();
      return;
    }
    // Front-end placeholder: the form validates fields but does not send data anywhere yet.
    showDialog(t('Поля заполнены корректно. Отправка пока не подключена. Заявка не отправлена и не сохранена.','The fields are valid. Submission is not connected yet. Your enquiry has not been sent or stored.'));
    track('demo_validation_success');
  });
  form.querySelector('button[type=submit]').disabled = false;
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
