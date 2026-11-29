import React from "react";
import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { Camera, ArrowLeft, ScanFace } from "lucide-react";
import toast from "react-hot-toast";

import api from "../../services/api";
import Button from "../common/Button";

const StudentLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!photo) {
      toast.error("Please select your photograph");
      return;
    }

    const formData = new FormData();
    formData.append("photo", photo);

    try {
      setLoading(true);

      const response = await api.post("/students/face-login", formData);

      const result = response.data;

      if (result.status === "recognized") {
        sessionStorage.setItem(
          "classora_student",
          JSON.stringify(result.student),
        );

        toast.success("Face recognized successfully!");

        navigate(`/student/dashboard${location.search}`);
      } else if (result.status === "no_face") {
        toast.error("No face detected. Try another photograph.");
      } else if (result.status === "multiple_faces") {
        toast.error("Multiple faces detected. Upload a single-person photo.");
      } else if (result.status === "unrecognized") {
        toast.error("Face not recognized. Please register first.");
      } else {
        toast.error("Unexpected response from server.");
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || "Face login failed");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-[#f7f8fc] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#635BFF] mb-8"
        >
          <ArrowLeft size={16} />
          Back
        </Link>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-50 text-[#635BFF] rounded-2xl flex items-center justify-center mx-auto mb-5">
            <ScanFace size={32} />
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Student Face Login
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Verify your identity using facial recognition.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Upload Your Photograph
            </label>

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-2xl p-8 cursor-pointer hover:border-[#635BFF] transition">
              <Camera size={32} className="text-[#635BFF] mb-3" />

              <p className="text-sm font-medium text-slate-700 text-center">
                {photo ? photo.name : "Choose your photograph"}
              </p>

              <p className="text-xs text-slate-400 mt-2">
                Use a clear, front-facing image
              </p>

              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setPhoto(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <Button type="submit" loading={loading} className="w-full">
            <ScanFace size={18} />
            Verify Identity
          </Button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-7">
          New student?
          <Link to="/student/register" className="text-[#635BFF] font-medium">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default StudentLogin;
