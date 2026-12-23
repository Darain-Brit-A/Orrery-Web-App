# 🌌 Orrery

A 3D orrery in the browser: the Solar System as it stands on any date from 1800 to 2050, and the satellites around Earth right now.

**[Open the app](https://darain-brit-a.github.io/Orrery-Web-App/)**

## What's in it

**Solar System**
* The Sun, eight planets, five dwarf planets, six comets, the Moon and an asteroid belt
* Positions computed from NASA JPL orbital elements, with elliptical, inclined orbits
* Pick a date, run time forwards or backwards, and fly to any object
* Live distance from the Sun and from Earth for the selected object
* Shareable links, such as `index.html#halley-s-comet&date=1986-02-09`

**Satellites**
* ISS, Hubble, Starlink, GPS, weather and geostationary satellites
* Current orbits from CelesTrak, propagated with SGP4 (satellite.js)
* Search by name, click a satellite to see its orbit, altitude and speed
* Day and night side of Earth for the time shown

**Asteroids**
* Six near-Earth asteroids (Apophis, Bennu, Florence, 2024 YR4, Toutatis, Geographos) on their real orbits around the Sun
* Distance from Earth on any day in the coming year, next close flyby, size compared to one scale, and impact risk
* Orbits, sizes and flybys are a snapshot from JPL taken in December 2026, not a live feed

## Accuracy

* Screen distances in the Solar System view are compressed so everything fits, and bodies are not to size. The distances in the detail card are real.
* Planet positions use JPL's approximate elements, valid 1800 to 2050.
* Dwarf planets and comets use fixed elements, so they drift from reality further from the present. Tests check them against JPL Horizons on 2026-12-23.
* The Moon uses its mean motion only.
* Asteroid orbits are tested against JPL Horizons over 2027. They drift further out, and a close flyby bends an orbit: the app stops showing Apophis after April 2029 and 2024 YR4 after December 2032.

## Run it

It is a static site with no build step:

```sh
python -m http.server 8000
```

Then open http://localhost:8000. Test the orbit maths with `node --test`.

## Data and libraries

* [JPL approximate planet positions](https://ssd.jpl.nasa.gov/planets/approx_pos.html), [Small-Body Database](https://ssd-api.jpl.nasa.gov/sbdb.api), [close approaches](https://ssd-api.jpl.nasa.gov/cad.api), [Sentry](https://cneos.jpl.nasa.gov/sentry/) and [Horizons](https://ssd.jpl.nasa.gov/horizons/)
* [CelesTrak](https://celestrak.org/) satellite elements
* Earth map: [NASA Blue Marble Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/) (NASA Earth Observatory)
* [three.js](https://threejs.org/) and [satellite.js](https://github.com/shashwatak/satellite-js)

## 🤝 Colaborators 

 * [Darren Samuel D'cruz](https://github.com/Darren-Dcruz)
 * [P Kamuel Shawn](https://github.com/KamuelShawn)
 * [S Kingsley Judewin](https://github.com/kingsley-udewin)
 * [Levin Thomas](https://github.com/Levin247)
 * [Darain Brit A](https://github.com/Darain-Brit-A)

---

## Click here to access website:[Orrery Web App](https://darain-brit-a.github.io/Orrery-Web-App/)
