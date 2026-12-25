// Satellites around Earth. Orbits come from CelesTrak's two-line element sets
// and are propagated with satellite.js (SGP4). One scene unit is one Earth radius.
const EARTH_KM = 6371;
const CACHE_MS = 2 * 60 * 60 * 1000; // CelesTrak asks clients not to refetch sooner
const GROUPS = {
    iss: { query: 'CATNR=25544', name: 'Space station', size: 28, icon: 'iss', color: 0xffffff, label: 'ISS' },
    hubble: { query: 'CATNR=20580', name: 'Space telescope', size: 26, icon: 'hubble', color: 0xd69bff, label: 'Hubble' },
    starlink: { query: 'GROUP=starlink', name: 'Starlink', size: 2, color: 0x8fe0ff },
    gps: { query: 'GROUP=gps-ops', name: 'GPS', size: 6, color: 0xf2b64c },
    weather: { query: 'GROUP=weather', name: 'Weather', size: 5, color: 0x6fd6a4 },
    geo: { query: 'GROUP=geo', name: 'Geostationary', size: 4, color: 0xff7d72 }
};

const $ = (id) => document.getElementById(id);
const shortDate = (ms) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
// Earth-centred inertial km to scene units, north up
const toScene = (p) => [p.x / EARTH_KM, p.z / EARTH_KM, -p.y / EARTH_KM];

async function fetchElements(query) {
    const key = `tle:${query}`;
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(key)); } catch { /* storage blocked or bad entry */ }
    if (cached && Date.now() - cached.time < CACHE_MS) return cached.text;
    try {
        const response = await fetch(`https://celestrak.org/NORAD/elements/gp.php?${query}&FORMAT=tle`,
            { signal: AbortSignal.timeout(30000) }); // a silent server must not leave the page "loading"
        const text = await response.text();
        if (!response.ok || !/^1 /m.test(text)) throw new Error(`CelesTrak ${response.status}`);
        try { localStorage.setItem(key, JSON.stringify({ time: Date.now(), text })); } catch { /* storage full */ }
        return text;
    } catch (error) {
        if (cached) return cached.text; // stale orbits beat none
        throw error;
    }
}

function parseElements(text) {
    const lines = text.split(/\r?\n/).filter(Boolean);
    const satellites = [];
    for (let i = 0; i + 2 < lines.length; i += 3) {
        const [name, one, two] = [lines[i], lines[i + 1], lines[i + 2]];
        if (!one.startsWith('1 ') || !two.startsWith('2 ')) continue;
        const record = satellite.twoline2satrec(one, two);
        // a damaged line gives NaN numbers without setting record.error
        if (!record.error && Number.isFinite(record.jdsatepoch) && record.no > 0) {
            satellites.push({ name: name.trim(), record });
        }
    }
    return satellites;
}

const canvas = $('three-canvas');
let renderer;
try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
} catch (error) {
    $('data-status').textContent = 'The 3D view could not start. Check that WebGL is enabled, then reload.';
    throw error;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070a11);
const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 500);
const controls = new THREE.OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 1.3;
controls.maxDistance = 40;

// Day and night are shaded here rather than with lights, so the lit side keeps the
// map's true colours and the dark side stays readable
const earthMap = new THREE.TextureLoader().load('../img/earth-hd.jpg');
earthMap.anisotropy = renderer.capabilities.getMaxAnisotropy();
const sunUniform = { value: new THREE.Vector3(1, 0, 0) };
const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1, 128, 96),
    new THREE.ShaderMaterial({
        uniforms: { map: { value: earthMap }, sun: sunUniform },
        vertexShader: `
            varying vec2 vUv; varying vec3 vNormal; varying vec3 vView;
            void main() {
                vUv = uv;
                vNormal = normalize(mat3(modelMatrix) * normal);
                vec4 world = modelMatrix * vec4(position, 1.0);
                vView = normalize(cameraPosition - world.xyz);
                gl_Position = projectionMatrix * viewMatrix * world;
            }`,
        fragmentShader: `
            uniform sampler2D map; uniform vec3 sun;
            varying vec2 vUv; varying vec3 vNormal; varying vec3 vView;
            void main() {
                vec3 colour = texture2D(map, vUv).rgb;
                float facing = dot(normalize(vNormal), sun);
                float day = smoothstep(-0.12, 0.25, facing);
                vec3 lit = pow(colour, vec3(0.78)) * (0.72 + 0.45 * max(facing, 0.0));
                vec3 dark = colour * vec3(0.22, 0.27, 0.42);
                float rim = pow(1.0 - max(dot(normalize(vNormal), vView), 0.0), 3.0);
                gl_FragColor = vec4(mix(dark, lit, day) + vec3(0.25, 0.5, 1.0) * rim * (0.2 + 0.6 * day), 1.0);
            }`
    })
);
// thin glow of atmosphere just outside the edge
const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.025, 96, 64),
    new THREE.ShaderMaterial({
        side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: `
            varying vec3 vNormal;
            void main() {
                vNormal = normalize(normalMatrix * normal);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }`,
        fragmentShader: `
            varying vec3 vNormal;
            void main() {
                float glow = clamp(-vNormal.z * 4.5, 0.0, 1.0);
                gl_FragColor = vec4(0.3, 0.55, 1.0, glow * glow * 0.55);
            }`
    })
);
scene.add(earth, atmosphere);

