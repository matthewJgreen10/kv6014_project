function Navbar(){
  const navbar = document.createElement("nav");

  navbar.className = "navbar";

  navbar.innerHTML = `
    <div class="container-fluid">
      <a href="/home" ><img src="static/image/Home_Inactive.png" alt="Home Page Icon"></a>
      <a href="/inventory"><img src="static/image/Fridge_Inactive.png" alt="Fridge Icon"></a>
      <a href="/foodentry"><img src="static/image/Add_Food_Inactive.png" alt="Add Food Icon"></a>
      <a href="/insight" ><img src="static/image/Insight_Inactive.png" alt="Insight Icon"></a>
      <a href="/settings" ><img src="static/image/Settings_Inactive.png" alt="Settings Icon"></a>
    </div>
    `;

    return navbar;
  }
export default Navbar;