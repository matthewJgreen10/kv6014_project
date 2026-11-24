import Navbar from "../components/Navbar.js";
import tipItem from "./tip.js";
const paragraph = document.createElement("p");
paragraph.textContent = "Hello, I was added with JavaScript!";
document.body.appendChild(paragraph);

document.body.appendChild(await tipItem());

document.body.appendChild(Navbar());