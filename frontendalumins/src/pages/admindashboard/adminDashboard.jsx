import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  Users, Briefcase, IndianRupee, Clock, 
  Activity, ArrowRight, ShieldCheck 
} from "lucide-react";

function AdminDashboard() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [adminName, setAdminName] = useState("Admin");

  const [stats, setStats] = useState({
    totalAlumni: 0,
    activeJobs: 0,
    totalDonations: 0,
    pendingApprovals: 0
  });
  
  const [actionQueue, setActionQueue] = useState([]);
  const [systemLogs, setSystemLogs] = useState([]);

  // FETCH DASHBOARD OVERVIEW DATA
  const fetchDashboardData = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/v1/admin/overview", {
        withCredentials: true
      });

      if (res.data?.data) {
        setStats(res.data.data.stats || {
          totalAlumni: 0,
          activeJobs: 0,
          totalDonations: 0,
          pendingApprovals: 0
        });
        setActionQueue(res.data.data.actionQueue || []);
        setSystemLogs(res.data.data.systemLogs || []);
      }
    } catch (error) {
      console.error("Dashboard Fetch Error:", error);
    }
  };

  useEffect(() => {
    // Get Admin Name from LocalStorage (Jo login controller se save hua tha)
    try {
      const storedData = JSON.parse(localStorage.getItem("user") || "{}");
      // Agar direct object hai ya nested 'user' key ke andar hai
      const name = storedData.fullName || storedData.user?.fullName || "Admin";
      setAdminName(name);
    } catch (e) {
      setAdminName("Admin");
    }

    // Initial Load
    fetchDashboardData().finally(() => setIsLoading(false));

    // Polling Every 10 Seconds (80ms was too fast, changed to 10s for stability)
    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchDashboardData();
      }
    }, 10000); 

    return () => clearInterval(intervalId);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F7F9]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[#1e3a8a] rounded-full animate-spin"></div>
        <p className="mt-4 text-[11px] font-black text-slate-500 uppercase tracking-widest">Initializing Control Panel</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7F9] font-sans text-slate-800 p-6 lg:p-10">
      
      {/* HEADER SECTION */}
      <div className="max-w-7xl mx-auto mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 text-[#1e3a8a] mb-1">
            <ShieldCheck size={18} />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Administrative Portal</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Welcome, {adminName.split(' ')[0]}
          </h1>
        </div>
        <div className="flex items-center gap-2 text-slate-500 text-[11px] font-bold uppercase tracking-wider bg-white px-4 py-2 rounded-sm border border-slate-200 shadow-sm">
          <Activity size={14} className="text-emerald-500" /> System Live
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        

      </div>
    </div>
  );
}

// Reusable Stat Card Component
const StatCard = ({ label, value, icon, isWarning }) => (
  <div className={`p-6 border rounded-sm shadow-sm transition-all bg-white ${isWarning ? 'border-amber-200 bg-amber-50/30' : 'border-slate-200 hover:border-[#1e3a8a]'}`}>
    <div className={`flex items-center justify-center w-10 h-10 rounded-sm mb-4 ${isWarning ? 'bg-amber-100 text-amber-700' : 'bg-slate-50 text-[#1e3a8a]'}`}>
      {icon}
    </div>
    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{label}</p>
    <p className={`text-2xl font-black tracking-tight ${isWarning ? 'text-amber-700' : 'text-slate-900'}`}>{value}</p>
  </div>
);

export default AdminDashboard;