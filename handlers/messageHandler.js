// handlers/messageHandler.js
const axios = require('axios');

// Função para gerar resposta com Groq + Llama 4 Scout
async function getAIResponse(prompt) {
  try {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
        messages: [
          {
            role: 'system',
            content: 'Você é um assistente inteligente, útil e educado. Responda de forma clara, direta e em português do Brasil.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 512,
        temperature: 0.6,
        top_p: 0.9
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data.choices[0].message.content.trim();
  } catch (error) {
    console.error('Erro na IA (Groq):', error.response?.data || error.message);
    return 'Desculpe, estou com dificuldades para responder agora. Pode tentar novamente?';
  }
}

// Função para enviar mensagem pelo WhatsApp (descomente quando tiver os tokens)
async function sendWhatsAppMessage(to, body) {
  try {
    await axios.post(
      `https://graph.facebook.com/v20.0/${process.env.PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: 'whatsapp',
        to: to,
        type: 'text',
        text: { body: body }
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );
    console.log(`✅ Mensagem enviada para ${to}`);
  } catch (error) {
    console.error('Erro ao enviar mensagem pelo WhatsApp:', error.response?.data || error.message);
  }
}

// Função principal: processa requisições do webhook
async function handleMessage(req, res) {
  const body = req.body;

  // Resposta à verificação do webhook (GET)
  if (req.query['hub.mode'] === 'subscribe') {
    return res.status(200).send(req.query['hub.challenge']);
  }

  // Processamento de mensagens recebidas (POST)
  if (
    body.object === 'whatsapp_business_account' &&
    body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]
  ) {
    const message = body.entry[0].changes[0].value.messages[0];
    const from = message.from;
    const text = message.text?.body || '';

    console.log(`📩 Mensagem de ${from}: ${text}`);

    if (text) {
      const aiResponse = await getAIResponse(text);
      console.log(`🤖 IA respondeu: ${aiResponse}`);

      // ⚠️ Só descomente a linha abaixo quando tiver:
      // - Número de teste funcionando no Meta
      // - WHATSAPP_TOKEN e PHONE_NUMBER_ID preenchidos no .env
       await sendWhatsAppMessage(from, aiResponse);
    }

    return res.status(200).send('EVENT_RECEIVED');
  }

  return res.status(200).send('OK');
}

module.exports = { handleMessage };