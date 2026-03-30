import React, { useEffect, useState } from "react";
import "../components/Topbar.css";
import { FaUserCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import config from "../constants/config";

const Topbar = () => {
  const [userName, setUserName] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fullName = localStorage.getItem("full_name");
    if (fullName) {
      setUserName(fullName);
      return;
    }

    const email = localStorage.getItem("email");
    if (!email) return;

    fetch(`${config.apiBaseURL}/api/auth/get-user-by-email/?email=${email}`)
      .then((res) => res.json())
      .then((data) => {
        setUserName(data.full_name);
        localStorage.setItem("full_name", data.full_name);
      })
      .catch((err) => console.log(err));
  }, []);

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token");
      await fetch(`${config.apiBaseURL}/api/auth/logout/`, {
        method: "POST",
        headers: { Authorization: `Token ${token}` },
      });
    } catch (err) {
      console.error(err);
    } finally {
      localStorage.clear();
      navigate("/");
    }
  };

  return (
    <>
      <div className="topbar-container">
        <div className="topbar-left">
          <img
            src="src/assets/T-favicon 1.svg"
            alt="favicon"
            width={40}
            height={40}
            className="topbar-logo"
          />
          <div className="topbar-title">Tender 360</div>
        </div>

        <div className="topbar-user">
          <div className="user-icon-wrapper">
            <FaUserCircle
              className="topbar-user-icon"
              onClick={() => setShowConfirm(true)}
            />
            <span className="logout-tooltip">Logout</span>
          </div>
          <span className="topbar-username">{userName || "User"}</span>
        </div>
      </div>

      {/* CONFIRM LOGOUT POPUP */}
      {showConfirm && (
        <div className="logout-overlay">
          <div className="logout-popup">
            <h3>Confirm Logout</h3>
            <p>Are you sure you want to logout?</p>

            <div className="logout-actions">
              <button className="btn-logout" onClick={handleLogout}>
                Logout
              </button>
              <button
                className="btn-cancel"
                onClick={() => setShowConfirm(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Topbar;
