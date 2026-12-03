let map;
let userLocation = { lat: 17.3850, lng: 78.4867 }; // default: Hyderabad
let userMarker = null;
let markers = {};
let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");

const IMG = {
    biryani: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400",
    pizza: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400",
    burger: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=400",
    coffee: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400",
    cafe: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400",
    indian: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400",
    south: "https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=400",
    chinese: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400",
    dessert: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400",
    snacks: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400",
    bbq: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=400",
    sandwich: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=400",
    default: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"
};

// r(name, rating, area, popular dishes, image category, lat, lng)
// lat/lng = null for chains with many outlets (use the "Find nearby" button instead)
const r = (name, rating, location, dishes, cat, lat = null, lng = null) =>
    ({ name, rating, location, dishes, image: IMG[cat] || IMG.default, lat, lng });

// 50 famous restaurants. Coordinates are approximate. Ratings are sample values - edit as you like.
const RESTAURANTS = [
    // Famous Hyderabad places (shown on the map)
    r("Paradise Biryani", 4.5, "Secunderabad", ["Chicken Biryani", "Mutton Biryani", "Kebab"], "biryani", 17.4417, 78.4873),
    r("Bawarchi", 4.3, "RTC X Roads", ["Biryani", "Tandoori", "Chicken Fry"], "biryani", 17.4062, 78.4966),
    r("Shah Ghouse Cafe", 4.2, "Tolichowki", ["Haleem", "Biryani", "Paya"], "biryani", 17.4010, 78.4130),
    r("Cafe Bahar", 4.2, "Basheerbagh", ["Biryani", "Haleem", "Kebab"], "biryani", 17.3993, 78.4745),
    r("Pista House", 4.3, "Shalibanda", ["Haleem", "Dry Fruit Sweets", "Biryani"], "indian", 17.3563, 78.4743),
    r("Hotel Shadab", 4.2, "Charminar", ["Biryani", "Nihari", "Kebab"], "biryani", 17.3603, 78.4738),
    r("Nimrah Cafe", 4.4, "Charminar", ["Irani Chai", "Osmania Biscuits", "Bun Maska"], "cafe", 17.3615, 78.4745),
    r("Karachi Bakery", 4.4, "Moazzam Jahi Market", ["Fruit Biscuits", "Cakes", "Cookies"], "dessert", 17.3866, 78.4745),
    r("Minerva Coffee Shop", 4.3, "Himayatnagar", ["Dosa", "Filter Coffee", "Meals"], "south", 17.4025, 78.4828),
    r("Rameshwaram Cafe", 4.5, "Madhapur", ["Ghee Podi Idli", "Dosa", "Filter Coffee"], "south", 17.4435, 78.3912),
    r("Chutneys", 4.3, "Banjara Hills", ["Idli", "Dosa", "Pesarattu"], "south", 17.4126, 78.4482),
    r("Ohri's", 4.2, "Banjara Hills", ["North Indian", "Chinese", "Buffet"], "indian", 17.4150, 78.4500),
    r("Santosh Dhaba", 4.2, "Jubilee Hills", ["Roti", "Dal", "Paneer"], "indian", 17.4313, 78.4119),
    r("Taj Mahal Hotel", 4.1, "Abids", ["Meals", "Biryani", "Sweets"], "indian", 17.3921, 78.4741),
    r("Ram Ki Bandi", 4.4, "Nampally", ["Dosa", "Idli", "Vada"], "south", 17.3925, 78.4690),
    r("Eat Street", 4.1, "Necklace Road", ["Street Food", "Burgers", "Chaat"], "burger", 17.4155, 78.4640),
    r("Almond House", 4.3, "Abids", ["Sweets", "Mithai", "Snacks"], "dessert", 17.3925, 78.4755),
    r("Barbeque Nation", 4.5, "Jubilee Hills", ["BBQ", "Grill", "Buffet"], "bbq", 17.4325, 78.4075),

    // Famous chains (outlets all over the city)
    r("Behrouz Biryani", 4.2, "Multiple outlets", ["Royal Biryani", "Kebab", "Phirni"], "biryani"),
    r("Biryani By Kilo", 4.1, "Multiple outlets", ["Handi Biryani", "Kebab", "Raita"], "biryani"),
    r("Domino's Pizza", 4.3, "Multiple outlets", ["Pizza", "Garlic Bread", "Pasta"], "pizza"),
    r("KFC", 4.2, "Multiple outlets", ["Fried Chicken", "Burger", "Wings"], "burger"),
    r("Pizza Hut", 4.1, "Multiple outlets", ["Pizza", "Pasta", "Fries"], "pizza"),
    r("Burger King", 4.0, "Multiple outlets", ["Whopper", "Fries", "Shake"], "burger"),
    r("McDonald's", 4.3, "Multiple outlets", ["Burger", "Fries", "McFlurry"], "burger"),
    r("Subway", 4.2, "Multiple outlets", ["Sandwich", "Wrap", "Salad"], "sandwich"),
    r("Starbucks", 4.6, "Multiple outlets", ["Coffee", "Latte", "Dessert"], "cafe"),
    r("Cafe Coffee Day", 4.1, "Multiple outlets", ["Coffee", "Cake", "Sandwich"], "coffee"),
    r("Barista", 4.0, "Multiple outlets", ["Coffee", "Snacks", "Cold Brew"], "coffee"),
    r("Haldiram's", 4.4, "Multiple outlets", ["Chaat", "Snacks", "Sweets"], "snacks"),
    r("Bikanervala", 4.2, "Multiple outlets", ["Chaat", "Sweets", "Thali"], "snacks"),
    r("Taco Bell", 4.1, "Multiple outlets", ["Tacos", "Burrito", "Nachos"], "burger"),
    r("Wow! Momo", 4.0, "Multiple outlets", ["Momos", "Thukpa", "Wraps"], "chinese"),
    r("Baskin Robbins", 4.3, "Multiple outlets", ["Ice Cream", "Sundae", "Shake"], "dessert"),
    r("Theobroma", 4.5, "Multiple outlets", ["Brownie", "Cakes", "Cookies"], "dessert"),
    r("Chaayos", 4.2, "Multiple outlets", ["Masala Chai", "Snacks", "Sandwich"], "coffee"),
    r("Sagar Ratna", 4.2, "Multiple outlets", ["Dosa", "Idli", "Thali"], "south"),
    r("Saravana Bhavan", 4.3, "Multiple outlets", ["Meals", "Dosa", "Filter Coffee"], "south"),
    r("A2B Adyar Ananda Bhavan", 4.2, "Multiple outlets", ["Meals", "Sweets", "Snacks"], "south"),
    r("Mainland China", 4.3, "Multiple outlets", ["Noodles", "Dimsum", "Manchurian"], "chinese"),
    r("Social", 4.3, "Multiple outlets", ["Pizza", "Cocktails", "Nachos"], "pizza"),
    r("Hard Rock Cafe", 4.2, "Multiple outlets", ["Burgers", "Nachos", "Steaks"], "burger"),
    r("La Pino'z Pizza", 4.0, "Multiple outlets", ["Pizza", "Garlic Bread", "Pasta"], "pizza"),
    r("Mad Over Donuts", 4.0, "Multiple outlets", ["Donuts", "Coffee", "Shakes"], "dessert"),
    r("Faasos", 4.0, "Multiple outlets", ["Wraps", "Rolls", "Biryani"], "sandwich"),
    r("Chai Point", 4.1, "Multiple outlets", ["Tea", "Snacks", "Sandwich"], "coffee"),
    r("Sweet Truth", 4.4, "Multiple outlets", ["Cakes", "Brownies", "Desserts"], "dessert"),
    r("Keventers", 4.2, "Multiple outlets", ["Milkshakes", "Ice Cream", "Sundae"], "dessert"),
    r("Cream Stone", 4.2, "Multiple outlets", ["Ice Cream", "Sundae", "Waffles"], "dessert"),
    r("Naturals Ice Cream", 4.5, "Multiple outlets", ["Tender Coconut", "Mango", "Sitaphal"], "dessert")
];

