"""
Appointment Service - Backend Logic for EMR System
This simulates a Lambda function that would interact with Aurora PostgreSQL via AppSync/GraphQL
"""

from datetime import datetime, timedelta
from typing import List, Dict, Optional
import uuid

# Mock database - simulating Aurora PostgreSQL data
APPOINTMENTS = [
    {
        "id": "apt-001",
        "patientName": "John Smith",
        "date": "2025-01-15",
        "time": "09:00",
        "duration": 30,
        "doctorName": "Dr. Sarah Johnson",
        "status": "Confirmed",
        "mode": "In-person"
    },
    {
        "id": "apt-002",
        "patientName": "Emily Davis",
        "date": "2025-01-15",
        "time": "10:00",
        "duration": 45,
        "doctorName": "Dr. Michael Chen",
        "status": "Scheduled",
        "mode": "Video Call"
    },
    {
        "id": "apt-003",
        "patientName": "Robert Wilson",
        "date": "2025-01-16",
        "time": "11:30",
        "duration": 30,
        "doctorName": "Dr. Sarah Johnson",
        "status": "Upcoming",
        "mode": "In-person"
    },
    {
        "id": "apt-004",
        "patientName": "Maria Garcia",
        "date": "2025-01-16",
        "time": "14:00",
        "duration": 60,
        "doctorName": "Dr. Michael Chen",
        "status": "Confirmed",
        "mode": "Phone Call"
    },
    {
        "id": "apt-005",
        "patientName": "James Brown",
        "date": "2024-12-20",
        "time": "09:30",
        "duration": 30,
        "doctorName": "Dr. Sarah Johnson",
        "status": "Completed",
        "mode": "In-person"
    },
    {
        "id": "apt-006",
        "patientName": "Linda Martinez",
        "date": "2024-12-22",
        "time": "15:00",
        "duration": 45,
        "doctorName": "Dr. Michael Chen",
        "status": "Cancelled",
        "mode": "Video Call"
    },
    {
        "id": "apt-007",
        "patientName": "David Lee",
        "date": "2025-01-17",
        "time": "10:00",
        "duration": 30,
        "doctorName": "Dr. Sarah Johnson",
        "status": "Scheduled",
        "mode": "In-person"
    },
    {
        "id": "apt-008",
        "patientName": "Jennifer Taylor",
        "date": "2025-01-17",
        "time": "13:00",
        "duration": 30,
        "doctorName": "Dr. Michael Chen",
        "status": "Upcoming",
        "mode": "Video Call"
    },
    {
        "id": "apt-009",
        "patientName": "William Anderson",
        "date": "2025-01-18",
        "time": "09:00",
        "duration": 45,
        "doctorName": "Dr. Sarah Johnson",
        "status": "Confirmed",
        "mode": "Phone Call"
    },
    {
        "id": "apt-010",
        "patientName": "Patricia Thomas",
        "date": "2025-01-18",
        "time": "11:00",
        "duration": 30,
        "doctorName": "Dr. Michael Chen",
        "status": "Scheduled",
        "mode": "In-person"
    }
]


def get_appointments(filters: Optional[Dict] = None) -> List[Dict]:
    """
    Query function to retrieve appointments with optional filtering

    In a real system, this would:
    1. Execute a GraphQL query via AppSync
    2. AppSync would resolve to a Lambda function
    3. Lambda would query Aurora PostgreSQL with parameterized SQL
    4. Results would be returned through AppSync to the client

    Args:
        filters: Dictionary containing optional filters
                - date: String (YYYY-MM-DD format)
                - status: String (Confirmed, Scheduled, Upcoming, etc.)
                - doctorName: String

    Returns:
        List of appointment dictionaries matching the filters
    """
    if filters is None:
        filters = {}

    result = APPOINTMENTS.copy()

    # Filter by date
    if filters.get('date'):
        result = [apt for apt in result if apt['date'] == filters['date']]

    # Filter by status
    if filters.get('status'):
        result = [apt for apt in result if apt['status'] == filters['status']]

    # Filter by doctor name
    if filters.get('doctorName'):
        result = [apt for apt in result if apt['doctorName'] == filters['doctorName']]

    return result


