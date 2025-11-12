let countriesData = [];
const clicked = new Set();
let hoveredCountry = null;
let flashCountryName = null;

const clickedCountEl = document.getElementById('clickedCount');
const totalCountEl = document.getElementById('totalCount');
const flagContainer = document.getElementById('flagContainer');
const flagValue = document.getElementById('flagValue');
const instructionsEl = document.getElementById('instructions');

const globe = Globe()(document.getElementById('globeViz'))
    .globeImageUrl('https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-blue-marble.jpg')
    .bumpImageUrl('https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-topology.png');

const controls = globe.controls();
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enableRotate = true;
controls.rotateSpeed = 0.9;
controls.enableZoom = true;
controls.zoomSpeed = 0.5;
controls.minDistance = 200;
controls.maxDistance = 400;
controls.enablePan = false;

fetch('https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson')
    .then(res => res.json())
    .then(data => {
        countriesData = data.features.filter(d => d.properties.name !== "Antarctica");
        totalCountEl.textContent = countriesData.length;

        globe.polygonsData(countriesData)
            .polygonCapColor(d =>
                (flashCountryName && d.properties && d.properties.name === flashCountryName) ? 'rgba(34,197,94,0.95)' :
                (hoveredCountry && d === hoveredCountry) ? 'rgba(255,215,0,0.9)' :
                'rgba(0,200,150,0.35)'
            )
            .polygonSideColor(() => 'rgba(0,100,100,0.25)')
            .polygonStrokeColor(() => '#222')
            .polygonAltitude(d => (hoveredCountry && d === hoveredCountry) ? 0.06 : 0.012)
            .onPolygonClick(handleCountryClick);

        if (!/Mobi|Android/i.test(navigator.userAgent)) {
            globe.onPolygonHover(d => {
                hoveredCountry = d || null;
                globe.polygonsData(countriesData);
            });
        }
    });

function handleCountryClick(country) {
    if (!country || !country.properties || !country.properties.name) return;
    const name = country.properties.name;
    if (clicked.has(name)) {
        showClickedName(name);
        return;
    }

    clicked.add(name);
    clickedCountEl.textContent = clicked.size;
    flashCountryName = name;
    globe.polygonsData(countriesData);

    setTimeout(() => {
        flashCountryName = null;
        globe.polygonsData(countriesData);
    }, 700);

    try {
        const coords = country.geometry.coordinates.flat(3);
        const lat = coords.filter((_, i) => i % 2 === 1).reduce((a, b) => a + b, 0) / (coords.length / 2);
        const lng = coords.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0) / (coords.length / 2);
        globe.pointOfView({ lat, lng, altitude: 1.2 }, 1200);
    } catch (e) { }

    showClickedName(name);

    if (clicked.size === countriesData.length) {
        revealFlag();
    }
}

function showClickedName(name) {
    instructionsEl.textContent = `Last clicked: ${name}`;
    setTimeout(() => {
        if (instructionsEl.textContent.startsWith('Last clicked:')) {
            instructionsEl.textContent = 'Click every country on the globe to unlock the flag.';
        }
    }, 3000);
}

function revealFlag() {
    if (clicked.size !== countriesData.length) return;
    const flag = 'CTF_CHECK{a11_ar0und_14e_w0rld}';
    flagValue.textContent = flag;
    flagContainer.classList.remove('hidden');
    if (typeof confetti === 'function') confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } });
}

document.addEventListener('copy', e => {
    if (flagContainer && !flagContainer.classList.contains('hidden')) {
        const sel = window.getSelection().toString();
        if (!sel || !sel.includes(flagValue.textContent)) e.preventDefault();
    }
});

document.addEventListener('contextmenu', e => {
    if (flagContainer && !flagContainer.classList.contains('hidden')) {
        e.preventDefault();
    }
});
