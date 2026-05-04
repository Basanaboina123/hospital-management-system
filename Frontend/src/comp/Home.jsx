import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import Ct from './Ct';

const Home = () => {
  const obj = useContext(Ct);
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);

  // Syncs user session data from browser cookies or global context on component load
  useEffect(() => {
    let info = Cookies.get("logininfo");
    if (info) {
      setUserData(JSON.parse(info));
    } else if (obj.state && obj.state.token) {
      setUserData(obj.state);
    }
  }, [obj.state]);

  // Redirects the user to a specific dashboard route based on their account role
  const goToDashboard = () => {
    if (!userData) return;
    
    switch (userData.role) {
      case 'admin':
        navigate('/admindashboard');
        break;
      case 'receptionist':
        navigate('/bookappointment');
        break;
      case 'doctor':
        navigate('/viewdoctorappointments');
        break;
      case 'patient':
        navigate('/viewpatientappointment');
        break;
      default:
        navigate('/');
    }
  };

  return (
    <div className="home-container" style={{ textAlign: "center", padding: "50px 20px" }}>
      
      {/* Hero Section */}
      <div className="hero-section">
        <h1 style={{ fontSize: "3rem", color: "#2c3e50" }}>Welcome to Our Hospital Management System</h1>
        <p style={{ fontSize: "1.2rem", color: "#7f8c8d", maxWidth: "600px", margin: "20px auto" }}>
          Providing advanced healthcare solutions with a seamless scheduling and management experience for patients and medical staff.
        </p>
      </div>

      {/* Dynamic Action Buttons */}
      <div className="action-buttons" style={{ marginTop: "40px" }}>
        {userData ? (
          <div>
            <h3 style={{ color: "#27ae60" }}>Welcome back, {userData.name}!</h3>
            <p>You are logged in as a <strong>{userData.role}</strong>.</p>
            <button 
              onClick={goToDashboard} 
              style={{ padding: "10px 20px", fontSize: "1.1rem", cursor: "pointer", background: "#3498db", color: "white", border: "none", borderRadius: "5px" }}
            >
              Go to My Dashboard
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", justifyContent: "center", gap: "20px" }}>
            <Link to="/login">
              <button style={{ padding: "10px 20px", fontSize: "1.1rem", cursor: "pointer", background: "#3498db", color: "white", border: "none", borderRadius: "5px" }}>
                Login Portal
              </button>
            </Link>
            <Link to="/reg">
              <button style={{ padding: "10px 20px", fontSize: "1.1rem", cursor: "pointer", background: "#2ecc71", color: "white", border: "none", borderRadius: "5px" }}>
                New Patient Registration
              </button>
            </Link>
          </div>
        )}
      </div>

      {/* Feature Highlights */}
      <div className="features-grid" style={{ display: "flex", justifyContent: "center", gap: "30px", marginTop: "60px", flexWrap: "wrap" }}>
        <div className="feature-card" style={{ padding: "20px", border: "1px solid #ddd", borderRadius: "8px", width: "250px" }}>
          <h3>Easy Appointments</h3>
          <p>Book and manage your doctor visits completely online.</p>
        </div>
        <div className="feature-card" style={{ padding: "20px", border: "1px solid #ddd", borderRadius: "8px", width: "250px" }}>
          <h3>Digital Prescriptions</h3>
          <p>Access your medical history and prescriptions from anywhere.</p>
        </div>
        <div className="feature-card" style={{ padding: "20px", border: "1px solid #ddd", borderRadius: "8px", width: "250px" }}>
          <h3>Secure Records</h3>
          <p>Your data is safely encrypted and accessible only by authorized staff.</p>
        </div>
      </div>

    </div>
  );
};

export default Home;