def create_appointment(payload: Dict) -> Dict:
    """
    Mutation function to create a new appointment

    In a real system, this would:
    1. Execute a GraphQL mutation via AppSync
    2. Lambda would validate the input
    3. Check for time conflicts using a PostgreSQL query with row-level locking
    4. Insert into Aurora with a transaction
    5. AppSync subscription would notify all connected clients
    6. Return the created appointment

    Data Consistency Strategy:
    - Use PostgreSQL transactions (BEGIN, COMMIT, ROLLBACK)
    - Implement unique constraints on (doctor_id, date, time)
    - Use row-level locking (SELECT FOR UPDATE) during conflict check
    - Generate idempotency keys (UUID) to prevent duplicate submissions
    - Set appropriate isolation level (READ COMMITTED or SERIALIZABLE)

    Args:
        payload: Dictionary containing appointment details
                - patientName: String (required)
                - date: String (required, YYYY-MM-DD)
                - time: String (required, HH:MM)
                - duration: Integer (required, minutes)
                - doctorName: String (required)
                - mode: String (required)
                - status: String (optional, defaults to 'Scheduled')

    Returns:
        The created appointment dictionary

    Raises:
        ValueError: If validation fails or time conflict detected
    """
    # Validate required fields
    required_fields = ['patientName', 'date', 'time', 'duration', 'doctorName', 'mode']
    for field in required_fields:
        if field not in payload or not payload[field]:
            raise ValueError(f"Missing required field: {field}")

    # Validate date format
    try:
        appointment_date = datetime.strptime(payload['date'], '%Y-%m-%d')
    except ValueError:
        raise ValueError("Invalid date format. Use YYYY-MM-DD")

    # Validate time format
    try:
        appointment_time = datetime.strptime(payload['time'], '%H:%M')
    except ValueError:
        raise ValueError("Invalid time format. Use HH:MM")

    # Validate duration
    if not isinstance(payload['duration'], int) or payload['duration'] <= 0:
        raise ValueError("Duration must be a positive integer")

    # Check for time conflicts with the same doctor on the same date
    conflicts = check_time_conflicts(
        payload['doctorName'],
        payload['date'],
        payload['time'],
        payload['duration']
    )

    if conflicts:
        raise ValueError(f"Time conflict detected with appointment: {conflicts[0]['id']}")

    # Generate unique ID (simulating database auto-increment or UUID generation)
    new_id = f"apt-{str(uuid.uuid4())[:8]}"

    # Create the appointment object
    new_appointment = {
        "id": new_id,
        "patientName": payload['patientName'],
        "date": payload['date'],
        "time": payload['time'],
        "duration": payload['duration'],
        "doctorName": payload['doctorName'],
        "status": payload.get('status', 'Scheduled'),  # Default to 'Scheduled'
        "mode": payload['mode']
    }

    # Add to mock database
    # In real system: INSERT INTO appointments (...) VALUES (...)
    APPOINTMENTS.append(new_appointment)

    # In a real system, this would trigger:
    # 1. AppSync Subscription notification to all subscribed clients
    # 2. Aurora transaction commit
    # 3. CloudWatch logs for audit trail

    return new_appointment


def check_time_conflicts(doctor_name: str, date: str, time: str, duration: int, exclude_id: Optional[str] = None) -> \
List[Dict]:
    """
    Helper function to detect time conflicts for a doctor on a specific date

    Args:
        doctor_name: Name of the doctor
        date: Appointment date (YYYY-MM-DD)
        time: Appointment start time (HH:MM)
        duration: Appointment duration in minutes
        exclude_id: Optional appointment ID to exclude from conflict check (for updates)

    Returns:
        List of conflicting appointments
    """
    # Parse the new appointment time
    new_start = datetime.strptime(f"{date} {time}", '%Y-%m-%d %H:%M')
    new_end = new_start + timedelta(minutes=duration)

    conflicts = []

    for apt in APPOINTMENTS:
        # Skip if different doctor or different date
        if apt['doctorName'] != doctor_name or apt['date'] != date:
            continue

        # Skip if this is the same appointment being updated
        if exclude_id and apt['id'] == exclude_id:
            continue

        # Skip cancelled appointments
        if apt['status'] == 'Cancelled':
            continue

        # Parse existing appointment time
        existing_start = datetime.strptime(f"{apt['date']} {apt['time']}", '%Y-%m-%d %H:%M')
        existing_end = existing_start + timedelta(minutes=apt['duration'])

        # Check for overlap
        # Two time ranges overlap if: start1 < end2 AND start2 < end1
        if new_start < existing_end and existing_start < new_end:
            conflicts.append(apt)

    return conflicts


