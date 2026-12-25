// Orrery: the solar system on any date from 1800 to 2050. Orbit maths is in orbit.js.

// Orbit radius on screen for a distance in AU. Compressed so that Mercury and
// Eris fit in one view; directions and timing stay true.
const RADIUS_SCALE = [[0, 0], [0.387, 8], [0.723, 12], [1, 16], [1.524, 22], [2.77, 28],
    [5.2, 32], [9.54, 42], [19.2, 52], [30.07, 62], [39.5, 78], [68, 96]];
const sceneRadius = (au) => {
    const last = RADIUS_SCALE[RADIUS_SCALE.length - 1];
    if (au >= last[0]) return last[1] + 30 * Math.log(au / last[0]);
    const i = RADIUS_SCALE.findIndex(([x]) => x > au);
    const [x0, y0] = RADIUS_SCALE[i - 1], [x1, y1] = RADIUS_SCALE[i];
    return y0 + (y1 - y0) * (au - x0) / (x1 - x0);
};
// Ecliptic AU to scene units, with ecliptic north up
const toScene = (p, target = new THREE.Vector3()) => {
    const au = Math.hypot(p.x, p.y, p.z);
    const k = au ? sceneRadius(au) / au : 0;
    return target.set(p.x * k, p.z * k, -p.y * k);
};
const FIRST_DAY = Orbit.julianDate(new Date('1800-01-01T00:00:00Z'));
const LAST_DAY = Orbit.julianDate(new Date('2050-12-31T00:00:00Z'));
const toISODate = (jd) => new Date((jd - 2440587.5) * 86400000).toISOString().slice(0, 10);
const AU_KM = 149597870.7;
const shortDate = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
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
        this.daysPerSecond = 7;
        this.jd = Orbit.julianDate(new Date());
        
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
                    info: "Jupiter is a gas giant with 115 known moons (2026). Its Great Red Spot is a storm larger than Earth that has raged for centuries.",
                    type: "Gas Giant", mass: "1.898 × 10²⁷ kg", cameraDistance: 12
                },
                {
                    name: "Saturn", distance: 42, size: 2.4, color: "#FAD5A5", orbitalPeriod: 29.46, rotationPeriod: 0.45,
                    info: "Saturn's spectacular rings are made of ice and rock particles. It's less dense than water and has 293 known moons (2026).",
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
                    info: "Ceres is the largest object in the asteroid belt and the only dwarf planet in the inner solar system. It holds about a third of the asteroid belt's mass.",
                    type: "Dwarf Planet", mass: "9.39 × 10²⁰ kg", cameraDistance: 3,
                    classification: "Asteroid Belt Dwarf Planet", discoveryYear: 1801, atmosphere: "Thin water vapor"
                },
                {
                    name: "Eris", distance: 96, size: 0.182, color: "#F5F5DC", orbitalPeriod: 558, rotationPeriod: 15.8,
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
                    info: "In summer 2020 NEOWISE was the brightest comet northern skywatchers had seen since Hale-Bopp in 1997. Discovered by the NEOWISE space telescope.",
                    type: "Long-Period Comet", historicalSignificance: "Bright naked-eye comet of 2020", cameraDistance: 9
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
                    name: "Churyumov-Gerasimenko", short: "67P", designation: "67P/Churyumov-Gerasimenko", orbitalPeriod: 6.4, perihelion: 20, aphelion: 85,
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
            this.updateCelestialObjects();
            this.applyLink();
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
        return window.innerWidth <= 720 ? new THREE.Vector3(0, 105, 100) : new THREE.Vector3(0, 56, 60);
    }
    
    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: document.getElementById('three-canvas'),
            antialias: true,
            alpha: true
        });
        this.handleResize();
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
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
        const sunLight = new THREE.PointLight(0xffffff, 1.25, 1000);
        sunLight.position.set(0, 0, 0);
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
        planet.userData = { ...planetData, objectType: 'planet' };
        planet.name = planetData.name.toLowerCase();

        this.createOrbit(planet.name, planetData.color, 0.85);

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
        dwarfPlanet.userData = { ...dwarfPlanetData, objectType: 'dwarf-planet' };
        dwarfPlanet.name = dwarfPlanetData.name.toLowerCase();
        
        this.createOrbit(dwarfPlanet.name, dwarfPlanetData.color, 0.4);
        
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
            objectType: 'comet'
        };
        comet.name = cometData.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
        
        // Create comet tail
        this.createCometTail(comet, cometData);
        
        this.createOrbit(comet.name, cometData.orbitColor, 0.25);
        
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
            info: "Earth's only natural satellite, responsible for tides and stabilizing Earth's rotation.",
            type: 'Natural Satellite',
            mass: '7.342 × 10²² kg',
            cameraDistance: 2
        };
        moon.name = 'moon';
        
        this.scene.add(moon);
        this.celestialObjects.moon = moon;
    }
    
    // Orbits are lit where the body has just been and fade out ahead of it,
    // so a glance shows where everything is and which way it is going.
    createOrbit(id, color, opacity) {
        const points = Orbit.orbitPath(id, this.jd, 360).map(p => toScene(p));
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(points.length * 3), 3));
        const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({
            vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
        }));
        line.userData = {
            id, points, opacity, color: new THREE.Color(color),
            closed: points[0].distanceTo(points[points.length - 1]) < 0.5
        };
        this.scene.add(line);
        this.orbitLines.push(line);
    }

    updateTrails() {
        this.orbitLines.forEach(line => {
            const { id, points, opacity, color, closed } = line.userData;
            const object = this.celestialObjects[id];
            if (!object) return;
            let head = 0;
            points.forEach((p, i) => {
                if (p.distanceToSquared(object.position) < points[head].distanceToSquared(object.position)) head = i;
            });
            const selected = object === this.selectedObject;
            line.material.opacity = selected ? 1 : opacity;
            const colors = line.geometry.attributes.color;
            const length = closed ? points.length - 1 : points.length;
            points.forEach((p, i) => {
                let behind = (head - i) / length;
                if (behind < 0) behind = closed ? behind + 1 : 1;
                const light = 0.14 + 0.86 * Math.max(0, 1 - behind) ** (selected ? 1.5 : 3);
                colors.setXYZ(i, color.r * light, color.g * light, color.b * light);
            });
            colors.needsUpdate = true;
        });
    }

    // A cone with its tip on the nucleus; updateCometTail points it away from the Sun.
    createCometTail(comet, cometData) {
        const length = cometData.tailLength * 0.05;
        const geometry = new THREE.ConeGeometry(0.25, length, 12, 1, true);
        geometry.translate(0, -length / 2, 0);
        const tail = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
            color: cometData.color, transparent: true, opacity: 0.3,
            blending: THREE.AdditiveBlending, depthWrite: false
        }));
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
        const count = 2000;
        const belt = new THREE.InstancedMesh(
            new THREE.IcosahedronGeometry(1, 0),
            new THREE.MeshLambertMaterial(),
            count
        );
        const color = new THREE.Color();

        for (let i = 0; i < count; i++) {
            const radius = 24 + Math.random() * 6;
            this.asteroids.push({
                radius,
                angle: Math.random() * Math.PI * 2,
                height: (Math.random() - 0.5) * 2,
                size: Math.random() * 0.05 + 0.02,
                velocity: 0.0172 / Math.pow(2.2 + (radius - 24) / 6, 1.5)
            });
            belt.setColorAt(i, color.setHSL(0.1, 0.3, Math.random() * 0.3 + 0.2));
        }

        belt.frustumCulled = false; // bounds would only cover one rock
        this.belt = belt;
        this.scene.add(belt);
        this.updateAsteroids(0);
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
            if (e.key === 'Escape') {
                this.clearSelection();
                document.getElementById('index').classList.remove('open');
                document.getElementById('index-toggle').setAttribute('aria-expanded', 'false');
            }
            if (e.code === 'Space' && !e.target.closest('button, input, select, summary, a')) {
                e.preventDefault();
                this.toggleAnimation();
            }
        });
    }

    setupUI() {
        const on = (id, type, handler) => document.getElementById(id).addEventListener(type, handler);

        on('play-pause', 'click', () => this.toggleAnimation());
        on('today', 'click', () => this.setDate(Orbit.julianDate(new Date())));
        on('reset-view', 'click', () => this.resetView());
        on('screenshot-btn', 'click', () => this.takeScreenshot());
        on('rate', 'change', (e) => { this.daysPerSecond = Number(e.target.value); });
        on('date', 'change', (e) => {
            const date = new Date(`${e.target.value}T12:00:00Z`);
            if (!Number.isNaN(date.getTime())) this.setDate(Orbit.julianDate(date));
            this.saveLink();
        });
        window.addEventListener('hashchange', () => this.applyLink());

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
                el.textContent = obj.userData.short || obj.userData.name;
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

        const blockers = [this.celestialObjects.sun, this.selectedObject].filter(b => b && b.geometry);
        const ray = new THREE.Vector3();
        const toCentre = new THREE.Vector3();
        const hidden = (obj) => blockers.some(b => {
            if (b === obj) return false;
            ray.copy(obj.position).sub(this.camera.position);
            const reach = ray.length();
            ray.divideScalar(reach);
            toCentre.copy(b.position).sub(this.camera.position);
            const along = toCentre.dot(ray);
            const radius = b.geometry.parameters.radius;
            return along > 0 && along < reach && toCentre.lengthSq() - along * along < radius * radius;
        });

        ordered.forEach(({ el, obj, width: w }) => {
            point.copy(obj.position).project(this.camera);
            const x = (point.x + 1) / 2 * width;
            const y = (1 - point.y) / 2 * height;
            const box = { x: x - w / 2, y: y + 8, w, h: 18 };
            const free = this.showLabels && !hidden(obj) && point.z < 1 && x > 0 && x < width && y > 0 && y < height &&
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
        this.saveLink();
    }

    updatePlayButton() {
        const btn = document.getElementById('play-pause');
        const path = this.isPlaying ? '<path d="M9 6v12M15 6v12"/>' : '<path d="M8 5l11 7-11 7z"/>';
        btn.innerHTML = `<svg class="icon" viewBox="0 0 24 24">${path}</svg>`;
        btn.setAttribute('aria-label', this.isPlaying ? 'Pause' : 'Play');
    }

    setDate(jd) {
        const next = Math.min(Math.max(jd, FIRST_DAY), LAST_DAY);
        this.updateAsteroids(next - this.jd);
        this.jd = next;
        this.updateCelestialObjects();
        this.showDate();
        this.saveLink();
    }

    showDate() {
        const input = document.getElementById('date');
        const value = toISODate(this.jd);
        if (document.activeElement !== input && input.value !== value) input.value = value;
        this.updateDistances();
    }

    // #mars&date=2030-01-01 opens on that body and day
    applyLink() {
        const params = new URLSearchParams(location.hash.slice(1));
        const date = new Date(`${params.get('date')}T12:00:00Z`);
        if (params.has('date') && !Number.isNaN(date.getTime())) {
            this.setDate(Orbit.julianDate(date));
            if (this.isPlaying) this.toggleAnimation(); // hold the day that was asked for
        }
        const target = [...params.keys()].find(key => key !== 'date');
        if (target && Object.prototype.hasOwnProperty.call(this.celestialObjects, target)) {
            this.navigateToObject(target);
        }
        this.showDate();
    }

    saveLink() {
        const parts = [];
        if (this.selectedObject) parts.push(this.selectedObject.name);
        if (!this.isPlaying) parts.push(`date=${toISODate(this.jd)}`);
        history.replaceState(null, '', parts.length ? `#${parts.join('&')}` : location.pathname + location.search);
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
            offset: this.viewOffset(obj, distance)
        };
        this.selectObject(obj);
    }

    // Look from beside the body and a little sunward, so its lit side shows
    // and the Sun stays out of the way
    viewOffset(obj, distance) {
        const outward = obj.position.clone().setY(0);
        if (outward.lengthSq() === 0) return new THREE.Vector3(distance, distance * 0.5, distance);
        outward.normalize();
        const side = new THREE.Vector3(-outward.z, 0, outward.x);
        return side.addScaledVector(outward, -0.7).normalize()
            .multiplyScalar(distance * 1.3).setY(distance * 0.55);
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

    // On phones the detail card covers the top, so centre the view in what is left
    frameAroundCard() {
        const card = document.getElementById('info-panel');
        let shift = 0;
        if (window.innerWidth <= 720 && card.classList.contains('active')) {
            const dock = document.querySelector('.dock').offsetTop;
            shift = Math.round((card.offsetTop + card.offsetHeight + dock) / 2 - (window.innerHeight + 52) / 2);
        }
        if (shift === this.viewShift) return;
        this.viewShift = shift;
        const width = window.innerWidth, height = window.innerHeight - 52;
        if (shift) this.camera.setViewOffset(width, height, 0, -shift, width, height);
        else this.camera.clearViewOffset();
    }

    clearSelection() {
        this.selectedObject = null;
        this.follow = null;
        this.flight = null;
        document.getElementById('info-panel').classList.remove('active');
        document.querySelectorAll('.nav-btn').forEach(b => b.removeAttribute('aria-current'));
        this.saveLink();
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
        this.belt.visible = show;
    }

    toggleStars(show) {
        this.showStars = show;
        this.stars.forEach(star => { star.visible = show; });
    }

    handleResize() {
        this.viewShift = null; // recompute for the new size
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
        this.saveLink();
    }

    showObjectInfo(data) {
        const plural = (n, unit) => `${n.toLocaleString()} ${n === 1 ? unit : unit + 's'}`;
        const rows = [
            ['Mass', data.mass],
            ['Temperature', data.temperature],
            ['Orbital period', data.objectType === 'moon' ? '27.3 days' : data.orbitalPeriod && plural(data.orbitalPeriod, 'year')],
            ['Rotation period', data.rotationPeriod && plural(data.rotationPeriod, 'day')],
            ['Designation', data.designation],
            ['Last perihelion', data.lastPerihelion && shortDate(data.lastPerihelion)],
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
            <dl>${data.objectType === 'star' ? '' : `
                <div><dt>From the Sun</dt><dd id="from-sun"></dd></div>
                <div><dt>From Earth</dt><dd id="from-earth"></dd></div>`}${rows}</dl>
            <p class="info-description">${data.info}</p>
            ${data.name === 'Earth' ? '<a class="btn btn--primary" href="satellite/index.html">See satellites around Earth</a>' : ''}
        `;
        document.getElementById('close-info').addEventListener('click', () => this.clearSelection());
        document.getElementById('info-panel').classList.add('active');
        this.updateDistances();
    }

    // Real distances on the date shown, not the compressed on-screen ones
    updateDistances() {
        const sunCell = document.getElementById('from-sun');
        const object = this.selectedObject;
        if (!sunCell || !object) return;
        const earthCell = document.getElementById('from-earth');
        const show = (au) => au < 0.01
            ? `${Math.round(au * AU_KM).toLocaleString()} km`
            : `${au.toFixed(au < 10 ? 3 : 1)} AU`;
        const earth = Orbit.position('earth', this.jd);
        const at = object.name === 'moon' ? earth : Orbit.position(object.name, this.jd);
        if (!at) return;
        sunCell.textContent = show(Math.hypot(at.x, at.y, at.z));
        earthCell.textContent = object.name === 'earth' ? 'You are here'
            : object.name === 'moon' ? '384,400 km on average'
            : show(Math.hypot(at.x - earth.x, at.y - earth.y, at.z - earth.z));
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        if (this.isPlaying) {
            const delta = Math.min(this.clock.getDelta(), 0.1); // no jump after a hidden tab
            const days = delta * this.daysPerSecond;
            this.jd = Math.min(Math.max(this.jd + days, FIRST_DAY), LAST_DAY);
            // Stop at the end of the supported range instead of appearing to run
            if ((days > 0 && this.jd === LAST_DAY) || (days < 0 && this.jd === FIRST_DAY)) this.toggleAnimation();
            this.updateCelestialObjects();
            this.updateAsteroids(days);
            this.spin(delta);
        }

        this.updateCamera();
        this.frameAroundCard();
        this.renderer.render(this.scene, this.camera);
        this.updateLabels();
        if (this.frameCount++ % 6 === 0) {
            this.updateTrails();
            this.drawMap();
            this.showDate();
        }
    }

    updateCelestialObjects() {
        Object.entries(this.celestialObjects).forEach(([id, object]) => {
            const at = Orbit.position(id, this.jd);
            if (!at) return;
            toScene(at, object.position);
            if (object.userData.objectType === 'comet') this.updateCometTail(object, at);
        });

        // The Moon from its mean longitude, drawn far out so it clears Earth
        const { moon, earth } = this.celestialObjects;
        const longitude = THREE.MathUtils.degToRad((218.316 + 13.176396 * (this.jd - 2451545)) % 360);
        moon.position.set(
            earth.position.x + Math.cos(longitude) * moon.userData.distance,
            earth.position.y,
            earth.position.z - Math.sin(longitude) * moon.userData.distance
        );
    }

    // Tails point away from the Sun and grow as the comet nears it
    updateCometTail(comet, at) {
        const tail = comet.children[0];
        const outward = comet.position.clone().normalize();
        tail.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), outward);
        tail.scale.setScalar(Math.min(Math.max(3 / Math.hypot(at.x, at.y, at.z), 0.12), 1));
    }

    // Cosmetic: real rotation would blur into noise at a week per second
    spin(delta) {
        Object.values(this.celestialObjects).forEach(object => {
            const period = object.userData.rotationPeriod;
            if (period) object.rotation.y += delta * 0.4 / Math.sqrt(period);
        });
    }

    updateAsteroids(days) {
        const rock = new THREE.Object3D();
        this.asteroids.forEach((a, i) => {
            a.angle += a.velocity * days;
            rock.position.set(Math.cos(a.angle) * a.radius, a.height, Math.sin(a.angle) * a.radius);
            rock.scale.setScalar(a.size);
            rock.updateMatrix();
            this.belt.setMatrixAt(i, rock.matrix);
        });
        this.belt.instanceMatrix.needsUpdate = true;
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Close the layer menu when you click away or press Escape
    const layers = document.getElementById('layers');
    addEventListener('pointerdown', (e) => { if (!layers.contains(e.target)) layers.open = false; });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') layers.open = false; });

    try {
        new SolarSystem();
    } catch (error) { // three.js did not download
        console.error('Failed to start Orrery:', error);
        document.getElementById('loading-text').textContent =
            'The 3D library could not load. Check your connection, then reload.';
    }
});