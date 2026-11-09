function Navbar(){
  const navbar = document.createElement("nav");

  navbar.className = "navbar";

  navbar.innerHTML = `
    <div class="container-fluid">
      <a href="/" ><img src="static/image/Home_Inactive.png" alt="Home Page Icon"></a>
      <a href="/inventory"><img src="static/image/Fridge_Inactive.png" alt="Home Page Icon"></a>
    </div>
    `;

    return navbar;
  }
export default Navbar;