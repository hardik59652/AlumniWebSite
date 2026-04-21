import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, Search, Trophy, Calendar, 
  Award, Eye, Edit, Trash2, Plus, Info, ChevronRight, CheckCircle
} from "lucide-react";

const MyAchievements = () => {
  const navigate = useNavigate();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Real Backend Fetch
  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        // Adjust this endpoint based on your actual backend route for "my achievements"
        const res = await fetch("http://localhost:8000/api/v1/achievements/my-achievements", { 
          method: "GET",
          credentials: "include" 
        });
        
        const data = await res.json();
        
        if (data?.data) {
          setAchievements(data.data);
        }
      } catch (error) {
        console.error("Error fetching achievements:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAchievements();
  }, []);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this achievement? This action cannot be undone.");
    if (!confirmDelete) return;

    try {
      // Adjust this endpoint based on your actual backend route for deletion
      const res = await fetch(`http://localhost:8000/api/v1/achievements/delete/${id}`, {
        method: "DELETE",
        credentials: "include"
      });

      if (res.ok) {
        setAchievements(prev => prev.filter(ach => ach._id !== id));
        // Optional: Show a success toast/alert here
      } else {
        const data = await res.json();
        alert(data.message || "Failed to delete achievement.");
      }
    } catch (error) {
      console.error("Delete Error:", error);
      alert("Something went wrong while deleting.");
    }
  };

  // Filter Logic
  const filteredAchievements = achievements.filter(ach => 
    ach.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ach.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-none">My Achievements</h1>
              <p className="text-[10px] md:text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-1.5">Manage your professional milestones</p>
            </div>
          </div>

          <button 
            onClick={() => navigate("/achievement")}
            className="shrink-0 flex items-center justify-center gap-2 bg-[#1e3a8a] text-white px-5 py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-blue-900 transition-colors shadow-sm"
          >
            <Plus size={14} /> Add New
          </button>

        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-[1440px] mx-auto px-6 lg:px-12 mt-8 flex flex-col gap-8">
        
        {/* Info Box */}
        <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-sm flex items-start gap-4">
          <div className="bg-amber-50 p-2 rounded-sm text-amber-600 shrink-0">
            <Info size={20} />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-950 uppercase tracking-tight">Milestone Repository</h4>
            <p className="text-xs text-slate-600 mt-1 font-medium leading-relaxed max-w-4xl">
              This section contains all the achievements, certifications, and awards you have chosen to showcase on the alumni network. Keeping this updated helps in building a strong professional profile.
            </p>
          </div>
        </div>

        {/* Data Grid Section */}
        <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden flex flex-col">
          
          {/* Controls Bar (Search) */}
          <div className="p-4 md:p-6 border-b border-slate-200 bg-slate-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="relative w-full md:w-96 flex items-center">
              <Search size={16} className="absolute left-3 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search by title or category..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-300 rounded-sm text-sm font-semibold text-slate-900 transition-colors focus:outline-none focus:ring-1 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] placeholder:text-slate-400 placeholder:font-medium"
              />
            </div>
            
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest shrink-0">
              Showing {filteredAchievements.length} Record(s)
            </div>
          </div>

          {/* List Area */}
          <div className="bg-white">
            
            {/* Table Header (Hidden on Mobile) */}
            <div className="hidden lg:grid grid-cols-12 gap-4 px-8 py-3 bg-slate-50/50 border-b border-slate-200 text-[10px] font-black text-slate-500 uppercase tracking-widest">
              <div className="col-span-5">Achievement Details</div>
                           <div className="col-span-2">Status</div>
              <div className="col-span-3 text-right">Actions</div>
            </div>

            {/* List Body */}
            <div className="flex flex-col divide-y divide-slate-100">
              {filteredAchievements.length > 0 ? (
                filteredAchievements.map((ach) => (
                  <div key={ach._id} className="grid grid-cols-1 lg:grid-cols-12 gap-4 px-6 lg:px-8 py-5 hover:bg-slate-50 transition-colors items-center">
                    
                    {/* Column 1: Details */}
                    <div className="lg:col-span-5 flex items-start gap-4">
                      <div className="w-10 h-10 bg-slate-100 border border-slate-200 rounded-sm flex items-center justify-center text-slate-400 shrink-0 mt-0.5">
                        <Trophy size={18} className="text-amber-500" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 leading-tight mb-1 truncate max-w-sm" title={ach.title}>
                          {ach.title || "Untitled Achievement"}
                        </h3>
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                          <Award size={12} /> {ach.category || "General"}
                        </div>
                      </div>
                    </div>

                  

                    {/* Column 3: Status */}
                    <div className="lg:col-span-2 flex items-center">
                      {/* Assuming achievements might have an approval status from admin. 
                          If not, you can remove this column or change it to something relevant. */}
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[10px] font-black uppercase tracking-widest border ${
                        ach.status === 'Pending' 
                          ? 'bg-amber-50 text-amber-700 border-amber-200' 
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}>
                        {ach.status !== 'Pending' && <CheckCircle size={10} />}
                        {ach.status || "Published"}
                      </span>
                    </div>

                    {/* Column 4: Actions */}
                    <div className="lg:col-span-3 flex flex-wrap lg:flex-nowrap items-center lg:justify-end gap-2 mt-4 lg:mt-0">
                      
                      <button 
                        onClick={() => navigate(`/achievement-details/${ach._id}`)}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-1.5 bg-white border border-slate-300 text-slate-700 px-3 py-1.5 rounded-sm text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors shadow-sm"
                        title="View Details"
                      >
                         <Eye size={12} /> View
                      </button>

                      <button 
                        onClick={() => navigate(`/edit-achievement/${ach._id}`)}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-1.5 bg-blue-50 border border-blue-200 text-blue-700 px-3 py-1.5 rounded-sm text-[10px] font-black uppercase tracking-widest hover:bg-blue-100 transition-colors shadow-sm"
                        title="Edit Record"
                      >
                         <Edit size={12} /> Edit
                      </button>

                      <button 
                        onClick={() => handleDelete(ach._id)}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-1.5 bg-red-50 border border-red-200 text-red-600 px-3 py-1.5 rounded-sm text-[10px] font-black uppercase tracking-widest hover:bg-red-100 transition-colors shadow-sm"
                        title="Delete Record"
                      >
                         <Trash2 size={12} /> Delete
                      </button>

                    </div>

                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center px-4">
                  <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-sm flex items-center justify-center mb-4 text-slate-400">
                    <Trophy size={32} />
                  </div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight mb-2">No Records Found</h3>
                  <p className="text-sm font-medium text-slate-500 max-w-md">
                    {searchTerm 
                      ? "No achievements match your search criteria. Try adjusting your keywords." 
                      : "You haven't added any achievements yet. Click 'Add New' to start building your profile."}
                  </p>
                  {!searchTerm && (
                    <button 
                      onClick={() => navigate("/add-achievement")}
                      className="mt-6 flex items-center gap-2 bg-[#1e3a8a] text-white px-6 py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-blue-900 transition-colors shadow-sm"
                    >
                      <Plus size={14} /> Add Achievement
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

export default MyAchievements;