// Little pictures for the markers, drawn white so each group can tint them
function marker(draw) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 64;
    const c = tile.getContext('2d');
    c.fillStyle = c.strokeStyle = '#fff';
    c.translate(32, 32);
    draw(c);
    return new THREE.CanvasTexture(tile);
}
const panel = (c, x, y, w, h) => {
    c.fillRect(x, y, w, h);
    c.clearRect(x + w / 2 - 1, y, 2, h);
};
const ICONS = {
    dot: marker(c => { c.beginPath(); c.arc(0, 0, 28, 0, Math.PI * 2); c.fill(); }),
    // long truss with four pairs of solar wings
    iss: marker(c => {
        c.rotate(-0.5);
        c.fillRect(-30, -2, 60, 4);
        [-28, -17, 8, 19].forEach(x => { panel(c, x, -24, 9, 19); panel(c, x, 5, 9, 19); });
        c.fillRect(-4, -10, 8, 20);
    }),
    // telescope tube with a wing on each side
    hubble: marker(c => {
        c.rotate(-0.5);
        c.fillRect(-9, -20, 18, 40);
        c.fillRect(-12, -27, 24, 6);
        c.fillRect(-30, -2, 60, 4);
        panel(c, -31, -13, 17, 26); panel(c, 14, -13, 17, 26);
    }),
    // any other satellite: a box with two wings
    satellite: marker(c => {
        c.rotate(-0.5);
        c.fillRect(-9, -11, 18, 22);
        c.fillRect(-28, -2, 56, 4);
        panel(c, -30, -10, 17, 20); panel(c, 13, -10, 17, 20);
        c.lineWidth = 3;
        c.beginPath(); c.moveTo(0, 11); c.lineTo(0, 22); c.stroke();
        c.beginPath(); c.arc(0, 26, 5, 0, Math.PI * 2); c.fill();
    })
};
const pixels = (size) => size * renderer.getPixelRatio();
const markerMaterial = (icon, color, size) => new THREE.PointsMaterial({
    color, size: pixels(size), sizeAttenuation: false, map: ICONS[icon], transparent: true, alphaTest: 0.2
});

// the chosen satellite gets a picture of its own, whatever group it is in
const chosen = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)),
    markerMaterial('satellite', 0xffffff, 30)
);
chosen.frustumCulled = false;
chosen.visible = false;
scene.add(chosen);

const starPositions = new Float32Array(9000).map(() => Math.random() - 0.5);
for (let i = 0; i < starPositions.length; i += 3) {
    new THREE.Vector3().fromArray(starPositions, i).setLength(200).toArray(starPositions, i);
}
scene.add(new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(starPositions, 3)),
    new THREE.PointsMaterial({ color: 0x9fadd0, size: 1, sizeAttenuation: false })
));

const orbitLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ transparent: true, opacity: 0.8 }));
orbitLine.frustumCulled = false;
scene.add(orbitLine);

const groups = {};
let simulated = Date.now();
let rate = 1;
let paused = false;
let selected = null;
let previousFrame = performance.now();
let lastReadout = 0;
let failed = 0; // groups that could not be loaded

function place(item, date) {
    const state = satellite.propagate(item.record, date);
    if (!state.position) return false; // decayed or bad elements
    item.velocity = state.velocity;
    item.eci = state.position;
    return true;
}

function addGroup(id, satellites) {
    const config = GROUPS[id];
    const geometry = new THREE.BufferGeometry()
        .setAttribute('position', new THREE.BufferAttribute(new Float32Array(satellites.length * 3), 3));
    const material = markerMaterial(config.icon || 'dot', config.color, config.size);
    material.opacity = id === 'starlink' ? 0.38 : 1;
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    points.visible = document.querySelector(`[data-group="${id}"]`).checked;
    const group = groups[id] = { id, config, satellites, points, next: 0 };
    update(group, satellites.length, new Date(simulated));
    scene.add(points);

    if (config.label && satellites[0]) {
        satellites[0].tag = addLabel(config.label);
    }
}

