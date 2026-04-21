import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, Search, Filter, Briefcase, 
  Building2, MapPin, Clock, FileText, ChevronRight
} from "lucide-react";

const MyApplications = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Real Backend Fetch
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/v1/jobapplication/myApplications", { 
          method: "GET",
          credentials: "include" 
        });
        
        const data = await res.json();
        
        if (data?.data) {
          setApplications(data.data);
        }
      } catch (error) {
        console.error("Error fetching applications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  // Filter Logic safely handling missing populated data
  const filteredApplications = applications.filter(app => {
    const jobTitle = app.jobId?.title || "";
    const companyName = app.jobId?.companyName || "";
    
    const matchesSearch = jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          companyName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || app.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusStyle = (status) => {
    switch(status) {
      case 'Shortlisted':
      case 'Accepted':
      case 'Hired':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Under Review':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Rejected':
        return 'bg-red-50 text-red-700 border-red-200';
      default: // Applied / Pending
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F7F9] flex flex-col items-center justify-center">
        <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-800 rounded-full animate-spin"></div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-3">Loading Records</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7F9] font-sans text-slate-800 pb-20 selection:bg-blue-100">
      
      {/* HEADER SECTION */}
      <header className="bg-white border-b border-slate-200 py-5 px-6 lg:px-12 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)}
              className="p-1.5 hover:bg-slate-100 rounded text-slate-500 transition-colors shrink-0"
              title="Go Back"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-none">Application History</h1>
              <p className="text-[10px] md:text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-1.5">Track your career opportunity submissions</p>
            </div>
          </div>

          {/* Quick Stats Summary */}
          <div className="flex items-center gap-6 bg-slate-50 border border-slate-200 px-4 py-2 rounded-sm shrink-0">
             <div className="flex flex-col">
               <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Applied</span>
               <span className="text-sm font-bold text-slate-900 leading-none mt-1">{applications.length}</span>
             </div>
             <div className="h-6 w-px bg-slate-200"></div>
             <div className="flex flex-col">
               <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Shortlisted</span>
               <span className="text-sm font-bold text-emerald-700 leading-none mt-1">
                 {applications.filter(a => a.status === 'Shortlisted').length}
               </span>
             </div>
          </div>

        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-[1440px] mx-auto px-6 lg:px-12 mt-8">
        
        <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden flex flex-col">
          
          {/* Controls Bar (Search & Filter) */}
          <div className="p-4 md:p-6 border-b border-slate-200 bg-slate-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            
            <div className="relative w-full md:w-96 flex items-center">
              <Search size={16} className="absolute left-3 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search by job title or company..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-300 rounded-sm text-sm font-semibold text-slate-900 transition-colors focus:outline-none focus:ring-1 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] placeholder:text-slate-400 placeholder:font-medium"
              />
            </div>
            
            <div className="flex items-center gap-3 w-full md:w-auto">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest shrink-0 flex items-center gap-1.5">
                <Filter size={14} /> Filter Status
              </label>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full md:w-48 bg-white border border-slate-300 rounded-sm px-3 py-2.5 text-sm font-semibold text-slate-900 transition-colors focus:outline-none focus:ring-1 focus:ring-[#1e3a8a] focus:border-[#1e3a8a]"
              >
                <option value="All">All Applications</option>
                <option value="Applied">Applied</option>
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

          </div>

          {/* Applications List Area */}
          <div className="bg-white">
            
            {/* Table Header (Hidden on Mobile) */}
            <div className="hidden lg:grid grid-cols-12 gap-4 px-8 py-3 bg-slate-50/50 border-b border-slate-200 text-[10px] font-black text-slate-500 uppercase tracking-widest">
              <div className="col-span-4">Role & Company</div>
              <div className="col-span-3">Location & Type</div>
              <div className="col-span-2">Applied Date</div>
              <div className="col-span-2">Current Status</div>
              <div className="col-span-1 text-right">Action</div>
            </div>

            {/* List Body */}
            <div className="flex flex-col divide-y divide-slate-100">
              {filteredApplications.length > 0 ? (
                filteredApplications.map((app) => {
                  // Fallback for timestamps (in case backend uses 'createdAt' instead of 'appliedAt')
                  const dateString = app.appliedAt || app.createdAt;
                  
                  return (
                    <div key={app._id} className="grid grid-cols-1 lg:grid-cols-12 gap-4 px-6 lg:px-8 py-5 hover:bg-slate-50 transition-colors items-center">
                      
                      {/* Column 1: Role & Company */}
                      <div className="lg:col-span-4 flex items-start gap-4">
                        <div className="w-10 h-10 bg-slate-100 border border-slate-200 rounded-sm flex items-center justify-center text-slate-400 shrink-0 mt-0.5">
                          <Briefcase size={18} />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 leading-tight mb-1">
                            {app.jobId?.title || "Unknown Role"}
                          </h3>
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            <Building2 size={12} /> {app.jobId?.companyName || "Unknown Company"}
                          </div>
                        </div>
                      </div>

                      {/* Column 2: Location & Type */}
                      <div className="lg:col-span-3 flex flex-col gap-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                          <MapPin size={14} className="text-slate-400 shrink-0" /> {app.jobId?.location || "N/A"}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                          <Clock size={14} className="text-slate-400 shrink-0" /> {app.jobId?.jobType || "N/A"}
                        </div>
                      </div>

                      {/* Column 3: Applied Date */}
                      <div className="lg:col-span-2 flex flex-col">
                        <span className="text-xs font-semibold text-slate-900">
                          {dateString ? new Date(dateString).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : "N/A"}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                          {dateString ? new Date(dateString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : ""}
                        </span>
                      </div>

                      {/* Column 4: Status */}
                      <div className="lg:col-span-2 flex items-center">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-sm text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(app.status)}`}>
                          {app.status || "Pending"}
                        </span>
                      </div>

                      {/* Column 5: Actions */}
                      <div className="lg:col-span-1 flex lg:justify-end mt-4 lg:mt-0">
                        <button 
                          onClick={() => app.jobId?._id && navigate(`/job-details/${app.jobId._id}`)}
                          disabled={!app.jobId?._id}
                          className="flex items-center justify-center gap-2 w-full lg:w-auto bg-white border border-slate-300 text-slate-700 px-3 py-1.5 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                          title="View Job Details"
                        >
                           View <ChevronRight size={14} />
                        </button>
                      </div>

                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center px-4">
                  <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-sm flex items-center justify-center mb-4 text-slate-300">
                    <FileText size={32} />
                  </div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight mb-2">No Applications Found</h3>
                  <p className="text-sm font-medium text-slate-500 max-w-md">
                    {searchTerm || statusFilter !== "All" 
                      ? "Try adjusting your search or filter criteria to find what you're looking for." 
                      : "You haven't applied to any job opportunities yet. Visit the opportunities board to start applying."}
                  </p>
                  {(!searchTerm && statusFilter === "All") && (
                    <button 
                      onClick={() => navigate("/opportunities")}
                      className="mt-6 bg-[#1e3a8a] text-white px-6 py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-blue-900 transition-colors shadow-sm"
                    >
                      Browse Opportunities
                    </button>
                  )}
                </div>
              )}
            </div>

          </div>

        </div>

      </main>
    </div>
  );
};

export default MyApplications;