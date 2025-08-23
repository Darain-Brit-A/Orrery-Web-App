// Solar System Explorer - Enhanced 3D Simulation
class SolarSystem {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        
        // Animation properties
        this.animationId = null;
        this.clock = new THREE.Clock();
        this.isPlaying = true;
        this.animationSpeed = 1.0;
        this.timeScale = 1.0;
        this.currentTime = 0;
        
        // Scene objects
        this.celestialObjects = {};
        this.asteroids = [];
        this.stars = [];
        this.orbitLines = [];
        
        // UI state
        this.selectedObject = null;
        this.isMobile = window.innerWidth <= 768;
        this.showOrbitLines = true;
        this.showLabels = true;
        this.showAsteroids = true;
        this.showStars = true;
        
        // Performance monitoring
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.fps = 60;
        
        // Enhanced solar system data with new objects
        this.solarSystemData = {
            sun: {
                name: "Sun",
                size: 4.0,
                color: "#FDB813",
                info: "The Sun is a G-type main-sequence star containing 99.86% of the Solar System's mass. Its core temperature reaches 15 million°C, enabling nuclear fusion.",
                type: "G-Type Main Sequence Star",
                temperature: "5,778 K",
                mass: "1.989 × 10³⁰ kg",
                cameraDistance: 15
            },
            planets: [
                {
                    name: "Mercury", distance: 8, size: 0.38, color: "#8C7853", orbitalPeriod: 0.24, rotationPeriod: 58.65,
                    info: "Mercury is the smallest planet and closest to the Sun. Its surface temperature varies from 427°C (day) to -173°C (night).",
                    type: "Terrestrial Planet", mass: "3.301 × 10²³ kg", cameraDistance: 3
                },
                {
                    name: "Venus", distance: 12, size: 0.95, color: "#FFC649", orbitalPeriod: 0.62, rotationPeriod: 243,
                    info: "Venus is the hottest planet due to its thick CO₂ atmosphere creating a runaway greenhouse effect. It rotates backwards.",
                    type: "Terrestrial Planet", mass: "4.867 × 10²⁴ kg", cameraDistance: 4
                },
                {
                    name: "Earth", distance: 16, size: 1.0, color: "#6B93D6", orbitalPeriod: 1.0, rotationPeriod: 1,
                    info: "Earth is the only known planet with life, featuring liquid water, plate tectonics, and a protective magnetic field.",
                    type: "Terrestrial Planet", mass: "5.972 × 10²⁴ kg", cameraDistance: 5
                },
                {
                    name: "Mars", distance: 22, size: 0.53, color: "#C1440E", orbitalPeriod: 1.88, rotationPeriod: 1.03,
                    info: "Mars has the largest volcano (Olympus Mons) and canyon (Valles Marineris) in the solar system. Evidence suggests past water activity.",
                    type: "Terrestrial Planet", mass: "6.39 × 10²³ kg", cameraDistance: 4
                },
                {
                    name: "Jupiter", distance: 32, size: 2.8, color: "#D8CA9D", orbitalPeriod: 11.86, rotationPeriod: 0.41,
                    info: "Jupiter is a gas giant with over 95 moons. Its Great Red Spot is a storm larger than Earth that has raged for centuries.",
                    type: "Gas Giant", mass: "1.898 × 10²⁷ kg", cameraDistance: 12
                },
                {
                    name: "Saturn", distance: 42, size: 2.4, color: "#FAD5A5", orbitalPeriod: 29.46, rotationPeriod: 0.45,
                    info: "Saturn's spectacular rings are made of ice and rock particles. It's less dense than water and has 146 known moons.",
                    type: "Gas Giant", mass: "5.683 × 10²⁶ kg", cameraDistance: 10
                },
                {
                    name: "Uranus", distance: 52, size: 1.0, color: "#4FD0E7", orbitalPeriod: 84.01, rotationPeriod: 0.71,
                    info: "Uranus rotates on its side at 98° tilt. Its methane atmosphere gives it a blue-green color and it has faint rings.",
                    type: "Ice Giant", mass: "8.681 × 10²⁵ kg", cameraDistance: 6
                },
                {
                    name: "Neptune", distance: 62, size: 0.95, color: "#4B70DD", orbitalPeriod: 164.79, rotationPeriod: 0.67,
                    info: "Neptune has the fastest winds in the solar system, reaching 2,100 km/h. Its deep blue color comes from methane in its atmosphere.",
                    type: "Ice Giant", mass: "1.024 × 10²⁶ kg", cameraDistance: 6
                }
            ],
            dwarfPlanets: [
                {
                    name: "Pluto", distance: 78, size: 0.18, color: "#CD853F", orbitalPeriod: 247.93, rotationPeriod: 6.39,
                    info: "Pluto is a dwarf planet in the Kuiper Belt. It has a heart-shaped nitrogen plain and forms a binary system with Charon.",
                    type: "Dwarf Planet", mass: "1.309 × 10²² kg", cameraDistance: 2,
                    classification: "Trans-Neptunian Object", discoveryYear: 1930, atmosphere: "Thin nitrogen atmosphere"
                },
                {
                    name: "Ceres", distance: 28, size: 0.074, color: "#A0A0A0", orbitalPeriod: 4.6, rotationPeriod: 0.38,
                    info: "Ceres is the largest object in the asteroid belt and the only dwarf planet in the inner solar system. It contains about 25% of the asteroid belt's mass.",
                    type: "Dwarf Planet", mass: "9.39 × 10²⁰ kg", cameraDistance: 3,
                    classification: "Asteroid Belt Dwarf Planet", discoveryYear: 1801, atmosphere: "Thin water vapor"
                },
                {
                    name: "Eris", distance: 96, size: 0.182, color: "#F5F5DC", orbitalPeriod: 558, rotationPeriod: 1.08,
                    info: "Eris is the most massive dwarf planet and was responsible for Pluto's reclassification. It has one known moon, Dysnomia.",
                    type: "Dwarf Planet", mass: "1.66 × 10²² kg", cameraDistance: 3,
                    classification: "Trans-Neptunian Object", discoveryYear: 2005, atmosphere: "Possible thin methane atmosphere"
                },
                {
                    name: "Makemake", distance: 67, size: 0.116, color: "#CD853F", orbitalPeriod: 310, rotationPeriod: 0.95,
                    info: "Makemake is named after the creation deity of Easter Island. Its reddish color comes from organic compounds on its surface.",
                    type: "Dwarf Planet", mass: "3.1 × 10²¹ kg", cameraDistance: 2,
                    classification: "Trans-Neptunian Object", discoveryYear: 2005, atmosphere: "Extremely thin nitrogen atmosphere"
                },
                {
                    name: "Haumea", distance: 51, size: 0.122, color: "#D2B48C", orbitalPeriod: 284, rotationPeriod: 0.16,
                    info: "Haumea is highly elongated due to its rapid rotation (one day = 4 hours). It has two known moons and a ring system.",
                    type: "Dwarf Planet", mass: "4.01 × 10²¹ kg", cameraDistance: 2,
                    classification: "Trans-Neptunian Object", discoveryYear: 2004, atmosphere: "No known atmosphere"
                }
            ],
            comets: [
                {
                    name: "Halley's Comet", designation: "1P/Halley", orbitalPeriod: 75.9, perihelion: 15, aphelion: 95,
                    eccentricity: 0.967, inclination: 162.2, nucleusSize: 0.08, lastPerihelion: "1986-02-09",
                    nextPerihelion: "2061-07-28", tailLength: 100, brightness: 0.4, color: "#87CEEB", orbitColor: "#87CEEB",
                    info: "The most famous comet, visible every 75-76 years. Recorded by Chinese astronomers since 240 BC. Last visible in 1986.",
                    type: "Periodic Comet", historicalSignificance: "Most documented comet in history", cameraDistance: 8
                },
                {
                    name: "Hale-Bopp", designation: "C/1995 O1", orbitalPeriod: 2533, perihelion: 18, aphelion: 120,
                    eccentricity: 0.9951, inclination: 89.4, nucleusSize: 0.25, lastPerihelion: "1997-04-01",
                    nextPerihelion: "4531-01-01", tailLength: 150, brightness: 0.4, color: "#FFA500", orbitColor: "#FFA500",
                    info: "Great Comet of 1997, visible to the naked eye for 18 months. Had one of the largest nuclei ever observed.",
                    type: "Long-Period Comet", historicalSignificance: "Brightest comet of the 20th century", cameraDistance: 10
                },
                {
                    name: "NEOWISE", designation: "C/2020 F3", orbitalPeriod: 6766, perihelion: 17, aphelion: 715,
                    eccentricity: 0.9993, inclination: 128.9, nucleusSize: 0.15, lastPerihelion: "2020-07-03",
                    nextPerihelion: "8786-01-01", tailLength: 120, brightness: 0.4, color: "#87CEEB", orbitColor: "#87CEEB",
                    info: "NEOWISE became the brightest comet visible from Earth in over 20 years during summer 2020. Discovered by the NEOWISE space telescope.",
                    type: "Long-Period Comet", historicalSignificance: "Brightest comet of the 21st century so far", cameraDistance: 9
                },
                {
                    name: "Lovejoy", designation: "C/2014 Q2", orbitalPeriod: 11500, perihelion: 20, aphelion: 920,
                    eccentricity: 0.998, inclination: 80.3, nucleusSize: 0.18, lastPerihelion: "2015-01-30",
                    nextPerihelion: "13515-01-01", tailLength: 90, brightness: 0.4, color: "#98FB98", orbitColor: "#98FB98",
                    info: "Famous for its distinctive green glow caused by diatomic carbon. Became a popular target for astrophotographers worldwide.",
                    type: "Long-Period Comet", historicalSignificance: "Most photographed comet of 2015", cameraDistance: 8
                },
                {
                    name: "McNaught", designation: "C/2006 P1", orbitalPeriod: 92600, perihelion: 11, aphelion: 2840,
                    eccentricity: 1.000019, inclination: 77.8, nucleusSize: 0.25, lastPerihelion: "2007-01-12",
                    nextPerihelion: "94607-01-01", tailLength: 200, brightness: 0.4, color: "#FFD700", orbitColor: "#FFD700",
                    info: "The Great Comet of 2007, brightest comet in 40 years. Had a spectacular curved dust tail visible in broad daylight.",
                    type: "Long-Period Comet", historicalSignificance: "Brightest comet since 1965", cameraDistance: 11
                },
                {
                    name: "Churyumov-Gerasimenko", designation: "67P/Churyumov-Gerasimenko", orbitalPeriod: 6.4, perihelion: 20, aphelion: 85,
                    eccentricity: 0.641, inclination: 7.0, nucleusSize: 0.12, lastPerihelion: "2021-11-02",
                    nextPerihelion: "2028-03-15", tailLength: 45, brightness: 0.4, color: "#DDA0DD", orbitColor: "#DDA0DD",
                    info: "Target of ESA's Rosetta mission, which orbited the comet and landed the Philae probe on its surface in 2014.",
                    type: "Short-Period Comet", historicalSignificance: "First comet to be orbited and landed on by spacecraft", cameraDistance: 7
                }
            ]
        };
        
