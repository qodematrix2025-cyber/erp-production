import ParentStudent from "../models/parentStudent.js";
import User from "../models/user.js";
import Attendance from "../models/attendance.js";
import Marks from "../models/marks.js";
import Fees from "../models/fees.js";
import BookIssue from "../models/bookIssue.js";

export const linkParentToStudent = async (req, res) => {
  try {
    const { parentId, studentId, relation } = req.body;

    // check if parent exists
    const parent = await User.findOne({
      _id: parentId,
      role: "parent",
      schoolId: req.user.schoolId,
    });

    if (!parent || parent.role !== "parent") {
      return res.status(404).json({
        message: "Parent not found",
      });
    }

    // check if student exists
    const student = await User.findOne({
      _id: studentId,
      role: "student",
      schoolId: req.user.schoolId,
    });

    if (!student || student.role !== "student") {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    // prevent duplicate mapping
    const existingMapping = await ParentStudent.findOne({
      studentId,
      parentId,
    });

    if (existingMapping) {
      return res.status(400).json({
        message: "Parent already linked to this student",
      });
    }

    const existingStudentMapping = await ParentStudent.findOne({
      studentId,
    });

    if (existingStudentMapping) {
      return res.status(400).json({
        message: "Student already linked with a parent",
      });
    }

    const mapping = await ParentStudent.create({
      parentId,
      studentId,
      relation,
    });

    res.status(201).json({
      message: "Parent linked successfully",
      mapping,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getMyChildProfile = async (req, res) => {
  try {
    const mapping = await ParentStudent.findOne({
      parentId: req.user.id,
    }).populate({
      path: "studentId",
      select: "name email role isActive",
      populate: [
        {
          path: "classId",
          select: "className section",
        },
        {
          path: "schoolId",
          select: "schoolName",
        },
      ],
    });

    if (!mapping) {
      return res.status(404).json({
        message: "No child linked to this parent",
      });
    }

    res.status(200).json({
      message: "Child profile fetched successfully",

      child: {
        name: mapping.studentId.name,
        email: mapping.studentId.email,
        role: mapping.studentId.role,

        className: mapping.studentId.classId?.className,
        section: mapping.studentId.classId?.section,

        schoolName: mapping.studentId.schoolId?.schoolName,

        isActive: mapping.studentId.isActive,
      },

      relation: mapping.relation,
      parentName: req.user.name,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getMyChildAttendance = async (req, res) => {
  try {
    const mapping = await ParentStudent.findOne({
      parentId: req.user.id,
    });

    if (!mapping) {
      return res.status(404).json({
        message: "No child linked to this parent",
      });
    }

    const attendance = await Attendance.find({
      studentId: mapping.studentId,
    })
      .populate("studentId", "name rollNo studentUniqueId")
      .populate("subjectId", "subjectName")
      .populate("teacherId", "name")
      .sort({ date: -1 });

    const totalClasses = attendance.length;

    const present = attendance.filter(
      (item) => item.status === "present",
    ).length;

    const absent = attendance.filter(
      (item) => item.status === "absent",
    ).length;

    const attendancePercentage =
      totalClasses === 0
        ? "0.00"
        : ((present / totalClasses) * 100).toFixed(2);

   

    const subjectMap = {};

    attendance.forEach((record) => {
      const subjectId = record.subjectId._id.toString();

      if (!subjectMap[subjectId]) {
        subjectMap[subjectId] = {
          subjectId,
          subjectName: record.subjectId.subjectName,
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

    const subjectAttendance = Object.values(subjectMap)
      .sort((a, b) => a.subjectName.localeCompare(b.subjectName))
      .map((subject) => ({
        ...subject,
        percentage:
          subject.totalClasses === 0
            ? "0.00%"
            : (
                (subject.present / subject.totalClasses) *
                100
              ).toFixed(2) + "%",
      }));

    res.status(200).json({
      message: "Child attendance fetched successfully",

      attendancePercentage,

      totalClasses,

      present,

      absent,

      subjectAttendance,

      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getMyChildFees = async (req, res) => {
  try {
    const mapping = await ParentStudent.findOne({
      parentId: req.user.id,
    });

    if (!mapping) {
      return res.status(404).json({
        message: "No child linked to this parent",
      });
    }

    const fees = await Fees.find({
      studentId: mapping.studentId,
    })
      .populate("classId", "className section")
      .sort({ createdAt: -1 });

    let totalFees = 0;
    let paidFees = 0;

    fees.forEach((fee) => {
      totalFees += fee.amount;

      if (fee.status === "paid") {
        paidFees += fee.amount;
      }
    });

    const pendingFees = totalFees - paidFees;

    let paymentStatus = "";

    if (pendingFees === 0) {
      paymentStatus = "Fully Paid";
    } else if (paidFees === 0) {
      paymentStatus = "Unpaid";
    } else {
      paymentStatus = "Partially Paid";
    }

    res.status(200).json({
      message: "Child fees fetched successfully",
      fees,
      totalFees,
      paidFees,
      pendingFees,
      paymentStatus,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getMyChildBooks = async (req, res) => {
  try {
    const mapping = await ParentStudent.findOne({
      parentId: req.user.id,
    });

    if (!mapping) {
      return res.status(404).json({
        message: "No child linked to this parent",
      });
    }

    const books = await BookIssue.find({
      studentId: mapping.studentId,
    })
      .populate("bookId", "title author isbn")
      .sort({ issueDate: -1 });

    const today = new Date();

    const updatedBooks = books.map((book) => {
      let currentFine = book.fineAmount;

      if (
        book.status === "issued" &&
        book.dueDate &&
        book.dueDate < today
      ) {
        const overdueDays = Math.ceil(
          (today - book.dueDate) / (1000 * 60 * 60 * 24)
        );

        currentFine = overdueDays * 10;
      }

      return {
        ...book.toObject(),
        currentFine,
      };
    });

    res.status(200).json({
      books: updatedBooks,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getMyChildReportCard = async (req, res) => {
  try {
    // Find linked child
    const mapping = await ParentStudent.findOne({
      parentId: req.user.id,
    });

    if (!mapping) {
      return res.status(404).json({
        message: "No child linked to this parent",
      });
    }

    // Get child marks
    const results = await Marks.find({
      studentId: mapping.studentId,
    })
      .populate("studentId", "name")
      .populate("subjectId", "subjectName");

    if (results.length === 0) {
      return res.status(404).json({
        message: "No marks found for this child",
      });
    }

    // Total Subjects
    const uniqueSubjects = [
      ...new Set(results.map((item) => item.subjectId._id.toString())),
    ];

    const totalSubjects = uniqueSubjects.length;

    // Percentage
    let totalObtained = 0;
    let totalMaximum = 0;

    results.forEach((item) => {
      totalObtained += item.marksObtained;
      totalMaximum += item.maxMarks;
    });

    const percentage = (totalObtained / totalMaximum) * 100;

    // Grade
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

    // Get class students marks
    const classResults = await Marks.find({
      classId: results[0].classId,
    }).populate("studentId", "name");
    const studentData = {};

    classResults.forEach((item) => {
      const currentStudentId = item.studentId._id.toString();

      if (!studentData[currentStudentId]) {
        studentData[currentStudentId] = {
          studentId: currentStudentId,
          studentName: item.studentId.name,
          totalObtained: 0,
          totalMaximum: 0,
        };
      }

      studentData[currentStudentId].totalObtained += Number(
        item.marksObtained || 0,
      );

      studentData[currentStudentId].totalMaximum += Number(
        item.maxMarks || 100,
      );
    });

    const topperList = Object.values(studentData);

    topperList.forEach((student) => {
      student.percentage =
        student.totalMaximum === 0
          ? 0
          : (student.totalObtained / student.totalMaximum) * 100;
    });

    topperList.sort((a, b) => {
      return b.percentage - a.percentage;
    });

    topperList.forEach((student, index) => {
      student.rank = index + 1;
    });

    const currentStudent = topperList.find((student) => {
      return student.studentId === mapping.studentId.toString();
    });

    res.status(200).json({
      student: results[0].studentId.name,
      results,
      totalSubjects,
      totalObtained,
      totalMaximum,
      percentage: percentage.toFixed(2) + "%",
      grade,
      rank: currentStudent?.rank,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
