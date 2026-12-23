/*
 * Where things are. Positions are heliocentric ecliptic J2000, in AU.
 * Planets: JPL "Approximate Positions of the Planets", Table 1 (valid 1800-2050)
 *   https://ssd.jpl.nasa.gov/planets/approx_pos.html
 * Everything else: osculating elements from the JPL Small-Body Database
 *   https://ssd-api.jpl.nasa.gov/sbdb.api  (retrieved December 2026)
 * Small-body positions drift from reality the further you are from the
 * element epoch, because other planets' pull is not modelled.
 */
(function (root) {
    const RAD = Math.PI / 180;
    const GAUSS_K = 0.01720209895; // rad/day for a 1 AU orbit
    const J2000 = 2451545.0;

    // [a, e, i, L, long. of perihelion, long. of node], then rates per century
    const PLANETS = {
        mercury: [[0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593], [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081]],
        venus: [[0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255], [0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418]],
        earth: [[1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0.0], [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0.0]],
        mars: [[1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891], [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343]],
        jupiter: [[5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909], [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106]],
        saturn: [[9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448], [-0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794]],
        uranus: [[19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503], [-0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589]],
        neptune: [[30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574], [0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664]]
    };

    // q: perihelion distance (AU), e, i, node, peri (degrees), tp: perihelion time (Julian date)
    const body = (q, e, i, node, peri, tp) => ({ q, e, i, node, peri, tp });
    const SMALL_BODIES = {
        ceres: body(2.545159, 0.079692, 10.58803, 80.24862, 73.29421, 2461599.8415),
        pluto: body(29.618713, 0.251838, 17.14771, 110.29238, 113.70900, 2447812.0942),
        haumea: body(34.687518, 0.194443, 28.20847, 121.78606, 240.69055, 2500416.5996),
        makemake: body(38.330213, 0.158889, 29.02786, 79.29483, 297.09227, 2408158.6941),
        eris: body(38.162674, 0.438239, 43.92583, 36.00477, 150.79492, 2545407.7168),
        'halley-s-comet': body(0.574864, 0.967936, 162.19053, 59.09895, 112.24143, 2446469.9736),
        'hale-bopp': body(0.890538, 0.994981, 89.28759, 282.73340, 130.41467, 2450537.1349),
        neowise: body(0.294651, 0.999178, 128.93750, 61.01043, 37.27866, 2459034.1789),
        lovejoy: body(1.290358, 0.997774, 80.30130, 94.97506, 12.39526, 2457052.5692),
        mcnaught: body(0.170736, 1.000019, 77.83700, 267.41480, 155.97497, 2454113.2988),
        'churyumov-gerasimenko': body(1.212597, 0.649435, 3.86586, 36.28280, 22.24149, 2461871.0828), // Horizons, epoch 2026-12-23
        // Near-Earth asteroids, Horizons, epoch 2026-12-23
        apophis: body(0.7459985, 0.1911699, 3.34112, 203.89200, 126.68254, 2461366.4700),
        bennu: body(0.8966262, 0.2036574, 6.03299, 1.96515, 66.40307, 2461549.0434),
        florence: body(1.0203635, 0.4232104, 22.14260, 336.03774, 27.86747, 2461458.1396),
        '2024-yr4': body(0.8524401, 0.6612119, 3.40785, 271.37115, 134.36031, 2462094.5218),
        toutatis: body(0.9548751, 0.6245293, 0.44808, 125.36129, 277.86266, 2460683.9497),
        geographos: body(0.8277107, 0.3354538, 13.33838, 337.12747, 276.99939, 2461207.9771)
    };

    const julianDate = (date) => date.getTime() / 86400000 + 2440587.5;

    // Kepler's equation, solved by Newton's method. e < 1
    function eccentricAnomaly(M, e) {
        M = Math.atan2(Math.sin(M), Math.cos(M));
        let E = e < 0.8 ? M : Math.PI * Math.sign(M || 1);
        for (let k = 0; k < 60; k++) {
            const step = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
            E -= step;
            if (Math.abs(step) < 1e-12) break;
        }
        return E;
    }

    // e > 1
    function hyperbolicAnomaly(M, e) {
        let H = Math.asinh(M / e);
        for (let k = 0; k < 60; k++) {
            const step = (e * Math.sinh(H) - H - M) / (e * Math.cosh(H) - 1);
            H -= step;
            if (Math.abs(step) < 1e-12) break;
        }
        return H;
    }

    // Rotate a point in the orbit's own plane into ecliptic coordinates
    function toEcliptic(x, y, i, node, peri) {
        const [ci, si, cn, sn, cw, sw] = [i, i, node, node, peri, peri]
            .map((v, k) => (k % 2 ? Math.sin : Math.cos)(v * RAD));
        return {
            x: (cw * cn - sw * sn * ci) * x + (-sw * cn - cw * sn * ci) * y,
            y: (cw * sn + sw * cn * ci) * x + (-sw * sn + cw * cn * ci) * y,
            z: sw * si * x + cw * si * y
        };
    }

    function elementsAt(id, jd) {
        if (SMALL_BODIES[id]) return SMALL_BODIES[id];
        const planet = PLANETS[id];
        if (!planet) return null;
        const T = (jd - J2000) / 36525;
        const [a, e, i, L, longPeri, node] = planet[0].map((v, k) => v + planet[1][k] * T);
        const M = ((L - longPeri) % 360 + 540) % 360 - 180;
        const tp = jd - (M * RAD) / (GAUSS_K / Math.pow(a, 1.5));
        return body(a * (1 - e), e, i, node, longPeri - node, tp);
    }

    function position(id, jd) {
        const el = elementsAt(id, jd);
        if (!el) return null;
        const { q, e, i, node, peri, tp } = el;
        const a = q / (1 - e); // negative when e > 1
        const M = (GAUSS_K / Math.pow(Math.abs(a), 1.5)) * (jd - tp);
        let x, y;
        if (e < 1) {
            const E = eccentricAnomaly(M, e);
            x = a * (Math.cos(E) - e);
            y = a * Math.sqrt(1 - e * e) * Math.sin(E);
        } else {
            const H = hyperbolicAnomaly(M, e);
            x = a * (Math.cosh(H) - e);
            y = -a * Math.sqrt(e * e - 1) * Math.sinh(H);
        }
        return toEcliptic(x, y, i, node, peri);
    }

    // Points along the orbit, evenly spread in angle so perihelion stays smooth.
    // maxRadius cuts off the far reaches of very long orbits.
    function orbitPath(id, jd, segments = 256, maxRadius = 200) {
        const el = elementsAt(id, jd);
        if (!el) return [];
        const { q, e, i, node, peri } = el;
        const p = q * (1 + e);
        const cosLimit = (p / maxRadius - 1) / e;
        const limit = cosLimit <= -1 ? Math.PI : Math.acos(Math.min(cosLimit, 1));
        const points = [];
        for (let k = 0; k <= segments; k++) {
            const v = -limit + (2 * limit * k) / segments;
            const r = p / (1 + e * Math.cos(v));
            points.push(toEcliptic(r * Math.cos(v), r * Math.sin(v), i, node, peri));
        }
        return points;
    }

    const Orbit = { julianDate, position, orbitPath, elementsAt };
    if (typeof module !== 'undefined') module.exports = Orbit;
    else root.Orbit = Orbit;
})(this);
