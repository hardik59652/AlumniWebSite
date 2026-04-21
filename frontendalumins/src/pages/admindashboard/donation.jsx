import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  IndianRupee,
  CheckCircle,
  XCircle,
  Activity,
  ShieldCheck
} from "lucide-react";

const AdminDonations = () => {

  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDonations = async () => {
    try {
      const res = await axios.get(
        "http://localhost:8000/api/v1/donation/all",
        { withCredentials: true }
      );
      setDonations(res.data?.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  // ✅ APPROVE / REJECT
  const updateStatus = async (id, status) => {
    try {
      await axios.patch(
        `http://localhost:8000/api/v1/donation/${id}/status`,
        { status },
        { withCredentials: true }
      );

      // Optimistic UI update
      setDonations((prev) =>
        prev.map((d) =>
          d._id === id ? { ...d, paymentStatus: status } : d
        )
      );

    } catch (error) {
      console.error(error);
      alert("Failed to update status");
    }
  };

  const totalAmount = donations
    .filter(d => d.paymentStatus === "completed")
    .reduce((sum, d) => sum + (d.amount || 0), 0);

  return (
    <div className="space-y-8 font-sans text-slate-800">

      {/* HEADER */}
      <div className="flex items-center gap-3 mb-6 border-b border-slate-200 pb-4">
        <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 rounded-sm flex items-center justify-center text-indigo-700">
          <ShieldCheck size={20} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 uppercase tracking-wide">
            Donation Management
          </h1>
          <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">
            Admin Control Panel
          </p>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        <div className="bg-white border border-slate-200 rounded-sm shadow-sm p-6">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
            Total Donations
          </p>
          <p className="text-xl font-bold flex items-center gap-1 mt-2">
            <IndianRupee size={18} /> {totalAmount}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-sm shadow-sm p-6">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
            Transactions
          </p>
          <p className="text-xl font-bold mt-2">
            {donations.length}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-sm shadow-sm p-6">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
            Avg Donation
          </p>
          <p className="text-xl font-bold flex items-center gap-1 mt-2">
            <IndianRupee size={18} />
            {donations.length
              ? Math.round(totalAmount / donations.length)
              : 0}
          </p>
        </div>

      </div>

      {/* TABLE */}
      <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">

        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider">
            Donation Records
          </h2>

          <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2.5 py-1 rounded-sm uppercase tracking-widest">
            Total: {donations.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">

            <thead className="border-b-2 border-slate-100 text-[10px] uppercase tracking-widest text-slate-500">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Campaign</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-10 text-center">
                    Loading...
                  </td>
                </tr>
              ) : donations.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center text-slate-400">
                    <Activity size={28} className="mx-auto mb-2 opacity-40" />
                    No donations found
                  </td>
                </tr>
              ) : (
                donations.map((d) => (

                  <tr key={d._id} className="hover:bg-slate-50 group">

                    <td className="px-6 py-4 font-semibold">
                      {d.userId?.fullName || "Unknown"}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      {d.userId?.email || "-"}
                    </td>

                    <td className="px-6 py-4 flex items-center gap-1 font-semibold">
                      <IndianRupee size={14} />
                      {d.amount}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {d.campaignId?.title || "-"}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {new Date(d.createdAt).toLocaleDateString()}
                    </td>

                    {/* STATUS */}
                    <td className="px-6 py-4">
                      {d.paymentStatus === "completed" ? (
                        <span className="px-2 py-1 text-[10px] bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-sm font-bold uppercase">
                          Approved
                        </span>
                      ) : d.paymentStatus === "failed" ? (
                        <span className="px-2 py-1 text-[10px] bg-red-50 border border-red-200 text-red-700 rounded-sm font-bold uppercase">
                          Rejected
                        </span>
                      ) : (
                        <span className="px-2 py-1 text-[10px] bg-amber-50 border border-amber-200 text-amber-700 rounded-sm font-bold uppercase">
                          Pending
                        </span>
                      )}
                    </td>

                    {/* ACTIONS */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition">

                        {d.paymentStatus === "pending" && (
                          <>
                            <button
                              onClick={() => updateStatus(d._id, "completed")}
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-sm border hover:border-emerald-200"
                              title="Approve"
                            >
                              <CheckCircle size={16} />
                            </button>

                            <button
                              onClick={() => updateStatus(d._id, "failed")}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-sm border hover:border-red-200"
                              title="Reject"
                            >
                              <XCircle size={16} />
                            </button>
                          </>
                        )}

                      </div>
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminDonations;