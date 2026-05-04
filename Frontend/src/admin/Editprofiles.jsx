import React, { useState } from 'react';
// Ensure these import paths match your actual folder structure!
import Editdoctor from '../doctor/Editdoctor'; 
import Editreceptionist from '../receptionist/Editreceptionist';

const EditProfiles = () => {
  // State to track which component is open. 
  // null = nothing open, 'doctor' = Editdoctor open, 'receptionist' = Editreceptionist open
  const [activeView, setActiveView] = useState(null);

  return (
  <div className="edit-profiles-container">
    <h2 className="page-title">Manage Profiles</h2>
    <p className="subtitle">Select a profile type to edit.</p>

    {/* ================= BUTTON CONTROLS ================= */}
    <div className="profile-toggle-group">
      <button 
        onClick={() => setActiveView('doctor')}
        className="toggle-btn doctor-toggle"
        style={{ background: activeView === 'doctor' ? "#2980b9" : "#3498db" }}
      >
        👨‍⚕️ Edit Doctor
      </button>

      <button 
        onClick={() => setActiveView('receptionist')}
        className="toggle-btn reception-toggle"
        style={{ background: activeView === 'receptionist' ? "#d35400" : "#e67e22" }}
      >
        🖥️ Edit Receptionist
      </button>
    </div>

    {/* ================= CONDITIONAL RENDERING ================= */}
    
    {activeView === 'doctor' && (
      <div className="edit-view-wrapper doctor-border">
        <button onClick={() => setActiveView(null)} className="close-view-btn">
          Close X
        </button>
        <Editdoctor />
      </div>
    )}

    {activeView === 'receptionist' && (
      <div className="edit-view-wrapper reception-border">
        <button onClick={() => setActiveView(null)} className="close-view-btn">
          Close X
        </button>
        <Editreceptionist />
      </div>
    )}
  </div>
);
};

export default EditProfiles;