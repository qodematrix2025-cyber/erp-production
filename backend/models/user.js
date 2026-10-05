import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      unique: true,
      required: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["superAdmin", "admin", "teacher", "student", "parent"],
      required: true,
    },

    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
      default: null,
    },

    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
    },

    fatherName: {
      type: String,
      default: "",
    },

    motherName: {
      type: String,
      default: "",
    },

    fatherPhone: {
      type: String,
      default: "",
    },

    motherPhone: {
      type: String,
      default: "",
    },

    fatherEmail: {
      type: String,
      default: "",
      lowercase: true,
    },

    motherEmail: {
      type: String,
      default: "",
      lowercase: true,
    },

    dob: {
      type: Date,
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      default: "Male",
    },

    phone: {
      type: String,
      default: "",
    },

    aadhaarNumber: {
      type: String,
      default: "",
    },

    rollNo: {
      type: Number,
      default: null,
    },

    studentUniqueId: {
      type: String,
      unique: true,
      sparse: true,
      default: undefined,
    },

    address: {
      type: String,
      default: "",
    },

    totalFee: {
      type: Number,
      default: 0,
    },

    transportFee: {
      type: Number,
      default: 0,
      min: 0,
    },

    feePaid: {
      type: Number,
      default: 0,
    },

    feeConcession: {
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

    monthlyFee: {
      type: Number,
      default: 0,
      min: 0,
    },

    studentImage: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isSupervisor: {
      type: Boolean,
      default: false,
    },
  },

  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

export default User;
