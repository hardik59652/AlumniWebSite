import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  User, Clock, ArrowLeft, 
  CheckCircle2, XCircle, Info, Heart, 
  Edit, Trash2, X, ShieldAlert 
} from "lucide-react";

const MyVolunteer = () => {
  const navigate = useNavigate();
  const [volunteer, setVolunteer] = useState(null);
  const [loading, setLoading] = useState(true);

  // modal state
  const [showModal, setShowModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchMyVolunteer = async () => {
    try {
      const res = await fetch(
        "http://localhost:8000/api/v1/giveback/volunteer/my",
        { credentials: "include" }
      );
      const data = await res.json();

      if (res.ok && data?.data) {
        setVolunteer(data.data);
      }
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyVolunteer();
  }, []);

  // ✅ OPTIMISTIC DELETE
  const confirmDelete = async () => {
    setDeleting(true);

    const oldData = volunteer; // backup
    setVolunteer(null); // instant UI update

    try {
      const res = await fetch(
        "http://localhost:8000/api/v1/giveback/volunteer/delete",
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!res.ok) {
        throw new Error("Delete failed");
      }

      // success → navigate to main giving back portal
      navigate("/givingback");

    } catch (error) {
      console.error(error);
      // ❌ rollback if failed
      setVolunteer(oldData);
      alert("Failed to withdraw application. Data restored.");
    } finally {
      setDeleting(false);
      setShowModal(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F7F9] flex flex-col items-center justify-center">
        <div className="w-6 h-6 border-2 border-slate-300 border-t-[#1e3a8a] rounded-full animate-spin"></div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-3">Loading Profile</p>
      </div>
    );
  }

  // Handle Empty State
  if (!volunteer) {
    return (
      <div className="min-h-screen bg-[#F4F7F9] flex flex-col text-slate-900 font-sans">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-12 h-16 flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-1.5 hover:bg-slate-100 rounded text-slate-500 transition-colors">
              <ArrowLeft size={20} />
            </button>
            <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight leading-none">Volunteership Program</h2>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1.5">Application Status</p>
            </div>
          </div>
        </header>
        
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white border border-slate-200 rounded-sm p-16 text-center shadow-sm max-w-lg w-full flex flex-col items-center">
            <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-sm flex items-center justify-center mb-5 text-slate-300">
              <Heart size={32} />
            </div>
            <h3 className="text-slate-900 font-black text-xl tracking-tight mb-2">No Application Found</h3>
            <p className="text-slate-500 text-sm font-medium mt-2 mb-8 leading-relaxed">
              You haven't submitted an application to become a volunteer yet. Join our initiatives to give back to the community and campus.
            </p>
            <button 
              onClick={() => navigate("/givingback")}
              className="bg-[#1e3a8a] text-white px-8 py-3 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-blue-900 transition-colors shadow-sm"
            >
              Apply to Volunteer
            </button>
          </div>
        </main>
      </div>
    );
  }

  const getStatusConfig = (status) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return { color: "text-emerald-700 bg-emerald-50 border-emerald-200", icon: <CheckCircle2 size={14} /> };
      case "rejected":
        return { color: "text-red-700 bg-red-50 border-red-200", icon: <XCircle size={14} /> };
      default:
        return { color: "text-amber-700 bg-amber-50 border-amber-200", icon: <Clock size={14} /> };
    }
  };

  const statusConf = getStatusConfig(volunteer.status);

  return (
    <div className="min-h-screen bg-[#F4F7F9] text-slate-900 font-sans pb-20">
      
      {/* Formal Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)}
              className="p-1.5 hover:bg-slate-100 rounded text-slate-500 transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight leading-none">Volunteer Profile</h2>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1.5">Manage Your Contribution</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-10">
        
        {/* System Info Box */}
        <div className="mb-8 bg-white border border-slate-200 rounded-sm p-5 shadow-sm flex items-start gap-4">
          <div className="bg-blue-50 p-2 rounded-sm text-[#1e3a8a] shrink-0 mt-0.5">
            <Info size={18} />
          </div>
          <div>
            <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.15em] mb-1.5">Application Record</h4>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              This is the official record of your volunteer application. The administration reviews these details to assign you to the most suitable campus initiatives.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* LEFT COLUMN: Profile & Actions */}
          <section className="lg:col-span-1 flex flex-col gap-6">
            
            <div className="bg-white border border-slate-200 rounded-sm p-8 shadow-sm flex flex-col items-center text-center">
              
              <div className="w-24 h-24 rounded-sm bg-slate-100 border border-slate-300 overflow-hidden mb-5 flex items-center justify-center">
                {volunteer.userId?.profilePicture ? (
                  <img
                    src={`http://localhost:8000/${volunteer.userId.profilePicture}`}
                    alt="profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={32} className="text-slate-300" />
                )}
              </div>
              
              <h2 className="text-lg font-black text-slate-900 leading-tight mb-1">
                {volunteer.userId?.fullName || "Applicant Name"}
              </h2>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6">
                Batch of {volunteer.userId?.graduationYear || "N/A"}
              </p>

              <div className="w-full border-t border-slate-100 mb-6"></div>

              <div className="w-full flex flex-col gap-5 text-left">
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Current Status</p>
                  <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-sm text-[10px] font-black uppercase tracking-widest border ${statusConf.color}`}>
                    {statusConf.icon} {volunteer.status || "Pending"}
                  </div>
                </div>

                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Submission Date</p>
                  <p className="text-sm font-bold text-slate-700">
                    {volunteer.createdAt ? new Date(volunteer.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : "N/A"}
                  </p>
                </div>
              </div>

            </div>

            {/* Actions Card */}
            <div className="bg-white border border-slate-200 rounded-sm p-4 shadow-sm flex flex-col gap-3">
              <button
                onClick={() => navigate("/update-volunteer-profile")}
                className="w-full flex items-center justify-center gap-2 bg-slate-50 border border-slate-200 text-slate-700 px-4 py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors"
              >
                <Edit size={14} /> Edit Details
              </button>
              
              <button
                onClick={() => setShowModal(true)}
                className="w-full flex items-center justify-center gap-2 bg-white border border-red-200 text-red-600 px-4 py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-red-50 transition-colors shadow-sm"
              >
                <Trash2 size={14} /> Withdraw App
              </button>
            </div>

          </section>

          {/* RIGHT COLUMN: Application Details */}
          <section className="lg:col-span-2">
            <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden flex flex-col">
              
              <div className="px-8 py-5 border-b border-slate-200 bg-slate-50">
                <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Application Data</h3>
              </div>

              <div className="p-8 space-y-10">
                
                {/* Domains / Interests */}
                <div>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Areas of Interest</h4>
                  <div className="flex flex-wrap gap-2">
                    {volunteer.domains?.length > 0 ? (
                      volunteer.domains.map((d, index) => (
                        <span key={index} className="bg-slate-100 border border-slate-200 text-slate-800 text-[11px] font-bold px-3 py-1.5 rounded-sm">
                          {d}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400 italic font-medium">No domains specified.</span>
                    )}
                  </div>
                </div>

                <div className="h-px bg-slate-100"></div>

                {/* Availability */}
                <div>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Time Commitment / Availability</h4>
                  <p className="text-sm text-slate-800 font-medium leading-relaxed">
                    {volunteer.availability || <span className="text-slate-400 italic">Not specified.</span>}
                  </p>
                </div>

                <div className="h-px bg-slate-100"></div>

                {/* Motivation */}
                <div>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Personal Motivation</h4>
                  <div className="border-l-2 border-slate-300 pl-4 py-1">
                    <p className="text-sm text-slate-700 italic leading-relaxed font-medium">
                      "{volunteer.motivation || "No statement provided."}"
                    </p>
                  </div>
                </div>

              </div>
            </div>
          </section>

        </div>
      </main>

      {/* ✅ FORMAL ENTERPRISE MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-sm shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2 text-red-600">
                <ShieldAlert size={18} />
                <h3 className="text-[11px] font-black uppercase tracking-widest">Confirm Withdrawal</h3>
              </div>
              <button 
                onClick={() => !deleting && setShowModal(false)}
                className="text-slate-400 hover:text-slate-700 transition-colors disabled:opacity-50"
                disabled={deleting}
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 text-slate-600 text-sm font-medium leading-relaxed">
              Are you sure you want to withdraw and delete your volunteer application? This action is permanent and cannot be undone. You will need to submit a new application to participate again.
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                disabled={deleting}
                className="px-5 py-2.5 bg-white border border-slate-300 text-slate-700 rounded-sm text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="px-5 py-2.5 bg-red-600 text-white rounded-sm text-[10px] font-black uppercase tracking-widest hover:bg-red-700 transition-colors shadow-sm flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {deleting ? (
                  <>
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : (
                  "Yes, Delete Record"
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default MyVolunteer;