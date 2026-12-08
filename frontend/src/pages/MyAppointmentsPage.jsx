import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppointmentCard from '../components/AppointmentCard.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        setLoading(true)
        setError('')
        const response = await fetch(`${API_URL}/api/v1/appointments/my`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (response.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }
        const data = await response.json()
        if (!response.ok) throw new Error(data.message)
        if (active) setAppointments(data.appointments || [])
      } catch {
        if (active) setError('Unable to load your appointments. Please try again.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [token, logout, navigate])

  const cancelAppointment = async (appointmentNo) => {
    const appointment = appointments.find((item) => item.appointmentNo === appointmentNo)
    if (!appointment) return
    try {
      const response = await fetch(`${API_URL}/api/v1/appointments/${appointment._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setAppointments((current) => current.map((item) => item._id === data.appointment._id ? data.appointment : item))
    } catch (cancelError) {
      setError(cancelError.message)
    }
  }

  const filtered = appointments.filter((appointment) =>
    (statusFilter === 'All' || appointment.status === statusFilter) &&
    (typeFilter === 'All' || appointment.visitType === typeFilter)
  )

  return (
    <section className="appointments-page">
      <div className="page-heading">
        <div><p className="eyebrow">PATIENT PORTAL</p><h1>My Appointments</h1></div>
        <span className="count-pill">{appointments.length} appointment{appointments.length === 1 ? '' : 's'}</span>
      </div>
      <div className="filters">
        <label>Status
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option>All</option><option>booked</option><option>checked-in</option><option>in-consultation</option><option>completed</option><option>cancelled</option>
          </select>
        </label>
        <label>Visit type
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option>All</option><option value="in-person">in-person</option><option value="video">video</option>
          </select>
        </label>
      </div>
      {loading && <p className="loading">Loading appointments…</p>}
      {error && <p className="message error">{error}</p>}
      {!loading && !error && filtered.map((appointment) => (
        <AppointmentCard
          key={appointment._id}
          appointmentNo={appointment.appointmentNo}
          doctorName={appointment.doctorId?.name || 'Doctor'}
          date={appointment.date}
          timeSlot={appointment.timeSlot}
          visitType={appointment.visitType}
          status={appointment.status}
          fee={appointment.fee}
          onCancel={cancelAppointment}
        />
      ))}
    </section>
  )
}
