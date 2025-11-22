// Helper utility functions

// Format phone number to international format
function formatPhoneNumber(phone) {
  if (!phone) return null;
  
  // Remove all non-numeric characters
  let cleaned = phone.replace(/\D/g, '');
  
  // Add country code if not present (assuming Bangladesh +880)
  if (!cleaned.startsWith('880') && !cleaned.startsWith('+880')) {
    // Remove leading 0 if present
    if (cleaned.startsWith('0')) {
      cleaned = cleaned.substring(1);
    }
    cleaned = '880' + cleaned;
  }
  
  // Remove + if present
  cleaned = cleaned.replace('+', '');
  
  return '+' + cleaned;
}

// Validate booking data
function validateBookingData(data) {
  const errors = [];
  
  if (!data.pickup_address || data.pickup_address === 'Not provided') {
    errors.push('Pickup address is required');
  }
  
  if (!data.delivery_address || data.delivery_address === 'Not provided') {
    errors.push('Delivery address is required');
  }
  
  if (!data.customer_phone || data.customer_phone === 'Not provided') {
    errors.push('Customer phone number is required');
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

// Generate booking ID
function generateBookingId(prefix = 'BOOK') {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `${prefix}_${timestamp}_${random}`;
}

// Format date to readable string
function formatDate(date) {
  if (!date) date = new Date();
  
  const options = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  
  return new Date(date).toLocaleDateString('en-US', options);
}

// Parse address from text
function parseAddress(text) {
  // Remove common prefixes
  text = text.replace(/pickup:?|delivery:?|from:?|to:?/gi, '').trim();
  
  // Capitalize first letter
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Log with timestamp
function log(message, data = null) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`);
  if (data) {
    console.log(JSON.stringify(data, null, 2));
  }
}

// Extract booking info from natural language text
function extractBookingInfo(text) {
  const info = {
    pickup_address: null,
    delivery_address: null,
    customer_name: null,
    parcel_type: null
  };
  
  // Extract pickup
  const pickupMatch = text.match(/pickup:?\s*([^,;.]+)/i) || 
                      text.match(/from:?\s*([^,;.]+)/i);
  if (pickupMatch) {
    info.pickup_address = pickupMatch[1].trim();
  }
  
  // Extract delivery
  const deliveryMatch = text.match(/delivery:?\s*([^,;.]+)/i) || 
                        text.match(/to:?\s*([^,;.]+)/i);
  if (deliveryMatch) {
    info.delivery_address = deliveryMatch[1].trim();
  }
  
  // Extract name
  const nameMatch = text.match(/name:?\s*([^,;.]+)/i);
  if (nameMatch) {
    info.customer_name = nameMatch[1].trim();
  }
  
  // Extract parcel type
  const parcelMatch = text.match(/parcel:?\s*([^,;.]+)/i) || 
                      text.match(/type:?\s*([^,;.]+)/i);
  if (parcelMatch) {
    info.parcel_type = parcelMatch[1].trim();
  } else {
    info.parcel_type = 'Document'; // Default
  }
  
  return info;
}

// Check if string contains booking keywords
function isBookingRequest(text) {
  const keywords = ['book', 'booking', 'courier', 'delivery', 'pickup', 'send', 'parcel'];
  const lowerText = text.toLowerCase();
  return keywords.some(keyword => lowerText.includes(keyword));
}

// Check if string is asking for status
function isStatusRequest(text) {
  const keywords = ['status', 'track', 'where', 'location', 'check'];
  const lowerText = text.toLowerCase();
  return keywords.some(keyword => lowerText.includes(keyword));
}

// Sanitize input to prevent injection
function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  
  // Remove special characters that could cause issues
  return input.replace(/[<>\"\']/g, '').trim();
}

// Create response message for customer
function createResponseMessage(type, data) {
  switch(type) {
    case 'booking_success':
      return `✅ Booking confirmed!\n\nBooking ID: ${data.booking_id}\nPickup: ${data.pickup_address}\nDelivery: ${data.delivery_address}\n\nWe'll contact you shortly!`;
      
    case 'booking_error':
      return `❌ Sorry, we couldn't create your booking.\n\nReason: ${data.error}\n\nPlease try again or call us for assistance.`;
      
    case 'status_found':
      return `📦 Booking Status\n\nID: ${data.booking_id}\nStatus: ${data.status}\nLast Updated: ${formatDate(data.updated_at)}`;
      
    case 'status_not_found':
      return `❌ Booking not found.\n\nPlease check your booking ID and try again.`;
      
    case 'help':
      return `📞 SMS Booking Help\n\n` +
             `To book: "Book pickup: [address], delivery: [address], name: [your name]"\n\n` +
             `To check status: "Status [booking_id]"\n\n` +
             `Need assistance? Call us!`;
      
    default:
      return 'Thank you for contacting us. How can we help you?';
  }
}

module.exports = {
  formatPhoneNumber,
  validateBookingData,
  generateBookingId,
  formatDate,
  parseAddress,
  log,
  extractBookingInfo,
  isBookingRequest,
  isStatusRequest,
  sanitizeInput,
  createResponseMessage
}; 