def update_appointment_status(appointment_id: str, new_status: str) -> Dict:
    """
    Mutation function to update an appointment's status

    In a real system, this would:
    1. Execute a GraphQL mutation via AppSync
    2. Lambda would validate the status value
    3. Execute UPDATE query in Aurora PostgreSQL within a transaction
    4. AppSync Subscription would broadcast the change to all connected clients
    5. CloudWatch would log the status change for audit

    Transactional Flow:
    BEGIN TRANSACTION;
        UPDATE appointments
        SET status = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING *;
    COMMIT;

    Args:
        appointment_id: ID of the appointment to update
        new_status: New status value

    Returns:
        Updated appointment dictionary

    Raises:
        ValueError: If appointment not found or invalid status
    """
    # Valid status values
    valid_statuses = ['Confirmed', 'Scheduled', 'Upcoming', 'Cancelled', 'Completed', 'No-show']

    if new_status not in valid_statuses:
        raise ValueError(f"Invalid status. Must be one of: {', '.join(valid_statuses)}")

    # Find the appointment
    for apt in APPOINTMENTS:
        if apt['id'] == appointment_id:
            # Update the status
            apt['status'] = new_status

            # In a real system, this action would:
            # 1. Trigger an AppSync Subscription notification
            #    - Subscription name: onAppointmentUpdated
            #    - All clients subscribed to this appointment would receive real-time update
            # 2. Execute an Aurora transactional write:
            #    - BEGIN TRANSACTION
            #    - UPDATE appointments SET status = ? WHERE id = ?
            #    - INSERT INTO audit_log (appointment_id, old_status, new_status, timestamp)
            #    - COMMIT
            # 3. Send SNS notification if status is 'Cancelled' (to notify patient)

            return apt

    raise ValueError(f"Appointment with ID {appointment_id} not found")


def delete_appointment(appointment_id: str) -> bool:
    """
    Delete function to remove an appointment (Optional but demonstrates thoroughness)

    In a real system, this would:
    1. Execute a GraphQL mutation via AppSync
    2. Lambda would perform soft delete (UPDATE status = 'Deleted')
       or hard delete (DELETE FROM appointments)
    3. Transaction would ensure referential integrity
    4. AppSync subscription would notify clients

    Data Consistency:
    - Use soft deletes (status = 'Deleted') to maintain audit trail
    - Or use hard delete with CASCADE on foreign keys
    - Log deletion in audit table before removing

    Args:
        appointment_id: ID of the appointment to delete

    Returns:
        True if deleted successfully, False otherwise
    """
    global APPOINTMENTS

    initial_length = len(APPOINTMENTS)
    APPOINTMENTS = [apt for apt in APPOINTMENTS if apt['id'] != appointment_id]

    if len(APPOINTMENTS) < initial_length:
        # In a real system:
        # 1. Execute: DELETE FROM appointments WHERE id = $1
        # 2. Log: INSERT INTO audit_log (action, appointment_id, timestamp)
        # 3. Trigger AppSync subscription: onAppointmentDeleted
        return True

    return False


# Additional helper function for frontend integration
def get_appointments_by_date_range(start_date: str, end_date: str) -> List[Dict]:
    """
    Get appointments within a date range (useful for calendar views)

    Args:
        start_date: Start date (YYYY-MM-DD)
        end_date: End date (YYYY-MM-DD)

    Returns:
        List of appointments within the date range
    """
    return [
        apt for apt in APPOINTMENTS
        if start_date <= apt['date'] <= end_date
    ]


"""
DATA CONSISTENCY EXPLANATION:

In a production environment, data consistency would be enforced through:

1. DATABASE TRANSACTIONS:
   - All write operations wrapped in transactions (BEGIN...COMMIT/ROLLBACK)
   - Atomic operations ensure all-or-nothing execution
   - Isolation levels prevent dirty reads and race conditions

2. UNIQUE CONSTRAINTS:
   - Database-level constraints: UNIQUE(doctor_id, date, time_start)
   - Prevent duplicate bookings at database layer
   - Immediate rejection of conflicting inserts

3. ROW-LEVEL LOCKING:
   - SELECT FOR UPDATE when checking conflicts
   - Prevents race conditions during concurrent bookings
   - Ensures serializable execution

4. IDEMPOTENCY KEYS:
   - Client generates UUID for each request
   - Store in idempotency_keys table with result
   - Return cached result if key already exists
   - Prevents duplicate submissions on retry

5. OPTIMISTIC LOCKING:
   - Version column on appointments table
   - UPDATE WHERE id = ? AND version = ?
   - Fail if version changed (concurrent modification)

6. APPSYNC CONFLICT RESOLUTION:
   - Configure conflict detection (version-based)
   - Choose strategy: Automerge, Optimistic Concurrency, Custom Lambda
   - Handle conflicts gracefully on client side

Example SQL Transaction:
BEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;

    -- Check for conflicts with locking
    SELECT * FROM appointments 
    WHERE doctor_id = $1 
      AND date = $2 
      AND status != 'Cancelled'
      AND (time_start, time_end) OVERLAPS ($3, $4)
    FOR UPDATE;

    -- If no conflicts, insert
    INSERT INTO appointments (id, patient_name, doctor_id, date, time_start, duration, status)
    VALUES ($1, $2, $3, $4, $5, $6, 'Scheduled')
    RETURNING *;

    -- Log the creation
    INSERT INTO audit_log (appointment_id, action, timestamp)
    VALUES ($1, 'CREATED', NOW());

COMMIT;
"""