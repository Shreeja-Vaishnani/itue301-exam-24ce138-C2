const statusColours = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
}

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  const formattedDate = new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })

  return (
    <article className="appointment-card">
      <div className="card-head">
        <strong>{appointmentNo}</strong>
        <span className={`badge ${statusColours[status] || 'grey'}`}>{status}</span>
      </div>
      <p><strong>Doctor:</strong> {doctorName}</p>
      <p><strong>Date:</strong> {formattedDate}</p>
      <p><strong>Time:</strong> {timeSlot}</p>
      <p><strong>Type:</strong> {visitType} {visitType === 'video' && <span className="video-tag">VIDEO</span>}</p>
      <p><strong>Fee:</strong> ₹{fee}</p>
      {status === 'booked' && <button className="danger" onClick={() => onCancel(appointmentNo)}>Cancel</button>}
    </article>
  )
}
