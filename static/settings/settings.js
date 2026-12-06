import Navbar from "../components/Navbar.js";

const page = document.createElement("main");
page.className = "settings-page";

const pageHeading = document.createElement("h1");
pageHeading.className = "settings-page-title";
pageHeading.textContent = "Settings";

const pageIntro = document.createElement("p");
pageIntro.className = "settings-page-intro";
pageIntro.textContent = "Manage your account and app preferences.";

const profileCard = document.createElement("section");
profileCard.className = "settings-profile-card";
profileCard.setAttribute("aria-label", "Your profile");

const profileAvatar = document.createElement("span");
profileAvatar.className = "settings-profile-avatar";
profileAvatar.textContent = "OA";
profileAvatar.setAttribute("aria-hidden", "true");

const profileDetails = document.createElement("div");
profileDetails.className = "settings-profile-details";

const profileLabel = document.createElement("p");
profileLabel.className = "settings-profile-label";
profileLabel.textContent = "YOUR PROFILE";

const profileName = document.createElement("p");
profileName.className = "settings-profile-name";
profileName.textContent = "Loading profile...";

profileDetails.append(profileLabel, profileName);
profileCard.append(profileAvatar, profileDetails);

function createSection(title) {
    const section = document.createElement("section");
    section.className = "settings-group";

    const heading = document.createElement("h2");
    heading.className = "settings-group-title";
    heading.textContent = title;

    const items = document.createElement("div");
    items.className = "settings-group-items";
    section.append(heading, items);
    page.appendChild(section);
    return items;
}

function createSettingsItem({ href, icon, title, description, destructive = false }) {
    const link = document.createElement("a");
    link.className = destructive
        ? "settings-item settings-item-destructive"
        : "settings-item";
    link.href = href;

    const iconElement = document.createElement("span");
    iconElement.className = "settings-item-icon";
    iconElement.textContent = icon;
    iconElement.setAttribute("aria-hidden", "true");

    const copy = document.createElement("span");
    copy.className = "settings-item-copy";

    const itemTitle = document.createElement("span");
    itemTitle.className = "settings-item-title";
    itemTitle.textContent = title;

    const itemDescription = document.createElement("span");
    itemDescription.className = "settings-item-description";
    itemDescription.textContent = description;
    copy.append(itemTitle, itemDescription);

    const chevron = document.createElement("span");
    chevron.className = "settings-item-chevron";
    chevron.textContent = "›";
    chevron.setAttribute("aria-hidden", "true");

    link.append(iconElement, copy, chevron);
    return link;
}

page.append(pageHeading, pageIntro, profileCard);

const accountItems = createSection("Account");
accountItems.appendChild(createSettingsItem({
    href: "/settings/account",
    icon: "@",
    title: "Account details",
    description: "View your email and account information",
}));

const appItems = createSection("App");
appItems.append(
    createSettingsItem({
        href: "/settings/notifications",
        icon: "!",
        title: "Notifications",
        description: "Manage your notification preferences",
    }),
    createSettingsItem({
        href: "/settings/about",
        icon: "i",
        title: "About",
        description: "Learn more about the app",
    }),
);

const logout = createSettingsItem({
    href: "/loggout",
    icon: "↪",
    title: "Log out",
    description: "Sign out of your account",
    destructive: true,
});
logout.classList.add("settings-logout");
page.appendChild(logout);

document.body.append(page, Navbar());

async function getName() {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/login";
        throw new Error("Please log in to view settings");
    }

    const response = await fetch("/getUserName", {
        headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem("token");
            window.location.href = "/login";
        }
        throw new Error(data.error || "Could not load profile");
    }
    if (!Array.isArray(data) || !data[0] || typeof data[0].name !== "string") {
        throw new Error("The profile response was invalid");
    }
    return data[0].name;
}

getName()
    .then((name) => {
        profileName.textContent = name;
    })
    .catch((error) => {
        profileName.textContent = error.message;
        profileName.classList.add("settings-profile-error");
        profileLabel.textContent = "PROFILE ERROR";
    });
