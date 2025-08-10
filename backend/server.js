require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { nanoid } = require('nanoid');
const validUrl = require('valid-url');
const app = express();
app.use(cors());
app.use(express.json());

const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/urlshortener';
mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> console.log('Mongo connected'))
  .catch(err => console.error(err));

const urlSchema = new mongoose.Schema({
  longUrl: { type: String, required: true },
  shortCode: { type: String, required: true, unique: true, index: true },
  createdAt: { type: Date, default: Date.now },
  clicks: { type: Number, default: 0 }
});
const Url = mongoose.model('Url', urlSchema);

app.post('/api/shorten', async (req, res) => {
  try {
    const { longUrl } = req.body;
    if (!longUrl || !validUrl.isWebUri(longUrl)) {
      return res.status(400).json({ error: 'Invalid URL' });
    }
    let urlDoc = await Url.findOne({ longUrl });
    if (urlDoc) {
      return res.json({ shortCode: urlDoc.shortCode, shortUrl: `${process.env.BASE_URL || 'http://localhost:3000'}/${urlDoc.shortCode}`});
    }
    let shortCode;
    while (true) {
      shortCode = nanoid(6);
      const exists = await Url.findOne({ shortCode });
      if (!exists) break;
    }
    urlDoc = new Url({ longUrl, shortCode });
    await urlDoc.save();
    res.json({ shortCode, shortUrl: `${process.env.BASE_URL || 'http://localhost:3000'}/${shortCode}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/:shortcode', async (req, res) => {
  try {
    const { shortcode } = req.params;
    const urlDoc = await Url.findOne({ shortCode: shortcode });
    if (!urlDoc) return res.status(404).send('Not found');
    urlDoc.clicks += 1;
    await urlDoc.save();
    res.redirect(301, urlDoc.longUrl);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.get('/api/urls', async (req, res) => {
  const token = req.headers['x-admin-token'];
  if (token !== (process.env.ADMIN_TOKEN || 'secret-token')) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  const urls = await Url.find().sort({ createdAt: -1 });
  res.json(urls);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
