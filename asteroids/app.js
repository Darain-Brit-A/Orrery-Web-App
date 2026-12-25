// Near-Earth asteroids around the Sun. Orbit maths is in ../orbit.js, facts in data.js.
// One scene unit is one astronomical unit: distances are to scale.
const { ASTEROIDS, nextFlyby, orbitIsStale } = Asteroids;
const AU_KM = 149597870.7;
const MOON_AU = 384400 / AU_KM;
const PLANETS = [
    { id: 'venus', name: 'Venus', color: '#c9a45c' },
    { id: 'earth', name: 'Earth', color: '#6b93d6' },
    { id: 'mars', name: 'Mars', color: '#c1440e' },
    { id: 'jupiter', name: 'Jupiter', color: '#8f8667' }
];

const $ = (id) => document.getElementById(id);
const toScene = (p) => new THREE.Vector3(p.x, p.z, -p.y); // ecliptic north up
const isPhone = () => innerWidth <= 720;

const now = new Date();
const TODAY = Orbit.julianDate(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())));
const isoDate = (jd) => new Date((jd - 2440587.5) * 86400000).toISOString().slice(0, 10);
const shortDate = (iso) => new Date(`${iso}T00:00:00Z`)
    .toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

let offset = 0; // days from today
let playing = false;
let selected = null;
let previousFrame = null;

// --- The list, which works even if WebGL does not ---

function addRow(label, size, metres, color, tag = 'button') {
    const row = document.createElement(tag);
    row.className = tag === 'button' ? 'row' : 'row row--ref';
    row.innerHTML = `<span>${label}</span><small>${size}</small><i></i>`;
    row.style.setProperty('--c', color);
    const widest = Math.max(...ASTEROIDS.map(a => a.metres));
    row.lastChild.style.width = `${(metres / widest) * 100}%`;
    $('rows').appendChild(row);
    return row;
}

const rows = new Map(ASTEROIDS.map(a => {
    const row = addRow(a.name, a.size, a.metres, a.color);
    row.addEventListener('click', () => {
        select(a);
        if (isPhone()) $('list').open = false;
    });
    return [a.id, row];
}));
addRow('Eiffel Tower, for scale', '330 m', 330, '#9aa4bc', 'div');

function showFacts() {
    if (!selected) return;
    const a = selected;
    const jd = TODAY + offset;
    const earth = Orbit.position('earth', jd);
    const at = Orbit.position(a.id, jd);
    const au = Math.hypot(at.x - earth.x, at.y - earth.y, at.z - earth.z);
    const flyby = nextFlyby(a, jd);
    const distance = (d) => {
        const moons = d / MOON_AU;
        const km = d * AU_KM;
        const text = km < 1e6 ? `${(Math.round(km / 1000) * 1000).toLocaleString('en-GB')} km` : `${(km / 1e6).toFixed(1)} million km`;
        return `${text} (${moons < 10 ? moons.toFixed(1) : Math.round(moons)}× the Moon’s distance)`;
    };
    const facts = [
        [`From Earth on ${shortDate(isoDate(jd))}`, orbitIsStale(a, jd)
            ? `Not shown: the ${a.bentOn.slice(0, 4)} flyby changes this orbit` : distance(au)],
        ['Next close flyby', flyby ? `${shortDate(flyby.date)}, ${distance(flyby.au)} from Earth’s centre` : 'None listed'],
        ['Size', a.size],
        ['One spin', a.spin],
        ['NASA class', a.hazardous ? 'Potentially hazardous: big, and its orbit passes near Earth’s' : 'Near-Earth asteroid, too small to be classed as hazardous'],
        ['Impact risk', a.risk]
    ].filter(([, value]) => value);
    const html = facts.map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join('');
    if ($('facts').innerHTML !== html) $('facts').innerHTML = html; // avoid re-announcing
}

function select(asteroid) {
    selected = asteroid;
    rows.forEach((row, id) => row.setAttribute('aria-current', id === asteroid?.id));
    $('detail').classList.toggle('hidden', !asteroid);
    history.replaceState(null, '', asteroid ? `#${asteroid.id}` : location.pathname + location.search);
    if (asteroid) {
        $('name').textContent = asteroid.name;
        $('about').textContent = asteroid.about;
        showFacts();
    }
    highlight();
}

let highlight = () => {};
let draw = () => {};

function showDate() {
    $('date').textContent = shortDate(isoDate(TODAY + offset));
    $('days').value = Math.floor(offset);
    showFacts();
    draw();
}

function setPlaying(value) {
    playing = value;
    previousFrame = null;
    $('play').textContent = playing ? 'Pause' : 'Play';
}

$('days').addEventListener('input', (e) => { setPlaying(false); offset = Number(e.target.value); showDate(); });
$('today').addEventListener('click', () => { setPlaying(false); offset = 0; showDate(); });
$('play').addEventListener('click', () => {
    if (!playing && offset >= 365) offset = 0;
    setPlaying(!playing);
});
$('close').addEventListener('click', () => select(null));
addEventListener('keydown', (e) => { if (e.key === 'Escape') select(null); });
if (isPhone()) $('list').open = false;

// --- The 3D view ---

