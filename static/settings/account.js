async function getEmail() {
    const response = await fetch('/getEmail');
    const data = await response.json();
    return data;
}

const heading = document.createElement("h1");
heading.textContent = "account";
document.body.appendChild(heading);

const emailLabel = document.createElement("h2");
emailLabel.textContent = "Email:";
document.body.appendChild(emailLabel);

const userData= await getEmail()
const emailText = document.createElement("p");
emailText.textContent = userData[0].email;
document.body.appendChild(emailText);
