import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  BookOpen,
  Users,
  CalendarDays,
  UserPlus,
  Camera,
  Upload,
  CheckCircle,
  XCircle,
  ClipboardCheck,
} from "lucide-react";

import toast from "react-hot-toast";

import api from "../services/api";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";

import EnrolledStudentsTable from "../components/teacher/EnrolledStudentsTable";
import EnrollStudentModal from "../components/teacher/EnrollStudentModal";

import { combineAttendance } from "../utils/attendanceFusion";

const SubjectDetails = () => {
  const { subjectId } = useParams();
  const navigate = useNavigate();

  const [subject, setSubject] = useState(null);
  const [students, setStudents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Attendance states
  const [photos, setPhotos] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [attendanceResults, setAttendanceResults] = useState([]);
  const [attendanceLogs, setAttendanceLogs] = useState([]);

  const [audioFile, setAudioFile] = useState(null);
  const [analyzingVoice, setAnalyzingVoice] = useState(false);
  const [savingVoice, setSavingVoice] = useState(false);

  const [voiceResults, setVoiceResults] = useState([]);
  const [voiceLogs, setVoiceLogs] = useState([]);

  const [combinedResults, setCombinedResults] = useState([]);
  const [fusionCompleted, setFusionCompleted] = useState(false);

  const [teacherDecisions, setTeacherDecisions] = useState({});
  const [savingCombined, setSavingCombined] = useState(false);

  const teacherData = sessionStorage.getItem("classora_teacher");
  const teacher = teacherData ? JSON.parse(teacherData) : null;

  useEffect(() => {
    if (!teacher?.teacher_id) {
      toast.error("Please login again");
      navigate("/login");
      return;
    }

    fetchSubjectDetails();
  }, [subjectId]);

  const fetchSubjectDetails = async () => {
    try {
      setLoading(true);

      const [subjectsResponse, studentsResponse] = await Promise.all([
        api.get(`/teachers/${teacher.teacher_id}/subjects`),
        api.get(`/subjects/${subjectId}/students`),
      ]);

      const currentSubject = subjectsResponse.data.find(
        (item) => String(item.subject_id) === String(subjectId),
      );

      if (!currentSubject) {
        toast.error("Subject not found");
        navigate("/teacher/subjects");
        return;
      }

      setSubject(currentSubject);
      setStudents(studentsResponse.data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to load subject details",
      );
    } finally {
      setLoading(false);
    }
  };

  // Enrollment
  const handleEnrollmentSuccess = (newRecord) => {
    setStudents((prev) => [...prev, newRecord]);
  };

  // Unenrollment
  const handleUnenroll = async (studentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this student from the subject?",
    );

    if (!confirmed) return;

    try {
      await api.delete("/enrollments", {
        params: {
          student_id: studentId,
          subject_id: Number(subjectId),
        },
      });

      setStudents((prev) =>
        prev.filter((record) => record.student_id !== studentId),
      );

      toast.success("Student removed successfully");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Unable to remove student");
    }
  };

  // Handle photo selection
  const handlePhotoChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    const validFiles = selectedFiles.filter((file) =>
      file.type.startsWith("image/"),
    );

    if (validFiles.length !== selectedFiles.length) {
      toast.error("Please select valid image files only");
    }

    setPhotos(validFiles);

    // A new selection invalidates previous analysis
    setAttendanceResults([]);
    setAttendanceLogs([]);
  };

  const handleAudioChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("audio/")) {
      toast.error("Please select a valid audio file");
      event.target.value = "";
      return;
    }

    setAudioFile(file);
    setVoiceResults([]);
    setVoiceLogs([]);
  };

  // Face recognition analysis
  const handleFaceAnalysis = async () => {
    if (photos.length === 0) {
      toast.error("Please select classroom photos first");
      return;
    }

    if (students.length === 0) {
      toast.error("No students are enrolled in this subject");
      return;
    }

    try {
      setAnalyzing(true);

      const formData = new FormData();

      formData.append("subject_id", subjectId);

      photos.forEach((photo) => {
        formData.append("photos", photo);
      });

      const response = await api.post("/attendance/face-analysis", formData);

      setAttendanceResults(response.data.results || []);
      setAttendanceLogs(response.data.logs || []);

      toast.success("Face analysis completed");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Face analysis failed");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleVoiceAnalysis = async () => {
    if (!audioFile) {
      toast.error("Please select an audio recording first");
      return;
    }

    if (students.length === 0) {
      toast.error("No students are enrolled in this subject");
      return;
    }

    try {
      setAnalyzingVoice(true);

      const formData = new FormData();

      formData.append("subject_id", subjectId);
      formData.append("audio", audioFile);

      const response = await api.post("/attendance/voice-analysis", formData);

      setVoiceResults(response.data.results || []);
      setVoiceLogs(response.data.logs || []);

      toast.success("Voice analysis completed");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Voice analysis failed");
    } finally {
      setAnalyzingVoice(false);
    }
  };

  const handleCombineAttendance = () => {
    if (attendanceResults.length === 0 || voiceResults.length === 0) {
      toast.error("Complete both face and voice analysis first");
      return;
    }

    const results = combineAttendance(attendanceResults, voiceResults);

    setCombinedResults(results);
    setTeacherDecisions({});
    setFusionCompleted(true);

    toast.success("Multimodal attendance generated");
  };

  const handleTeacherDecision = (studentId, decision) => {
    setTeacherDecisions((prev) => ({
      ...prev,
      [studentId]: decision,
    }));
  };

  // Save attendance in database
  const handleSaveAttendance = async () => {
    if (attendanceLogs.length === 0) {
      toast.error("No attendance records available");
      return;
    }

    try {
      setSaving(true);

      await api.post("/attendance/save", {
        logs: attendanceLogs,
      });

      toast.success("Attendance saved successfully");

      // Clear the temporary analysis
      setPhotos([]);
      setAttendanceResults([]);
      setAttendanceLogs([]);

      const fileInput = document.getElementById("attendance-photos");

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || "Unable to save attendance");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveVoiceAttendance = async () => {
    if (voiceLogs.length === 0) {
      toast.error("No voice attendance records available");
      return;
    }

    try {
      setSavingVoice(true);

      await api.post("/attendance/save", {
        logs: voiceLogs,
      });

      toast.success("Voice attendance saved successfully");

      setAudioFile(null);
      setVoiceResults([]);
      setVoiceLogs([]);

      const input = document.getElementById("attendance-audio");

      if (input) {
        input.value = "";
      }
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to save voice attendance",
      );
    } finally {
      setSavingVoice(false);
    }
  };

  const getFinalAttendance = () => {
    return combinedResults.map((student) => {
      const manualDecision = teacherDecisions[student.id];

      const finalStatus =
        manualDecision !== undefined ? manualDecision : student.is_present;

      return {
        student_id: student.id,
        subject_id: Number(subjectId),
        timestamp: new Date().toISOString(),
        is_present: finalStatus,
      };
    });
  };

  const handleSaveCombinedAttendance = async () => {
    const unresolved = combinedResults.some((student) => {
      const manualDecision = teacherDecisions[student.id];

      return student.decision === "review" && manualDecision === undefined;
    });

    if (unresolved) {
      toast.error("Please resolve all students marked for review");
      return;
    }

    const logs = getFinalAttendance();

    if (logs.length === 0) {
      toast.error("No attendance records available");
      return;
    }

    try {
      setSavingCombined(true);

      await api.post("/attendance/save", { logs });

      toast.success("Multimodal attendance saved successfully");

      setCombinedResults([]);
      setTeacherDecisions({});
      setFusionCompleted(false);
      setAttendanceResults([]);
      setVoiceResults([]);
      setAttendanceLogs([]);
      setVoiceLogs([]);
      setPhotos([]);
      setAudioFile(null);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to save multimodal attendance",
      );
    } finally {
      setSavingCombined(false);
    }
  };

  if (loading) {
    return <Loader text="Loading subject details..." />;
  }

  if (!subject) return null;

  const presentCount = attendanceResults.filter(
    (result) => result.is_present,
  ).length;

  const absentCount = attendanceResults.length - presentCount;

  return (
    <div className="space-y-7">
      {/* Back Navigation */}
      <button
        onClick={() => navigate("/teacher/subjects")}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-[#635BFF]"
      >
        <ArrowLeft size={17} />
        Back to Subjects
      </button>

      {/* Subject Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-indigo-50 text-[#635BFF] rounded-2xl flex items-center justify-center shrink-0">
              <BookOpen size={28} />
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                {subject.name}
              </h1>

              <p className="text-sm text-slate-500 mt-2">
                {subject.subject_code} · Section {subject.section}
              </p>
            </div>
          </div>

          <Button onClick={() => setModalOpen(true)}>
            <UserPlus size={18} />
            Enroll Student
          </Button>
        </div>

        {/* Subject Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-7 pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <Users className="text-[#635BFF]" size={22} />

            <div>
              <p className="text-xl font-bold text-slate-900">
                {students.length}
              </p>

              <p className="text-xs text-slate-500">Enrolled Students</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CalendarDays className="text-amber-500" size={22} />

            <div>
              <p className="text-xl font-bold text-slate-900">
                {subject.total_classes ?? 0}
              </p>

              <p className="text-xs text-slate-500">Recorded Classes</p>
            </div>
          </div>
        </div>
      </div>

      {/* Face Attendance Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-indigo-50 text-[#635BFF] rounded-xl flex items-center justify-center">
              <Camera size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Face Recognition Attendance
              </h2>

              <p className="text-sm text-slate-500">
                Upload classroom photos to identify enrolled students.
              </p>
            </div>
          </div>
        </div>

        {/* Photo Upload */}
        <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-indigo-300 transition">
          <Upload size={28} className="mx-auto text-slate-400 mb-3" />

          <label htmlFor="attendance-photos" className="cursor-pointer">
            <span className="text-sm font-semibold text-[#635BFF]">
              Choose classroom photos
            </span>

            <p className="text-xs text-slate-500 mt-2">
              Select one or multiple images
            </p>
          </label>

          <input
            id="attendance-photos"
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotoChange}
            className="hidden"
          />
        </div>

        {/* Selected Files */}
        {photos.length > 0 && (
          <div className="bg-slate-50 rounded-xl p-4 space-y-2">
            <p className="text-sm font-semibold text-slate-700">
              Selected Photos ({photos.length})
            </p>

            {photos.map((photo, index) => (
              <div
                key={`${photo.name}-${index}`}
                className="text-sm text-slate-600 flex items-center gap-2"
              >
                <Camera size={15} className="text-slate-400" />
                <span className="truncate">{photo.name}</span>
              </div>
            ))}
          </div>
        )}

        <Button
          onClick={handleFaceAnalysis}
          disabled={analyzing || photos.length === 0}
          className="w-full sm:w-auto"
        >
          <Camera size={18} />

          {analyzing ? "Analyzing Faces..." : "Analyze Attendance"}
        </Button>

        {/* Analysis Results */}
        {attendanceResults.length > 0 && (
          <div className="border-t border-slate-100 pt-6 space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Analysis Results
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Review the detected attendance before saving.
              </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-xs text-slate-500">Total Students</p>
                <p className="text-2xl font-bold text-slate-900">
                  {attendanceResults.length}
                </p>
              </div>

              <div className="bg-green-50 rounded-xl p-4">
                <p className="text-xs text-green-700">Present</p>
                <p className="text-2xl font-bold text-green-700">
                  {presentCount}
                </p>
              </div>

              <div className="bg-red-50 rounded-xl p-4">
                <p className="text-xs text-red-700">Absent</p>
                <p className="text-2xl font-bold text-red-700">{absentCount}</p>
              </div>
            </div>

            {/* Results Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Student</th>
                    <th className="px-4 py-3 font-semibold">Source</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {attendanceResults.map((result, index) => (
                    <tr key={`${result.id}-${index}`}>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {result.name}
                      </td>

                      <td className="px-4 py-3 text-slate-500">
                        {result.source || "—"}
                      </td>

                      <td className="px-4 py-3">
                        {result.is_present ? (
                          <span className="inline-flex items-center gap-1.5 text-green-700 bg-green-50 px-3 py-1 rounded-full text-xs font-semibold">
                            <CheckCircle size={14} />
                            Present
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-red-700 bg-red-50 px-3 py-1 rounded-full text-xs font-semibold">
                            <XCircle size={14} />
                            Absent
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <Button onClick={handleSaveAttendance} disabled={saving}>
                <ClipboardCheck size={18} />

                {saving ? "Saving..." : "Save Attendance"}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Voice Recognition Attendance */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
            <Camera size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Voice Recognition Attendance
            </h2>

            <p className="text-sm text-slate-500">
              Upload classroom audio to identify enrolled students.
            </p>
          </div>
        </div>

        {/* Audio Upload */}
        <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-purple-300 transition">
          <Upload size={28} className="mx-auto text-slate-400 mb-3" />

          <label htmlFor="attendance-audio" className="cursor-pointer">
            <span className="text-sm font-semibold text-purple-600">
              Choose audio recording
            </span>

            <p className="text-xs text-slate-500 mt-2">
              Select a supported classroom audio file.
            </p>
          </label>

          <input
            id="attendance-audio"
            type="file"
            accept="audio/*"
            onChange={handleAudioChange}
            className="hidden"
          />
        </div>

        {/* Selected Audio */}
        {audioFile && (
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-sm font-semibold text-slate-700">
              Selected Recording
            </p>

            <p className="text-sm text-slate-500 mt-2 break-all">
              {audioFile.name}
            </p>

            <p className="text-xs text-slate-400 mt-1">
              {(audioFile.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
        )}

        {/* Analyze Button */}
        <Button
          onClick={handleVoiceAnalysis}
          disabled={!audioFile || analyzingVoice}
          className="w-full sm:w-auto"
        >
          {analyzingVoice ? "Analyzing Voice..." : "Analyze Voice Attendance"}
        </Button>

        {/* Voice Results */}
        {voiceResults.length > 0 && (
          <div className="border-t border-slate-100 pt-6 space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Voice Analysis Results
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Review the identified students before saving.
              </p>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-xs text-slate-500">Total Students</p>
                <p className="text-2xl font-bold text-slate-900">
                  {voiceResults.length}
                </p>
              </div>

              <div className="bg-green-50 rounded-xl p-4">
                <p className="text-xs text-green-700">Present</p>
                <p className="text-2xl font-bold text-green-700">
                  {voiceResults.filter((item) => item.is_present).length}
                </p>
              </div>

              <div className="bg-red-50 rounded-xl p-4">
                <p className="text-xs text-red-700">Absent</p>
                <p className="text-2xl font-bold text-red-700">
                  {voiceResults.filter((item) => !item.is_present).length}
                </p>
              </div>
            </div>

            {/* Results Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Student</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {voiceResults.map((result, index) => (
                    <tr key={`${result.id}-${index}`}>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {result.name}
                      </td>

                      <td className="px-4 py-3">
                        {result.is_present ? (
                          <span className="text-green-700 bg-green-50 px-3 py-1 rounded-full text-xs font-semibold">
                            Present
                          </span>
                        ) : (
                          <span className="text-red-700 bg-red-50 px-3 py-1 rounded-full text-xs font-semibold">
                            Absent
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Save */}
            <div className="flex justify-end">
              <Button
                onClick={handleSaveVoiceAttendance}
                disabled={savingVoice}
              >
                {savingVoice ? "Saving..." : "Save Voice Attendance"}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Multimodal Attendance */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Multimodal Attendance
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Combine face and voice recognition results.
          </p>
        </div>

        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4">
          <p className="text-sm text-indigo-800">
            Complete both face and voice analysis before generating combined
            attendance.
          </p>
        </div>

        <Button
          onClick={handleCombineAttendance}
          disabled={
            attendanceResults.length === 0 ||
            voiceResults.length === 0 ||
            fusionCompleted
          }
          className="w-full sm:w-auto"
        >
          Generate Combined Attendance
        </Button>

        {fusionCompleted && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-green-50 rounded-xl p-4">
                <p className="text-xs text-green-700">Confirmed Present</p>
                <p className="text-2xl font-bold text-green-700">
                  {
                    combinedResults.filter(
                      (item) => item.decision === "present",
                    ).length
                  }
                </p>
              </div>

              <div className="bg-red-50 rounded-xl p-4">
                <p className="text-xs text-red-700">Confirmed Absent</p>
                <p className="text-2xl font-bold text-red-700">
                  {
                    combinedResults.filter((item) => item.decision === "absent")
                      .length
                  }
                </p>
              </div>

              <div className="bg-amber-50 rounded-xl p-4">
                <p className="text-xs text-amber-700">Requires Review</p>
                <p className="text-2xl font-bold text-amber-700">
                  {
                    combinedResults.filter((item) => item.decision === "review")
                      .length
                  }
                </p>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Face</th>
                    <th className="px-4 py-3">Voice</th>
                    <th className="px-4 py-3">Final Decision</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {combinedResults.map((student) => {
                    const manualDecision = teacherDecisions[student.id];

                    const finalDecision =
                      manualDecision !== undefined
                        ? manualDecision
                          ? "present"
                          : "absent"
                        : student.decision;

                    return (
                      <tr key={student.id}>
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {student.name}
                        </td>

                        <td className="px-4 py-3">
                          {student.facePresent === null
                            ? "Not detected"
                            : student.facePresent
                              ? "Present"
                              : "Absent"}
                        </td>

                        <td className="px-4 py-3">
                          {student.voicePresent === null
                            ? "Not detected"
                            : student.voicePresent
                              ? "Present"
                              : "Absent"}
                        </td>

                        <td className="px-4 py-3">
                          {student.decision === "review" ? (
                            <div className="flex flex-col gap-2 min-w-32">
                              <span className="text-amber-700 text-xs font-semibold">
                                Teacher Review
                              </span>

                              <select
                                value={
                                  manualDecision === undefined
                                    ? ""
                                    : manualDecision
                                      ? "present"
                                      : "absent"
                                }
                                onChange={(event) =>
                                  handleTeacherDecision(
                                    student.id,
                                    event.target.value === "present",
                                  )
                                }
                                className="border border-slate-200 rounded-lg px-2 py-2 text-xs outline-none focus:ring-2 focus:ring-indigo-200"
                              >
                                <option value="" disabled>
                                  Select decision
                                </option>

                                <option value="present">Present</option>

                                <option value="absent">Absent</option>
                              </select>
                            </div>
                          ) : (
                            <span
                              className={`text-xs font-semibold px-3 py-1 rounded-full ${
                                finalDecision === "present"
                                  ? "bg-green-50 text-green-700"
                                  : "bg-red-50 text-red-700"
                              }`}
                            >
                              {finalDecision === "present"
                                ? "Present"
                                : "Absent"}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <Button
                onClick={handleSaveCombinedAttendance}
                disabled={savingCombined}
              >
                {savingCombined ? "Saving..." : "Save Final Attendance"}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Enrolled Students */}
      <EnrolledStudentsTable students={students} onUnenroll={handleUnenroll} />

      {/* Enrollment Modal */}
      <EnrollStudentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        subjectId={Number(subjectId)}
        enrolledStudents={students}
        onSuccess={handleEnrollmentSuccess}
      />
    </div>
  );
};

export default SubjectDetails;
