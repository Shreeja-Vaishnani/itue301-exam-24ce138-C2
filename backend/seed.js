require('dotenv').config()
const mongoose = require('mongoose')
const Doctor = require('./models/Doctor')

async function seed() {
  await mongoose.connect(process.env.MONGO_URI)
  await Doctor.deleteMany({})
  await Doctor.insertMany([
    { name: 'Dr. Aarav Shah', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
    { name: 'Dr. Kavya Patel', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Rohan Mehta', specialization: 'Orthopedics', consultationFee: 1000, isAvailable: false },
  ])
  console.log('Seeded 3 doctors')
  await mongoose.disconnect()
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
