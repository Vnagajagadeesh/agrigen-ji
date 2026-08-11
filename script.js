// ============================================
// AgriGenji AI - Frontend JavaScript
// ============================================


// --------------------------------------------
// SIDEBAR MENU
// --------------------------------------------

const menuButton = document.querySelector(".menu-btn");
const sidebar = document.querySelector(".sidebar");

menuButton.addEventListener("click", () => {
    sidebar.classList.toggle("open");
});


// --------------------------------------------
// NAVIGATION ACTIVE STATE
// --------------------------------------------

const navItems = document.querySelectorAll(".nav-item");

navItems.forEach(item => {

    item.addEventListener("click", function(event) {

        event.preventDefault();

        navItems.forEach(nav => {
            nav.classList.remove("active");
        });

        this.classList.add("active");

    });

});


// --------------------------------------------
// IMAGE UPLOAD
// --------------------------------------------

const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const removeImage = document.getElementById("removeImage");

imageInput.addEventListener("change", function() {

    const file = this.files[0];

    if (!file) {
        return;
    }

    // Check image type

    if (!file.type.startsWith("image/")) {

        alert("Please upload a valid image.");

        return;
    }


    // Check file size

    if (file.size > 10 * 1024 * 1024) {

        alert("Image size must be less than 10MB.");

        return;
    }


    // Display uploaded image

    const reader = new FileReader();

    reader.onload = function(event) {

        preview.src = event.target.result;

    };

    reader.readAsDataURL(file);

});


// --------------------------------------------
// REMOVE IMAGE
// --------------------------------------------

removeImage.addEventListener("click", function() {

    preview.src =
        "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=700&q=80";

    imageInput.value = "";

});


// --------------------------------------------
// AI ANALYSIS BUTTON
// --------------------------------------------

const analyzeButton = document.getElementById("analyzeBtn");

analyzeButton.addEventListener("click", function() {

    analyzeButton.innerHTML = "⏳ Analyzing...";

    analyzeButton.disabled = true;


    // Simulate AI processing

    setTimeout(() => {

        analyzeButton.innerHTML = "✓ Analysis Complete";

        analyzeButton.disabled = false;

        showNotification(
            "AI diagnosis completed: Rice Leaf Blast detected with 92% confidence."
        );

    }, 2000);

});


// --------------------------------------------
// NOTIFICATION
// --------------------------------------------

function showNotification(message) {

    const notification = document.createElement("div");

    notification.innerText = message;

    notification.style.position = "fixed";
    notification.style.right = "25px";
    notification.style.bottom = "25px";

    notification.style.background = "#09271e";
    notification.style.color = "#ffffff";

    notification.style.border =
        "1px solid #20ff72";

    notification.style.padding = "15px 20px";

    notification.style.borderRadius = "10px";

    notification.style.zIndex = "9999";

    notification.style.boxShadow =
        "0 0 25px rgba(32,255,114,.2)";

    notification.style.fontSize = "13px";

    document.body.appendChild(notification);


    setTimeout(() => {

        notification.remove();

    }, 4000);

}


// --------------------------------------------
// SEARCH
// --------------------------------------------

const searchInput = document.querySelector(".search-box input");

searchInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {

        const question = searchInput.value.trim();

        if (!question) {
            return;
        }

        showNotification(
            "AI Assistant received: " + question
        );

        searchInput.value = "";

    }

});


// --------------------------------------------
// WEATHER DATA
// --------------------------------------------

const weatherData = {

    temperature: 29,

    humidity: 78,

    rainChance: 30,

    windSpeed: 8,

    condition: "Partly Cloudy"

};


// --------------------------------------------
// SIMULATED AI DIAGNOSIS
// --------------------------------------------

function runDiagnosis() {

    return {

        disease: "Rice Leaf Blast",

        scientificName: "Pyricularia oryzae",

        confidence: 92,

        risk: "High",

        symptoms: [

            "Spindle-shaped lesions",

            "Gray center with brown border",

            "Common in humid conditions",

            "Affects photosynthesis"

        ]

    };

}


// --------------------------------------------
// FUTURE API FUNCTION
// --------------------------------------------

async function analyzeCropWithAPI(imageFile) {

    /*
        Later, you can connect this function
        to your backend.

        Example:

        const formData = new FormData();

        formData.append("image", imageFile);

        const response = await fetch(
            "/api/analyze",
            {
                method: "POST",
                body: formData
            }
        );

        const result = await response.json();

        return result;
    */

    console.log("Image ready for AI API:", imageFile);

}


// --------------------------------------------
// MARKET PRICE SIMULATION
// --------------------------------------------

const marketPrices = {

    rice: 2183,

    chilli: 7850,

    cotton: 6620

};

console.log("AgriGenji AI loaded successfully.");

console.log("Weather:", weatherData);

console.log("Market:", marketPrices);