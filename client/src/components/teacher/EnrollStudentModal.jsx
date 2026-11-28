import React from "react";
import { useEffect, useState } from "react";
import { Search, UserPlus, Users } from "lucide-react";
import toast from "react-hot-toast";

import api from "../../services/api";
import Modal from "../common/Modal";
import Button from "../common/Button";
import Loader from "../common/Loader";

const EnrollStudentModal = ({
  isOpen,
  onClose,
  subjectId,
  enrolledStudents,
  onSuccess,
}) => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [enrollingId, setEnrollingId] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchStudents();
    }
  }, [isOpen]);

  const fetchStudents = async () => {
    try {
      setLoading(true);

      const response = await api.get("/students");

      setStudents(response.data);
    } catch (error) {
      toast.error("Unable to fetch students");
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (studentId) => {
    try {
      setEnrollingId(studentId);

      const response = await api.post("/enrollments", {
        student_id: studentId,
        subject_id: subjectId,
      });

      toast.success("Student enrolled successfully");

      onSuccess(response.data[0]);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Unable to enroll student");
    } finally {
      setEnrollingId(null);
    }
  };

  const enrolledIds = new Set(
    enrolledStudents.map((record) => record.student_id),
  );

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      String(student.student_id).includes(search),
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Enroll Students" size="lg">
      <div className="space-y-5">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search by student name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:border-[#635BFF]"
          />
        </div>

        {loading ? (
          <Loader text="Loading students..." />
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-8">
            <Users size={30} className="mx-auto text-slate-400" />

            <p className="text-sm text-slate-500 mt-3">No students found.</p>
          </div>
        ) : (
          <div className="max-h-80 overflow-y-auto space-y-2">
            {filteredStudents.map((student) => {
              const isEnrolled = enrolledIds.has(student.student_id);

              return (
                <div
                  key={student.student_id}
                  className="flex items-center justify-between gap-3 border border-slate-100 rounded-xl p-3"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-slate-800">
                      {student.name}
                    </p>

                    <p className="text-xs text-slate-400 mt-1">
                      ID: {student.student_id}
                    </p>
                  </div>

                  {isEnrolled ? (
                    <span className="text-xs font-semibold text-green-600 shrink-0">
                      Enrolled
                    </span>
                  ) : (
                    <Button
                      onClick={() => handleEnroll(student.student_id)}
                      loading={enrollingId === student.student_id}
                      disabled={enrollingId !== null}
                      className="shrink-0"
                    >
                      <UserPlus size={15} />
                      Enroll
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="flex justify-end pt-3 border-t border-slate-100">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default EnrollStudentModal;
