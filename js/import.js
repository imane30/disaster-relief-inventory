// CSV Import Module
const CSVImporter = {
    csvData: [],
    
    init() {
        this.setupEventListeners();
    },

    setupEventListeners() {
        // Import button
        document.getElementById('importBtn').addEventListener('click', () => this.openImportModal());
        
        // Modal controls
        document.getElementById('importModalClose').addEventListener('click', () => this.closeImportModal());
        document.getElementById('importModalCancel').addEventListener('click', () => this.closeImportModal());
        
        // File input
        document.getElementById('selectFileBtn').addEventListener('click', () => {
            document.getElementById('csvFileInput').click();
        });
        
        document.getElementById('csvFileInput').addEventListener('change', (e) => this.handleFileSelect(e));
        
        // Drag and drop
        const dropZone = document.getElementById('fileDropZone');
        dropZone.addEventListener('dragover', (e) => this.handleDragOver(e));
        dropZone.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        dropZone.addEventListener('drop', (e) => this.handleDrop(e));
        
        // Confirm import
        document.getElementById('confirmImportBtn').addEventListener('click', () => this.confirmImport());
    },

    openImportModal() {
        document.getElementById('importModal').classList.add('active');
        document.getElementById('modalOverlay').classList.add('active');
        this.resetImportUI();
    },

    closeImportModal() {
        document.getElementById('importModal').classList.remove('active');
        document.getElementById('modalOverlay').classList.remove('active');
        this.resetImportUI();
    },

    resetImportUI() {
        this.csvData = [];
        document.getElementById('fileDropZone').style.display = 'flex';
        document.getElementById('importPreview').style.display = 'none';
        document.getElementById('csvFileInput').value = '';
    },

    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.classList.add('dragover');
    },

    handleDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.classList.remove('dragover');
    },

    handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.processFile(files[0]);
        }
    },

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            this.processFile(file);
        }
    },

    processFile(file) {
        if (!file.name.endsWith('.csv')) {
            alert('Please select a CSV file');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target.result;
            this.parseCSV(text);
        };
        reader.readAsText(file);
    },

    parseCSV(text) {
        const lines = text.split('\n').filter(line => line.trim());
        if (lines.length < 2) {
            alert('CSV file is empty or invalid');
            return;
        }

        const headers = this.parseCSVLine(lines[0]);
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const values = this.parseCSVLine(lines[i]);
            if (values.length > 0) {
                const row = {};
                headers.forEach((header, index) => {
                    row[header] = values[index] || '';
                });
                data.push(row);
            }
        }

        this.csvData = this.transformData(data);
        this.showPreview();
    },

    parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        
        result.push(current.trim());
        return result;
    },

    transformData(data) {
        // Map CSV columns to inventory format
        // CSV Headers: Ebene,OE,Art,FB,Menge,Menge Ist,Ort,Verfuegbar,Ausstattung | Hersteller | Typ,Sachnummer,Inventar Nr,Geraetenr.,Status,Bemerkung
        
        return data.map(row => {
            const name = row['Ausstattung | Hersteller | Typ'] || 'Unknown Item';
            const quantity = parseInt(row['Menge Ist']) || 0;
            const totalQuantity = parseInt(row['Menge']) || 0;
            const location = row['Ort'] || 'Unknown';
            const available = row['Verfuegbar'] === '1';
            
            // Determine status based on availability and quantity discrepancy
            let status = 'intact';
            
            if (quantity === 0) {
                // No items available at all - permanently damaged or completely unavailable
                status = 'permanently-damaged';
            } else if (!available) {
                // Some items exist but marked as unavailable - might need repair
                status = 'repairable';
            } else if (available && quantity < totalQuantity) {
                // Available but less than expected - some might need repair
                const percentageAvailable = (quantity / totalQuantity) * 100;
                if (percentageAvailable < 50) {
                    status = 'repairable'; // Less than 50% available
                } else {
                    status = 'intact'; // More than 50% available
                }
            } else {
                // Available and at full capacity
                status = 'intact';
            }
            
            // Determine category based on item name
            const category = this.determineCategory(name);
            
            return {
                name: name,
                quantity: quantity,
                status: status,
                location: location,
                category: category,
                sachnummer: row['Sachnummer'] || '',
                inventarNr: row['Inventar Nr'] || '',
                geraeteNr: row['Geraetenr.'] || ''
            };
        }).filter(item => item.name && item.quantity > 0); // Only import items with names and quantities
    },

    determineCategory(name) {
        const nameLower = name.toLowerCase();
        
        // Medical related
        if (nameLower.includes('sanita') || nameLower.includes('verband') || 
            nameLower.includes('erste hilfe') || nameLower.includes('rettung') ||
            nameLower.includes('first aid') || nameLower.includes('medical')) {
            return 'Medical';
        }
        
        // Tools
        if (nameLower.includes('werkzeug') || nameLower.includes('saege') || 
            nameLower.includes('spaten') || nameLower.includes('schaufel') ||
            nameLower.includes('tool') || nameLower.includes('hammer')) {
            return 'Tools';
        }
        
        // Water & Sanitation
        if (nameLower.includes('wasser') || nameLower.includes('pumpe') ||
            nameLower.includes('water') || nameLower.includes('kanister')) {
            return 'Water';
        }
        
        // Food
        if (nameLower.includes('nahrungs') || nameLower.includes('food')) {
            return 'Food';
        }
        
        // Shelter
        if (nameLower.includes('zelt') || nameLower.includes('feldbett') || 
            nameLower.includes('trage') || nameLower.includes('schlafsack') ||
            nameLower.includes('tent') || nameLower.includes('shelter')) {
            return 'Shelter';
        }
        
        // Electronics
        if (nameLower.includes('generator') || nameLower.includes('batterie') ||
            nameLower.includes('strom') || nameLower.includes('kabel') ||
            nameLower.includes('funk') || nameLower.includes('megafon') ||
            nameLower.includes('electric') || nameLower.includes('battery')) {
            return 'Electronics';
        }
        
        return 'Tools'; // Default category
    },

    showPreview() {
        document.getElementById('fileDropZone').style.display = 'none';
        document.getElementById('importPreview').style.display = 'block';
        
        const count = this.csvData.length;
        document.getElementById('previewCount').textContent = `${count} items will be imported`;
        
        // Show first 10 items in preview
        const previewData = this.csvData.slice(0, 10);
        const tableHTML = `
            <table class="preview-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Quantity</th>
                        <th>Status</th>
                        <th>Location</th>
                        <th>Category</th>
                    </tr>
                </thead>
                <tbody>
                    ${previewData.map(item => `
                        <tr>
                            <td>${item.name}</td>
                            <td>${item.quantity}</td>
                            <td><span class="status-badge ${item.status}">${this.formatStatus(item.status)}</span></td>
                            <td>${item.location}</td>
                            <td>${item.category}</td>
                        </tr>
                    `).join('')}
                    ${count > 10 ? `<tr><td colspan="5" style="text-align: center; font-style: italic; color: var(--color-text-muted);">... and ${count - 10} more items</td></tr>` : ''}
                </tbody>
            </table>
        `;
        
        document.getElementById('previewTableContainer').innerHTML = tableHTML;
    },

    formatStatus(status) {
        const statusMap = {
            'intact': 'Intact',
            'repairable': 'Can Be Repaired',
            'permanently-damaged': 'Permanently Damaged'
        };
        return statusMap[status] || status;
    },

    confirmImport() {
        if (this.csvData.length === 0) {
            alert('No data to import');
            return;
        }

        // Import all items
        let imported = 0;
        this.csvData.forEach(item => {
            try {
                DataManager.addTool(item);
                imported++;
            } catch (error) {
                console.error('Error importing item:', item, error);
            }
        });

        // Close modal and refresh UI
        this.closeImportModal();
        
        // Update UI
        if (typeof UI !== 'undefined') {
            UI.renderSidebar();
            UI.renderTools();
            UI.updateStats();
        }

        alert(`Successfully imported ${imported} items!`);
    }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => CSVImporter.init());

