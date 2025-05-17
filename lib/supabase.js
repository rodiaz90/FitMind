import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.1.68:3000/api';

export const supabase = {
  auth: {
    signInWithPassword: async ({ email, password }) => {
      try {
        const response = await axios.post(`${API_URL}/auth/login`, { email, password });
        if (response.data.error) {
          throw new Error(response.data.error);
        }
        // Guardar el token usando AsyncStorage
        if (response.data.session?.access_token) {
          await AsyncStorage.setItem('supabase.auth.token', response.data.session.access_token);
        }
        return { data: response.data, error: null };
      } catch (error) {
        console.error('Error de autenticación:', error);
        return { data: null, error: error.response?.data?.error || error.message };
      }
    },
    signUp: async ({ email, password }) => {
      try {
        const response = await axios.post(`${API_URL}/auth/signup`, { email, password });
        if (response.data.error) {
          throw new Error(response.data.error);
        }
        // Guardar el token usando AsyncStorage
        if (response.data.session?.access_token) {
          await AsyncStorage.setItem('supabase.auth.token', response.data.session.access_token);
        }
        return { data: response.data, error: null };
      } catch (error) {
        console.error('Error de registro:', error);
        return { data: null, error: error.response?.data?.error || error.message };
      }
    },
    getUser: async () => {
      try {
        const token = await AsyncStorage.getItem('supabase.auth.token');
        const response = await axios.get(`${API_URL}/auth/user`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (response.data.error) {
          throw new Error(response.data.error);
        }
        return { data: response.data, error: null };
      } catch (error) {
        console.error('Error al obtener usuario:', error);
        return { data: null, error: error.response?.data?.error || error.message };
      }
    }
  },
  from: (table) => {
    const query = {
      table,
      filters: []
    };

    return {
      select: (columns = '*') => {
        query.columns = columns;
        return {
          eq: (column, value) => {
            query.filters.push({ column, operator: 'eq', value });
            return {
              single: async () => {
                const response = await axios.post(`${API_URL}/data/${table}`, {
                  action: 'select',
                  data: columns,
                  filters: query.filters,
                  single: true
                });
                return response.data;
              }
            };
          }
        };
      },
      insert: async (data) => {
        const response = await axios.post(`${API_URL}/data/${table}`, {
          action: 'insert',
          data
        });
        return response.data;
      },
      update: async (data, filters) => { // Espera 'data' y 'filters'
        const response = await axios.post(`${API_URL}/data/${table}`, {
          action: 'update',
          data,
          filters // 'filters' se usa para la condición de la actualización
        });
        return response.data; // Devuelve directamente la respuesta del backend
      }
    };
  }
};
