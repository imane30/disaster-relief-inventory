// Camera & QR Code Module
const Camera = {
    isActive: false,
    stream: null,

    init() {
        this.setupCameraListeners();
    },

    setupCameraListeners() {
        const startBtn = document.getElementById('startQRScan');
        if (startBtn) {
            startBtn.addEventListener('click', () => this.toggleCamera());
        }
    },

    toggleCamera() {
        if (this.isActive) {
            this.stopCamera();
        } else {
            this.startCamera();
        }
    },

    async startCamera() {
        try {
            // Request camera access
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }
            });

            const video = document.createElement('video');
            video.srcObject = this.stream;
            video.play();

            const placeholder = document.getElementById('cameraPlaceholder');
            placeholder.innerHTML = '';
            placeholder.appendChild(video);
            placeholder.style.width = '100%';
            placeholder.style.height = '100%';

            this.isActive = true;
            document.getElementById('startQRScan').textContent = 'Stop Camera';

            // In a real implementation, you would use a QR code library here
            // For example: jsQR, instascan, qr-code-reader, etc.
            this.mockQRScanning(video);

        } catch (error) {
            console.error('Error accessing camera:', error);
            alert('Unable to access camera. Please check permissions and try again.');
        }
    },

    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
        }

        const placeholder = document.getElementById('cameraPlaceholder');
        placeholder.innerHTML = `
            <span class="material-icons">camera_alt</span>
            <p>Camera Feed Will Appear Here</p>
        `;

        this.isActive = false;
        document.getElementById('startQRScan').innerHTML = `
            <span class="material-icons">videocam</span>
            Start Camera
        `;
    },

    // Mock QR scanning - in production, use a real QR library
    mockQRScanning(video) {
        // This is a placeholder implementation
        // In production, you would:
        // 1. Use a library like jsQR (npm install jsqr)
        // 2. Scan frames from the video
        // 3. Parse the QR code data
        // 4. Extract tool information
        // 5. Pre-fill the form with the scanned data

        console.log('QR scanning is active. In production, integrate with jsQR or similar library.');

        // Mock example of what decoded data might look like:
        // const decodedData = {
        //     toolName: 'First Aid Kit',
        //     quantity: 5,
        //     location: 'Warehouse A'
        // };
    },

    // Process decoded QR data (mock)
    processQRData(data) {
        try {
            // Parse QR data (format should be defined by your system)
            // Example: "tool:First Aid Kit;qty:5;loc:Warehouse A"
            const tool = this.parseQRString(data);

            // Pre-fill the form
            if (tool) {
                document.getElementById('toolName').value = tool.name || '';
                document.getElementById('toolQuantity').value = tool.quantity || 1;
                document.getElementById('toolLocation').value = tool.location || '';

                // Close camera
                this.stopCamera();

                // Switch to manual tab
                UI.switchTab(document.querySelector('.modal-tab[data-tab="manual"]'));
            }
        } catch (error) {
            console.error('Error processing QR data:', error);
        }
    },

    // Parse QR string to extract tool data
    parseQRString(qrString) {
        // Example format: "tool:First Aid Kit|qty:5|cat:Medical|loc:Warehouse A"
        try {
            const data = {};
            const pairs = qrString.split('|');

            pairs.forEach(pair => {
                const [key, value] = pair.split(':');
                if (key && value) {
                    data[key.trim()] = decodeURIComponent(value.trim());
                }
            });

            return {
                name: data.tool || '',
                quantity: parseInt(data.qty) || 1,
                category: data.cat || '',
                location: data.loc || ''
            };
        } catch (error) {
            console.error('Error parsing QR string:', error);
            return null;
        }
    }
};

// Initialize camera when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    Camera.init();
});
