import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function NavBar() {
  const { token, role, user, logout } = useAuth()
  return (
    <nav className="nav">
      <Link className="brand" to="/">MediSlot</Link>
      {token && (
        <div className="nav-links">
          {role === 'patient' && <><Link to="/book">Book Appointment</Link><Link to="/my-appointments">My Appointments</Link></>}
          {role === 'doctor' && (
            <>
              <Link to="/doctor">Doctor Panel</Link>
              {user?.email === 'kavya@medislot.com' && (
                <Link to="/doctor/kavya-patel">Dr. Kavya Patel</Link>
              )}
            </>
          )}
          <button className="link-button" onClick={logout}>Logout</button>
        </div>
      )}
    </nav>
  )
}
