// Minimalized game script: track clicks on countries, show counter, reveal obfuscated flag
// Note: this intentionally removes multiplayer and scoring UI. The globe remains for country clicks.

let countriesData = [];
const clicked = new Set();
let hoveredCountry = null;
let flashCountryName = null;

const clickedCountEl = document.getElementById('clickedCount');
const totalCountEl = document.getElementById('totalCount');
const flagContainer = document.getElementById('flagContainer');
const flagValue = document.getElementById('flagValue');
const instructionsEl = document.getElementById('instructions');

// Globe setup (keep globe rendering)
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

// Fetch world geojson and initialize polygon click tracking
fetch('https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson')
    .then(res => res.json())
    .then(data => {
        countriesData = data.features.filter(d => d.properties.name !== "Antarctica");
        totalCountEl.textContent = countriesData.length;

        globe.polygonsData(countriesData)
            .polygonCapColor(d =>
                // transient flash highlight > hover > default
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
        // still show the name briefly even if already clicked
        showClickedName(name);
        return;
    }

    clicked.add(name);
    clickedCountEl.textContent = clicked.size;
    // transient flash highlight for clicked country
    flashCountryName = name;
    globe.polygonsData(countriesData);

    // clear flash after short delay
    setTimeout(() => {
        flashCountryName = null;
        globe.polygonsData(countriesData);
    }, 700);

    // small POV zoom on click for feedback
    try {
        const coords = country.geometry.coordinates.flat(3);
        const lat = coords.filter((_, i) => i % 2 === 1).reduce((a, b) => a + b, 0) / (coords.length / 2);
        const lng = coords.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0) / (coords.length / 2);
        globe.pointOfView({ lat, lng, altitude: 1.2 }, 1200);
    } catch (e) { /* ignore POV errors */ }

    showClickedName(name);

    if (clicked.size === countriesData.length) {
        revealFlag();
    }
}

function showClickedName(name) {
    const prev = instructionsEl.textContent;
    instructionsEl.textContent = `Last clicked: ${name}`;
    // revert after a few seconds
    setTimeout(() => {
        // only revert if the user hasn't clicked something else in the meantime
        if (instructionsEl.textContent.startsWith('Last clicked:')) {
            instructionsEl.textContent = 'Click every country on the globe to unlock the flag.';
        }
    }, 3000);
}

// Obfuscated flag pieces (reversed and split). Replace the parts below with your real flag split similarly.
const _flagParts = [
    '}sei', 'rt', 'nuoc', '_lla', '_dek', 'cilc', '_uoy', '{FTC'
];

function revealFlag() {
    // Anti-tamper: quick check to make it slightly harder to call directly
    if (clicked.size !== countriesData.length) return;

    // assemble reversed flag, then reverse it to get actual flag
    const rev = _flagParts.join('');
    const flag = rev.split('').reverse().join('');

    // reveal in UI
    flagValue.textContent = flag;
    flagContainer.classList.remove('hidden');

    // small celebratory effect (confetti if available)
    if (typeof confetti === 'function') confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } });
}

// Basic anti-tamper: disable easy paste/selection on flag value
document.addEventListener('copy', e => {
    if (flagContainer && !flagContainer.classList.contains('hidden')) {
        // prevent copying unless user explicitly selects the flagValue
        const sel = window.getSelection().toString();
        if (!sel || !sel.includes(flagValue.textContent)) e.preventDefault();
    }
});

// Prevent trivial right-click save-as on the page as a minor deterrent (not security)
document.addEventListener('contextmenu', e => {
    if (flagContainer && !flagContainer.classList.contains('hidden')) {
        // allow context menu only when flag not shown
        e.preventDefault();
    }
});

// Note: client-side obfuscation is only a deterrent. For a robust-proof CTF gate, implement a server-side
// verification endpoint that returns the flag after verifying the user's progress (e.g., signed token).
