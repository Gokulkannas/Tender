import React, { useEffect, useRef } from "react";
import { Navigate, useNavigate } from "react-router-dom";

const IDLE_TIMEOUT = 2 * 60 * 60 * 1000; // 2 hours

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const navigate = useNavigate();
  const timerRef = useRef(null);

  //  Logout
  const logout = () => {
    localStorage.clear();
    navigate("/", { replace: true });
  };

  //  Reset idle timer
  const resetTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      logout();
    }, IDLE_TIMEOUT);
  };

  //  Track user activity
  useEffect(() => {
    if (!token) return;

    const events = [
      "mousemove",
      "mousedown",
      "keypress",
      "scroll",
      "touchstart",
    ];

    events.forEach((event) =>
      window.addEventListener(event, resetTimer)
    );

    resetTimer(); // start timer on mount

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((event) =>
        window.removeEventListener(event, resetTimer)
      );
    };
  }, [token]);

  // 1️⃣ Not logged in
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // 2️⃣ Role check
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/403" replace />;
  }

  // 3️⃣ Allowed
  return children;
};

export default ProtectedRoute;
