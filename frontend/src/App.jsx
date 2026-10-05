import { BrowserRouter, Routes, Route } from "react-router-dom";
import { NotificationProvider } from "./components/layout/NotificationProvider";

import Login from "./pages/login";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import ParentDashboard from "./pages/ParentDashboard";
import ProtectedRoute from "./components/routes/ProtectedRoute";
import Schools from "./pages/Schools";
import Admins from "./pages/Admins";
import Teachers from "./pages/Teachers";
import Supervisors from "./pages/Supervisors";
import Students from "./pages/Students";
import Parents from "./pages/Parents";
import Classes from "./pages/Classes";
import AssignTeacher from "./pages/AssignTeacher";
import AssignStudent from "./pages/AssignStudent";
import AssignRollNo from "./pages/AssignRollNo";
import Books from "./pages/Books";
import IssueBook from "./pages/IssueBook";
import IssuedBooks from "./pages/IssuedBooks";
import AttendanceReport from "./pages/AttendanceReport";
import Subjects from "./pages/Subjects";
import Marks from "./pages/Marks";
import ResultPercentage from "./pages/ResultPercentage";
import ClassTopper from "./pages/ClassTopper";
import ReportCard from "./pages/ReportCard";
import MyReportCard from "./pages/MyReportCard";
import MyAttendance from "./pages/MyAttendance";
import MyIssuedBooks from "./pages/MyIssuedBooks";
import MySubjects from "./pages/MySubjects";
import TeacherSubjects from "./pages/TeacherSubjects";
import TeacherAttendance from "./pages/TeacherAttendance";
import TeacherAttendanceRecords from "./pages/TeacherAttendanceRecords";
import TeacherMarks from "./pages/TeacherMarks";
import ParentProfile from "./pages/ParentProfile";
import ParentAttendance from "./pages/ParentAttendance";
import ParentReportCard from "./pages/ParentReportCard";
import ParentBooks from "./pages/ParentBooks";
import ParentFees from "./pages/ParentFees";
import LinkParent from "./pages/LinkParent";
import BookHistory from "./pages/BookHistory";
import Fees from "./pages/Fees";
import StudentFees from "./pages/StudentFees";
import Notices from "./pages/Notices";
import TeacherNotices from "./pages/TeacherNotices";
import StudentNotices from "./pages/StudentNotices";
import ParentNotices from "./pages/ParentNotices";
import Timetable from "./pages/Timetable";
import TeacherTimetable from "./pages/TeacherTimetable";
import StudentTimetable from "./pages/StudentTimetable";
import ParentTimetable from "./pages/ParentTimetable";
import Leaves from "./pages/Leaves";
import ApplyLeave from "./pages/ApplyLeave";
import MyLeaves from "./pages/MyLeaves";
import ChildLeaves from "./pages/ChildLeaves";
import TimeSlots from "./pages/TimeSlots";
import Assignment from "./pages/Assignment";
import TeacherAssignment from "./pages/TeacherAssignment";
import StudentAssignment from "./pages/StudentAssignment";
import TeacherSubmissions from "./pages/TeacherSubmissions";
import AssignmentSubmissions from "./pages/AssignmentSubmissions";
import ParentAssignment from "./pages/ParentAssignment";
import Events from "./pages/Events";
import TeacherEvents from "./pages/TeacherEvents";
import StudentEvents from "./pages/StudentEvents";
import ParentEvents from "./pages/ParentEvents";
import TeacherSelfAttendance from "./pages/TeacherSelfAttendance";
import TeacherAttendanceAdmin from "./pages/TeacherAttendanceAdmin";
import TeacherStudentAttendanceReport from "./pages/TeacherStudentAttendanceReport";
import TeacherAddStudent from "./pages/TeacherAddStudent";
import Profile from "./pages/Profile";
import TeacherSalaries from "./pages/TeacherSalaries";
import MyTeacherSalary from "./pages/MyTeacherSalary";

