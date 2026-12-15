function Navbar() {
  const navbar = document.createElement("nav");
  navbar.className = "navbar";
  navbar.setAttribute("aria-label", "Main navigation");

  const currentPath = window.location.pathname.replace(/\/+$/, "") || "/home";
  const activePath = currentPath.startsWith("/settings/") ? "/settings" : currentPath;
  const items = [
    { href: "/home", label: "Home", icon: "Home_Inactive.png" },
    { href: "/inventory", label: "Fridge", icon: "Fridge_Inactive.png" },
    { href: "/foodentry", label: "Add", icon: "Add_Food_Inactive.png", isAdd: true },
    { href: "/insight", label: "Insight", icon: "Insight_Inactive.png" },
    { href: "/settings", label: "Settings", icon: "Settings_Inactive.png" },
  ];

  const links = items.map((item) => {
    const link = document.createElement("a");
    link.href = item.href;
    link.className = item.isAdd ? "nav-link nav-add-link" : "nav-link";
    if (item.href === activePath) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }

    const iconWrap = document.createElement("span");
    iconWrap.className = "nav-icon-wrap";
    const image = document.createElement("img");
    image.src = `/static/image/${item.icon}`;
    image.alt = "";
    iconWrap.appendChild(image);

    const label = document.createElement("span");
    label.className = "nav-label";
    label.textContent = item.label;
    link.append(iconWrap, label);
    return link;
  });

  const navItems = document.createElement("div");
  navItems.className = "container-fluid nav-items";
  navItems.append(...links);
  navbar.appendChild(navItems);
  return navbar;
}

export default Navbar;
