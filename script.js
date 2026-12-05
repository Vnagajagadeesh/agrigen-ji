// ============================================
// AgriGenji AI - Frontend JavaScript (Prototype)
// ============================================

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=700&q=80";
const VIJAYAWADA_COORDS = { lat: 16.5062, lon: 80.6480 };

// --------------------------------------------
// SIDEBAR MENU & ACCESSIBILITY
// --------------------------------------------
const menuButton = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");

if (menuButton && sidebar) {
    menuButton.addEventListener("click", () => {
        const isOpen = sidebar.classList.toggle("open");
        menuButton.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && sidebar.classList.contains("open")) {
            sidebar.classList.remove("open");
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.focus();
        }
    });
}

const navItems = document.querySelectorAll(".nav-item");
navItems.forEach((item) => {
    item.addEventListener("click", function () {
        navItems.forEach((nav) => nav.classList.remove("active"));
        this.classList.add("active");
        if (sidebar && sidebar.classList.contains("open")) {
            sidebar.classList.remove("open");
            if (menuButton) menuButton.setAttribute("aria-expanded", "false");
        }
    });
});

// --------------------------------------------
// IMAGE UPLOAD (CLICK + DRAG & DROP + VALIDATION)
// --------------------------------------------
const imageInput = document.getElementById("imageInput");
const uploadArea = document.getElementById("uploadArea");
const preview = document.getElementById("preview");
const removeImage = document.getElementById("removeImage");
const imageNameEl = document.getElementById("imageName");
const imageSizeEl = document.getElementById("imageSize");
const uploadErrorEl = document.getElementById("uploadError");

function showUploadError(msg) {
    if (!uploadErrorEl) return;
    uploadErrorEl.textContent = msg;
    uploadErrorEl.style.display = msg ? "block" : "none";
}

function handleSelectedFile(file) {
    showUploadError("");
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
        showUploadError("Invalid file type. Please upload a JPG, PNG, or WebP image.");
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        showUploadError("Image size must be less than 10 MB.");
        return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        preview.src = event.target.result;
        imageNameEl.textContent = file.name;
        const sizeKb = Math.max(1, Math.round(file.size / 1024));
        imageSizeEl.textContent = `${sizeKb} KB ✓`;
        showNotification(`Loaded ${file.name} (${sizeKb} KB).`);
    };
    reader.onerror = () => {
        showUploadError("Could not read the selected image file.");
    };
    reader.readAsDataURL(file);
}

if (imageInput) {
    imageInput.addEventListener("change", function () {
        handleSelectedFile(this.files[0]);
    });
}

if (uploadArea) {
    uploadArea.addEventListener("dragover", (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = "#20ff72";
    });
    uploadArea.addEventListener("dragleave", () => {
        uploadArea.style.borderColor = "";
    });
    uploadArea.addEventListener("drop", (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = "";
        const file = e.dataTransfer?.files?.[0];
        handleSelectedFile(file);
    });
}

if (removeImage) {
    removeImage.addEventListener("click", () => {
        preview.src = DEFAULT_IMAGE;
        if (imageInput) imageInput.value = "";
        imageNameEl.textContent = "sample_leaf.jpg (default)";
        imageSizeEl.textContent = "Demo preview";
        showUploadError("");
    });
}

