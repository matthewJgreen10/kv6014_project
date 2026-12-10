import Navbar from "../components/Navbar.js";
document.body.appendChild(Navbar());

const heading = document.createElement("h1");
heading.textContent = "Settings";
document.body.appendChild(heading);
function about(){
    location.href = "/settings/about";
}
function notifications(){
    location.href = "/settings/notifications";
}
function account(){
    location.href = "/settings/account";
}
function loggout(){
    location.href = "/loggout";
}

async function getName() {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/login";
        throw new Error("Please log in to view settings");
    }

    const response = await fetch('/getUserName', {
        headers: { "Authorization": "Bearer " + token }
    });
    const data = await response.json();
    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem("token");
            window.location.href = "/login";
        }
        throw new Error(data.error || "Could not load profile");
    }
    if (!Array.isArray(data) || !data[0]) {
        throw new Error("The profile response was invalid");
    }
    return data;
}

const userDisplay = document.createElement("div")
const userText = document.createElement("p")
const profileImage = document.createElement("img");
profileImage.src="static/image/placeholder.png"
profileImage.className = "userImage"
userText.className = "userText"
userText.textContent = "Loading profile..."
userDisplay.appendChild(profileImage)
userDisplay.appendChild(userText)
document.body.appendChild(userDisplay)
getName()
    .then((userData) => {
        userText.textContent = userData[0].name;
    })
    .catch((error) => {
        userText.textContent = error.message;
    });

const accountButton =document.createElement("div");
accountButton.className = "settingsButton"
accountButton.onclick = function(){account()};
const accountHeading = document.createElement("h2")
accountHeading.textContent = "account"
accountButton.appendChild(accountHeading)
const accountText = document.createElement("p")
accountText.textContent = "email and password"
accountButton.appendChild(accountText)
document.body.appendChild(accountButton);

const notificationsButton =document.createElement("div");
notificationsButton.className = "settingsButton"
notificationsButton.onclick = function(){notifications()};
const notificationsHeading = document.createElement("h2")
notificationsHeading.textContent = "notifications"
notificationsButton.appendChild(notificationsHeading)
const notificationsText = document.createElement("p")
notificationsText.textContent = "notifications settings"
notificationsButton.appendChild(notificationsText)
document.body.appendChild(notificationsButton);

const aboutButton =document.createElement("div");
aboutButton.className = "settingsButton"
aboutButton.onclick = function(){about()};
const aboutHeading = document.createElement("h2")
aboutHeading.textContent = "about"
aboutButton.appendChild(aboutHeading)
const aboutText = document.createElement("p")
aboutText.textContent = "Version & Help"
aboutButton.appendChild(aboutText)
document.body.appendChild(aboutButton);

const loggoutButton =document.createElement("div");
loggoutButton.className = "settingsButton"
loggoutButton.onclick = function(){loggout()};
const loggoutHeading = document.createElement("h2")
loggoutHeading.textContent = "log out"
loggoutButton.appendChild(loggoutHeading)
const loggoutText = document.createElement("p")
loggoutText.textContent = "exit"
loggoutButton.appendChild(loggoutText)
document.body.appendChild(loggoutButton);