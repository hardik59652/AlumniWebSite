import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  UploadCloud, CheckCircle, CalendarDays, MapPin, Users, 
  Activity, Image as ImageIcon, Eye, Edit, Trash2, X, Maximize2 
} from "lucide-react";

function ManageEvents() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // States for modals
  const [showTextModal, setShowTextModal] = useState(null);
  const [showImageModal, setShowImageModal] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    eventDate: "",
    location: "",
    maxParticipants: ""
  });

  const [image, setImage] = useState(null);

  const fetchEvents = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/v1/events/all", {
        withCredentials: true
      });
      if (res.data?.data) {
        setEvents(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
    }
  };

  useEffect(() => {
    fetchEvents();
    const intervalId = setInterval(() => {
      fetchEvents();
    }, 10000); 

    return () => clearInterval(intervalId);
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const createEvent = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const form = new FormData();
    form.append("title", formData.title);
    form.append("description", formData.description);
    form.append("eventDate", formData.eventDate);
    form.append("location", formData.location);
    if (formData.maxParticipants) form.append("maxParticipants", formData.maxParticipants);
    if (image) form.append("image", image);

    try {
      await axios.post("http://localhost:8000/api/v1/events/create", form, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" }
      });

      setFormData({ title: "", description: "", eventDate: "", location: "", maxParticipants: "" });
      setImage(null);
      
      const fileInput = document.getElementById('event-image');
      if (fileInput) fileInput.value = '';
      
      fetchEvents();
      alert("Event drafted successfully.");
    } catch (error) {
      console.error(error);
      alert("Network error while creating event.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const publishEvent = async (id) => {
    if (!window.confirm("Publish this event? It will become visible to all alumni immediately.")) return;

    try {
      await axios.patch(`http://localhost:8000/api/v1/events/publish/${id}`, {}, {
        withCredentials: true
      });
      fetchEvents();
    } catch (error) {
      console.error(error);
      alert("Failed to publish event.");
    }
  };

  const handleView = (id) => navigate(`/admin-dashboard/event-details/${id}`);
  const handleEdit = (id) => navigate(`/admin-dashboard/edit-event/${id}`);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this event? This action is permanent.");
    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:8000/api/v1/events/admin/${id}`, {
        withCredentials: true
      });
      setEvents(prev => prev.filter(event => event._id !== id));
    } catch (err) {
      console.error("Delete Error:", err);
      alert("Failed to delete the event.");
    }
  };

  return (
    <div className="space-y-8 font-sans text-slate-800">
      
      {/* Header Section */}
      <div className="flex items-center gap-3 mb-6 border-b border-slate-200 pb-4">
        <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 rounded-sm flex items-center justify-center text-indigo-700">
          <CalendarDays size={20} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 uppercase tracking-wide leading-tight">Event Management</h1>
          <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-0.5">
             Alumni Portal Administration
          </p>
        </div>
      </div>

      {/* DRAFTING SECTION */}
      <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <CalendarDays size={16} className="text-slate-400" />
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
            Draft New Event
          </h2>
        </div>

        <div className="p-6">
          <form onSubmit={createEvent} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Event Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  placeholder="e.g., Annual Tech Summit 2026"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full bg-white border border-slate-300 text-sm rounded-sm px-3 py-2.5 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Event Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="eventDate"
                  value={formData.eventDate}
                  onChange={handleChange}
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
                    name="location"
                    placeholder="e.g., VGEC Campus, Ahmedabad"
                    value={formData.location}
                    onChange={handleChange}
                    required
                    className="w-full bg-white border border-slate-300 text-sm rounded-sm pl-10 pr-3 py-2.5 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-colors"
                  />
                  <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Max Participants <span className="text-slate-400 normal-case font-medium">(Optional)</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    name="maxParticipants"
                    placeholder="e.g., 500"
                    min="1"
                    value={formData.maxParticipants}
                    onChange={handleChange}
                    className="w-full bg-white border border-slate-300 text-sm rounded-sm pl-10 pr-3 py-2.5 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-colors"
                  />
                  <Users size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Event Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                placeholder="Detail the agenda, speakers, and instructions for attendees..."
                value={formData.description}
                onChange={handleChange}
                required
                rows="3"
                className="w-full bg-white border border-slate-300 text-sm rounded-sm px-3 py-2.5 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-colors resize-y"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Event Banner / Image <span className="text-slate-400 normal-case font-medium">(Optional)</span>
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="file"
                  id="event-image"
                  accept="image/*"
                  onChange={(e) => setImage(e.target.files[0])}
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-[10px] file:uppercase file:tracking-widest file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 file:cursor-pointer file:transition-colors border border-slate-300 rounded-sm cursor-pointer bg-white"
                />
              </div>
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

      {/* DIRECTORY SECTION */}
      <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden flex flex-col">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <CalendarDays size={16} className="text-indigo-700" /> Event Directory
          </h2>
          <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2.5 py-1 rounded-sm uppercase tracking-widest">
            Total: {events.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white border-b-2 border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4 w-1/3">Event Details</th>
                <th className="px-6 py-4">Schedule & Location</th>
                <th className="px-6 py-4">Visuals</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.length > 0 ? (
                events.map((event) => (
                  <tr key={event._id} className="hover:bg-slate-50 transition-colors group">
                    
                    <td className="px-6 py-5 align-top">
                      <p className="text-sm font-bold text-slate-900 truncate max-w-[200px] md:max-w-xs">{event.title}</p>
                      
                      {/* TRUNCATED DESCRIPTION WITH READ MORE */}
                      <div className="mt-1.5 max-w-[200px] md:max-w-xs">
                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed font-medium">
                          {event.description}
                        </p>
                        {event.description?.length > 80 && (
                          <button 
                            onClick={() => setShowTextModal({ title: event.title, text: event.description })}
                            className="text-indigo-600 text-[10px] font-bold uppercase tracking-widest mt-1 hover:underline block"
                          >
                            Read More
                          </button>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-5 align-top">
                      <p className="text-xs font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                        <CalendarDays size={12} className="text-slate-400" />
                        {new Date(event.eventDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider truncate max-w-[150px] flex items-center gap-1.5">
                        <MapPin size={12} className="text-slate-400" />
                        {event.location}
                      </p>
                    </td>

                    <td className="px-6 py-5 align-top">
                      {event.image ? (
                        <div 
                          className="w-14 h-10 rounded-sm border border-slate-200 overflow-hidden bg-slate-50 shadow-sm relative group/img cursor-pointer"
                          onClick={() => setShowImageModal(`http://localhost:8000/${event.image}`)}
                        >
                          <img
                            src={`http://localhost:8000/${event.image}`}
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

                    <td className="px-6 py-5 align-top">
                      {event.status === "published" || event.status === "Published" ? (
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
                        
                        {(event.status === "draft" || event.status === "Draft") && (
                          <button
                            onClick={() => publishEvent(event._id)}
                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-sm transition-colors border border-transparent hover:border-emerald-200"
                            title="Publish"
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}
                        
                        <button
                          onClick={() => handleView(event._id)}
                          className="p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 rounded-sm transition-colors border border-transparent hover:border-slate-200"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        
                        <button
                          onClick={() => handleEdit(event._id)}
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-sm transition-colors border border-transparent hover:border-indigo-200"
                          title="Edit Record"
                        >
                          <Edit size={16} />
                        </button>
                        
                        <button
                          onClick={() => handleDelete(event._id)}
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
                  <td colSpan="5" className="px-6 py-16 text-center bg-slate-50/50 border-t border-slate-100">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <Activity size={32} className="mb-3 opacity-40" />
                      <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">No events found</p>
                      <p className="text-xs mt-1 font-medium text-slate-400">Draft your first event above.</p>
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
}

export default ManageEvents;