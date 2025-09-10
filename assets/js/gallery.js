
// assets/js/gallery.js
(async function() {
  async function loadManifest() {
    try {
      const r = await fetch('images/manifest.json', {cache:'no-store'});
      if (!r.ok) throw new Error('fetch failed');
      return await r.json();
    } catch (e) {
      // fallback to embedded if present
      const tag = document.getElementById('image-manifest');
      if (!tag) return [];
      try { return JSON.parse(tag.textContent || '[]'); } catch { return []; }
    }
  }
  function normalize(list) {
    return list.map(it => ({
      src: /^https?:/i.test(it.src) ? it.src : ('images/' + it.src),
      title: it.title || '',
      caption: it.caption || ''
    }));
  }
  function setHero(img) {
    const el = document.getElementById('hero-img');
    if (!img || !el) return;
    el.src = img.src;
    el.alt = img.title || 'Artwork';
    el.addEventListener('error', () => {
      el.style.display = 'none';
      const p = el.parentElement;
      if (p && !p.querySelector('.missing-badge')) {
        const b = document.createElement('div'); b.className='missing-badge'; b.textContent='Missing'; p.appendChild(b);
        const t = document.createElement('div'); t.className='missing-text'; t.textContent=(img.title||'Image')+' not found in /images/. Check filename & extension.'; p.appendChild(t);
      }
    });
  }
  function setAbout(img) {
    const el = document.getElementById('about-art-img');
    if (!img || !el) return;
    el.src = img.src;
    el.alt = img.title || 'Texture detail';
    el.addEventListener('error', () => { el.style.display = 'none'; });
  }
  function buildGrid(images) {
    const grid = document.getElementById('gallery-grid');
    grid.innerHTML = '';
    images.forEach((img, i) => {
      const li = document.createElement('li');
      li.className = 'group relative';
      li.innerHTML = `
        <button data-index="${i}" class="block w-full h-full">
          <div class="aspect-4-3 overflow-hidden rounded-2xl ring-1 ring-black/5 shadow-sm img-frame">
            <img src="${img.src}" alt="${img.title}" class="w-full h-full img-contain transition-opacity duration-300 group-hover:opacity-90">
          </div>
        </button>
        <div class="mt-2">
          <div class="font-medium leading-tight">${img.title}</div>
          <div class="text-sm text-neutral-500">${img.caption}</div>
        </div>`;
      li.querySelector('img').addEventListener('error', (e) => {
        e.currentTarget.style.display='none';
        const p = e.currentTarget.parentElement;
        if (p && !p.querySelector('.missing-badge')) {
          const b = document.createElement('div'); b.className='missing-badge'; b.textContent='Missing'; p.appendChild(b);
          const t = document.createElement('div'); t.className='missing-text'; t.textContent=(img.title||'Image')+' not found in /images/. Check filename & extension.'; p.appendChild(t);
        }
      });
      grid.appendChild(li);
    });
  }
  function bootLightbox(list) {
    let idx = 0;
    const overlay = document.getElementById('overlay');
    const overlayImg = document.getElementById('overlay-img');
    const overlayTitle = document.getElementById('overlay-title');
    const overlayCap = document.getElementById('overlay-cap');
    document.getElementById('closeBtn').onclick = () => overlay.classList.remove('open');
    document.getElementById('prevBtn').onclick = () => showIndex((idx-1+list.length)%list.length);
    document.getElementById('nextBtn').onclick = () => showIndex((idx+1)%list.length);
    document.getElementById('gallery-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-index]');
      if (!btn) return;
      showIndex(parseInt(btn.getAttribute('data-index'), 10));
    });
    function showIndex(i) {
      idx = i;
      const it = list[i];
      overlayImg.style.display='';
      overlayImg.src = it.src;
      overlayTitle.textContent = it.title || '';
      overlayCap.textContent = it.caption || '';
      overlay.classList.add('open');
      overlayImg.onerror = () => {
        overlayImg.style.display='none';
        const p = overlayImg.parentElement;
        if (p && !p.querySelector('.missing-badge')) {
          const b = document.createElement('div'); b.className='missing-badge'; b.textContent='Missing'; p.appendChild(b);
          const t = document.createElement('div'); t.className='missing-text'; t.textContent=(it.title||'Image')+' not found in /images/. Check filename & extension.'; p.appendChild(t);
        }
      };
    }
  }
  const raw = await loadManifest();
  const list = normalize(raw);
  // Put "Scars of a Sunrise" first
  const i = list.findIndex(it => /scars of a sunrise/i.test(it.title || it.src));
  const hero = i >= 0 ? list[i] : list[0];
  setHero(hero);
  setAbout(list[3] || list[0] || hero);
  buildGrid(list);
  bootLightbox(list);
})();
