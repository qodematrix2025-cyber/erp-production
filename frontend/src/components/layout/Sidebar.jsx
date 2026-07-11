import { Link } from "react-router-dom";

const Sidebar = () => {
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <div className="w-64 bg-indigo-600 text-white p-4">
      <h2 className="text-xl font-bold mb-4">School ERP</h2>

      <ul>
        <li className="mb-2">
          <Link
            to={
              user?.role === "superAdmin"
                ? "/super-admin/dashboard"
                : user?.role === "admin"
                  ? "/admin/dashboard"
                  : user?.role === "teacher"
                    ? "/teacher/dashboard"
                    : user?.role === "parent"
                      ? "/parent/dashboard"
                      : "/student/dashboard"
            }
          >
            Dashboard
          </Link>
        </li>
        {user?.role === "superAdmin" && (
          <>
            <li className="mb-2">
              <Link to="/schools">Schools</Link>
            </li>

            <li className="mb-2">
              <Link to="/admins">Admins</Link>
            </li>
          </>
        )}

        {user?.role === "admin" && (
          <>
            <li className="mb-2">
              <Link to="/teachers">Teachers</Link>
            </li>

            <li className="mb-2">
              <Link to="/students">Students</Link>
            </li>

            <li className="mb-2">
              <Link to="/parents">Parents</Link>
            </li>

            <li className="mb-2">
              <Link to="/classes">Classes</Link>
            </li>

            <li className="mb-2">
              <Link to="/assign-teacher">Assign Teacher</Link>
            </li>

            <li className="mb-2">
              <Link to="/assign-student">Assign Student</Link>
            </li>

            <li className="mb-2">
              <Link to="/link-parent">Link Parent</Link>
            </li>

            <li className="mb-2">
              <Link to="/books">Books</Link>
            </li>

            <li className="mb-2">
              <Link to="/issue-book">Issue Book</Link>
            </li>

            <li className="mb-2">
              <Link to="/issued-books">Pending Books</Link>
            </li>

            <li className="mb-2">
              <Link to="/book-history">Book History</Link>
            </li>

            <li className="mb-2">
              <Link to="/fees">Fees</Link>
            </li>

            <li className="mb-2">
              <Link to="/notices">Notice Board</Link>
            </li>

            <li className="mb-2">
              <Link to="/attendance-report">Attendance Report</Link>
            </li>

            <li className="mb-2">
              <Link to="/teacher-attendance">Teacher Attendance</Link>
            </li>

            <li className="mb-2">
              <Link to="/leaves">Leave Management</Link>
            </li>

            <li className="mb-2">
              <Link to="/time-slots">Time Slots</Link>
            </li>

            <li className="mb-2">
              <Link to="/timetable">Timetable</Link>
            </li>

            <li className="mb-2">
              <Link to="/subjects">Subjects</Link>
            </li>

            <li className="mb-2">
              <Link to="/marks">Marks</Link>
            </li>

            <li className="mb-2">
              <Link to="/result-percentage">Result Percentage</Link>
            </li>

            <li className="mb-2">
              <Link to="/class-topper">Class Topper</Link>
            </li>

            <li className="mb-2">
              <Link to="/report-card">Report Card</Link>
            </li>

            <li className="mb-2">
              <Link to="/assignments">Assignments</Link>
            </li>

            <li className="mb-2">
              <Link to="/events">Events</Link>
            </li>
          </>
        )}

        {user?.role === "student" && (
          <>
            <li className="mb-2">
              <Link to="/student/report-card">My Report Card</Link>
            </li>

            <li className="mb-2">
              <Link to="/student/attendance">My Attendance</Link>
            </li>

            <li className="mb-2">
              <Link to="/student/books">My Issued Books</Link>
            </li>

            <li className="mb-2">
              <Link to="/student/subjects">My Subjects</Link>
            </li>

            <li className="mb-2">
              <Link to="/student/fees">My Fees</Link>
            </li>

            <li className="mb-2">
              <Link to="/student/notices">Notice Board</Link>
            </li>

            <li className="mb-2">
              <Link to="/student/timetable">My Timetable</Link>
            </li>

            <li className="mb-2">
              <Link to="/student/apply-leave">Apply Leave</Link>
            </li>

            <li className="mb-2">
              <Link to="/student/my-leaves">My Leaves</Link>
            </li>

            <li className="mb-2">
              <Link to="/student/assignments">Assignments</Link>
            </li>

            <li className="mb-2">
              <Link to="/student/events">Events</Link>
            </li>
          </>
        )}

        {user?.role === "teacher" && (
          <>
            <li className="mb-2">
              <Link to="/teacher/subjects">My Subjects</Link>
            </li>

            <li className="mb-2">
              <Link to="/teacher/attendance">Attendance</Link>
            </li>

            <li className="mb-2">
              <Link to="/teacher/attendance-records">Attendance Records</Link>
            </li>

            <li className="mb-2">
              <Link to="/teacher/marks">Marks</Link>
            </li>

            <li className="mb-2">
              <Link to="/teacher/notices">Notice Board</Link>
            </li>

            <li className="mb-2">
              <Link to="/teacher/timetable">My Timetable</Link>
            </li>

            <li className="mb-2">
              <Link to="/teacher/apply-leave">Apply Leave</Link>
            </li>

            <li className="mb-2">
              <Link to="/teacher/my-leaves">My Leaves</Link>
            </li>

            <li className="mb-2">
              <Link to="/teacher/assignments">Assignments</Link>
            </li>

            <li className="mb-2">
              <Link to="/teacher/events">Events</Link>
            </li>

            <li className="mb-2">
              <Link to="/teacher-self-attendance">My Attendance</Link>
            </li>
            <li className="mb-2">
              <Link to="/teacher-student-attendance-report">
                Student Attendance Report
              </Link>
            </li>
          </>
        )}

        {user?.role === "parent" && (
          <>
            <li className="mb-2">
              <Link to="/parent/profile">Child Profile</Link>
            </li>

            <li className="mb-2">
              <Link to="/parent/attendance">Child Attendance</Link>
            </li>

            <li className="mb-2">
              <Link to="/parent/report-card">Child Report Card</Link>
            </li>

            <li className="mb-2">
              <Link to="/parent/books">Child Books</Link>
            </li>

            <li className="mb-2">
              <Link to="/parent/fees">Child Fees</Link>
            </li>

            <li className="mb-2">
              <Link to="/parent/notices">Notice Board</Link>
            </li>

            <li className="mb-2">
              <Link to="/parent/timetable">Child Timetable</Link>
            </li>

            <li className="mb-2">
              <Link to="/parent/leaves">Child Leave History</Link>
            </li>

            <li className="mb-2">
              <Link to="/parent/assignments"> Child Assignments</Link>
            </li>
            <li className="mb-2">
              <Link to="/parent/events"> Child Events</Link>
            </li>
          </>
        )}
      </ul>
    </div>
  );
};

export default Sidebar;
