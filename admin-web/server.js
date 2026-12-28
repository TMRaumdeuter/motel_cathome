const express = require('express');
const path = require('node:path');

const app = express();
const PORT = process.env.ADMIN_PORT || 3001;

// Phục vụ giao diện web tĩnh chuyên dụng của Admin
app.use(express.static(path.join(__dirname, 'public')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🛡️  HỆ THỐNG QUẢN TRỊ ADMIN HOMESTAY ĐANG HOẠT ĐỘNG:`);
  console.log(`👉 Truy cập Admin Portal tại: http://localhost:${PORT}`);
  console.log(`====================================================`);
});

