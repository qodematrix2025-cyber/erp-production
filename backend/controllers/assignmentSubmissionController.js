import AssignmentSubmission from "../models/assignmentSubmission.js";
import Assignment from "../models/assignment.js";
import User from "../models/user.js";
import ParentStudent from "../models/parentStudent.js";

export const submitAssignment = async (req, res) => {
  try {
    const { assignmentId, submissionText } = req.body;

    const attachment = req.file?.filename;

    // check Assignment exists
    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return res.status(404).json({
        message: "Assignment not found",
      });
    }

    const existingSubmission = await AssignmentSubmission.findOne({
      assignmentId,
      studentId: req.user.id,
    });

    if (existingSubmission) {
      return res.status(400).json({
        message: "Assignment already submitted",
      });
    }

    // create submission
    const submission = await AssignmentSubmission.create({
      assignmentId,
      submissionText,
      attachment,
      studentId: req.user.id,
    });

    res.status(201).json({
      message: "Assignment submitted successfully",
      submission,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getAssignmentSubmissions = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    // Get all submissions of assignment
    const submissions = await AssignmentSubmission.find({
      assignmentId,
    })

      .populate("studentId", "name email");

    res.status(200).json({
      message: "Submissions fetched successfully",
      submissions,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const reviewSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;

    const submission = await AssignmentSubmission.findByIdAndUpdate(
      submissionId,

      {
        status: "reviewed",
      },

      {
        new: true,
      },
    );

    if (!submission) {
      return res.status(404).json({
        message: "Submission not found",
      });
    }

    res.status(200).json({
      message: "Submission reviewed successfully",

      submission,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getMySubmissions = async (req, res) => {
  try {
    const submissions = await AssignmentSubmission.find({
      studentId: req.user.id,
    }).populate("assignmentId", "title");

    const totalSubmissions = submissions.length;

    const reviewedSubmissions = submissions.filter(
      (item) => item.status === "reviewed",
    ).length;

    const pendingReview = submissions.filter(
      (item) => item.status !== "reviewed",
    ).length;

    res.status(200).json({
      message: "Submissions fetched successfully",
      totalSubmissions,
      reviewedSubmissions,
      pendingReview,
      submissions,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getAdminAssignmentSubmissions = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    // Find assignment
    const assignment = await Assignment.findById(assignmentId)
      .populate("classId", "className section")
      .populate("subjectId", "subjectName")
      .populate("teacherId", "name");

    if (!assignment) {
      return res.status(404).json({
        message: "Assignment not found",
      });
    }

    // Get all students of this class
    const students = await User.find({
      role: "student",
      classId: assignment.classId._id,
      schoolId: req.user.schoolId,
    }).select("name email");

    // Get submissions
    const submissions = await AssignmentSubmission.find({
      assignmentId,
    }).populate("studentId", "name");

    // Merge students + submissions
    const result = students.map((student) => {
      const submission = submissions.find(
        (item) => item.studentId._id.toString() === student._id.toString(),
      );

      return {
        studentId: student._id,
        studentName: student.name,
        email: student.email,
        submitted: !!submission,
        submissionText: submission?.submissionText || "-",
        attachment: submission?.attachment || null,
        status: submission?.status || "pending",
        submittedAt: submission?.submittedAt || null,
        submissionId: submission?._id || null,
      };
    });

    res.status(200).json({
      success: true,
      assignment,
      totalStudents: students.length,
      submittedCount: submissions.length,
      pendingCount: students.length - submissions.length,
      submissions: result,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getParentAssignmentSubmissions = async (req, res) => {
  try {
    // Find parent's child
    const parentStudent = await ParentStudent.findOne({
      parentId: req.user.id,
    });

    if (!parentStudent) {
      return res.status(404).json({
        message: "No child linked to this parent",
      });
    }

    const student = await User.findById(parentStudent.studentId);

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    // Find all assignments of child's class
    const assignments = await Assignment.find({
      classId: student.classId,
      schoolId: req.user.schoolId,
    })
      .populate("subjectId", "subjectName")
      .populate("teacherId", "name");

    // Find child's submissions
    // Find child's submissions
    const submissions = await AssignmentSubmission.find({
      studentId: student._id,
    }).populate("assignmentId");

    const result = assignments.map((assignment) => {
      const submission = submissions.find(
        (item) =>
          item.assignmentId &&
          item.assignmentId._id.toString() === assignment._id.toString(),
      );

      return {
        assignment,
        submission: submission || null,
      };
    });

    res.status(200).json({
      assignments: result,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
