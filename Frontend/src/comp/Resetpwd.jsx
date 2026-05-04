import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Resetpwd = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [step, setStep] = useState(1); 
  const navigate = useNavigate();

  // Requests a one-time password from the server to verify the user's identity via email
  const handleSendOtp = async (e) => {
    e.preventDefault(); 
    setMsg("Sending OTP..."); 
    
    try {
      let res = await axios.get(`http://localhost:5000/sendotp/${email}`);
      
      if (res.data.msg === "OTP sent") {
        setStep(2); 
        setMsg("An OTP has been sent to your email.");
      } else {
        setMsg(res.data.msg || res.data.err);
      }
    } catch (err) {
      console.error(err);
      setMsg("Server error while sending OTP.");
    }
  };

  // Submits the OTP and new password to the server to finalize the account recovery
  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      let res = await axios.post("http://localhost:5000/resetpwd", {
        email,
        otp,
        password
      });

      if (res.data.msg === "Password reset successful") {
        setMsg("Password reset successfully! Redirecting to login...");
        
        // Triggers a delayed redirect to allow the user to read the success confirmation
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        setMsg(res.data.msg || res.data.err);
      }
    } catch (err) {
      console.error(err);
      setMsg("Server error while resetting password.");
    }
  };

  return (
    <div className="reset-container" style={{ maxWidth: "400px", margin: "50px auto", textAlign: "center" }}>
      <h2>Reset Password</h2>
      
      <p style={{ color: msg.includes("successfully") || msg.includes("sent to your email") ? "green" : "red", fontWeight: "bold" }}>
        {msg}
      </p>

      {step === 1 ? (
        <form onSubmit={handleSendOtp} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <input 
            type="email" 
            placeholder="Enter your registered email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            style={{ padding: "10px" }}
          />
          <button type="submit" style={{ padding: "10px", background: "#f39c12", color: "white", border: "none", cursor: "pointer", fontWeight: "bold" }}>
            Send OTP
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <input 
            type="email" 
            value={email} 
            disabled 
            style={{ padding: "10px", background: "#f0f0f0", color: "#888" }}
          />
          <input 
            type="text" 
            placeholder="Enter the 4-digit OTP" 
            value={otp} 
            onChange={(e) => setOtp(e.target.value)} 
            required 
            style={{ padding: "10px" }}
          />
          <input 
            type="password" 
            placeholder="Enter your new password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            style={{ padding: "10px" }}
          />
          <button type="submit" style={{ padding: "10px", background: "#2ecc71", color: "white", border: "none", cursor: "pointer", fontWeight: "bold" }}>
            Reset Password
          </button>
        </form>
      )}

      <div style={{ marginTop: "20px" }}>
        <p>Remember your password? <Link to="/login">Login here</Link></p>
      </div>
    </div>
  );
};

export default Resetpwd;