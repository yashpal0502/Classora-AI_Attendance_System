import React from "react";
import { useEffect, useState } from "react";
import { Plus, Search, BookOpen } from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";

import SubjectCard from "../components/teacher/SubjectCard";
import CreateSubjectModal from "../components/teacher/CreateSubjectModal";

const TeacherSubjects = () => {
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const teacherData = sessionStorage.getItem("classora_teacher");

  const teacher = teacherData ? JSON.parse(teacherData) : null;

  useEffect(() => {
    if (!teacher?.teacher_id) {
      toast.error("Please login again");
      navigate("/login");
      return;
    }

    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        `/teachers/${teacher.teacher_id}/subjects`,
      );

      setSubjects(response.data);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Unable to fetch subjects");
    } finally {
      setLoading(false);
    }
  };

  const handleSubjectCreated = (newSubject) => {
    // The create endpoint returns an inserted record array.
    const subject = Array.isArray(newSubject) ? newSubject[0] : newSubject;

    if (subject) {
      setSubjects((prev) => [
        {
          ...subject,
          total_students: 0,
          total_classes: 0,
        },
        ...prev,
      ]);
    }
  };

  const filteredSubjects = subjects.filter((subject) => {
    const query = search.toLowerCase();

    return (
      subject.name.toLowerCase().includes(query) ||
      subject.subject_code.toLowerCase().includes(query) ||
      subject.section.toLowerCase().includes(query)
    );
  });

  if (loading) {
    return <Loader text="Loading subjects..." />;
  }

  return (
    <div className="space-y-7">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Subjects</h1>

          <p className="text-sm text-slate-500 mt-2">
            Create and manage your teaching subjects.
          </p>
        </div>

        <Button onClick={() => setModalOpen(true)}>
          <Plus size={18} />
          Create Subject
        </Button>
      </div>

      {/* Search and Summary */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search subjects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:border-[#635BFF]"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-[#635BFF]">
              <BookOpen size={20} />
            </div>

            <div>
              <p className="text-xl font-bold text-slate-900">
                {subjects.length}
              </p>

              <p className="text-xs text-slate-500">Total Subjects</p>
            </div>
          </div>
        </div>
      </div>

      {/* Subject Cards */}
      {filteredSubjects.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <div className="w-14 h-14 bg-indigo-50 text-[#635BFF] rounded-2xl flex items-center justify-center mx-auto mb-4">
            <BookOpen size={26} />
          </div>

          <h3 className="font-semibold text-slate-800">
            {search ? "No matching subjects" : "No subjects yet"}
          </h3>

          <p className="text-sm text-slate-500 mt-2">
            {search
              ? "Try searching with another subject name or code."
              : "Create your first subject to get started."}
          </p>

          {!search && (
            <Button className="mt-5" onClick={() => setModalOpen(true)}>
              <Plus size={17} />
              Create Subject
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredSubjects.map((subject) => (
            <SubjectCard
              key={subject.subject_id}
              subject={subject}
              onClick={() =>
                navigate(`/teacher/subjects/${subject.subject_id}`)
              }
            />
          ))}
        </div>
      )}

      {/* Create Subject Modal */}
      <CreateSubjectModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={handleSubjectCreated}
      />
    </div>
  );
};

export default TeacherSubjects;
