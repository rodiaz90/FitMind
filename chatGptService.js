import axios from 'axios';

const API_URL = 'http://192.168.1.68:3000/api';  // Reemplaza con tu IP local

export const sendMessageToChatGPT = async (userMessage) => {
  try {
    const response = await axios.post(
      `${API_URL}/chat`,
      { message: userMessage },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 30000 // Aumentado a 30 segundos
      }
    );

    if (!response.data || !response.data.content) {
      console.error('Respuesta inválida:', response);
      throw new Error('Respuesta inválida del servidor');
    }

    return response.data.content;
  } catch (error) {
    console.error('Error detallado:', {
      mensaje: error.message,
      código: error.code,
      respuesta: error.response,
      configuración: error.config
    });

    if (error.code === 'ECONNREFUSED') {
      throw new Error('No se pudo conectar al servidor. Asegúrate de que el servidor backend esté corriendo en el puerto 3000.');
    }
    
    if (error.response?.status === 500) {
      throw new Error('Error interno del servidor. Verifica la configuración de OpenAI API.');
    }

    throw new Error(`Error al conectar con el servidor: ${error.message}`);
  }
};
