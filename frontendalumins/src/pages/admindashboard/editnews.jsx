import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, Save, X, Edit, UploadCloud, Image as ImageIcon, Info } from "lucide-react";

const EditNews = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);

  useEffect(() => {
    const fetchNewsData = async () => {
      try {
        const res = await axios.get(`http://localhost:8000/api/v1/news/admin/${id}`, {
          withCredentials: true
        });
        
        if (res.data?.data) {
          const newsData = res.data.data;
          setTitle(newsData.title || "");
          setDescription(newsData.description || "");
          
          if (newsData.image) {
            setPreview(`http://localhost:8000/${newsData.image}`);
          }
        }
      } catch (err) {
        console.error("Error fetching news:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchNewsData();
  }, [id]);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    
    // Only append image if a new one was selected
    if (image) {
      formData.append("image", image);
    }

    try {
      await axios.put(
        `http://localhost:8000/api/v1/news/admin/${id}`,
        formData,
        {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" }
        }
      );

      navigate("/admin-dashboard/manage-news"); // Or wherever your news list is mapped
    } catch (err) {
      console.error("Update Error:", err);
      alert("Failed to update the news article.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F7F9] flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[#1e3a8a] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7F9] text-slate-900 font-sans pb-20 selection:bg-indigo-100">
      
      {/* Formal Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate(-1)}
              className="p-1.5 hover:bg-slate-100 rounded-sm text-slate-500 transition-colors"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>
            <h2 className="font-semibold text-lg text-slate-950 tracking-tight flex items-center gap-2">
              <Edit size={18} className="text-slate-400 hidden sm:block" />
              Update News Article
            </h2>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">
        
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden flex flex-col">
          
          <div className="p-8 space-y-8">
            
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-sm flex gap-3 text-slate-600">
              <Info size={18} className="shrink-0 text-indigo-600 mt-0.5" />
              <p className="text-xs font-medium leading-relaxed">
                Updating an article will automatically revert its status back to "Draft". You will need to re-publish it from the management dashboard after saving these changes.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              
              {/* Title Field */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                  Headline / Title <span className="text-red-500"></span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  
                  placeholder="Enter a catchy headline..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-sm px-4 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all"
                />
              </div>

              {/* Cover Image Field */}
              <div>
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <ImageIcon size={14} className="text-slate-400" /> Cover Image
                </label>
                
                <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                  {/* File Upload Button */}
                  <div className="relative overflow-hidden inline-block shrink-0">
                    <button type="button" className="flex items-center gap-2 bg-slate-100 border border-slate-300 text-slate-700 px-5 py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-slate-200 transition-colors shadow-sm">
                      <UploadCloud size={16} /> Choose New File
                    </button>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="absolute left-0 top-0 opacity-0 cursor-pointer h-full w-full"
                    />
                  </div>

                  {/* Preview Box */}
                  <div className="w-full sm:w-64 h-36 border border-slate-200 bg-slate-50 rounded-sm overflow-hidden flex items-center justify-center p-1 relative group">
                    {preview ? (
                      <>
                        <img src={preview} alt="preview" className="w-full h-full object-cover rounded-sm" />
                        <div className="absolute inset-0 bg-slate-900/50 hidden group-hover:flex items-center justify-center text-white text-[10px] font-black uppercase tracking-widest transition-all pointer-events-none">
                          Current Media
                        </div>
                      </>
                    ) : (
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No Image Set</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Description Field */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                  Full Description <span className="text-red-500"></span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="8"
                  
                  placeholder="Write the complete news article or announcement here..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-sm px-4 py-4 text-sm font-medium text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all resize-y"
                />
              </div>

            </div>

          </div>

          {/* Footer Actions */}
          <div className="bg-slate-50 px-8 py-5 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2.5 bg-white border border-slate-300 text-slate-600 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors shadow-sm"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={submitting}
              className={`px-8 py-2.5 bg-[#0A192F] text-white rounded-sm text-[11px] font-black uppercase tracking-widest shadow-sm transition-all flex items-center justify-center gap-2 ${submitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#112240]'}`}
            >
              {submitting ? "Processing..." : (
                <>
                  <Save size={14} /> Save Changes
                </>
              )}
            </button>
          </div>

        </form>

      </main>
    </div>
  );
};

export default EditNews;