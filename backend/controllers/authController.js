import User from "../models/user.js";
import Class from "../models/class.js";
import School from "../models/school.js";
import bcrypt, { hashSync } from "bcryptjs";
import jwt from "jsonwebtoken";
import { isValidPhoneNumber } from "../utils/phoneValidation.js";
import { calculateFeeSummary } from "../utils/feeCalculation.js";

const getNextRollNumber = async (schoolId) => {
  const latestStudent = await User.findOne({
    role: "student",
    schoolId,
  })
    .sort({ rollNo: -1 })
    .select("rollNo");

  return latestStudent?.rollNo ? latestStudent.rollNo + 1 : 1;
};

const generateStudentUniqueId = async (schoolId) => {
  const school = await School.findByIdAndUpdate(
    schoolId,
    { $inc: { studentIdSequence: 1 } },
    { new: true, projection: { schoolName: 1, studentIdSequence: 1 } },
  );

  if (!school) {
    throw new Error("School not found while generating student ID");
  }

  const prefix = school.schoolName
    .replace(/[^a-zA-Z]/g, "")
    .slice(0, 3)
    .toUpperCase();

  if (prefix.length < 3) {
    throw new Error(
      "School name must contain at least 3 letters to generate student ID",
    );
  }

  return `${prefix}${String(school.studentIdSequence).padStart(4, "0")}`;
};

