import React from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BookOpen, X } from "lucide-react";
import toast from "react-hot-toast";

import api from "../../services/api";

const StudentQuickEnroll = ({ studentId, enrolledSubjects, onSuccess }) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [subject, setSubject] = useState(null);
  const [loading, setLoading] = useState(false);
  const [alreadyEnrolled, setAlreadyEnrolled] = useState(false);
  const [error, setError] = useState("");

  const joinCode = searchParams.get("join-code");

  useEffect(() => {
    if (!joinCode || !studentId) return;

    const findSubject = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/subjects/by-code/${encodeURIComponent(joinCode)}`,
        );

        const foundSubject = response.data;

        setSubject(foundSubject);

        const enrolled = enrolledSubjects.some(
          (record) =>
            Number(record.subject_id) === Number(foundSubject.subject_id),
        );

        setAlreadyEnrolled(enrolled);
      } catch (error) {
        console.error("Quick enrollment error:", error);

        setError(error.response?.data?.detail || "Subject code not found.");
      } finally {
        setLoading(false);
      }
    };

    findSubject();
  }, [joinCode, studentId, enrolledSubjects]);

  const clearJoinCode = () => {
    const updatedParams = new URLSearchParams(searchParams);

    updatedParams.delete("join-code");

    setSearchParams(updatedParams, { replace: true });

    setSubject(null);
    setError("");
    setAlreadyEnrolled(false);
  };

  const handleEnroll = async () => {
    try {
      setLoading(true);

      await api.post("/enrollments", {
        student_id: studentId,
        subject_id: subject.subject_id,
      });

      toast.success("Successfully joined the subject!");

      clearJoinCode();

      await onSuccess();
    } catch (error) {
      console.error("Quick enrollment failed:", error);

      toast.error(error.response?.data?.detail || "Enrollment failed.");
    } finally {
      setLoading(false);
    }
  };

  if (!joinCode) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      {loading && !subject && !error && (
        <div className="py-8 text-center">
          <p className="text-sm text-slate-500">Finding your subject...</p>
        </div>
      )}
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-3">
              <BookOpen className="text-indigo-600" size={22} />
            </div>

            <h2 className="text-xl font-semibold text-slate-900">
              Quick Enrollment
            </h2>
          </div>

          <button
            onClick={clearJoinCode}
            className="text-slate-400 hover:text-slate-700"
          >
            <X size={21} />
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {alreadyEnrolled && (
          <div className="rounded-xl bg-blue-50 p-4">
            <h3 className="font-semibold text-blue-800">Already enrolled!</h3>

            <p className="mt-2 text-sm text-blue-700">
              You are already enrolled in {subject?.name}.
            </p>
          </div>
        )}

        {subject && !alreadyEnrolled && !error && (
          <div>
            <p className="text-sm text-slate-600">
              Would you like to enroll in the following subject?
            </p>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="font-semibold text-slate-900">{subject.name}</h3>

              <p className="mt-1 text-sm text-slate-500">
                Subject Code: {subject.subject_code}
              </p>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={clearJoinCode}
                className="flex-1 rounded-lg border border-slate-300 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                No thanks
              </button>

              <button
                onClick={handleEnroll}
                disabled={loading}
                className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? "Joining..." : "Yes, enroll"}
              </button>
            </div>
          </div>
        )}

        {(alreadyEnrolled || error) && (
          <button
            onClick={clearJoinCode}
            className="mt-5 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
};

export default StudentQuickEnroll;
