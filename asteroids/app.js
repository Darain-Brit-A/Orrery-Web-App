// Proportional Earth & Asteroids 3D Visualization with True Scaling
class ProportionalAsteroidVisualization {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.earth = null;
        this.atmosphere = null;
        this.asteroids = [];
        this.orbitalPaths = [];
        this.distanceLines = [];
        this.labels = [];
        this.starFields = [];
        
        // Proportional scaling system
        this.earthRadius = 6.371; // Base unit representing 6,371 km
        this.earthDiameter = 12.742; // 12,742 km
        this.earthDiameterMeters = 12742000; // For calculations
        
        // Scaling modes
        this.scalingModes = {
            realistic: { factor: 1, name: "True Scale (1x)", description: "Scientifically accurate proportions - asteroids will appear as tiny dots" },
            enhanced: { factor: 100, name: "Enhanced (100x)", description: "100x larger than realistic for basic visibility" },
            educational: { factor: 1000, name: "Educational (1000x)", description: "1000x larger for detailed examination" },
            comparative: { factor: 10000, name: "Comparative (10000x)", description: "10000x larger for interactive exploration" }
        };
        
        this.currentScaleMode = 'enhanced';
        this.currentScaleFactor = 100;
        
        // Control states
        this.showLabels = true;
        this.showOrbitalPaths = true;
        this.showDistanceLines = true;
        this.showStars = true;
        this.showAtmosphere = true;
        this.distanceScale = 1.0;
        this.animationSpeed = 1.0;
        this.hazardFilter = 'all';
        
        // Interaction
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.isMouseDown = false;
        this.mouseMoved = false;
        this.time = 0;
        
        // Camera controls
        this.cameraTarget = { x: 0.5, y: 0.3 };
        this.currentCameraRotation = { x: 0.5, y: 0.3 };
        this.cameraDistance = 35;
        
        // Loading progress
        this.loadingProgress = 0;
        this.loadingStages = [
            "Calculating proportional scales...",
            "Setting up Earth reference model...",
            "Computing asteroid true sizes...",
            "Generating realistic star field...",
            "Creating proportional visualization...",
            "Finalizing scientific accuracy..."
        ];
        this.currentStage = 0;

        // Enhanced asteroid data with proportional calculations
        this.asteroidData = [
            {
                name: "99942 Apophis",
                diameter_meters: 335,
                diameter_km: 0.335,
                true_proportional_radius: (335 / 12742000) * 6.371,
                type: "S-type (Stony)",
                currentDistance: 306000000,
                closestApproach: 38015,
                closestApproachDate: "April 13, 2029",
                hazardLevel: "HIGH",
                color: "#FF4444",
                glowColor: "#FF6666",
                shape: "elongated",
                rotationPeriod: 30.56,
                mass_tons: 27000000,
                density: 3200,
                sizeComparison: "Length of 3 football fields",
                impactEnergy: "1,151 megatons TNT equivalent",
                craterSize: "~7-10 km diameter",
                description: "A potentially hazardous asteroid that will make an extremely close approach to Earth on April 13, 2029."
            },
            {
                name: "101955 Bennu", 
                diameter_meters: 490,
                diameter_km: 0.49,
                true_proportional_radius: (490 / 12742000) * 6.371,
                type: "B-type (Carbonaceous)",
                currentDistance: 211000000,
                closestApproach: 749209,
                closestApproachDate: "September 23, 2060",
                hazardLevel: "HIGH",
                color: "#2C2C2C",
                glowColor: "#FF4444",
                shape: "rubble_pile",
                rotationPeriod: 4.3,
                mass_tons: 78000000,
                density: 1190,
                sizeComparison: "Height of Empire State Building",
                impactEnergy: "1,450 megatons TNT equivalent",
                craterSize: "~10-15 km diameter",
                description: "A primitive carbonaceous asteroid visited by NASA's OSIRIS-REx mission."
            },
            {
                name: "3122 Florence",
                diameter_meters: 4400,
                diameter_km: 4.4,
                true_proportional_radius: (4400 / 12742000) * 6.371,
                type: "S-type (Stony)",
                currentDistance: 503000000,
                closestApproach: 7066600,
                closestApproachDate: "September 1, 2017",
                hazardLevel: "HIGH",
                color: "#A0937D",
                glowColor: "#DD3333",
                shape: "spherical",
                rotationPeriod: 2.4,
                mass_tons: 50000000000,
                density: 2500,
                sizeComparison: "Width of Manhattan Island",
                impactEnergy: "130,000 megatons TNT equivalent",
                craterSize: "~100+ km diameter - global catastrophe",
                moons: 2,
                description: "The largest potentially hazardous asteroid to approach Earth in recent history."
            },
            {
                name: "2024 YR4",
                diameter_meters: 70,
                diameter_km: 0.07,
                true_proportional_radius: (70 / 12742000) * 6.371,
                type: "Unknown type",
                currentDistance: 25000000,
                closestApproach: 0,
                closestApproachDate: "December 22, 2032 (potential)",
                hazardLevel: "MODERATE",
                color: "#FFAA00",
                glowColor: "#FFCC44",
                shape: "irregular",
                rotationPeriod: 6.2,
                mass_tons: 200000,
                density: 2000,
                sizeComparison: "Size of a city block",
                impactEnergy: "5-15 megatons TNT equivalent",
                craterSize: "~1-2 km diameter - regional damage",
                description: "Recently discovered asteroid with decreasing impact probability."
            },
            {
                name: "4179 Toutatis",
                diameter_meters: 2500,
                diameter_km: 2.5,
                true_proportional_radius: (2500 / 12742000) * 6.371,
                type: "S-type (Stony)",
                currentDistance: 450000000,
                closestApproach: 1550000,
                closestApproachDate: "September 29, 2004",
                hazardLevel: "LOW",
                color: "#8B7D6B",
                glowColor: "#66CC66",
                shape: "elongated",
                rotationPeriod: 176,
                mass_tons: 50000000000,
                density: 2100,
                sizeComparison: "Length of 25 football fields",
                impactEnergy: "58,000 megatons TNT equivalent",
                craterSize: "~60+ km diameter - continental damage",
                description: "A tumbling asteroid known for its chaotic rotation."
            },
            {
                name: "1620 Geographos",
                diameter_meters: 2500,
                diameter_km: 2.5,
                true_proportional_radius: (2500 / 12742000) * 6.371,
                type: "S-type (Stony)",
                currentDistance: 380000000,
                closestApproach: 5000000,
                closestApproachDate: "August 25, 1969",
                hazardLevel: "LOW",
                color: "#9C8A7A",
                glowColor: "#44CC44",
                shape: "elongated",
                rotationPeriod: 5.22,
                mass_tons: 47000000000,
                density: 2200,
                sizeComparison: "Length of 25 football fields",
                impactEnergy: "55,000 megatons TNT equivalent",
                craterSize: "~55+ km diameter - continental damage",
                description: "A highly elongated asteroid studied extensively by radar."
            }
        ];

