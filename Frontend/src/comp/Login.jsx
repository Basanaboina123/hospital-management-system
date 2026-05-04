import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import Ct from './Ct'; 
import { Link } from 'react-router-dom';

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState("");
  
  let navigate = useNavigate();
  let obj = useContext(Ct);

  // Automatically redirects the user if a valid login session is found in cookies
  useEffect(() => {
      let info = Cookies.get("logininfo");
      if (info) {
          let parsed = JSON.parse(info);
          redirectUser(parsed.role);
      }
  }, []);

  // Determines the correct dashboard route based on the user's specific role
  const redirectUser = (role) => {
      if (role === 'admin') navigate("/admindashboard");
      else if (role === 'doctor') navigate("/viewdoctorappointments"); 
      else if (role === 'receptionist') navigate("/bookappointment");
      else if (role === 'patient') navigate("/viewpatientappointment");
      else navigate("/");
  };

  // Synchronizes the local state with the user's input in the form fields
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Authenticates credentials with the server and initializes the global session
  const handleSubmit = async (e) => {
    e.preventDefault(); 
    
    try {
      let res = await axios.post("http://localhost:5000/login", form);
      
      if (res.data.token) {
        let userInfo = {
          token: res.data.token,
          email: res.data.email,
          name: res.data.name,
          role: res.data.role
        };
        
        Cookies.set("logininfo", JSON.stringify(userInfo), { expires: 1 });
        obj.updstate(userInfo);
        redirectUser(res.data.role);
        
      } else {
        setMsg(res.data.msg); 
      }
    } catch (err) {
      console.error(err);
      setMsg("Error logging in. Please check your server connection.");
    }
  };

  return (
    <div className="login-container">
      <h2>System Login</h2>
      
      <p style={{ color: "red", fontWeight: "bold" }}>{msg}</p>
      
      <form onSubmit={handleSubmit}>
        <label>Email ID :</label>
        <input 
          type="email" 
          name="email" 
          placeholder="Enter your email" 
          onChange={handleChange} 
          required 
        />

        <label>Password :</label>
        <input 
          type="password" 
          name="password" 
          placeholder="Enter your password" 
          onChange={handleChange} 
          required 
        />

        <button type="submit">Login</button>
      </form>

      <Link to="/resetpwd" className='fp'>Forgot Password?</Link>
      <p className='create-one'>Don't have an account? <Link to="/reg">Create One</Link></p>   
    </div>
  );
};

export default Login;