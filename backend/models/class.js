import mongoose from "mongoose";

const classSchema = new mongoose.Schema(
  {
    className: {
      type: String,
      required: true,
    },

    section: {
      type: String,
      required: true,
    },

    annualFee: {
      type: Number,
      default: 0,
      min: 0,
    },

    annualTransportFee: {
      type: Number,
      default: 0,
      min: 0,
    },

    feeMonths: {
      type: Number,
      min: 1,
      max: 12,
      default: 10,
    },

    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
      required: true,
    },

    classTeacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },

  {
    timestamps: true,
  },
);

const Class = mongoose.model("Class", classSchema);

export default Class;
