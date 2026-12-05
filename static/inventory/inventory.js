import Navbar from "../components/Navbar.js";
import initList from "./inventoryList.js";

const heading = document.createElement("h1");
heading.textContent = "My Fridge";
document.body.appendChild(heading);

const toolbar = document.createElement("div");
toolbar.className = "fridge-toolbar";
toolbar.innerHTML = `
    <label class="fridge-search">
        <span aria-hidden="true">⌕</span>
        <input type="search" id="fridgeSearch" placeholder="Search your fridge" aria-label="Search your fridge">
    </label>
    <div class="fridge-tabs" role="tablist" aria-label="Storage location">
        <button class="active" type="button" data-location="All">All</button>
        <button type="button" data-location="Fridge">Fridge</button>
        <button type="button" data-location="Freezer">Freezer</button>
        <button type="button" data-location="Cupboard">Cupboard</button>
    </div>
`;
document.body.appendChild(toolbar);

async function inventoryRequest(url, options = {}) {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/login";
        throw new Error("Please log in to access your inventory");
    }

    const headers = {
        ...options.headers,
        "Authorization": "Bearer " + token
    };
    if (options.body) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(url, { ...options, headers });
    const data = await response.json();
    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem("token");
            window.location.href = "/login";
        }
        throw new Error(data.error || "Inventory request failed");
    }
    return data;
}

async function requestInventory() {
    const data = await inventoryRequest("/api/inventory");
    if (!Array.isArray(data)) {
        throw new Error("The inventory response was not a list");
    }
    return data;
}

async function consumeInventoryItem(id, reason) {
    return inventoryRequest(`/api/inventory/${id}/${reason}`, {
        method: "POST"
    });
}

async function editInventoryItem(id, updates) {
    return inventoryRequest(`/api/inventory/${id}`, {
        method: "PATCH",
        body: JSON.stringify(updates)
    });
}

function enableInventoryFilters(list) {
    const searchInput = document.getElementById("fridgeSearch");
    const filterButtons = Array.from(document.querySelectorAll(".fridge-tabs button"));
    let activeLocation = "All";

    function applyFilters() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        list.querySelectorAll(":scope > li").forEach((item) => {
            const matchesLocation =
                activeLocation === "All" || item.dataset.storage === activeLocation.toLowerCase();
            const matchesSearch = item.dataset.name.includes(searchTerm);
            item.hidden = !(matchesLocation && matchesSearch);
        });
    }

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activeLocation = button.dataset.location;
            filterButtons.forEach((option) => {
                const isActive = option === button;
                option.classList.toggle("active", isActive);
                option.setAttribute("aria-selected", String(isActive));
            });
            applyFilters();
        });
        button.setAttribute("aria-selected", String(button.dataset.location === activeLocation));
    });

    searchInput.addEventListener("input", applyFilters);
}

async function Inventory() {
    try {
        const inventory = await requestInventory();
        const list = initList(inventory, consumeInventoryItem, editInventoryItem);
        enableInventoryFilters(list);
    } catch (error) {
        const message = document.createElement("p");
        message.textContent = error.message;
        document.body.appendChild(message);
    }
}

Inventory();
document.body.appendChild(Navbar());
