import React from "react";
import { useState } from "react";
import { BookOpen } from "lucide-react";
import toast from "react-hot-toast";

import api from "../../services/api";
import Modal from "../common/Modal";
import Input from "../common/Input";
import Button from "../common/Button";

const CreateSubjectModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    subject_code: "",
    name: "",
    section: "",
  });

  const [loading, setLoading] = useState(false);

  const teacherData = sessionStorage.getItem("classora_teacher");

  const teacher = teacherData ? JSON.parse(teacherData) : null;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!teacher?.teacher_id) {
      toast.error("Teacher information not found. Please login again.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        ...formData,
        subject_code: formData.subject_code.trim().toUpperCase(),
        name: formData.name.trim(),
        section: formData.section.trim(),
        teacher_id: teacher.teacher_id,
      };

      const response = await api.post("/subjects", payload);

      toast.success("Subject created successfully!");

      setFormData({
        subject_code: "",
        name: "",
        section: "",
      });

      onSuccess(response.data);
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Unable to create subject");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Subject"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex items-center gap-3 bg-indigo-50 p-4 rounded-xl">
          <BookOpen className="text-[#635BFF]" size={24} />

          <div>
            <p className="text-sm font-semibold text-slate-800">
              Subject Information
            </p>

            <p className="text-xs text-slate-500 mt-1">
              Add a subject to your teaching workspace.
            </p>
          </div>
        </div>

        <Input
          label="Subject Name"
          name="name"
          placeholder="e.g. Machine Learning"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <Input
          label="Subject Code"
          name="subject_code"
          placeholder="e.g. ML101"
          value={formData.subject_code}
          onChange={handleChange}
          required
          helperText="This code must be unique."
        />

        <Input
          label="Section"
          name="section"
          placeholder="e.g. A"
          value={formData.section}
          onChange={handleChange}
          required
        />

        <div className="flex justify-end gap-3 pt-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>

          <Button type="submit" loading={loading}>
            Create Subject
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateSubjectModal;
