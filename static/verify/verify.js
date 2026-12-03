function VerifyPage() {
    var container = document.createElement("div");
    container.className = "container";

    var params = new URLSearchParams(window.location.search);
    var email = params.get("email") || "";

    container.innerHTML = `
        <div class="auth-box">
            <a href="/signup" class="auth-back-btn">&larr;</a>

            <h1 class="auth-title">Verify your email</h1>
            <p class="auth-subtitle">We sent an 8-digit code to <strong>${email}</strong></p>

            <div id="error-msg" class="alert alert-danger" style="display:none;"></div>
            <div id="success-msg" class="alert alert-success" style="display:none;"></div>

            <form id="verifyForm">
                <div class="form-group">
                    <label for="otp">Enter code</label>
                    <input type="text" class="form-control auth-input" id="otp"
                        placeholder="8-digit code" maxlength="8" required
                        style="text-align:center; font-size:24px; letter-spacing:8px;">
                </div>

                <button type="submit" class="btn btn-block auth-btn">Verify</button>
            </form>

            <p class="text-center mt-3">
                Didn't get the code?
                <a href="#" class="auth-link" id="resendBtn">Resend</a>
            </p>
        </div>
    `;

    return container;
}

function handleVerify(e) {
    e.preventDefault();

    var params = new URLSearchParams(window.location.search);
    var email = params.get("email") || "";
    var otp = document.getElementById("otp").value.trim();
    var errorDiv = document.getElementById("error-msg");
    var successDiv = document.getElementById("success-msg");
    errorDiv.style.display = "none";
    successDiv.style.display = "none";

    if (otp.length !== 8) {
        errorDiv.textContent = "Please enter the 8-digit code";
        errorDiv.style.display = "block";
        return;
    }

    fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, token: otp })
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
        if (data.error) {
            errorDiv.textContent = data.error;
            errorDiv.style.display = "block";
        } else {
            if (data.token) {
                localStorage.setItem("token", data.token);
            }
            successDiv.textContent = "Email verified! Redirecting...";
            successDiv.style.display = "block";
            setTimeout(function() {
                window.location.href = "/onboarding1";
            }, 1500);
        }
    })
    .catch(function(err) {
        errorDiv.textContent = "Could not connect to server";
        errorDiv.style.display = "block";
    });
}


function handleResend(e) {
    e.preventDefault();

    var params = new URLSearchParams(window.location.search);
    var email = params.get("email") || "";
    var successDiv = document.getElementById("success-msg");
    var errorDiv = document.getElementById("error-msg");

    fetch("/api/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email })
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
        if (data.error) {
            errorDiv.textContent = data.error;
            errorDiv.style.display = "block";
        } else {
            successDiv.textContent = "New code sent! Check your email.";
            successDiv.style.display = "block";
        }
    })
    .catch(function(err) {
        errorDiv.textContent = "Could not resend code";
        errorDiv.style.display = "block";
    });
}

document.body.appendChild(VerifyPage());
document.getElementById("verifyForm").addEventListener("submit", handleVerify);
document.getElementById("resendBtn").addEventListener("click", handleResend);
