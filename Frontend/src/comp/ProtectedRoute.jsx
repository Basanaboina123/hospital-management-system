import { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Ct from './Ct';
import Cookies from 'js-cookie';

const ProtectedRoute = ({ children, allowedRoles }) => {
  let obj = useContext(Ct);
  let navigate = useNavigate();
  
  // Verifies if an active session exists in either browser cookies or global context
  let info = Cookies.get("logininfo");
  let isLoggedIn = info || obj.state.token;
  
  // Extracts the user's assigned role from the stored session data
  let userRole = null;
  if (isLoggedIn) {
      let userinfo = info ? JSON.parse(info) : obj.state;
      userRole = userinfo.role;
  }

  // Validates if the user's role matches the permissions required for this specific route
  let isRoleAllowed = allowedRoles ? allowedRoles.includes(userRole) : true;

  // Handles unauthorized access by redirecting unauthenticated or restricted users
  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login", { replace: true });
    } else if (!isRoleAllowed) {
      navigate("/", { replace: true }); 
    }
  }, [isLoggedIn, isRoleAllowed, navigate]);

  // Grants access to the requested page only if authentication and role checks pass
  if (isLoggedIn && isRoleAllowed) {
    return children;
  }

  // Returns null to prevent rendering protected content while the redirect is processing
  return null; 
};

export default ProtectedRoute;