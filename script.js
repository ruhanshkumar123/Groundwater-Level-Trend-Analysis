// Initialize map
var map = L.map('map').setView([22.9734, 78.6569], 5);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
}).addTo(map);

let chart;
let markers = [];
let globalData = [];
let selectedMarker = null;

// Update current city
function updateCurrentCity(city) {
    document.getElementById("currentCity").innerText = city;
}

// 🔥 RESET ALL MARKERS (FIX)
function resetAllMarkers() {
    markers.forEach(m => {
        m.setStyle({
            radius: 10,
            weight: 2
        });
    });
}

// Map click reset
map.on("click", function () {

    document.getElementById("cityInput").value = "";
    document.getElementById("yearInput").value = "";

    let card = document.getElementById("resultCard");

    resetAllMarkers();
    selectedMarker = null;

    card.style.opacity = "0";

    setTimeout(() => {
        card.classList.add("hidden");
        card.style.opacity = "1";
    }, 200);

    document.getElementById("chart").style.display = "block";

    // Reset status
    document.getElementById("result").innerText = "Click a location";
    document.getElementById("result").style.color = "black";

    updateCurrentCity("None");
});

// Color logic
function getColor(level) {
    if (level < 10) return "green";
    else if (level < 15) return "orange";
    else return "red";
}

// Load data
window.onload = function () {
    fetch("data.json")
    .then(res => res.json())
    .then(data => {
        globalData = data;
        processData(data);
        populateCities();
    })
    .catch(err => console.error("Error:", err));
};

// Process data
function processData(data) {

    markers.forEach(m => map.removeLayer(m));
    markers = [];

    let locationData = {};

    data.forEach(item => {
        if (!locationData[item.city]) {
            locationData[item.city] = {
                lat: item.lat,
                lng: item.lng,
                years: [],
                levels: []
            };
        }

        locationData[item.city].years.push(Number(item.year));
        locationData[item.city].levels.push(Number(item.level));
    });

    Object.values(locationData).forEach(d => {
        let combined = d.years.map((year, i) => ({
            year: year,
            level: d.levels[i]
        }));

        combined.sort((a, b) => a.year - b.year);

        d.years = combined.map(e => e.year);
        d.levels = combined.map(e => e.level);
    });

    Object.keys(locationData).forEach(name => {
        let d = locationData[name];

        let last = d.levels[d.levels.length - 1];

        let marker = L.circleMarker([d.lat, d.lng], {
            radius: 8,
            color: getColor(last),
            fillColor: getColor(last),
            fillOpacity: 0.6,
            weight: 2
        }).addTo(map);

        marker.on("click", () => {

            map.flyTo([d.lat, d.lng], 10, { duration: 1.5 });

            highlightMarker(marker);

            marker.openPopup();

            showChart(d.years, d.levels);
            checkTrend(d.levels);

            document.getElementById("chart").style.display = "block";
            document.getElementById("resultCard").classList.add("hidden");

            updateCurrentCity(name);
        });

        marker.bindPopup("<b>" + name + "</b>");

        markers.push(marker);
    });
}

// 🔥 FIXED highlight
function highlightMarker(marker) {

    resetAllMarkers();

    marker.setStyle({
        radius: 16,
        weight: 5
    });

    selectedMarker = marker;
}

// Graph
function showChart(labels, values) {
    const ctx = document.getElementById("chart").getContext("2d");

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Groundwater Level (m)",
                data: values,
                borderWidth: 3,
                tension: 0.4
            }]
        }
    });
}

// Trend
function checkTrend(values) {
    let first = values[0];
    let last = values[values.length - 1];

    let result = document.getElementById("result");

    let percent = ((last - first) / first) * 100;

    if (percent > 40) {
        result.innerText = `🔴 Critical Depletion (${percent.toFixed(1)}%)`;
        result.style.color = "darkred";
    } 
    else if (percent > 20) {
        result.innerText = `🟠 Moderate Depletion (${percent.toFixed(1)}%)`;
        result.style.color = "orange";
    } 
    else if (percent >= -10 && percent <= 10) {
        result.innerText = `🟡 Stable (${percent.toFixed(1)}%)`;
        result.style.color = "goldenrod";
    } 
    else {
        result.innerText = `🟢 Improving (${percent.toFixed(1)}%)`;
        result.style.color = "green";
    }
}

// Search
function searchData() {
    let city = document.getElementById("cityInput").value;
    let year = document.getElementById("yearInput").value;

    let filtered = globalData.filter(d => d.city.toLowerCase() === city);

    if (filtered.length === 0) {
        alert("City not found");
        return;
    }

    updateCurrentCity(filtered[0].city);
    zoomToCity(city);

    let card = document.getElementById("resultCard");
    let chartCanvas = document.getElementById("chart");

    if (year) {
        let record = filtered.find(d => d.year == year);

        if (!record) {
            card.innerHTML = "No data for that year";
        } else {
            card.innerHTML = `
                <h2>${record.city}</h2>
                <p>Year: ${record.year}</p>
                <h1 style="font-size:40px;">${record.level} m</h1>
            `;
        }

        card.classList.remove("hidden");
        chartCanvas.style.display = "none";
    } else {
        card.classList.add("hidden");
        chartCanvas.style.display = "block";

        let years = filtered.map(d => d.year);
        let levels = filtered.map(d => d.level);

        showChart(years, levels);
        checkTrend(levels);
    }
}

// Zoom + highlight
function zoomToCity(cityName) {

    let found = globalData.find(d => d.city.toLowerCase() === cityName);

    if (found) {
        map.flyTo([found.lat, found.lng], 10, { duration: 1.5 });

        markers.forEach(marker => {
            let latlng = marker.getLatLng();

            if (latlng.lat === found.lat && latlng.lng === found.lng) {
                highlightMarker(marker);
                marker.openPopup();
            }
        });
    }
}

// Dropdown
function populateCities() {
    let dropdown = document.getElementById("cityInput");

    dropdown.innerHTML = `<option value="">Select City</option>`;

    let cities = [...new Set(globalData.map(d => d.city))];

    cities.forEach(city => {
        let option = document.createElement("option");
        option.value = city.toLowerCase();
        option.textContent = city;
        dropdown.appendChild(option);
    });
}

// Reset button
function resetMapView() {

    map.flyTo([22.9734, 78.6569], 5, { duration: 1.5 });

    document.getElementById("cityInput").value = "";
    document.getElementById("yearInput").value = "";

    updateCurrentCity("None");

    document.getElementById("resultCard").classList.add("hidden");
    document.getElementById("chart").style.display = "block";

    document.getElementById("result").innerText = "Click a location";
    document.getElementById("result").style.color = "black";

    resetAllMarkers();
    selectedMarker = null;

    if (chart) chart.destroy();
}