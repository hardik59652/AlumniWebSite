import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Briefcase, MapPin, Building2, Plus, X, ArrowUpRight, 
  Clock, Filter, Check, Search, ChevronDown, CalendarDays, User, Tag
} from "lucide-react";
import axios from 'axios';

const Opportunities = () => {
  const navigate = useNavigate();
  
  const [showModal, setShowModal] = useState(false);
  const [showTextModal, setShowTextModal] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [activeFilters, setActiveFilters] = useState([]); 
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const jobTypes = ["Full-time", "Part-time", "Internship", "Remote", "Contract"];

  // FIXED: Changed 'type' to 'jobType' to match your schema
  const [formData, setFormData] = useState({
    title: "",
    companyName: "",
    location: "",
    jobType: "", 
    skillsRequired: "",
    salaryRange: "",
    deadline: "",
    description: ""
  });

  const fetchJobs = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/v1/jobopportunity/approved", {
        withCredentials: true
      });
      if (res.data?.data) {
        setJobs(res.data.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();

    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchJobs();
      }
    }, 15000); 

    return () => clearInterval(intervalId);
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const toggleFilter = (type) => {
    if (activeFilters.includes(type)) {
      setActiveFilters(activeFilters.filter(t => t !== type));
    } else {
      setActiveFilters([...activeFilters, type]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if any required field is empty (salaryRange is optional so we can skip it in strict check if needed, but keeping your logic)
    if (Object.values(formData).some((v) => v === "")) {
      alert("Form Incomplete: Please fill all the required fields before submitting.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        skillsRequired: formData.skillsRequired.split(",").map((s) => s.trim())
      };

      const res = await axios.post("http://localhost:8000/api/v1/jobopportunity/create", payload, {
        withCredentials: true
      });

      if (res.data) {
        alert("Opportunity submitted successfully! Awaiting admin approval.");
        setShowModal(false);
        // FIXED: Resetting 'jobType' instead of 'type'
        setFormData({
          title: "", companyName: "", location: "", jobType: "",
          skillsRequired: "", salaryRange: "", deadline: "", description: ""
        });
      }
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Failed to submit opportunity.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredJobs = jobs.filter(job => {
    const matchesFilter = activeFilters.length === 0 || activeFilters.includes(job.jobType);
    const matchesSearch = (job.title?.toLowerCase() || "").includes(searchTerm.toLowerCase()) || 
                          (job.companyName?.toLowerCase() || "").includes(searchTerm.toLowerCase());
    // FIXED: Removed the console.log(formData) from here
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#F4F7F9] pb-20 font-sans text-slate-900 selection:bg-blue-100">

      {/* --- HEADER --- */}
      <section className="bg-[#1e3a8a] text-white py-14 px-6 border-b border-blue-900 relative">
        <div className="max-w-6xl mx-auto relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }} className="w-full">
            <h1 className="text-3xl font-black uppercase tracking-wide flex items-center gap-3">
              <Briefcase size={32} className="text-blue-300" />
              Career Hub
            </h1>
            <p className="mt-2 text-blue-200 text-sm font-medium">
              Explore and share exclusive job opportunities within the VGEC alumni network.
            </p>
          </motion.div>
          <div className="shrink-0 w-full md:w-auto">
            <button
              onClick={() => setShowModal(true)}
              className="w-full md:w-auto bg-white text-[#1e3a8a] hover:bg-slate-100 px-6 py-3 rounded-sm font-black uppercase text-[11px] tracking-widest transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              <Plus size={16} /> Post Opportunity
            </button>
          </div>
        </div>
      </section>

      {/* --- SEARCH & FILTER --- */}
      <div className="max-w-6xl mx-auto px-6 -mt-8 relative z-20">
        <form className="bg-white p-2 border border-slate-200 shadow-sm rounded-sm flex flex-col sm:flex-row gap-2" onSubmit={(e) => e.preventDefault()}>
          
          <div className="relative sm:w-64 shrink-0">
            <button
              type="button"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="w-full flex items-center justify-between px-4 py-3 bg-white border border-slate-300 text-slate-800 rounded-sm text-[11px] font-bold uppercase tracking-wider hover:bg-slate-50 transition-colors focus:outline-none"
            >
              <div className="flex items-center gap-2">
                <Filter size={14} className="text-slate-500" />
                <span className="truncate">
                  {activeFilters.length === 0 ? "All Types" : `${activeFilters.length} Selected`}
                </span>
              </div>
              <ChevronDown size={14} className={`text-slate-500 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isFilterOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }} transition={{ duration: 0.1 }}
                  className="absolute left-0 mt-1 w-full bg-white border border-slate-200 rounded-sm shadow-lg overflow-hidden z-50"
                >
                  <div className="p-2 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Filter by Type</span>
                    {activeFilters.length > 0 && (
                      <button type="button" onClick={() => setActiveFilters([])} className="text-[9px] font-bold text-blue-600 hover:underline uppercase">Clear</button>
                    )}
                  </div>
                  <ul className="p-1">
                    {jobTypes.map((type) => (
                      <li key={type}>
                        <label className="flex items-center px-3 py-2 hover:bg-slate-50 cursor-pointer transition-colors rounded-sm">
                          <div className={`w-3 h-3 border rounded-sm mr-3 flex items-center justify-center transition-colors ${activeFilters.includes(type) ? 'bg-blue-600 border-blue-600' : 'border-slate-300 bg-white'}`}>
                            {activeFilters.includes(type) && <Check size={10} className="text-white" />}
                          </div>
                          <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">{type}</span>
                          <input 
                            type="checkbox" 
                            className="hidden" 
                            checked={activeFilters.includes(type)}
                            onChange={() => toggleFilter(type)}
                          />
                        </label>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative w-full flex-1 flex">
            <div className="relative w-full">
               <input 
                type="search" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 text-sm font-medium focus:border-[#1e3a8a] focus:ring-1 focus:ring-[#1e3a8a] outline-none rounded-l-sm placeholder:text-slate-400 transition-colors" 
                placeholder="Search role or company..." 
              />
            </div>
            <button 
              type="submit" 
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] uppercase tracking-widest px-8 py-3 rounded-r-sm transition-colors shrink-0"
            >
              Search
            </button>
          </div>

        </form>
      </div>

      <main className="max-w-6xl mx-auto py-10 px-6">
        
        <div className="mb-6 flex items-center justify-between border-b border-slate-200 pb-2">
           <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-800 flex items-center gap-2">
             Results <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded-sm">{filteredJobs.length}</span>
           </h2>
        </div>

        {isLoading ? (
           <div className="py-20 flex justify-center">
              <div className="w-6 h-6 border-2 border-slate-200 border-t-[#1e3a8a] rounded-full animate-spin"></div>
           </div>
        ) : (
          <div className="space-y-6">
            <AnimatePresence mode="popLayout">
              {filteredJobs.length > 0 ? (
                filteredJobs.map((job) => (
                  <motion.div
                    layout
                    key={job._id || Math.random()}
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.15 }}
                    className="bg-white rounded-sm border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col"
                  >
                    {/* Top Row: Main Details */}
                    <div className="p-6 flex flex-col md:flex-row justify-between gap-6 items-start md:items-center border-b border-slate-100">
                      
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-12 h-12 bg-slate-50 border border-slate-200 rounded-sm flex items-center justify-center shrink-0 text-[#1e3a8a]">
                          <Building2 size={24}/>
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-xl font-black text-slate-900 leading-tight">
                            {job.title}
                          </h3>
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 mt-2 font-bold uppercase tracking-wider">
                            <span className="text-[#1e3a8a]">{job.companyName}</span>
                            <span className="flex items-center gap-1"><MapPin size={12}/> {job.location}</span>
                            <span className="flex items-center gap-1"><Clock size={12}/> {job.jobType}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-4 shrink-0">
                        <span className="text-emerald-700 font-black bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-sm text-[10px] uppercase tracking-widest shadow-sm">
                          {job.salaryRange || "Salary Not Disclosed"}
                        </span>
                        
                        {/* APPLY NOW BUTTON */}
                        <button
                          onClick={() => navigate(`/apply/${job._id}`)}
                          className="flex items-center gap-1.5 text-white bg-blue-700 hover:bg-blue-800 px-6 py-2.5 rounded-sm font-black text-[11px] uppercase tracking-widest transition-colors shadow-sm"
                        >
                          Apply Now <ArrowUpRight size={14}/>
                        </button>
                      </div>
                    </div>

                    {/* Bottom Row: Additional Details */}
                    <div className="p-6 bg-slate-50/50 flex flex-col gap-4">
                      
                      {/* Description with Read More */}
                      <div className="text-sm text-slate-600 font-medium leading-relaxed">
                        <span className="font-bold text-slate-800 mr-2">Overview:</span>
                        <span className="line-clamp-2 inline">{job.description}</span>
                        {job.description?.length > 150 && (
                          <button 
                            onClick={() => setShowTextModal({ title: job.title, company: job.companyName, text: job.description })}
                            className="text-[#1e3a8a] text-[10px] font-black uppercase tracking-widest mt-1 hover:underline block"
                          >
                            Read Full Description
                          </button>
                        )}
                      </div>

                      {/* Skills Tags */}
                      {job.skillsRequired && job.skillsRequired.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                          <Tag size={14} className="text-slate-400 mr-1" />
                          {job.skillsRequired.map((skill, i) => (
                            <span key={i} className="bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-widest shadow-sm">
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      {/* Footer Metadata */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-t border-slate-200 pt-4 mt-2 gap-4">
                         <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500">
                           <User size={14} className="text-slate-400" />
                           Posted by: <span className="text-slate-700">{job.userId?.fullName || "Verified Alumni"}</span>
                         </div>
                         {job.deadline && (
                           <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-sm">
                             <CalendarDays size={14} />
                             Apply By: {new Date(job.deadline).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                           </div>
                         )}
                      </div>

                    </div>
                  </motion.div>
                ))
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 bg-white border border-slate-200 rounded-sm mt-4 shadow-sm">
                  <Briefcase size={40} className="mx-auto text-slate-300 mb-3" />
                  <h3 className="font-black text-slate-700 uppercase tracking-widest text-[11px]">No opportunities found</h3>
                  <p className="text-slate-500 text-sm mt-2 font-medium">Try adjusting your search or filters.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* --- ADD OPPORTUNITY MODAL --- */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setShowModal(false)}
            />

            <motion.div 
              initial={{ scale: 0.98, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.98, opacity: 0, y: 10 }}
              className="bg-white rounded-sm w-full max-w-2xl shadow-2xl relative z-10 flex flex-col max-h-[90vh] overflow-hidden"
            >
              
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center sticky top-0 z-20">
                <h2 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Post Job Opportunity</h2>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-red-500 transition-colors p-1">
                  <X size={18}/>
                </button>
              </div>

              <div className="p-6 overflow-y-auto">

                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Job Title <span className="text-red-500">*</span></label>
                      <input name="title" value={formData.title} onChange={handleChange} required className="w-full p-3 bg-white border border-slate-300 rounded-sm text-sm focus:outline-none focus:border-[#1e3a8a] font-medium placeholder:text-slate-400" placeholder="Job Title"/>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Company Name <span className="text-red-500">*</span></label>
                      <input name="companyName" value={formData.companyName} onChange={handleChange} required className="w-full p-3 bg-white border border-slate-300 rounded-sm text-sm focus:outline-none focus:border-[#1e3a8a] font-medium placeholder:text-slate-400" placeholder="Company Name"/>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Location <span className="text-red-500">*</span></label>
                      <input name="location" value={formData.location} onChange={handleChange} required className="w-full p-3 bg-white border border-slate-300 rounded-sm text-sm focus:outline-none focus:border-[#1e3a8a] font-medium placeholder:text-slate-400" placeholder="Location"/>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Job Type <span className="text-red-500">*</span></label>
                      {/* FIXED: name changed from 'type' to 'jobType' */}
                      <select name="jobType" value={formData.jobType} onChange={handleChange} required className="w-full p-3 bg-white border border-slate-300 rounded-sm text-sm focus:outline-none focus:border-[#1e3a8a] font-medium text-slate-700">
                        <option value="">-- Select --</option>
                        {jobTypes.map(type => <option key={type} value={type}>{type}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Skills Required (Comma separated) <span className="text-red-500">*</span></label>
                    <input name="skillsRequired" value={formData.skillsRequired} onChange={handleChange} required className="w-full p-3 bg-white border border-slate-300 rounded-sm text-sm focus:outline-none focus:border-[#1e3a8a] font-medium placeholder:text-slate-400" placeholder="e.g., React, Node.js, AWS"/>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Deadline <span className="text-red-500">*</span></label>
                      <input type="date" name="deadline" value={formData.deadline} onChange={handleChange} required className="w-full p-3 bg-white border border-slate-300 rounded-sm text-sm focus:outline-none focus:border-[#1e3a8a] font-medium text-slate-700"/>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Salary Range <span className="text-red-500">*</span></label>
                      <input name="salaryRange" value={formData.salaryRange} onChange={handleChange} required className="w-full p-3 bg-white border border-slate-300 rounded-sm text-sm focus:outline-none focus:border-[#1e3a8a] font-medium placeholder:text-slate-400" placeholder="Salary Range"/>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Description <span className="text-red-500">*</span></label>
                    <textarea name="description" value={formData.description} onChange={handleChange} required rows="4" className="w-full p-3 bg-white border border-slate-300 rounded-sm text-sm focus:outline-none focus:border-[#1e3a8a] font-medium resize-none placeholder:text-slate-400" placeholder="Brief job description..."/>
                  </div>

                  <div className="pt-4 border-t border-slate-200 mt-6 flex justify-end gap-3">
                    <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 border border-slate-300 rounded-sm text-slate-700 text-[11px] font-black uppercase tracking-widest hover:bg-slate-50 transition-colors">
                      Cancel
                    </button>
                    <button type="submit" disabled={isSubmitting} className={`bg-[#1e3a8a] text-white rounded-sm px-6 py-2.5 text-[11px] font-black uppercase tracking-widest flex items-center gap-2 transition-all ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-900 shadow-sm'}`}>
                      {isSubmitting ? "Submitting..." : "Submit for Approval"}
                    </button>
                  </div>

                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- READ MORE TEXT MODAL --- */}
      <AnimatePresence>
        {showTextModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowTextModal(null)} />
            <motion.div initial={{ scale: 0.98, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.98, opacity: 0 }} className="bg-white rounded-sm w-full max-w-2xl shadow-2xl relative z-10 flex flex-col max-h-[80vh] overflow-hidden">
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-start">
                <div>
                   <h2 className="text-lg font-black text-slate-900 leading-tight">{showTextModal.title}</h2>
                   <p className="text-[10px] font-bold text-[#1e3a8a] uppercase tracking-widest mt-1">{showTextModal.company}</p>
                </div>
                <button onClick={() => setShowTextModal(null)} className="text-slate-400 hover:text-red-500 transition-colors shrink-0"><X size={20} /></button>
              </div>
              <div className="p-6 overflow-y-auto">
                <p className="text-sm text-slate-700 font-medium leading-relaxed whitespace-pre-wrap">
                  {showTextModal.text}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Opportunities;