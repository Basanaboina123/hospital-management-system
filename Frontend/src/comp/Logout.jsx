import { useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import Ct from './Ct';

const Logout = () => {
  let navigate = useNavigate();
  let obj = useContext(Ct);

  // Clears the user session and redirects to the login page immediately upon mounting
  useEffect(() => {
    
    // Deletes the authentication cookie from the browser's storage
    Cookies.remove("logininfo");
    
    // Resets the global context state to an empty object to clear user data
    if (obj && obj.updstate) {
        obj.updstate({});
    }
    
    // Redirects to the login page and clears the navigation history for security
    navigate("/login", { replace: true });

  }, [navigate, obj]);

  // Returns null as this component only executes logic and has no visual interface
  return null; 
};

export default Logout;