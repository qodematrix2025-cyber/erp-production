import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/user.js";
import School from "../models/school.js";
import Class from "../models/class.js";
import Subject from "../models/subject.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("MONGO_URI not set in environment (.env).");
  process.exit(1);
}

const run = async () => {
  try {
    await mongoose.connect(MONGO_URI, { dbName: process.env.DB_NAME });
    console.log("Connected to MongoDB for seeding test data.");

    // Get first school (should be Qodematrix based on super admin dashboard)
    let school = await School.findOne().sort({ createdAt: 1 });

    if (!school) {
      console.log("No schools found. Creating a test school...");
      school = await School.create({
        schoolName: "Qodematrix",
        address: "123 Main St",
        city: "Test City",
        state: "Test State",
        pin: "123456",
        phone: "9876543210",
        email: "school@test.com",
        isActive: true,
      });
      console.log("Created school:", school._id, school.schoolName);
    } else {
      console.log("Found school:", school._id, school.schoolName);
    }

    // Create test admin
    const adminEmail = "admin@test.com".toLowerCase();
    let admin = await User.findOne({ email: adminEmail, role: "admin" });

    if (!admin) {
      console.log("Creating test admin...");
      const hashedPassword = await bcrypt.hash("Admin@123", 10);
      admin = await User.create({
        name: "Test Admin",
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
        schoolId: school._id,
      });
      console.log("✓ Created admin:", admin.email);
    } else {
      console.log("Admin already exists");
    }

    // Create test classes
    const classesData = [
      { name: "Class A", section: "A", studentCapacity: 40 },
      { name: "Class B", section: "B", studentCapacity: 40 },
      { name: "Class C", section: "C", studentCapacity: 35 },
    ];

    const createdClasses = [];
    for (const classData of classesData) {
      let cls = await Class.findOne({
        className: classData.name,
        schoolId: school._id,
      });

      if (!cls) {
        cls = await Class.create({
          className: classData.name,
          section: classData.section,
          studentCapacity: classData.studentCapacity,
          schoolId: school._id,
        });
        console.log("✓ Created class:", classData.name);
      }
      createdClasses.push(cls);
    }

    // Create test teachers
    const teachersData = [
      { name: "Mr. John Teacher", email: "john.teacher@test.com" },
      { name: "Ms. Jane Teacher", email: "jane.teacher@test.com" },
      { name: "Mr. Mike Teacher", email: "mike.teacher@test.com" },
    ];

    for (const teacherData of teachersData) {
      const email = teacherData.email.toLowerCase();
      let teacher = await User.findOne({ email, role: "teacher" });

      if (!teacher) {
        const hashedPassword = await bcrypt.hash("Teacher@123", 10);
        teacher = await User.create({
          name: teacherData.name,
          email,
          password: hashedPassword,
          role: "teacher",
          schoolId: school._id,
        });
        console.log("✓ Created teacher:", email);
      }
    }

    // Create test students
    const studentCount = 45;
    let existingStudents = await User.countDocuments({
      role: "student",
      schoolId: school._id,
    });

    if (existingStudents === 0) {
      console.log("Creating test students...");
      const students = [];
      for (let i = 1; i <= studentCount; i++) {
        const classId =
          createdClasses[Math.floor((i - 1) % createdClasses.length)]._id;
        const studentEmail = `student${i}@test.com`.toLowerCase();

        const hashedPassword = await bcrypt.hash(`Student${i}@123`, 10);
        students.push({
          name: `Student ${i}`,
          email: studentEmail,
          password: hashedPassword,
          role: "student",
          schoolId: school._id,
          classId,
          rollNo: i,
        });
      }

      const createdStudents = await User.insertMany(students);
      console.log(`✓ Created ${createdStudents.length} test students`);
    } else {
      console.log(`Students already exist: ${existingStudents}`);
    }

    // Create test parents
    const parentCount = 20;
    let existingParents = await User.countDocuments({
      role: "parent",
      schoolId: school._id,
    });

    if (existingParents === 0) {
      console.log("Creating test parents...");
      const parents = [];
      for (let i = 1; i <= parentCount; i++) {
        const parentEmail = `parent${i}@test.com`.toLowerCase();
        const hashedPassword = await bcrypt.hash(`Parent${i}@123`, 10);
        parents.push({
          name: `Parent ${i}`,
          email: parentEmail,
          password: hashedPassword,
          role: "parent",
          schoolId: school._id,
        });
      }

      const createdParents = await User.insertMany(parents);
      console.log(`✓ Created ${createdParents.length} test parents`);
    } else {
      console.log(`Parents already exist: ${existingParents}`);
    }

    console.log("\n✓ Test data seeding completed successfully!");

    // Summary
    const stats = await Promise.all([
      User.countDocuments({ role: "student", schoolId: school._id }),
      User.countDocuments({ role: "teacher", schoolId: school._id }),
      User.countDocuments({ role: "parent", schoolId: school._id }),
      Class.countDocuments({ schoolId: school._id }),
    ]);

    console.log("\nDatabase Summary:");
    console.log("- Students:", stats[0]);
    console.log("- Teachers:", stats[1]);
    console.log("- Parents:", stats[2]);
    console.log("- Classes:", stats[3]);

    process.exit(0);
  } catch (err) {
    console.error("Error:", err.message);
    process.exit(1);
  }
};

run();
