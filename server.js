// Load environment variables
require('dotenv').config();
const express = require('express');
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import routes
const vapiRoutes = require('./routes/vapi');
const smsRoutes = require('./routes/sms');
const onroRoutes = require('./routes/onro');

// Use routes
app.use('/api/vapi', vapiRoutes);
app.use('/api/sms', smsRoutes);
app.use('/api/onro', onroRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'Server is running',
    message: 'SMS + IVR Booking System',
    endpoints: {
      vapi_webhook: '/api/vapi/webhook',
      sms_webhook: '/api/sms/webhook',
      onro_test: '/api/onro/test'
    }
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📞 Vapi webhook: http://localhost:${PORT}/api/vapi/webhook`);
  console.log(`📱 SMS webhook: http://localhost:${PORT}/api/sms/webhook`);
});

// Error handling
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message
  });
}); 
