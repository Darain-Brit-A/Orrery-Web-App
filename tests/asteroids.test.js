// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const Orbit = require('../orbit.js');
const { ASTEROIDS, nextFlyby, orbitIsStale } = require('../asteroids/data.js');

const jd = (day) => Orbit.julianDate(new Date(`${day}T00:00:00Z`));

// JPL Horizons heliocentric ecliptic J2000 positions, AU
const HORIZONS = {
    apophis: [[0.741596, 0.274989, 0.002857], [0.268842, 0.886497, -0.040966]],
    bennu: [[0.373082, -1.221382, -0.13036], [-0.557228, -1.228321, -0.127724]],
    florence: [[0.668141, -0.974275, -0.251866], [-2.206421, 0.840461, -0.052115]],
    '2024-yr4': [[-2.794797, -3.095726, -0.170789], [-0.715774, -3.165885, -0.04714]],
    toutatis: [[-3.101999, -2.722538, 0.032107], [-1.170123, -3.28798, 0.022342]],
    geographos: [[1.020768, 1.166836, 0.34897], [0.716071, -0.638652, -0.073515]]
};

// The page lets you look up to a year ahead, so check both ends
test('every asteroid stays within 1% of JPL Horizons over the year shown', () => {
    assert.deepEqual(ASTEROIDS.map(a => a.id).sort(), Object.keys(HORIZONS).sort());
    for (const [id, expected] of Object.entries(HORIZONS)) {
        ['2026-12-23', '2027-12-23'].forEach((day, k) => {
            const p = Orbit.position(id, jd(day));
            const [x, y, z] = expected[k];
            const off = Math.hypot(p.x - x, p.y - y, p.z - z) / Math.hypot(x, y, z);
            assert.ok(off < 0.01, `${id} ${day} off by ${(off * 100).toFixed(2)}%`);
        });
    }
});

const byId = (id) => ASTEROIDS.find(a => a.id === id);

test('the next flyby is the first one still to come', () => {
    assert.equal(nextFlyby(byId('apophis'), jd('2026-12-23')).date, '2029-04-13');
    assert.equal(nextFlyby(byId('2024-yr4'), jd('2026-12-23')).date, '2028-12-17');
    assert.equal(nextFlyby(byId('2024-yr4'), jd('2029-01-01')).date, '2032-12-22');
    assert.equal(nextFlyby(byId('florence'), jd('2058-01-01')), null);
});

test('an orbit is flagged once a flyby has bent it', () => {
    assert.equal(orbitIsStale(byId('apophis'), jd('2029-04-01')), false);
    assert.equal(orbitIsStale(byId('apophis'), jd('2029-05-01')), true);
    assert.equal(orbitIsStale(byId('bennu'), jd('2040-01-01')), false);
});
