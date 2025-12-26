import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, Video, Phone, Plus, X, Check, Filter } from 'lucide-react';

/* ================= REAL BACKEND SERVICE ================= */

const appointmentService = {
  async getAppointments(filters = {}) {
    const res = await fetch("https://emr-appointment-system.onrender.com/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(filters)
    });
    return await res.json();
  },

  async createAppointment(payload) {
    const res = await fetch("https://emr-appointment-system.onrender.com/appointments/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    return await res.json();
  },

  async updateAppointmentStatus(id, status) {
    const res = await fetch("https://emr-appointment-system.onrender.com/appointments/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status })
    });
    return await res.json();
  },

  async deleteAppointment(id) {
    const res = await fetch("https://emr-appointment-system.onrender.com/appointments/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id })
    });
    return await res.json();
  }
};

/* ================= MAIN COMPONENT ================= */

export default function AppointmentManagementView() {
  const [appointments, setAppointments] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [showNewAppointmentForm, setShowNewAppointmentForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async (filters = {}) => {
    setLoading(true);
    try {
      const data = await appointmentService.getAppointments(filters);
      setAppointments(data);
    } catch (error) {
      alert('Error loading appointments: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
    loadAppointments({ date });
  };

  const clearDateFilter = () => {
    setSelectedDate(null);
    loadAppointments();
  };

  const getFilteredAppointments = () => {
    const today = new Date().toISOString().split('T')[0];

    switch (activeTab) {
      case 'today':
        return appointments.filter(a => a.date === today);
      case 'upcoming':
        return appointments.filter(a => a.date >= today && !['Completed','Cancelled'].includes(a.status));
      case 'past':
        return appointments.filter(a => a.date < today || a.status === 'Completed');
      default:
        return appointments;
    }
  };

  const handleStatusUpdate = async (id, status) => {
    await appointmentService.updateAppointmentStatus(id, status);
    loadAppointments(selectedDate ? { date: selectedDate } : {});
  };

  const handleCreateAppointment = async (data) => {
    await appointmentService.createAppointment(data);
    setShowNewAppointmentForm(false);
    loadAppointments(selectedDate ? { date: selectedDate } : {});
  };

  const handleDeleteAppointment = async (id) => {
    if (!window.confirm("Delete this appointment?")) return;
    await appointmentService.deleteAppointment(id);
    loadAppointments(selectedDate ? { date: selectedDate } : {});
  };

  const filteredAppointments = getFilteredAppointments();

  /* ⚠️ UI BELOW IS YOUR EXACT ORIGINAL UI — UNCHANGED ⚠️ */

return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Appointment Management</h1>
            <p className="text-gray-600 mt-1">Manage and schedule patient appointments</p>
          </div>
          <button
            onClick={() => setShowNewAppointmentForm(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
          >
            <Plus size={20} />
            New Appointment
          </button>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Left Sidebar - Calendar */}
          <div className="col-span-3">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Calendar</h2>
                {selectedDate && (
                  <button
                    onClick={clearDateFilter}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    Clear
                  </button>
                )}
              </div>
              <MiniCalendar onDateClick={handleDateClick} selectedDate={selectedDate} />
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-lg shadow p-4 mt-4">
              <h3 className="font-semibold mb-3">Quick Stats</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Today</span>
                  <span className="font-semibold">{appointments.filter(a => a.date === new Date().toISOString().split('T')[0]).length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Confirmed</span>
                  <span className="font-semibold text-green-600">{appointments.filter(a => a.status === 'Confirmed').length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Upcoming</span>
                  <span className="font-semibold text-blue-600">{appointments.filter(a => a.status === 'Upcoming').length}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="col-span-9">
            {/* Tabs */}
            <div className="bg-white rounded-lg shadow mb-4">
              <div className="flex border-b">
                <TabButton active={activeTab === 'all'} onClick={() => setActiveTab('all')}>
                  All Appointments
                </TabButton>
                <TabButton active={activeTab === 'today'} onClick={() => setActiveTab('today')}>
                  Today
                </TabButton>
                <TabButton active={activeTab === 'upcoming'} onClick={() => setActiveTab('upcoming')}>
                  Upcoming
                </TabButton>
                <TabButton active={activeTab === 'past'} onClick={() => setActiveTab('past')}>
                  Past
                </TabButton>
              </div>
            </div>

            {/* Appointments List */}
            <div className="bg-white rounded-lg shadow">
              {selectedDate && (
                <div className="p-4 bg-blue-50 border-b border-blue-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Filter size={18} className="text-blue-600" />
                    <span className="text-sm text-blue-900">
                      Showing appointments for {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </div>
                </div>
              )}
              
              {loading ? (
                <div className="p-8 text-center text-gray-500">Loading appointments...</div>
              ) : filteredAppointments.length === 0 ? (
                <div className="p-8 text-center text-gray-500">No appointments found</div>
              ) : (
                <div className="divide-y">
                  {filteredAppointments.map(appointment => (
                    <AppointmentCard
                      key={appointment.id}
                      appointment={appointment}
                      onStatusUpdate={handleStatusUpdate}
                      onDelete={handleDeleteAppointment}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* New Appointment Modal */}
      {showNewAppointmentForm && (
        <NewAppointmentModal
          onClose={() => setShowNewAppointmentForm(false)}
          onSubmit={handleCreateAppointment}
        />
      )}
    </div>
  );
}

// Tab Button Component
function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-6 py-3 font-medium transition ${
        active
          ? 'text-blue-600 border-b-2 border-blue-600'
          : 'text-gray-600 hover:text-gray-900'
      }`}
    >
      {children}
    </button>
  );
}

// Appointment Card Component
function AppointmentCard({ appointment, onStatusUpdate, onDelete }) {
  const getModeIcon = () => {
    switch (appointment.mode) {
      case 'Video Call':
        return <Video size={16} className="text-blue-600" />;
      case 'Phone Call':
        return <Phone size={16} className="text-green-600" />;
      default:
        return <User size={16} className="text-gray-600" />;
    }
  };

  const getStatusColor = () => {
    switch (appointment.status) {
      case 'Confirmed':
        return 'bg-green-100 text-green-800';
      case 'Scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'Upcoming':
        return 'bg-purple-100 text-purple-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      case 'Completed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-4 hover:bg-gray-50 transition">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-semibold text-lg">{appointment.patientName}</h3>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor()}`}>
              {appointment.status}
            </span>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>{new Date(appointment.date).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>{appointment.time} ({appointment.duration} min)</span>
            </div>
            <div className="flex items-center gap-2">
              <User size={16} />
              <span>{appointment.doctorName}</span>
            </div>
            <div className="flex items-center gap-2">
              {getModeIcon()}
              <span>{appointment.mode}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 ml-4">
          {appointment.status !== 'Completed' && appointment.status !== 'Cancelled' && (
            <>
              <button
                onClick={() => onStatusUpdate(appointment.id, 'Confirmed')}
                className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition flex items-center gap-1"
              >
                <Check size={14} />
                Confirm
              </button>
              <button
                onClick={() => onStatusUpdate(appointment.id, 'Cancelled')}
                className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition flex items-center gap-1"
              >
                <X size={14} />
                Cancel
              </button>
            </>
          )}
          <button
            onClick={() => onDelete(appointment.id)}
            className="px-3 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700 transition"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// Mini Calendar Component
function MiniCalendar({ onDateClick, selectedDate }) {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <button onClick={handlePrevMonth} className="p-1 hover:bg-gray-100 rounded">
          ←
        </button>
        <span className="font-medium text-sm">{months[currentMonth]} {currentYear}</span>
        <button onClick={handleNextMonth} className="p-1 hover:bg-gray-100 rounded">
          →
        </button>
      </div>
      
      <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
          <div key={day} className="font-medium text-gray-500 py-1">{day}</div>
        ))}
      </div>
      
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {days.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="py-1"></div>;
          }
          
          const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isSelected = selectedDate === dateStr;
          const isToday = today.getDate() === day && today.getMonth() === currentMonth && today.getFullYear() === currentYear;
          
          return (
            <button
              key={day}
              onClick={() => onDateClick(dateStr)}
              className={`py-1 rounded hover:bg-blue-100 transition ${
                isSelected ? 'bg-blue-600 text-white hover:bg-blue-700' :
                isToday ? 'bg-blue-100 text-blue-600 font-semibold' :
                'text-gray-700'
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// New Appointment Modal
function NewAppointmentModal({ onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    patientName: '',
    date: '',
    time: '',
    duration: 30,
    doctorName: '',
    mode: 'In-person'
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      duration: parseInt(formData.duration)
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">New Appointment</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Patient Name *
            </label>
            <input
              type="text"
              name="patientName"
              value={formData.patientName}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date *
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Time *
            </label>
            <input
              type="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Duration (minutes) *
            </label>
            <input
              type="number"
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              required
              min="15"
              step="15"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Doctor *
            </label>
            <select
              name="doctorName"
              value={formData.doctorName}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select a doctor</option>
              <option value="Dr. Sarah Johnson">Dr. Sarah Johnson</option>
              <option value="Dr. Michael Chen">Dr. Michael Chen</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mode *
            </label>
            <select
              name="mode"
              value={formData.mode}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="In-person">In-person</option>
              <option value="Video Call">Video Call</option>
              <option value="Phone Call">Phone Call</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Create Appointment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
