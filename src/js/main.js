import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/archivo/wdth-italic.css';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import '../css/main.css';

import { initHeroVideo } from './video.js';
import { initScroll } from './scroll.js';

document.documentElement.classList.add('js');

const media = {
  reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  mobile: window.matchMedia('(max-width: 768px)').matches,
};

const video = initHeroVideo(media);
initScroll({ video, ...media });

// Svetainės įvykiai be slapukų → Google forma „LED Baldai — svetainės įvykiai“ (manobaldai.info@gmail.com).
// Siunčiama tik įvykio vardas ir šaltinis (nuorodos parametrai, pvz. s=meta) — jokių asmens duomenų.
// sendBeacon nueina ir tada, kai paspaudus „Skambinti“ / WhatsApp naršyklė išeina iš puslapio.
// fbclid (Facebook prideda kiekvienam paspaudimui) išmetamas — kitaip kiekvienas reklamos lankytojas tampa atskiru šaltiniu.
const q = new URLSearchParams(location.search);
q.delete('fbclid');
const SALTINIS = (q.toString() || 'tiesiogiai').slice(0, 200);
const ivykis = (vardas) => navigator.sendBeacon?.(
  'https://docs.google.com/forms/d/e/1FAIpQLSfJtU0kGF7dbuYuGwX7pXBUeLuXpMsb3Xwh0OPvrFELmS3V_g/formResponse',
  new URLSearchParams({ 'entry.1309846224': vardas, 'entry.1523272559': SALTINIS }));
ivykis('apsilankymas');
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="tel:"], a[href*="wa.me"]');
  if (a) ivykis(a.href.startsWith('tel:') ? 'skambinti' : 'whatsapp');
});

// Užklausos forma → Google forma (no-cors: atsakymo neperskaitome, todėl sėkmė = užklausa nuėjo be tinklo klaidos).
// Šaltinis (utm iš reklamos) — paslėptame lauke; „svetaine“ — spąstai robotams (žmogus jo nemato).
const uzk = document.getElementById('uzklausa');
if (uzk) {
  const msg = uzk.querySelector('.uzk__msg');
  const ACIU = 'Ačiū! Užklausą gavome — paskambinsime.';
  uzk.elements['entry.660127415'].value = SALTINIS;
  // „pamatė formą“ — vieną kartą, kai forma bent pusiau ekrane (rodo, kiek nuslenka iki jos)
  const ziuri = new IntersectionObserver(([x]) => { if (x.isIntersecting) { ivykis('pamate_forma'); ziuri.disconnect(); } }, { threshold: 0.5 });
  ziuri.observe(uzk);
  uzk.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = uzk.querySelector('button');
    const data = new FormData(uzk);
    const robotas = data.get('svetaine');
    data.delete('svetaine');
    btn.disabled = true;
    msg.textContent = 'Siunčiama…';
    try {
      if (!robotas) {
        await fetch(uzk.action, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) });
        ivykis('forma_issiusta');
      }
      uzk.reset();
      uzk.elements['entry.660127415'].value = SALTINIS;
      msg.textContent = ACIU;
    } catch {
      msg.textContent = 'Nepavyko išsiųsti. Paskambinkite: +370 622 36796.';
    } finally {
      btn.disabled = false;
    }
  });
}
