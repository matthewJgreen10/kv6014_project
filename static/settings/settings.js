import Navbar from "../components/Navbar.js";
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


const accountButton =document.createElement("div");
accountButton.className = "settingsButton"
accountButton.onclick = function(){account()};
const accountHeading = document.createElement("h2")
accountHeading.textContent = "account"
accountButton.appendChild(accountHeading)
const accountText = document.createElement("p")
accountText.textContent = "version and help"
accountButton.appendChild(accountText)
document.body.appendChild(accountButton);

const notificationsButton =document.createElement("div");
notificationsButton.className = "settingsButton"
notificationsButton.onclick = function(){notifications()};
const notificationsHeading = document.createElement("h2")
notificationsHeading.textContent = "notifications"
notificationsButton.appendChild(notificationsHeading)
const notificationsText = document.createElement("p")
notificationsText.textContent = "email and password"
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




document.body.appendChild(Navbar());