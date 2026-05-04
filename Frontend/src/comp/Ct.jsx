import { createContext, useState } from "react";
import Cookies from "js-cookie";

// Creates a global Context object to share data across the entire application
const Ct = createContext();

// Acts as a wrapper component that provides global state to all nested children
export const ContextProvider = ({ children }) => {
  
  // Initializes global state by checking for existing login cookies on app startup
  const [state, setState] = useState(() => {
    let info = Cookies.get("logininfo");
    
    if (info) {
      return JSON.parse(info);
    }
    
    return {}; 
  });

  // Updates the global state with new user information or session data
  const updstate = (data) => {
    setState(data);
  };

  // Renders the Provider and makes 'state' and 'updstate' accessible to the app
  return (
    <Ct.Provider value={{ state, updstate }}>
      {children}
    </Ct.Provider>
  );
};

export default Ct;