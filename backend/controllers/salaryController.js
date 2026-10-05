import TeacherSalary from "../models/teacherSalary.js";
import TeacherAttendance from "../models/teacherAttendance.js";
import User from "../models/user.js";
import School from "../models/school.js";

const getPeriod = (month, year) => {
  const selectedMonth = Number(month) || new Date().getMonth() + 1;
  const selectedYear = Number(year) || new Date().getFullYear();
  if (selectedMonth < 1 || selectedMonth > 12 || selectedYear < 2000)
    return null;
  return {
    month: selectedMonth,
    year: selectedYear,
    start: new Date(selectedYear, selectedMonth - 1, 1),
    end: new Date(selectedYear, selectedMonth, 1),
  };
};

const getAttendanceSummary = async (teacherIds, schoolId, period) => {
  const records = await TeacherAttendance.find({
    teacherId: { $in: teacherIds },
    schoolId,
    date: { $gte: period.start, $lt: period.end },
  }).select("teacherId status");

  const summary = new Map(
    teacherIds.map((teacherId) => [
      String(teacherId),
      { present: 0, late: 0, total: 0 },
    ]),
  );

  records.forEach((record) => {
    const item = summary.get(String(record.teacherId));
    if (!item) return;
    item.total += 1;
    if (record.status === "late") item.late += 1;
    else item.present += 1;
  });

  return summary;
};

export const getTeacherSalaries = async (req, res) => {
  try {
    const schoolId = req.user?.schoolId;
    if (!schoolId) {
      return res
        .status(400)
        .json({ message: "Admin is not assigned to a school" });
    }

    const period = getPeriod(req.query.month, req.query.year);
    if (!period)
      return res.status(400).json({ message: "Invalid month or year" });

    const teachers = await User.find({
      role: "teacher",
      schoolId,
    })
      .select("name email")
      .sort({ name: 1 });
    const salaries = await TeacherSalary.find({
      schoolId,
      month: period.month,
      year: period.year,
    });
    const salaryMap = new Map(
      salaries.map((salary) => [String(salary.teacherId), salary]),
    );
    const attendance = await getAttendanceSummary(
      teachers.map((teacher) => teacher._id),
      schoolId,
      period,
    );

    res.json({
      month: period.month,
      year: period.year,
      teachers: teachers.map((teacher) => ({
        teacher,
        salary: salaryMap.get(String(teacher._id)) || null,
        attendance: attendance.get(String(teacher._id)),
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const upsertTeacherSalary = async (req, res) => {
  try {
    const { teacherId } = req.params;
    const period = getPeriod(req.body.month, req.body.year);
    if (!period)
      return res.status(400).json({ message: "Invalid month or year" });

    const teacher = await User.findOne({
      _id: teacherId,
      role: "teacher",
      schoolId: req.user.schoolId,
    });
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });

    const basicSalary = Number(req.body.basicSalary) || 0;
    const allowance = Number(req.body.allowance) || 0;
    const deduction = Number(req.body.deduction) || 0;
    const status = ["pending", "paid", "partially-paid"].includes(
      req.body.status,
    )
      ? req.body.status
      : "pending";
    const salary = await TeacherSalary.findOneAndUpdate(
      {
        teacherId,
        schoolId: req.user.schoolId,
        month: period.month,
        year: period.year,
      },
      {
        teacherId,
        schoolId: req.user.schoolId,
        month: period.month,
        year: period.year,
        basicSalary,
        allowance,
        deduction,
        finalSalary: Math.max(0, basicSalary + allowance - deduction),
        status,
        paidAt: status === "pending" ? null : req.body.paidAt || new Date(),
        paymentMethod: String(req.body.paymentMethod || ""),
        remarks: String(req.body.remarks || ""),
      },
      { new: true, upsert: true, runValidators: true },
    );

    res.status(200).json({ message: "Salary saved successfully", salary });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMySalary = async (req, res) => {
  try {
    const period = getPeriod(req.query.month, req.query.year);
    if (!period)
      return res.status(400).json({ message: "Invalid month or year" });
    const salary = await TeacherSalary.findOne({
      teacherId: req.user.id,
      schoolId: req.user.schoolId,
      month: period.month,
      year: period.year,
    });
    const attendance = await getAttendanceSummary(
      [req.user.id],
      req.user.schoolId,
      period,
    );
    res.json({
      month: period.month,
      year: period.year,
      salary,
      attendance: attendance.get(String(req.user.id)),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getLegacyTeachers = async (req, res) => {
  try {
    const activeSchoolIds = await School.distinct("_id");
    const teachers = await User.find({
      role: "teacher",
      schoolId: { $nin: activeSchoolIds },
    })
      .select("name email schoolId")
      .sort({ name: 1 });

    res.json({ teachers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const adoptLegacyTeacher = async (req, res) => {
  try {
    const teacher = await User.findOneAndUpdate(
      {
        _id: req.params.teacherId,
        role: "teacher",
        schoolId: { $nin: await School.distinct("_id") },
      },
      { schoolId: req.user.schoolId },
      { new: true, select: "name email schoolId" },
    );

    if (!teacher)
      return res.status(404).json({ message: "Legacy teacher not found" });
    res.json({ message: "Teacher added to this school", teacher });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
