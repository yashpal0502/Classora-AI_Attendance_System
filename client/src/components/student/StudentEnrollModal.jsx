import React from "react";
import { useState } from "react";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const StudentEnrollModal = ({ studentId, onClose, onSuccess }) => {
  const [subjectCode, setSubjectCode] = useState("");
  const [subject, setSubject] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!subjectCode.trim()) {
      setError("Please enter a subject code.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSubject(null);

      const response = await axios.get(
        `${API_URL}/api/subjects/by-code/${encodeURIComponent(
          subjectCode.trim(),
        )}`,
      );

      setSubject(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Subject not found.");
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    try {
      setLoading(true);
      setError("");

      await axios.post(`${API_URL}/api/enrollments`, {
        student_id: studentId,
        subject_id: subject.subject_id,
      });

      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || "Enrollment failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            Enroll in a Subject
          </h2>

          <button
            onClick={onClose}
            className="text-xl text-gray-400 hover:text-gray-700"
          >
            ×
          </button>
        </div>

        <label className="mb-2 block text-sm font-medium text-gray-700">
          Subject Code
        </label>

        <div className="flex gap-2">
          <input
            type="text"
            value={subjectCode}
            onChange={(e) => {
              setSubjectCode(e.target.value);
              setSubject(null);
              setError("");
            }}
            placeholder="Enter subject code"
            className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-indigo-500"
          />

          <button
            onClick={handleSearch}
            disabled={loading}
            className="rounded-lg bg-indigo-600 px-4 py-2.5 text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Search
          </button>
        </div>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        {subject && (
          <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
            <h3 className="font-semibold text-gray-900">{subject.name}</h3>

            <p className="mt-1 text-sm text-gray-500">
              Subject Code: {subject.subject_code}
            </p>

            <button
              onClick={handleEnroll}
              disabled={loading}
              className="mt-4 w-full rounded-lg bg-indigo-600 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? "Please wait..." : "Enroll Now"}
            </button>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-4 w-full rounded-lg border border-gray-300 py-2.5 text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default StudentEnrollModal;
