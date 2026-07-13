import Attendance from "../models/attendance.js";
import TeacherAttendance from "../models/teacherAttendance.js";
import User from "../models/user.js";
import Class from "../models/class.js";
import Subject from "../models/subject.js";

export const markAttendance = async (req, res) => {
  try {
    const { classId, subjectId, attendance } = req.body;

    const subject = await Subject.findOne({
      _id: subjectId,
      teacherId: req.user.id,
      schoolId: req.user.schoolId,
      classId,
    });

    if (!subject) {
      return res.status(403).json({
        message: "You are not assigned to this subject",
      });
    }

    const findClass = await Class.findById(classId);

    if (!findClass) {
      return res.status(404).json({
        message: "Class not found",
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // ADD THIS HERE
    const alreadyMarked = await Attendance.findOne({
      classId,
      subjectId,
      date: {
        $gte: today,
        $lt: tomorrow,
      },
    });

    if (alreadyMarked) {
      return res.status(400).json({
        message: "Attendance for this class has already been marked today.",
      });
    }

    const students = await User.find({
      role: "student",
      classId,
      schoolId: req.user.schoolId,
    });

    if (attendance.length !== students.length) {
      return res.status(400).json({
        message:
          "Please mark attendance for all students in the selected class.",
      });
    }

    for (const item of attendance) {
      const student = await User.findById(item.studentId);

      if (!student || student.role !== "student") {
        continue;
      }

      if (!student.classId || student.classId.toString() !== classId) {
        continue;
      }

      await Attendance.create({
        studentId: item.studentId,
        subjectId,
        classId,
        teacherId: req.user.id,
        schoolId: req.user.schoolId,
        status: item.status,
      });
    }

    res.status(201).json({
      message: "Attendance marked successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getStudentAttendance = async (req, res) => {
  try {
    const { studentId } = req.params;

    const attendance = await Attendance.find({ studentId })

      .populate("studentId", "name email")
      .populate("classId", "className section")
      .populate("teacherId", "name");

    res.status(200).json({
      message: "Attendance fetched successfully",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getClassAttendanceReport = async (req, res) => {
  try {
    const { classId } = req.params;

    const students = await User.find({
      role: "student",
      classId,
      schoolId: req.user.schoolId,
    }).sort({ name: 1 });

    if (students.length === 0) {
      return res.status(200).json([]);
    }

    const report = [];

    const attendanceRecords = await Attendance.find({
      classId,
      schoolId: req.user.schoolId,
    });

    const uniqueSessions = new Set();

    attendanceRecords.forEach((record) => {
      const date = record.date.toISOString().split("T")[0];

      uniqueSessions.add(`${record.subjectId}-${date}`);
    });

    const totalClasses = uniqueSessions.size;

    console.log("Total Classes:", totalClasses);

    for (const student of students) {
      const present = await Attendance.countDocuments({
        studentId: student._id,
        status: "present",
      });

      const absent = await Attendance.countDocuments({
        studentId: student._id,
        status: "absent",
      });

      const attendancePercentage =
        totalClasses === 0
          ? "0.00%"
          : ((present / totalClasses) * 100).toFixed(2) + "%";

      report.push({
        studentId: student._id,
        student: student.name,
        totalClasses,
        present,
        absent,
        attendancePercentage,
      });
    }

    res.status(200).json(report);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getMyAttendance = async (req, res) => {
  try {
    const attendanceRecords = await Attendance.find({
      studentId: req.user.id,
    })
      .populate("subjectId", "subjectName")
      .sort({
        date: -1,
        subjectId: 1,
      });

    const totalClasses = attendanceRecords.length;

    const presentClasses = attendanceRecords.filter(
      (item) => item.status === "present",
    ).length;

    const absentClasses = attendanceRecords.filter(
      (item) => item.status === "absent",
    ).length;

    const attendancePercentage =
      totalClasses === 0
        ? "0.00%"
        : ((presentClasses / totalClasses) * 100).toFixed(2) + "%";

    // ============================
    // Subject-wise Attendance
    // ============================

    const subjectMap = {};

    attendanceRecords.forEach((record) => {
      const subjectId = record.subjectId._id.toString();
      const subjectName = record.subjectId.subjectName;

      if (!subjectMap[subjectId]) {
        subjectMap[subjectId] = {
          subjectId,
          subjectName,
          totalClasses: 0,
          present: 0,
          absent: 0,
        };
      }

      subjectMap[subjectId].totalClasses++;

      if (record.status === "present") {
        subjectMap[subjectId].present++;
      } else {
        subjectMap[subjectId].absent++;
      }
    });

    const subjectAttendance = Object.values(subjectMap).map((subject) => ({
      ...subject,
      percentage:
        subject.totalClasses === 0
          ? "0.00%"
          : ((subject.present / subject.totalClasses) * 100).toFixed(2) + "%",
    }));

    res.status(200).json({
      message: "Attendance fetched successfully",

      totalClasses,
      presentClasses,
      absentClasses,
      attendancePercentage,

      subjectAttendance,

      attendanceRecords,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getAllAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find({
      schoolId: req.user.schoolId,
    })
      .populate("studentId", "name")
      .populate("classId", "className section")
      .populate("teacherId", "name");

    res.status(200).json({
      message: "Attendance fetched successfully",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getTeacherAttendance = async (req, res) => {
  try {
    const { classId, subjectId, date } = req.query;

    const filter = {
      teacherId: req.user.id,
    };

    if (classId) {
      filter.classId = classId;
    }

    if (subjectId) {
      filter.subjectId = subjectId;
    }

    if (date) {
      const selectedDate = new Date(date);
      selectedDate.setHours(0, 0, 0, 0);

      const nextDate = new Date(selectedDate);
      nextDate.setDate(nextDate.getDate() + 1);

      filter.date = {
        $gte: selectedDate,
        $lt: nextDate,
      };
    }

    // Attendance records
    const attendance = await Attendance.find(filter)
      .populate("studentId", "name")
      .populate("subjectId", "subjectName")
      .populate("classId", "className section");

    res.status(200).json({
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const teacherCheckIn = async (req, res) => {
  try {
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);

    tomorrow.setDate(tomorrow.getDate() + 1);

    const existingAttendance = await TeacherAttendance.findOne({
      teacherId: req.user.id,
      date: {
        $gte: today,
        $lt: tomorrow,
      },
    });

    if (existingAttendance) {
      return res.status(400).json({
        message: "You have already checked in today.",
      });
    }

    const now = new Date();

    const lateTime = new Date(today);

    lateTime.setHours(9, 15, 0, 0); // 9:15 AM

    const status = now > lateTime ? "late" : "present";

    const attendance = await TeacherAttendance.create({
      teacherId: req.user.id,
      schoolId: req.user.schoolId,
      checkIn: now,
      status,
    });

    res.status(201).json({
      message: "Check-in successful.",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const teacherCheckOut = async (req, res) => {
  try {
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);

    tomorrow.setDate(tomorrow.getDate() + 1);

    const attendance = await TeacherAttendance.findOne({
      teacherId: req.user.id,
      date: {
        $gte: today,
        $lt: tomorrow,
      },
    });

    if (!attendance) {
      return res.status(404).json({
        message: "Please check in first.",
      });
    }

    if (attendance.checkOut) {
      return res.status(400).json({
        message: "You have already checked out today.",
      });
    }

    attendance.checkOut = new Date();

    await attendance.save();

    res.status(200).json({
      message: "Check-out successful.",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getTodayTeacherAttendance = async (req, res) => {
  try {
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);

    tomorrow.setDate(tomorrow.getDate() + 1);

    const attendance = await TeacherAttendance.findOne({
      teacherId: req.user.id,
      date: {
        $gte: today,
        $lt: tomorrow,
      },
    });

    res.status(200).json({
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getTeacherAttendanceRecords = async (req, res) => {
  try {
    const { teacherId, date } = req.query;

    const query = {
      schoolId: req.user.schoolId,
    };

    if (teacherId) {
      query.teacherId = teacherId;
    }

    if (date) {
      const today = new Date(date);

      today.setHours(0, 0, 0, 0);

      const tomorrow = new Date(today);

      tomorrow.setDate(tomorrow.getDate() + 1);

      query.date = {
        $gte: today,
        $lt: tomorrow,
      };
    }

    const attendance = await TeacherAttendance.find(query)
      .populate("teacherId", "name email")
      .sort({ date: -1, checkIn: -1 });

    res.status(200).json({
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getStudentSubjectAttendanceReport = async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await User.findById(studentId);

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    // Get subjects assigned to logged-in teacher
    let subjectIds = [];

    if (req.user.role === "teacher") {
      const teacherSubjects = await Subject.find({
        teacherId: req.user.id,
        schoolId: req.user.schoolId,
      });

      subjectIds = teacherSubjects.map((subject) => subject._id);
    } else if (req.user.role === "admin") {
      const allSubjects = await Subject.find({
        schoolId: req.user.schoolId,
      });

      subjectIds = allSubjects.map((subject) => subject._id);
    }

    // Student attendance only for teacher's subjects
    const attendance = await Attendance.find({
      studentId,
      schoolId: req.user.schoolId,
      subjectId: { $in: subjectIds },
    })
      .populate("subjectId", "subjectName")
      .populate("studentId", "name");

    if (attendance.length === 0) {
      return res.status(404).json({
        message: "No attendance records found",
      });
    }

    // Total class sessions for teacher's subjects only
    const classAttendance = await Attendance.find({
      classId: student.classId,
      schoolId: req.user.schoolId,
      subjectId: { $in: subjectIds },
    });

    const uniqueSessions = new Set();

    classAttendance.forEach((record) => {
      const date = record.date.toISOString().split("T")[0];
      uniqueSessions.add(`${record.subjectId}-${date}`);
    });

    const overallTotalClasses = uniqueSessions.size;

    // Subject-wise calculation
    const subjectMap = {};

    let overallPresent = 0;
    let overallAbsent = 0;

    attendance.forEach((record) => {
      const subjectId = record.subjectId._id.toString();
      const subjectName = record.subjectId.subjectName;

      if (!subjectMap[subjectId]) {
        subjectMap[subjectId] = {
          subjectId,
          subjectName,
          present: 0,
          absent: 0,
        };
      }

      if (record.status === "present") {
        subjectMap[subjectId].present++;
        overallPresent++;
      } else {
        subjectMap[subjectId].absent++;
        overallAbsent++;
      }
    });

    const subjects = Object.values(subjectMap)
      .sort((a, b) => a.subjectName.localeCompare(b.subjectName))
      .map((subject) => {
        const totalClasses = subject.present + subject.absent;

        return {
          ...subject,
          totalClasses,
          percentage:
            totalClasses === 0
              ? "0.00%"
              : ((subject.present / totalClasses) * 100).toFixed(2) + "%",
        };
      });

    const overallPercentage =
      overallTotalClasses === 0
        ? "0.00%"
        : ((overallPresent / overallTotalClasses) * 100).toFixed(2) + "%";

    res.status(200).json({
      student: attendance[0].studentId.name,

      overall: {
        totalClasses: overallTotalClasses,
        present: overallPresent,
        absent: overallAbsent,
        percentage: overallPercentage,
      },

      subjects,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