// Propagating thousands of orbits every frame is too slow, so take them in turns
function update(group, count, date) {
    const positions = group.points.geometry.attributes.position;
    for (let n = 0; n < count && group.satellites.length; n++) {
        const i = group.next++ % group.satellites.length;
        const item = group.satellites[i];
        if (place(item, date)) positions.array.set(toScene(item.eci), i * 3);
    }
    positions.needsUpdate = true;
}

function addLabel(text) {
    const label = document.createElement('span');
    label.className = 'sat-label';
    label.textContent = text;
    $('labels').appendChild(label);
    return label;
}

// Hidden when the Earth is between it and the camera
function screenPosition(item) {
    const point = new THREE.Vector3(...toScene(item.eci));
    const ray = point.clone().sub(camera.position);
    const t = -camera.position.dot(ray) / ray.lengthSq();
    if (t > 0 && t < 1 && camera.position.clone().addScaledVector(ray, t).length() < 1) return null;
    point.project(camera);
    if (point.z > 1) return null;
    return { x: (point.x + 1) / 2 * canvas.clientWidth, y: (1 - point.y) / 2 * canvas.clientHeight };
}

function select(group, item) {
    if (selected && selected.extraTag) selected.extraTag.remove();
    selected = item ? { group, item, extraTag: item.tag ? null : addLabel(item.name) } : null;
    $('info-panel').classList.toggle('hidden', !item);
    orbitLine.visible = !!item;
    chosen.visible = !!item && !group.config.icon;
    if (!item) return;

    chosen.material.color.set(group.config.color);

    $('info-title').textContent = item.name;
    orbitLine.material.color.set(group.config.color);
    const minutes = (2 * Math.PI) / item.record.no;
    const points = [];
    for (let k = 0; k <= 240; k++) {
        const state = satellite.propagate(item.record, new Date(simulated + (k / 240) * minutes * 60000));
        if (state.position) points.push(new THREE.Vector3(...toScene(state.position)));
    }
    orbitLine.geometry.dispose();
    orbitLine.geometry = new THREE.BufferGeometry().setFromPoints(points);
    readout();
}

function readout() {
    $('clock').textContent = `${shortDate(simulated)}, ${new Date(simulated).toISOString().slice(11, 19)} UTC`;
    if (!selected || !selected.item.eci) return;
    const { item, group } = selected;
    const geo = satellite.eciToGeodetic(item.eci, satellite.gstime(new Date(simulated)));
    const v = item.velocity;
    const rows = [
        ['Type', group.config.name],
        ['Altitude', `${Math.round(geo.height).toLocaleString()} km`],
        ['Speed', `${Math.hypot(v.x, v.y, v.z).toFixed(2)} km/s`],
        ['Latitude', `${satellite.degreesLat(geo.latitude).toFixed(2)}°`],
        ['Longitude', `${satellite.degreesLong(geo.longitude).toFixed(2)}°`],
        ['One orbit', `${((2 * Math.PI) / item.record.no).toFixed(1)} minutes`],
        ['Inclination', `${THREE.MathUtils.radToDeg(item.record.inclo).toFixed(1)}°`],
        ['Catalogue number', item.record.satnum],
        // Predictions degrade as the time shown moves away from this
        ['Orbit measured', shortDate((item.record.jdsatepoch - 2440587.5) * 86400000)]
    ];
    const list = $('info-content');
    list.replaceChildren(...rows.map(([term, value]) => {
        const row = document.createElement('div');
        row.append(Object.assign(document.createElement('dt'), { textContent: term }),
            Object.assign(document.createElement('dd'), { textContent: value }));
        return row;
    }));
}

function pick(x, y) {
    let best = null;
    Object.values(groups).filter(g => g.points.visible).forEach(group => {
        group.satellites.forEach(item => {
            if (!item.eci) return;
            const at = screenPosition(item);
            if (!at) return;
            // Bigger dots win ties so the ISS is not lost among Starlinks
            const score = Math.hypot(at.x - x, at.y - y) - group.config.size;
            if (score < 10 && (!best || score < best.score)) best = { score, group, item };
        });
    });
    if (best) select(best.group, best.item);
}