        this.init();
    }
    
    async init() {
        try {
            await this.showLoadingScreen();
            this.setupScene();
            this.setupCamera();
            this.setupRenderer();
            this.setupControls();
            this.setupLighting();
            
            await this.createCelestialObjects();
            this.createStarfield();
            this.createAsteroidBelt();
            
            this.setupEventListeners();
            this.setupUI();
            
            this.hideLoadingScreen();
            this.animate();
            
        } catch (error) {
            console.error('Failed to initialize Solar System Explorer:', error);
        }
    }
    
    async showLoadingScreen() {
        const progressBar = document.getElementById('loading-progress');
        const loadingText = document.getElementById('loading-text');
        
        const steps = [
            'Initializing Universe...',
            'Creating Solar System...',
            'Positioning Planets...',
            'Adding Dwarf Planets...',
            'Spawning Comets...',
            'Generating Starfield...',
            'Creating Asteroid Belt...',
            'Calculating Orbits...',
            'Preparing 3D Scene...',
            'Loading Complete!'
        ];
        
        for (let i = 0; i < steps.length; i++) {
            await new Promise(resolve => setTimeout(resolve, 200));
            const progress = ((i + 1) / steps.length) * 100;
            progressBar.style.width = `${progress}%`;
            loadingText.textContent = steps[i];
        }
        
        await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        const app = document.getElementById('app');
        
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
            app.classList.remove('hidden');
        }, 500);
    }
    
    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000511);
    }
    
    setupCamera() {
        const aspect = window.innerWidth / window.innerHeight;
        this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 2000);
        this.camera.position.set(0, 50, 100);
    }
    
    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: document.getElementById('three-canvas'),
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    
    setupControls() {
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 2;
        this.controls.maxDistance = 500;
        this.controls.autoRotate = false;
    }
    
    setupLighting() {
        // Sun light
        const sunLight = new THREE.PointLight(0xffffff, 2, 1000);
        sunLight.position.set(0, 0, 0);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.width = 2048;
        sunLight.shadow.mapSize.height = 2048;
        this.scene.add(sunLight);
        
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.1);
        this.scene.add(ambientLight);
    }
    
    async createCelestialObjects() {
        // Create Sun
        await this.createSun();
        
        // Create Planets
        for (const planetData of this.solarSystemData.planets) {
            await this.createPlanet(planetData);
        }
        
        // Create Dwarf Planets
        for (const dwarfPlanetData of this.solarSystemData.dwarfPlanets) {
            await this.createDwarfPlanet(dwarfPlanetData);
        }
        
        // Create Comets
        for (const cometData of this.solarSystemData.comets) {
            await this.createComet(cometData);
        }
        
        // Create Earth's Moon
        await this.createMoon();
    }
    
    async createSun() {
        const sunData = this.solarSystemData.sun;
        const textureLoader = new THREE.TextureLoader();

        // Load the Sun texture
        const sunTexture = textureLoader.load('img/sun.jpg'); // Ensure sun.jpg is in the img folder

        const geometry = new THREE.SphereGeometry(sunData.size, 64, 64);
        const material = new THREE.MeshStandardMaterial({
            map: sunTexture,
            emissive: sunData.color,
            emissiveIntensity: 1.5 // Make the Sun bright
        });

        const sun = new THREE.Mesh(geometry, material);
        sun.userData = { ...sunData, objectType: 'star' };
        sun.name = 'sun';

        this.scene.add(sun);
        this.celestialObjects.sun = sun;
    }
    
    async createPlanet(planetData) {
        const textureLoader = new THREE.TextureLoader();

        // Load the planet texture
        const texturePath = `img/${planetData.name.toLowerCase()}.jpg`; // Ensure texture files are named after planets (e.g., earth.jpg)
        const planetTexture = textureLoader.load(texturePath);

        const geometry = new THREE.SphereGeometry(planetData.size, 64, 64);
        const material = new THREE.MeshStandardMaterial({
            map: planetTexture
        });

        const planet = new THREE.Mesh(geometry, material);
        planet.userData = { ...planetData, objectType: 'planet', angle: Math.random() * Math.PI * 2 };
        planet.name = planetData.name.toLowerCase();
        planet.castShadow = true;
        planet.receiveShadow = true;

        // Create orbit line
        if (this.showOrbitLines) {
            this.createOrbitLine(planetData.distance, planetData.color);
        }

        // Add rings for Saturn and Uranus
        if (planetData.name === 'Saturn' || planetData.name === 'Uranus') {
            this.addPlanetRings(planet, planetData);
        }

        this.scene.add(planet);
        this.celestialObjects[planetData.name.toLowerCase()] = planet;
    }
    
    async createDwarfPlanet(dwarfPlanetData) {
        const geometry = new THREE.SphereGeometry(dwarfPlanetData.size, 16, 16);
        const material = new THREE.MeshLambertMaterial({ color: dwarfPlanetData.color });
        
        const dwarfPlanet = new THREE.Mesh(geometry, material);
        dwarfPlanet.userData = { ...dwarfPlanetData, objectType: 'dwarf-planet', angle: Math.random() * Math.PI * 2 };
        dwarfPlanet.name = dwarfPlanetData.name.toLowerCase();
        dwarfPlanet.castShadow = true;
        dwarfPlanet.receiveShadow = true;
        
        // Create orbit line
        if (this.showOrbitLines) {
            this.createOrbitLine(dwarfPlanetData.distance, dwarfPlanetData.color);
        }
        
        // Add rings for Haumea
        if (dwarfPlanetData.name === 'Haumea') {
            this.addDwarfPlanetRings(dwarfPlanet, dwarfPlanetData);
        }
        
        this.scene.add(dwarfPlanet);
        this.celestialObjects[dwarfPlanetData.name.toLowerCase()] = dwarfPlanet;
    }
    
    async createComet(cometData) {
        const geometry = new THREE.SphereGeometry(cometData.nucleusSize, 8, 8);
        const material = new THREE.MeshBasicMaterial({
            color: cometData.color,
            emissive: cometData.color,
            emissiveIntensity: cometData.brightness * 0.4 // Dulled brightness as specified
        });
        
        const comet = new THREE.Mesh(geometry, material);
        comet.userData = { 
            ...cometData, 
            objectType: 'comet', 
            angle: 0,
            eccentricAngle: 0
        };
        comet.name = cometData.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
        
        // Create comet tail
        this.createCometTail(comet, cometData);
        
        // Create elliptical orbit line
        this.createEllipticalOrbit(cometData);
        
        this.scene.add(comet);
        this.celestialObjects[comet.name] = comet;
    }
    
    async createMoon() {
        const moonGeometry = new THREE.SphereGeometry(0.27, 16, 16);
        const moonMaterial = new THREE.MeshLambertMaterial({ color: '#C0C0C0' });
        const moon = new THREE.Mesh(moonGeometry, moonMaterial);
        
        moon.userData = {
            name: 'Moon',
            objectType: 'moon',
            parentPlanet: 'earth',
            distance: 3,
            orbitalPeriod: 0.075,
            angle: 0,
            info: "Earth's only natural satellite, responsible for tides and stabilizing Earth's rotation.",
            type: 'Natural Satellite',
            mass: '7.342 × 10²² kg',
            cameraDistance: 2
        };
        moon.name = 'moon';
        moon.castShadow = true;
        moon.receiveShadow = true;
        
        this.scene.add(moon);
        this.celestialObjects.moon = moon;
    }
    
    createOrbitLine(radius, color) {
        const points = [];
        const segments = 64;
        
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
        }
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.3
        });
        
        const orbitLine = new THREE.Line(geometry, material);
        this.scene.add(orbitLine);
        this.orbitLines.push(orbitLine);
    }
    
    createEllipticalOrbit(cometData) {
        const points = [];
        const segments = 64;
        const a = (cometData.aphelion + cometData.perihelion) / 2;
        const c = (cometData.aphelion - cometData.perihelion) / 2;
        const b = Math.sqrt(a * a - c * c);
        
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            const x = a * Math.cos(angle) + c;
            const z = b * Math.sin(angle);
            points.push(new THREE.Vector3(x, 0, z));
        }
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: cometData.orbitColor,
            transparent: true,
            opacity: 0.4
        });
        
        const orbitLine = new THREE.Line(geometry, material);
        orbitLine.rotation.x = THREE.MathUtils.degToRad(cometData.inclination || 0);
        this.scene.add(orbitLine);
        this.orbitLines.push(orbitLine);
    }
    
    createCometTail(comet, cometData) {
        const tailGeometry = new THREE.ConeGeometry(0.1, cometData.tailLength * 0.1, 8);
        const tailMaterial = new THREE.MeshBasicMaterial({
            color: cometData.color,
            transparent: true,
            opacity: 0.3
        });
        
        const tail = new THREE.Mesh(tailGeometry, tailMaterial);
        tail.position.set(-cometData.tailLength * 0.05, 0, 0);
        tail.rotation.z = Math.PI / 2;
        comet.add(tail);
    }
    
    addPlanetRings(planet, planetData) {
        const textureLoader = new THREE.TextureLoader();

        // Load the ring texture
        const ringTexturePath = `img/${planetData.name.toLowerCase()}_ring.png`; // Ensure ring textures are named like saturn_ring.png
        const ringTexture = textureLoader.load(ringTexturePath);

        const ringGeometry = new THREE.RingGeometry(planetData.size * 1.2, planetData.size * 2, 64);
        const ringMaterial = new THREE.MeshBasicMaterial({
            map: ringTexture,
            transparent: true,
            side: THREE.DoubleSide
        });

        const rings = new THREE.Mesh(ringGeometry, ringMaterial);
        rings.rotation.x = Math.PI / 2; // Rotate the ring to lie flat
        planet.add(rings);
    }
    
    addDwarfPlanetRings(dwarfPlanet, dwarfPlanetData) {
        const ringGeometry = new THREE.RingGeometry(dwarfPlanetData.size * 1.3, dwarfPlanetData.size * 1.8, 16);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: dwarfPlanetData.color,
            transparent: true,
            opacity: 0.4,
            side: THREE.DoubleSide
        });
        
        const rings = new THREE.Mesh(ringGeometry, ringMaterial);
        rings.rotation.x = Math.PI / 2;
        dwarfPlanet.add(rings);
    }
    
    createStarfield() {
        const starCount = 25000;
        const starGeometry = new THREE.BufferGeometry();
        const starPositions = new Float32Array(starCount * 3);
        
        for (let i = 0; i < starCount; i++) {
            starPositions[i * 3] = (Math.random() - 0.5) * 2000;
            starPositions[i * 3 + 1] = (Math.random() - 0.5) * 2000;
            starPositions[i * 3 + 2] = (Math.random() - 0.5) * 2000;
        }
        
        starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        
        const starMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 1,
            sizeAttenuation: false
        });
        
        const stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(stars);
        this.stars.push(stars);
    }
    
    createAsteroidBelt() {
        const asteroidCount = 2000;
        const innerRadius = 24;
        const outerRadius = 30;
        
        for (let i = 0; i < asteroidCount; i++) {
            const geometry = new THREE.SphereGeometry(Math.random() * 0.05 + 0.02, 6, 6);
            const material = new THREE.MeshLambertMaterial({
                color: new THREE.Color().setHSL(0.1, 0.3, Math.random() * 0.3 + 0.2)
            });
            
            const asteroid = new THREE.Mesh(geometry, material);
            
            const radius = innerRadius + Math.random() * (outerRadius - innerRadius);
            const angle = Math.random() * Math.PI * 2;
            const height = (Math.random() - 0.5) * 2;
            
            asteroid.position.set(
                Math.cos(angle) * radius,
                height,
                Math.sin(angle) * radius
            );
            
            asteroid.userData = {
                orbitalRadius: radius,
                angle: angle,
                angularVelocity: (Math.random() * 0.02 + 0.01) / radius,
                rotationSpeed: Math.random() * 0.05
            };
            
            asteroid.castShadow = true;
            asteroid.receiveShadow = true;
            
            this.scene.add(asteroid);
            this.asteroids.push(asteroid);
        }
    }
    
    setupEventListeners() {
        // Window resize
        window.addEventListener('resize', () => this.handleResize());
        
        // Mouse/touch events for object selection
        this.renderer.domElement.addEventListener('click', (event) => this.handleClick(event));
        this.renderer.domElement.addEventListener('touchstart', (event) => this.handleTouch(event));
    }
    
    setupUI() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchTab(e.target.dataset.tab);
            });
        });
        
        // Animation controls
        const playPauseBtn = document.getElementById('play-pause');
        if (playPauseBtn) {
            playPauseBtn.addEventListener('click', () => this.toggleAnimation());
        }
        
        const resetTimeBtn = document.getElementById('reset-time');
        if (resetTimeBtn) {
            resetTimeBtn.addEventListener('click', () => this.resetTime());
        }
        
        // Speed and time scale controls
        const speedSlider = document.getElementById('speed-slider');
        if (speedSlider) {
            speedSlider.addEventListener('input', (e) => {
                this.animationSpeed = parseFloat(e.target.value);
                const speedValue = document.getElementById('speed-value');
                if (speedValue) {
                    speedValue.textContent = `${this.animationSpeed.toFixed(1)}x`;
                }
            });
        }
        
        const timescaleSlider = document.getElementById('timescale-slider');
        if (timescaleSlider) {
            timescaleSlider.addEventListener('input', (e) => {
                this.timeScale = parseFloat(e.target.value);
                const timescaleValue = document.getElementById('timescale-value');
                if (timescaleValue) {
                    timescaleValue.textContent = `${this.timeScale.toFixed(1)}x`;
                }
            });
        }
        
        // Navigation controls
        const gotoBtn = document.getElementById('goto-btn');
        if (gotoBtn) {
            gotoBtn.addEventListener('click', () => this.navigateToSelected());
        }
        
        const resetViewBtn = document.getElementById('reset-view');
        if (resetViewBtn) {
            resetViewBtn.addEventListener('click', () => this.resetView());
        }
        
        const screenshotBtn = document.getElementById('screenshot-btn');
        if (screenshotBtn) {
            screenshotBtn.addEventListener('click', () => this.takeScreenshot());
        }
        
        // Quick navigation buttons
        document.querySelectorAll('.nav-btn[data-target]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const target = e.target.dataset.target;
                if (target) this.navigateToObject(target);
            });
        });
        
        // Toggle controls
        const toggles = [
            { id: 'orbit-lines-toggle', handler: (checked) => this.toggleOrbitLines(checked) },
            { id: 'asteroids-toggle', handler: (checked) => this.toggleAsteroids(checked) },
            { id: 'stars-toggle', handler: (checked) => this.toggleStars(checked) }
        ];
        
        toggles.forEach(({ id, handler }) => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('change', (e) => handler(e.target.checked));
            }
        });
        
        // Close info panel
        const closeInfoBtn = document.getElementById('close-info');
        if (closeInfoBtn) {
            closeInfoBtn.addEventListener('click', () => {
                document.getElementById('info-panel').classList.remove('active');
                this.selectedObject = null;
            });
        }
        
        // Mobile toggle
        if (this.isMobile) {
            const mobileToggle = document.getElementById('mobile-toggle');
            if (mobileToggle) {
                mobileToggle.addEventListener('click', () => {
                    document.getElementById('control-panel').classList.toggle('active');
                });
            }
        }
        
        // Update object counter
        this.updateObjectCounter();
    }
    
    switchTab(tabName) {
        if (!tabName) return;
        
        // Remove active class from all tabs and panes
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
        
        // Add active class to clicked tab and corresponding pane
        const tabBtn = document.querySelector(`[data-tab="${tabName}"]`);
        const tabPane = document.getElementById(`${tabName}-tab`);
        
        if (tabBtn) tabBtn.classList.add('active');
        if (tabPane) tabPane.classList.add('active');
    }
    
    toggleAnimation() {
        this.isPlaying = !this.isPlaying;
        const btn = document.getElementById('play-pause');
        if (btn) {
            btn.textContent = this.isPlaying ? '⏸️ Pause' : '▶️ Play';
        }
    }
    
    resetTime() {
        this.currentTime = 0;
        // Reset all celestial object positions
        Object.values(this.celestialObjects).forEach(obj => {
            if (obj.userData.angle !== undefined) {
                obj.userData.angle = Math.random() * Math.PI * 2;
            }
        });
    }
    
    navigateToSelected() {
        const select = document.getElementById('destination-select');
        if (select && select.value) {
            this.navigateToObject(select.value);
            select.value = '';
        }
    }
    
    navigateToObject(objectName) {
        // Handle different object name formats and create proper mapping
        let targetName = objectName.toLowerCase();
        
        // Map special cases for navigation
        const nameMap = {
            'halleys-comet': 'halley-s-comet',
            'hale-bopp': 'hale-bopp',
            'churyumov-gerasimenko': 'churyumov-gerasimenko',
            'neowise': 'neowise',
            'lovejoy': 'lovejoy',
            'mcnaught': 'mcnaught'
        };
        
        if (nameMap[targetName]) {
            targetName = nameMap[targetName];
        }
        
        console.log('Looking for object:', targetName, 'Available objects:', Object.keys(this.celestialObjects));
        
        const obj = this.celestialObjects[targetName];
        if (obj) {
            const distance = obj.userData.cameraDistance || 10;
            const targetPosition = obj.position.clone();
            targetPosition.add(new THREE.Vector3(distance, distance * 0.5, distance));
            
            // Smooth camera transition
            this.animateCameraTo(targetPosition, obj.position);
            this.selectObject(obj);
        } else {
            console.warn('Object not found:', targetName);
        }
    }
    
    animateCameraTo(position, lookAt) {
        const startPos = this.camera.position.clone();
        const startLookAt = this.controls.target.clone();
        const duration = 2000;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            
            this.camera.position.lerpVectors(startPos, position, easeProgress);
            this.controls.target.lerpVectors(startLookAt, lookAt, easeProgress);
            this.controls.update();
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        animate();
    }
    
    resetView() {
        this.camera.position.set(0, 50, 100);
        this.controls.target.set(0, 0, 0);
        this.controls.update();
        this.selectedObject = null;
        const infoPanel = document.getElementById('info-panel');
        if (infoPanel) {
            infoPanel.classList.remove('active');
        }
    }
    
    takeScreenshot() {
        const link = document.createElement('a');
        link.download = 'solar-system-screenshot.png';
        link.href = this.renderer.domElement.toDataURL();
        link.click();
    }
    
    toggleOrbitLines(show) {
        this.showOrbitLines = show;
        this.orbitLines.forEach(line => {
            line.visible = show;
        });
    }
    
    toggleAsteroids(show) {
        this.showAsteroids = show;
        this.asteroids.forEach(asteroid => {
            asteroid.visible = show;
        });
    }
    
    toggleStars(show) {
        this.showStars = show;
        this.stars.forEach(star => {
            star.visible = show;
        });
    }
    
    handleResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    handleClick(event) {
        event.preventDefault();
        this.updateMousePosition(event);
        this.checkIntersections();
    }
    
    handleTouch(event) {
        if (event.touches.length === 1) {
            event.preventDefault();
            const touch = event.touches[0];
            this.updateMousePosition(touch);
            this.checkIntersections();
        }
    }
    
    updateMousePosition(event) {
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    }
    
    checkIntersections() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        // Get all main celestial objects (not child objects like rings)
        const intersectableObjects = [];
        Object.values(this.celestialObjects).forEach(obj => {
            intersectableObjects.push(obj);
        });
        
        const intersects = this.raycaster.intersectObjects(intersectableObjects, false);
        
        if (intersects.length > 0) {
            const targetObject = intersects[0].object;
            if (targetObject.userData && targetObject.userData.name) {
                this.selectObject(targetObject);
            }
        }
    }
    
    selectObject(object) {
        this.selectedObject = object;
        this.showObjectInfo(object.userData);
    }
    
    showObjectInfo(data) {
        const infoPanel = document.getElementById('info-panel');
        const infoContent = document.getElementById('info-content');
        
        if (!infoPanel || !infoContent || !data) return;
        
        const infoHTML = `
            <div class="object-info">
                <div class="info-header">
                    <h4>${data.name}</h4>
                    <div class="object-type">${data.type}</div>
                </div>
                <div class="info-details">
                    ${data.mass ? `
                        <div class="info-item">
                            <div class="info-item-label">Mass</div>
                            <div class="info-item-value">${data.mass}</div>
                        </div>
                    ` : ''}
                    ${data.temperature ? `
                        <div class="info-item">
                            <div class="info-item-label">Temperature</div>
                            <div class="info-item-value">${data.temperature}</div>
                        </div>
                    ` : ''}
                    ${data.orbitalPeriod ? `
                        <div class="info-item">
                            <div class="info-item-label">Orbital Period</div>
                            <div class="info-item-value">${data.orbitalPeriod} ${data.orbitalPeriod === 1 ? 'year' : 'years'}</div>
                        </div>
                    ` : ''}
                    ${data.rotationPeriod ? `
                        <div class="info-item">
                            <div class="info-item-label">Rotation Period</div>
                            <div class="info-item-value">${data.rotationPeriod} ${data.rotationPeriod === 1 ? 'day' : 'days'}</div>
                        </div>
                    ` : ''}
                    ${data.designation ? `
                        <div class="info-item">
                            <div class="info-item-label">Designation</div>
                            <div class="info-item-value">${data.designation}</div>
                        </div>
                    ` : ''}
                    ${data.lastPerihelion ? `
                        <div class="info-item">
                            <div class="info-item-label">Last Perihelion</div>
                            <div class="info-item-value">${data.lastPerihelion}</div>
                        </div>
                    ` : ''}
                    ${data.classification ? `
                        <div class="info-item">
                            <div class="info-item-label">Classification</div>
                            <div class="info-item-value">${data.classification}</div>
                        </div>
                    ` : ''}
                    ${data.discoveryYear ? `
                        <div class="info-item">
                            <div class="info-item-label">Discovered</div>
                            <div class="info-item-value">${data.discoveryYear}</div>
                        </div>
                    ` : ''}
                </div>
                <div class="info-description">${data.info}</div>
            </div>
        `;
        
        infoContent.innerHTML = infoHTML;
        infoPanel.classList.add('active');
    }
    
    updateObjectCounter() {
        const totalObjects = Object.keys(this.celestialObjects).length + this.asteroids.length + this.stars.length;
        const counter = document.getElementById('object-counter');
        if (counter) {
            counter.textContent = totalObjects.toLocaleString();
        }
    }
    
    updatePerformanceStats() {
        this.frameCount++;
        const currentTime = performance.now();
        
        if (currentTime >= this.lastTime + 1000) {
            this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastTime));
            const fpsCounter = document.getElementById('fps-counter');
            if (fpsCounter) {
                fpsCounter.textContent = this.fps;
            }
            
            this.frameCount = 0;
            this.lastTime = currentTime;
        }
    }
    
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        if (this.isPlaying) {
            const delta = this.clock.getDelta();
            this.currentTime += delta * this.animationSpeed * this.timeScale;
            
            this.updateCelestialObjects(this.currentTime);
            this.updateAsteroids(delta);
        }
        
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
        this.updatePerformanceStats();
    }
    
    updateCelestialObjects(time) {
        // Update planets
        this.solarSystemData.planets.forEach(planetData => {
            const planet = this.celestialObjects[planetData.name.toLowerCase()];
            if (planet) {
                const speed = 2 * Math.PI / (planetData.orbitalPeriod * 100);
                planet.userData.angle += speed * this.animationSpeed;
                
                planet.position.x = Math.cos(planet.userData.angle) * planetData.distance;
                planet.position.z = Math.sin(planet.userData.angle) * planetData.distance;
                
                // Rotation
                planet.rotation.y += (2 * Math.PI / (planetData.rotationPeriod * 10)) * this.animationSpeed;
            }
        });
        
        // Update dwarf planets
        this.solarSystemData.dwarfPlanets.forEach(dwarfPlanetData => {
            const dwarfPlanet = this.celestialObjects[dwarfPlanetData.name.toLowerCase()];
            if (dwarfPlanet) {
                const speed = 2 * Math.PI / (dwarfPlanetData.orbitalPeriod * 100);
                dwarfPlanet.userData.angle += speed * this.animationSpeed;
                
                dwarfPlanet.position.x = Math.cos(dwarfPlanet.userData.angle) * dwarfPlanetData.distance;
                dwarfPlanet.position.z = Math.sin(dwarfPlanet.userData.angle) * dwarfPlanetData.distance;
                
                // Rotation
                dwarfPlanet.rotation.y += (2 * Math.PI / (dwarfPlanetData.rotationPeriod * 10)) * this.animationSpeed;
            }
        });
        
        // Update comets
        this.solarSystemData.comets.forEach(cometData => {
            const comet = this.celestialObjects[cometData.name.toLowerCase().replace(/[^a-z0-9]/g, '-')];
            if (comet) {
                const speed = 2 * Math.PI / (cometData.orbitalPeriod * 10);
                comet.userData.eccentricAngle += speed * this.animationSpeed;
                
                const a = (cometData.aphelion + cometData.perihelion) / 2;
                const c = (cometData.aphelion - cometData.perihelion) / 2;
                const b = Math.sqrt(a * a - c * c);
                
                comet.position.x = a * Math.cos(comet.userData.eccentricAngle) + c;
                comet.position.z = b * Math.sin(comet.userData.eccentricAngle);
            }
        });
        
        // Update moon
        const moon = this.celestialObjects.moon;
        const earth = this.celestialObjects.earth;
        if (moon && earth) {
            const speed = 2 * Math.PI / (moon.userData.orbitalPeriod * 100);
            moon.userData.angle += speed * this.animationSpeed;
            
            moon.position.x = earth.position.x + Math.cos(moon.userData.angle) * moon.userData.distance;
            moon.position.z = earth.position.z + Math.sin(moon.userData.angle) * moon.userData.distance;
        }
    }
    
    updateAsteroids(delta) {
        this.asteroids.forEach(asteroid => {
            asteroid.userData.angle += asteroid.userData.angularVelocity * delta * this.animationSpeed;
            
            asteroid.position.x = Math.cos(asteroid.userData.angle) * asteroid.userData.orbitalRadius;
            asteroid.position.z = Math.sin(asteroid.userData.angle) * asteroid.userData.orbitalRadius;
            
            asteroid.rotation.x += asteroid.userData.rotationSpeed * delta;
            asteroid.rotation.y += asteroid.userData.rotationSpeed * delta;
        });
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SolarSystem();
});