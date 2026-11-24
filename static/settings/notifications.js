function ToggleNotifications(){
    if (state < 1){
        state = 1
    } else {
        state = 0
    }
    
}

const heading = document.createElement("h1");
heading.textContent = "Notifications";
document.body.appendChild(heading);
const toggleContainer = document.createElement("div")
toggleContainer.innerHTML = `
<p> Toggle Notifications</p>
<label class="switch">
  <input type="checkbox" id="notification_slider">
  <span class="slider round"></span>
</label>
`
var state = 0
document.body.appendChild(toggleContainer)
const notification_slider = document.getElementById("notification_slider")
notification_slider.onclick = function(){ToggleNotifications()};