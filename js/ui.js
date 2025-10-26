// UI Module
const UI = {
    currentCategory: null,
    currentView: 'grid',
    currentEditingId: null,
    currentPage: 1,
    itemsPerPage: 12,
    totalItems: 0,
    showAllItems: false,
    largeTouchMode: false,

    init() {
        this.loadAccessibilityPreference();
        this.renderSidebar();
        this.renderTools();
        this.setupEventListeners();
        this.updateStats();
    },

    // Setup all event listeners
    setupEventListeners() {
        // Sidebar toggle
        document.getElementById('sidebarToggle').addEventListener('click', () => this.toggleSidebar());
        document.getElementById('sidebarClose').addEventListener('click', () => this.closeSidebar());

        // Add tool button
        document.getElementById('addToolBtn').addEventListener('click', () => this.openAddModal());
        document.getElementById('emptyStateAddBtn').addEventListener('click', () => this.openAddModal());

        // Modal controls
        document.getElementById('modalClose').addEventListener('click', () => this.closeAddModal());
        document.getElementById('modalCancel').addEventListener('click', () => this.closeAddModal());
        document.getElementById('modalOverlay').addEventListener('click', () => this.closeAddModal());

        document.getElementById('editModalClose').addEventListener('click', () => this.closeEditModal());
        document.getElementById('editModalCancel').addEventListener('click', () => this.closeEditModal());

        // Form submission
        document.getElementById('addToolForm').addEventListener('submit', (e) => this.handleAddTool(e));
        document.getElementById('editToolForm').addEventListener('submit', (e) => this.handleEditTool(e));

        // Modal tabs
        document.querySelectorAll('.modal-tab').forEach(tab => {
            tab.addEventListener('click', (e) => this.switchTab(e.target.closest('.modal-tab')));
        });

        // View toggle
        document.getElementById('gridViewBtn').addEventListener('click', () => this.setView('grid'));
        document.getElementById('listViewBtn').addEventListener('click', () => this.setView('list'));

        // QR Code button
        document.getElementById('startQRScan').addEventListener('click', () => this.startQRScan());

        // Delete tool button
        document.getElementById('deleteToolBtn').addEventListener('click', () => this.deleteCurrentTool());

        // Pagination buttons
        document.getElementById('prevPageBtn').addEventListener('click', () => this.previousPage());
        document.getElementById('nextPageBtn').addEventListener('click', () => this.nextPage());
        
        // Items per page selector
        document.getElementById('itemsPerPage').addEventListener('change', (e) => this.changeItemsPerPage(e.target.value));
        
        // Accessibility toggle
        document.getElementById('accessibilityToggle').addEventListener('click', () => this.toggleAccessibilityMode());
    },

    // Render sidebar categories
    renderSidebar() {
        const categoriesList = document.querySelector('.categories-list');
        const categories = DataManager.getCategoriesWithCount();

        categoriesList.innerHTML = categories.map(cat => `
            <div class="category-item" data-category="${cat.name}">
                <span>${cat.name}</span>
                <span class="category-badge">${cat.count}</span>
            </div>
        `).join('');

        // Add event listeners to categories
        document.querySelectorAll('.category-item').forEach(item => {
            item.addEventListener('click', () => {
                this.selectCategory(item.dataset.category);
            });
        });

        // Update location filter options
        const locationFilter = document.getElementById('locationFilter');
        const locations = DataManager.getLocations();
        locationFilter.innerHTML = '<option value="">All Locations</option>' +
            locations.map(loc => `<option value="${loc}">${loc}</option>`).join('');
    },

    // Select a category
    selectCategory(category) {
        this.currentCategory = this.currentCategory === category ? null : category;
        this.currentPage = 1; // Reset to first page
        
        // Update active state
        document.querySelectorAll('.category-item').forEach(item => {
            item.classList.toggle('active', item.dataset.category === category);
        });

        this.renderTools();
        
        // Close sidebar on mobile
        if (window.innerWidth <= 768) {
            this.closeSidebar();
        }
    },

    // Get filtered tools
    getFilteredTools() {
        let tools = DataManager.getTools();

        // Apply category filter
        if (this.currentCategory) {
            tools = tools.filter(t => t.category === this.currentCategory);
        }

        // Apply other filters
        const statusFilter = document.getElementById('statusFilter').value;
        const locationFilter = document.getElementById('locationFilter').value;

        if (statusFilter) {
            tools = tools.filter(t => t.status === statusFilter);
        }

        if (locationFilter) {
            tools = tools.filter(t => t.location === locationFilter);
        }

        // Apply sorting
        const sortBy = document.getElementById('sortBy').value;
        tools = this.sortTools(tools, sortBy);

        return tools;
    },

    // Render tools with pagination
    renderTools() {
        const container = document.getElementById('toolsContainer');
        const emptyState = document.getElementById('emptyState');
        const paginationContainer = document.getElementById('paginationContainer');
        
        let tools = this.getFilteredTools();
        this.totalItems = tools.length;

        // Show/hide empty state
        if (!tools.length) {
            container.style.display = 'none';
            paginationContainer.style.display = 'none';
            emptyState.style.display = 'flex';
            return;
        }

        emptyState.style.display = 'none';

        // Calculate pagination
        let paginatedTools;
        if (this.showAllItems) {
            paginatedTools = tools;
        } else {
            const totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
            if (this.currentPage > totalPages) {
                this.currentPage = Math.max(1, totalPages);
            }

            const startIndex = (this.currentPage - 1) * this.itemsPerPage;
            const endIndex = startIndex + this.itemsPerPage;
            paginatedTools = tools.slice(startIndex, endIndex);
        }

        // Update container display based on view
        if (this.currentView === 'grid') {
            container.className = 'tools-container';
            container.style.display = 'grid';
        } else {
            container.className = 'tools-container list-view';
            container.style.display = 'flex';
        }

        container.innerHTML = paginatedTools.map(tool => this.createToolCard(tool)).join('');
        container.classList.add('animate');

        // Show pagination if there are items
        if (this.totalItems > 0) {
            paginationContainer.style.display = 'flex';
            if (!this.showAllItems) {
                const totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
                this.updatePagination(totalPages);
            } else {
                this.updatePagination(1);
            }
        } else {
            paginationContainer.style.display = 'none';
        }

        // Add event listeners to cards
        document.querySelectorAll('.tool-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.tool-card-action-btn')) {
                    this.openEditModal(card.dataset.id);
                }
            });

            card.querySelector('.tool-card-action-btn.edit').addEventListener('click', () => {
                this.openEditModal(card.dataset.id);
            });

            card.querySelector('.tool-card-action-btn.delete').addEventListener('click', (e) => {
                e.stopPropagation();
                this.openEditModal(card.dataset.id);
                // Scroll to delete button
                setTimeout(() => {
                    document.getElementById('deleteToolBtn').focus();
                }, 100);
            });
        });
    },

    // Update pagination UI
    updatePagination(totalPages) {
        const totalItems = this.totalItems;
        
        if (this.showAllItems) {
            document.getElementById('paginationInfo').textContent = `Showing all ${totalItems} items`;
            document.getElementById('pageIndicator').textContent = `Page 1 of 1`;
            document.getElementById('prevPageBtn').disabled = true;
            document.getElementById('nextPageBtn').disabled = true;
        } else {
            const startItem = (this.currentPage - 1) * this.itemsPerPage + 1;
            const endItem = Math.min(this.currentPage * this.itemsPerPage, totalItems);

            document.getElementById('paginationInfo').textContent = `Showing ${startItem}-${endItem} of ${totalItems}`;
            document.getElementById('pageIndicator').textContent = `Page ${this.currentPage} of ${totalPages}`;

            // Update button states
            document.getElementById('prevPageBtn').disabled = this.currentPage === 1;
            document.getElementById('nextPageBtn').disabled = this.currentPage === totalPages;
        }
    },

    // Change items per page
    changeItemsPerPage(value) {
        if (value === 'all') {
            this.showAllItems = true;
        } else {
            this.showAllItems = false;
            this.itemsPerPage = parseInt(value);
        }
        this.currentPage = 1;
        this.renderTools();
    },

    // Navigate to next page
    nextPage() {
        const totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
        if (this.currentPage < totalPages) {
            this.currentPage++;
            this.renderTools();
            this.scrollToTop();
        }
    },

    // Navigate to previous page
    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.renderTools();
            this.scrollToTop();
        }
    },

    // Scroll to top of tools container
    scrollToTop() {
        document.getElementById('toolsContainer').scrollIntoView({ behavior: 'smooth', block: 'start' });
    },

    // Create a tool card HTML
    createToolCard(tool) {
        const isOverdue = tool.nextMaintenance && new Date(tool.nextMaintenance) < new Date();
        const maintenanceDate = tool.nextMaintenance ? new Date(tool.nextMaintenance).toLocaleDateString() : null;

        const cardHTML = `
            <div class="tool-card${this.currentView === 'list' ? ' list-view' : ''}" data-id="${tool.id}">
                ${this.currentView === 'list' ? '' : `
                <div class="tool-card-header">
                    <h3 class="tool-card-title">${tool.name}</h3>
                    <div class="tool-card-actions">
                        <button class="tool-card-action-btn edit" title="Edit">
                            <span class="material-icons">edit</span>
                        </button>
                        <button class="tool-card-action-btn delete" title="Delete">
                            <span class="material-icons">delete</span>
                        </button>
                    </div>
                </div>
                `}
                ${this.currentView === 'list' ? `
                <div class="tool-card-header">
                    <h3 class="tool-card-title">${tool.name}</h3>
                </div>
                ` : ''}
                <div class="card-content">
                    <div class="card-info-row">
                        <span class="status-badge ${tool.status}">${tool.status === 'repairable' ? 'Can Be Repaired' : tool.status.charAt(0).toUpperCase() + tool.status.slice(1)}</span>
                    </div>
                    <div class="card-info-row">
                        <span class="quantity-display-sm">${tool.quantity} units</span>
                    </div>
                    <div class="card-info-row">
                        <span class="location-tag">${tool.location}</span>
                    </div>
                    <div class="card-info-row">
                        <span class="card-value">${tool.category}</span>
                    </div>
                    ${maintenanceDate ? `
                    <div class="maintenance-info${isOverdue ? ' overdue' : ''}">
                        <span class="material-icons" style="font-size: 14px;">event</span>
                        <span>Maint: ${maintenanceDate}${isOverdue ? ' (Overdue)' : ''}</span>
                    </div>
                    ` : ''}
                </div>
                ${this.currentView === 'list' ? `
                <div class="tool-card-actions" style="display: flex; gap: 2px; flex-shrink: 0;">
                    <button class="tool-card-action-btn edit" title="Edit">
                        <span class="material-icons">edit</span>
                    </button>
                    <button class="tool-card-action-btn delete" title="Delete">
                        <span class="material-icons">delete</span>
                    </button>
                </div>
                ` : ''}
            </div>
        `;

        return cardHTML;
    },

    // Sort tools
    sortTools(tools, sortBy) {
        const sorted = [...tools];
        switch (sortBy) {
            case 'name-asc':
                return sorted.sort((a, b) => a.name.localeCompare(b.name));
            case 'name-desc':
                return sorted.sort((a, b) => b.name.localeCompare(a.name));
            case 'quantity-high':
                return sorted.sort((a, b) => b.quantity - a.quantity);
            case 'quantity-low':
                return sorted.sort((a, b) => a.quantity - b.quantity);
            case 'recently-added':
                return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            default:
                return sorted;
        }
    },

    // Set view (grid/list)
    setView(view) {
        this.currentView = view;
        this.currentPage = 1; // Reset to first page when changing view
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });

        this.renderTools();
    },

    // Open add tool modal
    openAddModal() {
        document.getElementById('addToolModal').classList.add('active');
        document.getElementById('modalOverlay').classList.add('active');
        document.getElementById('addToolForm').reset();
        this.switchTab(document.querySelector('.modal-tab[data-tab="manual"]'));
    },

    // Close add tool modal
    closeAddModal() {
        document.getElementById('addToolModal').classList.remove('active');
        document.getElementById('modalOverlay').classList.remove('active');
    },

    // Open edit tool modal
    openEditModal(id) {
        const tool = DataManager.getToolById(id);
        if (!tool) return;

        this.currentEditingId = id;

        document.getElementById('editToolName').value = tool.name;
        document.getElementById('editToolQuantity').value = tool.quantity;
        document.getElementById('editToolStatus').value = tool.status;
        document.getElementById('editToolLocation').value = tool.location;
        document.getElementById('editToolMaintenance').value = tool.nextMaintenance || '';

        document.getElementById('editToolModal').classList.add('active');
        document.getElementById('modalOverlay').classList.add('active');
    },

    // Close edit tool modal
    closeEditModal() {
        document.getElementById('editToolModal').classList.remove('active');
        document.getElementById('modalOverlay').classList.remove('active');
        this.currentEditingId = null;
    },

    // Handle add tool form submission
    handleAddTool(e) {
        e.preventDefault();

        const tool = {
            name: document.getElementById('toolName').value,
            quantity: parseInt(document.getElementById('toolQuantity').value),
            status: document.getElementById('toolStatus').value,
            location: document.getElementById('toolLocation').value,
            category: document.getElementById('toolCategory').value,
            nextMaintenance: document.getElementById('toolMaintenance').value || null
        };

        DataManager.addTool(tool);
        this.closeAddModal();
        this.currentPage = 1; // Go to first page after adding
        this.renderSidebar();
        this.renderTools();
        this.updateStats();
    },

    // Handle edit tool form submission
    handleEditTool(e) {
        e.preventDefault();

        const updates = {
            name: document.getElementById('editToolName').value,
            quantity: parseInt(document.getElementById('editToolQuantity').value),
            status: document.getElementById('editToolStatus').value,
            location: document.getElementById('editToolLocation').value,
            nextMaintenance: document.getElementById('editToolMaintenance').value || null
        };

        DataManager.updateTool(this.currentEditingId, updates);
        this.closeEditModal();
        this.renderSidebar();
        this.renderTools();
        this.updateStats();
    },

    // Delete current tool
    deleteCurrentTool() {
        if (confirm('Are you sure you want to delete this tool?')) {
            DataManager.deleteTool(this.currentEditingId);
            this.closeEditModal();
            this.renderSidebar();
            this.renderTools();
            this.updateStats();
        }
    },

    // Switch modal tabs
    switchTab(tabElement) {
        const tabName = tabElement.dataset.tab;

        // Update active tab button
        document.querySelectorAll('.modal-tab').forEach(tab => {
            tab.classList.toggle('active', tab === tabElement);
        });

        // Show active content
        document.querySelectorAll('.modal-tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(tabName + 'Tab').classList.add('active');
    },

    // Toggle sidebar
    toggleSidebar() {
        document.getElementById('sidebar').classList.toggle('open');
    },

    // Close sidebar
    closeSidebar() {
        document.getElementById('sidebar').classList.remove('open');
    },

    // Update statistics
    updateStats() {
        const stats = DataManager.getStats();
        document.getElementById('totalTools').textContent = stats.total;
        document.getElementById('damagedTools').textContent = stats.damaged + stats.repairable;
    },

    // Start QR scan
    startQRScan() {
        // Placeholder for QR code functionality
        alert('QR Code scanner will be implemented with a library like jsQR or instascan.js');
    },

    // Toggle accessibility mode (large touch targets for gloves)
    toggleAccessibilityMode() {
        this.largeTouchMode = !this.largeTouchMode;
        const body = document.body;
        const btn = document.getElementById('accessibilityToggle');
        
        if (this.largeTouchMode) {
            body.classList.add('large-touch-mode');
            btn.classList.add('active');
            localStorage.setItem('largeTouchMode', 'true');
        } else {
            body.classList.remove('large-touch-mode');
            btn.classList.remove('active');
            localStorage.setItem('largeTouchMode', 'false');
        }
    },

    // Load accessibility preference
    loadAccessibilityPreference() {
        const saved = localStorage.getItem('largeTouchMode');
        if (saved === 'true') {
            this.largeTouchMode = true;
            document.body.classList.add('large-touch-mode');
            document.getElementById('accessibilityToggle').classList.add('active');
        }
    }
};

// Initialize UI when DOM is ready
document.addEventListener('DOMContentLoaded', () => UI.init());