// --------------------------------------------
// RULE-BASED SYMPTOM ADVISORY (NO FAKE ML)
// --------------------------------------------
const SYMPTOM_RULES = {
    "rice:spindle_lesions": {
        title: "Possible Rice Leaf Blast",
        scientific: "Pyricularia oryzae (Rule Match)",
        notes: [
            "Spindle-shaped lesions with gray center match blast symptoms",
            "High humidity (>75%) increases fungal spread risk",
        ],
        actions: [
            "Remove and destroy heavily infected leaves",
            "Avoid excessive nitrogen fertilizer application",
            "Ensure proper field drainage",
            "Verify with a local agricultural officer before fungicide use",
        ],
    },
    "chilli:leaf_curl": {
        title: "Possible Chilli Leaf Curl / Thrips Stress",
        scientific: "Vector-borne / Pest Stress (Rule Match)",
        notes: [
            "Upward leaf curling and yellowing match sucking-pest or viral stress",
            "Inspect leaf undersides for thrips or mites",
        ],
        actions: [
            "Scout field for thrips/whiteflies using yellow sticky traps",
            "Isolate severely stunted plants early",
            "Consult local extension advisory for targeted control",
        ],
    },
    "cotton:white_spots": {
        title: "Possible Powdery Mildew",
        scientific: "Leveillula taurica (Rule Match)",
        notes: [
            "White powdery patches on leaves match powdery mildew signs",
            "Moderate temperatures and dry-humid transitions favor spread",
        ],
        actions: [
            "Improve airflow between rows where possible",
            "Avoid overhead irrigation late in the evening",
            "Confirm diagnosis with local agronomy center",
        ],
    },
    "rice:white_spots": {
        title: "Possible Bacterial Leaf Blight / Sheath Check",
        scientific: "Water-soaked / pale streaks (Rule Match)",
        notes: [
            "Pale or whitish leaf streaks can indicate bacterial or nutrient stress",
            "Standing water and wind-driven rain accelerate spread",
        ],
        actions: [
            "Drain excess standing water if field is waterlogged",
            "Avoid top-dressing high nitrogen during active lesion spread",
            "Consult local agronomy extension before applying bactericide",
        ],
    },
    "chilli:white_spots": {
        title: "Possible Powdery Mildew / Mite Stippling",
        scientific: "Fungal or sucking-pest pattern (Rule Match)",
        notes: [
            "White patches on lower/upper leaf surfaces suggest mildew or mite feeding",
            "Check leaf undersides with a hand lens",
        ],
        actions: [
            "Remove severely affected lower leaves to improve airflow",
            "Avoid late-evening overhead watering",
            "Confirm with local extension officer before spray selection",
        ],
    },
    healthy: {
        title: "No Stress Pattern Selected",
        scientific: "Baseline Monitoring",
        notes: [
            "Uniform green foliage selected",
            "Continue routine weekly scouting",
        ],
        actions: [
            "Maintain balanced irrigation and nutrient schedule",
            "Monitor 5-day weather window before foliar sprays",
        ],
    },
};

let latestWeather = { temperature: 29, humidity: 78, rainChance: 30, windSpeed: 8 };

function runRuleAdvisory() {
    const crop = document.getElementById("cropSelect")?.value || "rice";
    const symptom = document.getElementById("symptomSelect")?.value || "spindle_lesions";
    const key = symptom === "healthy" ? "healthy" : `${crop}:${symptom}`;
    const rule = SYMPTOM_RULES[key] || {
        title: `${crop.charAt(0).toUpperCase() + crop.slice(1)} — General Stress Check`,
        scientific: "Generic Rule Fallback (No ML Model)",
        notes: [
            `Selected symptom (${symptom.replace("_", " ")}) is outside specific ${crop} rule presets`,
            "Upload a clear close-up and consult local agronomy support",
        ],
        actions: [
            "Inspect multiple plants across the plot to check spread pattern",
            "Check soil moisture and recent weather stress",
        ],
    };

    const isHighRisk = symptom !== "healthy" && (latestWeather.humidity >= 75 || latestWeather.rainChance >= 50);
    const riskLabel = symptom === "healthy" ? "Low" : isHighRisk ? "High" : "Moderate";
    const riskPct = symptom === "healthy" ? "20%" : isHighRisk ? "80%" : "55%";

    document.getElementById("diagTitle").textContent = rule.title;
    document.getElementById("diagScientific").textContent = rule.scientific;
    document.getElementById("diagRisk").textContent = riskLabel;
    document.getElementById("diagRiskBar").style.width = riskPct;

    const notesEl = document.getElementById("diagNotes");
    notesEl.innerHTML = "";
    const h4 = document.createElement("h4");
    h4.textContent = "Matched Indicators";
    notesEl.appendChild(h4);
    rule.notes.forEach((n) => {
        const p = document.createElement("p");
        p.textContent = `✓ ${n}`;
        notesEl.appendChild(p);
    });
    const warn = document.createElement("p");
    warn.style.opacity = "0.75";
    warn.style.fontSize = "12px";
    warn.style.marginTop = "8px";
    warn.textContent = "⚠ Educational rule-based check only — not an ML diagnosis.";
    notesEl.appendChild(warn);

    const actionList = document.getElementById("actionList");
    actionList.innerHTML = "";
    const weatherTimingAdvice = (latestWeather.rainChance >= 40 || latestWeather.windSpeed >= 18)
        ? `Weather-aware timing: Delay foliar sprays (${Math.round(latestWeather.rainChance)}% rain chance, ${Math.round(latestWeather.windSpeed)} km/h wind)`
        : "Weather-aware timing: Morning window (6:00 AM - 9:00 AM) is favorable for treatment";
    [...rule.actions, weatherTimingAdvice].forEach((a) => {
        const li = document.createElement("li");
        li.textContent = `✓ ${a}`;
        actionList.appendChild(li);
    });

    showNotification(`Rule-based check updated: ${rule.title}`);
}

