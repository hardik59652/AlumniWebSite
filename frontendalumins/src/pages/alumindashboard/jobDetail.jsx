import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, MapPin, Briefcase, Wallet, 
  Clock, Building2, AlignLeft, Target 
} from "lucide-react";

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await fetch(
          `http://localhost:8000/api/v1/jobopportunity/${id}`,
          { credentials: "include" }
        );
        const data = await res.json();
        if (data?.data) {
          setJob(data.data);
        }
      } catch (error) {
        console.error("Error fetching job details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F7F9] flex flex-col items-center justify-center">
        <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-800 rounded-full animate-spin"></div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-3">Loading Details</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-[#F4F7F9] flex items-center justify-center">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Job Not Found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7F9] font-sans text-slate-800 pb-20 selection:bg-blue-100">
      
      {/* HEADER SECTION */}
      <header className="bg-white border-b border-slate-200 py-5 px-6 lg:px-12 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1440px] mx-auto flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-500 transition-colors shrink-0"
            title="Go Back"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-none">Job Details</h1>
            <p className="text-[10px] md:text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-1.5">Review opportunity requirements</p>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT (Max Width 1440px for wide screens) */}
      <main className="max-w-[1440px] mx-auto px-6 lg:px-12 mt-8">
        
        <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden flex flex-col">
          
          {/* Title & Company Block */}
          <div className="p-8 border-b border-slate-200 bg-slate-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight mb-2">
                {job.title}
              </h2>
              <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
                <Building2 size={16} className="text-slate-400" />
                {job.companyName}
              </div>
            </div>
            
            <div className="shrink-0 flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Status:</span>
              <span className={`px-3 py-1.5 rounded-sm text-[10px] font-black uppercase tracking-widest border ${
                job.status === 'Open' || job.status === 'Active' || !job.status 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : 'bg-blue-50 text-blue-700 border-blue-200'
              }`}>
                {job.status || 'Active'}
              </span>
            </div>
          </div>

          {/* Quick Details Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200 border-b border-slate-200 bg-white">
            <DetailItem icon={<MapPin size={16} />} label="Location" value={job.location} />
            <DetailItem icon={<Briefcase size={16} />} label="Job Type" value={job.jobType} />
            <DetailItem icon={<Wallet size={16} />} label="Salary Range" value={job.salaryRange} />
            <DetailItem 
              icon={<Clock size={16} />} 
              label="Deadline" 
              value={new Date(job.deadline).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} 
            />
          </div>

          {/* Content Body */}
          <div className="p-8 flex flex-col gap-10 bg-white">
            
            {/* Description */}
            <div>
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.15em] border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                <AlignLeft size={14} /> Job Description
              </h3>
              <div className="text-sm text-slate-700 font-medium leading-relaxed whitespace-pre-wrap">
                {job.description || "No description provided."}
              </div>
            </div>

            {/* Skills */}
            <div>
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.15em] border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                <Target size={14} /> Skills Required
              </h3>
              <div className="flex flex-wrap gap-2">
                {job.skillsRequired && job.skillsRequired.length > 0 ? (
                  job.skillsRequired.map((skill, index) => (
                    <span 
                      key={index} 
                      className="bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-sm text-[11px] font-bold tracking-wide"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 italic font-medium">No specific skills listed.</span>
                )}
              </div>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
};

// Reusable micro-component for the top grid
const DetailItem = ({ icon, label, value }) => (
  <div className="p-6 flex flex-col gap-2">
    <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
      {icon} {label}
    </div>
    <div className="text-sm font-bold text-slate-900 truncate">
      {value || <span className="text-slate-400 italic font-medium">Not specified</span>}
    </div>
  </div>
);

export default JobDetails;