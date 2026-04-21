import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  UploadCloud, Users, MapPin, CalendarDays, 
  Tag, Plus, X, Image as ImageIcon, Sparkles, 
  CheckCircle, Eye, Edit, Trash2, Activity, Maximize2 
} from "lucide-react";

const ReunionAdmin = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [bannerImage, setBannerImage] = useState(null);

  const [highlightInput, setHighlightInput] = useState("");
  const [highlights, setHighlights] = useState([]);

  const [reunions, setReunions] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // States for truncation and image view
  const [showTextModal, setShowTextModal] = useState(null);
  const [showImageModal, setShowImageModal] = useState(null);

  const fetchReunions = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/v1/reunion/", { 
        withCredentials: true 
      });
      const data = res.data.data;
      setReunions(Array.isArray(data) ? data : data ? [data] : []);
    } catch (err) {
      console.error("Error fetching reunions:", err);
    }
  };

  useEffect(() => {
    fetchReunions(); 
    const intervalId = setInterval(() => {
      fetchReunions();
    }, 10000); 

    return () => clearInterval(intervalId);
  }, []);

  const addHighlight = () => {
    if (!highlightInput.trim()) return;
    
    if (!highlights.some(h => h.title.toLowerCase() === highlightInput.trim().toLowerCase())) {
      setHighlights([...highlights, { title: highlightInput.trim() }]);
    }
    setHighlightInput("");
  };

  const removeHighlight = (indexToRemove) => {
    setHighlights(highlights.filter((_, index) => index !== indexToRemove));
  };

  const handleCreateReunion = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("date", date);
    formData.append("location", location);
    formData.append("highlights", JSON.stringify(highlights));

    if (bannerImage) {
      formData.append("bannerImage", bannerImage);
    }

    try {
      await axios.post(
        "http://localhost:8000/api/v1/reunion/create",
        formData,
        {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" }
        }
      );

      fetchReunions();
      setTitle("");
      setDescription("");
      setDate("");
      setLocation("");
      setHighlights([]);
      setBannerImage(null);
      
      const fileInput = document.getElementById("banner-image");
      if (fileInput) fileInput.value = "";

      alert("Reunion event configured successfully.");
    } catch (err) {
      console.error(err);
      alert("Failed to configure reunion.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleView = (id) => navigate(`/admin-dashboard/reunion-details/${id}`);
  const handleEdit = (id) => navigate(`/admin-dashboard/edit-reunion/${id}`);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to permanently delete this Reunion event?");
    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:8000/api/v1/reunion/admin/${id}`, {
        withCredentials: true
      });
      setReunions(prev => prev.filter(r => r._id !== id));
    } catch (err) {
      console.error("Delete Error:", err);
      alert("Failed to delete the reunion record.");
    }
  };

  return (
    <div className="space-y-8 font-sans text-slate-800">
      
      {/* Header Section */}
      <div className="flex items-center gap-3 mb-6 border-b border-slate-200 pb-4">
        <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 rounded-sm flex items-center justify-center text-indigo-700">
          <Users size={20} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 uppercase tracking-wide leading-tight">Alumni Reunion</h1>
          <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-0.5">
              Event Administration
          </p>
        </div>
      </div>

      {/* DRAFTING SECTION */}
      <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <Sparkles size={16} className="text-slate-400" />
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
            Configure New Reunion
          </h2>
        </div>

        <div className="p-6">
          <form onSubmit={handleCreateReunion} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Reunion Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., Class of 2016 - 10 Year Reunion"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full bg-white border border-slate-300 text-sm rounded-sm px-3 py-2.5 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Location <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g., Ahmedabad"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    required
                    className="w-full bg-white border border-slate-300 text-sm rounded-sm pl-10 pr-3 py-2.5 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-colors"
                  />
                  <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Event Date <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                 <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full bg-white border border-slate-300 text-sm rounded-sm pl-10 pr-3 py-2.5 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-colors"
                  />
                  <CalendarDays size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Banner Image <span className="text-slate-400 normal-case font-medium">(Optional)</span>
                </label>
                <input
                  type="file"
                  id="banner-image"
                  accept="image/*"
                  onChange={(e) => setBannerImage(e.target.files[0])}
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-[10px] file:uppercase file:tracking-widest file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 file:cursor-pointer file:transition-colors border border-slate-300 rounded-sm cursor-pointer bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                placeholder="Detail the agenda, dress code, and expected timeline..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows="3"
                className="w-full bg-white border border-slate-300 text-sm rounded-sm px-3 py-2.5 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-colors resize-y"
              />
            </div>

            <div className="p-5 bg-slate-50 border border-slate-200 rounded-sm">
              <label className="block text-[11px] font-black text-slate-700 uppercase tracking-wider mb-3">
                Event Highlights
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Tag className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="e.g., Live Music, Networking Dinner"
                    value={highlightInput}
                    onChange={(e) => setHighlightInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addHighlight())}
                    className="w-full bg-white border border-slate-300 text-sm rounded-sm pl-10 pr-3 py-2.5 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-colors"
                  />
                </div>
                <button
                  type="button"
                  onClick={addHighlight}
                  className="bg-slate-800 text-white px-5 py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-slate-900 transition-colors flex items-center justify-center gap-1 shrink-0 shadow-sm"
                >
                  <Plus size={14} /> Add Focus
                </button>
              </div>

              {highlights.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-200 border-dashed">
                  {highlights.map((h, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1.5 bg-white text-indigo-800 px-3 py-1.5 rounded-sm text-[10px] font-bold uppercase tracking-widest border border-indigo-200 shadow-sm"
                    >
                      {h.title}
                      <button 
                        type="button" 
                        onClick={() => removeHighlight(index)}
                        className="text-slate-400 hover:text-red-500 transition-colors ml-1"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`flex items-center gap-2 bg-[#0A192F] text-white px-6 py-2.5 rounded-sm text-[11px] font-bold uppercase tracking-wider transition-colors ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#112240] shadow-sm'}`}
              >
                {isSubmitting ? "Processing..." : (
                  <>
                    <UploadCloud size={14} /> Deploy Reunion
                  </>
                )}
              </button>
            </div>

          </form>
        </div>
      </div>

      {/* DIRECTORY SECTION */}
      <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden flex flex-col">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <CalendarDays size={16} className="text-indigo-700" /> Reunion Directory
          </h2>
          <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2.5 py-1 rounded-sm uppercase tracking-widest">
            Total: {reunions.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white border-b-2 border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4 w-1/3">Event Details</th>
                <th className="px-6 py-4">Schedule & Location</th>
                <th className="px-6 py-4">Visuals</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reunions.length > 0 ? (
                reunions.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50 transition-colors group">
                    
                    <td className="px-6 py-5 align-top">
                      <p className="text-sm font-bold text-slate-900 truncate max-w-[200px] md:max-w-xs">{r.title}</p>
                      
                      {/* TRUNCATED DESCRIPTION WITH READ MORE */}
                      <div className="mt-1.5 max-w-[200px] md:max-w-xs">
                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed font-medium">
                          {r.description}
                        </p>
                        {r.description?.length > 80 && (
                          <button 
                            onClick={() => setShowTextModal({ title: r.title, text: r.description })}
                            className="text-indigo-600 text-[10px] font-bold uppercase tracking-widest mt-1 hover:underline block"
                          >
                            Read More
                          </button>
                        )}
                      </div>
                      
                      {r.highlights && r.highlights.length > 0 && (
                        <div className="flex gap-1 mt-2">
                          <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-1.5 py-0.5 rounded-sm">
                            {r.highlights.length} Highlights
                          </span>
                        </div>
                      )}
                    </td>

                    <td className="px-6 py-5 align-top">
                      <p className="text-xs font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                        <CalendarDays size={12} className="text-slate-400" />
                        {new Date(r.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider truncate max-w-[150px] flex items-center gap-1.5">
                        <MapPin size={12} className="text-slate-400" />
                        {r.location}
                      </p>
                    </td>

                    <td className="px-6 py-5 align-top">
                      {r.bannerImage ? (
                        <div 
                          className="w-14 h-10 rounded-sm border border-slate-200 overflow-hidden bg-slate-50 shadow-sm relative group/img cursor-pointer"
                          onClick={() => setShowImageModal(`http://localhost:8000/${r.bannerImage}`)}
                        >
                          <img
                            src={`http://localhost:8000/${r.bannerImage}`}
                            alt="event cover"
                            className="w-full h-full object-cover"
                            onError={(e) => { e.target.src = "https://via.placeholder.com/150?text=No+Image" }}
                          />
                          <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                            <Maximize2 size={12} className="text-white" />
                          </div>
                        </div>
                      ) : (
                        <div className="w-14 h-10 rounded-sm border border-slate-200 bg-slate-50 flex items-center justify-center text-slate-300">
                          <ImageIcon size={18} />
                        </div>
                      )}
                    </td>

                    <td className="px-6 py-5 align-top text-right">
                       <div className="flex items-center justify-end gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        
                        <button
                          onClick={() => handleView(r._id)}
                          className="p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 rounded-sm transition-colors border border-transparent hover:border-slate-200"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        
                        <button
                          onClick={() => handleEdit(r._id)}
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-sm transition-colors border border-transparent hover:border-indigo-200"
                          title="Edit Record"
                        >
                          <Edit size={16} />
                        </button>
                        
                        <button
                          onClick={() => handleDelete(r._id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700 rounded-sm transition-colors border border-transparent hover:border-red-200"
                          title="Delete Record"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-16 text-center bg-slate-50/50 border-t border-slate-100">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <Activity size={32} className="mb-3 opacity-40" />
                      <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">No reunions found</p>
                      <p className="text-xs mt-1 font-medium text-slate-400">Configure your first reunion above.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- IMAGE VIEW MODAL --- */}
      <AnimatePresence>
        {showImageModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm" onClick={() => setShowImageModal(null)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative z-10 max-w-4xl w-full flex flex-col items-center">
              <button onClick={() => setShowImageModal(null)} className="absolute -top-10 right-0 text-white hover:text-red-400 transition-colors"><X size={24} /></button>
              <img src={showImageModal} alt="Full View" className="max-h-[80vh] w-auto object-contain border border-slate-700 shadow-2xl rounded-sm bg-black" />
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
                <h2 className="text-lg font-black text-slate-900 leading-tight pr-6">{showTextModal.title}</h2>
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

export default ReunionAdmin;