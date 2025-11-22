const express = require('express');
const router = express.Router();
const axios = require('axios');

// Vapi webhook endpoint - handles voice call requests
router.post('/webhook', async (req, res) => {
  try {
    console.log('📞 Vapi webhook received:', JSON.stringify(req.body, null, 2));

    const { message, call } = req.body;

    // Extract booking details from Vapi conversation
    const bookingData = {
      pickup_address: message?.pickup_address || 'Not provided',
      delivery_address: message?.delivery_address || 'Not provided',
      customer_name: message?.customer_name || 'Not provided',
      customer_phone: call?.customer?.number || 'Not provided',
      parcel_type: message?.parcel_type || 'Document'
    };

    console.log('📦 Extracted booking data:', bookingData);

    // TODO: Call Onro API when credentials are available
    // const onroResponse = await createOnroBooking(bookingData);

    // For now, return dummy response
    const dummyBookingId = 'BOOK_' + Date.now();

    res.json({
      success: true,
      booking_id: dummyBookingId,
      message: `Booking created successfully! Your booking ID is ${dummyBookingId}`,
      data: bookingData
    });

  } catch (error) {
    console.error('❌ Vapi webhook error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Test endpoint
router.get('/test', (req, res) => {
  res.json({
    status: 'Vapi route is working',
    message: 'Ready to receive webhook calls from Vapi'
  });
});

module.exports = router;
