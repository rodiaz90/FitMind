import axios from 'axios';

const API_KEY = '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'; // ⚠️ No pongas esto en el frontend final, solo mientras desarrollas

export const sendMessageToChatGPT = async (userMessage) => {
  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo', // Cambiado de 'gpt-4' a 'gpt-3.5-turbo'
        messages: [
          { role: 'user', content: userMessage }
        ]
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('Error al conectar con ChatGPT:', error.response?.data || error.message);
    return 'Lo siento, hubo un error al procesar tu mensaje.';
  }
};