const analyzeButton = document.getElementById("analyzeBtn");
if (analyzeButton) {
    analyzeButton.addEventListener("click", runRuleAdvisory);
}

// --------------------------------------------
// LIVE WEATHER (OPEN-METEO WITH FALLBACK)
// --------------------------------------------
function weatherIconForCode(code) {
    if (code === 0) return { icon: "☀️", text: "Clear Sky" };
    if (code <= 3) return { icon: "🌤️", text: "Partly Cloudy" };
    if (code <= 48) return { icon: "🌫️", text: "Foggy" };
    if (code <= 67 || (code >= 80 && code <= 82)) return { icon: "🌧️", text: "Rainy" };
    if (code >= 95) return { icon: "⛈️", text: "Thunderstorm" };
    return { icon: "⛅", text: "Cloudy" };
}

function applyWeatherToDOM(current, daily, isFallback) {
    latestWeather = current;
    document.getElementById("weatherTemp").textContent = `${Math.round(current.temperature)}°C`;
    document.getElementById("weatherCondition").textContent = current.condition;
    document.getElementById("weatherIcon").textContent = current.icon;
    document.getElementById("weatherHumidity").textContent = `${Math.round(current.humidity)}%`;
    document.getElementById("weatherWind").textContent = `${Math.round(current.windSpeed)} km/h`;
    document.getElementById("weatherRain").textContent = `${Math.round(current.rainChance)}%`;
    document.getElementById("weatherFeels").textContent = `${Math.round(current.feelsLike)}°C`;

    document.getElementById("envTemp").textContent = `${Math.round(current.temperature)}°C`;
    document.getElementById("envHumidity").textContent = `${Math.round(current.humidity)}%`;
    document.getElementById("envRain").textContent = `${Math.round(current.rainChance)}%`;
    document.getElementById("envWind").textContent = `${Math.round(current.windSpeed)} km/h`;

    const badge = document.getElementById("weatherStatusBadge");
    const updated = document.getElementById("weatherUpdated");
    if (isFallback) {
        badge.textContent = "● Offline Fallback";
        updated.textContent = "Open-Meteo unavailable; showing sample fallback";
    } else {
        badge.textContent = "● Live (Open-Meteo)";
        updated.textContent = `Updated ${new Date().toLocaleTimeString()}`;
    }

    const suitable = current.rainChance < 40 && current.windSpeed < 18;
    const score = suitable ? Math.max(60, 100 - Math.round(current.rainChance * 0.6)) : Math.max(25, 60 - Math.round(current.rainChance * 0.5));
    document.getElementById("suitabilityScore").innerHTML = `${score}%<small>${suitable ? "Good" : "Caution"}</small>`;
    document.getElementById("suitabilityText").textContent = suitable
        ? "Low rain probability and manageable wind — suitable for morning spraying."
        : "Elevated rain or wind risk — delay foliar spraying until conditions settle.";
    document.getElementById("sprayBadge").textContent = suitable ? "✓ Favorable Window" : "⚠ Wait for Clear Window";
    document.getElementById("sprayNote").textContent = suitable
        ? "Calm morning conditions (6:00 AM - 9:00 AM) recommended."
        : "Check 5-day forecast for a drier morning window.";

    const forecastGrid = document.getElementById("forecastGrid");
    forecastGrid.innerHTML = "";
    daily.forEach((d) => {
        const card = document.createElement("div");
        card.className = "day";
        const risk = d.rainChance >= 60 ? "High" : d.rainChance >= 30 ? "Moderate" : "Low";
        const riskClass = risk === "High" ? "high" : risk === "Low" ? "low" : "";

        const iconEl = document.createElement("span");
        iconEl.textContent = d.icon;
        const labelEl = document.createElement("small");
        labelEl.textContent = d.label;
        const tempEl = document.createElement("strong");
        tempEl.textContent = `${Math.round(d.tempMax)}°C`;
        const barEl = document.createElement("div");
        barEl.className = "bar";
        const fillEl = document.createElement("span");
        fillEl.style.height = `${Math.max(10, Math.min(100, d.rainChance))}%`;
        barEl.appendChild(fillEl);
        const pctEl = document.createElement("b");
        pctEl.textContent = `${Math.round(d.rainChance)}%`;
        const riskEl = document.createElement("span");
        if (riskClass) riskEl.className = riskClass;
        riskEl.textContent = risk;

        card.append(iconEl, labelEl, tempEl, barEl, pctEl, riskEl);
        forecastGrid.appendChild(card);
    });
}

