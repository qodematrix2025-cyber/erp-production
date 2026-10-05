import Fees from "../models/fees.js";
import User from "../models/user.js";
import Class from "../models/class.js";
import ParentStudent from "../models/parentStudent.js";
import { calculateFeeSummary } from "../utils/feeCalculation.js";

export const addFees = async (req, res) => {
  try {
    const { classId, feeMonth, amount, dueDate, status } = req.body;

    // Validation
    if (!classId || !feeMonth || !dueDate) {
      return res.status(400).json({
        message: "Class, fee month, and due date are required",
      });
    }

    // check class exists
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
    });

    if (students.length === 0) {
      return res.status(404).json({
        message: "No students found in this class",
      });
    }

    let feesCreated = 0;
    let feesSkipped = 0;

    for (const student of students) {
      const existingFee = await Fees.findOne({
        studentId: student._id,
        feeMonth,
        schoolId: req.user.schoolId,
      });

      if (existingFee) {
        feesSkipped++;
        continue;
      }

      const studentFee = calculateFeeSummary({
        tuitionFee: Math.max(
          0,
          Number(student.totalFee || 0) - Number(student.transportFee || 0),
        ),
        transportFee: student.transportFee,
        concession: student.feeConcession,
        paid: student.feePaid,
        months: student.feeMonths || findClass.feeMonths,
      });
      const feeAmount = Number(amount) > 0 ? Number(amount) : studentFee.monthlyFee;

      if (feeAmount <= 0) {
        continue;
      }

      await Fees.create({
        studentId: student._id,
        classId,
        schoolId: req.user.schoolId,
        feeMonth,
        amount: feeAmount,
        dueDate,
        status,
        paymentDate: status === "paid" ? new Date() : null,
      });
      feesCreated++;
    }

    if (feesCreated === 0 && feesSkipped > 0) {
      return res.status(400).json({
        message: `Fee records for ${feeMonth} already exist for all students in this class.`,
      });
    }

    return res.status(201).json({
      message: `Successfully created ${feesCreated} fee ${feesCreated === 1 ? "entry" : "entries"} for ${feeMonth}.${feesSkipped > 0 ? ` ${feesSkipped} ${feesSkipped === 1 ? "record" : "records"} already exist and were skipped.` : ""}`,
      createdCount: feesCreated,
      skippedCount: feesSkipped,
    });
  } catch (error) {
    res.status(500).json({
      message: `Server error: ${error.message}`,
    });
  }
};

export const getStudentFees = async (req, res) => {
  try {
    const { studentId } = req.params;

    // get fees record

    const fees = await Fees.find({
      studentId,
    })

      .populate("studentId", "name")
      .populate("classId", "className section")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Fees fetched successfully",
      fees,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getStudentFeesReport = async (req, res) => {
  try {
    const { studentId } = req.params;

    // get all student fees
    const feesRecords = await Fees.find({
      studentId,
    })

      .populate("studentId", "name");

    // total fees
    let totalFees = 0;

    // paid fees
    let paidFees = 0;

    // loop through fees records
    feesRecords.forEach((item) => {
      // add total amount
      totalFees += item.amount;

      // if fees paid
      if (item.status === "paid") {
        paidFees += item.amount;
      }
    });

    // remaining fees
    const pendingFees = totalFees - paidFees;

    // final payment status
    let paymentStatus = "";

    if (pendingFees === 0) {
      paymentStatus = "Fully Paid";
    } else if (paidFees === 0) {
      paymentStatus = "Unpaid";
    } else {
      paymentStatus = "Partially Paid";
    }

    res.status(200).json({
      student: feesRecords[0]?.studentId.name,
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

export const getAllFees = async (req, res) => {
  try {
    const fees = await Fees.find({
      schoolId: req.user.schoolId,
    })
      .populate("studentId", "name email")
      .populate("classId", "className section")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "All fees fetched successfully",
      fees,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getMyFees = async (req, res) => {
  try {
    const fees = await Fees.find({
      studentId: req.user.id,
      schoolId: req.user.schoolId,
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
      message: "My fees fetched successfully",

      totalFees,
      paidFees,
      pendingFees,
      paymentStatus,

      fees,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateFeeStatus = async (req, res) => {
  try {
    const { feeId } = req.params;
    const { status } = req.body;

    if (!["paid", "unpaid"].includes(status)) {
      return res.status(400).json({
        message: "Invalid status",
      });
    }

    const fee = await Fees.findById(feeId);

    if (!fee) {
      return res.status(404).json({
        message: "Fee record not found",
      });
    }

    if (fee.status === "paid") {
      return res.status(400).json({
        message: "Fee already paid",
      });
    }

    fee.status = status;

    if (status === "paid") {
      fee.paymentDate = new Date();
    } else {
      fee.paymentDate = null;
    }

    await fee.save();

    res.status(200).json({
      message: "Fee status updated successfully",
      fee,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const payMyFees = async (req, res) => {
  try {
    const { feeId } = req.params;

    const fee = await Fees.findOne({
      _id: feeId,
      studentId: req.user.id,
      schoolId: req.user.schoolId,
    });

    if (!fee) {
      return res.status(404).json({
        message: "Fee record not found",
      });
    }

    if (fee.status === "paid") {
      return res.status(400).json({
        message: "Fee already paid",
      });
    }

    fee.status = "paid";
    fee.paymentDate = new Date();

    await fee.save();

    res.status(200).json({
      message: "Payment successful",
      fee,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const payChildFees = async (req, res) => {
  try {
    const { feeId } = req.params;

    const parentStudent = await ParentStudent.findOne({
      parentId: req.user.id,
    });

    if (!parentStudent) {
      return res.status(404).json({
        message: "No child linked to this parent",
      });
    }

    const fee = await Fees.findOne({
      _id: feeId,
      studentId: parentStudent.studentId,
      schoolId: req.user.schoolId,
    });

    if (!fee) {
      return res.status(404).json({
        message: "Fee record not found",
      });
    }

    if (fee.status === "paid") {
      return res.status(400).json({
        message: "Fee already paid",
      });
    }

    fee.status = "paid";
    fee.paymentDate = new Date();

    await fee.save();

    return res.status(200).json({
      message: "Payment successful",
      fee,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
