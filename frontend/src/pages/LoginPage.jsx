import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function LoginPage() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [message, setMessage] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register'
    const body = mode === 'login'
      ? { email: form.email, password: form.password }
      : form

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to continue')
      if (mode === 'register') {
        setMode('login')
        setMessage('Registration successful. Please login.')
        return
      }
      login(data.user, data.token)
      navigate(data.user.role === 'doctor'
        ? data.user.email === 'kavya@medislot.com' ? '/doctor/kavya-patel' : '/doctor'
        : '/my-appointments')
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <section className="auth-layout">
      <div className="auth-visual">
        <p className="eyebrow light">MEDISLOT CLINIC</p>
        <h1>Care that moves<br />at the right moment.</h1>
        <p>Book appointments, track your visit, and keep the clinic queue organised.</p>
        <div className="visual-points"><span>✓ Protected patient portal</span><span>✓ Live doctor workflow</span><span>✓ Secure appointment booking</span></div>
      </div>
      <div className="card auth-card">
      <p className="eyebrow">WELCOME</p>
      <h1>{mode === 'login' ? 'Sign in to MediSlot' : 'Create patient account'}</h1>
      <div className="segmented">
        <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Login</button>
        <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Register</button>
      </div>
      <form onSubmit={submit}>
        {mode === 'register' && (
          <>
            <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
            <label>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} pattern="[0-9]{10}" required /></label>
          </>
        )}
        <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
        <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
        <button type="submit">{mode === 'login' ? 'Login' : 'Register'}</button>
      </form>
      {message && <p className="message">{message}</p>}
      </div>
    </section>
  )
}
