import { useContext, useState } from "react";
import { CgProfile } from "react-icons/cg";
import { HiLightBulb } from "react-icons/hi2";
import { FaList } from "react-icons/fa";
import { FiMoon, FiSun } from "react-icons/fi";
import { UserContext } from "../../context/UserProvider";
import { NavLink } from "react-router-dom";
import logo from "../../assets/Logo.png"
import { getStoredTheme, toggleTheme } from "../../utils/theme.js";
import "./Header.css";
function Header() {
  const { logout } = useContext(UserContext);
  const [theme, setTheme] = useState(getStoredTheme());
  return (
    <header>
      <nav className="navbar navbar-expand-lg bg-warning">
        <div className="container-fluid">
          <a className="navbar-brand fw-bold" href="#">
            <img src={logo} alt="logo" className="blink-logo" style={{height:"70px"}} />
            Grocery Point
          </a>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse " id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item d-flex align-items-center me-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark"
                  onClick={() => setTheme(toggleTheme())}
                  title="Toggle dark mode"
                  aria-label="Toggle dark mode"
                >
                  {theme === "dark" ? <FiSun /> : <FiMoon />}
                </button>
              </li>
              <li className="nav-item">
                <NavLink
                  className="nav-link fs-4 active"
                  aria-current="page"
                  to="/"
                >
                  <FaList />
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  className="nav-link fs-4 active"
                  aria-current="page"
                  to="/suggestions"
                >
                  <HiLightBulb />
                </NavLink>
              </li>

              <li className="nav-item dropdown">
                <a
                  className="nav-link fs-4"
                  href="#"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <CgProfile />
                </a>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li>
                    <NavLink
                      className="dropdown-item text-center 
                    text-decoration-none text-black"
                      to="/profile"
                    >
                      Profile
                    </NavLink>
                  </li>
                  <li>
                    <button
                      className="dropdown-item text-center text-danger"
                      onClick={logout}
                    >
                      Logout
                    </button>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}
export default Header;
