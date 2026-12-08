const mongoose = require('mongoose')

const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']

module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body
  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'doctorId must be a valid ObjectId' })
  }
  if (!date || Number.isNaN(new Date(date).getTime())) {
    return res.status(400).json({ success: false, message: 'Date is invalid' })
  }

  const appointmentDate = new Date(date)
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  appointmentDate.setUTCHours(0, 0, 0, 0)
  if (appointmentDate < today) {
    return res.status(400).json({ success: false, message: 'Date cannot be in the past' })
  }
  if (!slots.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'Invalid time slot' })
  }
  if (!['in-person', 'video'].includes(visitType)) {
    return res.status(400).json({ success: false, message: 'visitType must be in-person or video' })
  }
  req.body.date = appointmentDate
  next()
}
