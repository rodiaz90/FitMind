const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');

dotenv.config();

const app = express();

// Configuración de CORS
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));
app.use(express.json());

// Inicialización de Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// Ruta para ChatGPT
app.post('/api/chat', async (req, res) => {
  console.log('Mensaje recibido:', req.body.message);
  try {
    const { message } = req.body;
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: message }]
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    res.json({ content: response.data.choices[0].message.content });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al procesar la solicitud' });
  }
});

// Rutas de autenticación (movidas fuera del middleware /api/supabase/*)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    if (error) throw error;
    res.json({ user: data.user, session: data.session });
  } catch (error) {
    console.error('Error de login:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/auth/user', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Token no proporcionado' });
    }
    const token = authHeader.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error) throw error;
    res.json({ user });
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(401).json({ error: error.message });
  }
});

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });
    if (error) throw error;
    res.json({ user: data.user, session: data.session });
  } catch (error) {
    console.error('Error de registro:', error);
    res.status(400).json({ error: error.message });
  }
});

// Ruta para operaciones de datos
app.post('/api/data/:table', async (req, res) => {
  try {
    const { table } = req.params;
    const { action, data, filters, single } = req.body;
    
    let query = supabase.from(table);
    
    switch(action) {
      case 'select':
        query = query.select(data);
        if (filters && filters.length > 0) {
          filters.forEach(filter => {
            if (filter.operator === 'eq') {
              query = query.eq(filter.column, filter.value);
            }
          });
        }
        if (single) {
          query = query.single();
        }
        break;
      case 'insert':
        query = query.insert(data);
        break;
      case 'update':
        query = query.update(data).match(filters); // 'filters' se usa aquí
        break;
      default:
        throw new Error('Acción no válida');
    }
    
    const result = await query;
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Ruta para Supabase proxy (modificada para no interferir con las rutas de auth)
app.post('/api/supabase/*', async (req, res) => {
  try {
    const path = req.path.replace('/api/supabase/', '');
    const result = await supabase.from(path).select('*');
    res.json(result);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en la operación de Supabase' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});