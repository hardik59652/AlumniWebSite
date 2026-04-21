import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  ArrowLeft, Save, Edit, UploadCloud, Image as ImageIcon, 
  Info, CalendarDays, MapPin, Tag, Plus, X 
} from "lucide-react";

const EditReunion = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [image, setImage] = useState(null);
  
  const [highlightInput, setHighlightInput] = useState("");
  const [highlights, setHighlights] = useState([]);

  useEffect(() => {
    const fetchReunionData = async () => {
      try {
        const res = await axios.get(`http://localhost:8000/api/v1/reunion/admin/${id}`, {
          withCredentials: true
        });
        
        if (res.data?.data) {
          const r = res.data.data;
          
          // Format date for <input type="date"> (YYYY-MM-DD)
          const formattedDate = r.date ? new Date(r.date).toISOString().split('T')[0] : "";

          setTitle(r.title || "");
          setDescription(r.description || "");
          setDate(formattedDate);
          setLocation(r.location || "");
          setHighlights(r.highlights || []);
          
          if (r.bannerImage) {
            setPreview(`http://localhost:8000/${r.bannerImage}`);
          }
        }
      } catch (err) {
        console.error("Error fetching reunion:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReunionData();
  }, [id]);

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
    formData.append("date", date);
    formData.append("location", location);
    formData.append("highlights", JSON.stringify(highlights));
    
    if (image) {
      formData.append("bannerImage", image);
    }

    try {
      await axios.put(
        `http://localhost:8000/api/v1/reunion/admin/${id}`,
        formData,
        {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" }
        }
      );

      navigate(-1); 
    } catch (err) {
      console.error("Update Error:", err);
      alert("Failed to update the reunion.");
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
              Update Reunion Record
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
                Make changes to the reunion event details below. Updating tags (Highlights) will refresh the focus areas for alumni viewing the page.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Title Field */}
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                  Reunion Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Class of 2016 - 10 Year Reunion"
                  className="w-full bg-slate-50 border border-slate-300 rounded-sm px-4 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all"
                />
              </div>

              {/* Location */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                  Location
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Ahmedabad"
                    className="w-full bg-slate-50 border border-slate-300 rounded-sm pl-10 pr-3 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all"
                  />
                  <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              {/* Date */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                  Event Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-sm pl-10 pr-3 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all"
                  />
                  <CalendarDays size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              {/* Highlights/Tags Manager */}
              <div className="flex flex-col gap-2 md:col-span-2 p-5 bg-slate-50 border border-slate-200 rounded-sm">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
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
                    <Plus size={14} /> Add Tag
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

              {/* Cover Image Field */}
              <div className="flex flex-col gap-2 md:col-span-2 mt-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest flex items-center gap-2">
                  <ImageIcon size={14} className="text-slate-400" /> Banner Image
                </label>
                
                <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                  <div className="relative overflow-hidden inline-block shrink-0">
                    <button type="button" className="flex items-center gap-2 bg-slate-100 border border-slate-300 text-slate-700 px-5 py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-slate-200 transition-colors shadow-sm">
                      <UploadCloud size={16} /> Select New File
                    </button>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="absolute left-0 top-0 opacity-0 cursor-pointer h-full w-full"
                    />
                  </div>

                  <div className="w-full sm:w-64 h-36 border border-slate-200 bg-slate-50 rounded-sm overflow-hidden flex items-center justify-center p-1 relative group">
                    {preview ? (
                      <>
                        <img src={preview} alt="preview" className="w-full h-full object-cover rounded-sm" />
                        <div className="absolute inset-0 bg-slate-900/50 hidden group-hover:flex items-center justify-center text-white text-[10px] font-black uppercase tracking-widest transition-all pointer-events-none">
                          Current Banner
                        </div>
                      </>
                    ) : (
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No Banner Set</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Description Field */}
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                  Full Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="6"
                  placeholder="Detail the agenda, dress code, and timeline..."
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

export default EditReunion;