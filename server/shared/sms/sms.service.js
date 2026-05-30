import twilioClient from '../../config/twilio.js'

export const sendSms = async (to, message) => {
  try {
    await twilioClient.messages.create({
      from: process.env.TWILIO_PHONE_NUMBER,
      to,
      body: message,
    })
  } catch (error) {
    console.error('SMS failed to ' + to + ': ' + error.message)
  }
}
