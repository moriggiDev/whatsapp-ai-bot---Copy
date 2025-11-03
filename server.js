// server.js
require('dotenv').config();
const express = require('express');
const { handleMessage } = require('./handlers/messageHandler');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// Rota principal do webhook
app.post('/webhook', handleMessage);
app.get('/webhook', handleMessage);

// Rota de teste
app.get('/', (req, res) => {
  res.send('✅ Bot do WhatsApp com IA está online!');
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});