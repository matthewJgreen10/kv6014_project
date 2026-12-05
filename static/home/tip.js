async function getTip() {
    const response = await fetch("/getTip");
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || "Could not load the daily tip");
    }
    if (typeof data.message !== "string" || !data.message.trim()) {
        throw new Error("The daily tip response did not contain a message");
    }
    return data.message;
}

async function tipItem() {
    const card = document.createElement("section");
    card.className = "tip";
    card.setAttribute("aria-label", "Tip of the day");

    const icon = document.createElement("div");
    icon.className = "tip-icon";
    const tipImage = document.createElement("img");
    tipImage.src = "/static/image/lightbulb.png";
    tipImage.alt = "";
    icon.appendChild(tipImage);

    const content = document.createElement("div");
    content.className = "tip-copy";
    const label = document.createElement("p");
    label.className = "tip-label";
    label.textContent = "TIP OF THE DAY";
    const message = document.createElement("p");
    message.className = "tip-message";
    message.setAttribute("role", "status");

    content.append(label, message);
    card.append(icon, content);

    try {
        message.textContent = await getTip();
    } catch (error) {
        console.error("Could not load the daily tip:", error);
        message.textContent = "The daily tip is temporarily unavailable.";
    }

    return card;
}

export default tipItem;
