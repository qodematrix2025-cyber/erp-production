import Marks from "../models/marks.js";
import User from "../models/user.js";
import Subject from "../models/subject.js";
import Class from "../models/class.js";

export const addMarks = async (req, res) => {
  try {
    const { studentId, subjectId, classId, marksObtained, maxMarks, examType } =
      req.body;

    // find student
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

    // find subject
    const subject = await Subject.findOne({
      _id: subjectId,
      schoolId: req.user.schoolId,
    });

    if (!subject) {
      return res.status(404).json({
        message: "Subject not found",
      });
    }

    // Find class
    const findClass = await Class.findOne({
      _id: classId,
      schoolId: req.user.schoolId,
    });

    if (!findClass) {
      return res.status(404).json({
        message: "Class not found",
      });
    }

    // Check existing marks
    const existingMarks = await Marks.findOne({
      studentId,

      subjectId,

      examType,

      classId,

      schoolId: req.user.schoolId,
    });

    if (existingMarks) {
      return res.status(400).json({
        message: "Marks already added for this exam",
      });
    }

    // create marks
    const newMarks = await Marks.create({
      studentId,
      subjectId,
      classId,
      teacherId: req.user.id,
      schoolId: req.user.schoolId,
      marksObtained,
      maxMarks,
      examType,
    });

    res.status(200).json({
      message: "Marks added successfully",
      newMarks,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getStudentResults = async (req, res) => {
  try {
    const { studentId } = req.params;

    const results = await Marks.find({
      studentId,
      schoolId: req.user.schoolId,
    })
      .populate("studentId", "name email")
      .populate("subjectId", "subjectName")
      .populate("teacherId", "name")
      .populate("classId", "className section");

    res.status(200).json({
      message: "Results fetched successfully",
      results,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getResultPercentage = async (req, res) => {
  try {
    const { studentId } = req.params;

    // Find marks
    const results = await Marks.find({
      studentId,
      schoolId: req.user.schoolId,
    });

    if (results.length === 0) {
      return res.status(200).json({
        hasResult: false,
        message: "Marks have not been entered yet for this student.",
      });
    }

    // Total subjects
    const totalSubjects = results.length;

    // Total obtained marks
    let totalObtained = 0;

    // Total maximum marks
    let totalMaximum = 0;

    results.forEach((item) => {
      totalObtained += Number(item.marksObtained || item.marks || 0);

      totalMaximum += Number(item.maxMarks || 100);
    });

    // Real school percentage
    const percentage =
      totalMaximum === 0 ? 0 : (totalObtained / totalMaximum) * 100;
    // grade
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

    res.status(200).json({
      hasResult: true,

      studentId,

      totalSubjects,

      totalObtained,

      totalMaximum,

      percentage: Number(percentage.toFixed(2)),

      grade,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getClassTopper = async (req, res) => {
  try {
    const { classId } = req.params;

    // Get all marks of class
    const results = await Marks.find({
      classId,
      schoolId: req.user.schoolId,
    })

      .populate("studentId", "name");

    if (results.length === 0) {
      return res.status(404).json({
        message: "No marks found for this class",
      });
    }

    // Store student percentages
    const studentData = {};

    // Loop through marks
    results.forEach((item) => {
      const studentId = item.studentId._id;

      // If student not exists in object
      if (!studentData[studentId]) {
        studentData[studentId] = {
          studentName: item.studentId.name,

          totalObtained: 0,

          totalMaximum: 0,

          subjects: new Set(),
        };
      }

      const obtained = item.marksObtained || item.marks || 0;

      const maximum = item.maxMarks || 100;

      studentData[studentId].totalObtained += Number(obtained);

      studentData[studentId].totalMaximum += Number(maximum);

      studentData[studentId].subjects.add(item.subjectId.toString());
    });

    // Convert object into array
    const topperList = Object.values(studentData).map((student) => ({
      ...student,
      totalSubjects: student.subjects.size,
    }));

    // Calculate percentage
    topperList.forEach((student) => {
      student.percentage = (
        (student.totalObtained / student.totalMaximum) *
        100
      ).toFixed(2);
    });

    // Sort highest percentage first
    topperList.sort((a, b) => {
      return b.percentage - a.percentage;
    });

    // Add rank
    topperList.forEach((student, index) => {
      student.rank = index + 1;
    });

    topperList.forEach((student) => {
      student.totalMarks = student.totalObtained;
    });

    res.status(200).json({
      message: "Class topper list fetched successfully",

      topperList,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateMarks = async (req, res) => {
  try {
    const { marksId } = req.params;

    const { marksObtained, maxMarks, examType } = req.body;

    // find marks document
    const findMarks = await Marks.findOne({
      _id: marksId,
      schoolId: req.user.schoolId,
      teacherId: req.user.id,
    });

    if (!findMarks) {
      return res.status(404).json({
        message: "Marks not found",
      });
    }

    // update marks
    findMarks.marksObtained = marksObtained;
    findMarks.maxMarks = maxMarks;
    findMarks.examType = examType;

    await findMarks.save();

    res.status(200).json({
      message: "Marks updated successfully",
      findMarks,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteMarks = async (req, res) => {
  try {
    const { marksId } = req.params;

    // find and delete marks
    const marks = await Marks.findOne({
      _id: marksId,
      teacherId: req.user.id,
      schoolId: req.user.schoolId,
    });

    // if marks not found
    if (!marks) {
      return res.status(404).json({
        message: "Marks record not found",
      });
    }

    await Marks.findByIdAndDelete(marksId);

    res.status(200).json({
      message: "Marks deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getStudentReportCard = async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await User.findOne({
      _id: studentId,
      role: "student",
      schoolId: req.user.schoolId,
    }).populate("classId", "className section");

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const results = await Marks.find({
      studentId,
      schoolId: req.user.schoolId,
    })
      .populate("studentId", "name")
      .populate("subjectId", "subjectName")
      .populate("classId", "className section");

    if (!results.length) {
      return res
        .status(404)
        .json({ message: "No marks found for this student" });
    }

    const reportClass = results[0].classId || student.classId;
    const classId = reportClass?._id || student.classId?._id;

    const uniqueSubjects = new Set(
      results.map((item) => item.subjectId._id.toString()),
    );

    const totalSubjects = uniqueSubjects.size;

    let totalObtained = 0;
    let totalMaximum = 0;

    results.forEach((item) => {
      totalObtained += Number(item.marksObtained);

      totalMaximum += Number(item.maxMarks);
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

    const classResults = await Marks.find({
      classId,
      schoolId: req.user.schoolId,
    }).populate("studentId", "name");

    const studentData = {};

    classResults.forEach((item) => {
      const currentStudentId = item.studentId._id;

      if (!studentData[currentStudentId]) {
        studentData[currentStudentId] = {
          studentId: item.studentId._id.toString(),
          studentName: item.studentId.name,
          totalObtained: 0,
          totalMaximum: 0,
        };
      }

      studentData[currentStudentId].totalObtained += Number(item.marksObtained);

      studentData[currentStudentId].totalMaximum += Number(item.maxMarks);
    });

    const topperList = Object.values(studentData);

    topperList.forEach((student) => {
      student.percentage = (student.totalObtained / student.totalMaximum) * 100;
    });

    topperList.sort((a, b) => {
      return b.percentage - a.percentage;
    });

    topperList.forEach((student, index) => {
      student.rank = index + 1;
    });

    const currentStudent = topperList.find((student) => {
      return student.studentId === studentId;
    });

    res.status(200).json({
      studentName: student.name,

      className: reportClass?.className || "Not assigned",

      section: reportClass?.section || "-",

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

export const getMyReportCard = async (req, res) => {
  try {
    const results = await Marks.find({
      studentId: req.user.id,
      schoolId: req.user.schoolId,
    })
      .populate("studentId", "name")
      .populate("subjectId", "subjectName");

    if (results.length === 0) {
      return res.status(404).json({
        message: "No marks found",
      });
    }

    // Total subjects
    const uniqueSubjects = new Set(
      results.map((item) => item.subjectId._id.toString()),
    );

    const totalSubjects = uniqueSubjects.size;

    // Total obtained & maximum
    let totalObtained = 0;

    let totalMaximum = 0;

    results.forEach((item) => {
      totalObtained += Number(item.marksObtained || 0);

      totalMaximum += Number(item.maxMarks || 100);
    });

    // Percentage
    const percentage =
      totalMaximum === 0 ? 0 : (totalObtained / totalMaximum) * 100;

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

    // Get all marks of same class
    const classResults = await Marks.find({
      classId: results[0].classId,
    }).populate("studentId", "name");

    const studentData = {};

    classResults.forEach((item) => {
      const studentId = item.studentId._id;

      if (!studentData[studentId]) {
        studentData[studentId] = {
          studentId: item.studentId._id.toString(),

          studentName: item.studentId.name,

          totalObtained: 0,

          totalMaximum: 0,
        };
      }

      studentData[studentId].totalObtained += Number(item.marksObtained || 0);

      studentData[studentId].totalMaximum += Number(item.maxMarks || 100);
    });

    const topperList = Object.values(studentData);

    topperList.forEach((student) => {
      student.percentage = (student.totalObtained / student.totalMaximum) * 100;
    });

    topperList.sort((a, b) => {
      return b.percentage - a.percentage;
    });

    topperList.forEach((student, index) => {
      student.rank = index + 1;
    });

    const currentStudent = topperList.find((student) => {
      return student.studentId === req.user.id;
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

export const getAllMarks = async (req, res) => {
  try {
    const { classId, studentId, examType } = req.query;

    const filter = {
      schoolId: req.user.schoolId,
    };

    if (classId) filter.classId = classId;

    if (studentId) filter.studentId = studentId;

    if (examType) filter.examType = examType;

    const marks = await Marks.find(filter)
      .populate("studentId", "name")
      .populate("subjectId", "subjectName")
      .populate("teacherId", "name")
      .populate("classId", "className section")
      .sort({ createdAt: -1 });

    res.status(200).json(marks);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getTeacherMarks = async (req, res) => {
  try {
    const marks = await Marks.find({
      teacherId: req.user.id,
      schoolId: req.user.schoolId,
    })
      .populate("studentId", "name")
      .populate("subjectId", "subjectName")
      .populate("classId", "className section");

    res.status(200).json(marks);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
