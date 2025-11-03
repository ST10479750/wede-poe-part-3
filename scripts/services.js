/* Services page functionality */
document.addEventListener('DOMContentLoaded', function() {
    initializeServices();
});

function initializeServices() {
    const searchInput = document.getElementById('service-search');
    const categorySelect = document.getElementById('service-category');
    const sortSelect = document.getElementById('service-sort');
    const servicesList = document.getElementById('services-list');

    if (!searchInput || !categorySelect || !sortSelect || !servicesList || !window.SERVICES) {
        console.error('Required elements or services data not found');
        return;
    }

    // Set up event listeners
    searchInput.addEventListener('input', updateServicesList);
    categorySelect.addEventListener('change', updateServicesList);
    sortSelect.addEventListener('change', updateServicesList);

    // Initial render
    updateServicesList();

    function updateServicesList() {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedCategory = categorySelect.value;
        const sortBy = sortSelect.value;

        let filteredServices = window.SERVICES.filter(service => {
            const matchesSearch = service.title.toLowerCase().includes(searchTerm) ||
                                service.short.toLowerCase().includes(searchTerm);
            const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory;
            return matchesSearch && matchesCategory;
        });

        // Sort services
        filteredServices.sort((a, b) => {
            if (sortBy === 'price') {
                return a.price - b.price;
            }
            // Default to name sort
            return a.title.localeCompare(b.title);
        });

        // Clear and rebuild services list
        servicesList.innerHTML = '';
        
        if (filteredServices.length === 0) {
            servicesList.innerHTML = `
                <div class="card center">
                    <p>No services match your search. Try different criteria.</p>
                </div>`;
            return;
        }

        filteredServices.forEach(service => {
            const serviceCard = document.createElement('div');
            serviceCard.className = 'card service-card slide-in-left';
            serviceCard.innerHTML = `
                <div class="service-header">
                    <h3>${service.title} ${service.price ? `<span class="price-text">R${service.price}</span>` : ''}</h3>
                </div>
                <p>${service.short}</p>
                <img src="${service.image}" alt="${service.title} at Trinity Car Wash" class="service-img">
                <div class="service-actions">
                    <a href="enquiry.html?service=${service.id}" class="button">Book Now</a>
                </div>
            `;
            servicesList.appendChild(serviceCard);
        });
    }
}