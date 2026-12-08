require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const Doctor = require('./models/Doctor')
const User = require('./models/User')

async function ensureDoctor(name, email, phone, specialization, consultationFee, isAvailable) {
  const password = await bcrypt.hash('Doctor@123', 10)
  const user = await User.findOneAndUpdate(
    { email },
    { name, email, phone, password, role: 'doctor' },
    { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true },
  )
  const doctor = await Doctor.findOneAndUpdate(
    { name },
    { userId: user._id, name, specialization, consultationFee, isAvailable },
    { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true },
  )
  return doctor
}

async function seed() {
  await mongoose.connect(process.env.MONGO_URI)
  await ensureDoctor('Dr. Aarav Shah', 'doctor@medislot.com', '9876543210', 'Cardiology', 800, true)
  await ensureDoctor('Dr. Kavya Patel', 'kavya@medislot.com', '9876543212', 'Dermatology', 500, true)
  const unavailable = await Doctor.findOneAndUpdate(
    { name: 'Dr. Rohan Mehta' },
    { name: 'Dr. Rohan Mehta', specialization: 'Orthopedics', consultationFee: 1000, isAvailable: false },
    { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true },
  )
  console.log(`Seeded and linked 3 doctors; unavailable doctor: ${unavailable.name}`)
  await mongoose.disconnect()
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