function App() {
  return (
    <NotificationProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />

          <Route
            path="/super-admin/dashboard"
            element={
              <ProtectedRoute role="superAdmin">
                <SuperAdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute role="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/dashboard"
            element={
              <ProtectedRoute role="teacher">
                <TeacherDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/supervisor/dashboard"
            element={
              <ProtectedRoute role="supervisor">
                <TeacherDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/parent/dashboard"
            element={
              <ProtectedRoute role="parent">
                <ParentDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/schools"
            element={
              <ProtectedRoute role="superAdmin">
                <Schools />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admins"
            element={
              <ProtectedRoute role="superAdmin">
                <Admins />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teachers"
            element={
              <ProtectedRoute role="admin">
                <Teachers />
              </ProtectedRoute>
            }
          />

          <Route
            path="/supervisors"
            element={
              <ProtectedRoute role="admin">
                <Supervisors />
              </ProtectedRoute>
            }
          />

          <Route
            path="/students"
            element={
              <ProtectedRoute role="admin">
                <Students />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student-admission"
            element={
              <ProtectedRoute role={["admin", "supervisor"]}>
                <Students />
              </ProtectedRoute>
            }
          />

          <Route
            path="/parents"
            element={
              <ProtectedRoute role="admin">
                <Parents />
              </ProtectedRoute>
            }
          />

          <Route
            path="/classes"
            element={
              <ProtectedRoute role="admin">
                <Classes />
              </ProtectedRoute>
            }
          />

          <Route
            path="/assign-teacher"
            element={
              <ProtectedRoute role="admin">
                <AssignTeacher />
              </ProtectedRoute>
            }
          />

          <Route
            path="/assign-student"
            element={
              <ProtectedRoute role="admin">
                <AssignStudent />
              </ProtectedRoute>
            }
          />

          <Route
            path="/assign-roll-no"
            element={
              <ProtectedRoute role="admin">
                <AssignRollNo />
              </ProtectedRoute>
            }
          />

          <Route
            path="/books"
            element={
              <ProtectedRoute role="admin">
                <Books />
              </ProtectedRoute>
            }
          />

          <Route
            path="/issue-book"
            element={
              <ProtectedRoute role="admin">
                <IssueBook />
              </ProtectedRoute>
            }
          />

          <Route
            path="/issued-books"
            element={
              <ProtectedRoute role="admin">
                <IssuedBooks />
              </ProtectedRoute>
            }
          />

          <Route
            path="/attendance-report"
            element={
              <ProtectedRoute role="admin">
                <AttendanceReport />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher-salaries"
            element={
              <ProtectedRoute role="admin">
                <TeacherSalaries />
              </ProtectedRoute>
            }
          />

          <Route
            path="/subjects"
            element={
              <ProtectedRoute role="admin">
                <Subjects />
              </ProtectedRoute>
            }
          />

          <Route
            path="/marks"
            element={
              <ProtectedRoute role="admin">
                <Marks />
              </ProtectedRoute>
            }
          />

          <Route
            path="/result-percentage"
            element={
              <ProtectedRoute role="admin">
                <ResultPercentage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/class-topper"
            element={
              <ProtectedRoute role="admin">
                <ClassTopper />
              </ProtectedRoute>
            }
          />

          <Route
            path="/report-card"
            element={
              <ProtectedRoute role="admin">
                <ReportCard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/report-card"
            element={
              <ProtectedRoute role="student">
                <MyReportCard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/attendance"
            element={
              <ProtectedRoute role="student">
                <MyAttendance />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/books"
            element={
              <ProtectedRoute role="student">
                <MyIssuedBooks />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/subjects"
            element={
              <ProtectedRoute role="student">
                <MySubjects />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/subjects"
            element={
              <ProtectedRoute role="teacher">
                <TeacherSubjects />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/attendance"
            element={
              <ProtectedRoute role="teacher">
                <TeacherAttendance />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/add-student"
            element={
              <ProtectedRoute role="teacher">
                <TeacherAddStudent />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/assign-student"
            element={
              <ProtectedRoute role="teacher">
                <AssignStudent />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/attendance-records"
            element={
              <ProtectedRoute role="teacher">
                <TeacherAttendanceRecords />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/marks"
            element={
              <ProtectedRoute role="teacher">
                <TeacherMarks />
              </ProtectedRoute>
            }
          />

          <Route
            path="/parent/profile"
            element={
              <ProtectedRoute role="parent">
                <ParentProfile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/parent/attendance"
            element={
              <ProtectedRoute role="parent">
                <ParentAttendance />
              </ProtectedRoute>
            }
          />

          <Route
            path="/parent/report-card"
            element={
              <ProtectedRoute role="parent">
                <ParentReportCard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/parent/books"
            element={
              <ProtectedRoute role="parent">
                <ParentBooks />
              </ProtectedRoute>
            }
          />

          <Route
            path="/parent/fees"
            element={
              <ProtectedRoute role="parent">
                <ParentFees />
              </ProtectedRoute>
            }
          />

          <Route
            path="/link-parent"
            element={
              <ProtectedRoute role="admin">
                <LinkParent />
              </ProtectedRoute>
            }
          />

          <Route
            path="/book-history"
            element={
              <ProtectedRoute role="admin">
                <BookHistory />
              </ProtectedRoute>
            }
          />

          <Route
            path="/fees"
            element={
              <ProtectedRoute role="admin">
                <Fees />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/fees"
            element={
              <ProtectedRoute role="student">
                <StudentFees />
              </ProtectedRoute>
            }
          />

          <Route
            path="/notices"
            element={
              <ProtectedRoute role="admin">
                <Notices />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/notices"
            element={
              <ProtectedRoute role="teacher">
                <TeacherNotices />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/notices"
            element={
              <ProtectedRoute role="student">
                <StudentNotices />
              </ProtectedRoute>
            }
          />

          <Route
            path="/parent/notices"
            element={
              <ProtectedRoute role="parent">
                <ParentNotices />
              </ProtectedRoute>
            }
          />

          <Route
            path="/timetable"
            element={
              <ProtectedRoute role="admin">
                <Timetable />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/timetable"
            element={
              <ProtectedRoute role="teacher">
                <TeacherTimetable />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/timetable"
            element={
              <ProtectedRoute role="student">
                <StudentTimetable />
              </ProtectedRoute>
            }
          />

          <Route
            path="/parent/timetable"
            element={
              <ProtectedRoute role="parent">
                <ParentTimetable />
              </ProtectedRoute>
            }
          />

          <Route
            path="/leaves"
            element={
              <ProtectedRoute role="admin">
                <Leaves />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/apply-leave"
            element={
              <ProtectedRoute role="teacher">
                <ApplyLeave />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/my-leaves"
            element={
              <ProtectedRoute role="teacher">
                <MyLeaves />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/apply-leave"
            element={
              <ProtectedRoute role="student">
                <ApplyLeave />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/my-leaves"
            element={
              <ProtectedRoute role="student">
                <MyLeaves />
              </ProtectedRoute>
            }
          />

          <Route
            path="/parent/leaves"
            element={
              <ProtectedRoute role="parent">
                <ChildLeaves />
              </ProtectedRoute>
            }
          />

          <Route
            path="/time-slots"
            element={
              <ProtectedRoute role="admin">
                <TimeSlots />
              </ProtectedRoute>
            }
          />

          <Route
            path="/assignments"
            element={
              <ProtectedRoute role="admin">
                <Assignment />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/assignments"
            element={
              <ProtectedRoute role="teacher">
                <TeacherAssignment />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/assignments"
            element={
              <ProtectedRoute role="student">
                <StudentAssignment />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher-submissions/:assignmentId"
            element={
              <ProtectedRoute role="teacher">
                <TeacherSubmissions />
              </ProtectedRoute>
            }
          />

          <Route
            path="/assignment-submissions/:assignmentId"
            element={
              <ProtectedRoute role="admin">
                <AssignmentSubmissions />
              </ProtectedRoute>
            }
          />

          <Route
            path="/parent/assignments"
            element={
              <ProtectedRoute role="parent">
                <ParentAssignment />
              </ProtectedRoute>
            }
          />

          <Route
            path="/events"
            element={
              <ProtectedRoute role="admin">
                <Events />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/events"
            element={
              <ProtectedRoute role="teacher">
                <TeacherEvents />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/events"
            element={
              <ProtectedRoute role="student">
                <StudentEvents />
              </ProtectedRoute>
            }
          />

          <Route
            path="/parent/events"
            element={
              <ProtectedRoute role="parent">
                <ParentEvents />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher-self-attendance"
            element={
              <ProtectedRoute role="teacher">
                <TeacherSelfAttendance />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/my-salary"
            element={
              <ProtectedRoute role="teacher">
                <MyTeacherSalary />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher-attendance"
            element={
              <ProtectedRoute role="admin">
                <TeacherAttendanceAdmin />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher-student-attendance-report"
            element={
              <ProtectedRoute role="teacher">
                <TeacherStudentAttendanceReport />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </NotificationProvider>
  );
}

export default App;