        this.init();
    }

    async init() {
        try {
            this.startLoadingSequence();
            await this.setupScene();
            await this.setupLighting();
            await this.setupCamera();
            await this.setupRenderer();
            await this.setupControls();
            await this.createProportionalEarth();
            await this.createStarField();
            await this.createProportionalAsteroids();
            await this.setupEventListeners();
            this.updateSizeComparisons();
            this.updateProportionalInfo();
            this.updateScaleDisplay();
            this.animate();
            this.completeLoading();
        } catch (error) {
            console.error('Error initializing proportional visualization:', error);
            this.completeLoading();
        }
    }

    startLoadingSequence() {
        this.updateLoadingProgress(0);
        this.loadingInterval = setInterval(() => {
            this.loadingProgress += 16.67;
            if (this.loadingProgress <= 100) {
                this.updateLoadingProgress(this.loadingProgress);
            }
        }, 600);
    }

    updateLoadingProgress(progress) {
        const progressFill = document.getElementById('progress-fill');
        const loadingStage = document.getElementById('loading-stage');
        
        if (progressFill) {
            progressFill.style.width = `${progress}%`;
        }
        
        if (loadingStage && this.currentStage < this.loadingStages.length) {
            loadingStage.textContent = this.loadingStages[this.currentStage];
            if (progress > this.currentStage * 16.67) {
                this.currentStage++;
            }
        }
    }

    async setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000208);
        this.scene.fog = new THREE.Fog(0x000208, 80, 400);
        return new Promise(resolve => setTimeout(resolve, 100));
    }

    async setupLighting() {
        const sunLight = new THREE.DirectionalLight(0xfff4e6, 2.0);
        sunLight.position.set(150, 75, 100);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.width = 2048;
        sunLight.shadow.mapSize.height = 2048;
        this.scene.add(sunLight);

        const ambientLight = new THREE.AmbientLight(0x1a1a2e, 0.1);
        this.scene.add(ambientLight);

        const rimLight = new THREE.DirectionalLight(0x6a9bd2, 0.3);
        rimLight.position.set(-150, 50, -100);
        this.scene.add(rimLight);

        return new Promise(resolve => setTimeout(resolve, 100));
    }

    async setupCamera() {
        const canvas = document.getElementById('canvas');
        this.camera = new THREE.PerspectiveCamera(
            65,
            canvas.clientWidth / canvas.clientHeight,
            0.1,
            5000
        );
        this.camera.position.set(30, 25, 30);
        this.camera.lookAt(0, 0, 0);
        return new Promise(resolve => setTimeout(resolve, 100));
    }

    async setupRenderer() {
        const canvas = document.getElementById('canvas');
        this.renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: true,
            alpha: true
        });
        
        this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;
        
        return new Promise(resolve => setTimeout(resolve, 100));
    }

    async setupControls() {
        const canvas = this.renderer.domElement;
        let mouseX = 0, mouseY = 0;
        let mouseDownTime = 0;

        canvas.addEventListener('mousedown', (event) => {
            this.isMouseDown = true;
            this.mouseMoved = false;
            mouseX = event.clientX;
            mouseY = event.clientY;
            mouseDownTime = Date.now();
            canvas.style.cursor = 'grabbing';
        });

        canvas.addEventListener('mousemove', (event) => {
            if (this.isMouseDown) {
                const deltaX = event.clientX - mouseX;
                const deltaY = event.clientY - mouseY;
                
                if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
                    this.mouseMoved = true;
                }
                
                this.cameraTarget.x += deltaX * 0.006;
                this.cameraTarget.y -= deltaY * 0.006;
                
                this.cameraTarget.y = Math.max(-Math.PI/2 + 0.1, Math.min(Math.PI/2 - 0.1, this.cameraTarget.y));
                
                mouseX = event.clientX;
                mouseY = event.clientY;
            }
        });

        canvas.addEventListener('mouseup', (event) => {
            this.isMouseDown = false;
            canvas.style.cursor = 'grab';
            
            const timeDiff = Date.now() - mouseDownTime;
            if (!this.mouseMoved && timeDiff < 400) {
                this.onMouseClick(event);
            }
        });

        canvas.addEventListener('wheel', (event) => {
            event.preventDefault();
            this.cameraDistance += event.deltaY * 0.03;
            this.cameraDistance = Math.max(12, Math.min(200, this.cameraDistance));
        });

        return new Promise(resolve => setTimeout(resolve, 100));
    }

    async createProportionalEarth() {
        // Earth with true proportional radius
        const earthGeometry = new THREE.SphereGeometry(this.earthRadius, 128, 64);
        
        const earthTexture = this.generateEarthTexture();
        const earthMaterial = new THREE.MeshPhysicalMaterial({
            map: earthTexture,
            roughness: 0.8,
            metalness: 0.1,
            reflectivity: 0.1
        });

        this.earth = new THREE.Mesh(earthGeometry, earthMaterial);
        this.earth.castShadow = true;
        this.earth.receiveShadow = true;
        this.earth.userData = { type: 'earth' };
        this.earth.rotation.x = THREE.MathUtils.degToRad(-23.44);
        this.scene.add(this.earth);

        // Proportional atmosphere
        this.createProportionalAtmosphere();

        console.log(`Earth created with proportional radius: ${this.earthRadius} units (representing ${this.earthRadius * 1000} km)`);
        return new Promise(resolve => setTimeout(resolve, 200));
    }

    generateEarthTexture() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 2048;
        canvas.height = 1024;

        // Ocean base
        const oceanGradient = ctx.createRadialGradient(1024, 512, 200, 1024, 512, 800);
        oceanGradient.addColorStop(0, '#1e40af');
        oceanGradient.addColorStop(1, '#0c1445');
        ctx.fillStyle = oceanGradient;
        ctx.fillRect(0, 0, 2048, 1024);

        // Continents
        this.drawContinents(ctx);
        this.addClouds(ctx);

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        return texture;
    }

    drawContinents(ctx) {
        ctx.fillStyle = '#2d5a27';
        this.drawLandmass(ctx, 200, 150, 300, 200); // North America
        this.drawLandmass(ctx, 320, 450, 160, 280); // South America
        this.drawLandmass(ctx, 900, 140, 160, 140); // Europe
        this.drawLandmass(ctx, 860, 250, 240, 300); // Africa
        this.drawLandmass(ctx, 1100, 100, 400, 250); // Asia
        this.drawLandmass(ctx, 1500, 520, 160, 120); // Australia
    }

    drawLandmass(ctx, x, y, width, height) {
        ctx.beginPath();
        const points = 16;
        for (let i = 0; i <= points; i++) {
            const angle = (i / points) * Math.PI * 2;
            const radiusVar = 0.7 + Math.random() * 0.6;
            const px = x + width/2 + Math.cos(angle) * (width/2) * radiusVar;
            const py = y + height/2 + Math.sin(angle) * (height/2) * radiusVar;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
    }

    addClouds(ctx) {
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.4;
        for (let i = 0; i < 100; i++) {
            const x = Math.random() * 2048;
            const y = Math.random() * 1024;
            const size = Math.random() * 80 + 40;
            
            const cloudGradient = ctx.createRadialGradient(x, y, 0, x, y, size);
            cloudGradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
            cloudGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            
            ctx.fillStyle = cloudGradient;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
    }

    createProportionalAtmosphere() {
        // Proportional atmosphere thickness (100km = 0.1 units)
        const atmosphereRadius = this.earthRadius + 0.1;
        const atmosphereGeometry = new THREE.SphereGeometry(atmosphereRadius, 64, 32);
        
        const atmosphereMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 }
            },
            vertexShader: `
                varying vec3 vNormal;
                void main() {
                    vNormal = normalize(normalMatrix * normal);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                varying vec3 vNormal;
                void main() {
                    float intensity = pow(0.6 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
                    vec3 atmosphere = vec3(0.3, 0.6, 1.0) * intensity;
                    gl_FragColor = vec4(atmosphere, intensity * 0.6);
                }
            `,
            transparent: true,
            side: THREE.BackSide,
            blending: THREE.AdditiveBlending
        });
        
        this.atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
        this.scene.add(this.atmosphere);
    }

    async createStarField() {
        const starsGeometry = new THREE.BufferGeometry();
        const starCount = 5000;
        const positions = new Float32Array(starCount * 3);
        const colors = new Float32Array(starCount * 3);
        const sizes = new Float32Array(starCount);

        for (let i = 0; i < starCount; i++) {
            const radius = 800 + Math.random() * 400;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            
            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = radius * Math.cos(phi);

            const brightness = Math.random();
            colors[i * 3] = 0.8 + brightness * 0.2;
            colors[i * 3 + 1] = 0.8 + brightness * 0.2;
            colors[i * 3 + 2] = 0.9 + brightness * 0.1;
            sizes[i] = Math.random() * 2 + 0.5;
        }

        starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        starsGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        starsGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const starsMaterial = new THREE.PointsMaterial({
            size: 1.5,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true
        });

        const stars = new THREE.Points(starsGeometry, starsMaterial);
        this.scene.add(stars);
        this.starFields.push(stars);
        
        return new Promise(resolve => setTimeout(resolve, 100));
    }

    async createProportionalAsteroids() {
        console.log('Creating proportional asteroids with true scaling...');
        
        this.asteroidData.forEach((asteroidInfo, index) => {
            if (this.shouldShowAsteroid(asteroidInfo)) {
                const asteroid = this.createProportionalAsteroid(asteroidInfo, index);
                this.asteroids.push({
                    mesh: asteroid,
                    data: asteroidInfo,
                    originalPosition: asteroid.position.clone(),
                    glowMesh: asteroid.userData.glowMesh
                });

                this.createOrbitalPath(asteroidInfo, index);
                this.createDistanceLine(asteroid, asteroidInfo);
            }
        });
        
        console.log(`Created ${this.asteroids.length} proportional asteroids`);
        return new Promise(resolve => setTimeout(resolve, 200));
    }

    createProportionalAsteroid(asteroidInfo, index) {
        // Calculate true proportional radius
        const trueProportionalRadius = asteroidInfo.true_proportional_radius;
        
        // Apply current scaling factor
        const scaledRadius = Math.max(0.05, trueProportionalRadius * this.currentScaleFactor);
        
        let geometry;
        if (asteroidInfo.shape && asteroidInfo.shape.includes('elongated')) {
            geometry = new THREE.SphereGeometry(scaledRadius, 16, 12);
            geometry.scale(2.5, 1, 1.3);
        } else if (asteroidInfo.shape && asteroidInfo.shape.includes('rubble_pile')) {
            geometry = new THREE.SphereGeometry(scaledRadius, 12, 8);
            this.addSurfaceIrregularities(geometry, 0.3);
        } else {
            geometry = new THREE.SphereGeometry(scaledRadius, 20, 16);
            this.addSurfaceIrregularities(geometry, 0.2);
        }

        const asteroidTexture = this.createAsteroidTexture(asteroidInfo);
        const material = new THREE.MeshPhysicalMaterial({
            map: asteroidTexture,
            color: new THREE.Color(asteroidInfo.color),
            roughness: 0.9,
            metalness: 0.1
        });

        const asteroid = new THREE.Mesh(geometry, material);
        
        // Position based on real distance
        const scaledDistance = this.calculateProportionalDistance(asteroidInfo.currentDistance);
        const angle = (index / this.asteroidData.length) * Math.PI * 2;
        const height = (Math.sin(index * 2.7) * 4) + (Math.random() - 0.5) * 8;
        
        asteroid.position.set(
            Math.cos(angle) * scaledDistance,
            height,
            Math.sin(angle) * scaledDistance
        );

        // Add hazard glow for high-risk asteroids
        if (asteroidInfo.hazardLevel === 'HIGH') {
            this.addHazardGlow(asteroid, asteroidInfo, scaledRadius);
        }

        asteroid.userData = { 
            asteroidInfo, 
            index,
            type: 'asteroid',
            hazardLevel: asteroidInfo.hazardLevel,
            trueProportionalRadius: trueProportionalRadius,
            scaledRadius: scaledRadius
        };
        
        asteroid.castShadow = true;
        asteroid.receiveShadow = true;
        this.scene.add(asteroid);

        this.createProportionalLabel(asteroid, asteroidInfo);

        console.log(`${asteroidInfo.name}: True radius ${trueProportionalRadius.toExponential(2)} units, Scaled radius ${scaledRadius.toFixed(4)} units`);
        return asteroid;
    }

    addSurfaceIrregularities(geometry, intensity) {
        const positions = geometry.attributes.position.array;
        for (let i = 0; i < positions.length; i += 3) {
            const noise = (Math.random() - 0.5) * intensity;
            positions[i] *= (1 + noise);
            positions[i + 1] *= (1 + noise);
            positions[i + 2] *= (1 + noise);
        }
        geometry.attributes.position.needsUpdate = true;
    }

    createAsteroidTexture(asteroidInfo) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 128;

        let baseColor;
        if (asteroidInfo.type.includes('Carbonaceous')) {
            baseColor = '#2a2a2a';
        } else if (asteroidInfo.type.includes('Metallic')) {
            baseColor = '#4a4a4a';
        } else {
            baseColor = '#5a5a4a';
        }

        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, 256, 128);

        // Add surface features
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * 256;
            const y = Math.random() * 128;
            const size = Math.random() * 10 + 3;
            
            const craterGradient = ctx.createRadialGradient(x, y, 0, x, y, size);
            craterGradient.addColorStop(0, 'rgba(0, 0, 0, 0.5)');
            craterGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            
            ctx.fillStyle = craterGradient;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        return texture;
    }

    addHazardGlow(asteroid, asteroidInfo, radius) {
        const glowGeometry = new THREE.SphereGeometry(radius * 3, 12, 8);
        const glowMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                color: { value: new THREE.Color(asteroidInfo.glowColor) }
            },
            vertexShader: `
                varying vec3 vNormal;
                void main() {
                    vNormal = normalize(normalMatrix * normal);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform vec3 color;
                varying vec3 vNormal;
                
                void main() {
                    float intensity = pow(0.7 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
                    float pulse = sin(time * 3.0) * 0.3 + 0.7;
                    gl_FragColor = vec4(color, intensity * 0.3 * pulse);
                }
            `,
            transparent: true,
            side: THREE.BackSide,
            blending: THREE.AdditiveBlending
        });
        
        const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
        glowMesh.position.copy(asteroid.position);
        this.scene.add(glowMesh);
        asteroid.userData.glowMesh = glowMesh;
    }

    calculateProportionalDistance(realDistance) {
        const minDistance = 15;
        const maxDistance = 120;
        
        const logMin = Math.log(50000);
        const logMax = Math.log(600000000);
        const logCurrent = Math.log(Math.max(50000, realDistance));
        
        const normalizedLog = (logCurrent - logMin) / (logMax - logMin);
        return minDistance + (normalizedLog * (maxDistance - minDistance)) * this.distanceScale;
    }

    createOrbitalPath(asteroidInfo, index) {
        const scaledDistance = this.calculateProportionalDistance(asteroidInfo.currentDistance);
        const pathGeometry = new THREE.BufferGeometry();
        const pathPoints = [];
        
        for (let i = 0; i <= 64; i++) {
            const angle = (i / 64) * Math.PI * 2;
            const x = Math.cos(angle) * scaledDistance;
            const z = Math.sin(angle) * scaledDistance;
            const y = Math.sin(angle * 3) * 2;
            pathPoints.push(x, y, z);
        }
        
        pathGeometry.setAttribute('position', new THREE.Float32BufferAttribute(pathPoints, 3));
        
        const pathMaterial = new THREE.LineBasicMaterial({
            color: asteroidInfo.color,
            transparent: true,
            opacity: 0.4
        });
        
        const orbitalPath = new THREE.Line(pathGeometry, pathMaterial);
        orbitalPath.userData = { asteroidName: asteroidInfo.name, type: 'orbital-path' };
        orbitalPath.visible = this.showOrbitalPaths;
        this.scene.add(orbitalPath);
        this.orbitalPaths.push(orbitalPath);
    }

    createDistanceLine(asteroid, asteroidInfo) {
        const lineGeometry = new THREE.BufferGeometry();
        const linePoints = [
            0, 0, 0,
            asteroid.position.x, asteroid.position.y, asteroid.position.z
        ];
        lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePoints, 3));
        
        const lineMaterial = new THREE.LineDashedMaterial({
            color: asteroidInfo.color,
            transparent: true,
            opacity: 0.6,
            dashSize: 2,
            gapSize: 1
        });
        
        const distanceLine = new THREE.Line(lineGeometry, lineMaterial);
        distanceLine.computeLineDistances();
        distanceLine.userData = { asteroidName: asteroidInfo.name, type: 'distance-line' };
        distanceLine.visible = this.showDistanceLines;
        this.scene.add(distanceLine);
        this.distanceLines.push({ line: distanceLine, asteroid: asteroid });
    }

    createProportionalLabel(asteroid, asteroidInfo) {
        const labelDiv = document.createElement('div');
        labelDiv.className = `asteroid-label ${asteroidInfo.hazardLevel.toLowerCase()}-risk`;
        
        const trueSize = (asteroidInfo.true_proportional_radius * 2 * 1000000).toExponential(1);
        const currentSize = (asteroid.userData.scaledRadius * 2).toFixed(3);
        
        labelDiv.innerHTML = `
            <strong>${asteroidInfo.name}</strong><br>
            <span style="font-size: 9px;">Real: ${asteroidInfo.diameter_meters}m diameter</span><br>
            <span style="font-size: 9px;">True Scale: ${trueSize}mm</span><br>
            <span style="font-size: 9px;">Current: ${currentSize} units</span>
        `;
        labelDiv.style.display = this.showLabels ? 'block' : 'none';
        document.body.appendChild(labelDiv);
        
        this.labels.push({
            element: labelDiv,
            asteroid: asteroid
        });
    }

    async setupEventListeners() {
        console.log('Setting up event listeners...');
        
        // Scale mode selector - fixed event handling
        const scaleModeSelect = document.getElementById('scale-mode');
        if (scaleModeSelect) {
            scaleModeSelect.addEventListener('change', (e) => {
                console.log('Scale mode changed to:', e.target.value);
                this.currentScaleMode = e.target.value;
                this.currentScaleFactor = this.scalingModes[e.target.value].factor;
                this.updateScaleMode();
            });
            console.log('Scale mode selector event listener attached');
        } else {
            console.error('Scale mode selector not found');
        }

        // Enhanced controls with error checking
        const controlMappings = [
            { id: 'labels-toggle', property: 'showLabels', callback: null },
            { id: 'orbital-paths-toggle', property: 'showOrbitalPaths', 
              callback: (value) => this.orbitalPaths.forEach(path => path.visible = value) },
            { id: 'distance-lines-toggle', property: 'showDistanceLines',
              callback: (value) => this.distanceLines.forEach(({ line }) => line.visible = value) },
            { id: 'stars-toggle', property: 'showStars',
              callback: (value) => this.starFields.forEach(stars => stars.visible = value) },
            { id: 'atmosphere-toggle', property: 'showAtmosphere',
              callback: (value) => { if (this.atmosphere) this.atmosphere.visible = value; } }
        ];

        controlMappings.forEach(control => {
            const element = document.getElementById(control.id);
            if (element) {
                element.addEventListener('change', (e) => {
                    this[control.property] = e.target.checked;
                    if (control.callback) control.callback(e.target.checked);
                });
                console.log(`Event listener attached for ${control.id}`);
            } else {
                console.warn(`Control element ${control.id} not found`);
            }
        });

        // Sliders with proper event handling
        const distanceSlider = document.getElementById('distance-scale');
        if (distanceSlider) {
            distanceSlider.addEventListener('input', (e) => {
                this.distanceScale = parseFloat(e.target.value);
                const valueDisplay = document.getElementById('distance-scale-value');
                if (valueDisplay) valueDisplay.textContent = `${this.distanceScale.toFixed(1)}x`;
                this.updateAsteroidPositions();
            });
            console.log('Distance scale slider event listener attached');
        }

        const speedSlider = document.getElementById('animation-speed');
        if (speedSlider) {
            speedSlider.addEventListener('input', (e) => {
                this.animationSpeed = parseFloat(e.target.value);
                const valueDisplay = document.getElementById('animation-speed-value');
                if (valueDisplay) valueDisplay.textContent = `${this.animationSpeed.toFixed(1)}x`;
            });
            console.log('Animation speed slider event listener attached');
        }

        const hazardFilter = document.getElementById('hazard-filter');
        if (hazardFilter) {
            hazardFilter.addEventListener('change', (e) => {
                this.hazardFilter = e.target.value;
                this.updateAsteroidVisibility();
            });
            console.log('Hazard filter event listener attached');
        }

        // Button events
        const resetButton = document.getElementById('reset-camera');
        if (resetButton) {
            resetButton.addEventListener('click', () => this.resetCamera());
            console.log('Reset camera button event listener attached');
        }

        const closeButton = document.getElementById('close-info');
        if (closeButton) {
            closeButton.addEventListener('click', () => this.hideInfoPanel());
            console.log('Close info button event listener attached');
        }

        window.addEventListener('resize', () => this.onWindowResize());
        
        console.log('All event listeners setup complete');
        return new Promise(resolve => setTimeout(resolve, 100));
    }

    updateScaleMode() {
        const currentMode = this.scalingModes[this.currentScaleMode];
        
        console.log(`Updating scale mode to: ${currentMode.name} (${currentMode.factor}x)`);
        
        // Update UI displays
        const currentScaleDisplay = document.getElementById('current-scale-display');
        const scaleFactorDisplay = document.getElementById('scale-factor-display');
        const scaleDescription = document.getElementById('scale-description');
        
        if (currentScaleDisplay) currentScaleDisplay.textContent = currentMode.name;
        if (scaleFactorDisplay) scaleFactorDisplay.textContent = `${currentMode.factor}x`;
        if (scaleDescription) scaleDescription.textContent = currentMode.description;

        // Rescale all asteroids
        this.asteroids.forEach(asteroidObj => {
            const trueRadius = asteroidObj.data.true_proportional_radius;
            const newScaledRadius = Math.max(0.05, trueRadius * this.currentScaleFactor);
            
            const scaleFactor = newScaledRadius / asteroidObj.mesh.userData.scaledRadius;
            asteroidObj.mesh.scale.multiplyScalar(scaleFactor);
            asteroidObj.mesh.userData.scaledRadius = newScaledRadius;
            
            if (asteroidObj.glowMesh) {
                asteroidObj.glowMesh.scale.multiplyScalar(scaleFactor);
            }
        });

        // Update labels and comparisons
        this.updateProportionalLabels();
        this.updateSizeComparisons();
        
        console.log(`Scale mode update complete`);
    }

    updateScaleDisplay() {
        const currentMode = this.scalingModes[this.currentScaleMode];
        
        const currentScaleDisplay = document.getElementById('current-scale-display');
        const scaleFactorDisplay = document.getElementById('scale-factor-display');
        const scaleDescription = document.getElementById('scale-description');
        
        if (currentScaleDisplay) currentScaleDisplay.textContent = currentMode.name;
        if (scaleFactorDisplay) scaleFactorDisplay.textContent = `${currentMode.factor}x`;
        if (scaleDescription) scaleDescription.textContent = currentMode.description;
    }

    updateProportionalLabels() {
        this.labels.forEach(label => {
            const asteroid = label.asteroid;
            const asteroidInfo = asteroid.userData.asteroidInfo;
            const trueSize = (asteroidInfo.true_proportional_radius * 2 * 1000000).toExponential(1);
            const currentSize = (asteroid.userData.scaledRadius * 2).toFixed(3);
            
            label.element.innerHTML = `
                <strong>${asteroidInfo.name}</strong><br>
                <span style="font-size: 9px;">Real: ${asteroidInfo.diameter_meters}m diameter</span><br>
                <span style="font-size: 9px;">True Scale: ${trueSize}mm</span><br>
                <span style="font-size: 9px;">Current: ${currentSize} units</span>
            `;
        });
    }

    updateSizeComparisons() {
        const comparisons = document.getElementById('size-comparisons');
        if (!comparisons) return;

        let html = '';
        this.asteroidData.forEach(asteroid => {
            if (this.shouldShowAsteroid(asteroid)) {
                const scaledSize = (asteroid.true_proportional_radius * this.currentScaleFactor * 2).toFixed(4);
                html += `
                    <div class="comparison-item">
                        <span class="comparison-name">${asteroid.name}</span>
                        <span class="comparison-size">${scaledSize} units</span>
                    </div>
                `;
            }
        });
        
        comparisons.innerHTML = html;
    }

    updateProportionalInfo() {
        const smallest = this.asteroidData.reduce((min, asteroid) => 
            asteroid.true_proportional_radius < min.true_proportional_radius ? asteroid : min
        );
        const largest = this.asteroidData.reduce((max, asteroid) => 
            asteroid.true_proportional_radius > max.true_proportional_radius ? asteroid : max
        );

        const smallestElement = document.getElementById('smallest-asteroid');
        const largestElement = document.getElementById('largest-asteroid');

        if (smallestElement) {
            smallestElement.textContent = `${smallest.name} (${(smallest.true_proportional_radius * 2 * 1000000).toExponential(1)}mm)`;
        }
        if (largestElement) {
            largestElement.textContent = `${largest.name} (${(largest.true_proportional_radius * 2 * 1000).toFixed(4)} units)`;
        }
    }

    shouldShowAsteroid(asteroidInfo) {
        return this.hazardFilter === 'all' || this.hazardFilter === asteroidInfo.hazardLevel;
    }

    updateAsteroidVisibility() {
        this.asteroids.forEach(asteroidObj => {
            const shouldShow = this.shouldShowAsteroid(asteroidObj.data);
            asteroidObj.mesh.visible = shouldShow;
            if (asteroidObj.glowMesh) asteroidObj.glowMesh.visible = shouldShow;
        });

        this.orbitalPaths.forEach(path => {
            const asteroidData = this.asteroidData.find(a => a.name === path.userData.asteroidName);
            path.visible = this.showOrbitalPaths && this.shouldShowAsteroid(asteroidData);
        });

        this.distanceLines.forEach(({ line, asteroid }) => {
            const shouldShow = this.shouldShowAsteroid(asteroid.userData.asteroidInfo);
            line.visible = this.showDistanceLines && shouldShow;
        });

        this.updateSizeComparisons();
    }

    updateAsteroidPositions() {
        this.asteroids.forEach((asteroidObj, index) => {
            const scaledDistance = this.calculateProportionalDistance(asteroidObj.data.currentDistance);
            const angle = (index / this.asteroids.length) * Math.PI * 2;
            const height = (Math.sin(index * 2.7) * 4) + (Math.random() - 0.5) * 8;
            
            asteroidObj.mesh.position.set(
                Math.cos(angle) * scaledDistance,
                height,
                Math.sin(angle) * scaledDistance
            );

            if (asteroidObj.glowMesh) {
                asteroidObj.glowMesh.position.copy(asteroidObj.mesh.position);
            }
        });

        this.updateDistanceLines();
    }

    updateDistanceLines() {
        this.distanceLines.forEach(({ line, asteroid }) => {
            const linePoints = [
                0, 0, 0,
                asteroid.position.x, asteroid.position.y, asteroid.position.z
            ];
            line.geometry.setAttribute('position', new THREE.Float32BufferAttribute(linePoints, 3));
        });
    }

    updateLabels() {
        this.labels.forEach(label => {
            if (this.showLabels && this.shouldShowAsteroid(label.asteroid.userData.asteroidInfo)) {
                const vector = label.asteroid.position.clone();
                vector.project(this.camera);

                if (vector.z < 1) {
                    const canvas = this.renderer.domElement;
                    const x = (vector.x * 0.5 + 0.5) * canvas.clientWidth;
                    const y = (vector.y * -0.5 + 0.5) * canvas.clientHeight;

                    label.element.style.left = `${x}px`;
                    label.element.style.top = `${y - 40}px`;
                    label.element.style.display = 'block';
                    
                    const distance = this.camera.position.distanceTo(label.asteroid.position);
                    const scale = Math.max(0.4, Math.min(1.2, 40 / distance));
                    label.element.style.transform = `translate(-50%, -100%) scale(${scale})`;
                } else {
                    label.element.style.display = 'none';
                }
            } else {
                label.element.style.display = 'none';
            }
        });
    }

    onMouseClick(event) {
        const canvas = this.renderer.domElement;
        const rect = canvas.getBoundingClientRect();
        
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        const clickableObjects = this.asteroids.filter(asteroidObj => 
            asteroidObj.mesh.visible
        ).map(asteroidObj => asteroidObj.mesh);
        
        const intersects = this.raycaster.intersectObjects(clickableObjects);

        if (intersects.length > 0) {
            const selectedObject = intersects[0].object;
            if (selectedObject.userData.type === 'asteroid') {
                console.log('Asteroid clicked:', selectedObject.userData.asteroidInfo.name);
                this.showProportionalAsteroidInfo(selectedObject.userData.asteroidInfo);
            }
        } else {
            this.hideInfoPanel();
        }
    }

    showProportionalAsteroidInfo(asteroidInfo) {
        console.log('Showing info for:', asteroidInfo.name);
        const infoPanel = document.getElementById('info-panel');
        if (!infoPanel) {
            console.error('Info panel not found');
            return;
        }
        
        const updateElement = (id, value) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            } else {
                console.warn(`Element ${id} not found`);
            }
        };

        // Proportional size data
        updateElement('asteroid-name', asteroidInfo.name);
        updateElement('real-diameter', `${asteroidInfo.diameter_meters} meters`);
        updateElement('true-proportional-size', `${(asteroidInfo.true_proportional_radius * 2 * 1000000).toExponential(3)} mm`);
        updateElement('current-scale-factor', `${this.currentScaleFactor}x`);
        updateElement('displayed-size', `${(asteroidInfo.true_proportional_radius * this.currentScaleFactor * 2).toFixed(4)} units`);
        updateElement('size-comparison', asteroidInfo.sizeComparison);

        // Distance and risk data
        updateElement('current-distance', this.formatDistance(asteroidInfo.currentDistance));
        updateElement('closest-approach', this.formatDistance(asteroidInfo.closestApproach));
        updateElement('approach-date', asteroidInfo.closestApproachDate);
        updateElement('impact-energy', asteroidInfo.impactEnergy || 'Unknown');
        updateElement('crater-size', asteroidInfo.craterSize || 'Unknown');
        
        // Physical properties
        updateElement('asteroid-mass', `${(asteroidInfo.mass_tons / 1000000).toFixed(1)} million tons`);
        updateElement('asteroid-density', `${asteroidInfo.density} kg/m³`);
        updateElement('asteroid-type', asteroidInfo.type);
        updateElement('rotation-period', `${asteroidInfo.rotationPeriod} hours`);
        
        updateElement('asteroid-description', asteroidInfo.description);

        const hazardBadge = document.getElementById('hazard-badge');
        if (hazardBadge) {
            hazardBadge.textContent = `${asteroidInfo.hazardLevel} RISK`;
            hazardBadge.className = `status status--${asteroidInfo.hazardLevel.toLowerCase()}`;
        }

        infoPanel.classList.remove('hidden');
        console.log('Info panel shown');
    }

    hideInfoPanel() {
        const infoPanel = document.getElementById('info-panel');
        if (infoPanel) {
            infoPanel.classList.add('hidden');
        }
    }

    formatDistance(distance) {
        if (distance < 1000) return `${distance.toFixed(0)} km`;
        if (distance < 1000000) return `${(distance / 1000).toFixed(1)}K km`;
        return `${(distance / 1000000).toFixed(2)}M km`;
    }

    resetCamera() {
        this.cameraTarget = { x: 0.5, y: 0.3 };
        this.cameraDistance = 35;
    }

    updateCamera() {
        this.currentCameraRotation.x += (this.cameraTarget.x - this.currentCameraRotation.x) * 0.05;
        this.currentCameraRotation.y += (this.cameraTarget.y - this.currentCameraRotation.y) * 0.05;

        this.camera.position.x = Math.cos(this.currentCameraRotation.x) * Math.cos(this.currentCameraRotation.y) * this.cameraDistance;
        this.camera.position.y = Math.sin(this.currentCameraRotation.y) * this.cameraDistance;
        this.camera.position.z = Math.sin(this.currentCameraRotation.x) * Math.cos(this.currentCameraRotation.y) * this.cameraDistance;
        this.camera.lookAt(0, 0, 0);
    }

    onWindowResize() {
        const canvas = document.getElementById('canvas');
        this.camera.aspect = canvas.clientWidth / canvas.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    }

    completeLoading() {
        if (this.loadingInterval) {
            clearInterval(this.loadingInterval);
        }
        
        setTimeout(() => {
            const loadingScreen = document.getElementById('loading-screen');
            if (loadingScreen) {
                loadingScreen.style.opacity = '0';
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                }, 1000);
            }
            console.log('Loading complete, application ready');
        }, 1500);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        this.time += 0.01 * this.animationSpeed;

        this.updateCamera();

        // Earth rotation
        if (this.earth) {
            this.earth.rotation.y += 0.001 * this.animationSpeed;
        }
        
        if (this.atmosphere && this.atmosphere.material.uniforms) {
            this.atmosphere.material.uniforms.time.value = this.time;
        }

        // Asteroid orbital motion and rotation
        this.asteroids.forEach((asteroidObj, index) => {
            const asteroid = asteroidObj.mesh;
            const data = asteroidObj.data;
            
            // Simple orbital motion
            const angle = (index / this.asteroids.length) * Math.PI * 2 + this.time * 0.01;
            const scaledDistance = this.calculateProportionalDistance(data.currentDistance);
            
            asteroid.position.x = Math.cos(angle) * scaledDistance;
            asteroid.position.z = Math.sin(angle) * scaledDistance;
            asteroid.position.y = Math.sin(this.time * 0.3 + index) * 2;

            // Rotation
            asteroid.rotation.y += 0.02 * this.animationSpeed;
            asteroid.rotation.x += 0.01 * this.animationSpeed;

            // Update glow
            if (asteroidObj.glowMesh) {
                asteroidObj.glowMesh.position.copy(asteroid.position);
                
                if (data.hazardLevel === 'HIGH' && asteroidObj.glowMesh.material.uniforms) {
                    asteroidObj.glowMesh.material.uniforms.time.value = this.time;
                }
            }
        });

        this.updateDistanceLines();
        this.updateLabels();

        this.renderer.render(this.scene, this.camera);
    }
}