function sunDirection(date) {
    const days = date / 86400000 + 2440587.5 - 2451545;
    const rad = Math.PI / 180;
    const anomaly = (357.529 + 0.98560028 * days) * rad;
    const longitude = (280.459 + 0.98564736 * days) * rad + (1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * rad;
    const tilt = 23.439 * rad;
    return toScene({
        x: Math.cos(longitude) * EARTH_KM,
        y: Math.cos(tilt) * Math.sin(longitude) * EARTH_KM,
        z: Math.sin(tilt) * Math.sin(longitude) * EARTH_KM
    });
}

function resetView() {
    camera.position.set(0, 1.6, innerWidth <= 720 ? 7.5 : 5);
    controls.target.set(0, 0, 0);
}

function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
}

function frame(now) {
    requestAnimationFrame(frame);
    if (!paused) simulated += Math.min(now - previousFrame, 100) * rate;
    previousFrame = now;
    const date = new Date(simulated);

    earth.rotation.y = satellite.gstime(date);
    sunUniform.value.set(...sunDirection(simulated)).normalize();
    Object.values(groups).forEach(group => update(group, Math.min(group.satellites.length, 700), date));
    if (selected && place(selected.item, date)) {
        chosen.geometry.attributes.position.array.set(toScene(selected.item.eci));
        chosen.geometry.attributes.position.needsUpdate = true;
    }
    controls.update();
    renderer.render(scene, camera);

    Object.values(groups).forEach(group => {
        const first = group.satellites[0];
        if (first && first.tag) moveLabel(first.tag, first, group.points.visible);
    });
    if (selected && selected.extraTag) moveLabel(selected.extraTag, selected.item, true);
    if (now - lastReadout > 500) {
        lastReadout = now;
        readout();
    }
}

function moveLabel(label, item, visible) {
    const at = visible && item.eci && screenPosition(item);
    label.hidden = !at;
    if (at) label.style.transform = `translate(${at.x}px, ${at.y}px)`;
}

// Controls
let down = null;
canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) pick(e.clientX, e.clientY);
    down = null;
});
document.querySelectorAll('[data-group]').forEach(box => box.addEventListener('change', () => {
    const group = groups[box.dataset.group];
    if (!group) return;
    group.points.visible = box.checked;
    if (!box.checked && selected && selected.group === group) select(null, null);
}));
$('search').addEventListener('submit', (e) => {
    e.preventDefault();
    const query = $('query').value.trim().toUpperCase();
    if (!query) return;
    const matches = Object.values(groups).flatMap(group => group.satellites
        .filter(item => item.eci && item.name.toUpperCase().includes(query)) // no position: decayed
        .map(item => ({ group, item })));
    const match = matches.find(m => m.item.name.toUpperCase() === query) || matches[0];
    const loading = Object.keys(groups).length + failed < Object.keys(GROUPS).length;
    $('search-result').textContent = match
        ? (matches.length > 1 ? `${matches.length} matches, showing ${match.item.name}` : '')
        : loading ? 'Orbits are still loading. Try again in a moment.'
        : `No satellite here is named "${$('query').value.trim()}"`;
    if (!match) return;
    const box = document.querySelector(`[data-group="${match.group.id}"]`);
    box.checked = match.group.points.visible = true;
    select(match.group, match.item);
    // Turn to face it, keeping the current zoom
    const distance = Math.max(camera.position.length(), 3);
    camera.position.set(...toScene(match.item.eci)).setLength(distance);
    if (innerWidth <= 720) $('control-panel').open = false;
});
$('close-info').addEventListener('click', () => select(null, null));
$('rate').addEventListener('change', (e) => { rate = Number(e.target.value); });
$('pause').addEventListener('click', () => {
    paused = !paused;
    $('pause').textContent = paused ? 'Play' : 'Pause';
});
$('now').addEventListener('click', () => {
    simulated = Date.now();
    if (selected) select(selected.group, selected.item);
});
$('reset-view').addEventListener('click', resetView);
addEventListener('keydown', (e) => { if (e.key === 'Escape') select(null, null); });
addEventListener('resize', resize);

resize();
resetView();
if (innerWidth <= 720) $('control-panel').open = false;
orbitLine.visible = false;
requestAnimationFrame(frame);

Promise.all(Object.entries(GROUPS).map(async ([id, config]) => {
    const count = $(`count-${id}`);
    try {
        const satellites = parseElements(await fetchElements(config.query));
        addGroup(id, satellites);
        count.textContent = satellites.length.toLocaleString();
        return true;
    } catch (error) {
        console.error(`Could not load ${id}:`, error);
        count.textContent = 'unavailable';
        failed++;
        return false;
    }
})).then(results => {
    $('data-status').textContent = results.every(Boolean) ? 'Orbits from CelesTrak'
        : results.some(Boolean) ? 'Some groups could not be loaded from CelesTrak. Reload later to try again.'
        : 'CelesTrak could not be reached. Check your connection and reload.';
});
