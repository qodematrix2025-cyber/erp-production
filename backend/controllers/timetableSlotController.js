import TimetableSlot from "../models/timetableSlot.js";
import Class from "../models/class.js";

export const createTimeSlot = async (req, res) => {
  try {
    const { classId, slotName, startTime, endTime, type } = req.body;

    const findClass = await Class.findOne({
      _id: classId,
      schoolId: req.user.schoolId,
    });

    if (!findClass) {
      return res.status(404).json({
        message: "Class not found",
      });
    }

    if (startTime >= endTime) {
      return res.status(400).json({
        message: "End time must be later than start time",
      });
    }

    const existingSlots = await TimetableSlot.find({
      classId,
      schoolId: req.user.schoolId,
    });

    const conflict = existingSlots.find((slot) => {
      return startTime < slot.endTime && endTime > slot.startTime;
    });

    if (conflict) {
      return res.status(400).json({
        message: "Time slot overlaps with an existing slot",
      });
    }

    const slot = await TimetableSlot.create({
      classId,
      schoolId: req.user.schoolId,
      slotName,
      startTime,
      endTime,
      type,
    });

    res.status(201).json({
      message: "Time slot created successfully",
      slot,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getTimeSlots = async (req, res) => {
  try {
    const { classId } = req.query;

    const filter = {
      schoolId: req.user.schoolId,
    };

    if (classId) {
      filter.classId = classId;
    }

    const slots = await TimetableSlot.find(filter)
      .populate("classId", "className section")
      .sort({
        startTime: 1,
      });

    res.status(200).json({
      message: "Time slots fetched successfully",
      slots,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteTimeSlot = async (req, res) => {
  try {
    const { id } = req.params;

    const slot = await TimetableSlot.findOne({
      _id: id,
      schoolId: req.user.schoolId,
    });

    if (!slot) {
      return res.status(404).json({
        message: "Time slot not found",
      });
    }

    await slot.deleteOne();

    res.status(200).json({
      message: "Time slot deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateTimeSlot = async (req, res) => {
  try {
    const { id } = req.params;

    const { slotName, startTime, endTime, type } = req.body;

    const slot = await TimetableSlot.findOne({
      _id: id,
      schoolId: req.user.schoolId,
    });

    if (!slot) {
      return res.status(404).json({
        message: "Time slot not found",
      });
    }

    if (startTime >= endTime) {
      return res.status(400).json({
        message: "End time must be later than start time",
      });
    }

    slot.slotName = slotName;
    slot.startTime = startTime;
    slot.endTime = endTime;
    slot.type = type;

    await slot.save();

    res.status(200).json({
      message: "Time slot updated successfully",
      slot,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const generateDefaultSlots = async (req, res) => {
  try {
    const { classId } = req.body;

    const existingSlots = await TimetableSlot.find({
      classId,
      schoolId: req.user.schoolId,
    });

    if (existingSlots.length > 0) {
      return res.status(400).json({
        message: "Default slots already exist for this class",
      });
    }

    const slots = [
      {
        slotName: "Assembly",
        type: "assembly",
        startTime: "08:30",
        endTime: "09:00",
      },
      {
        slotName: "Period 1",
        type: "period",
        startTime: "09:00",
        endTime: "09:45",
      },
      {
        slotName: "Period 2",
        type: "period",
        startTime: "09:45",
        endTime: "10:30",
      },
      {
        slotName: "Period 3",
        type: "period",
        startTime: "10:30",
        endTime: "11:15",
      },
      {
        slotName: "Period 4",
        type: "period",
        startTime: "11:15",
        endTime: "12:00",
      },
      {
        slotName: "Lunch",
        type: "lunch",
        startTime: "12:00",
        endTime: "13:00",
      },
      {
        slotName: "Period 5",
        type: "period",
        startTime: "13:00",
        endTime: "13:45",
      },
      {
        slotName: "Period 6",
        type: "period",
        startTime: "13:45",
        endTime: "14:30",
      },
    ];

    const data = slots.map((slot) => ({
      ...slot,
      classId,
      schoolId: req.user.schoolId,
    }));

    await TimetableSlot.insertMany(data);

    res.status(201).json({
      message: "Default time slots generated successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
