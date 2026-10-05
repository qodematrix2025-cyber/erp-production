import Attendance from "../models/attendance.js";
import TeacherAttendance from "../models/teacherAttendance.js";
import User from "../models/user.js";
import School from "../models/school.js";

const normalizeTeacherLocation = (location) => {
  const latitude = Number(location?.latitude);
  const longitude = Number(location?.longitude);
  const accuracy = Number(location?.accuracy);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  return {
    latitude,
    longitude,
    ...(Number.isFinite(accuracy) ? { accuracy } : {}),
  };
};

const distanceInMeters = (first, second) => {
  const earthRadius = 6371000;
  const latitudeDelta = ((second.latitude - first.latitude) * Math.PI) / 180;
  const longitudeDelta = ((second.longitude - first.longitude) * Math.PI) / 180;
  const latitudeOne = (first.latitude * Math.PI) / 180;
  const latitudeTwo = (second.latitude * Math.PI) / 180;
  const value =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(latitudeOne) *
      Math.cos(latitudeTwo) *
      Math.sin(longitudeDelta / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
};

const validateSchoolLocation = async (schoolId, location) => {
  const school = await School.findById(schoolId).select("attendanceLocation");
  const configuredLocation = school?.attendanceLocation;

  if (
    configuredLocation?.latitude == null ||
    configuredLocation?.longitude == null
  ) {
    return null;
  }

  const distance = distanceInMeters(configuredLocation, location);
  if (distance > configuredLocation.radiusMeters) {
    return `You are outside the school attendance area (${Math.round(distance)}m away).`;
  }

  return null;
};
import Class from "../models/class.js";
import Subject from "../models/subject.js";

export const markAttendance = async (req, res) => {
  try {
    const { classId, subjectId, attendance } = req.body;

    if (!classId || !subjectId || !Array.isArray(attendance) || attendance.length === 0) {
      return res.status(400).json({
        message: "Class, subject, and attendance for every student are required.",
      });
    }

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

    const findClass = await Class.findOne({
      _id: classId,
      schoolId: req.user.schoolId,
    });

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

    const studentIds = new Set(students.map((student) => student._id.toString()));
    const submittedIds = attendance.map((item) => item?.studentId?.toString());
    const hasValidRoster =
      attendance.length === students.length &&
      new Set(submittedIds).size === students.length &&
      submittedIds.every((studentId) => studentIds.has(studentId)) &&
      attendance.every((item) => ["present", "absent"].includes(item?.status));

    if (!hasValidRoster) {
      return res.status(400).json({
        message:
          "Please mark attendance for all students in the selected class.",
      });
    }

    for (const item of attendance) {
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

      .populate("studentId", "name email rollNo studentUniqueId")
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
        rollNo: student.rollNo,
        studentUniqueId: student.studentUniqueId,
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
      .populate("studentId", "name rollNo studentUniqueId")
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
      .populate("studentId", "name rollNo studentUniqueId")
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
      .populate("studentId", "name rollNo studentUniqueId")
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
    const location = normalizeTeacherLocation(req.body.location);

    if (!location) {
      return res.status(400).json({
        message: "Your location is required to check in.",
      });
    }

    const locationError = await validateSchoolLocation(
      req.user.schoolId,
      location,
    );
    if (locationError) return res.status(403).json({ message: locationError });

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
      checkInLocation: location,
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
    const location = normalizeTeacherLocation(req.body.location);

    if (!location) {
      return res.status(400).json({
        message: "Your location is required to check out.",
      });
    }

    const locationError = await validateSchoolLocation(
      req.user.schoolId,
      location,
    );
    if (locationError) return res.status(403).json({ message: locationError });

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
    attendance.checkOutLocation = location;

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
    const { teacherId, date, fromDate, toDate, period } = req.query;

    const query = {
      schoolId: req.user.schoolId,
    };

    if (teacherId) {
      query.teacherId = teacherId;
    }

    let startDate;
    let endDate;

    if (period === "today") {
      startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
    } else if (period === "month") {
      startDate = new Date();
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 1);
    } else if (period === "year") {
      startDate = new Date(new Date().getFullYear(), 0, 1);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(new Date().getFullYear() + 1, 0, 1);
    } else if (fromDate || toDate) {
      if (fromDate) {
        startDate = new Date(fromDate);
        startDate.setHours(0, 0, 0, 0);
      }

      if (toDate) {
        endDate = new Date(toDate);
        endDate.setHours(23, 59, 59, 999);
      }
    } else if (date) {
      startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
    }

    if (startDate && endDate) {
      query.date = {
        $gte: startDate,
        $lt: endDate,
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
    // Get subjects based on logged-in user's role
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
      .populate("studentId", "name rollNo studentUniqueId");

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
