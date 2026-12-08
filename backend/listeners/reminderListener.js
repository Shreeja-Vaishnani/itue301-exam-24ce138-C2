const appointmentEvents = require('../events/appointmentEvents')

const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds))

appointmentEvents.on('appointment-booked', async (details) => {
  try {
    const started = new Date().toISOString()
    console.log(`[REMINDER] start ${started} ${details.appointmentNo}`)
    await delay(2000)
    console.log(`[REMINDER] done ${new Date().toISOString()} ${details.appointmentNo}`)
  } catch (error) {
    console.error('[REMINDER] error', error.message)
  }
})
