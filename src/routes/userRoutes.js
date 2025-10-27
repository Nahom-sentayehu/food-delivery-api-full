const express = require('express'); // ✅ make sure express is installed
const router = express.Router();     // ✅ router must be declared after express

// Simple test route
router.get('/', (req, res) => {
  res.json({ message: 'User route working fine!' });
});

module.exports = router;            // ✅ export router
