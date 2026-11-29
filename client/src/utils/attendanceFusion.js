export const combineAttendance = (faceResults, voiceResults) => {
  const attendanceMap = new Map();

  // Process face recognition results
  faceResults.forEach((student) => {
    const studentId = String(student.id);

    attendanceMap.set(studentId, {
      id: student.id,
      name: student.name,

      facePresent: Boolean(student.is_present),
      voicePresent: null,

      decision: null,
      is_present: null,
    });
  });

  // Process voice recognition results
  voiceResults.forEach((student) => {
    const studentId = String(student.id);

    const existing = attendanceMap.get(studentId);

    if (existing) {
      existing.voicePresent = Boolean(student.is_present);
    } else {
      attendanceMap.set(studentId, {
        id: student.id,
        name: student.name,

        facePresent: null,
        voicePresent: Boolean(student.is_present),

        decision: null,
        is_present: null,
      });
    }
  });

  // Apply decision-level fusion
  const combinedResults = Array.from(attendanceMap.values()).map((student) => {
    const { facePresent, voicePresent } = student;

    if (facePresent === true && voicePresent === true) {
      student.decision = "present";
      student.is_present = true;
    } else if (facePresent === false && voicePresent === false) {
      student.decision = "absent";
      student.is_present = false;
    } else {
      student.decision = "review";
      student.is_present = null;
    }

    return student;
  });

  return combinedResults;
};
