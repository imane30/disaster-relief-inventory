// Filters Module
const Filters = {
    init() {
        this.setupFilterListeners();
    },

    setupFilterListeners() {
        // Status filter
        document.getElementById('statusFilter').addEventListener('change', () => {
            this.applyFilters();
        });

        // Location filter
        document.getElementById('locationFilter').addEventListener('change', () => {
            this.applyFilters();
        });

        // Sort by
        document.getElementById('sortBy').addEventListener('change', () => {
            this.applyFilters();
        });

        // Reset filters
        document.getElementById('resetFilters').addEventListener('click', () => {
            this.resetFilters();
        });

        // Category search
        document.getElementById('categorySearch').addEventListener('input', (e) => {
            this.filterCategories(e.target.value);
        });
    },

    applyFilters() {
        // Reset to first page when filters change
        UI.currentPage = 1;

        // Add filtering animation
        const container = document.getElementById('toolsContainer');
        container.classList.add('filtering');

        // Simulate processing
        setTimeout(() => {
            UI.renderTools();
            container.classList.remove('filtering');
            container.classList.add('ready');

            setTimeout(() => {
                container.classList.remove('ready');
            }, 300);
        }, 200);
    },

    resetFilters() {
        document.getElementById('statusFilter').value = '';
        document.getElementById('locationFilter').value = '';
        document.getElementById('sortBy').value = 'name-asc';
        document.getElementById('categorySearch').value = '';

        // Reset category selection
        UI.currentCategory = null;
        UI.currentPage = 1;
        document.querySelectorAll('.category-item').forEach(item => {
            item.classList.remove('active');
        });

        // Show all categories
        document.querySelectorAll('.category-item').forEach(item => {
            item.style.display = '';
        });

        this.applyFilters();
    },

    filterCategories(searchTerm) {
        const lowerSearch = searchTerm.toLowerCase();
        const categoryItems = document.querySelectorAll('.category-item');

        categoryItems.forEach(item => {
            const categoryName = item.dataset.category.toLowerCase();
            const matches = categoryName.includes(lowerSearch);
            item.style.display = matches ? '' : 'none';
        });
    }
};

// Initialize filters when UI is ready
document.addEventListener('DOMContentLoaded', () => {
    Filters.init();
});
