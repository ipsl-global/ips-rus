/* Optional analytics. Set your public counter ID only after approval. */
(() => {
  const ENABLED = true;
  const ID = 114872149; // Public Yandex Metrica counter ID.
  if (!ENABLED || !Number.isSafeInteger(ID) || ID <= 0 || location.hostname !== 'ips-personnel.ru') return;
  const en = document.documentElement.lang === 'en';
  const t = (ru, eng) => en ? eng : ru;
  const key = 'ips_analytics_choice_v1';
  const read = () => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  let loaded = false;
  let choice = read();
  function start() {
    if (loaded || choice !== 'yes') return;
    loaded = true;
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://mc.yandex.ru/metrika/tag.js?id='+ID;
    document.head.appendChild(script);
    window.ym(ID, 'init', {webvisor:false, clickmap:false, trackLinks:false, ecommerce:false, accurateTrackBounce:true, disableYtm:true});
  }
  const goals = new Set(['cta_click','enquiry_success','contact_email','contact_phone','video_play']);
  window.ipsAnalytics = name => { if (choice === 'yes' && loaded && goals.has(name)) window.ym(ID, 'reachGoal', name); };
  document.addEventListener('click', e => {
    const el = e.target.closest('a[data-contact]');
    if (el && ['email','phone'].includes(el.dataset.contact)) window.ipsAnalytics('contact_'+el.dataset.contact);
  });
  const settings = document.createElement('button');
  settings.type = 'button'; settings.textContent = t('Настройки аналитики','Analytics settings');
  settings.style.cssText = 'background:none;color:inherit;text-decoration:underline;border:0;padding:8px 0;cursor:pointer;font:inherit';
  (document.querySelector('.footer-bottom') || document.body).append(settings);
  const panel = document.createElement('section');
  panel.hidden = true;
  panel.setAttribute('aria-label',t('Настройки аналитики','Analytics settings'));
  panel.style.cssText = 'position:fixed;bottom:16px;left:16px;right:16px;max-width:560px;margin:auto;background:#fff;color:#242830;border:1px solid #777;border-radius:10px;box-shadow:0 4px 20px #0004;padding:18px;z-index:9999;font:15px/1.5 system-ui';
  const p = document.createElement('p'); p.textContent = t('Разрешить Яндекс Метрику для оценки посещаемости? Без согласия счётчик не загружается. Отказ не влияет на работу сайта.','Allow Yandex Metrica to measure site usage? The counter is not loaded without your permission. Declining does not affect site functionality.');
  const a = document.createElement('a'); a.href = en ? '/en/privacy.html' : '/privacy.html'; a.textContent = t('Политика обработки данных','Privacy policy'); a.style.color='#92202c';
  panel.append(p,a,document.createElement('br'));
  for (const [value,label] of [['yes',t('Разрешить','Allow')],['no',t('Отклонить','Decline')]]) {
    const b = document.createElement('button'); b.type='button'; b.textContent=label;
    b.style.cssText='margin:10px 8px 0 0;padding:8px 14px;background:white;color:#242830;border:1px solid #555;border-radius:5px;cursor:pointer';
    b.onclick=()=>{choice=value;let saved=false;try{localStorage.setItem(key,value);saved=true;}catch(_){}panel.hidden=true;if(value==='yes')start();else if(loaded){try{window.ym(ID,'destruct');}catch(_){} if(saved) location.reload();}};
    panel.append(b);
  }
  document.body.append(panel);
  settings.onclick=()=>{panel.hidden=!panel.hidden;};
  if (choice === 'yes') start(); else if (choice !== 'no') panel.hidden=false;
})();
