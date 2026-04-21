import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  FileText,
  CheckCircle,
  XCircle,
  ArrowLeft,
  Info,
  ExternalLink,
  Filter,
} from "lucide-react";

const JobApplicants = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [fetching, setFetching] = useState(true);

  const fetchApplicants = async () => {
    try {
      const res = await fetch(
        `http://localhost:8000/api/v1/jobapplication/job/${jobId}`,
        { credentials: "include" }
      );

      const data = await res.json();

      if (data?.data) {
        setApplications(data.data);
      }
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(
        `http://localhost:8000/api/v1/jobapplication/status/${id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ status }),
        }
      );

      if (res.ok) {
        fetchApplicants();
      }
    } catch (error) {
      console.error("Update Status Error:", error);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f1f5f9]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[#1e3a8a] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-1.5 hover:bg-slate-100 rounded text-slate-500 transition-colors"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="h-6 w-px bg-slate-200"></div>

            <h2 className="font-semibold text-lg text-slate-950">
              Review Applicants
            </h2>
          </div>

          <span className="text-xs font-semibold text-slate-500 uppercase bg-slate-100 px-3 py-1 rounded">
            Total: {applications.length}
          </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 md:py-12">
        {/* Info Box */}
        <div className="mb-8 bg-white border border-slate-200 rounded-md p-6 shadow-sm flex items-start gap-4">
          <div className="bg-blue-50 p-2 rounded text-blue-600">
            <Info size={20} />
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-950 uppercase">
              Hiring Management
            </h4>

            <p className="text-xs text-slate-600 mt-1">
              Review candidate profiles and resumes. Approved candidates will be
              notified for the next interview round.
            </p>
          </div>
        </div>

        {/* Applicants */}
        <div className="space-y-4">
          {applications.length > 0 ? (
            applications.map((app) => (
              <div
                key={app._id}
                className="bg-white border border-slate-200 rounded-md shadow-sm"
              >
                <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  {/* Candidate Info */}
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-full bg-slate-100 border overflow-hidden flex items-center justify-center">
                      {app.userId?.profileImage ? (
                        <img
                          src={`http://localhost:8000/${app.userId.profileImage}`}
                          alt="Candidate"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User size={28} className="text-slate-300" />
                      )}
                    </div>

                    <div>
                      <h3 className="font-semibold text-lg">
                        {app.userId?.fullName}
                      </h3>

                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <Mail size={14} /> {app.userId?.email}
                      </p>

                      <a
                        href={`http://localhost:8000/${app.resumeUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-blue-700 font-bold mt-2 hover:underline"
                      >
                        <FileText size={14} />
                        VIEW RESUME
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>

                  {/* Status + Actions */}
                  <div className="flex items-center gap-6">
                    <span
                      className={`px-3 py-1 rounded text-xs font-bold border ${
                        app.status === "approved"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                          : app.status === "rejected"
                          ? "bg-red-50 text-red-700 border-red-100"
                          : "bg-amber-50 text-amber-700 border-amber-100"
                      }`}
                    >
                      {app.status}
                    </span>

                    <div className="flex gap-2">
                      <button
                        onClick={() => updateStatus(app._id, "approved")}
                        disabled={app.status === "approved"}
                        className="flex items-center gap-2 border px-4 py-2 text-xs rounded hover:bg-emerald-50 hover:text-emerald-700"
                      >
                        <CheckCircle size={15} />
                        Approve
                      </button>

                      <button
                        onClick={() => updateStatus(app._id, "rejected")}
                        disabled={app.status === "rejected"}
                        className="flex items-center gap-2 border px-4 py-2 text-xs rounded hover:bg-red-50 hover:text-red-700"
                      >
                        <XCircle size={15} />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white border border-slate-200 rounded-md p-20 text-center shadow-sm">
              <Filter size={32} className="mx-auto text-slate-300 mb-4" />

              <h3 className="text-slate-900 font-semibold text-lg">
                No Applications Found
              </h3>

              <p className="text-slate-500 text-sm mt-1">
                There are currently no applicants for this job.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default JobApplicants;