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
    const { action, data: requestData, filters, single, select: selectFields = '*' } = req.body; // Renombrado data a requestData
    
    let query = supabase.from(table);
    
    switch(action) {
      case 'select':
        query = query.select(requestData || selectFields); // requestData aquí son las columnas a seleccionar
        if (filters && filters.length > 0) {
          filters.forEach(filter => {
            if (filter.operator === 'eq') {
              query = query.eq(filter.column, filter.value);
            }
            // Aquí podrías añadir más operadores de filtro si los necesitas (gt, lt, etc.)
          });
        }
        if (single) {
          query = query.single();
        }
        break;
      case 'insert':
        query = query.insert(requestData).select(selectFields); // Añadido .select()
        break;
      case 'update':
        query = query.update(requestData);
        if (filters && Array.isArray(filters)) {
          filters.forEach(filter => {
            if (filter.operator === 'eq') {
              query = query.eq(filter.column, filter.value);
            }
            // Aquí podrías añadir más operadores de filtro si los necesitas (gt, lt, etc.)
          });
        } else if (filters && typeof filters === 'object' && Object.keys(filters).length > 0) {
          query = query.match(filters);
        }
        query = query.select(selectFields); // Añadido .select()
        break;
      case 'delete':
        query = query.delete();
        if (filters && Array.isArray(filters)) {
          filters.forEach(filter => {
            if (filter.operator === 'eq') {
              query = query.eq(filter.column, filter.value);
            }
            // Añadir más operadores si es necesario
          });
        } else if (filters && typeof filters === 'object' && Object.keys(filters).length > 0) {
          query = query.match(filters);
        }
        // Opcionalmente, .select() para devolver los items eliminados, si es necesario
        // query = query.select(selectFields); 
        break;
      default:
        return res.status(400).json({ error: { message: 'Acción no válida' } });
    }
    
    const { data: queryResultData, error: queryError } = await query;

    if (queryError) {
      console.error(`Supabase error for table ${table}, action ${action}:`, queryError);
      return res.status(400).json({ data: null, error: { message: queryError.message, details: queryError.details, code: queryError.code } });
    }
    
    res.json({ data: queryResultData, error: null });

  } catch (error) { // Captura de errores generales del bloque try
    console.error('Server error in /api/data/:table :', error);
    res.status(500).json({ data: null, error: { message: error.message || 'Error interno del servidor' } });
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