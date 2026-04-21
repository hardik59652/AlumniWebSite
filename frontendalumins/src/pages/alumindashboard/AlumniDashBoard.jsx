import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  User, ChevronRight, Briefcase, Bell, Settings, MessageSquare, 
  Heart, Handshake, Users, Calendar, Search, 
  ChevronDown, LogOut, ShieldCheck, X, MapPin, Clock, Trophy
} from 'lucide-react';

const AlumniDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const dropdownRef = useRef(null);

  const [recentJobs, setRecentJobs] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [recentAlumni, setRecentAlumni] = useState([]);

  const fetchDashboardData = async () => {
    try {
      const userRes = await fetch("http://localhost:8000/api/v1/users/currentuser", {
        method: "GET",
        credentials: "include"   
      });
      const userData = await userRes.json();
      if (userData?.data) setUser(userData.data);

      const [jobsRes, eventsRes, alumniRes] = await Promise.allSettled([
        axios.get("http://localhost:8000/api/v1/jobopportunity/approved", { withCredentials: true }),
        axios.get("http://localhost:8000/api/v1/events/published", { withCredentials: true }),
        axios.get("http://localhost:8000/api/v1/users/", { withCredentials: true })
      ]);

      if (jobsRes.status === 'fulfilled' && jobsRes.value.data?.data) {
        setRecentJobs(jobsRes.value.data.data.slice(0, 3));
      }
      if (eventsRes.status === 'fulfilled' && eventsRes.value.data?.data) {
        setUpcomingEvents(eventsRes.value.data.data.slice(0, 3));
      }
      if (alumniRes.status === 'fulfilled' && alumniRes.value.data?.data) {
        setRecentAlumni(alumniRes.value.data.data.slice(0, 4));
      }

    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') fetchDashboardData();
    }, 15000);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      clearInterval(intervalId);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:8000/api/v1/users/logout", {}, { withCredentials: true });
    } catch (error) {}
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F7F9]">
        <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-800 rounded-full animate-spin"></div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-3">Loading Dashboard</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7F9] font-sans text-slate-800 pb-20 selection:bg-slate-200">
      
      {/* HEADER SECTION */}
      <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-50 px-6 lg:px-12 shadow-sm">
        <div className="max-w-[1440px] mx-auto h-full flex items-center justify-between">
          
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-8 h-8 bg-slate-900 rounded-sm flex items-center justify-center">
              <span className="text-white font-black text-[10px] tracking-widest uppercase">VGEC</span>
            </div>
            <h1 className="text-sm font-black tracking-widest text-slate-900 uppercase hidden sm:block">Alumni Portal</h1>
          </div>

          <div className="flex items-center gap-2 md:gap-5">
            
            <div className="relative flex items-center">
              <AnimatePresence>
                {isSearchActive && (
                  <motion.input
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 240, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    type="text"
                    placeholder="Search records..."
                    className="h-9 pl-3 pr-10 bg-slate-50 border border-slate-200 rounded-sm text-xs font-medium focus:border-slate-400 focus:ring-0 outline-none placeholder:text-slate-400"
                    autoFocus
                  />
                )}
              </AnimatePresence>
              <button 
                onClick={() => setIsSearchActive(!isSearchActive)}
                className="p-2 text-slate-500 hover:text-slate-900 transition-colors"
              >
                {isSearchActive ? <X size={16} /> : <Search size={16} />}
              </button>
            </div>

            <button 
              onClick={() => navigate('/notifications')}
              className="p-2 text-slate-500 hover:text-slate-900 transition-colors relative"
            >
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-600 rounded-full ring-2 ring-white"></span>
            </button>

            <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block"></div>

            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center gap-3 p-1 pl-2 hover:bg-slate-50 rounded-sm border border-transparent hover:border-slate-200 transition-all"
              >
                <div className="text-right hidden md:block">
                  <p className="text-xs font-bold text-slate-900 leading-tight">{user?.fullName?.split(" ")[0]}</p>
                  <p className="text-[9px] font-black text-slate-500 mt-1 uppercase tracking-widest">Member</p>
                </div>
                
                <div className="w-8 h-8 rounded-sm bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
                  {user?.profileImage ? (
                    <img src={`http://localhost:8000/${user.profileImage}`} alt="profile" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs font-black text-slate-500 uppercase">{user?.fullName?.charAt(0) || <User size={14}/>}</span>
                  )}
                </div>
                <ChevronDown size={14} className={`text-slate-400 transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isProfileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    transition={{ duration: 0.1 }}
                    className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-sm shadow-xl overflow-hidden py-1 z-50"
                  >
                    <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
                      <p className="text-xs font-black text-slate-900 truncate">{user?.fullName}</p>
                      <p className="text-[10px] font-bold text-slate-500 truncate mt-0.5">{user?.email}</p>
                    </div>

                    <div className="py-2">
                      <DropdownLink icon={<User size={14}/>} label="Personal Profile" onClick={() => navigate('/profile')} />
                      
                      <div className="h-px bg-slate-100 my-2 mx-4"></div>
                      <p className="px-5 py-1.5 text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Workspace</p>
                      <DropdownLink icon={<Briefcase size={14}/>} label="My Posted Jobs" onClick={() => navigate('/my-posted-jobs')} />
                      <DropdownLink icon={<MessageSquare size={14}/>} label="My Applications" onClick={() => navigate('/my-applications')} />
                      <DropdownLink icon={<Calendar size={14}/>} label="My Events" onClick={() => navigate('/dashboard/events')} />
                      
                      {/* ADDED MY ACHIEVEMENTS HERE */}
                      <DropdownLink icon={<Trophy size={14}/>} label="My Achievements" onClick={() => navigate('/my-achievements')} />

                      <div className="h-px bg-slate-100 my-2 mx-4"></div>
                      <p className="px-5 py-1.5 text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Community</p>
                      <DropdownLink icon={<Heart size={14}/>} label="My Donations" onClick={() => navigate('/my-donation')} />
                      <DropdownLink icon={<Handshake size={14}/>} label="Mentorship" onClick={() => navigate('/my-mentor')} />
                      <DropdownLink icon={<Users size={14}/>} label="Volunteership" onClick={() => navigate('/my-volunteer')} />
                    </div>

                    <div className="pt-2 border-t border-slate-100 bg-slate-50/50">
                      <DropdownLink icon={<Settings size={14}/>} label="Account Settings" onClick={() => navigate('/edit-profile')} />
                      <button 
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-5 py-3 text-[11px] font-black uppercase tracking-widest text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="max-w-[1440px] mx-auto px-6 lg:px-12 mt-8 space-y-10">
        
        {/* FORMAL WELCOME BANNER */}
        <div className="bg-white border border-slate-200 rounded-sm p-8 md:p-12 shadow-sm flex flex-col md:flex-row gap-10 items-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-2 h-full bg-slate-900"></div>
          
          <div className="w-24 h-24 md:w-28 md:h-28 rounded-sm bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
            {user?.profileImage ? (
              <img src={`http://localhost:8000/${user.profileImage}`} alt="profile" className="w-full h-full object-cover" />
            ) : (
              <span className="text-4xl font-black text-slate-300 uppercase">{user?.fullName?.charAt(0)}</span>
            )}
          </div>
          
          <div className="text-center md:text-left flex-1">
            <h2 className="text-2xl lg:text-3xl font-black text-slate-900 flex items-center justify-center md:justify-start gap-3 mb-2 tracking-tight">
              Welcome back, {user?.fullName?.split(" ")[0]}
              <ShieldCheck size={24} className="text-slate-700" />
            </h2>
            <p className="text-sm text-slate-500 font-medium max-w-2xl leading-relaxed">
              Access your professional network, explore career opportunities, and stay updated with institutional events through your centralized dashboard.
            </p>
            
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-6">
              <div className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-sm text-[10px] font-black uppercase tracking-widest text-slate-600">
                Class of {user?.graduationYear || "N/A"}
              </div>
              <div className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-sm text-[10px] font-black uppercase tracking-widest text-slate-600">
                {user?.department || "Academic Department"}
              </div>
            </div>
          </div>
        </div>

        {/* INSIGHTS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <InsightCard title="Job Applications" val="Active" color="text-slate-900" onClick={() => navigate('/my-applications')} />
          <InsightCard title="Upcoming Events" val="Schedule" color="text-slate-900" onClick={() => navigate('/dashboard/events')} />
          <InsightCard title="Mentorship" val="Manage" color="text-slate-900" onClick={() => navigate('/my-mentor')} />
        </div>

        {/* LIVE DATA GRIDS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* COLUMN 1: RECENT JOBS */}
          <div className="bg-white border border-slate-200 rounded-sm shadow-sm flex flex-col min-h-[400px]">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h2 className="text-[10px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <Briefcase size={14} className="text-slate-400" /> Job Opportunities
              </h2>
              <button onClick={() => navigate('/opportunities')} className="text-[9px] font-black text-slate-600 uppercase tracking-widest hover:text-slate-900 hover:underline">View All</button>
            </div>
            <div className="p-4 flex-1 flex flex-col gap-3">
              {recentJobs.length > 0 ? recentJobs.map(job => (
                <div key={job._id} className="border border-slate-100 p-4 rounded-sm hover:border-slate-300 transition-colors group cursor-pointer" onClick={() => navigate(`/apply/${job._id}`)}>
                  <div className="flex items-start gap-3 mb-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 leading-tight group-hover:text-slate-600 transition-colors">{job.title}</h3>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider mt-1">{job.companyName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    <span className="flex items-center gap-1"><MapPin size={10}/> {job.location}</span>
                    <span className="flex items-center gap-1"><Clock size={10}/> {job.type}</span>
                  </div>
                </div>
              )) : (
                <EmptyState icon={<Briefcase size={24}/>} message="No active jobs" />
              )}
            </div>
          </div>

          {/* COLUMN 2: UPCOMING EVENTS */}
          <div className="bg-white border border-slate-200 rounded-sm shadow-sm flex flex-col min-h-[400px]">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h2 className="text-[10px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <Calendar size={14} className="text-slate-400" /> Upcoming Events
              </h2>
              <button onClick={() => navigate('/events')} className="text-[9px] font-black text-slate-600 uppercase tracking-widest hover:text-slate-900 hover:underline">Calendar</button>
            </div>
            <div className="p-4 flex-1 flex flex-col gap-3">
              {upcomingEvents.length > 0 ? upcomingEvents.map(event => (
                <div key={event._id} className="border border-slate-100 p-4 rounded-sm hover:border-slate-300 transition-colors flex gap-4 items-center">
                  <div className="w-12 h-12 bg-slate-50 border border-slate-200 rounded-sm flex flex-col items-center justify-center shrink-0">
                    <span className="text-[8px] font-black uppercase text-slate-500 tracking-widest">
                      {new Date(event.eventDate).toLocaleString('default', { month: 'short' })}
                    </span>
                    <span className="text-lg font-black text-slate-900 leading-none">
                      {new Date(event.eventDate).getDate()}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 leading-tight mb-1 truncate max-w-[180px]">{event.title}</h3>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <Clock size={10}/> {event.time}
                    </p>
                  </div>
                </div>
              )) : (
                <EmptyState icon={<Calendar size={24}/>} message="No upcoming events" />
              )}
            </div>
          </div>

          {/* COLUMN 3: ALUMNI DIRECTORY */}
          <div className="bg-white border border-slate-200 rounded-sm shadow-sm flex flex-col min-h-[400px]">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h2 className="text-[10px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <Users size={14} className="text-slate-400" /> Network
              </h2>
              <button onClick={() => navigate('/directory')} className="text-[9px] font-black text-slate-600 uppercase tracking-widest hover:text-slate-900 hover:underline">Directory</button>
            </div>
            <div className="p-4 flex-1 flex flex-col gap-3">
              {recentAlumni.length > 0 ? recentAlumni.map(alumnus => (
                <div key={alumnus._id} className="flex items-center justify-between p-3 border border-slate-50 rounded-sm hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => navigate('/directory')}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-sm bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                      {alumnus.profileImage ? (
                        <img src={`http://localhost:8000/${alumnus.profileImage}`} alt="profile" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[10px] font-black text-slate-500 uppercase">{alumnus.fullName?.charAt(0)}</span>
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 leading-tight">{alumnus.fullName}</p>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5 truncate max-w-[120px]">{alumnus.companyName || alumnus.department}</p>
                    </div>
                  </div>
                  <ChevronRight size={14} className="text-slate-300" />
                </div>
              )) : (
                <EmptyState icon={<Users size={24}/>} message="Network empty" />
              )}
            </div>
          </div>

        </div>

      </main>
    </div>
  );
};

// --- Helper UI Components ---

const DropdownLink = ({ icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center gap-3 px-5 py-2.5 text-[11px] font-bold text-slate-600 uppercase tracking-wider hover:bg-slate-100 hover:text-slate-900 transition-colors"
  >
    <span className="text-slate-400">{icon}</span>
    {label}
  </button>
);

const InsightCard = ({ title, val, color, onClick }) => (
  <div 
    onClick={onClick}
    className="bg-white border border-slate-200 p-6 rounded-sm cursor-pointer group hover:border-slate-400 transition-colors shadow-sm"
  >
    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{title}</p>
    <div className={`text-xl font-black ${color} flex items-center justify-between`}>
      {val}
      <ChevronRight size={20} className="text-slate-300 group-hover:translate-x-1 group-hover:text-slate-500 transition-all" />
    </div>
  </div>
);

const EmptyState = ({ icon, message }) => (
  <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
    {icon}
    <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mt-3">{message}</p>
  </div>
);

export default AlumniDashboard;