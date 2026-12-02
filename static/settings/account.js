async function getEmail() {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/login";
        throw new Error("Please log in to view account settings");
    }

    const response = await fetch('/getEmail', {
        headers: { "Authorization": "Bearer " + token }
    });
    const data = await response.json();
    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem("token");
            window.location.href = "/login";
        }
        throw new Error(data.error || "Could not load account details");
    }
    if (!Array.isArray(data) || !data[0]) {
        throw new Error("The account response was invalid");
    }
    return data;
}

const heading = document.createElement("h1");
heading.textContent = "account";
document.body.appendChild(heading);

const emailLabel = document.createElement("h2");
emailLabel.textContent = "Email:";
document.body.appendChild(emailLabel);

const emailText = document.createElement("p");
emailText.textContent = "Loading account details...";
document.body.appendChild(emailText);
getEmail()
    .then((userData) => {
        emailText.textContent = userData[0].email;
    })
    .catch((error) => {
        emailText.textContent = error.message;
    });
