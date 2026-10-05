import School from "../models/school.js";
import User from "../models/user.js";
import Class from "../models/class.js";
import Fees from "../models/fees.js";
import Book from "../models/book.js";
import BookIssue from "../models/bookIssue.js";
import Subject from "../models/subject.js";
import Attendance from "../models/attendance.js";
import Marks from "../models/marks.js";
import ParentStudent from "../models/parentStudent.js";
import mongoose from "mongoose";

export const getAdminDashboard = async (req, res) => {
  try {
    console.log("Dashboard request for schoolId:", req.user.schoolId);

    // Use aggregation for better performance
    const dashboardStats = await Promise.all([
      // Total Students
      User.countDocuments({
        role: "student",
        schoolId: req.user.schoolId,
      }),
      // Total Teachers
      User.countDocuments({
        role: "teacher",
        schoolId: req.user.schoolId,
      }),
      // Total Parents
      User.countDocuments({
        role: "parent",
        schoolId: req.user.schoolId,
      }),
      // Total Classes
      Class.countDocuments({
        schoolId: req.user.schoolId,
      }),
      // Total Books
      Book.countDocuments({
        schoolId: req.user.schoolId,
      }),
      // Currently Issued Books
      BookIssue.countDocuments({
        status: "issued",
        schoolId: req.user.schoolId,
      }),
      // Paid and Pending Fees aggregation
      Fees.aggregate([
        {
          $match: {
            schoolId: mongoose.Types.ObjectId.isValid(req.user.schoolId)
              ? new mongoose.Types.ObjectId(req.user.schoolId)
              : req.user.schoolId,
          },
        },
        {
          $group: {
            _id: "$status",
            totalAmount: { $sum: "$amount" },
          },
        },
      ]),
    ]);

    const [
      totalStudents,
      totalTeachers,
      totalParents,
      totalClasses,
      totalBooks,
      issuedBooks,
      feeStats,
    ] = dashboardStats;

    console.log("Dashboard stats:", {
      totalStudents,
      totalTeachers,
      totalParents,
      totalClasses,
      totalBooks,
      issuedBooks,
    });

    // Calculate paid and pending fees from aggregation result
    let totalPaidFees = 0;
    let totalPendingFees = 0;

    feeStats.forEach((stat) => {
      if (stat._id === "paid") {
        totalPaidFees = stat.totalAmount;
      } else if (stat._id === "unpaid") {
        totalPendingFees = stat.totalAmount;
      }
    });

    res.status(200).json({
      totalStudents,
      totalTeachers,
      totalParents,
      totalClasses,
      totalBooks,
      issuedBooks,
      totalPaidFees,
      totalPendingFees,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getSuperAdminDashboard = async (req, res) => {
  try {
    const selectedSchoolId = req.query.schoolId || "all";
    const schoolFilter =
      selectedSchoolId !== "all" && mongoose.isValidObjectId(selectedSchoolId)
        ? { _id: selectedSchoolId }
        : {};
    const userSchoolFilter =
      selectedSchoolId !== "all" && mongoose.isValidObjectId(selectedSchoolId)
        ? { schoolId: selectedSchoolId }
        : {};

    const schools = await School.find()
      .select("schoolName")
      .sort({ schoolName: 1 });

    const schoolSummaries = await Promise.all(
      schools.map(async (school) => {
        const [admins, teachers, students, parents] = await Promise.all([
          User.countDocuments({ role: "admin", schoolId: school._id }),
          User.countDocuments({ role: "teacher", schoolId: school._id }),
          User.countDocuments({ role: "student", schoolId: school._id }),
          User.countDocuments({ role: "parent", schoolId: school._id }),
        ]);

        return {
          _id: school._id,
          schoolName: school.schoolName,
          admins,
          teachers,
          students,
          parents,
        };
      }),
    );

    const totalSchools = await School.countDocuments(schoolFilter);

    const activeSchools = await School.countDocuments({
      ...schoolFilter,
      isActive: true,
    });

    const totalAdmins = await User.countDocuments({
      role: "admin",
      ...userSchoolFilter,
    });

    const totalTeachers = await User.countDocuments({
      role: "teacher",
      ...userSchoolFilter,
    });

    const totalStudents = await User.countDocuments({
      role: "student",
      ...userSchoolFilter,
    });

    const totalParents = await User.countDocuments({
      role: "parent",
      ...userSchoolFilter,
    });

    res.status(200).json({
      totalSchools,
      activeSchools,
      totalAdmins,
      totalTeachers,
      totalStudents,
      totalParents,
      selectedSchoolId,
      schoolSummaries,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getStudentDashboard = async (req, res) => {
  try {
    const studentId = req.user.id;

    const student = await User.findById(studentId);

    const subjects = await Subject.countDocuments({
      classId: student.classId,
    });

    const books = await BookIssue.countDocuments({
      studentId,
      status: "issued",
    });

    const attendanceRecords = await Attendance.find({
      studentId,
    });

    const total = attendanceRecords.length;

    const present = attendanceRecords.filter(
      (item) => item.status === "present",
    ).length;

    const attendance = total === 0 ? 0 : ((present / total) * 100).toFixed(2);

    res.status(200).json({
      subjects,
      books,
      attendance,
      grade: "A",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getTeacherDashboard = async (req, res) => {
  try {
    const teacherId = req.user.id;

    // Get all subjects assigned to this teacher
    const subjects = await Subject.find({
      teacherId,
      schoolId: req.user.schoolId,
    });

    // Total Subjects
    const totalSubjects = subjects.length;

    // Total Unique Classes
    const uniqueClasses = new Set(
      subjects.map((subject) => subject.classId.toString()),
    );

    const totalClasses = uniqueClasses.size;

    // Attendance marked by this teacher
    const attendanceTaken = await Attendance.countDocuments({
      teacherId,
    });

    // Marks uploaded by this teacher
    const marksAdded = await Marks.countDocuments({
      teacherId,
    });

    res.status(200).json({
      totalSubjects,
      totalClasses,
      attendanceTaken,
      marksAdded,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getParentDashboard = async (req, res) => {
  try {
    const mapping = await ParentStudent.findOne({
      parentId: req.user.id,
    }).populate("studentId", "name");

    if (!mapping) {
      return res.status(404).json({
        message: "No child linked to this parent",
      });
    }

    const attendance = await Attendance.find({
      studentId: mapping.studentId._id,
    });

    const books = await BookIssue.find({
      studentId: mapping.studentId._id,
    });

    const issuedBooks = books.filter((book) => book.status === "issued").length;

    const marks = await Marks.find({
      studentId: mapping.studentId._id,
    });

    const subjectResults = {};

    marks.forEach((item) => {
      const subjectId = item.subjectId.toString();

      if (!subjectResults[subjectId]) {
        subjectResults[subjectId] = {
          obtained: 0,
          maximum: 0,
        };
      }

      subjectResults[subjectId].obtained += Number(item.marksObtained);
      subjectResults[subjectId].maximum += Number(item.maxMarks);
    });

    let totalObtained = 0;
    let totalMaximum = 0;

    Object.values(subjectResults).forEach((subject) => {
      totalObtained += subject.obtained;
      totalMaximum += subject.maximum;
    });

    const percentage =
      totalMaximum === 0 ? 0 : (totalObtained / totalMaximum) * 100;

    let grade = "";

    if (percentage >= 90) {
      grade = "A+";
    } else if (percentage >= 80) {
      grade = "A";
    } else if (percentage >= 70) {
      grade = "B";
    } else if (percentage >= 60) {
      grade = "C";
    } else {
      grade = "D";
    }

    const presentCount = attendance.filter(
      (item) => item.status === "present",
    ).length;

    const attendancePercentage =
      attendance.length > 0
        ? ((presentCount / attendance.length) * 100).toFixed(2)
        : 0;

    res.status(200).json({
      childName: mapping.studentId.name,
      attendancePercentage,
      grade,
      issuedBooks,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
