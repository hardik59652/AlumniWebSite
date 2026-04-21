import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  UploadCloud, CheckCircle, Newspaper, Image as ImageIcon, 
  Activity, FileText, Eye, Edit, Trash2, X, Maximize2 
} from "lucide-react";

const News = () => {
  const navigate = useNavigate();
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [newsList, setNewsList] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modals for truncation and image view
  const [showTextModal, setShowTextModal] = useState(null);
  const [showImageModal, setShowImageModal] = useState(null);

  const fetchNews = async () => {
    try {
      const res = await axios.get(
        "http://localhost:8000/api/v1/news/admin/all",
        { withCredentials: true }
      );
      setNewsList(res.data.data || []);
    } catch (err) {
      console.error("Error fetching news:", err);
    }
  };

  useEffect(() => {
    fetchNews(); 

    const intervalId = setInterval(() => {
      fetchNews();
    }, 10000); 

    return () => clearInterval(intervalId);
  }, []);

  const handleCreateNews = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    if (image) formData.append("image", image);

    try {
      await axios.post(
        "http://localhost:8000/api/v1/news/create",
        formData,
        {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" }
        }
      );

      fetchNews();
      setTitle("");
      setDescription("");
      setImage(null);
      
      const fileInput = document.getElementById("news-image");
      if (fileInput) fileInput.value = "";

      alert("News drafted successfully.");
    } catch (err) {
      console.error("Drafting Error:", err);
      alert("Failed to draft news.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePublish = async (id) => {
    const confirmPublish = window.confirm("Are you sure you want to publish this news? It will be visible to all users immediately.");
    if (!confirmPublish) return;

    try {
      await axios.patch(
        `http://localhost:8000/api/v1/news/publish/${id}`,
        {},
        { withCredentials: true }
      );
      fetchNews();
    } catch (err) {
      console.error("Publish Error:", err);
      alert("Failed to publish news.");
    }
  };

  const handleView = (id) => {
    navigate(`/admin-dashboard/news-details/${id}`);
  };

  const handleEdit = (id) => {
    navigate(`/admin-dashboard/edit-news/${id}`);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this news item? This action is permanent.");
    if (!confirmDelete) return;

    try {
      await axios.delete(
        `http://localhost:8000/api/v1/news/admin/${id}`,
        { withCredentials: true }
      );
      setNewsList(prev => prev.filter(news => news._id !== id));
    } catch (err) {
      console.error("Delete Error:", err);
      alert("Failed to delete the news record. Please try again.");
    }
  };

  return (
    <div className="space-y-8 font-sans text-slate-800">
      
      <div className="flex items-center justify-between mb-6 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 rounded-sm flex items-center justify-center text-indigo-700">
            <Newspaper size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 uppercase tracking-wide leading-tight">News & Announcements</h1>
          </div>
        </div>
      </div>

      {/* DRAFTING SECTION */}
      <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <FileText size={16} className="text-slate-400" />
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
            Draft New Update
          </h2>
        </div>

        <div className="p-6">
          <form onSubmit={handleCreateNews} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Headline / Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter a catchy headline..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full bg-white border border-slate-300 text-sm rounded-sm px-3 py-2.5 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Cover Image <span className="text-slate-400 normal-case font-medium">(Optional)</span>
                </label>
                <input
                  type="file"
                  id="news-image"
                  accept="image/*"
                  onChange={(e) => setImage(e.target.files[0])}
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-[10px] file:uppercase file:tracking-widest file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 file:cursor-pointer file:transition-colors border border-slate-300 rounded-sm cursor-pointer bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Full Description <span className="text-red-500">*</span>
              </label>
              <textarea
                placeholder="Write the complete news article or announcement here..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows="4"
                className="w-full bg-white border border-slate-300 text-sm rounded-sm px-3 py-2.5 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-colors resize-y"
              />
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`flex items-center gap-2 bg-[#0A192F] text-white px-6 py-2.5 rounded-sm text-[11px] font-bold uppercase tracking-wider transition-colors ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#112240] shadow-sm'}`}
              >
                {isSubmitting ? "Saving..." : (
                  <>
                    <UploadCloud size={14} /> Save Draft
                  </>
                )}
              </button>
            </div>

          </form>
        </div>
      </div>

      {/* LIST SECTION */}
      <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden flex flex-col">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Newspaper size={16} className="text-indigo-700" /> Published & Drafts
          </h2>
          <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2.5 py-1 rounded-sm uppercase tracking-widest">
            Total: {newsList.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white border-b-2 border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4 w-5/12">News Details</th>
                <th className="px-6 py-4">Visuals</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {newsList.length > 0 ? (
                newsList.map((news) => (
                  <tr key={news._id} className="hover:bg-slate-50 transition-colors group">
                    
                    <td className="px-6 py-5 align-top">
                      <p className="text-sm font-bold text-slate-900 truncate max-w-[250px] md:max-w-[350px] leading-tight">{news.title}</p>
                      
                      {/* TRUNCATED DESCRIPTION WITH READ MORE */}
                      <div className="mt-1.5 max-w-[250px] md:max-w-[350px]">
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-medium">
                          {news.description}
                        </p>
                        {news.description?.length > 100 && (
                          <button 
                            onClick={() => setShowTextModal({ title: news.title, text: news.description })}
                            className="text-indigo-600 text-[10px] font-bold uppercase tracking-widest mt-1 hover:underline block"
                          >
                            Read More
                          </button>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-5 align-top">
                      {news.image ? (
                        <div 
                          className="w-14 h-10 rounded-sm border border-slate-200 overflow-hidden bg-slate-50 shadow-sm relative group/img cursor-pointer"
                          onClick={() => setShowImageModal(`http://localhost:8000/${news.image}`)}
                        >
                          <img
                            src={`http://localhost:8000/${news.image}`}
                            alt="news cover"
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

                    <td className="px-6 py-5 align-top">
                      {news.isPublished ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-sm bg-emerald-50 border border-emerald-200 text-[9px] font-black text-emerald-700 uppercase tracking-widest">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span> Published
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-sm bg-amber-50 border border-amber-200 text-[9px] font-black text-amber-700 uppercase tracking-widest">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5"></span> Draft
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-5 align-top text-right">
                      <div className="flex items-center justify-end gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        
                        {!news.isPublished && (
                          <button
                            onClick={() => handlePublish(news._id)}
                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-sm transition-colors border border-transparent hover:border-emerald-200"
                            title="Publish"
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}
                        
                        <button
                          onClick={() => handleView(news._id)}
                          className="p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 rounded-sm transition-colors border border-transparent hover:border-slate-200"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        
                        <button
                          onClick={() => handleEdit(news._id)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-sm transition-colors border border-transparent hover:border-blue-200"
                          title="Edit Record"
                        >
                          <Edit size={16} />
                        </button>
                        
                        <button
                          onClick={() => handleDelete(news._id)}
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
                      <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">No records found</p>
                      <p className="text-xs mt-1 font-medium text-slate-400">Draft your first announcement above.</p>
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

export default News;