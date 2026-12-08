import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']

export default function BookAppointmentPage() {
  const { token } = useAuth()
  const [doctors, setDoctors] = useState([])
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState(slots[0])
  const [visitType, setVisitType] = useState('in-person')
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch(`${API_URL}/api/v1/doctors`)
      .then((response) => response.json())
      .then((data) => setDoctors(data.doctors || []))
      .catch(() => setMessage('Unable to load doctors'))
  }, [])

  const selectedDoctor = doctors.find((doctor) => doctor._id === doctorId)
  const payableFee = selectedDoctor
    ? (visitType === 'video' ? Math.round(selectedDoctor.consultationFee * 0.8) : selectedDoctor.consultationFee)
    : 0

  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    try {
      const response = await fetch(`${API_URL}/api/v1/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to book appointment')
      setMessage(`Appointment booked successfully: ${data.appointment.appointmentNo}`)
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <section className="booking-layout">
      <div className="booking-heading">
        <p className="eyebrow">APPOINTMENT DESK</p>
        <h1>Book your visit</h1>
        <p>Choose a specialist, preferred date and visit format.</p>
      </div>
      <div className="card booking-card">
      <form onSubmit={submit}>
        <label>Doctor
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
            <option value="">Select a doctor</option>
            {doctors.filter((doctor) => doctor.isAvailable).map((doctor) => (
              <option key={doctor._id} value={doctor._id}>{doctor.name} - ₹{doctor.consultationFee}</option>
            ))}
          </select>
        </label>
        <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
        <label>Time slot
          <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
            {slots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
          </select>
        </label>
        <label>Visit type
          <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </label>
        <p className="fee">Payable fee: ₹{payableFee}</p>
        <button type="submit">Book Appointment</button>
      </form>
      {message && <p className="message">{message}</p>}
      </div>
    </section>
  )
}
