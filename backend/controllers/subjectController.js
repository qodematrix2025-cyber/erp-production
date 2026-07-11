import Subject from "../models/subject.js";
import Class from "../models/class.js";
import User from "../models/user.js";

export const createSubject = async (req, res) => {
  try {
    const { subjectName, classId } = req.body;

    // find class
    const findClass = await Class.findOne({
      _id: classId,
      schoolId: req.user.schoolId,
    });

    if (!findClass) {
      return res.status(404).json({
        message: "Class not found",
      });
    }

    // check existing subject
    const existingSubject = await Subject.findOne({
      subjectName,
      classId,
      schoolId: req.user.schoolId,
    });

    if (existingSubject) {
      return res.status(400).json({
        message: "Subject already exists",
      });
    }

    // create subject
    const subject = await Subject.create({
      subjectName,
      classId,
      schoolId: req.user.schoolId,
    });

    res.status(200).json({
      message: "Subject created successfully",
      subject,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const assignSubjectTeacher = async (req, res) => {
  try {
    const { subjectId, teacherId } = req.body;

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

    //  Find teacher
    const teacher = await User.findOne({
      _id: teacherId,
      role: "teacher",
      schoolId: req.user.schoolId,
    });

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher not found",
      });
    }

    // Assign teacher
    subject.teacherId = teacherId;

    await subject.save();

    res.status(200).json({
      message: "Teacher assigned to subject successfully",

      subject,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find({
      schoolId: req.user.schoolId,
    })
      .populate("classId", "className section")
      .populate("teacherId", "name");

    res.status(200).json(subjects);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;

    const subject = await Subject.findOne({
      _id: req.params.id,
      schoolId: req.user.schoolId,
    });

    if (!subject) {
      return res.status(404).json({
        message: "Subject not found",
      });
    }

    await Subject.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Subject deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateSubject = async (req, res) => {
  try {
    const { id } = req.params;

    const subject = await Subject.findOne({
      _id: req.params.id,
      schoolId: req.user.schoolId,
    });

    if (!subject) {
      return res.status(404).json({
        message: "Subject not found",
      });
    }

    subject.subjectName = req.body.subjectName;

    await subject.save();

    res.status(200).json({
      message: "Subject updated successfully",
      subject,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getMySubjects = async (req, res) => {
  try {
    const student = await User.findOne({
      _id: req.user.id,
      role: "student",
      schoolId: req.user.schoolId,
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    const subjects = await Subject.find({
      classId: student.classId,
      schoolId: req.user.schoolId,
    })
      .populate("teacherId", "name email")
      .populate("classId", "className section");

    res.status(200).json({
      message: "Subjects fetched successfully",
      subjects,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getTeacherSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find({
      teacherId: req.user.id,
      schoolId: req.user.schoolId,
    })
      .populate("classId", "className section")
      .populate("teacherId", "name");

    res.status(200).json({
      message: "Teacher subjects fetched successfully",
      subjects,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
