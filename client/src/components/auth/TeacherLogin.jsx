import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { User, Lock, Eye, EyeOff } from "lucide-react";

import toast from "react-hot-toast";

import api from "../../services/api";
import Input from "../common/Input";
import Button from "../common/Button";

const TeacherLogin = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await api.post("/teachers/login", formData);

      const teacher = response.data.teacher;

      // Temporary client-side session storage
      sessionStorage.setItem("classora_teacher", JSON.stringify(teacher));

      toast.success(`Welcome, ${teacher.name}!`);

      navigate("/teacher/dashboard");
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Login failed. Please check your credentials.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label="Username"
        name="username"
        placeholder="Enter your username"
        value={formData.username}
        onChange={handleChange}
        icon={User}
        required
      />

      <div className="relative">
        <Input
          label="Password"
          name="password"
          type={showPassword ? "text" : "password"}
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
          icon={Lock}
          required
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-4 top-[43px] text-slate-400"
          aria-label="Toggle password visibility"
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      <Button
        type="submit"
        loading={loading}
        disabled={loading}
        className="w-full py-3"
      >
        Login to Classora
      </Button>

      <p className="text-center text-sm text-slate-500">
        Don't have an account?
        <Link
          to="/teacher/register"
          className="text-[#635BFF] font-semibold hover:underline"
        >
          Register
        </Link>
      </p>
    </form>
  );
};

export default TeacherLogin;
