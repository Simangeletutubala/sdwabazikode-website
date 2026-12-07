import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import companyLogo from "../assets/local/sdwabazikode-emblem.png";

const navigationLinks = [
  { name: "Home", path: "/" },
  { name: "About Us", path: "/about" },
  { name: "Transportation", path: "/transportation" },
  { name: "Security", path: "/security" },
  { name: "Tenders", path: "/tenders" },
  { name: "Contact", path: "/contact" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="container header-container">
        {/* Company Emblem */}
        <Link
          to="/"
          className="brand"
          aria-label="Sdwabazikode home"
          onClick={closeMenu}
        >
          <span className="brand-icon">
            <img src={companyLogo} alt="Sdwabazikode emblem" />
          </span>
        </Link>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
        >
          {menuOpen ? <X size={27} /> : <Menu size={27} />}
        </button>

        {/* Main Navigation */}
        <nav
          id="main-navigation"
          className={`main-navigation ${menuOpen ? "navigation-open" : ""}`}
          aria-label="Main navigation"
        >
          <div className="nav-links">
            {navigationLinks.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
                onClick={closeMenu}
              >
                {item.name}
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
