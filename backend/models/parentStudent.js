import mongoose from "mongoose";

const parentStudentSchema = new mongoose.Schema(
  {
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    relation: {
      type: String,
      enum: ["father", "mother", "guardian"],
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const ParentStudent = mongoose.model("ParentStudent", parentStudentSchema);

export default ParentStudent;
