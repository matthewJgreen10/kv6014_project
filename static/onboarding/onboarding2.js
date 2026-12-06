// onboarding question 2
var selected = "";

function buildPage() {
    var box = document.createElement("div");
    box.className = "onboarding-box";

    box.innerHTML = `
        <div class="onboarding-top">
            <a href="/onboarding1" class="auth-back-btn">&larr;</a>
            <a href="/home" class="onboarding-skip">Skip</a>
        </div>

        <div class="onboarding-progress">
            <div class="onboarding-bar" style="width: 66%"></div>
        </div>
        <p class="onboarding-step">Question 2 of 3</p>

        <h1 class="onboarding-title">How often do you do a main shop?</h1>
        <p class="onboarding-desc">We'll remind you to use up before your next shop</p>

        <div id="options">
            <button class="onboarding-option" onclick="pick(this)">Everyday or most days</button>
            <button class="onboarding-option" onclick="pick(this)">Once or twice a week</button>
            <button class="onboarding-option" onclick="pick(this)">Every couple of weeks</button>
            <button class="onboarding-option" onclick="pick(this)">It varies</button>
        </div>

        <button class="btn btn-block auth-btn onboarding-next" id="nextBtn" onclick="goNext()" disabled>Next</button>
    `;

    document.body.appendChild(box);
}

function pick(btn) {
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
        localStorage.setItem("onboarding_shop_freq", selected);
        window.location.href = "/onboarding3";
    }
}

buildPage();
