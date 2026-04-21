import React, { useEffect, useState } from "react";
import {
  User,
  Lock,
  Trash2,
  Edit,
  Save,
  Eye,
  EyeOff,
} from "lucide-react";

const AccountSettings = () => {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({});
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);

  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // ================= FETCH USER =================
  const fetchUser = async () => {
    const res = await fetch("http://localhost:8000/api/v1/users/currentuser", {
      credentials: "include",
    });

    const data = await res.json();
    setUser(data.data);
    setForm(data.data);
  };

  useEffect(() => {
    fetchUser();
  }, []);

  // ================= HANDLE CHANGE =================
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ================= IMAGE PREVIEW =================
  const handleImageChange = (file) => {
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  // ================= UPDATE PROFILE =================
  const handleUpdate = async () => {
    const formData = new FormData();

    Object.keys(form).forEach((key) => {
      if (form[key]) formData.append(key, form[key]);
    });

    if (image) formData.append("profileImage", image);

    const res = await fetch(
      "http://localhost:8000/api/v1/users/update-profile",
      {
        method: "PATCH",
        body: formData,
        credentials: "include",
      }
    );

    const data = await res.json();

    setUser(data.data);
    setEditMode(false);
    setPreview(null);
  };

  // ================= CHANGE PASSWORD =================
  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    const res = await fetch(
      "http://localhost:8000/api/v1/users/change-password",
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          oldPassword: passwordData.oldPassword,
          newPassword: passwordData.newPassword,
        }),
      }
    );

    if (res.ok) {
      alert("Password changed. Please login again.");

      await fetch("http://localhost:8000/api/v1/users/logout", {
        method: "POST",
        credentials: "include",
      });

      window.location.href = "/login";
    }
  };

  // ================= DELETE ACCOUNT =================
  const handleDelete = async () => {
    await fetch("http://localhost:8000/api/v1/users/delete-account", {
      method: "DELETE",
      credentials: "include",
    });

    window.location.href = "/login";
  };

  if (!user) return <div className="p-6">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* ================= PROFILE ================= */}
        <div className="bg-white p-6 rounded-xl shadow">
          <div className="flex justify-between mb-4">
            <h2 className="text-xl font-bold flex gap-2 items-center">
              <User size={20} /> Profile Info
            </h2>

            {!editMode ? (
              <button onClick={() => setEditMode(true)}>
                <Edit />
              </button>
            ) : (
              <button onClick={handleUpdate}>
                <Save />
              </button>
            )}
          </div>

          {/* IMAGE */}
          <div className="flex gap-4 items-center mb-6">
            <img
              src={
                preview
                  ? preview
                  : `http://localhost:8000/${user.profileImage}`
              }
              className="w-20 h-20 rounded-full object-cover"
            />

            {editMode && (
              <input
                type="file"
                onChange={(e) =>
                  handleImageChange(e.target.files[0])
                }
              />
            )}
          </div>

          {/* PERSONAL INFO */}
          <h3 className="text-lg font-semibold mb-3">
            Personal & Professional Details
          </h3>

          <div className="grid grid-cols-2 gap-4 mb-6">
            {[
              { name: "fullName", label: "Full Name" },
              { name: "email", label: "Email" },
              { name: "phoneNumber", label: "Phone Number" },
              { name: "currentCompany", label: "Current Company" },
              { name: "jobTitle", label: "Job Title" },
              { name: "location", label: "Location" },
              { name: "linkedinUrl", label: "LinkedIn URL" },
            ].map((field) => (
              <div key={field.name} className="flex flex-col">
                <label className="text-sm text-gray-600 mb-1">
                  {field.label}
                </label>

                <input
                  name={field.name}
                  value={form[field.name] || ""}
                  onChange={handleChange}
                  disabled={!editMode || field.name === "email"}
                  className={`border p-2 rounded ${
                    !editMode ? "bg-gray-100" : ""
                  }`}
                />
              </div>
            ))}
          </div>

          {/* COLLEGE INFO */}
          <h3 className="text-lg font-semibold mb-3">
            College Information (Read Only)
          </h3>

          <div className="grid grid-cols-2 gap-4">
            {[
              { name: "enrollmentNumber", label: "Enrollment Number" },
              { name: "department", label: "Department" },
              { name: "graduationYear", label: "Graduation Year" },
              { name: "role", label: "Role" },
            ].map((field) => (
              <div key={field.name} className="flex flex-col">
                <label className="text-sm text-gray-600 mb-1">
                  {field.label}
                </label>

                <input
                  value={form[field.name] || ""}
                  disabled
                  className="border p-2 rounded bg-gray-200 cursor-not-allowed"
                />
              </div>
            ))}
          </div>
        </div>

        {/* ================= PASSWORD ================= */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="text-xl font-bold flex gap-2 items-center mb-4">
            <Lock size={20} /> Change Password
          </h2>

          <div className="grid grid-cols-3 gap-4">
            {["oldPassword", "newPassword", "confirmPassword"].map(
              (field) => (
                <div key={field} className="flex flex-col relative">
                  <label className="text-sm text-gray-600 mb-1">
                    {field === "oldPassword"
                      ? "Old Password"
                      : field === "newPassword"
                      ? "New Password"
                      : "Confirm Password"}
                  </label>

                  <input
                    type={showPassword[field] ? "text" : "password"}
                    value={passwordData[field]}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        [field]: e.target.value,
                      })
                    }
                    className="border p-2 rounded pr-10"
                  />

                  <span
                    onClick={() =>
                      setShowPassword({
                        ...showPassword,
                        [field]: !showPassword[field],
                      })
                    }
                    className="absolute right-2 top-8 cursor-pointer"
                  >
                    {showPassword[field] ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </span>
                </div>
              )
            )}

            <button
              onClick={handlePasswordChange}
              className="bg-black text-white px-4 rounded h-fit mt-6"
            >
              Update
            </button>
          </div>
        </div>

        {/* ================= DELETE ================= */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="text-xl font-bold text-red-600 flex gap-2 items-center">
            <Trash2 size={20} /> Danger Zone
          </h2>

          <button
            onClick={() => setShowDeleteModal(true)}
            className="mt-4 bg-red-500 text-white px-4 py-2 rounded"
          >
            Delete Account
          </button>
        </div>
      </div>

      {/* ================= MODAL ================= */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-xl shadow-lg w-[350px]">
            <h2 className="text-lg font-bold mb-3">
              Are you sure?
            </h2>
            <p className="text-gray-600 mb-4">
              This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 text-white rounded"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountSettings;