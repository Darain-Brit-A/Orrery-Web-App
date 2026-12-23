// Earth Satellite Tracker 3D Application
class SatelliteTracker {
    constructor() {
        // Scene setup
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.labelRenderer = null;
        this.controls = null;
        
        // Earth and satellites
        this.earth = null;
        this.satellites = [];
        this.satelliteLabels = [];
        this.orbitalPaths = [];
        this.satelliteTrails = [];
        
        // Animation and time
        this.timeScale = 1.0;
        this.isPaused = false;
        this.earthRotationSpeed = 0.002; // radians per frame for 24h rotation
        this.animationId = null;
        
        // Data and state
        this.satelliteData = null;
        this.lastAPIUpdate = null;
        this.selectedSatellite = null;
        this.isLoading = true;
        this.showTrails = false;
        
        // Performance tracking
        this.frameCount = 0;
        this.lastTime = Date.now();
        this.fps = 60;
        
        // Mouse interaction
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        
        this.clock = new THREE.Clock();
        
        this.init();
    }

    async init() {
        try {
            this.updateLoadingStatus('Loading satellite data...', 10);
            await this.loadSatelliteData();
            
            this.updateLoadingStatus('Initializing 3D scene...', 30);
            this.initThreeJS();
            
            this.updateLoadingStatus('Creating Earth model...', 50);
            this.createEarth();
            
            this.updateLoadingStatus('Adding satellites...', 70);
            this.createSatellites();
            
            this.updateLoadingStatus('Setting up controls...', 90);
            this.setupControls();
            this.setupEventListeners();
            
            this.updateLoadingStatus('Starting simulation...', 100);
            setTimeout(() => {
                this.hideLoading();
                this.startAnimation();
                this.startAPIUpdates();
            }, 500);
            
        } catch (error) {
            console.error('Failed to initialize application:', error);
            this.updateLoadingStatus('Error loading application', 0);
        }
    }

    updateLoadingStatus(message, progress) {
        const statusEl = document.getElementById('loading-status');
        const progressEl = document.getElementById('loading-progress');
        
        if (statusEl) statusEl.textContent = message;
        if (progressEl) progressEl.style.width = `${progress}%`;
    }

    hideLoading() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
                this.isLoading = false;
            }, 250);
        }
    }

    async loadSatelliteData() {
        // Use the provided satellite data
        this.satelliteData = {
            "iss": {
                "name": "International Space Station",
                "noradId": 25544,
                "orbitalPeriod": 92.68,
                "altitude": 408,
                "type": "leo",
                "realTimeSupported": true
            },
            "starlink": {
                "name": "Starlink Constellation",
                "orbitalPeriod": 95,
                "altitude": 550,
                "type": "leo",
                "count": 12
            },
            "gps": {
                "name": "GPS Satellites",
                "orbitalPeriod": 718,
                "altitude": 20200,
                "type": "meo",
                "count": 6
            },
            "hubble": {
                "name": "Hubble Space Telescope",
                "orbitalPeriod": 95,
                "altitude": 547,
                "type": "leo"
            },
            "geo_comm": {
                "name": "Geostationary Communication",
                "orbitalPeriod": 1436,
                "altitude": 35786,
                "type": "geo",
                "count": 4
            },
            "weather": {
                "name": "Weather Satellites",
                "orbitalPeriod": 1436,
                "altitude": 35786,
                "type": "geo",
                "count": 3
            }
        };
    }

    initThreeJS() {
        // Scene
        this.scene = new THREE.Scene();
        
        // Camera
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100000);
        this.camera.position.set(15000, 5000, 15000);
        
        // WebGL Renderer
        const canvas = document.getElementById('three-canvas');
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        // CSS2D Renderer for labels
        this.labelRenderer = new THREE.CSS2DRenderer();
        this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
        this.labelRenderer.domElement.id = 'label-renderer';
        document.getElementById('canvas-container').appendChild(this.labelRenderer.domElement);
        
        // Controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 7000;
        this.controls.maxDistance = 50000;
        
        // Initialize raycaster
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        
        // Lighting
        const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(50000, 0, 50000);
        directionalLight.castShadow = true;
        this.scene.add(directionalLight);
        
        // Star field background
        this.createStarField();
    }

    createStarField() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 2 });
        
        const starsVertices = [];
        for (let i = 0; i < 10000; i++) {
            const x = (Math.random() - 0.5) * 200000;
            const y = (Math.random() - 0.5) * 200000;
            const z = (Math.random() - 0.5) * 200000;
            starsVertices.push(x, y, z);
        }
        
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const stars = new THREE.Points(starsGeometry, starsMaterial);
        this.scene.add(stars);
    }

    createEarth() {
        const earthGeometry = new THREE.SphereGeometry(6371, 64, 32);

        // Load the Earth texture
        const textureLoader = new THREE.TextureLoader();
        const earthTexture = textureLoader.load('earth.jpg'); // Ensure earth.jpg is in the correct directory

        // Create earth material with the texture
        const earthMaterial = new THREE.MeshPhongMaterial({
            map: earthTexture,
            shininess: 0.1
        });

        this.earth = new THREE.Mesh(earthGeometry, earthMaterial);
        this.earth.receiveShadow = true;
        this.earth.name = 'earth'; // Add name to identify it
        this.scene.add(this.earth);

        // Add atmospheric glow
        const atmosphereGeometry = new THREE.SphereGeometry(6371 * 1.02, 32, 16);
        const atmosphereMaterial = new THREE.MeshBasicMaterial({
            color: 0x87ceeb,
            transparent: true,
            opacity: 0.1,
            side: THREE.BackSide
        });
        const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
        this.scene.add(atmosphere);
    }

    createSatellites() {
        Object.keys(this.satelliteData).forEach(key => {
            const data = this.satelliteData[key];
            const count = data.count || 1;
            
            for (let i = 0; i < count; i++) {
                this.createSatellite(key, data, i);
            }
        });
        
        this.updateSatelliteCount();
    }

    createSatellite(type, data, index = 0) {
        // Satellite geometry and material
        const satelliteGeometry = new THREE.BoxGeometry(50, 30, 20);
        const satelliteMaterial = new THREE.MeshPhongMaterial({ 
            color: this.getSatelliteColor(data.type)
        });
        
        const satellite = new THREE.Mesh(satelliteGeometry, satelliteMaterial);
        satellite.castShadow = true;
        satellite.name = `satellite_${type}_${index}`; // Add name for identification
        
        // Position satellite based on altitude and distribute around orbit
        const altitude = data.altitude + 6371; // Add Earth radius
        const angle = (index / (data.count || 1)) * Math.PI * 2;
        const inclination = this.getInclination(data.type);
        
        satellite.position.x = altitude * Math.cos(angle);
        satellite.position.y = altitude * Math.sin(angle) * Math.sin(inclination);
        satellite.position.z = altitude * Math.sin(angle) * Math.cos(inclination);
        
        // Store satellite data
        satellite.userData = {
            type: type,
            data: data,
            index: index,
            initialAngle: angle,
            altitude: altitude,
            inclination: inclination,
            angularVelocity: (2 * Math.PI) / (data.orbitalPeriod * 60 / (1/60)), // radians per frame
            trailPositions: [] // Store trail positions
        };
        
        this.scene.add(satellite);
        this.satellites.push(satellite);
        
        // Create label
        this.createSatelliteLabel(satellite);
        
        // Create orbital path
        this.createOrbitalPath(satellite);
        
        // Create trail
        this.createSatelliteTrail(satellite);
    }

    createSatelliteLabel(satellite) {
        // A dot you can click, plus one name per constellation.
        const { data, index, type } = satellite.userData;
        const name = data.name + (data.count > 1 ? ` ${index + 1}` : '');
        const labelDiv = document.createElement('button');
        labelDiv.className = `satellite-label ${type}`;
        labelDiv.style.setProperty('--c', '#' + this.getSatelliteColor(data.type).toString(16).padStart(6, '0'));
        labelDiv.setAttribute('aria-label', name);
        labelDiv.title = name;
        labelDiv.innerHTML = '<i></i>';
        if (!index) labelDiv.append(data.name);
        labelDiv.addEventListener('click', () => this.selectSatellite(satellite));
        
        const label = new THREE.CSS2DObject(labelDiv);
        label.position.set(0, 0, 0);
        satellite.add(label);
        
        this.satelliteLabels.push(label);
    }

    createOrbitalPath(satellite) {
        const points = [];
        const altitude = satellite.userData.altitude;
        const inclination = satellite.userData.inclination;
        
        for (let i = 0; i <= 64; i++) {
            const angle = (i / 64) * Math.PI * 2;
            const x = altitude * Math.cos(angle);
            const y = altitude * Math.sin(angle) * Math.sin(inclination);
            const z = altitude * Math.sin(angle) * Math.cos(inclination);
            points.push(new THREE.Vector3(x, y, z));
        }
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({ 
            color: this.getSatelliteColor(satellite.userData.data.type),
            opacity: 0.3,
            transparent: true
        });
        
        const orbit = new THREE.Line(geometry, material);
        orbit.userData = { satelliteType: satellite.userData.type };
        this.scene.add(orbit);
        this.orbitalPaths.push(orbit);
    }

    createSatelliteTrail(satellite) {
        // Create empty geometry for trail
        const trailGeometry = new THREE.BufferGeometry();
        const trailMaterial = new THREE.LineBasicMaterial({
            color: this.getSatelliteColor(satellite.userData.data.type),
            opacity: 0.6,
            transparent: true
        });
        
        const trail = new THREE.Line(trailGeometry, trailMaterial);
        trail.visible = false; // Initially hidden
        trail.userData = { 
            satelliteIndex: this.satellites.length,
            satelliteType: satellite.userData.type
        };
        
        this.scene.add(trail);
        this.satelliteTrails.push(trail);
    }

    updateSatelliteTrail(satellite, trailIndex) {
        const trail = this.satelliteTrails[trailIndex];
        if (!trail || !this.showTrails) return;
        
        // Add current position to trail
        satellite.userData.trailPositions.push(satellite.position.clone());
        
        // Limit trail length
        const maxTrailLength = 50;
        if (satellite.userData.trailPositions.length > maxTrailLength) {
            satellite.userData.trailPositions.shift();
        }
        
        // Update trail geometry
        if (satellite.userData.trailPositions.length > 1) {
            const positions = [];
            satellite.userData.trailPositions.forEach(pos => {
                positions.push(pos.x, pos.y, pos.z);
            });
            
            trail.geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
            trail.geometry.attributes.position.needsUpdate = true;
            trail.visible = true;
        }
    }

    getSatelliteColor(type) {
        const colors = {
            'leo': 0x00ff00,    // Green for LEO
            'meo': 0xffaa00,    // Orange for MEO
            'geo': 0xff0000     // Red for GEO
        };
        return colors[type] || 0xffffff;
    }

    getInclination(type) {
        const inclinations = {
            'leo': Math.PI / 6,     // 30 degrees
            'meo': Math.PI / 9,     // 20 degrees
            'geo': 0                // 0 degrees (equatorial)
        };
        return inclinations[type] || 0;
    }

    setupControls() {
        // Time controls
        document.getElementById('time-slower').onclick = () => this.setTimeScale(0.5);
        document.getElementById('time-normal').onclick = () => this.setTimeScale(1.0);
        document.getElementById('time-faster').onclick = () => this.setTimeScale(2.0);
        document.getElementById('time-pause').onclick = () => this.togglePause();
        
        // Filter controls
        document.getElementById('filter-iss').onchange = (e) => this.toggleSatelliteType('iss', e.target.checked);
        document.getElementById('filter-starlink').onchange = (e) => this.toggleSatelliteType('starlink', e.target.checked);
        document.getElementById('filter-gps').onchange = (e) => this.toggleSatelliteType('gps', e.target.checked);
        document.getElementById('filter-hubble').onchange = (e) => this.toggleSatelliteType('hubble', e.target.checked);
        document.getElementById('filter-geo').onchange = (e) => this.toggleSatelliteType(['geo_comm', 'weather'], e.target.checked);
        
        // Display options
        document.getElementById('show-labels').onchange = (e) => this.toggleLabels(e.target.checked);
        document.getElementById('show-orbits').onchange = (e) => this.toggleOrbits(e.target.checked);
        document.getElementById('show-trails').onchange = (e) => this.toggleTrails(e.target.checked);
        
        // Panel controls
        document.getElementById('toggle-panel').onclick = () => this.toggleControlPanel();
        if (window.innerWidth <= 720) this.toggleControlPanel(); // start collapsed on phones
        document.getElementById('close-info').onclick = () => this.closeInfoPanel();
        document.getElementById('close-help').onclick = () => this.closeHelpPanel();
        document.getElementById('help-button').onclick = () => this.openHelpPanel();
        document.getElementById('reset-view').onclick = () => this.resetView();
    }

    setupEventListeners() {
        // Window resize
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Mouse clicks for satellite selection - attach to renderer canvas
        this.renderer.domElement.addEventListener('click', (event) => {
            // Prevent event if controls are being used
            if (this.controls.enabled && !this.controls.getDelta) {
                this.onMouseClick(event);
            }
        });
        
        // Keyboard controls
        window.addEventListener('keydown', (event) => this.onKeyDown(event));
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
    }

    onMouseClick(event) {
        // Calculate mouse position in normalized device coordinates
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        // Set up raycaster
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        // Check for intersections with satellites only
        const intersects = this.raycaster.intersectObjects(this.satellites);
        
        if (intersects.length > 0) {
            const clickedSatellite = intersects[0].object;
            // Make sure it's actually a satellite
            if (clickedSatellite.userData && clickedSatellite.userData.type) {
                this.selectSatellite(clickedSatellite);
            }
        }
    }

    onKeyDown(event) {
        // Let Space press a focused button or checkbox
        if (event.code === 'Space' && event.target.closest('button, input')) return;
        switch(event.code) {
            case 'Space':
                event.preventDefault();
                this.togglePause();
                break;
            case 'KeyR':
                this.resetView();
                break;
            case 'KeyH':
                this.openHelpPanel();
                break;
            case 'Escape':
                this.closeInfoPanel();
                this.closeHelpPanel();
                break;
        }
    }

    selectSatellite(satellite) {
        // Remove previous selection
        if (this.selectedSatellite) {
            this.selectedSatellite.material.emissive.setHex(0x000000);
        }
        
        // Select new satellite
        this.selectedSatellite = satellite;
        satellite.material.emissive.setHex(0x444444);
        
        // Show info panel
        this.showSatelliteInfo(satellite);
    }

    showSatelliteInfo(satellite) {
        const data = satellite.userData.data;
        const panel = document.getElementById('info-panel');
        
        document.getElementById('info-name').textContent = data.name + 
            (data.count > 1 ? ` ${satellite.userData.index + 1}` : '');
        document.getElementById('info-type').textContent = data.type.toUpperCase();
        document.getElementById('info-altitude').textContent = `${data.altitude} km`;
        document.getElementById('info-period').textContent = `${data.orbitalPeriod} minutes`;
        
        // Calculate velocity (simplified)
        const velocity = (2 * Math.PI * satellite.userData.altitude) / (data.orbitalPeriod * 60);
        document.getElementById('info-velocity').textContent = `${velocity.toFixed(2)} km/s`;
        
        // The scene is in kilometres with Earth at the origin
        document.getElementById('info-distance').textContent = `${Math.round(satellite.position.length()).toLocaleString()} km`;
        
        panel.classList.remove('hidden');
    }

    setTimeScale(scale) {
        this.timeScale = scale;
        document.getElementById('earth-rotation').textContent = `${scale}x`;
        
        // Update button states
        document.querySelectorAll('.time-controls .btn').forEach(btn => btn.classList.remove('btn--primary'));
        if (scale === 0.5) document.getElementById('time-slower').classList.add('btn--primary');
        else if (scale === 1.0) document.getElementById('time-normal').classList.add('btn--primary');
        else if (scale === 2.0) document.getElementById('time-faster').classList.add('btn--primary');
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        const btn = document.getElementById('time-pause');
        btn.textContent = this.isPaused ? 'Play' : 'Pause';
        btn.classList.toggle('btn--primary', this.isPaused);
    }

    toggleSatelliteType(types, visible) {
        const typeArray = Array.isArray(types) ? types : [types];
        
        this.satellites.forEach(satellite => {
            if (typeArray.includes(satellite.userData.type)) {
                satellite.visible = visible;
                if (satellite.children[0]) { // Label
                    satellite.children[0].visible = visible;
                }
            }
        });
        
        this.orbitalPaths.forEach(path => {
            if (path.userData && typeArray.includes(path.userData.satelliteType)) {
                path.visible = visible;
            }
        });
        
        // Update trails visibility
        this.satelliteTrails.forEach(trail => {
            if (trail.userData && typeArray.includes(trail.userData.satelliteType)) {
                trail.visible = visible && this.showTrails;
            }
        });
        
        this.updateSatelliteCount();
    }

    toggleLabels(show) {
        document.body.classList.toggle('no-labels', !show); // names only; dots stay clickable
    }

    toggleOrbits(show) {
        this.orbitalPaths.forEach(path => {
            path.visible = show;
        });
    }

    toggleTrails(show) {
        this.showTrails = show;
        this.satelliteTrails.forEach((trail, index) => {
            const satellite = this.satellites[index];
            if (satellite && satellite.visible) {
                trail.visible = show;
            }
            
            // Clear existing trails if disabling
            if (!show && satellite) {
                satellite.userData.trailPositions = [];
                trail.geometry.setAttribute('position', new THREE.Float32BufferAttribute([], 3));
            }
        });
    }

    toggleControlPanel() {
        const panel = document.getElementById('control-panel');
        const btn = document.getElementById('toggle-panel');
        
        panel.classList.toggle('collapsed');
        btn.textContent = panel.classList.contains('collapsed') ? '+' : '−';
    }

    closeInfoPanel() {
        document.getElementById('info-panel').classList.add('hidden');
        if (this.selectedSatellite) {
            this.selectedSatellite.material.emissive.setHex(0x000000);
            this.selectedSatellite = null;
        }
    }

    closeHelpPanel() {
        document.getElementById('help-panel').classList.add('hidden');
    }

    openHelpPanel() {
        document.getElementById('help-panel').classList.remove('hidden');
    }

    resetView() {
        this.camera.position.set(15000, 5000, 15000);
        this.controls.reset();
    }

    updateSatelliteCount() {
        const visibleCount = this.satellites.filter(sat => sat.visible).length;
        document.getElementById('satellite-count').textContent = visibleCount;
    }

    async startAPIUpdates() {
        // Update ISS position every 5 seconds
        this.updateISSPosition();
        setInterval(() => {
            this.updateISSPosition();
        }, 5000);
    }

    async updateISSPosition() {
        try {
            // Using a CORS proxy for the API call since the original APIs don't support CORS
            const response = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
            const data = await response.json();
            
            // Find ISS satellite
            const issSatellite = this.satellites.find(sat => sat.userData.type === 'iss');
            if (issSatellite && data.latitude && data.longitude) {
                // Convert lat/lon to 3D coordinates
                const lat = data.latitude * Math.PI / 180;
                const lon = data.longitude * Math.PI / 180;
                const altitude = issSatellite.userData.altitude;
                
                issSatellite.position.x = altitude * Math.cos(lat) * Math.cos(lon);
                issSatellite.position.y = altitude * Math.sin(lat);
                issSatellite.position.z = altitude * Math.cos(lat) * Math.sin(lon);
                
                // Update status
                document.getElementById('api-status').textContent = 'Connected';
                document.getElementById('api-status').className = 'status status--success';
                this.lastAPIUpdate = new Date();
                document.getElementById('last-update-time').textContent = 
                    this.lastAPIUpdate.toLocaleTimeString();
            }
        } catch (error) {
            console.error('Failed to update ISS position:', error);
            document.getElementById('api-status').textContent = 'Connection Error';
            document.getElementById('api-status').className = 'status status--error';
        }
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        // Rotate the Earth
        if (this.earth) {
            const rotationSpeed = 0.00001162279; // radians per second
            const deltaTime = this.clock.getDelta(); // Time elapsed since the last frame
            this.earth.rotation.y += rotationSpeed * deltaTime; // Rotate Earth
        }

        // Update controls and render the scene
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
        this.labelRenderer.render(this.scene, this.camera);

        // Update satellites and FPS
        this.updateSatellites();
        this.updateFPS();
    }

    updateSatellites() {
        this.satellites.forEach((satellite, index) => {
            const userData = satellite.userData;
            
            // Skip ISS if using real-time data
            if (userData.type === 'iss' && this.lastAPIUpdate && 
                Date.now() - this.lastAPIUpdate.getTime() < 30000) {
                return;
            }
            
            // Update orbital position
            const currentTime = Date.now() * 0.001 * this.timeScale;
            const angle = userData.initialAngle + userData.angularVelocity * currentTime;
            
            satellite.position.x = userData.altitude * Math.cos(angle);
            satellite.position.y = userData.altitude * Math.sin(angle) * Math.sin(userData.inclination);
            satellite.position.z = userData.altitude * Math.sin(angle) * Math.cos(userData.inclination);
            
            // Rotate satellite to face direction of travel
            satellite.lookAt(
                satellite.position.x + Math.cos(angle + Math.PI/2),
                satellite.position.y,
                satellite.position.z + Math.sin(angle + Math.PI/2)
            );
            
            // Update trail
            if (this.showTrails) {
                this.updateSatelliteTrail(satellite, index);
            }
        });
    }

    updateFPS() {
        this.frameCount++;
        const currentTime = Date.now();
        
        if (currentTime >= this.lastTime + 1000) {
            this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastTime));
            document.getElementById('fps-counter').textContent = this.fps;
            
            this.frameCount = 0;
            this.lastTime = currentTime;
        }
    }

    startAnimation() {
        this.animate();
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        // Clean up Three.js objects
        this.scene?.clear();
        this.renderer?.dispose();
        this.labelRenderer?.domElement.remove();
    }
}

// Initialize the application when the page loads
window.addEventListener('DOMContentLoaded', () => {
    window.satelliteTracker = new SatelliteTracker();
});

// Handle page unload
window.addEventListener('beforeunload', () => {
    if (window.satelliteTracker) {
        window.satelliteTracker.destroy();
    }
});