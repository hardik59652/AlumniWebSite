import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, MapPin, Clock, X, 
  Newspaper, Sparkles, ChevronRight, AlertCircle, Maximize2
} from 'lucide-react';
import axios from 'axios';

const NewsEventsPage = () => {
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Modals for expanding content
  const [showImageModal, setShowImageModal] = useState(null);
  const [showTextModal, setShowTextModal] = useState(null);
  
  const [eventsData, setEventsData] = useState([]);
  const [newsData, setNewsData] = useState([]);
  const [isDataLoading, setIsDataLoading] = useState(true);

  const fetchNewsAndEvents = async () => {
    try {
      const [newsRes, eventsRes] = await Promise.all([
        axios.get("http://localhost:8000/api/v1/news/published", { withCredentials: true }),
        axios.get("http://localhost:8000/api/v1/events/published", { withCredentials: true })
      ]);

      if (newsRes.data?.data) setNewsData(newsRes.data.data);
      if (eventsRes.data?.data) setEventsData(eventsRes.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsDataLoading(false);
    }
  };

  useEffect(() => {
    fetchNewsAndEvents();

    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') fetchNewsAndEvents();
    }, 15000); // Increased polling to 15s to reduce server load

    return () => clearInterval(intervalId);
  }, []);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const registerForEvent = async () => {
    if (!selectedEvent) return;
    
    try {
      setLoading(true);
      
      const res = await axios.post(`http://localhost:8000/api/v1/events/register/${selectedEvent._id}`, {}, {
        withCredentials: true
      });
      
      if (res.data) {
        alert("Successfully registered!");
        setShowRegisterModal(false);
      }
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Failed to register.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7F9] font-sans text-slate-900 pb-20 selection:bg-blue-100">
      
      {/* --- HEADER --- */}
      <section className="bg-[#1e3a8a] text-white py-16 px-6 border-b border-blue-900 relative">
        <div className="max-w-6xl mx-auto flex flex-col justify-center gap-4 relative z-10">
          <div className="inline-flex items-center gap-2 bg-blue-900/50 border border-blue-700/50 px-3 py-1.5 rounded-sm text-[10px] font-black uppercase tracking-widest w-max mb-2">
            <Sparkles size={12} className="text-yellow-400" /> What's New at VGEC
          </div>
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight leading-tight">
            Legacy <span className="text-blue-300">&</span> Updates
          </h1>
          <p className="text-blue-200 text-sm font-medium max-w-2xl mt-2">
            Stay connected with campus milestones, achievements, and exclusive global alumni events.
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-6 py-12 flex flex-col gap-20">
        
        {/* ==================================
            NEWS SECTION (Top)
        ================================== */}
        <section className="space-y-8">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em] flex items-center gap-2">
              <Newspaper size={16} className="text-blue-700" /> Latest News
            </h2>
            <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded-sm text-[10px] font-bold">
              {newsData.length}
            </span>
          </div>
          
          {isDataLoading ? (
            <div className="flex justify-center py-20">
              <div className="w-6 h-6 border-2 border-slate-300 border-t-[#1e3a8a] rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {newsData.length > 0 ? newsData.map((news, i) => (
                <motion.div 
                  key={news._id}
                  initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  className="bg-white border border-slate-200 rounded-sm shadow-sm hover:shadow-md hover:border-blue-200 transition-all flex flex-col group overflow-hidden"
                >
                  {/* IMAGE SECTION with Hover Overlay */}
                  <div className="h-48 overflow-hidden bg-slate-100 border-b border-slate-200 relative">
                    <img
                      src={`http://localhost:8000/${news.image}`}
                      alt={news.title}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = "https://via.placeholder.com/400x200?text=No+Image" }}
                    />
                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                       <button 
                         onClick={() => setShowImageModal(`http://localhost:8000/${news.image}`)}
                         className="bg-white/90 text-slate-900 px-4 py-2 rounded-sm text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-white transition-colors"
                       >
                         <Maximize2 size={14} /> View Media
                       </button>
                    </div>
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="text-lg font-black text-slate-900 mb-2 leading-tight">
                      {news.title}
                    </h3>
                    
                    <div className="flex-1 mb-6">
                      <p className="text-sm text-slate-600 line-clamp-3 font-medium leading-relaxed">
                        {news.description}
                      </p>
                      {news.description?.length > 120 && (
                        <button 
                          onClick={() => setShowTextModal({ title: news.title, text: news.description })}
                          className="text-[#1e3a8a] text-[10px] font-black uppercase tracking-widest mt-2 hover:underline"
                        >
                          Read More
                        </button>
                      )}
                    </div>

                    <div className="flex justify-between items-center pt-4 border-t border-slate-100 mt-auto">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        {formatDate(news.publishedAt)}
                      </span>
                      {news.category && (
                        <span className="bg-slate-50 text-[#1e3a8a] px-2 py-1 rounded-sm text-[9px] font-black uppercase tracking-widest border border-slate-200">
                          {news.category}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              )) : (
                <div className="col-span-full text-center py-16 bg-white border border-slate-200 rounded-sm shadow-sm">
                   <p className="text-slate-500 font-bold text-[11px] uppercase tracking-widest">No news available at the moment.</p>
                </div>
              )}
            </div>
          )}
        </section>


        {/* ==================================
            EVENTS SECTION (Bottom)
        ================================== */}
        <section className="space-y-8">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em] flex items-center gap-2">
              <Calendar size={16} className="text-blue-700" /> Upcoming Events
            </h2>
            <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded-sm text-[10px] font-bold">
              {eventsData.length}
            </span>
          </div>

          {isDataLoading ? (
            <div className="flex justify-center py-20">
              <div className="w-6 h-6 border-2 border-slate-300 border-t-[#1e3a8a] rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {eventsData.length > 0 ? eventsData.map((event, i) => (
                <motion.div
                  key={event._id}
                  initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  className="bg-white border border-slate-200 border-l-4 border-l-blue-700 rounded-sm shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex flex-col group overflow-hidden"
                >
                  
                  {/* Event Image with Hover */}
                  <div className="h-40 bg-slate-100 border-b border-slate-200 overflow-hidden relative">
                    <img
                      src={`http://localhost:8000/${event.image}`}
                      alt={event.title}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = "https://via.placeholder.com/400x150?text=Event+Image" }}
                    />
                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                       <button 
                         onClick={() => setShowImageModal(`http://localhost:8000/${event.image}`)}
                         className="bg-white/90 text-slate-900 px-4 py-2 rounded-sm text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-white transition-colors"
                       >
                         <Maximize2 size={14} /> View Flyer
                       </button>
                    </div>
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <h4 className="font-black text-slate-900 text-lg leading-tight mb-4">
                      {event.title}
                    </h4>

                    {/* Truncated Description */}
                    {event.description && (
                      <div className="mb-6">
                        <p className="text-sm text-slate-600 line-clamp-2 font-medium leading-relaxed">
                          {event.description}
                        </p>
                        {event.description.length > 100 && (
                          <button 
                            onClick={() => setShowTextModal({ title: event.title, text: event.description })}
                            className="text-[#1e3a8a] text-[10px] font-black uppercase tracking-widest mt-1 hover:underline block"
                          >
                            Read Details
                          </button>
                        )}
                      </div>
                    )}

                    <div className="space-y-3 mb-6 bg-slate-50 p-4 border border-slate-100 rounded-sm flex-1">
                      <p className="text-[10px] text-slate-700 flex items-center gap-2 font-black uppercase tracking-wider">
                        <Calendar size={14} className="text-blue-600 shrink-0"/> {formatDate(event.eventDate)}
                      </p>
                      {event.time && (
                        <p className="text-[10px] text-slate-700 flex items-center gap-2 font-black uppercase tracking-wider">
                          <Clock size={14} className="text-blue-600 shrink-0"/> {event.time}
                        </p>
                      )}
                      <p className="text-[10px] text-slate-700 flex items-start gap-2 font-black uppercase tracking-wider">
                        <MapPin size={14} className="text-blue-600 shrink-0 mt-0.5"/> 
                        <span className="leading-snug">{event.location}</span>
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedEvent(event);
                        setShowRegisterModal(true);
                      }}
                      className="w-full bg-[#1e3a8a] text-white hover:bg-blue-900 py-3 rounded-sm text-[11px] font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-2 mt-auto shadow-sm"
                    >
                      Register Now <ChevronRight size={14} />
                    </button>
                  </div>
                </motion.div>
              )) : (
                <div className="col-span-full text-center py-16 bg-white border border-slate-200 rounded-sm shadow-sm">
                   <p className="text-slate-500 font-bold text-[11px] uppercase tracking-widest">No upcoming events.</p>
                </div>
              )}
            </div>
          )}
        </section>

      </main>
      
      {/* ==================================
          MODALS
      ================================== */}

      {/* Registration Confirmation Modal */}
      <AnimatePresence>
        {showRegisterModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setShowRegisterModal(false)}
            />
            <motion.div
              initial={{ scale: 0.98, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.98, opacity: 0, y: 10 }}
              className="bg-white rounded-sm w-full max-w-sm shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-2">
                 <AlertCircle size={16} className="text-[#1e3a8a]" />
                 <h2 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.15em]">
                   Confirm Registration
                 </h2>
              </div>
              
              <div className="p-6">
                <p className="text-sm text-slate-600 mb-6 leading-relaxed font-medium">
                  Are you sure you want to register for: <br/>
                  <span className="font-black text-slate-900 block mt-2 text-base">{selectedEvent?.title}</span>
                </p>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    onClick={() => setShowRegisterModal(false)}
                    className="px-4 py-2 border border-slate-300 rounded-sm text-slate-700 text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={registerForEvent}
                    disabled={loading}
                    className={`px-6 py-2 rounded-sm bg-[#1e3a8a] text-white text-[10px] font-black uppercase tracking-widest transition-colors shadow-sm ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-900'}`}
                  >
                    {loading ? "Registering..." : "Confirm"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Full Image View Modal */}
      <AnimatePresence>
        {showImageModal && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm" onClick={() => setShowImageModal(null)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative z-10 max-w-4xl w-full flex flex-col items-center">
              <button onClick={() => setShowImageModal(null)} className="absolute -top-10 right-0 text-white hover:text-red-400 transition-colors"><X size={24} /></button>
              <img src={showImageModal} alt="Full View" className="max-h-[80vh] w-auto object-contain border border-slate-700 shadow-2xl rounded-sm bg-black" />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Read More Text Modal */}
      <AnimatePresence>
        {showTextModal && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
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

export default NewsEventsPage;