// Data Management Module
const DataManager = {
    STORAGE_KEY: 'disaster_relief_inventory',
    
    // Initialize with sample data if empty
    init() {
        if (!this.getTools().length) {
            this.addSampleData();
        }
    },

    // Get all tools
    getTools() {
        const data = localStorage.getItem(this.STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    },

    // Add a new tool
    addTool(tool) {
        const tools = this.getTools();
        const newTool = {
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
            ...tool
        };
        tools.push(newTool);
        this.saveTool(tools);
        return newTool;
    },

    // Update a tool
    updateTool(id, updates) {
        const tools = this.getTools();
        const index = tools.findIndex(t => t.id === id);
        if (index !== -1) {
            tools[index] = { ...tools[index], ...updates, updatedAt: new Date().toISOString() };
            this.saveTool(tools);
            return tools[index];
        }
        return null;
    },

    // Delete a tool
    deleteTool(id) {
        const tools = this.getTools();
        const filtered = tools.filter(t => t.id !== id);
        this.saveTool(filtered);
    },

    // Get tool by ID
    getToolById(id) {
        return this.getTools().find(t => t.id === id);
    },

    // Get tools by category
    getToolsByCategory(category) {
        return this.getTools().filter(t => t.category === category);
    },

    // Get tools by status
    getToolsByStatus(status) {
        return this.getTools().filter(t => t.status === status);
    },

    // Get tools by location
    getToolsByLocation(location) {
        return this.getTools().filter(t => t.location === location);
    },

    // Get all unique categories
    getCategories() {
        const tools = this.getTools();
        return [...new Set(tools.map(t => t.category))].sort();
    },

    // Get all unique locations
    getLocations() {
        const tools = this.getTools();
        return [...new Set(tools.map(t => t.location))].sort();
    },

    // Get statistics
    getStats() {
        const tools = this.getTools();
        return {
            total: tools.length,
            intact: tools.filter(t => t.status === 'intact').length,
            repairable: tools.filter(t => t.status === 'repairable').length,
            damaged: tools.filter(t => t.status === 'permanently-damaged').length,
            totalQuantity: tools.reduce((sum, t) => sum + (t.quantity || 0), 0),
            maintenanceOverdue: tools.filter(t => t.nextMaintenance && new Date(t.nextMaintenance) < new Date()).length
        };
    },

    // Get tools by category with count
    getCategoriesWithCount() {
        const tools = this.getTools();
        const categories = this.getCategories();
        return categories.map(cat => ({
            name: cat,
            count: tools.filter(t => t.category === cat).length
        }));
    },

    // Save tools to localStorage
    saveTool(tools) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(tools));
    },

    // Add sample data
    addSampleData() {
        const sampleTools = [
            {
                name: 'First Aid Kit',
                category: 'Medical',
                quantity: 15,
                status: 'intact',
                location: 'Warehouse A, Shelf 1',
                nextMaintenance: '2025-12-01'
            },
            {
                name: 'Emergency Stretchers',
                category: 'Medical',
                quantity: 8,
                status: 'intact',
                location: 'Warehouse A, Shelf 2',
                nextMaintenance: '2025-11-15'
            },
            {
                name: 'Power Generator',
                category: 'Electronics',
                quantity: 3,
                status: 'repairable',
                location: 'Warehouse B, Storage Room',
                nextMaintenance: '2025-10-20'
            },
            {
                name: 'Tent - 4 Person',
                category: 'Shelter',
                quantity: 25,
                status: 'intact',
                location: 'Warehouse C, Section A',
                nextMaintenance: '2025-12-31'
            },
            {
                name: 'Water Purifier',
                category: 'Water',
                quantity: 5,
                status: 'intact',
                location: 'Warehouse B, Shelf 3',
                nextMaintenance: '2025-11-30'
            },
            {
                name: 'Hydraulic Jack',
                category: 'Tools',
                quantity: 6,
                status: 'intact',
                location: 'Warehouse B, Equipment Bay',
                nextMaintenance: '2025-12-10'
            },
            {
                name: 'Portable Stove',
                category: 'Food',
                quantity: 12,
                status: 'repairable',
                location: 'Warehouse A, Shelf 4',
                nextMaintenance: '2025-10-15'
            },
            {
                name: 'Generator Fuel Can',
                category: 'Electronics',
                quantity: 20,
                status: 'intact',
                location: 'Warehouse B, Storage Room',
                nextMaintenance: null
            },
            {
                name: 'Sleeping Bag',
                category: 'Shelter',
                quantity: 50,
                status: 'intact',
                location: 'Warehouse C, Section B',
                nextMaintenance: null
            },
            {
                name: 'Surgical Gloves (boxes)',
                category: 'Medical',
                quantity: 100,
                status: 'permanently-damaged',
                location: 'Warehouse A, Shelf 1',
                nextMaintenance: null
            }
        ];

        sampleTools.forEach(tool => this.addTool(tool));
    },

    // Clear all data
    clearAll() {
        localStorage.removeItem(this.STORAGE_KEY);
    }
};

// Initialize on load
DataManager.init();
