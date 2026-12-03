// onboarding question 1
var selected = "";

function buildPage() {
    var box = document.createElement("div");
    box.className = "onboarding-box";

    box.innerHTML = `
        <div class="onboarding-top">
            <div></div>
            <a href="/home" class="onboarding-skip">Skip</a>
        </div>

        <div class="onboarding-progress">
            <div class="onboarding-bar" style="width: 33%"></div>
        </div>
        <p class="onboarding-step">Question 1 of 3</p>

        <h1 class="onboarding-title">Who do you usually shop for?</h1>
        <p class="onboarding-desc">We'll tailor portions and tips to your household</p>

        <div id="options">
            <button class="onboarding-option" onclick="pick(this)">Just me</button>
            <button class="onboarding-option" onclick="pick(this)">Me and a partner</button>
            <button class="onboarding-option" onclick="pick(this)">Family with children</button>
            <button class="onboarding-option" onclick="pick(this)">Housemates</button>
        </div>

        <button class="btn btn-block auth-btn onboarding-next" id="nextBtn" onclick="goNext()" disabled>Next</button>
    `;

    document.body.appendChild(box);
}

function pick(btn) {
    // remove active from all buttons
    var all = document.querySelectorAll(".onboarding-option");
    for (var i = 0; i < all.length; i++) {
        all[i].classList.remove("active");
    }
    btn.classList.add("active");
    selected = btn.textContent;
    document.getElementById("nextBtn").disabled = false;
}

function goNext() {
    if (selected) {
        // save answer to localStorage
        localStorage.setItem("onboarding_shop_for", selected);
        window.location.href = "/onboarding2";
    }
}

buildPage();
