export const formatStudentLabel = (student) => {
  const name = student?.name || "Unknown Student";
  return student?.studentUniqueId
    ? `${name} (${student.studentUniqueId})`
    : name;
};