async function fetchWithRetry(url, retries = 1, timeoutMs = 8000) {
    let lastError = null;
    for (let attempt = 0; attempt <= retries; attempt++) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const res = await fetch(url, { signal: controller.signal });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return await res.json();
        } catch (err) {
            lastError = err;
            if (attempt < retries) {
                await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
            }
        } finally {
            clearTimeout(timer);
        }
    }
    throw lastError || new Error("Weather fetch failed");
}

async function loadWeather() {
    const badge = document.getElementById("weatherStatusBadge");
    if (badge) badge.textContent = "● Fetching...";
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${VIJAYAWADA_COORDS.lat}&longitude=${VIJAYAWADA_COORDS.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&daily=temperature_2m_max,precipitation_probability_max,weather_code&forecast_days=5&timezone=auto`;
    try {
        const data = await fetchWithRetry(url, 1, 8000);
        const c = data.current || {};
        const d = data.daily || {};
        const meta = weatherIconForCode(c.weather_code ?? 1);
        const rainToday = (d.precipitation_probability_max && d.precipitation_probability_max[0]) ?? 20;

        const current = {
            temperature: c.temperature_2m ?? 29,
            humidity: c.relative_humidity_2m ?? 70,
            feelsLike: c.apparent_temperature ?? c.temperature_2m ?? 30,
            windSpeed: c.wind_speed_10m ?? 8,
            rainChance: rainToday,
            icon: meta.icon,
            condition: meta.text,
        };

        const daily = (d.time || []).slice(0, 5).map((dateStr, idx) => {
            const m = weatherIconForCode(d.weather_code?.[idx] ?? 1);
            return {
                label: idx === 0 ? "Today" : dateStr.slice(5),
                tempMax: d.temperature_2m_max?.[idx] ?? 29,
                rainChance: d.precipitation_probability_max?.[idx] ?? 20,
                icon: m.icon,
            };
        });

        applyWeatherToDOM(current, daily, false);
    } catch {
        applyWeatherToDOM(
            { temperature: 29, humidity: 78, feelsLike: 31, windSpeed: 8, rainChance: 30, icon: "🌤️", condition: "Partly Cloudy" },
            [
                { label: "Today", tempMax: 29, rainChance: 30, icon: "☀️" },
                { label: "Day 2", tempMax: 28, rainChance: 15, icon: "☀️" },
                { label: "Day 3", tempMax: 28, rainChance: 65, icon: "🌧️" },
                { label: "Day 4", tempMax: 27, rainChance: 72, icon: "🌧️" },
                { label: "Day 5", tempMax: 27, rainChance: 40, icon: "🌤️" },
            ],
            true
        );
    }
}

const refreshBtn = document.getElementById("refreshWeatherBtn");
if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
        showNotification("Refreshing live weather from Open-Meteo...");
        loadWeather();
    });
}

// --------------------------------------------
// SEARCH & ACCESSIBLE TOAST
// --------------------------------------------
function showNotification(message) {
    const region = document.getElementById("toastRegion") || document.body;
    const notification = document.createElement("div");
    notification.innerText = message;
    notification.style.position = "fixed";
    notification.style.right = "25px";
    notification.style.bottom = "25px";
    notification.style.background = "#09271e";
    notification.style.color = "#ffffff";
    notification.style.border = "1px solid #20ff72";
    notification.style.padding = "15px 20px";
    notification.style.borderRadius = "10px";
    notification.style.zIndex = "9999";
    notification.style.boxShadow = "0 0 25px rgba(32,255,114,.2)";
    notification.style.fontSize = "13px";
    region.appendChild(notification);
    setTimeout(() => notification.remove(), 4000);
}

const searchInput = document.getElementById("searchInput");
if (searchInput) {
    searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            const q = searchInput.value.trim().toLowerCase();
            if (!q) return;
            if (q.includes("blast") || q.includes("rice")) {
                document.getElementById("cropSelect").value = "rice";
                document.getElementById("symptomSelect").value = "spindle_lesions";
                runRuleAdvisory();
            } else if (q.includes("curl") || q.includes("chilli")) {
                document.getElementById("cropSelect").value = "chilli";
                document.getElementById("symptomSelect").value = "leaf_curl";
                runRuleAdvisory();
            } else if (q.includes("cotton") || q.includes("powder")) {
                document.getElementById("cropSelect").value = "cotton";
                document.getElementById("symptomSelect").value = "white_spots";
                runRuleAdvisory();
            } else {
                showNotification(`No preset matched "${q}". Use the crop & symptom selectors above.`);
            }
            searchInput.value = "";
        }
    });
}

loadWeather();
runRuleAdvisory();