/* ---------- SAFETY ---------- */
function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
}

function setStatus(msg) {
    const el = document.getElementById("status");
    if (el) el.textContent = msg;
}

/* ---------- MAP (Leaflet + OpenStreetMap, no API key) ---------- */
function initMap() {
    map = L.map("map").setView([userLocation.lat, userLocation.lng], 12);

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // restaurant markers
    RESTAURANTS.forEach((p, i) => {
        if (p.lat === null) return;
        markers[i] = L.marker([p.lat, p.lng]).addTo(map)
            .bindPopup(`<b>${esc(p.name)}</b><br>${esc(p.location)}`);
    });

    render();

    if (!navigator.geolocation) {
        setStatus("Showing 50 famous restaurants.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        pos => {
            userLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            userMarker = L.circleMarker([userLocation.lat, userLocation.lng], {
                radius: 9, color: "#fff", weight: 3, fillColor: "#1a73e8", fillOpacity: 1
            }).addTo(map).bindPopup("📍 You are here");
            map.setView([userLocation.lat, userLocation.lng], 13);
            setStatus("Showing 50 famous restaurants. Blue dot = your location.");
            render();
        },
        () => setStatus("Showing 50 famous restaurants (location not shared)."),
        { timeout: 10000 }
    );
}

function distanceKm(lat1, lon1, lat2, lon2) {
    const R = 6371, rad = Math.PI / 180;
    const dLat = (lat2 - lat1) * rad, dLon = (lon2 - lon1) * rad;
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/* ---------- RENDER ---------- */
function render() {
    const q = document.getElementById("searchInput").value.toLowerCase().trim();

    const html = RESTAURANTS.map((p, i) => ({ p, i }))
        .filter(({ p }) => !q || (p.name + " " + p.location + " " + p.dishes.join(" ")).toLowerCase().includes(q))
        .map(({ p, i }) => {
            const isFav = favorites.includes(p.name);
            const dist = p.lat !== null
                ? `<p>📏 ${distanceKm(userLocation.lat, userLocation.lng, p.lat, p.lng).toFixed(1)} km from you</p>` : "";
            return `
            <div class="card" onclick="focusOnMap(${i})">
                <img loading="lazy" src="${esc(p.image)}" alt="${esc(p.name)}"
                     onerror="this.onerror=null;this.src='${IMG.default}'">
                <span class="fav" onclick="event.stopPropagation(); toggleFavorite(${i})">${isFav ? "❤️" : "🤍"}</span>
                <div class="card-content">
                    <h3>${esc(p.name)}</h3>
                    <p>⭐ ${p.rating}</p>
                    <p>📍 ${esc(p.location)}</p>
                    ${dist}
                    <p><b>Popular:</b> ${esc(p.dishes.join(", "))}</p>
                    <button class="dir" onclick="event.stopPropagation(); findNearby(${i})">Find nearby</button>
                    <button class="zomato" onclick="event.stopPropagation(); openZomato(${i})">Zomato</button>
                    <button class="swiggy" onclick="event.stopPropagation(); openSwiggy(${i})">Swiggy</button>
                </div>
            </div>`;
        }).join("");

    document.getElementById("list").innerHTML = html || "<p style='color:white'>No restaurants found.</p>";
    document.getElementById("loadMoreWrap").innerHTML = "";
    showFavorites();
}

function searchRestaurants() {
    render();
}

function focusOnMap(i) {
    if (markers[i]) {
        map.setView([RESTAURANTS[i].lat, RESTAURANTS[i].lng], 16);
        markers[i].openPopup();
        document.getElementById("map").scrollIntoView({ behavior: "smooth" });
    }
}

/* ---------- ACTIONS ---------- */
function findNearby(i) {
    const q = encodeURIComponent(RESTAURANTS[i].name + " restaurant near me");
    window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, "_blank");
}
function openZomato(i) {
    window.open(`https://www.zomato.com/search?q=${encodeURIComponent(RESTAURANTS[i].name)}`, "_blank");
}
function openSwiggy(i) {
    window.open(`https://www.swiggy.com/search?query=${encodeURIComponent(RESTAURANTS[i].name)}`, "_blank");
}

