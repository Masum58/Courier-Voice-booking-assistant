const express = require('express');
const router = express.Router();
const axios = require('axios');

// Onro API configuration
const ONRO_API_URL = process.env.ONRO_API_URL || 'https://api.onro.com/v1';
const ONRO_API_KEY = process.env.ONRO_API_KEY || 'your_api_key_here';

// Create new booking in Onro
async function createBooking(bookingData) {
  try {
    console.log('📦 Creating Onro booking:', bookingData);

    // Check if Onro API is configured
    if (!ONRO_API_KEY || ONRO_API_KEY === 'your_api_key_here') {
      console.log('⚠️ Onro API not configured yet - returning dummy data');
      
      // Return dummy response for testing
      return {
        success: true,
        booking_id: 'ONRO_DUMMY_' + Date.now(),
        status: 'pending',
        message: 'Booking created (dummy mode - Onro API not configured)',
        data: bookingData
      };
    }

    // Real Onro API call
    const response = await axios.post(
      `${ONRO_API_URL}/bookings`,
      {
        pickup_address: bookingData.pickup_address,
        delivery_address: bookingData.delivery_address,
        customer_name: bookingData.customer_name,
        customer_phone: bookingData.customer_phone,
        parcel_type: bookingData.parcel_type || 'Document'
      },
      {
        headers: {
          'Authorization': `Bearer ${ONRO_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('✅ Onro booking created:', response.data);

    return {
      success: true,
      booking_id: response.data.id || response.data.booking_id,
      status: response.data.status,
      data: response.data
    };

  } catch (error) {
    console.error('❌ Onro API error:', error.message);
    
    // Return error details
    return {
      success: false,
      error: error.response?.data || error.message,
      message: 'Failed to create booking in Onro'
    };
  }
}

// Get booking status from Onro
async function getBookingStatus(bookingId) {
  try {
    console.log('🔍 Fetching booking status:', bookingId);

    if (!ONRO_API_KEY || ONRO_API_KEY === 'your_api_key_here') {
      // Dummy response
      return {
        success: true,
        booking_id: bookingId,
        status: 'in_transit',
        message: 'Booking status (dummy mode)'
      };
    }

    // Real Onro API call
    const response = await axios.get(
      `${ONRO_API_URL}/bookings/${bookingId}`,
      {
        headers: {
          'Authorization': `Bearer ${ONRO_API_KEY}`
        }
      }
    );

    console.log('✅ Booking status:', response.data);

    return {
      success: true,
      booking_id: bookingId,
      status: response.data.status,
      data: response.data
    };

  } catch (error) {
    console.error('❌ Get booking error:', error.message);
    
    return {
      success: false,
      error: error.response?.data || error.message,
      message: 'Failed to fetch booking status'
    };
  }
}

// Update booking in Onro
async function updateBooking(bookingId, updates) {
  try {
    console.log('📝 Updating booking:', bookingId, updates);

    if (!ONRO_API_KEY || ONRO_API_KEY === 'your_api_key_here') {
      return {
        success: true,
        booking_id: bookingId,
        message: 'Booking updated (dummy mode)'
      };
    }

    const response = await axios.patch(
      `${ONRO_API_URL}/bookings/${bookingId}`,
      updates,
      {
        headers: {
          'Authorization': `Bearer ${ONRO_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('✅ Booking updated:', response.data);

    return {
      success: true,
      booking_id: bookingId,
      data: response.data
    };

  } catch (error) {
    console.error('❌ Update booking error:', error.message);
    
    return {
      success: false,
      error: error.response?.data || error.message
    };
  }
}

// Cancel booking in Onro
async function cancelBooking(bookingId) {
  try {
    console.log('🚫 Canceling booking:', bookingId);

    if (!ONRO_API_KEY || ONRO_API_KEY === 'your_api_key_here') {
      return {
        success: true,
        booking_id: bookingId,
        message: 'Booking cancelled (dummy mode)'
      };
    }

    const response = await axios.delete(
      `${ONRO_API_URL}/bookings/${bookingId}`,
      {
        headers: {
          'Authorization': `Bearer ${ONRO_API_KEY}`
        }
      }
    );

    console.log('✅ Booking cancelled:', response.data);

    return {
      success: true,
      booking_id: bookingId,
      message: 'Booking cancelled successfully'
    };

  } catch (error) {
    console.error('❌ Cancel booking error:', error.message);
    
    return {
      success: false,
      error: error.response?.data || error.message
    };
  }
}

// API Routes

// Test endpoint
router.get('/test', (req, res) => {
  res.json({
    status: 'Onro route is working',
    message: 'Ready to interact with Onro API',
    configured: ONRO_API_KEY !== 'your_api_key_here',
    api_url: ONRO_API_URL
  });
});

// Create booking endpoint
router.post('/booking', async (req, res) => {
  try {
    const result = await createBooking(req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get booking status endpoint
router.get('/booking/:id', async (req, res) => {
  try {
    const result = await getBookingStatus(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Update booking endpoint
router.patch('/booking/:id', async (req, res) => {
  try {
    const result = await updateBooking(req.params.id, req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Cancel booking endpoint
router.delete('/booking/:id', async (req, res) => {
  try {
    const result = await cancelBooking(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Export functions for use in other routes
module.exports = router;
module.exports.createBooking = createBooking;
module.exports.getBookingStatus = getBookingStatus;
module.exports.updateBooking = updateBooking;
module.exports.cancelBooking = cancelBooking;
