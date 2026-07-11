import Assignment from "../models/assignment.js";
import Class from "../models/class.js";
import Subject from "../models/subject.js";
import User from "../models/user.js";

export const createAssignment = async (req, res) => {
  try {
    const { title, description, classId, subjectId, dueDate } = req.body;

    // check class exists
    const findClass = await Class.findById(classId);

    if (!findClass) {
      return res.status(404).json({
        message: "Class not found",
      });
    }

    // check subject exists
    const subject = await Subject.findById(subjectId);

    if (!subject) {
      return res.status(404).json({
        message: "Subject not found",
      });
    }

    const existingAssignment = await Assignment.findOne({
      title,
      description,
      classId,
      subjectId,
      dueDate
    });

    if (existingAssignment) {
      return res.status(400).json({
        message: "Assignment already exists",
      });
    }

    // create Assignment
    const assignment = await Assignment.create({
      title,
      description,
      classId,
      subjectId,
      dueDate,
      teacherId: req.user.id,
      schoolId: req.user.schoolId,
    });

    res.status(201).json({
      message: "Assignment created successfully",
      assignment,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getAssignments = async (req, res) => {
  try {
    const { classId } = req.params;

    let filter = {
      classId,
      schoolId: req.user.schoolId,
    };

    // Teacher should see only their own assignments
    if (req.user.role === "teacher") {
      filter.teacherId = req.user.id;
    }

    const assignments = await Assignment.find(filter)
      .populate("classId", "className section")
      .populate("subjectId", "subjectName")
      .populate("teacherId", "name");

    res.status(200).json({
      message: "Assignments fetched successfully",
      assignments,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateAssignment = async (req, res) => {

  try {
    const { assignmentId } = req.params;

    const { title, description, classId, subjectId, dueDate } = req.body;
   

    const assignment = await Assignment.findOne({
      _id: assignmentId,
      teacherId: req.user.id,
      schoolId: req.user.schoolId,
    });

   
    if (!assignment) {
      return res.status(404).json({
        message: "Assignment not found",
      });
    }

    assignment.title = title;
    assignment.description = description;
    assignment.classId = classId;
    assignment.subjectId = subjectId;
    assignment.dueDate = dueDate;

    await assignment.save();

    res.status(200).json({
      message: "Assignment updated successfully",
      assignment,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await Assignment.findOne({
      _id: assignmentId,
      teacherId: req.user.id,
      schoolId: req.user.schoolId,
    });

    if (!assignment) {
      return res.status(404).json({
        message: "Assignment not found",
      });
    }

    await Assignment.findByIdAndDelete(assignmentId);

    res.status(200).json({
      message: "Assignment deleted successfully",
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getStudentAssignments = async (req, res) => {
  try {

    const student = await User.findById(req.user.id);

    if (!student || !student.classId) {
      return res.status(404).json({
        message: "Student is not assigned to any class",
      });
    }

    const assignments = await Assignment.find({
      classId: student.classId,
      schoolId: req.user.schoolId,
    })
      .populate("subjectId", "subjectName")
      .populate("teacherId", "name")
      .sort({ dueDate: 1 });

    res.status(200).json({
      message: "Assignments fetched successfully",
      assignments,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