// Create a scene, camera, and renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('canvas') });
renderer.setSize(window.innerWidth, window.innerHeight);

// Load Earth texture
const textureLoader = new THREE.TextureLoader();
const earthTexture = textureLoader.load('textures/earth.jpg', () => {
    console.log('Earth texture loaded successfully');
}, undefined, (error) => {
    console.error('Error loading Earth texture:', error);
});

// Create Earth geometry and material
const earthGeometry = new THREE.SphereGeometry(6.371, 64, 64); // Radius = 6.371 (Earth's radius in proportional units)
const earthMaterial = new THREE.MeshStandardMaterial({
    map: earthTexture, // Apply the Earth texture
    roughness: 0.8,    // Adjust material properties for realism
    metalness: 0.1
});

// Create the Earth mesh
const earth = new THREE.Mesh(earthGeometry, earthMaterial);

// Add Earth to the scene
scene.add(earth);

// Add a light source
const light = new THREE.PointLight(0xffffff, 1, 100);
light.position.set(10, 10, 10);
scene.add(light);

// Position the camera
camera.position.z = 20;

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    earth.rotation.y += 0.001; // Rotate Earth slowly
    renderer.render(scene, camera);
}
animate();

// Handle window resize
window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
});

// Initialize the proportional visualization
document.addEventListener('DOMContentLoaded', () => {
    console.log('Initializing Proportional Earth & Asteroids Visualization...');
    new ProportionalAsteroidVisualization();
});