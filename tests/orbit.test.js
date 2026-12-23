// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const Orbit = require('../orbit.js');

// Reference positions from JPL Horizons, 2026-12-23 00:00 TDB, ecliptic J2000, AU
const JD = Orbit.julianDate(new Date('2026-12-23T00:00:00Z'));
const HORIZONS = {
    mercury: [-0.131178, -0.446953, -0.024496],
    venus: [-0.430481, 0.574301, 0.032731],
    earth: [-0.013342, 0.983593, -0.000061],
    mars: [-0.927879, 1.352351, 0.051091],
    jupiter: [-3.945142, 3.587753, 0.073364],
    saturn: [9.135475, 2.218008, -0.402277],
    uranus: [8.636662, 17.40066, -0.047358],
    neptune: [29.82223, 1.641677, -0.721057],
    ceres: [-0.590434, 2.53978, 0.189162],
    pluto: [20.186219, -29.281397, -2.705117],
    eris: [85.042214, 39.767339, -17.165603],
    'halley-s-comet': [-19.309884, 27.477649, -9.842828],
    'churyumov-gerasimenko': [0.399539, -4.12517, -0.240684],
    haumea: [-36.525131, -24.228673, 23.49882],
    makemake: [-45.912218, -9.812408, 24.023877],
    'hale-bopp': [4.474857, -22.447493, -46.040239],
    neowise: [-12.670743, -13.077617, -5.859993],
    lovejoy: [1.380503, -27.210752, 5.758608],
    mcnaught: [-6.116642, -34.848655, -20.909938]
};

const error = (p, [x, y, z]) => Math.hypot(p.x - x, p.y - y, p.z - z) / Math.hypot(x, y, z);

for (const [id, expected] of Object.entries(HORIZONS)) {
    test(`${id} matches JPL Horizons within 1%`, () => {
        const off = error(Orbit.position(id, JD), expected);
        assert.ok(off < 0.01, `off by ${(off * 100).toFixed(2)}%`);
    });
}

test('every orbit, including the hyperbolic one, passes through perihelion at q', () => {
    for (const id of ['halley-s-comet', 'hale-bopp', 'neowise', 'lovejoy', 'mcnaught']) {
        const el = Orbit.elementsAt(id, JD);
        const p = Orbit.position(id, el.tp);
        assert.ok(Math.abs(Math.hypot(p.x, p.y, p.z) - el.q) < 1e-6, id);
    }
});

test('positions stay finite decades either side of perihelion', () => {
    for (const id of ['neowise', 'mcnaught', 'halley-s-comet']) {
        for (const year of [1800, 1950, 2026, 2050]) {
            const p = Orbit.position(id, Orbit.julianDate(new Date(Date.UTC(year, 0, 1))));
            assert.ok([p.x, p.y, p.z].every(Number.isFinite), `${id} ${year}`);
        }
    }
});

test('orbit paths are cut off at the requested radius', () => {
    const path = Orbit.orbitPath('mcnaught', JD, 64, 100);
    assert.equal(path.length, 65);
    assert.ok(path.every(p => Math.hypot(p.x, p.y, p.z) <= 100.001));
});
