function Navbar(){
  const navbar = document.createElement("div");

  navbar.className = "navbar";

  navbar.innerHTML = `
        <a href="/" ><img src="static/image/Home_Inactive.png" alt="Home Page Icon"></a>
        <a href="/inventory">News</a>
    `;

    return navbar;
  }
export default Navbar;