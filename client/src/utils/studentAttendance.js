export function calculateStudentAttendance(logs) {
  const statsMap = {};

  logs.forEach((log) => {
    const subjectId = log.subject_id;

    if (!statsMap[subjectId]) {
      statsMap[subjectId] = {
        total: 0,
        attended: 0,
      };
    }

    statsMap[subjectId].total += 1;

    if (log.is_present) {
      statsMap[subjectId].attended += 1;
    }
  });

  Object.keys(statsMap).forEach((subjectId) => {
    const stats = statsMap[subjectId];

    stats.percentage =
      stats.total > 0
        ? Number(((stats.attended / stats.total) * 100).toFixed(1))
        : 0;
  });

  return statsMap;
}
