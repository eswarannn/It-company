const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname)));

const submissions = [];

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/api/contact', (req, res) => {
  const { name, email, phone, company, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: 'Name, email, and message are required.' });
  }

  const submission = {
    id: Date.now().toString(36),
    name,
    email,
    phone: phone || 'Not provided',
    company: company || 'Not provided',
    message,
    createdAt: new Date().toISOString()
  };

  submissions.push(submission);

  console.log('New contact form submission:', submission);

  return res.status(200).json({ success: true, message: 'Message received successfully.', submission });
});

app.get('/api/contact', (req, res) => {
  res.json({ success: true, submissions });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
