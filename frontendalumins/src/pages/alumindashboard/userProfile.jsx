import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  User, Mail, Phone, Briefcase, MapPin, 
  GraduationCap, Building2, Linkedin, CheckCircle, ArrowLeft
} from "lucide-react";

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/v1/users/currentuser", {
        withCredentials: true
      });
      setUser(res.data.data);
    } catch (error) {
      console.error("Profile Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F7F9] flex flex-col items-center justify-center">
        <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-800 rounded-full animate-spin"></div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-3">Loading Profile</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F4F7F9] flex items-center justify-center">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">User Profile Not Found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7F9] font-sans text-slate-800 pb-20 selection:bg-blue-100">
      
      {/* HEADER SECTION */}
      <header className="bg-white border-b border-slate-200 py-5 px-6 lg:px-12 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          
          {/* BACK BUTTON */}
          <button 
            onClick={() => navigate(-1)}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-500 transition-colors shrink-0"
          >
            <ArrowLeft size={20} />
          </button>
          
          <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>

          <div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-none">Your Profile</h1>
            <p className="text-[10px] md:text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-1.5">View your personal and professional identity</p>
          </div>
          
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 lg:px-12 mt-8 flex flex-col lg:flex-row gap-8 items-start">
        
        {/* LEFT COLUMN: IDENTITY CARD */}
        <aside className="w-full lg:w-80 bg-white border border-slate-200 rounded-sm shadow-sm flex flex-col shrink-0 overflow-hidden">
          
          <div className="bg-slate-50 border-b border-slate-200 p-8 flex flex-col items-center text-center">
            <div className="w-32 h-32 rounded-sm bg-slate-100 border border-slate-300 mb-5 overflow-hidden flex items-center justify-center relative">
              {user.profileImage ? (
                <img src={`http://localhost:8000/${user.profileImage}`} alt="profile" className="w-full h-full object-cover" />
              ) : (
                <User size={48} className="text-slate-300" />
              )}
            </div>
            
            <h2 className="text-lg font-black text-slate-900 leading-tight">{user.fullName}</h2>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1.5">{user.role}</p>
            
            <div className="mt-4 inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-100 text-emerald-700 px-2.5 py-1 rounded-sm text-[9px] font-black uppercase tracking-[0.2em]">
              <CheckCircle size={10} /> Verified Alumni
            </div>
          </div>

          <div className="p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
              <Mail size={16} className="text-slate-400 shrink-0" />
              <span className="truncate">{user.email}</span>
            </div>
            
            <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
              <Phone size={16} className="text-slate-400 shrink-0" />
              <span>{user.phoneNumber || "Not provided"}</span>
            </div>

            {user.linkedinUrl && (
              <a href={user.linkedinUrl} target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 w-full bg-[#0A66C2] text-white py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-[#084e96] transition-colors shadow-sm">
                <Linkedin size={14} /> LinkedIn Profile
              </a>
            )}
          </div>
          
          <div className="p-4 bg-slate-50 border-t border-slate-100 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">
            Member since {new Date(user.createdAt).getFullYear()}
          </div>
        </aside>

        {/* RIGHT COLUMN: DETAILS VIEW */}
        <section className="flex-1 w-full flex flex-col gap-8">
          
          {/* PROFESSIONAL INFO */}
          <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <Briefcase size={14} className="text-slate-400" /> Professional Details
              </h3>
            </div>
            
            <div className="p-6 md:p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                
                <FieldGroup 
                  label="Full Name" 
                  value={user.fullName}
                />
                
                <FieldGroup 
                  label="Phone Number" 
                  value={user.phoneNumber}
                />

                <FieldGroup 
                  label="Current Company" 
                  value={user.currentCompany}
                  icon={<Building2 size={14} className="text-slate-400" />}
                />
                
                <FieldGroup 
                  label="Job Title" 
                  value={user.jobTitle}
                />

                <FieldGroup 
                  label="Current Location" 
                  value={user.location}
                  icon={<MapPin size={14} className="text-slate-400" />}
                />

              </div>
            </div>
          </div>

          {/* ACADEMIC INFO */}
          <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <GraduationCap size={14} className="text-slate-400" /> Academic Records
              </h3>
            </div>
            
            <div className="p-6 md:p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                
                <FieldGroup 
                  label="Department / Branch" 
                  value={user.department}
                />
                
                <FieldGroup 
                  label="Graduation Year" 
                  value={user.graduationYear}
                />

                <FieldGroup 
                  label="Enrollment Number" 
                  value={user.enrollmentNumber}
                />

              </div>
            </div>
          </div>

        </section>

      </main>
    </div>
  );
};

// --- Reusable Component for Form Fields (Read-Only) ---
const FieldGroup = ({ label, value, icon }) => {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] flex items-center gap-1.5">
        {icon} {label}
      </label>
      
      <div className="text-sm font-semibold text-slate-900 min-h-[38px] flex items-center border-b border-transparent">
        {value || <span className="text-slate-400 italic font-medium text-xs">Not specified</span>}
      </div>
    </div>
  );
};

export default Profile;