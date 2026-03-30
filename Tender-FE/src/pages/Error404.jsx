import React from "react";
import { useNavigate } from "react-router-dom";
import "./Error.css";


const Error404 = () => {
  const navigate = useNavigate();

  return (
    <div className="error-page">
      <img src="er404.png" alt="404 Not Found" className="error-img" />

      <h1>404</h1>
      <h2>Page Not Found</h2>

      <p>
        The page you are looking for doesn’t exist or was moved.
      </p>

      <button className="error-btn" onClick={() => navigate(-1)}>
        Back to Home
      </button>
    </div>
  );
};

export default Error404;
