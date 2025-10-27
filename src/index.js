require('dotenv').config();     // ✅ load .env
const app = require('./app');   // ✅ load app.js

const PORT = process.env.PORT || 3000;   // ✅ define PORT properly

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