/* ---------- FAVORITES ---------- */
function toggleFavorite(i) {
    const name = RESTAURANTS[i].name;
    favorites = favorites.includes(name) ? favorites.filter(f => f !== name) : [...favorites, name];
    localStorage.setItem("favorites", JSON.stringify(favorites));
    render();
}
function showFavorites() {
    const el = document.getElementById("favorites");
    if (el) el.textContent = favorites.length ? "❤️ Favorites: " + favorites.join(", ") : "";
}

/* ---------- DARK MODE ---------- */
function toggleDark() {
    document.body.classList.toggle("dark");
}

/* ---------- CHATBOT ---------- */
function toggleChat() {
    const box = document.getElementById("chatBox");
    box.style.display = box.style.display === "flex" ? "none" : "flex";
}
function handleChat(e) {
    if (e.key === "Enter") sendMessage();
}
function sendMessage() {
    const input = document.getElementById("chatInput");
    const msg = input.value.trim();
    if (!msg) return;
    addMessage("You", msg);
    input.value = "";
    setTimeout(() => addMessage("Bot", getBotReply(msg)), 400);
}
function addMessage(sender, text) {
    const box = document.getElementById("chatMessages");
    const div = document.createElement("div");
    const b = document.createElement("b");
    b.textContent = sender + ": ";
    div.appendChild(b);
    div.appendChild(document.createTextNode(text));
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
}
function getBotReply(msg) {
    msg = msg.toLowerCase();

    if (/\b(hi|hello|hey)\b/.test(msg)) return "👋 Hello Foodie! What are you craving today?";
    if (msg.includes("best") || msg.includes("top")) {
        const top = [...RESTAURANTS].sort((a, b) => b.rating - a.rating).slice(0, 3).map(p => p.name).join(", ");
        return "⭐ Top rated: " + top;
    }
    if (msg.includes("cheap") || msg.includes("budget")) return "💰 Try Ram Ki Bandi, Minerva or Sagar Ratna — tasty & affordable!";
    if (msg.includes("location")) return "📍 Allow location access and the blue dot shows where you are.";

    // match a dish or restaurant name
    const words = msg.split(/\s+/).filter(w => w.length > 2);
    const matches = RESTAURANTS.filter(p => {
        const text = (p.name + " " + p.dishes.join(" ")).toLowerCase();
        return words.some(w => text.includes(w));
    }).slice(0, 3).map(p => p.name);

    if (matches.length) return "🍽 You could try: " + matches.join(", ");
    return "🤖 Try asking about biryani, pizza, burgers, coffee or desserts!";
}

/* ---------- START ---------- */
window.addEventListener("load", () => {
    initMap();
    const note = document.getElementById("thankNote");
    if (note) {
        setTimeout(() => note.classList.add("show"), 1000);
        setTimeout(() => note.classList.remove("show"), 6000);
    }
});
