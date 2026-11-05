import Navbar from "../components/Navbar.js";

const paragraph = document.createElement("p");
paragraph.textContent = "Hello, this is the inventory!";
document.body.appendChild(paragraph);

document.body.appendChild(Navbar());