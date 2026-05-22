require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');

connectDB();

const PORT = process.env.PORT || 3000;  // ✅ dynamic port
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});