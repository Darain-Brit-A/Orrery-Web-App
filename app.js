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
        this.currentTime = 0;
        
        // Scene objects
        this.celestialObjects = {};
        this.asteroids = [];
        this.stars = [];
        this.orbitLines = [];
        this.rings = [];
        this.tails = [];
        this.labels = [];
        this.follow = null;
        this.flight = null;
        
        // UI state
        this.selectedObject = null;
        this.showOrbitLines = true;
        this.showLabels = true;
        this.showAsteroids = true;
        this.showStars = true;
        
        this.frameCount = 0;
        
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
            const texturesReady = this.trackLoading();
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
            this.animate();

            await texturesReady;
            this.hideLoadingScreen();
        } catch (error) {
            console.error('Failed to initialize Orrery:', error);
            document.getElementById('loading-text').textContent =
                'The 3D scene could not start. Check that WebGL is enabled, then reload.';
        }
    }

    trackLoading() {
        const bar = document.getElementById('loading-progress');
        return new Promise(resolve => {
            const manager = THREE.DefaultLoadingManager;
            manager.onProgress = (url, loaded, total) => { bar.style.width = `${(loaded / total) * 100}%`; };
            manager.onLoad = resolve;
            setTimeout(resolve, 6000); // never trap the user behind a slow texture
        });
    }

    hideLoadingScreen() {
        const screen = document.getElementById('loading-screen');
        screen.style.opacity = '0';
        setTimeout(() => screen.classList.add('hidden'), 350);
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x070a11);
    }
    
    setupCamera() {
        const aspect = window.innerWidth / (window.innerHeight - 52);
        this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 2000);
        this.camera.position.copy(this.homePosition());
    }

    homePosition() {
        return window.innerWidth <= 720 ? new THREE.Vector3(0, 70, 120) : new THREE.Vector3(0, 40, 70);
    }
    
    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: document.getElementById('three-canvas'),
            antialias: true,
            alpha: true
        });
        this.handleResize();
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
        const ambientLight = new THREE.AmbientLight(0x8d9bc4, 0.65);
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
        const material = new THREE.MeshBasicMaterial({ map: sunTexture });

        const sun = new THREE.Mesh(geometry, material);
        sun.userData = { ...sunData, objectType: 'star' };
        sun.name = 'sun';

        const glow = document.createElement('canvas');
        glow.width = glow.height = 128;
        const ctx = glow.getContext('2d');
        const gradient = ctx.createRadialGradient(64, 64, 18, 64, 64, 64);
        gradient.addColorStop(0, 'rgba(255, 190, 80, 0.8)');
        gradient.addColorStop(1, 'rgba(255, 140, 30, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 128, 128);
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({
            map: new THREE.CanvasTexture(glow), transparent: true,
            blending: THREE.AdditiveBlending, depthWrite: false
        }));
        halo.scale.setScalar(sunData.size * 5);
        sun.add(halo);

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
        const segments = 160;
        
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
        }
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.28
        });
        
        const orbitLine = new THREE.Line(geometry, material);
        this.scene.add(orbitLine);
        this.orbitLines.push(orbitLine);
    }
    
    createEllipticalOrbit(cometData) {
        const points = [];
        const segments = 256;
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
            opacity: 0.2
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
        this.tails.push(tail);
    }
    
    addPlanetRings(planet, planetData) {
        const textureLoader = new THREE.TextureLoader();

        // Load the ring texture
        const ringTexturePath = `img/${planetData.name.toLowerCase()}%20ring.png`;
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
        this.rings.push(rings);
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
        this.rings.push(rings);
    }
    
    createStarfield() {
        const starCount = 9000;
        const starGeometry = new THREE.BufferGeometry();
        const starPositions = new Float32Array(starCount * 3);
        
        for (let i = 0; i < starCount; i++) {
            starPositions[i * 3] = (Math.random() - 0.5) * 2000;
            starPositions[i * 3 + 1] = (Math.random() - 0.5) * 2000;
            starPositions[i * 3 + 2] = (Math.random() - 0.5) * 2000;
        }
        
        starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        
        const starMaterial = new THREE.PointsMaterial({
            color: 0x9fadd0,
            size: 1,
            sizeAttenuation: false,
            transparent: true,
            opacity: 0.6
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
            
            
            this.scene.add(asteroid);
            this.asteroids.push(asteroid);
        }
    }
    
    setupEventListeners() {
        window.addEventListener('resize', () => this.handleResize());

        // A click selects; a drag only rotates the view.
        const canvas = this.renderer.domElement;
        let down = null;
        canvas.addEventListener('pointerdown', (e) => {
            down = { x: e.clientX, y: e.clientY };
            this.flight = null;
        });
        canvas.addEventListener('pointerup', (e) => {
            if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) {
                this.updateMousePosition(e);
                this.checkIntersections();
            }
            down = null;
        });

        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.clearSelection();
            if (e.code === 'Space' && !e.target.closest('button, input, a')) {
                e.preventDefault();
                this.toggleAnimation();
            }
        });
    }

    setupUI() {
        const on = (id, type, handler) => document.getElementById(id).addEventListener(type, handler);

        on('play-pause', 'click', () => this.toggleAnimation());
        on('reset-time', 'click', () => this.resetTime());
        on('reset-view', 'click', () => this.resetView());
        on('screenshot-btn', 'click', () => this.takeScreenshot());
        on('speed-slider', 'input', (e) => {
            this.animationSpeed = parseFloat(e.target.value);
            document.getElementById('speed-value').textContent = `${this.animationSpeed.toFixed(1)}x`;
        });

        on('orbit-lines-toggle', 'change', (e) => this.toggleOrbitLines(e.target.checked));
        on('asteroids-toggle', 'change', (e) => this.toggleAsteroids(e.target.checked));
        on('stars-toggle', 'change', (e) => this.toggleStars(e.target.checked));
        on('labels-toggle', 'change', (e) => { this.showLabels = e.target.checked; });
        on('rings-toggle', 'change', (e) => this.rings.forEach(r => { r.visible = e.target.checked; }));
        on('comet-tails-toggle', 'change', (e) => this.tails.forEach(t => { t.visible = e.target.checked; }));

        const index = document.getElementById('index');
        const indexToggle = document.getElementById('index-toggle');
        const setIndex = (open) => {
            index.classList.toggle('open', open);
            indexToggle.setAttribute('aria-expanded', open);
        };
        indexToggle.addEventListener('click', () => setIndex(!index.classList.contains('open')));

        document.querySelectorAll('.nav-btn[data-target]').forEach(btn => {
            btn.addEventListener('click', () => {
                this.navigateToObject(btn.dataset.target);
                setIndex(false);
            });
        });

        on('minimap', 'click', (e) => this.handleMapClick(e));

        this.createLabels();
        this.updatePlayButton();
    }

    createLabels() {
        const host = document.getElementById('labels');
        const rank = { star: 0, planet: 1, 'dwarf-planet': 2, moon: 3, comet: 4 };
        this.labels = Object.entries(this.celestialObjects)
            .sort(([, a], [, b]) => rank[a.userData.objectType] - rank[b.userData.objectType])
            .map(([key, obj]) => {
                const el = document.createElement('button');
                el.className = 'label';
                el.tabIndex = -1; // the object list is the keyboard route
                el.textContent = obj.userData.name;
                el.addEventListener('click', () => this.navigateToObject(key));
                host.appendChild(el);
                return { el, obj, width: el.offsetWidth };
            });
    }

    updateLabels() {
        const host = document.getElementById('labels');
        const width = host.clientWidth;
        const height = host.clientHeight;
        const placed = [];
        const point = new THREE.Vector3();
        const ordered = [...this.labels].sort((a, b) => (b.obj === this.selectedObject) - (a.obj === this.selectedObject));

        ordered.forEach(({ el, obj, width: w }) => {
            point.copy(obj.position).project(this.camera);
            const x = (point.x + 1) / 2 * width;
            const y = (1 - point.y) / 2 * height;
            const box = { x: x - w / 2, y: y + 8, w, h: 18 };
            const free = this.showLabels && point.z < 1 && x > 0 && x < width && y > 0 && y < height &&
                !placed.some(p => box.x < p.x + p.w && box.x + box.w > p.x && box.y < p.y + p.h && box.y + box.h > p.y);
            el.style.display = free ? '' : 'none';
            if (!free) return;
            placed.push(box);
            el.style.transform = `translate(${Math.round(box.x)}px, ${Math.round(box.y)}px)`;
            el.classList.toggle('selected', obj === this.selectedObject);
        });
    }

    // Top-down map. Square-root radius keeps the inner planets legible.
    mapPoint(position, size) {
        const radius = Math.hypot(position.x, position.z);
        const scaled = Math.min(Math.sqrt(radius / 100), 1) * (size / 2 - 16);
        const angle = Math.atan2(position.z, position.x);
        return { x: size / 2 + Math.cos(angle) * scaled, y: size / 2 + Math.sin(angle) * scaled, r: scaled };
    }

    drawMap() {
        const canvas = document.getElementById('minimap');
        const ctx = canvas.getContext('2d');
        const size = canvas.width;
        ctx.clearRect(0, 0, size, size);

        Object.values(this.celestialObjects).forEach(obj => {
            const { objectType, color } = obj.userData;
            if (objectType === 'comet' || objectType === 'moon') return;
            const p = this.mapPoint(obj.position, size);
            if (objectType !== 'star') {
                ctx.strokeStyle = 'rgba(176, 193, 232, 0.16)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(size / 2, size / 2, p.r, 0, Math.PI * 2);
                ctx.stroke();
            }
            const selected = obj === this.selectedObject;
            ctx.fillStyle = selected ? '#fff' : color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, selected ? 9 : objectType === 'dwarf-planet' ? 3.5 : 5.5, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    handleMapClick(event) {
        const canvas = event.currentTarget;
        const rect = canvas.getBoundingClientRect();
        const x = (event.clientX - rect.left) * canvas.width / rect.width;
        const y = (event.clientY - rect.top) * canvas.height / rect.height;
        let best = null;
        Object.entries(this.celestialObjects).forEach(([key, obj]) => {
            if (obj.userData.objectType === 'comet' || obj.userData.objectType === 'moon') return;
            const p = this.mapPoint(obj.position, canvas.width);
            const d = Math.hypot(p.x - x, p.y - y);
            if (d < 24 && (!best || d < best.d)) best = { key, d };
        });
        if (best) this.navigateToObject(best.key);
    }

    toggleAnimation() {
        this.isPlaying = !this.isPlaying;
        this.clock.getDelta(); // drop the time spent paused
        this.updatePlayButton();
    }

    updatePlayButton() {
        const btn = document.getElementById('play-pause');
        const path = this.isPlaying ? '<path d="M9 6v12M15 6v12"/>' : '<path d="M8 5l11 7-11 7z"/>';
        btn.innerHTML = `<svg class="icon" viewBox="0 0 24 24">${path}</svg>`;
        btn.setAttribute('aria-label', this.isPlaying ? 'Pause' : 'Play');
    }

    resetTime() {
        this.currentTime = 0;
        Object.values(this.celestialObjects).forEach(obj => {
            if (obj.userData.angle !== undefined) {
                obj.userData.angle = Math.random() * Math.PI * 2;
            }
        });
        this.updateCelestialObjects(0);
    }

    navigateToObject(id) {
        const key = id === 'halleys-comet' ? 'halley-s-comet' : id;
        const obj = this.celestialObjects[key];
        if (!obj) return;

        const distance = obj.userData.cameraDistance || 10;
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.follow = null;
        this.flight = {
            obj,
            start: performance.now(),
            duration: still ? 1 : 1600,
            from: this.camera.position.clone(),
            fromTarget: this.controls.target.clone(),
            offset: new THREE.Vector3(distance, distance * 0.5, distance)
        };
        this.selectObject(obj);
    }

    // Fly to a moving body, then keep it centred while it orbits.
    updateCamera() {
        if (this.flight) {
            const { obj, start, duration, from, fromTarget, offset } = this.flight;
            const t = Math.min((performance.now() - start) / duration, 1);
            const ease = 1 - Math.pow(1 - t, 3);
            this.camera.position.lerpVectors(from, obj.position.clone().add(offset), ease);
            this.controls.target.lerpVectors(fromTarget, obj.position, ease);
            if (t === 1) {
                this.flight = null;
                this.follow = { obj, last: obj.position.clone() };
            }
        } else if (this.follow) {
            const delta = this.follow.obj.position.clone().sub(this.follow.last);
            this.camera.position.add(delta);
            this.controls.target.add(delta);
            this.follow.last.copy(this.follow.obj.position);
        }
        this.controls.update();
    }

    clearSelection() {
        this.selectedObject = null;
        this.follow = null;
        this.flight = null;
        document.getElementById('info-panel').classList.remove('active');
        document.querySelectorAll('.nav-btn').forEach(b => b.removeAttribute('aria-current'));
    }

    resetView() {
        this.clearSelection();
        this.camera.position.copy(this.homePosition());
        this.controls.target.set(0, 0, 0);
        this.controls.update();
    }

    takeScreenshot() {
        this.renderer.render(this.scene, this.camera); // buffer is cleared between frames
        const link = document.createElement('a');
        link.download = 'orrery.png';
        link.href = this.renderer.domElement.toDataURL();
        link.click();
    }

    toggleOrbitLines(show) {
        this.showOrbitLines = show;
        this.orbitLines.forEach(line => { line.visible = show; });
    }

    toggleAsteroids(show) {
        this.showAsteroids = show;
        this.asteroids.forEach(asteroid => { asteroid.visible = show; });
    }

    toggleStars(show) {
        this.showStars = show;
        this.stars.forEach(star => { star.visible = show; });
    }

    handleResize() {
        const { clientWidth: w, clientHeight: h } = this.renderer.domElement.parentElement;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h, false);
    }

    updateMousePosition(event) {
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    }

    checkIntersections() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const hits = this.raycaster.intersectObjects(Object.values(this.celestialObjects), false);
        if (hits.length > 0 && hits[0].object.userData.name) {
            this.selectObject(hits[0].object);
        }
    }

    selectObject(object) {
        this.selectedObject = object;
        if (this.follow && this.follow.obj !== object) this.follow = null;
        this.showObjectInfo(object.userData);
        const key = object.name === 'halley-s-comet' ? 'halleys-comet' : object.name;
        document.querySelectorAll('.nav-btn').forEach(b => {
            if (b.dataset.target === key) b.setAttribute('aria-current', 'true');
            else b.removeAttribute('aria-current');
        });
    }

    showObjectInfo(data) {
        const plural = (n, unit) => `${n.toLocaleString()} ${n === 1 ? unit : unit + 's'}`;
        const rows = [
            ['Mass', data.mass],
            ['Temperature', data.temperature],
            ['Orbital period', data.orbitalPeriod && plural(data.orbitalPeriod, 'year')],
            ['Rotation period', data.rotationPeriod && plural(data.rotationPeriod, 'day')],
            ['Designation', data.designation],
            ['Last perihelion', data.lastPerihelion],
            ['Classification', data.classification],
            ['Discovered', data.discoveryYear]
        ].filter(([, value]) => value)
         .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)
         .join('');

        document.getElementById('info-content').innerHTML = `
            <header>
                <div><h3>${data.name}</h3><p class="object-type">${data.type}</p></div>
                <button id="close-info" class="btn btn--sm btn--icon" aria-label="Close details">
                    <svg class="icon" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>
                </button>
            </header>
            <dl>${rows}</dl>
            <p class="info-description">${data.info}</p>
            ${data.name === 'Earth' ? '<a class="btn btn--primary" href="satellite/index.html">See satellites around Earth</a>' : ''}
        `;
        document.getElementById('close-info').addEventListener('click', () => this.clearSelection());
        document.getElementById('info-panel').classList.add('active');
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        if (this.isPlaying) {
            const delta = this.clock.getDelta();
            this.currentTime += delta * this.animationSpeed;
            this.updateCelestialObjects(this.currentTime);
            this.updateAsteroids(delta);
        }

        this.updateCamera();
        this.renderer.render(this.scene, this.camera);
        this.updateLabels();
        if (this.frameCount++ % 6 === 0) this.drawMap();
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