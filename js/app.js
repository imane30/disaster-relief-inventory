// Main App Module
const App = {
    version: '1.0.0',
    
    init() {
        console.log('Inventory App v' + this.version);
        
        // Initialize all modules
        this.initializeModules();
        
        // Setup responsive behavior
        this.setupResponsive();
        
        // Add keyboard shortcuts
        this.setupKeyboardShortcuts();
        
        console.log('App initialized');
    },

    initializeModules() {
        // Modules are initialized in order via their DOMContentLoaded listeners
        // and explicit init calls here
    },

    setupResponsive() {
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                // Handle resize
                const sidebar = document.getElementById('sidebar');
                if (window.innerWidth > 768) {
                    sidebar.classList.remove('open');
                }
            }, 250);
        });

        // Handle sidebar collapse on large screens
        if (window.innerWidth > 768) {
            document.getElementById('sidebar').classList.remove('open');
        }
    },

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + K to focus search (future feature)
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                // Implement command palette or search
            }

            // Ctrl/Cmd + N to add new tool
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                UI.openAddModal();
            }

            // Escape to close modals
            if (e.key === 'Escape') {
                UI.closeAddModal();
                UI.closeEditModal();
            }
        });
    }
};

// Start app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
