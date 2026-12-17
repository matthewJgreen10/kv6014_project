function SignupPage() {
    var container = document.createElement("div");
    container.className = "container";

    container.innerHTML = `
        <div class="auth-box">
            <a href="/login" class="auth-back-btn">&larr;</a>

            <h1 class="auth-title">Create your account</h1>
            <p class="auth-subtitle">Track what's in your fridge and waste less food</p>

            <div id="error-msg" class="alert alert-danger" style="display:none;"></div>

            <form id="signupForm">
                <div class="form-group">
                    <label for="name">Name</label>
                    <input type="text" class="form-control auth-input" id="name"
                        placeholder="Enter your name" required>
                </div>

                <div class="form-group">
                    <label for="email">Email Adress</label>
                    <input type="email" class="form-control auth-input" id="email"
                        placeholder="Enter your email adress" required>
                </div>

                <div class="form-group">
                    <label for="password">Password</label>
                    <input type="password" class="form-control auth-input" id="password"
                        placeholder="Enter your password" required>
                </div>

                <button type="submit" class="btn btn-block auth-btn">Create account</button>
            </form>

            <button class="btn btn-block auth-google-btn" id="googleBtn">
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                    width="20" height="20" alt="Google">
                Continue with Google
            </button>

            <p class="text-center mt-3">
                Already have an account? <a href="/login" class="auth-link">Sign in</a>
            </p>
        </div>
    `;

    return container;
}

// handle signup form
function handleSignup(e) {
    e.preventDefault();

    var name = document.getElementById("name").value;
    var email = document.getElementById("email").value;
    var password = document.getElementById("password").value;
    var errorDiv = document.getElementById("error-msg");
    errorDiv.style.display = "none";

    fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name, email: email, password: password })
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
        if (data.error) {
            errorDiv.textContent = data.error;
            errorDiv.style.display = "block";
        } else {
            window.location.href = "/verify?email=" + encodeURIComponent(email);
        }
    })
    .catch(function(err) {
        errorDiv.textContent = "Could not connect to server";
        errorDiv.style.display = "block";
    });
}

document.body.appendChild(SignupPage());
document.getElementById("signupForm").addEventListener("submit", handleSignup);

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
