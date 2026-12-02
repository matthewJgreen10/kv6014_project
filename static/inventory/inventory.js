import Navbar from "../components/Navbar.js";
import initList from "./inventoryList.js";

const heading = document.createElement("h1");
heading.textContent = "My Fridge";
document.body.appendChild(heading);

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

async function Inventory() {
    try {
        const inventory = await requestInventory();
        initList(inventory, consumeInventoryItem, editInventoryItem);
    } catch (error) {
        const message = document.createElement("p");
        message.textContent = error.message;
        document.body.appendChild(message);
    }
}

Inventory();
document.body.appendChild(Navbar());
