/* scripts.js 
   Form validation, interactive features, and AJAX form submission
   Enhanced with client-side validation and dynamic pricing
*/
(function(){
  'use strict';
  
  // Initialize all features on load
  document.addEventListener('DOMContentLoaded', function() {
    initFormValidation();
    initAccordions();
    initServiceDetails();
  });

  // Initialize service details functionality
  function initServiceDetails() {
    const serviceSelect = document.getElementById('service');
    if (serviceSelect) {
      serviceSelect.addEventListener('change', function(e) {
        // Hide all service details first
        document.querySelectorAll('.service-details').forEach(detail => {
          detail.classList.remove('active');
        });

        // Show selected service details
        const selectedService = e.target.value;
        if (selectedService) {
          const detailsElement = document.getElementById(selectedService + '-details');
          if (detailsElement) {
            detailsElement.classList.add('active');
          }
        }

        // Update price display
        updatePrice(selectedService);
      });
    }
  }

  // Update price display based on selected service
  function updatePrice(service) {
    const priceDisplay = document.getElementById('price-display');
    if (!priceDisplay) return;

    const prices = {
      'basic': 80,
      'valet': 150,
      'premium': 250
    };

    if (service && prices[service]) {
      priceDisplay.textContent = `Price: R${prices[service]}`;
      priceDisplay.style.display = 'block';
    } else {
      priceDisplay.style.display = 'none';
    }
  }

  /* Accordion: simple accessible accordion */
  function initAccordions(){
    document.querySelectorAll('.accordion').forEach(accordion => {
      accordion.querySelectorAll('.accordion-item').forEach(item => {
        const header = item.querySelector('.accordion-header');
        const panel = item.querySelector('.accordion-panel');
        header.setAttribute('role','button');
        header.setAttribute('aria-expanded','false');
        header.tabIndex = 0;
        header.addEventListener('click', ()=> toggle(item));
        header.addEventListener('keydown', (e)=> { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(item); } });
        function toggle(it){
          const expanded = header.getAttribute('aria-expanded') === 'true';
          header.setAttribute('aria-expanded', String(!expanded));
          it.classList.toggle('open');
          if(!expanded){ panel.style.maxHeight = panel.scrollHeight + 'px'; } else { panel.style.maxHeight = null; }
        }
        // collapse panels on load
        panel.style.maxHeight = null;
      });
    });
  }

  /* Tabs: simple tabs widget */
  function initTabs(){
    document.querySelectorAll('.tabs').forEach(tabs => {
      const tablist = tabs.querySelectorAll('[data-tab]');
      tablist.forEach(tab => {
        tab.addEventListener('click', ()=> activate(tab, tabs));
      });
    });
    function activate(tab, root){
      const key = tab.getAttribute('data-tab');
      root.querySelectorAll('[data-tab]').forEach(t=> t.classList.remove('active'));
      root.querySelectorAll('[data-panel]').forEach(p=> p.classList.remove('active'));
      tab.classList.add('active');
      const panel = root.querySelector('[data-panel="'+key+'"]');
      if(panel) panel.classList.add('active');
    }
  }

  /* Modal: open/close generic modals */
  function initModals(){
    document.querySelectorAll('[data-modal-target]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        const id = btn.getAttribute('data-modal-target');
        openModal(document.getElementById(id));
      });
    });
    document.querySelectorAll('.modal').forEach(modal => {
      modal.querySelectorAll('[data-modal-close]').forEach(c => c.addEventListener('click', ()=> closeModal(modal)));
      modal.addEventListener('click', e => { if(e.target === modal) closeModal(modal); });
    });
    document.addEventListener('keydown', e => { if(e.key === 'Escape') document.querySelectorAll('.modal.open').forEach(m => closeModal(m)); });

    function openModal(modal){ if(!modal) return; modal.classList.add('open'); document.body.style.overflow = 'hidden'; }
    function closeModal(modal){ if(!modal) return; modal.classList.remove('open'); document.body.style.overflow = ''; }
  }

  /* Lightbox: simple overlay to show clicked image larger */
  function initLightbox(){
    // create overlay
    let overlay = document.createElement('div'); overlay.className = 'lightbox-overlay';
    overlay.innerHTML = '<div class="lightbox-inner"><button class="lightbox-close" aria-label="Close">×</button><img class="lightbox-img" alt="" /><figcaption class="lightbox-caption"></figcaption></div>';
    document.body.appendChild(overlay);
    const imgEl = overlay.querySelector('.lightbox-img');
    const capEl = overlay.querySelector('.lightbox-caption');
    overlay.querySelector('.lightbox-close').addEventListener('click', ()=> overlay.classList.remove('open'));
    overlay.addEventListener('click', e=> { if(e.target === overlay) overlay.classList.remove('open'); });
    document.addEventListener('keydown', e=> { if(e.key==='Escape') overlay.classList.remove('open'); });

    document.querySelectorAll('img.lightbox').forEach(img => {
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', ()=>{
        imgEl.src = img.dataset.large || img.src;
        imgEl.alt = img.alt || '';
        capEl.textContent = img.alt || '';
        overlay.classList.add('open');
      });
    });
  }

  /* Map: initialize Leaflet map if available and map container exists */
  function initMaps(){
    if(typeof L === 'undefined') return; // Leaflet not loaded
    const mapEl = document.getElementById('map');
    if(!mapEl) return;
    // approximate coordinates for Phoenix, Durban
    const lat = -29.8035, lng = 30.9950, zoom = 14;
    const map = L.map('map').setView([lat, lng], zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors', maxZoom: 19
    }).addTo(map);
    L.marker([lat, lng]).addTo(map).bindPopup('Trinity Car Wash<br>Clayfield Drive, Phoenix').openPopup();
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    try{ initAccordions(); }catch(e){console.warn('Accordions init failed', e);}    
    try{ initTabs(); }catch(e){console.warn('Tabs init failed', e);}    
    try{ initModals(); }catch(e){console.warn('Modals init failed', e);}    
    try{ initLightbox(); }catch(e){console.warn('Lightbox init failed', e);}    
    try{ initMaps(); }catch(e){console.warn('Map init failed', e);}    
    try{ initServicesList(); }catch(e){console.warn('Services init failed', e);}    
  });

  /* Dynamic services renderer + search/filter/sort */
  function initServicesList(){
    const container = document.getElementById('services-list');
    if(!container) return; // nothing to do on pages without the list
    const data = window.SERVICES || [];

    // controls
    const input = document.getElementById('service-search');
    const cat = document.getElementById('service-category');
    const sort = document.getElementById('service-sort');

    function render(items){
      container.innerHTML = '';
      if(!items.length){ container.innerHTML = '<p class="text-muted">No services match your search.</p>'; return; }
      const grid = document.createElement('div'); grid.className = 'two-column';
      items.forEach(s => {
        const card = document.createElement('article'); card.className = 'card pop-in';
        const title = document.createElement('h3');
        title.textContent = s.title + (s.price && s.price>0 ? '  R'+s.price : '');
        const img = document.createElement('img');
        img.src = s.image;
        img.alt = s.title;
        img.className = 'img-responsive express-img-fit lightbox';
        // book link
        const btn = document.createElement('a'); btn.className = 'button'; btn.href = 'enquiry.html?service='+encodeURIComponent(s.id); btn.textContent = 'Book';
        const p = document.createElement('p'); p.textContent = s.short;
        card.appendChild(title);
        card.appendChild(img);
        card.appendChild(p);
        card.appendChild(btn);
        const wrapper = document.createElement('div'); wrapper.appendChild(card);
        grid.appendChild(wrapper);
      });
      container.appendChild(grid);
      // re-init lightbox for newly created images
      try{ initLightbox(); }catch(e){/* ignore */}
    }

    function applyFilters(){
      const q = input ? input.value.trim().toLowerCase() : '';
      const category = cat ? cat.value : 'all';
      let results = data.filter(s => {
        const matchesQ = !q || s.title.toLowerCase().includes(q) || s.short.toLowerCase().includes(q) || s.category.toLowerCase().includes(q);
        const matchesCat = category === 'all' || s.category === category;
        return matchesQ && matchesCat;
      });
      // sorting
      const sortVal = sort ? sort.value : 'default';
      if(sortVal === 'price-asc') results.sort((a,b)=> (a.price||0) - (b.price||0));
      if(sortVal === 'price-desc') results.sort((a,b)=> (b.price||0) - (a.price||0));
      if(sortVal === 'title-asc') results.sort((a,b)=> a.title.localeCompare(b.title));
      render(results);
    }

    // bind events
    if(input) input.addEventListener('input', debounce(applyFilters, 220));
    if(cat) cat.addEventListener('change', applyFilters);
    if(sort) sort.addEventListener('change', applyFilters);

    // initial render
    populateCategoryOptions(data);
    applyFilters();

    function populateCategoryOptions(items){
      if(!cat) return;
      const categories = Array.from(new Set(items.map(i=> i.category || 'other'))).sort();
      // clear existing except 'all'
      cat.innerHTML = '<option value="all">All categories</option>' + categories.map(c => `<option value="${c}">${capitalize(c)}</option>`).join('');
    }

    function capitalize(s){ return s && s[0].toUpperCase() + s.slice(1); }

    function debounce(fn, wait){ let t; return (...args)=>{ clearTimeout(t); t = setTimeout(()=> fn.apply(this,args), wait); }; }
  }

})();
