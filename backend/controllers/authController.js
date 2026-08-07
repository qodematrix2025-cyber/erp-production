import User from "../models/user.js";
import bcrypt, { hashSync } from "bcryptjs";
import jwt from "jsonwebtoken";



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
    const user = await User.findOne({ email });
console.log("Email received:", email);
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
    const { name, email, password } = req.body;

    // check existing teacher
    const existingTeacher = await User.findOne({ email });

    if (existingTeacher) {
      return res.status(400).json({
        message: "Teacher already exists",
      });
    }

    //  Hashed password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create teacher
    const teacher = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "teacher",
      schoolId: req.user.schoolId,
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
    const { name, email, password } = req.body;

    // check existing student
    const existingStudent = await User.findOne({ email });

    if (existingStudent) {
      return res.status(400).json({
        message: "Student already exists",
      });
    }

    // Hashed password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create student
    const student = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "student",
      schoolId: req.user.schoolId,
    });

    res.status(201).json({
      message: "Student created successfully",
      student,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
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
    });

    res.status(200).json(teachers);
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
      classId: { $ne: null }, // Only students assigned to a class
    }).populate("classId", "className section");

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
    const { name, email } = req.body;

    const teacher = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: "teacher",
      },
      {
        name,
        email,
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
    const { name, email } = req.body;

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