export const createSuperAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if a super admin already exists
    const existingSuperAdmin = await User.findOne({ role: "superAdmin" });

    if (existingSuperAdmin) {
      return res.status(400).json({
        message: "Super Admin already exists",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const superAdmin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "superAdmin",
    });

    res.status(201).json({
      message: "Super Admin created successfully",
      user: superAdmin,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check user exists
    const user = await User.findOne({
      $or: [
        { email: email?.trim().toLowerCase() },
        { fatherEmail: email?.trim().toLowerCase() },
        { motherEmail: email?.trim().toLowerCase() },
        { studentUniqueId: email?.trim().toUpperCase() },
      ],
    });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    // Generate JWT Token
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        schoolId: user.schoolId,
        isSupervisor: user.role === "teacher" && user.isSupervisor === true,
      },

      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );

    // Send response
    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        email: user.email,
        studentUniqueId: user.studentUniqueId,
        isSupervisor: user.role === "teacher" && user.isSupervisor === true,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("-password")
      .populate("schoolId", "schoolName");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Validation
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Current password and new password are required",
      });
    }

    // Find logged-in user
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Check current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Current password is incorrect",
      });
    }

    // Prevent same password
    if (currentPassword === newPassword) {
      return res.status(400).json({
        message: "New password cannot be the same as current password",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    user.password = hashedPassword;

    await user.save();

    res.status(200).json({
      message: "Password changed successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { userId } = req.params;
    const temporaryPassword = req.body.temporaryPassword?.trim();

    if (!temporaryPassword) {
      return res.status(400).json({
        message: "Temporary password is required",
      });
    }

    // User whose password will be reset
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (req.user.role === "superAdmin") {
      if (user.role !== "admin") {
        return res.status(403).json({
          message: "Super Admin can only reset Admin passwords",
        });
      }
    }

    if (req.user.role === "admin") {
      if (!["teacher", "student", "parent"].includes(user.role)) {
        return res.status(403).json({
          message: "Admin can only reset Teacher, Student and Parent passwords",
        });
      }

      // Same school check
      if (user.schoolId.toString() !== req.user.schoolId.toString()) {
        return res.status(403).json({
          message: "You cannot reset password of another school's user",
        });
      }
    }

    // Hash temporary password
    const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

    user.password = hashedPassword;

    await user.save();

    res.status(200).json({
      message:
        "Password reset successfully. Share the temporary password with the user.",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const createAdmin = async (req, res) => {
  try {
    const { name, email, password, schoolId } = req.body;

    // check existing admin
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "Admin already exists",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin
    const admin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
      schoolId,
    });

    res.status(201).json({
      message: "Admin created succesfully",
      admin,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const createTeacher = async (req, res) => {
  try {
    const { name, email, password, phone, address, aadhaarNumber } = req.body;

    if (!name?.trim() || !email?.trim() || !password?.trim()) {
      return res.status(400).json({
        message: "Name, email, and password are required.",
      });
    }

    if (!req.user?.schoolId) {
      return res.status(400).json({
        message: "Admin school information is missing. Please log in again.",
      });
    }

    if (phone && !isValidPhoneNumber(phone)) {
      return res.status(400).json({
        message: "Teacher mobile number must be exactly 10 digits.",
      });
    }

    if (aadhaarNumber && !/^\d{12}$/.test(aadhaarNumber)) {
      return res.status(400).json({
        message: "Aadhaar number must be exactly 12 digits.",
      });
    }

    // check existing teacher
    const existingTeacher = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingTeacher) {
      return res.status(400).json({
        message: "Teacher already exists",
      });
    }

    //  Hashed password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create teacher
    const teacher = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      role: "teacher",
      schoolId: req.user.schoolId,
      phone: phone || "",
      address: address || "",
      aadhaarNumber: aadhaarNumber || "",
    });

    res.status(201).json({
      message: "Teacher created successfully",
      teacher,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const createStudent = async (req, res) => {
  try {
    let {
      name,
      email,
      password,
      classId,
      fatherName,
      motherName,
      fatherPhone,
      motherPhone,
      fatherEmail,
      motherEmail,
      dob,
      gender,
      phone,
      address,
      aadhaarNumber,
      totalFee,
      transportFee,
      feePaid,
      feeConcession,
      feeMonths,
    } = req.body;

    // Fee values are accepted through the same create-student API shape and stored on the user model.
    // The photo remains supported by the multipart upload middleware so the saved record can carry a studentImage path.
    const studentImage = req.file
      ? `/uploads/students/${req.file.filename}`
      : "";

    if (
      !name?.trim() ||
      !fatherName?.trim() ||
      !motherName?.trim() ||
      !dob ||
      !classId
    ) {
      return res.status(400).json({
        message: "Name, parent names, date of birth, and class are required.",
      });
    }

    if (!isValidPhoneNumber(phone)) {
      return res.status(400).json({
        message: "Phone number must be exactly 10 digits.",
      });
    }

    if (fatherPhone && !isValidPhoneNumber(fatherPhone)) {
      return res
        .status(400)
        .json({ message: "Father mobile number must be exactly 10 digits." });
    }

    if (motherPhone && !isValidPhoneNumber(motherPhone)) {
      return res
        .status(400)
        .json({ message: "Mother mobile number must be exactly 10 digits." });
    }

    if (aadhaarNumber && !/^\d{12}$/.test(aadhaarNumber)) {
      return res.status(400).json({
        message: "Aadhaar number must be exactly 12 digits.",
      });
    }

    let assignedClass = null;

    if (classId) {
      assignedClass = await Class.findOne({
        _id: classId,
        schoolId: req.user.schoolId,
      });

      if (!assignedClass) {
        return res.status(404).json({
          message: "Class not found",
        });
      }
    }

    const requestedFeeMonths = Number(feeMonths);
    const feeSummary = calculateFeeSummary({
      tuitionFee: assignedClass.annualFee,
      transportFee: assignedClass.annualTransportFee,
      concession: feeConcession,
      paid: feePaid,
      months:
        requestedFeeMonths >= 1 && requestedFeeMonths <= 12
          ? requestedFeeMonths
          : assignedClass.feeMonths,
    });

    if (Number(feeConcession) < 0 || feeSummary.feeConcession > feeSummary.totalFee) {
      return res.status(400).json({
        message: "Fee concession must be between 0 and the total fee.",
      });
    }

    if (Number(feePaid) < 0 || Number(feePaid) > feeSummary.payableFee) {
      return res.status(400).json({
        message: "Fee paid must be between 0 and the payable fee.",
      });
    }

    if (req.user.role === "teacher" && req.user.isSupervisor !== true) {
      if (!classId) {
        return res.status(400).json({
          message: "Class is required when teacher creates a student.",
        });
      }

      if (
        !assignedClass.classTeacher ||
        assignedClass.classTeacher.toString() !== req.user.id
      ) {
        return res.status(403).json({
          message: "You can only create students for your own class.",
        });
      }
    }

    const studentUniqueId = await generateStudentUniqueId(req.user.schoolId);
    const loginId = studentUniqueId;
    const loginEmail =
      email?.trim().toLowerCase() ||
      `${studentUniqueId.toLowerCase()}@student.local`;
    const generatedPassword =
      password?.trim() || `${studentUniqueId}@${new Date().getFullYear()}`;

    const existingStudent = await User.findOne({ email: loginEmail });
    if (existingStudent) {
      return res.status(400).json({ message: "Student email already exists" });
    }

    const hashedPassword = await bcrypt.hash(generatedPassword, 10);

    // create student
    const student = await User.create({
      name,
      email: loginEmail,
      password: hashedPassword,
      role: "student",
      schoolId: req.user.schoolId,
      classId: assignedClass ? assignedClass._id : undefined,
      fatherName,
      motherName,
      fatherPhone: fatherPhone || "",
      motherPhone: motherPhone || "",
      fatherEmail: fatherEmail?.trim().toLowerCase() || "",
      motherEmail: motherEmail?.trim().toLowerCase() || "",
      dob,
      gender,
      phone,
      aadhaarNumber: aadhaarNumber || "",
      studentUniqueId,
      address,
      totalFee: feeSummary.totalFee,
      transportFee: Number(assignedClass.annualTransportFee) || 0,
      feePaid: feeSummary.feePaid,
      feeConcession: feeSummary.feeConcession,
      feeMonths: feeSummary.feeMonths,
      monthlyFee: feeSummary.monthlyFee,
      studentImage,
    });

    res.status(201).json({
      message: "Student created successfully",
      student,
      credentials: {
        loginId,
        password: generatedPassword,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const backfillStudentRollNumbers = async (req, res) => {
  try {
    const schools = await User.distinct("schoolId", { role: "student" });

    let updatedCount = 0;

    for (const schoolId of schools) {
      if (!schoolId) continue;

      const students = await User.find({
        role: "student",
        schoolId,
      }).sort({ createdAt: 1, _id: 1 });

      let nextRollNo = 1;

      for (const student of students) {
        if (student.rollNo == null || student.rollNo === "") {
          student.rollNo = nextRollNo;
          await student.save();
          updatedCount += 1;
        }
        nextRollNo = Math.max(nextRollNo, Number(student.rollNo || 0) + 1);
      }
    }

    res.status(200).json({
      message: "Student roll numbers backfilled successfully",
      updatedCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createParent = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingParent = await User.findOne({ email });

    if (existingParent) {
      return res.status(400).json({
        message: "Parent already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const parent = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "parent",
      schoolId: req.user.schoolId,
    });

    res.status(201).json({
      message: "Parent created successfully",
      parent,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getAdmins = async (req, res) => {
  try {
    const admins = await User.find({
      role: "admin",
    }).populate("schoolId", "schoolName");

    res.status(200).json(admins);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getTeachers = async (req, res) => {
  try {
    const teachers = await User.find({
      role: "teacher",
      schoolId: req.user.schoolId,
    }).select("name email role phone address aadhaarNumber isSupervisor");

    res.status(200).json(teachers);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateTeacherSupervisors = async (req, res) => {
  try {
    const { teacherIds } = req.body;

    if (!Array.isArray(teacherIds)) {
      return res.status(400).json({
        message: "teacherIds must be an array.",
      });
    }

    const schoolTeacherFilter = {
      role: "teacher",
      schoolId: req.user.schoolId,
    };

    await User.updateMany(schoolTeacherFilter, { isSupervisor: false });

    if (teacherIds.length > 0) {
      await User.updateMany(
        {
          ...schoolTeacherFilter,
          _id: { $in: teacherIds },
        },
        { isSupervisor: true },
      );
    }

    const teachers = await User.find(schoolTeacherFilter).select(
      "name email role phone address aadhaarNumber isSupervisor",
    );

    res.status(200).json({
      message: "Supervisor assignments updated successfully.",
      teachers,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getStudents = async (req, res) => {
  try {
    const students = await User.find({
      role: "student",
      schoolId: req.user.schoolId,
    }).populate({
      path: "classId",
      select: "className section classTeacher",
      populate: {
        path: "classTeacher",
        select: "name phone",
      },
    });

    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getParents = async (req, res) => {
  try {
    const parents = await User.find({
      role: "parent",
      schoolId: req.user.schoolId,
    });

    res.status(200).json(parents);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteAdmin = async (req, res) => {
  try {
    const admin = await User.findOne({
      _id: req.params.id,
      role: "admin",
    });

    if (!admin) {
      return res.status(404).json({
        message: "Admin not found",
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Admin deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteTeacher = async (req, res) => {
  try {
    const teacher = await User.findOne({
      _id: req.params.id,
      role: "teacher",
    });
    if (!teacher) {
      return res.status(404).json({
        message: "Teacher not found",
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Teacher deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    const student = await User.findOne({
      _id: req.params.id,
      role: "student",
    });
    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Student deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteParent = async (req, res) => {
  try {
    const parent = await User.findOne({
      _id: req.params.id,
      role: "parent",
      schoolId: req.user.schoolId,
    });
    if (!parent) {
      return res.status(404).json({
        message: "Parent not found",
      });
    }
    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Parent deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateAdmin = async (req, res) => {
  try {
    const { name, email, schoolId } = req.body;

    const admin = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: "admin",
      },
      {
        name,
        email,
        schoolId,
      },
      {
        new: true,
      },
    );

    if (!admin) {
      return res.status(404).json({
        message: "Admin not found",
      });
    }

    res.status(200).json({
      message: "Admin updated successfully",
      admin,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateTeacher = async (req, res) => {
  try {
    const { name, email, phone, address, aadhaarNumber } = req.body;

    if (phone && !isValidPhoneNumber(phone)) {
      return res.status(400).json({
        message: "Teacher mobile number must be exactly 10 digits.",
      });
    }

    if (aadhaarNumber && !/^\d{12}$/.test(aadhaarNumber)) {
      return res.status(400).json({
        message: "Aadhaar number must be exactly 12 digits.",
      });
    }

    const teacher = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: "teacher",
      },
      {
        name,
        email,
        phone: phone || "",
        address: address || "",
        aadhaarNumber: aadhaarNumber || "",
      },
      {
        new: true,
      },
    );

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher not found",
      });
    }

    res.status(200).json({
      message: "Teacher updated successfully",
      teacher,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateStudent = async (req, res) => {
  try {
    const { name, email, aadhaarNumber } = req.body;

    if (aadhaarNumber && !/^\d{12}$/.test(aadhaarNumber)) {
      return res.status(400).json({
        message: "Aadhaar number must be exactly 12 digits.",
      });
    }

    const student = await User.findOne({
      _id: req.params.id,
      role: "student",
      schoolId: req.user.schoolId,
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    student.name = name;
    student.email = email;
    student.aadhaarNumber = aadhaarNumber || "";

    await student.save();

    res.status(200).json({
      message: "Student updated successfully",
      student,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateParent = async (req, res) => {
  try {
    const { name, email } = req.body;

    const parent = await User.findOne({
      _id: req.params.id,
      role: "parent",
      schoolId: req.user.schoolId,
    });

    if (!parent) {
      return res.status(404).json({
        message: "Parent not found",
      });
    }

    parent.name = name;
    parent.email = email;

    await parent.save();

    res.status(200).json({
      message: "Parent updated successfully",
      parent,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getStudentsByClass = async (req, res) => {
  try {
    const students = await User.find({
      role: "student",
      classId: req.params.classId,
      schoolId: req.user.schoolId,
    }).populate("classId", "className section");

    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getStudentsForClassAssignment = async (req, res) => {
  try {
    const students = await User.find({
      role: "student",
      schoolId: req.user.schoolId,
    }).populate("classId", "className section");

    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
