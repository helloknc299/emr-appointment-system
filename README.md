🏥 EMR Appointment Management System

A full-stack appointment management module for an Electronic Medical Records (EMR) system, built using React, Python (Flask), and designed to simulate a GraphQL-based cloud backend.

🚀 Live Application

Frontend:
https://emr-appointment-system-self.vercel.app/

Backend API:
https://emr-appointment-system.onrender.com

GitHub Repository:
https://github.com/helloknc299/emr-appointment-system

🧩 Project Structure
emr-appointment-system/
│
├── frontend/
│   └── src/
│       └── EMR_Frontend__Assignment.jsx   ← Main frontend implementation
│
└── backend/
    └── appointment_service.py             ← Backend business logic

🧠 Backend Architecture & Data Consistency

Although this demo uses REST endpoints for simplicity, the backend is designed as if it were part of a GraphQL/AppSync architecture:

🧬 GraphQL-Style Query Design (Conceptual)

The frontend’s getAppointments() function represents the following conceptual GraphQL query:

query GetAppointments($date: String, $status: String, $doctorName: String) {
  getAppointments(date: $date, status: $status, doctorName: $doctorName) {
    id
    patientName
    date
    time
    duration
    doctorName
    status
    mode
  }
}


In a production system:

The query would be handled by AWS AppSync

Resolved via Lambda

Persisted in Aurora PostgreSQL

This demo mimics the same logic flow.

🔒 Data Consistency Strategy

The backend (appointment_service.py) enforces data consistency using the following mechanisms:

1. Validation Layer

All mutations validate:

required fields

date/time format

duration correctness

2. Conflict Detection

Before inserting or updating appointments:

if new_start < existing_end and existing_start < new_end:
    conflict detected


This prevents overlapping appointments for the same doctor on the same date.

3. Transactional Integrity (Conceptual)

In a real production deployment this logic would be wrapped in:

SQL transactions (BEGIN, COMMIT, ROLLBACK)

Unique constraints on (doctor, date, time)

Row-level locking (SELECT ... FOR UPDATE)

Idempotency keys to prevent duplicate submissions

These strategies are fully documented inside appointment_service.py.

🧪 Features Implemented

Create appointment

Detect scheduling conflicts

Update appointment status

Delete appointments

Date-based filtering

Doctor-based filtering

Live UI updates

Calendar navigation

Responsive modern UI

🛠️ Technologies Used

Frontend: React, Tailwind CSS, Lucide Icons

Backend: Python, Flask

Hosting:

Frontend → Vercel

Backend → Render

📝 Notes

The backend is hosted on Render’s free tier and may take up to 30 seconds to wake up on the first request after inactivity.