# 🏫 School ERP System (MERN Stack)

A complete Multi-School ERP (Enterprise Resource Planning) System built using the MERN Stack. The project provides separate dashboards and role-based access for Super Admin, Admin, Teacher, Student, and Parent.

---

## 🚀 Features

### 🔐 Authentication & Authorization
- JWT Authentication
- Role-Based Access Control (RBAC)
- Secure Protected Routes

---

## 👨‍💼 Super Admin

- Create Schools
- Manage Schools
- Create School Admins

---

## 🏫 Admin Dashboard

### User Management
- Manage Teachers
- Manage Students
- Manage Parents

### Class Management
- Create Classes
- Edit/Delete Classes
- Assign Students to Classes
- Assign Class Teachers
- Link Parents to Students

### Academic Management
- Manage Subjects
- Create Timetable
- View Attendance Reports
- View Student Results
- View Class Toppers
- Report Cards

### Library Management
- Add/Edit/Delete Books
- Issue Books
- Return Books
- Book History
- Pending Books
- Fine Calculation

### Communication
- Notice Board
- Events

### Leave Management
- View Leave Requests
- Approve / Reject Leaves

### Assignment Management
- Create Assignments
- View Student Submissions

---

## 👨‍🏫 Teacher Dashboard

- View Assigned Subjects
- Mark Attendance
- View Attendance Records
- Add/Edit/Delete Marks
- View Timetable
- View Notices
- Apply Leave
- View Leave Status
- Manage Assignments
- View Events

---

## 👨‍🎓 Student Dashboard

- View Attendance
- View Attendance Report
- View Report Card
- View Subjects
- View Timetable
- View Issued Books
- View Fees
- View Notices
- Apply Leave
- View Leave Status
- View Assignments
- View Events

---

## 👨‍👩‍👦 Parent Dashboard

- View Child Attendance
- View Child Report Card
- View Child Timetable
- View Child Issued Books
- View Child Fees
- View Child Notices
- View Child Leave History
- View Child Assignments
- View Child Events

---

# 🛠 Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router DOM

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt

---

# 📂 Project Structure

```
School ERP
│
├── backend
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── config
│   └── server.js
│
├── frontend
│   ├── src
│   ├── public
│   └── package.json
│
└── README.md
```

---

# 🔑 Roles

- Super Admin
- Admin
- Teacher
- Student
- Parent

---

# 🏗 Architecture

- Multi-School Architecture
- School-based Data Isolation (`schoolId`)
- Class-based Student Management (`classId`)
- Role-Based Authorization
- REST API Architecture
- MVC Folder Structure

---

# 📦 Installation

## Clone Repository

```bash
git clone https://github.com/ro-tech25/school-erp.git
```

---

## Backend

```bash
cd backend
npm install
npm run dev
```

---

## Frontend

```bash
cd frontend
npm install
npm run dev
```

---

# 🔐 Environment Variables

Create a `.env` file inside the **backend** folder.

```env
PORT=5000
MONGO_URI=YOUR_MONGODB_URI
JWT_SECRET=YOUR_SECRET_KEY
```

---

# 📸 Screenshots

Add screenshots of:

- Login
- Admin Dashboard
- Teacher Dashboard
- Student Dashboard
- Parent Dashboard
- Attendance
- Marks
- Library
- Report Card

---

# 🌐 Live Demo

Frontend:

```
Coming Soon
```

Backend API:

```
Coming Soon
```

---

# 👨‍💻 Developed By

**Rohit**

MERN Stack Developer

GitHub:
https://github.com/ro-tech25
