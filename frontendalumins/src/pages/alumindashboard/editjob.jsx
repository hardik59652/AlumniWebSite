import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Save, X, Briefcase } from "lucide-react";

const EditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    companyName: "",
    location: "",
    jobType: "",
    description: "",
    skillsRequired: "",
    salaryRange: "",
    applyLink: "",
    deadline: ""
  });

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await fetch(
          `http://localhost:8000/api/v1/jobopportunity/${id}`,
          { credentials: "include" }
        );
        const data = await res.json();

        if (data?.data) {
          setForm({
            ...data.data,
            skillsRequired: Array.isArray(data.data.skillsRequired) 
              ? data.data.skillsRequired.join(", ") 
              : data.data.skillsRequired
          });
        }
      } catch (error) {
        console.error("Error fetching job details:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch(
        `http://localhost:8000/api/v1/jobopportunity/update/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify({
            ...form,
            skillsRequired: form.skillsRequired.split(",").map(skill => skill.trim())
          })
        }
      );

      const data = await res.json();

      if (data.success) {
        navigate("/my-posted-jobs");
      } else {
        alert(data.message || "Failed to update job");
      }
    } catch (error) {
      console.error("Update Error:", error);
      alert("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f1f5f9] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[#1e3a8a] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-slate-900 font-sans pb-20">
      
      {/* Formal Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate(-1)}
              className="p-1.5 hover:bg-slate-100 rounded text-slate-500 transition-colors"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="h-6 w-px bg-slate-200"></div>
            <h2 className="font-semibold text-lg text-slate-950 tracking-tight flex items-center gap-2">
              <Briefcase size={18} className="text-slate-400 hidden sm:block" />
              Update Job Posting
            </h2>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
          
          <div className="p-6 md:p-8 space-y-8">
            
            {/* Section 1: Basic Details */}
            <div>
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.15em] border-b border-slate-100 pb-2 mb-4">
                Basic Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FieldGroup 
                  label="Job Title" 
                  name="title" 
                  value={form.title} 
                  onChange={handleChange} 
                  placeholder="e.g., Senior Software Engineer"
                  required 
                />
                <FieldGroup 
                  label="Company Name" 
                  name="companyName" 
                  value={form.companyName} 
                  onChange={handleChange} 
                  placeholder="e.g., Tech Corp"
                  required 
                />
                <FieldGroup 
                  label="Location" 
                  name="location" 
                  value={form.location} 
                  onChange={handleChange} 
                  placeholder="e.g., Mumbai, India"
                  required 
                />
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                    Job Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="jobType"
                    value={form.jobType}
                    onChange={handleChange}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-sm px-3 py-2.5 text-sm font-semibold text-slate-900 transition-colors focus:outline-none focus:ring-1 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] focus:bg-white"
                  >
                    <option value="" disabled>Select Job Type</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Internship">Internship</option>
                    <option value="Contract">Contract</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Requirements & Compensation */}
            <div>
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.15em] border-b border-slate-100 pb-2 mb-4">
                Requirements & Compensation
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FieldGroup 
                  label="Skills Required" 
                  name="skillsRequired" 
                  value={form.skillsRequired} 
                  onChange={handleChange} 
                  placeholder="e.g., React, Node.js, MongoDB (comma separated)"
                  required 
                />
                <FieldGroup 
                  label="Salary Range" 
                  name="salaryRange" 
                  value={form.salaryRange} 
                  onChange={handleChange} 
                  placeholder="e.g., ₹8,00,000 - ₹12,00,000"
                />
              </div>
            </div>

            {/* Section 3: Links & Dates */}
            <div>
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.15em] border-b border-slate-100 pb-2 mb-4">
                Application Processing
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             
                <FieldGroup 
                  label="Application Deadline" 
                  name="deadline" 
                  type="date"
                  value={form.deadline?.substring(0,10)} 
                  onChange={handleChange} 
                />
              </div>
            </div>

            {/* Section 4: Detailed Description */}
            <div>
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.15em] border-b border-slate-100 pb-2 mb-4">
                Job Description
              </h3>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                  Detailed Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="6"
                  required
                  placeholder="Provide a detailed description of the role, responsibilities, and benefits..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-sm px-3 py-3 text-sm font-medium text-slate-900 transition-colors focus:outline-none focus:ring-1 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] focus:bg-white resize-y"
                />
              </div>
            </div>

          </div>

          {/* Footer Actions */}
          <div className="bg-slate-50 px-6 md:px-8 py-4 border-t border-slate-200 flex items-center justify-end gap-4">
            <button
              type="button"
              onClick={() => navigate("/my-posted-jobs")}
              className="flex items-center gap-2 bg-white border border-slate-300 text-slate-700 px-5 py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors shadow-sm"
            >
              <X size={14} /> Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`flex items-center gap-2 bg-[#1e3a8a] text-white px-6 py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest transition-colors shadow-sm ${submitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-900'}`}
            >
              <Save size={14} /> {submitting ? "Updating..." : "Update Job"}
            </button>
          </div>

        </form>
      </main>
    </div>
  );
};

// Reusable Input Field Component
const FieldGroup = ({ label, name, value, onChange, type = "text", placeholder, required = false }) => {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={value || ""}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full bg-slate-50 border border-slate-300 rounded-sm px-3 py-2.5 text-sm font-semibold text-slate-900 transition-colors focus:outline-none focus:ring-1 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] focus:bg-white"
      />
    </div>
  );
};

export default EditJob;