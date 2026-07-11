import Leave from "../models/leave.js";
import ParentStudent from "../models/parentStudent.js";

export const applyLeave = async (req, res) => {
  try {
    const { leaveType, reason, fromDate, toDate } = req.body;

    if (new Date(fromDate) > new Date(toDate)) {
      return res.status(400).json({
        message: "From date cannot be after To date",
      });
    }

    // create leave request
    const leave = await Leave.create({
      userId: req.user.id,
      schoolId: req.user.schoolId,
      role: req.user.role,
      leaveType,
      reason,
      fromDate,
      toDate,
    });

    res.status(201).json({
      message: "Leave applied successfully",
      leave,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getMyLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({
      userId: req.user.id,
      schoolId: req.user.schoolId,
    }).populate("userId", "name email role");

    res.status(200).json({
      message: "Leave fetched successfully",
      leaves,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getAllLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({
      schoolId: req.user.schoolId,
    }).populate("userId", "name email role");
    res.status(200).json({
      message: "All leaves fetched successfully",
      leaves,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const approveLeave = async (req, res) => {
  try {
    const { leaveId } = req.params;

    const leave = await Leave.findOne({
      _id: leaveId,
      schoolId: req.user.schoolId,
    });

    if (!leave) {
      return res.status(404).json({
        message: "Leave not found",
      });
    }

    if (leave.status !== "pending") {
      return res.status(400).json({
        message: "Leave already processed",
      });
    }

    leave.status = "approved";
    leave.reviewedBy = req.user.id;
    await leave.save();

    res.status(200).json({
      message: "Leave approved successfully",
      leave,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const rejectLeave = async (req, res) => {
  try {
    const { leaveId } = req.params;

    const leave = await Leave.findOne({
      _id: leaveId,
      schoolId: req.user.schoolId,
    });

    if (!leave) {
      return res.status(404).json({
        message: "Leave not found",
      });
    }

    if (leave.status !== "pending") {
      return res.status(400).json({
        message: "Leave already processed",
      });
    }

    leave.status = "rejected";
    leave.reviewedBy = req.user.id;

    await leave.save();

    res.status(200).json({
      message: "Leave rejected successfully",
      leave,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getChildLeaves = async (req, res) => {
  try {
    const parentStudent = await ParentStudent.findOne({
      parentId: req.user.id,
    });

    if (!parentStudent) {
      return res.status(404).json({
        message: "No student linked to this parent",
      });
    }

    const leaves = await Leave.find({
      userId: parentStudent.studentId,
      schoolId: req.user.schoolId,
    }).populate("userId", "name");

    res.status(200).json({
      message: "Child leave history fetched successfully",
      leaves,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
