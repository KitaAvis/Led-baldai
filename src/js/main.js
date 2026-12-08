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

// Užklausos forma: siunčiama be perkrovimo; šaltinis (utm iš reklamos) prisegamas prie laiško.
const uzk = document.getElementById('uzklausa');
if (uzk) {
  const msg = uzk.querySelector('.uzk__msg');
  uzk.elements['Šaltinis'].value = (location.search.slice(1) || 'tiesiogiai').slice(0, 200);
  if (location.search.includes('aciu')) msg.textContent = 'Ačiū! Užklausą gavome — paskambinsime.';
  uzk.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = uzk.querySelector('button');
    btn.disabled = true;
    msg.textContent = 'Siunčiama…';
    try {
      const r = await fetch(uzk.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
        method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(uzk),
      });
      if (!r.ok) throw new Error(r.status);
      uzk.reset();
      msg.textContent = 'Ačiū! Užklausą gavome — paskambinsime.';
    } catch {
      msg.textContent = 'Nepavyko išsiųsti. Paskambinkite: +370 622 36796.';
    } finally {
      btn.disabled = false;
    }
  });
}
