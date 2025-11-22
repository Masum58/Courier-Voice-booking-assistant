const express = require('express');
const router = express.Router();
const twilio = require('twilio');

// Twilio client (will be initialized when credentials are provided)
// Twilio client (will be initialized when credentials are provided)
let twilioClient = null;

// Initialize Twilio client if credentials exist and are valid
if (
  process.env.TWILIO_ACCOUNT_SID && 
  process.env.TWILIO_AUTH_TOKEN &&
  process.env.TWILIO_ACCOUNT_SID.startsWith('AC')
) {
  twilioClient = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
}

// SMS webhook endpoint - receives incoming SMS
router.post('/webhook', async (req, res) => {
  try {
    console.log('📱 SMS received:', req.body);

    const { From, Body } = req.body;
    const customerPhone = From;
    const messageText = Body.toLowerCase().trim();

    // Parse SMS text for booking info
    // Example SMS: "Book pickup: Dhanmondi, delivery: Gulshan, name: Masum"
    
    let responseMessage = '';

    if (messageText.includes('book')) {
      // Extract booking details from SMS
      const bookingData = parseSMSBooking(messageText, customerPhone);
      
      console.log('📦 Parsed booking data:', bookingData);

      // TODO: Create booking in Onro when API is available
      // const booking = await createOnroBooking(bookingData);

      // For now, dummy response
      const dummyBookingId = 'SMS_' + Date.now();
      responseMessage = `✅ Booking confirmed! Your ID: ${dummyBookingId}. We'll pick up from ${bookingData.pickup_address} and deliver to ${bookingData.delivery_address}`;

    } else if (messageText.includes('status')) {
      // Check booking status
      responseMessage = '📦 To check status, reply with: STATUS <booking_id>';

    } else {
      // Help message
      responseMessage = `📞 SMS Booking Help:
      
To book: "Book pickup: [address], delivery: [address], name: [your name]"
To check status: "Status [booking_id]"

Need help? Call us!`;
    }

    // Send SMS reply using Twilio
    if (twilioClient) {
      await sendSMS(customerPhone, responseMessage);
    } else {
      console.log('⚠️ Twilio not configured. Would send:', responseMessage);
    }

    // Respond to Twilio with TwiML
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message(responseMessage);

    res.type('text/xml');
    res.send(twiml.toString());

  } catch (error) {
    console.error('❌ SMS webhook error:', error.message);
    
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message('Sorry, there was an error processing your request. Please try again.');
    
    res.type('text/xml');
    res.send(twiml.toString());
  }
});

// Helper function: Parse SMS text for booking details
function parseSMSBooking(text, phone) {
  const data = {
    pickup_address: 'Not provided',
    delivery_address: 'Not provided',
    customer_name: 'Not provided',
    customer_phone: phone,
    parcel_type: 'Document'
  };

  // Extract pickup address
  const pickupMatch = text.match(/pickup:?\s*([^,]+)/i);
  if (pickupMatch) data.pickup_address = pickupMatch[1].trim();

  // Extract delivery address
  const deliveryMatch = text.match(/delivery:?\s*([^,]+)/i);
  if (deliveryMatch) data.delivery_address = deliveryMatch[1].trim();

  // Extract customer name
  const nameMatch = text.match(/name:?\s*([^,]+)/i);
  if (nameMatch) data.customer_name = nameMatch[1].trim();

  return data;
}

// Helper function: Send SMS via Twilio
async function sendSMS(to, message) {
  try {
    if (!twilioClient) {
      console.log('⚠️ Twilio not configured');
      return null;
    }

    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to
    });

    console.log('✅ SMS sent:', result.sid);
    return result;

  } catch (error) {
    console.error('❌ SMS send error:', error.message);
    throw error;
  }
}

// Test endpoint
router.get('/test', (req, res) => {
  res.json({
    status: 'SMS route is working',
    message: 'Ready to receive SMS webhooks from Twilio',
    twilioConfigured: !!twilioClient
  });
});

// Manual SMS send endpoint (for testing)
router.post('/send', async (req, res) => {
  try {
    const { to, message } = req.body;
    
    if (!to || !message) {
      return res.status(400).json({
        error: 'Missing required fields: to, message'
      });
    }

    const result = await sendSMS(to, message);
    
    res.json({
      success: true,
      message: 'SMS sent successfully',
      sid: result?.sid
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router; 
