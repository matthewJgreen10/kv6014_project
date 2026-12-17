function LoginPage() {
    var container = document.createElement("div");
    container.className = "container";

    container.innerHTML = `
        <div class="auth-box">
            <h1 class="auth-title">Login</h1>

            <div id="error-msg" class="alert alert-danger" style="display:none;"></div>

            <form id="loginForm">
                <div class="form-group">
                    <label for="email">Email Address</label>
                    <input type="email" class="form-control auth-input" id="email"
                        placeholder="Enter your email Address" required>
                </div>

                <div class="form-group">
                    <label for="password">Password</label>
                    <input type="password" class="form-control auth-input" id="password"
                        placeholder="Enter your password" required>
                </div>

                <button type="submit" class="btn btn-block auth-btn">Sign In</button>
            </form>

            <div class="auth-divider">
                <hr><span>or</span><hr>
            </div>

            <button class="btn btn-block auth-google-btn" id="googleBtn">
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                    width="20" height="20" alt="Google">
                Sign In With Google
            </button>

            <p class="text-center mt-3">
                <a href="/signup" class="auth-link">Create new account</a>
                · <a href="/forgot-password" class="auth-link">Forgot password?</a>
            </p>
        </div>
    `;

    return container;
}

// handle form submit
function handleLogin(e) {
    e.preventDefault();

    var email = document.getElementById("email").value;
    var password = document.getElementById("password").value;
    var errorDiv = document.getElementById("error-msg");
    errorDiv.style.display = "none";

    fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password })
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
        if (data.error) {
            errorDiv.textContent = data.error;
            errorDiv.style.display = "block";
        } else {
            // save token and redirect to home
            localStorage.setItem("token", data.token);
            window.location.href = "/home";
        }
    })
    .catch(function(err) {
        errorDiv.textContent = "Could not connect to server";
        errorDiv.style.display = "block";
    });
}

document.body.appendChild(LoginPage());
document.getElementById("loginForm").addEventListener("submit", handleLogin);

// google sign in using supabase js sdk
var sb = window.supabase.createClient(
    "https://rbbbhqucabdvshbiaqak.supabase.co",
    "sb_publishable_rYZHj50517aIWUApOsxkrQ_tdgTEzcL"
);

document.getElementById("googleBtn").addEventListener("click", function() {
    sb.auth.signInWithOAuth({
        provider: "google",
        options: {
            redirectTo: window.location.origin + "/auth/callback"
        }
    });
});
