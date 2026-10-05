import mongoose from "mongoose";

const teacherSalarySchema = new mongoose.Schema(
  {
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
      required: true,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
      min: 2000,
    },
    basicSalary: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    allowance: {
      type: Number,
      min: 0,
      default: 0,
    },
    deduction: {
      type: Number,
      min: 0,
      default: 0,
    },
    finalSalary: {
      type: Number,
      min: 0,
      default: 0,
    },
    status: {
      type: String,
      enum: ["pending", "paid", "partially-paid"],
      default: "pending",
    },
    paidAt: Date,
    paymentMethod: {
      type: String,
      default: "",
    },
    remarks: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

teacherSalarySchema.index(
  { teacherId: 1, schoolId: 1, month: 1, year: 1 },
  { unique: true },
);

export default mongoose.model("TeacherSalary", teacherSalarySchema);
