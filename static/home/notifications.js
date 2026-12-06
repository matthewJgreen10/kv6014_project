import { daysUntilExpiry, getInventory } from "./expiryList.js";

function expiryLabel(daysLeft) {
  if (daysLeft < 0) {
    const daysAgo = Math.abs(daysLeft);
    return `Expired ${daysAgo} day${daysAgo === 1 ? "" : "s"} ago`;
  }
  if (daysLeft === 0) return "Expires today";
  if (daysLeft === 1) return "Expires tomorrow";
  return `Expires in ${daysLeft} days`;
}

function initNotifications(button) {
  const widget = button?.parentElement;
  if (!widget) return;

  button.replaceChildren();
  const icon = document.createElement("img");
  icon.src = "/static/image/lightbulb.png";
  icon.alt = "";
  icon.className = "notification-button-icon";
  button.appendChild(icon);
  const panel = document.createElement("section");
  panel.className = "notification-panel";
  panel.id = "home-notifications-panel";
  panel.hidden = true;
  panel.setAttribute("aria-label", "Food expiry notifications");
  button.setAttribute("aria-controls", panel.id);

  const heading = document.createElement("h2");
  heading.className = "notification-panel-heading";
  heading.textContent = "Notifications";
  const status = document.createElement("p");
  status.className = "notification-panel-status";
  status.setAttribute("role", "status");
  const alertList = document.createElement("div");
  alertList.className = "notification-alert-list";
  panel.append(heading, status, alertList);
  widget.appendChild(panel);

  const badge = document.createElement("span");
  badge.className = "notification-count";
  badge.setAttribute("aria-hidden", "true");
  badge.hidden = true;
  button.appendChild(badge);

  async function loadNotifications() {
    status.textContent = "Checking your food...";
    alertList.replaceChildren();
    badge.hidden = true;
    try {
      const inventory = await getInventory();
      const alerts = inventory
        .map((item) => ({ item, daysLeft: daysUntilExpiry(item.expiry) }))
        .filter(({ daysLeft }) => daysLeft !== null && daysLeft >= -7 && daysLeft <= 3)
        .sort((first, second) => first.daysLeft - second.daysLeft);

      if (alerts.length === 0) {
        status.textContent = "You're all caught up. Nothing expires in the next 3 days.";
        button.setAttribute("aria-label", "Notifications, no food expiry alerts");
        return;
      }

      badge.textContent = alerts.length > 9 ? "9+" : String(alerts.length);
      badge.hidden = false;
      button.setAttribute(
        "aria-label",
        `Notifications, ${alerts.length} food expiry alert${alerts.length === 1 ? "" : "s"}`
      );
      status.textContent =
        `${alerts.length} item${alerts.length === 1 ? "" : "s"} need your attention.`;

      alerts.slice(0, 5).forEach(({ item, daysLeft }) => {
        const link = document.createElement("a");
        link.className = "notification-alert";
        link.href = "/inventory";
        const name = document.createElement("span");
        name.className = "notification-alert-name";
        name.textContent = item.name || item.text || "Food item";
        const expiry = document.createElement("span");
        expiry.className = `notification-alert-expiry${daysLeft <= 0 ? " urgent" : ""}`;
        expiry.textContent = expiryLabel(daysLeft);
        link.append(name, expiry);
        alertList.appendChild(link);
      });

      if (alerts.length > 5) {
        const more = document.createElement("a");
        more.className = "notification-alert-more";
        more.href = "/inventory";
        more.textContent = `View ${alerts.length - 5} more`;
        alertList.appendChild(more);
      }
    } catch (error) {
      status.textContent = `Could not load notifications: ${error.message}`;
    }
  }

  button.addEventListener("click", async () => {
    panel.hidden = !panel.hidden;
    button.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) {
      await loadNotifications();
    }
  });

  document.addEventListener("click", (event) => {
    if (!widget.contains(event.target) && !panel.hidden) {
      panel.hidden = true;
      button.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      panel.hidden = true;
      button.setAttribute("aria-expanded", "false");
      button.focus();
    }
  });
}

export default initNotifications;
