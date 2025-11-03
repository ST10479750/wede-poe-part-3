document.addEventListener('DOMContentLoaded', function() {
    initAccordion();

    const servicesList = document.getElementById('services-list');
    if (!servicesList) return;

    const searchInput = document.getElementById('service-search');
    const categorySelect = document.getElementById('service-category');
    const sortSelect = document.getElementById('service-sort');

    // Set up event listeners for filters
    searchInput.addEventListener('input', filterServices);
    categorySelect.addEventListener('change', filterServices);
    sortSelect.addEventListener('change', filterServices);

    // Initial render
    filterServices();

    function filterServices() {
        const searchTerm = searchInput.value.toLowerCase();
        const category = categorySelect.value;
        const sortBy = sortSelect.value;

        const filtered = window.SERVICES
            .filter(service => 
                (service.title.toLowerCase().includes(searchTerm) || 
                 service.short.toLowerCase().includes(searchTerm)) &&
                (category === 'all' || service.category === category))
            .sort((a, b) => 
                sortBy === 'price' ? a.price - b.price : a.title.localeCompare(b.title));

        renderServices(filtered);
    }

    function renderServices(services) {
        servicesList.innerHTML = '';

        if (services.length === 0) {
            servicesList.innerHTML = `
                <div class="card center fade-in">
                    <h3>No Services Found</h3>
                    <p>Try adjusting your search criteria or category selection.</p>
                </div>`;
            return;
        }

        services.forEach(service => {
            const serviceCard = document.createElement('div');
            serviceCard.className = 'card service-card fade-in';
            
            const priceDisplay = service.price ? `<span class="price-text">R${service.price}</span>` : 
                               `<span class="price-text">Custom Quote</span>`;

            serviceCard.innerHTML = `
                <div class="service-header">
                    <h3>${service.title}</h3>
                    ${priceDisplay}
                </div>
                <p class="service-description">${service.short}</p>
                <div class="service-duration">Duration: ${service.duration}</div>
                <img src="${service.image}" 
                     alt="${service.title}" 
                     class="service-img"
                     loading="lazy">
                <div class="service-actions">
                    <a href="enquiry.html?service=${service.id}" class="button">Book Appointment</a>
                </div>
            `;

            // Attach image fallback and fade-in behavior
            servicesList.appendChild(serviceCard);
            const img = serviceCard.querySelector('img.service-img');
            if (img) {
                // Fallback SVG placeholder (data URL)
                const placeholder = 'data:image/svg+xml;utf8,' + encodeURIComponent(`
                    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="540" viewBox="0 0 800 540">
                        <rect width="100%" height="100%" fill="#eaf1fb"/>
                        <g fill="#b3c2d6" font-family="Arial, Helvetica, sans-serif" font-size="20">
                            <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle">Image not available</text>
                        </g>
                    </svg>`);

                img.addEventListener('error', function() {
                    if (img.src !== placeholder) img.src = placeholder;
                });

                img.addEventListener('load', function() {
                    img.classList.add('loaded');
                });

                // Clicking the image opens a service detail modal
                img.style.cursor = 'pointer';
                img.addEventListener('click', function(e) {
                    e.stopPropagation();
                    openServiceModal(service);
                });
            }

            // Allow clicking the card (not the button) to open modal
            serviceCard.addEventListener('click', function(e) {
                if (e.target.closest('.button')) return; // don't intercept booking link
                openServiceModal(service);
            });
        });
    }

    // Modal: render and control
    function openServiceModal(service) {
        let modal = document.getElementById('service-modal');
        if (!modal) return;
        const content = modal.querySelector('#service-modal-content');
        content.innerHTML = `
            <h2>${service.title}</h2>
            <p class="service-description">${service.short}</p>
            <div style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap;">
                <img src="${service.image}" alt="${service.title}" style="max-width:220px;border-radius:8px;" onerror="this.src='data:image/svg+xml;utf8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'400\' height=\'240\'%3E%3Crect width=\'100%25\' height=\'100%25\' fill=\'%23eaf1fb\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' dominant-baseline=\'middle\' text-anchor=\'middle\' fill=\'%23b3c2d6\' font-family=\'Arial\' font-size=\'16\'%3EImage not available%3C/text%3E%3C/svg%3E'" />
                <div>
                    <p><strong>Price:</strong> ${service.price ? 'R' + service.price : 'Custom Quote'}</p>
                    <p><strong>Duration:</strong> ${service.duration}</p>
                    <p><a href="enquiry.html?service=${service.id}" class="button">Book This Service</a></p>
                </div>
            </div>
        `;
        modal.classList.add('open');
        modal.style.opacity = '1';
        modal.style.pointerEvents = 'auto';
        modal.setAttribute('aria-hidden', 'false');
    }

    // Modal close handlers
    document.addEventListener('click', function(e) {
        const modal = document.getElementById('service-modal');
        if (!modal) return;
        if (e.target.closest('.modal-close')) {
            modal.classList.remove('open');
            modal.style.opacity = '0';
            modal.style.pointerEvents = 'none';
            modal.setAttribute('aria-hidden', 'true');
        }
    });
});

// Accordion functionality
function initAccordion() {
    document.addEventListener('click', function(e) {
        const header = e.target.closest('.accordion-header');
        if (!header) return;

        const item = header.parentElement;
        const accordion = item.closest('.accordion');
        if (!accordion) return;

        e.preventDefault();

        // Toggle clicked item
        if (item.classList.contains('active')) {
            // If it's active, just close it
            item.classList.remove('active');
            const panel = item.querySelector('.accordion-panel');
            panel.style.maxHeight = '0px';
            panel.style.opacity = '0';
        } else {
            // Close all other items in this accordion
            const activeItems = accordion.querySelectorAll('.accordion-item.active');
            activeItems.forEach(activeItem => {
                activeItem.classList.remove('active');
                const panel = activeItem.querySelector('.accordion-panel');
                panel.style.maxHeight = '0px';
                panel.style.opacity = '0';
            });

            // Open clicked item
            item.classList.add('active');
            const panel = item.querySelector('.accordion-panel');
            panel.style.maxHeight = panel.scrollHeight + 'px';
            panel.style.opacity = '1';
        }
    });
}