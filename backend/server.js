require('dotenv').config()
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const NodeCache = require('node-cache')

const User = require('./models/User')
const Doctor = require('./models/Doctor')
const Appointment = require('./models/Appointment')
const requestLogger = require('./middleware/requestLogger')
const authGuard = require('./middleware/authGuard')
const authorize = require('./middleware/authorize')
const validateAppointment = require('./middleware/validateAppointment')
const notFound = require('./middleware/notFound')
const errorHandler = require('./middleware/errorHandler')
const appointmentEvents = require('./events/appointmentEvents')
require('./listeners/reminderListener')

const app = express()
const doctorCache = new NodeCache({ stdTTL: 60 })
const allowedSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']

app.use(cors())
app.use(express.json())
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})
app.use(requestLogger)

app.get('/api/v1', (req, res) => {
  res.status(200).json({ success: true, message: 'MediSlot API v1 is running' })
})

app.post('/api/v1/auth/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body
    const passwordHash = await bcrypt.hash(password, 10)
    const user = await User.create({ name, email, password: passwordHash, phone, role: 'patient' })
    res.status(201).json({
      success: true,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    })
  } catch (error) {
    next(error)
  }
})

app.post('/api/v1/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }
    const token = jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' })
    res.status(200).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    })
  } catch (error) {
    next(error)
  }
})

app.get('/api/v1/doctors', async (req, res, next) => {
  try {
    const cached = doctorCache.get('doctors:all')
    if (cached) {
      res.set('X-Cache', 'HIT')
      return res.status(200).json({ success: true, doctors: cached })
    }
    const doctors = await Doctor.find().lean()
    doctorCache.set('doctors:all', doctors)
    res.set('X-Cache', 'MISS')
    res.status(200).json({ success: true, doctors })
  } catch (error) {
    next(error)
  }
})

app.get('/api/v1/doctors/me', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id })
    if (!doctor) return res.status(403).json({ success: false, message: 'No doctor profile is linked to this account' })
    res.status(200).json({ success: true, doctor })
  } catch (error) {
    next(error)
  }
})

app.patch('/api/v1/doctors/:id', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' })
    if (!doctor.userId || doctor.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can update only your own doctor profile' })
    }
    doctor.isAvailable = !doctor.isAvailable
    await doctor.save()
    doctorCache.del('doctors:all')
    res.status(200).json({ success: true, doctor })
  } catch (error) {
    next(error)
  }
})

app.post('/api/v1/appointments', authGuard, authorize('patient'), validateAppointment, async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body
    const doctor = await Doctor.findById(doctorId)
    if (!doctor) return res.status(400).json({ success: false, message: 'Doctor does not exist' })
    if (!doctor.isAvailable) return res.status(400).json({ success: false, message: 'Doctor is not available' })

    const clash = await Appointment.findOne({
      doctorId,
      date,
      timeSlot,
      status: { $ne: 'cancelled' },
    })
    if (clash) return res.status(409).json({ success: false, message: 'This slot is already booked' })

    const fee = visitType === 'video'
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee
    const appointmentNo = `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`
    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date,
      timeSlot,
      visitType,
      fee,
      status: 'booked',
    })
    const responseAppointment = await appointment.populate('doctorId', 'name specialization')

    appointmentEvents.emit('appointment-booked', {
      appointmentNo,
      doctorName: doctor.name,
      date,
      timeSlot,
    })

    res.status(201).json({ success: true, appointment: responseAppointment })
  } catch (error) {
    next(error)
  }
})

app.get('/api/v1/appointments/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization')
      .sort({ date: -1 })
    res.status(200).json({ success: true, appointments })
  } catch (error) {
    next(error)
  }
})

app.get('/api/v1/appointments/doctor', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id })
    if (!doctor) return res.status(403).json({ success: false, message: 'No doctor profile is linked to this account' })
    const appointments = await Appointment.find({
      doctorId: doctor._id,
      status: { $ne: 'cancelled' },
    })
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization')
      .sort({ date: 1, timeSlot: 1 })
    res.status(200).json({ success: true, appointments })
  } catch (error) {
    next(error)
  }
})

app.patch('/api/v1/appointments/:id/cancel', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' })
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can cancel only your own appointment' })
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' })
    }
    appointment.status = 'cancelled'
    await appointment.save()
    await appointment.populate('doctorId', 'name specialization')
    res.status(200).json({ success: true, appointment })
  } catch (error) {
    next(error)
  }
})

app.patch('/api/v1/appointments/:id/status', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' })
    const doctor = await Doctor.findOne({ userId: req.user.id })
    if (!doctor || appointment.doctorId.toString() !== doctor._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can update only your own patients' })
    }
    const order = ['booked', 'checked-in', 'in-consultation', 'completed']
    const current = order.indexOf(appointment.status)
    const nextStatus = order[current + 1]
    if (appointment.status === 'cancelled' || !nextStatus) {
      return res.status(400).json({ success: false, message: 'Appointment status cannot move forward' })
    }
    if (!req.body.status || req.body.status !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: 'Status update must move exactly one step forward',
      })
    }
    appointment.status = nextStatus
    await appointment.save()
    await appointment.populate('doctorId', 'name specialization')
    res.status(200).json({ success: true, appointment })
  } catch (error) {
    next(error)
  }
})

app.use(notFound)
app.use(errorHandler)

async function start() {
  await mongoose.connect(process.env.MONGO_URI)
  const port = process.env.PORT || 5000
  app.listen(port, () => console.log(`MediSlot backend running on port ${port}`))
}

start().catch((error) => {
  console.error('Failed to start backend:', error.message)
  process.exit(1)
})
