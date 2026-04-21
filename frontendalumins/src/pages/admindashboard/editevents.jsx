import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  ArrowLeft, Save, Edit, UploadCloud, Image as ImageIcon, 
  Info, CalendarDays, MapPin, Users 
} from "lucide-react";

const EditEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    eventDate: "",
    location: "",
    maxParticipants: ""
  });
  
  const [image, setImage] = useState(null);

  useEffect(() => {
    const fetchEventData = async () => {
      try {
        const res = await axios.get(`http://localhost:8000/api/v1/events/admin/${id}`, {
          withCredentials: true
        });
        
        if (res.data?.data) {
          const event = res.data.data;
          
          // Format date for <input type="date"> (YYYY-MM-DD)
          const formattedDate = event.eventDate ? new Date(event.eventDate).toISOString().split('T')[0] : "";

          setFormData({
            title: event.title || "",
            description: event.description || "",
            eventDate: formattedDate,
            location: event.location || "",
            maxParticipants: event.maxParticipants || ""
          });
          
          if (event.image) {
            setPreview(`http://localhost:8000/${event.image}`);
          }
        }
      } catch (err) {
        console.error("Error fetching event:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEventData();
  }, [id]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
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

    const submitData = new FormData();
    submitData.append("title", formData.title);
    submitData.append("description", formData.description);
    submitData.append("eventDate", formData.eventDate);
    submitData.append("location", formData.location);
    if (formData.maxParticipants) submitData.append("maxParticipants", formData.maxParticipants);
    
    // Only append image if a new one was selected
    if (image) {
      submitData.append("image", image);
    }

    try {
      await axios.put(
        `http://localhost:8000/api/v1/events/admin/${id}`,
        submitData,
        {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" }
        }
      );

      navigate(-1); // Go back to the previous page (event details or event list)
    } catch (err) {
      console.error("Update Error:", err);
      alert("Failed to update the event.");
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
              Update Event Record
            </h2>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">
        
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden flex flex-col">
          
          <div className="p-8 space-y-8">
            
            {/* Context Box */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-sm flex gap-3 text-slate-600">
              <Info size={18} className="shrink-0 text-indigo-600 mt-0.5" />
              <p className="text-xs font-medium leading-relaxed">
                Make changes to the event schedule, details, or imagery below. Ensure dates and locations are finalized to avoid confusing attendees.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Title */}
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                  Event Title <span className="text-red-500"></span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  
                  placeholder="e.g., Annual Tech Summit 2026"
                  className="w-full bg-slate-50 border border-slate-300 rounded-sm px-4 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all"
                />
              </div>

              {/* Date */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                  Event Date <span className="text-red-500"></span>
                </label>
                <div className="relative">
                  <input
                    type="date"
                    name="eventDate"
                    value={formData.eventDate}
                    onChange={handleChange}
                    
                    className="w-full bg-slate-50 border border-slate-300 rounded-sm pl-10 pr-3 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all"
                  />
                  <CalendarDays size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              {/* Location */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                  Location <span className="text-red-500"></span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                  
                    placeholder="e.g., Main Auditorium"
                    className="w-full bg-slate-50 border border-slate-300 rounded-sm pl-10 pr-3 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all"
                  />
                  <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              {/* Max Participants */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                  Max Participants <span className="text-slate-400 normal-case font-medium">(Optional)</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    name="maxParticipants"
                    value={formData.maxParticipants}
                    onChange={handleChange}
                    min="1"
                    placeholder="e.g., 500"
                    className="w-full bg-slate-50 border border-slate-300 rounded-sm pl-10 pr-3 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all"
                  />
                  <Users size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              {/* Cover Image Field */}
              <div className="flex flex-col gap-2 md:col-span-2 mt-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest flex items-center gap-2">
                  <ImageIcon size={14} className="text-slate-400" /> Event Banner
                </label>
                
                <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                  <div className="relative overflow-hidden inline-block shrink-0">
                    <button type="button" className="flex items-center gap-2 bg-slate-100 border border-slate-300 text-slate-700 px-5 py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-slate-200 transition-colors shadow-sm">
                      <UploadCloud size={16} /> Change Graphic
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
                          Current Media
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
                  Full Description <span className="text-red-500"></span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="6"
                  
                  placeholder="Detail the agenda, speakers, and instructions..."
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

export default EditEvent;