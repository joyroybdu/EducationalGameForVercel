import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { FiLogIn, FiLogOut, FiHome, FiUser, FiInfo } from "react-icons/fi";
import { logout } from "../../redux/authSlice";
import "../css/Navbar.css";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true); // Show/hide on scroll direction
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const lastScrollY = useRef(0);

  // Scroll listener to toggle small navbar and show/hide
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 50);

      if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/home");
  };

  return (
    <div
      className={`navbar sticky-top ${isScrolled ? "navbar-small" : ""} ${
        isVisible ? "navbar-visible" : "navbar-hidden"
      }`}
    >
      <header className="navbar-header">
       
        <div
          className="navbar-title"
          style={{
            opacity: isScrolled ? 0 : 1,
            transition: "opacity 0.3s ease",
            pointerEvents: isScrolled ? "none" : "auto",
          }}
        >
          <h1>
            Game<span className="highlight">House</span>
          </h1>
          <p>Learn With Fun</p>
        </div>

        {/* Desktop/Nav Links + Auth always visible */}
        <nav className="navbar-menu desktop-only">
          {[{ to: "/", icon: <FiHome size={20} />, label: "Home" },
            { to: "/about", icon: <FiInfo size={20} />, label: "About" },
            // { to: "/profile", icon: <FiUser size={20} />, label: "Profile" }
          ].map(
            ({ to, icon, label }) => (
              <Link key={label} to={to} className="nav-link" title={label}>
                <span className="icon">{icon}</span>
                <span className="link-text">{label}</span>
              </Link>
            )
          )}

          {/* <div className="auth-links">
            {user ? (
              <button className="btn btn-outline" onClick={handleLogout}>
                <FiLogOut size={18} /> Logout
              </button>
            ) : (
              <Link to="/auth" className="btn btn-outline">
                <FiLogIn size={18} /> Login
              </Link>
            )}
          </div> */}
        </nav>
      </header>
    </div>
  );
};

export default Navbar;
