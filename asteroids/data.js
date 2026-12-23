/*
 * The six asteroids. Orbits are in ../orbit.js.
 * Sizes and spin: JPL Small-Body Database (2024 YR4's size is a JWST estimate).
 * Flybys: JPL close-approach data, distance from Earth's centre in AU.
 *   https://ssd-api.jpl.nasa.gov/cad.api
 * Impact risk: JPL Sentry. All retrieved December 2026.
 */
(function (root) {
    const flyby = (date, au) => ({ date, au });

    const ASTEROIDS = [
        {
            id: 'apophis', name: '99942 Apophis', short: 'Apophis', color: '#ff7d72',
            metres: 340, size: '340 m', spin: '30.6 hours', hazardous: true,
            flybys: [flyby('2029-04-13', 0.0002541), flyby('2051-04-20', 0.04149)],
            bentOn: '2029-04-13',
            risk: 'None for at least 100 years. JPL removed it from its risk list in 2021.',
            about: 'In April 2029 it passes about 32,000 km above Earth, closer than geostationary satellites, and will be visible to the naked eye.'
        },
        {
            id: 'bennu', name: '101955 Bennu', short: 'Bennu', color: '#d69bff',
            metres: 484, size: '484 m', spin: '4.3 hours', hazardous: true,
            flybys: [flyby('2054-09-30', 0.03930), flyby('2060-09-23', 0.005008), flyby('2135-09-25', 0.001364)],
            risk: 'On JPL\u2019s risk list: about a 1 in 1,750 chance of hitting Earth between 2178 and 2290.',
            about: 'NASA\u2019s OSIRIS-REx mission collected a sample from its surface in 2020 and brought it to Earth in 2023.'
        },
        {
            id: 'florence', name: '3122 Florence', short: 'Florence', color: '#f2b64c',
            metres: 4900, size: '4.9 km', spin: '2.4 hours', hazardous: true,
            flybys: [flyby('2057-09-02', 0.04996)],
            risk: 'Not on JPL\u2019s risk list.',
            about: 'Radar images taken during its 2017 flyby, 7 million km away, showed that it has two small moons.'
        },
        {
            id: '2024-yr4', name: '2024 YR4', short: '2024 YR4', color: '#6fd6a4',
            metres: 60, size: 'about 60 m', spin: null, hazardous: false,
            flybys: [flyby('2028-12-17', 0.05361), flyby('2032-12-22', 0.001861)],
            bentOn: '2032-12-22',
            risk: 'Not on JPL\u2019s risk list. It was removed in March 2026.',
            about: 'Early observations in 2025 gave it a small chance of hitting Earth in 2032. Later ones ruled that out.'
        },
        {
            id: 'toutatis', name: '4179 Toutatis', short: 'Toutatis', color: '#5fd4ff',
            metres: 2450, size: '2.5 km wide, 4.3 long', spin: '176 hours, tumbling', hazardous: true,
            flybys: [flyby('2069-11-05', 0.01985)],
            risk: 'Not on JPL\u2019s risk list.',
            about: 'An elongated asteroid that tumbles instead of spinning about one axis. China\u2019s Chang\u2019e 2 probe flew past it in 2012.'
        },
        {
            id: 'geographos', name: '1620 Geographos', short: 'Geographos', color: '#e9ecf5',
            metres: 2560, size: '2.6 km wide, 5 long', spin: '5.2 hours', hazardous: true,
            flybys: [flyby('2051-08-23', 0.04788)],
            risk: 'Not on JPL\u2019s risk list.',
            about: 'One of the most elongated objects known in the Solar System, mapped by radar in 1994.'
        }
    ];

    // Compare calendar days: the date shown has no meaningful time of day
    const day = (jd) => new Date((jd - 2440587.5) * 86400000).toISOString().slice(0, 10);
    const nextFlyby = (asteroid, jd) => asteroid.flybys.find(f => f.date >= day(jd)) || null;
    // A close pass changes the orbit, so positions computed after it are wrong
    const orbitIsStale = (asteroid, jd) => Boolean(asteroid.bentOn) && day(jd) > asteroid.bentOn;

    const data = { ASTEROIDS, nextFlyby, orbitIsStale };
    if (typeof module !== 'undefined') module.exports = data;
    else root.Asteroids = data;
})(this);
