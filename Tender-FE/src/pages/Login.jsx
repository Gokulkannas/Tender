import React, { useState } from "react";
import "./Login.css";
import { useNavigate } from "react-router-dom";
import config from "../constants/config";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState("");
  const [errors, setErrors] = useState({});
  const [showForgot, setShowForgot] = useState(false);
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [swap, setSwap] = useState(false); // 🔹 swap left-right

  const validateLogin = () => {
    let temp = {};
    if (!email) temp.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) temp.email = "Enter valid email";
    if (!password) temp.password = "Password is required";
    setErrors(temp);
    return Object.keys(temp).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setApiError("");
    if (!validateLogin()) return;

    try {
      const res = await fetch(`${config.apiBaseURL}/api/auth/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);

      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.user.role);
      localStorage.setItem("email", data.user.email);
      localStorage.setItem("full_name", data.user.full_name);

      navigate("/dashboard");
    } catch (err) {
      setApiError(err.message || "Login failed");
    }
  };

  const sendOtp = async () => {
    setApiError("");
    setLoading(true);
    try {
      const res = await fetch(
        `${config.apiBaseURL}/api/auth/forgot-password/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      setStep(2);
    } catch (err) {
      setApiError(err.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    setApiError("");
    setLoading(true);
    try {
      const res = await fetch(`${config.apiBaseURL}/api/auth/verify-otp/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otp.join("") }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      setStep(3);
    } catch (err) {
      setApiError(err.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    setApiError("");
    setLoading(true);
    try {
      const res = await fetch(`${config.apiBaseURL}/api/auth/reset-password/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          otp: otp.join(""),
          new_password: newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);

      alert("Password reset successful");
      setShowForgot(false);
      setStep(1);
      setOtp(["", "", "", ""]);
      setNewPassword("");
    } catch (err) {
      setApiError(err.message || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;
    const updated = [...otp];
    updated[index] = value;
    setOtp(updated);
    if (value && index < 3) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  return (
    <div className="login-page">
      {/* 🔹 BACKGROUND SLIDER */}
      <div className="bg-slider">
        <div className="slide slide1"></div>
        <div className="slide slide2"></div>
        <div className="slide slide3"></div>
        <div className="slide slide4"></div>
      </div>

      <div className="login-center">
        <div className={`login-card-container ${swap ? "swap" : ""}`}>
          {/* LEFT IMAGE */}
          <div className="left-image">
            <img
              src="https://png.pngtree.com/thumb_back/fh260/background/20241007/pngtree-judge-auction-and-real-estate-concept-law-hammer-house-model-taxes-image_16315390.jpg"
              alt="Auction"
            />
          </div>

          {/* RIGHT FORM (acts as login card itself) */}
          {/* RIGHT FORM */}
          <div className={`right-form ${swap ? "left-pos" : "right-pos"}`}>
            {!showForgot ? (
              <>
                <h2 className="login-heading">Login</h2>
                {apiError && <p className="error">{apiError}</p>}
                <form onSubmit={handleLogin} className="login-form">
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  {errors.email && <p className="error">{errors.email}</p>}

                  <div className="password-group">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <FontAwesomeIcon
                      icon={showPassword ? faEyeSlash : faEye}
                      className="eye-icon"
                      onClick={() => setShowPassword(!showPassword)}
                    />
                  </div>
                  {errors.password && (
                    <p className="error">{errors.password}</p>
                  )}

                  <span
                    className="forgot-link"
                    onClick={() => setShowForgot(true)}
                  >
                    Forgot password?
                  </span>

                  <button className="login-btn" type="submit">
                    Login
                  </button>
                </form>
              </>
            ) : (
              <>
                {/* Forgot Password Steps */}
                {step === 1 && (
                  <>
                    <h2 className="login-heading">Forget Password</h2>

                    <input
                      type="email"
                      placeholder="Registered Email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    <button
                      className="send-otp-btn"
                      onClick={sendOtp}
                      disabled={loading || !email}
                    >
                      {loading ? "Sending..." : "Send OTP"}
                    </button>
                  </>
                )}
                {step === 2 && (
                  <>
                    <p>Enter 4-digit OTP</p>
                    <div className="otp-box">
                      {otp.map((digit, i) => (
                        <input
                          key={i}
                          id={`otp-${i}`}
                          maxLength="1"
                          value={digit}
                          onChange={(e) => handleOtpChange(e.target.value, i)}
                        />
                      ))}
                    </div>
                    <button
                      className="verify-otp-btn"
                      onClick={verifyOtp}
                      disabled={loading || otp.includes("")}
                    >
                      Verify OTP
                    </button>
                  </>
                )}
                {step === 3 && (
                  <>
                    <input
                      type="password"
                      placeholder="New Password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <button
                      className="reset-password-btn"
                      onClick={resetPassword}
                      disabled={loading || !newPassword}
                    >
                      Reset Password
                    </button>
                  </>
                )}
                <button
                  className="logback-btn"
                  onClick={() => setShowForgot(false)}
                >
                  Back to Login
                </button>
              </>
            )}
          </div>

          {/* SWAP BUTTON */}
          <div className="swap-btn" onClick={() => setSwap(!swap)}>
            &#8646;
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
