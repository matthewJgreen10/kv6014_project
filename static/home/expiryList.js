import expiriyListItem from "./expiryItem.js";

const millisecondsPerDay = 24 * 60 * 60 * 1000;

function daysUntilExpiry(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    if (!match) {
        return null;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const expiryTimestamp = Date.UTC(year, month - 1, day);
    const parsedDate = new Date(expiryTimestamp);
    if (
        parsedDate.getUTCFullYear() !== year ||
        parsedDate.getUTCMonth() !== month - 1 ||
        parsedDate.getUTCDate() !== day
    ) {
        return null;
    }

    const now = new Date();
    const todayTimestamp = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return (expiryTimestamp - todayTimestamp) / millisecondsPerDay;
}

async function getInventory() {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/login";
        return [];
    }

    const response = await fetch('/initialInventory', {
        headers: { "Authorization": "Bearer " + token }
    });
    const data = await response.json();
    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem("token");
            window.location.href = "/login";
            return [];
        }
        throw new Error(data.error || "Could not load inventory");
    }
    if (!Array.isArray(data)) {
        throw new Error("The inventory response was not a list");
    }
    return data;
}

async function initList() {
    var inventory = await getInventory()
    const expiriyContainer = document.createElement("div");
    const expiriytext = document.createElement("div");
    expiriytext.className = "row"
    expiriytext.innerHTML = `
        <div class="col"><h2>About to expire</h2></div>
        <div class="col"><p class="aboutExpiry">About to expire</p></div>
    `
    expiriyContainer.appendChild(expiriytext)
    const expiriyList = document.createElement("div");
    expiriyList.className = "row";
    expiriyList.id = "expiriy List";
    //iterates through each item in the inventory and creates a inventory item that it then ad
    // ds to the list
    const upcoming = inventory
        .map((item) => ({ item, daysLeft: daysUntilExpiry(item.expiry) }))
        .filter(({ daysLeft }) => daysLeft !== null && daysLeft >= 0)
        .sort((first, second) => first.daysLeft - second.daysLeft);

    if (upcoming.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "No upcoming expiry dates.";
        expiriyList.appendChild(emptyMessage);
    }
    upcoming.forEach(({ item, daysLeft }) => {
        expiriyList.appendChild(expiriyListItem(item.text, item.expiry, daysLeft));
    });
    expiriyContainer.appendChild(expiriyList);
    return expiriyContainer
    
}
export default initList
export { daysUntilExpiry, getInventory };