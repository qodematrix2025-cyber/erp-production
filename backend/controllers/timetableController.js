import Timetable from "../models/timetable.js";
import TimetableSlot from "../models/timetableSlot.js";
import Class from "../models/class.js";
import Subject from "../models/subject.js";
import User from "../models/user.js";
import ParentStudent from "../models/parentStudent.js";

export const addTimetable = async (req, res) => {
  try {
    const { classId, subjectId, teacherId, day, slotId } = req.body;

    const slot = await TimetableSlot.findOne({
      _id: slotId,
      classId,
      schoolId: req.user.schoolId,
    });

    if (!slot) {
      return res.status(404).json({
        message: "Time slot not found",
      });
    }

    const startTime = slot.startTime;
    const endTime = slot.endTime;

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

    // check teacher exists
    const teacher = await User.findById(teacherId);

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher not found",
      });
    }

    // Check if subject has an assigned teacher
    if (!subject.teacherId) {
      return res.status(400).json({
        message: "No teacher is assigned to this subject",
      });
    }

    // Check if selected teacher matches the assigned teacher
    if (subject.teacherId.toString() !== teacherId) {
      return res.status(400).json({
        message: "Selected teacher is not assigned to this subject",
      });
    }

    // Check class timetable conflict
    const classTimetables = await Timetable.find({
      classId,
      schoolId: req.user.schoolId,
      day,
    });

    const classConflict = classTimetables.find((item) => {
      return startTime < item.endTime && endTime > item.startTime;
    });

    if (classConflict) {
      return res.status(400).json({
        message: "Class already has a timetable during this time.",
      });
    }

    // check teacher conflict
    const teacherTimetables = await Timetable.find({
      teacherId,
      schoolId: req.user.schoolId,
      day,
    });

    const teacherConflict = teacherTimetables.find((item) => {
      return startTime < item.endTime && endTime > item.startTime;
    });

    if (teacherConflict) {
      return res.status(400).json({
        message: "Teacher is already assigned during this time.",
      });
    }

    // Create timetable entry
    const timetable = await Timetable.create({
      classId,
      subjectId,
      teacherId,
      slotId,
      schoolId: req.user.schoolId,
      day,
      startTime,
      endTime,
    });

    res.status(201).json({
      message: "Timetable added successfully",

      timetable,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getClassTimetable = async (req, res) => {
  try {
    const { classId } = req.params;

    const timetable = await Timetable.find({
      classId,
      schoolId: req.user.schoolId,
    })
      .populate("classId", "className section")
      .populate("subjectId", "subjectName")
      .populate("teacherId", "name")
      

    const dayOrder = {
      Monday: 1,
      Tuesday: 2,
      Wednesday: 3,
      Thursday: 4,
      Friday: 5,
      Saturday: 6,
    };

    timetable.sort((a, b) => {
      if (dayOrder[a.day] !== dayOrder[b.day]) {
        return dayOrder[a.day] - dayOrder[b.day];
      }

      return a.startTime.localeCompare(b.startTime);
    });


    res.status(200).json({
      message: "Timetable fetched successfully",
      timetable,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getAllTimetables = async (req, res) => {
  try {
    const timetable = await Timetable.find({
      schoolId: req.user.schoolId,
    })
      .populate("classId", "className section")
      .populate("subjectId", "subjectName")
      .populate("teacherId", "name")
      .sort({
        day: 1,
        startTime: 1,
      });

    res.status(200).json({
      message: "Timetable fetched successfully",
      timetable,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteTimetable = async (req, res) => {
  try {
    const { id } = req.params;

    const timetable = await Timetable.findOne({
      _id: id,
      schoolId: req.user.schoolId,
    });

    if (!timetable) {
      return res.status(404).json({
        message: "Timetable not found",
      });
    }

    await timetable.deleteOne();

    res.status(200).json({
      message: "Timetable deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getTeacherTimetable = async (req, res) => {
  try {
    const timetable = await Timetable.find({
      teacherId: req.user.id,
      schoolId: req.user.schoolId,
    })
      .populate("classId", "className section")
      .populate("subjectId", "subjectName")
      .populate("slotId")
      .sort({
        day: 1,
        startTime: 1,
      });

    // Get all class IDs the teacher teaches
    const classIds = [
      ...new Set(timetable.map((item) => item.classId._id.toString())),
    ];

    // Get slots for those classes
    const slots = await TimetableSlot.find({
      classId: { $in: classIds },
      schoolId: req.user.schoolId,
    }).sort({ startTime: 1 });

    res.status(200).json({
      message: "Teacher timetable fetched successfully",
      timetable,
      slots,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getStudentTimetable = async (req, res) => {
  try {
    const student = await User.findById(req.user.id);

    if (!student || !student.classId) {
      return res.status(404).json({
        message: "Student is not assigned to any class",
      });
    }

    const timetable = await Timetable.find({
      classId: student.classId,
      schoolId: req.user.schoolId,
    })
      .populate("subjectId", "subjectName")
      .populate("teacherId", "name")
      .populate("classId", "className section")
      .populate("slotId")
      .sort({
        day: 1,
        startTime: 1,
      });

    const slots = await TimetableSlot.find({
      classId: student.classId,
      schoolId: req.user.schoolId,
    }).sort({ startTime: 1 });

    res.status(200).json({
      message: "Timetable fetched successfully",
      timetable,
      slots,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getParentTimetable = async (req, res) => {
  try {
    const mapping = await ParentStudent.findOne({
      parentId: req.user.id,
    });

    if (!mapping) {
      return res.status(404).json({
        message: "No child linked",
      });
    }

    const student = await User.findById(mapping.studentId);

    if (!student || !student.classId) {
      return res.status(404).json({
        message: "Child is not assigned to any class",
      });
    }

    const timetable = await Timetable.find({
      classId: student.classId,
      schoolId: req.user.schoolId,
    })
      .populate("subjectId", "subjectName")
      .populate("teacherId", "name")
      .populate("classId", "className section")
      .populate("slotId")
      .sort({
        day: 1,
        startTime: 1,
      });

    const slots = await TimetableSlot.find({
      classId: student.classId,
      schoolId: req.user.schoolId,
    }).sort({ startTime: 1 });

    res.status(200).json({
      message: "Child timetable fetched successfully",
      timetable,
      slots,
      student: {
        name: student.name,
        className: timetable.length ? timetable[0].classId.className : "",
        section: timetable.length ? timetable[0].classId.section : "",
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateTimetable = async (req, res) => {
  try {
    const { id } = req.params;

    const { classId, subjectId, teacherId, day, slotId } = req.body;

    const slot = await TimetableSlot.findById(slotId);

    if (!slot) {
      return res.status(404).json({
        message: "Time slot not found",
      });
    }

    const startTime = slot.startTime;
    const endTime = slot.endTime;

    const timetable = await Timetable.findOne({
      _id: id,
      schoolId: req.user.schoolId,
    });

    if (!timetable) {
      return res.status(404).json({
        message: "Timetable not found",
      });
    }

    // Check class
    const findClass = await Class.findById(classId);

    if (!findClass) {
      return res.status(404).json({
        message: "Class not found",
      });
    }

    // Check subject
    const subject = await Subject.findById(subjectId);

    if (!subject) {
      return res.status(404).json({
        message: "Subject not found",
      });
    }

    // Check teacher
    const teacher = await User.findById(teacherId);

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher not found",
      });
    }

    // Teacher assigned to subject
    if (!subject.teacherId) {
      return res.status(400).json({
        message: "No teacher assigned to this subject",
      });
    }

    if (subject.teacherId.toString() !== teacherId) {
      return res.status(400).json({
        message: "Selected teacher is not assigned to this subject",
      });
    }

    // Class conflict
    const classTimetables = await Timetable.find({
      classId,
      schoolId: req.user.schoolId,
      day,
      _id: { $ne: id },
    });

    const classConflict = classTimetables.find((item) => {
      return startTime < item.endTime && endTime > item.startTime;
    });

    if (classConflict) {
      return res.status(400).json({
        message: "Class already has another timetable during this slot",
      });
    }

    // Teacher conflict
    const teacherTimetables = await Timetable.find({
      teacherId,
      schoolId: req.user.schoolId,
      day,
      _id: { $ne: id },
    });

    const teacherConflict = teacherTimetables.find((item) => {
      return startTime < item.endTime && endTime > item.startTime;
    });

    if (teacherConflict) {
      return res.status(400).json({
        message: "Teacher already has another timetable during this slot",
      });
    }

    timetable.classId = classId;
    timetable.subjectId = subjectId;
    timetable.teacherId = teacherId;
    timetable.day = day;
    timetable.startTime = startTime;
    timetable.endTime = endTime;

    await timetable.save();

    res.status(200).json({
      message: "Timetable updated successfully",
      timetable,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
