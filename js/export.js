// CSV Export Module
const CSVExporter = {
    init() {
        this.setupEventListeners();
    },

    setupEventListeners() {
        document.getElementById('exportBtn').addEventListener('click', () => this.exportToCSV());
    },

    exportToCSV() {
        const tools = DataManager.getTools();
        
        if (tools.length === 0) {
            alert('No data to export');
            return;
        }

        // Create CSV content
        const csv = this.generateCSV(tools);
        
        // Create download link
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        // Generate filename with timestamp
        const timestamp = new Date().toISOString().split('T')[0];
        const filename = `disaster-relief-inventory-${timestamp}.csv`;
        
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Show success message
        this.showExportMessage(tools.length, filename);
    },

    generateCSV(tools) {
        // Define CSV headers
        const headers = [
            'Name',
            'Quantity',
            'Status',
            'Location',
            'Category',
            'Next Maintenance',
            'Created At',
            'ID'
        ];

        // Create CSV rows
        const rows = tools.map(tool => {
            return [
                this.escapeCSVValue(tool.name),
                tool.quantity,
                this.formatStatus(tool.status),
                this.escapeCSVValue(tool.location),
                tool.category,
                tool.nextMaintenance || '',
                tool.createdAt || '',
                tool.id
            ];
        });

        // Combine headers and rows
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        return csvContent;
    },

    escapeCSVValue(value) {
        if (value === null || value === undefined) {
            return '';
        }
        
        // Convert to string
        const stringValue = String(value);
        
        // If value contains comma, quote, or newline, wrap in quotes and escape quotes
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
            return `"${stringValue.replace(/"/g, '""')}"`;
        }
        
        return stringValue;
    },

    formatStatus(status) {
        const statusMap = {
            'intact': 'Intact',
            'repairable': 'Can Be Repaired',
            'permanently-damaged': 'Permanently Damaged'
        };
        return statusMap[status] || status;
    },

    showExportMessage(count, filename) {
        // Create temporary message element
        const message = document.createElement('div');
        message.style.cssText = `
            position: fixed;
            bottom: 24px;
            right: 24px;
            background-color: var(--color-primary);
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 12px;
            animation: slideIn 0.3s ease-out;
        `;
        
        message.innerHTML = `
            <span class="material-icons">check_circle</span>
            <span>Exported ${count} items to ${filename}</span>
        `;
        
        document.body.appendChild(message);
        
        // Remove after 4 seconds
        setTimeout(() => {
            message.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                document.body.removeChild(message);
            }, 300);
        }, 4000);
    }
};

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => CSVExporter.init());

