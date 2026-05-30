import twilioClient from '../../config/twilio.js'

export const sendWhatsApp = async (to, message) => {
  try {
    await twilioClient.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM,
      to  : 'whatsapp:' + to,
      body: message,
    })
  } catch (error) {
    console.error('WhatsApp failed to ' + to + ': ' + error.message)
  }
}
