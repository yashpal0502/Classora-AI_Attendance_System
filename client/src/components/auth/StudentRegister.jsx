import React from "react";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { User, Image, Mic, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";

import api from "../../services/api";
import Button from "../common/Button";
import Input from "../common/Input";

const StudentRegister = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [photo, setPhoto] = useState(null);
  const [audio, setAudio] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!photo) {
      toast.error("Please upload your photograph");
      return;
    }

    const formData = new FormData();

    formData.append("name", name);
    formData.append("photo", photo);

    if (audio) {
      formData.append("audio", audio);
    }

    try {
      setLoading(true);

      const response = await api.post("/students/register", formData);

      toast.success(response.data.message || "Registration successful!");

      navigate("/student/login");
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Student registration failed",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc] flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#635BFF] mb-6"
        >
          <ArrowLeft size={16} />
          Back
        </Link>

        <div className="mb-7">
          <div className="w-12 h-12 bg-indigo-50 text-[#635BFF] rounded-xl flex items-center justify-center mb-4">
            <User size={24} />
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Student Registration
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Register using your photograph and optional voice sample.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Full Name"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          {/* Photograph Upload */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Student Photograph *
            </label>

            <label className="flex items-center gap-3 border border-dashed border-slate-300 rounded-xl p-4 cursor-pointer hover:border-[#635BFF] transition">
              <Image className="text-[#635BFF]" size={22} />

              <div>
                <p className="text-sm font-medium text-slate-700">
                  {photo ? photo.name : "Upload photograph"}
                </p>

                <p className="text-xs text-slate-400 mt-1">
                  Select a clear image of your face
                </p>
              </div>

              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setPhoto(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          {/* Optional Audio Upload */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Voice Sample (Optional)
            </label>

            <label className="flex items-center gap-3 border border-dashed border-slate-300 rounded-xl p-4 cursor-pointer hover:border-[#635BFF] transition">
              <Mic className="text-[#635BFF]" size={22} />

              <div>
                <p className="text-sm font-medium text-slate-700">
                  {audio ? audio.name : "Upload voice recording"}
                </p>

                <p className="text-xs text-slate-400 mt-1">
                  Select an audio recording
                </p>
              </div>

              <input
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => setAudio(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <Button type="submit" loading={loading} className="w-full">
            Create Student Account
          </Button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already registered?{" "}
          <Link to="/student/login" className="text-[#635BFF] font-medium">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default StudentRegister;
