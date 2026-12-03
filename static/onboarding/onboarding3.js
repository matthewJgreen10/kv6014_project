// onboarding question 3
var selected = [];

function buildPage() {
    var box = document.createElement("div");
    box.className = "onboarding-box";

    box.innerHTML = `
        <div class="onboarding-top">
            <a href="/onboarding2" class="auth-back-btn">&larr;</a>
            <a href="/home" class="onboarding-skip">Skip</a>
        </div>

        <div class="onboarding-progress">
            <div class="onboarding-bar" style="width: 100%"></div>
        </div>
        <p class="onboarding-step">Question 3 of 3</p>

        <h1 class="onboarding-title">What do you usually buy? <strong>(Select all that apply)</strong></h1>
        <p class="onboarding-desc">We'll suggest storage tips for what you buy</p>

        <div id="options">
            <button class="onboarding-option" onclick="toggle(this)">Fresh fruit and veg</button>
            <button class="onboarding-option" onclick="toggle(this)">Meat and fish</button>
            <button class="onboarding-option" onclick="toggle(this)">Dairy and eggs</button>
            <button class="onboarding-option" onclick="toggle(this)">Bread and bakery</button>
            <button class="onboarding-option" onclick="toggle(this)">Frozen</button>
            <button class="onboarding-option" onclick="toggle(this)">Tinned and dry goods</button>
        </div>

        <button class="btn btn-block auth-btn onboarding-next" id="nextBtn" onclick="goNext()" disabled>Next</button>
    `;

    document.body.appendChild(box);
}

function toggle(btn) {
    btn.classList.toggle("active");

    // rebuild selected list
    selected = [];
    var all = document.querySelectorAll(".onboarding-option.active");
    for (var i = 0; i < all.length; i++) {
        selected.push(all[i].textContent);
    }

    // enable next if at least one picked
    document.getElementById("nextBtn").disabled = selected.length === 0;
}

function goNext() {
    if (selected.length > 0) {
        localStorage.setItem("onboarding_buy", JSON.stringify(selected));
        window.location.href = "/home";
    }
}

buildPage();