function startScene() {
    const canvas = $('canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070a11);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 500);
    const controls = new THREE.OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.minDistance = 0.3;
    controls.maxDistance = 40;

    // A round dot that stays the same size on screen at any zoom
    const disc = document.createElement('canvas');
    disc.width = disc.height = 64;
    const ctx = disc.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.arc(32, 32, 30, 0, Math.PI * 2);
    ctx.fill();
    const map = new THREE.CanvasTexture(disc);
    const dot = (color, size) => {
        const point = new THREE.Points(
            new THREE.BufferGeometry().setFromPoints([new THREE.Vector3()]),
            new THREE.PointsMaterial({ color, size, map, sizeAttenuation: false, transparent: true, alphaTest: 0.4 })
        );
        point.frustumCulled = false;
        scene.add(point);
        return point;
    };
    const orbit = (id, color, opacity) => {
        const line = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(Orbit.orbitPath(id, TODAY, 360).map(toScene)),
            new THREE.LineBasicMaterial({ color, transparent: true, opacity })
        );
        scene.add(line);
        return line;
    };
    const label = (text, color, onClick) => {
        const el = document.createElement(onClick ? 'button' : 'span');
        el.className = 'label';
        el.textContent = text;
        el.style.color = color;
        if (onClick) {
            el.tabIndex = -1; // the list is the keyboard route
            el.addEventListener('click', onClick);
        }
        $('labels').appendChild(el);
        return el;
    };

    dot('#f2b64c', 18);
    const planets = PLANETS.map(p => {
        orbit(p.id, p.color, 0.45);
        return { id: p.id, point: dot(p.color, 9), el: label(p.name, '#cdd4e8') };
    });
    const bodies = ASTEROIDS.map(a => ({
        data: a, id: a.id, line: orbit(a.id, a.color, 0.3), point: dot(a.color, 8),
        el: label(a.short, a.color, () => select(a))
    }));
    const toEarth = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
        new THREE.LineDashedMaterial({ color: 0xe9ecf5, dashSize: 0.08, gapSize: 0.05, transparent: true, opacity: 0.6 })
    );
    toEarth.frustumCulled = false;
    scene.add(toEarth);

    const place = () => {
        const jd = TODAY + offset;
        [...planets, ...bodies].forEach(body => {
            body.point.position.copy(toScene(Orbit.position(body.id, jd)));
            const stale = body.data && orbitIsStale(body.data, jd);
            body.point.visible = !stale;
        });
        const body = bodies.find(b => b.data === selected);
        toEarth.visible = Boolean(body && body.point.visible);
        if (toEarth.visible) {
            const earth = planets.find(p => p.id === 'earth');
            toEarth.geometry.setFromPoints([earth.point.position, body.point.position]);
            toEarth.computeLineDistances();
        }
    };
    highlight = () => {
        bodies.forEach(b => {
            b.line.material.opacity = !selected ? 0.4 : b.data === selected ? 1 : 0.14;
        });
        place();
    };
    draw = place;

    const moveLabels = () => {
        const { clientWidth: width, clientHeight: height } = canvas;
        const placed = [];
        // The selected asteroid and Earth claim their space first
        const rank = (b) => (b.data && b.data === selected ? 0 : b.id === 'earth' ? 1 : b.data ? 2 : 3);
        [...planets, ...bodies].sort((a, b) => rank(a) - rank(b)).forEach(({ point, el }) => {
            const v = point.position.clone().project(camera);
            const x = (v.x + 1) / 2 * width + 7;
            const y = (1 - v.y) / 2 * height - 9;
            const w = el.textContent.length * 7 + 12;
            const free = point.visible && v.z < 1 && x > 0 && x < width && y > 0 && y < height &&
                !placed.some(p => x < p.x + p.w && x + w > p.x && y < p.y + 18 && y + 18 > p.y);
            el.style.display = free ? '' : 'none';
            if (!free) return;
            placed.push({ x, y, w });
            el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
        });
    };

    const resetView = () => {
        // Far enough to take in Jupiter's side of the widest orbits
        const distance = isPhone() ? 19 : 11;
        camera.position.set(0, distance * 0.85, distance * 0.53);
        controls.target.set(0, 0, 0);
        controls.update();
    };
    const resize = () => {
        const { clientWidth: w, clientHeight: h } = canvas;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    };

    let down = null;
    canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
    canvas.addEventListener('pointerup', (e) => {
        if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) >= 6) return;
        const rect = canvas.getBoundingClientRect();
        let best = null;
        bodies.filter(b => b.point.visible).forEach(b => {
            const v = b.point.position.clone().project(camera);
            const d = Math.hypot((v.x + 1) / 2 * rect.width - (e.clientX - rect.left),
                (1 - v.y) / 2 * rect.height - (e.clientY - rect.top));
            if (d < 22 && (!best || d < best.d)) best = { b, d };
        });
        if (best) select(best.b.data);
    });
    $('reset').addEventListener('click', resetView);
    addEventListener('resize', resize);

    resize();
    resetView();

    const frame = (time) => {
        requestAnimationFrame(frame);
        if (playing) {
            if (previousFrame !== null) offset = Math.min(offset + Math.min(time - previousFrame, 100) * 0.02, 365); // 20 days a second
            previousFrame = time;
            showDate();
            if (offset >= 365) setPlaying(false);
        }
        controls.update();
        renderer.render(scene, camera);
        moveLabels();
    };
    requestAnimationFrame(frame);
}

try {
    startScene();
} catch (error) {
    console.error('Could not start the 3D view:', error);
    document.querySelector('main').insertAdjacentHTML('afterbegin',
        '<p class="error">The 3D view could not start. The list still works; enable WebGL and reload to see the orbits.</p>');
}

showDate();
const linked = ASTEROIDS.find(a => `#${a.id}` === location.hash);
select(linked || (isPhone() ? null : ASTEROIDS[0]));
// A link to another asteroid followed while the page is open
addEventListener('hashchange', () => {
    const next = ASTEROIDS.find(a => `#${a.id}` === location.hash);
    if (next) select(next);
});
