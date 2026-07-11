import Class from "../models/class.js";
import User from "../models/user.js";

export const createClass = async (req, res) => {
  try {
    const { className, section } = req.body;

    // check existing class
    const existingClass = await Class.findOne({
      className,
      section,
      schoolId: req.user.schoolId,
    });

    if (existingClass) {
      return res.status(400).json({
        message: "Class already exists",
      });
    }

    // create class
    const newClass = await Class.create({
      className,
      section,
      schoolId: req.user.schoolId,
    });

    res.status(201).json({
      message: "Class created successfully",
      newClass,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const assignClassTeacher = async (req, res) => {
  try {
    const { classId, teacherId } = req.body;

    // find teacher
    const teacher = await User.findOne({
      _id: teacherId,
      role: "teacher",
      schoolId: req.user.schoolId,
    });

    if (!teacher || teacher.role !== "teacher") {
      return res.status(404).json({
        message: "Teacher not found",
      });
    }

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

    // Assign teacher
    findClass.classTeacher = teacherId;

    await findClass.save();

    res.status(200).json({
      message: "Class teacher assigned successfully",

      findClass,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const assignStudentToClass = async (req, res) => {
  try {
    const { studentId, classId } = req.body;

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

    // Assign class
    student.classId = classId;

    await student.save();

    res.status(200).json({
      message: "Student assigned to class successfully",

      student,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getClasses = async (req, res) => {
  try {
    const classes = await Class.find({
      schoolId: req.user.schoolId,
    }).populate("classTeacher", "name email");
    res.status(200).json(classes);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteClass = async (req, res) => {
  try {
    const findClass = await Class.findOne({
      _id: req.params.id,
      schoolId: req.user.schoolId,
    });

    if (!findClass) {
      return res.status(404).json({
        message: "Class not found",
      });
    }

    await Class.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Class deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateClass = async (req, res) => {
  try {
    const { className, section } = req.body;

    const findClass = await Class.findOne({
      _id: req.params.id,
      schoolId: req.user.schoolId,
    });

    if (!findClass) {
      return res.status(404).json({
        message: "Class not found",
      });
    }

    findClass.className = className;
    findClass.section = section;

    await findClass.save();

    res.status(200).json({
      message: "Class updated successfully",
      findClass,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
