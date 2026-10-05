import Class from "../models/class.js";
import User from "../models/user.js";

const getNextRollNumber = async (schoolId) => {
  const latestStudent = await User.findOne({
    role: "student",
    schoolId,
  })
    .sort({ rollNo: -1 })
    .select("rollNo");

  return latestStudent?.rollNo ? latestStudent.rollNo + 1 : 1;
};

export const createClass = async (req, res) => {
  try {
    const { className, section, annualFee, annualTransportFee, feeMonths } =
      req.body;
    const normalizedFeeMonths = Number(feeMonths) || 10;

    if (
      normalizedFeeMonths < 1 ||
      normalizedFeeMonths > 12 ||
      Number(annualFee) < 0 ||
      Number(annualTransportFee) < 0
    ) {
      return res.status(400).json({
        message:
          "Fee months must be between 1 and 12, and fees cannot be negative.",
      });
    }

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
      annualFee: Number(annualFee) || 0,
      annualTransportFee: Number(annualTransportFee) || 0,
      feeMonths: normalizedFeeMonths,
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

    if (req.user.role === "teacher") {
      if (
        !findClass.classTeacher ||
        findClass.classTeacher.toString() !== req.user.id
      ) {
        return res.status(403).json({
          message: "You are not authorized to assign students for this class.",
        });
      }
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

export const getStudentsForRollAssignment = async (req, res) => {
  try {
    const { classId } = req.params;

    const findClass = await Class.findOne({
      _id: classId,
      schoolId: req.user.schoolId,
    });

    if (!findClass) {
      return res.status(404).json({
        message: "Class not found",
      });
    }

    const students = await User.find({
      role: "student",
      classId,
      schoolId: req.user.schoolId,
    })
      .sort({ rollNo: 1, name: 1 })
      .populate("classId", "className section");

    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const assignRollNumbersToClass = async (req, res) => {
  try {
    const { classId, rollAssignments } = req.body;

    if (!classId || !Array.isArray(rollAssignments)) {
      return res.status(400).json({
        message: "Class and roll assignments are required.",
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

    const seenRollNumbers = new Set();
    const updates = [];

    for (const item of rollAssignments) {
      const { studentId, rollNo } = item || {};

      if (!studentId) {
        return res.status(400).json({
          message: "Each student entry must include a student ID.",
        });
      }

      const student = await User.findOne({
        _id: studentId,
        role: "student",
        schoolId: req.user.schoolId,
        classId,
      });

      if (!student) {
        return res.status(404).json({
          message: `Student not found in this class: ${studentId}`,
        });
      }

      const numericRollNo = Number(rollNo);

      if (!Number.isInteger(numericRollNo) || numericRollNo <= 0) {
        return res.status(400).json({
          message: `Invalid roll number for student ${student.name}. Use a positive whole number.`,
        });
      }

      if (seenRollNumbers.has(numericRollNo)) {
        return res.status(400).json({
          message: `Duplicate roll number found: ${numericRollNo}. Each student must have a unique roll number in the class.`,
        });
      }

      seenRollNumbers.add(numericRollNo);
      student.rollNo = numericRollNo;
      updates.push(student.save());
    }

    await Promise.all(updates);

    res.status(200).json({
      message: "Roll numbers assigned successfully for this class.",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getClasses = async (req, res) => {
  try {
    const filter = {
      schoolId: req.user.schoolId,
    };

    if (req.user.role === "teacher" && req.user.isSupervisor !== true) {
      filter.classTeacher = req.user.id;
    }

    const classes = await Class.find(filter).populate(
      "classTeacher",
      "name email",
    );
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
    const { className, section, annualFee, annualTransportFee, feeMonths } =
      req.body;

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
    findClass.annualFee = Number(annualFee) || 0;
    findClass.annualTransportFee = Number(annualTransportFee) || 0;
    findClass.feeMonths =
      Number(feeMonths) >= 1 && Number(feeMonths) <= 12
        ? Number(feeMonths)
        : 10;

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
