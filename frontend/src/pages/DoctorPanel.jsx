import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const nextLabel = {
  booked: 'Check In',
  'checked-in': 'Begin Consultation',
  'in-consultation': 'Complete Visit',
  completed: null,
}

export default function DoctorPanel() {
  const { token, user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const loadAppointments = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/api/v1/appointments/doctor`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to load appointments')
      setAppointments(data.appointments || [])
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAppointments()
  }, [token])

  const moveStatus = async (appointmentId) => {
    const appointment = appointments.find((item) => item._id === appointmentId)
    const nextStatus = {
      booked: 'checked-in',
      'checked-in': 'in-consultation',
      'in-consultation': 'completed',
    }[appointment.status]
    setMessage('')
    try {
      const response = await fetch(`${API_URL}/api/v1/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setAppointments((current) => current.map((item) => item._id === appointmentId ? data.appointment : item))
      setMessage(`Appointment ${data.appointment.appointmentNo} moved to ${data.appointment.status}.`)
    } catch (error) {
      setMessage(error.message)
    }
  }

  const counts = appointments.reduce((total, item) => {
    total[item.status] = (total[item.status] || 0) + 1
    return total
  }, {})

  return (
    <section className="doctor-page">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">CLINIC WORKSPACE</p>
          <h1>Doctor Panel</h1>
          <p>Welcome, <strong>{user?.name || 'Doctor'}</strong>. Manage today’s patient flow.</p>
        </div>
        <button className="secondary-button" type="button" onClick={loadAppointments}>Refresh queue</button>
      </div>

      <div className="stats-grid">
        <article className="stat-card blue-stat"><span>Scheduled</span><strong>{counts.booked || 0}</strong></article>
        <article className="stat-card teal-stat"><span>Checked in</span><strong>{counts['checked-in'] || 0}</strong></article>
        <article className="stat-card orange-stat"><span>In consultation</span><strong>{counts['in-consultation'] || 0}</strong></article>
        <article className="stat-card green-stat"><span>Completed</span><strong>{counts.completed || 0}</strong></article>
      </div>

      {message && <p className="message">{message}</p>}
      {loading && <p className="loading">Loading patient queue…</p>}

      {!loading && appointments.length === 0 && (
        <div className="empty-state card">
          <h2>No active appointments</h2>
          <p>The current patient queue is empty.</p>
        </div>
      )}

      <div className="patient-list">
        {appointments.map((appointment) => (
          <article className="patient-row" key={appointment._id}>
            <div className="patient-avatar">{appointment.patientId?.name?.charAt(0) || 'P'}</div>
            <div className="patient-main">
              <div className="patient-name-line">
                <h2>{appointment.patientId?.name || 'Patient'}</h2>
                <span className={`badge ${appointment.status === 'booked' ? 'blue' : appointment.status === 'checked-in' ? 'teal' : appointment.status === 'in-consultation' ? 'orange' : 'green'}`}>
                  {appointment.status}
                </span>
              </div>
              <p>{appointment.appointmentNo} · <strong>{appointment.timeSlot}</strong> · {appointment.visitType === 'video' ? 'Video consultation' : 'In-person visit'} · ₹{appointment.fee}</p>
              <p>{appointment.patientId?.phone || 'No phone'} · {appointment.patientId?.email || 'No email'}</p>
            </div>
            {nextLabel[appointment.status] && (
              <button className="status-button" type="button" onClick={() => moveStatus(appointment._id)}>
                {nextLabel[appointment.status]} →
              </button>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
