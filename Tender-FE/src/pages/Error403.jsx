import React from "react";
import { useNavigate } from "react-router-dom";
import "./Error.css";

const Error403 = () => {
  const navigate = useNavigate();

  return (
    <div className="error-page">
      <img src="er403.png"   alt="403 Forbidden" className="error-img" />

      <h1>403</h1>
      <h2>Access Denied</h2>

      <p>
        Sorry, you don’t have permission to access this page.
      </p>

      <button className="error-btn" onClick={() => navigate(-1)}>
        Go Back
      </button>
    </div>
  );
};

export default Error403;
