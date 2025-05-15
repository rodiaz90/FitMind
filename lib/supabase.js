import axios from 'axios';

const API_URL = 'http://192.168.1.68:3000/api';  // Usa la misma URL que en chatGptService

export const supabaseClient = {
  auth: {
    signInWithPassword: async (credentials) => {
      const response = await axios.post(`${API_URL}/auth/login`, credentials);
      return response.data;
    },
    signUp: async (credentials) => {
      const response = await axios.post(`${API_URL}/auth/signup`, credentials);
      return response.data;
    }
  },
  from: (table) => ({
    select: async (columns = '*') => {
      const response = await axios.post(`${API_URL}/data/${table}`, {
        action: 'select',
        data: columns
      });
      return response.data;
    },
    insert: async (data) => {
      const response = await axios.post(`${API_URL}/data/${table}`, {
        action: 'insert',
        data
      });
      return response.data;
    },
    update: async (data, filters) => {
      const response = await axios.post(`${API_URL}/data/${table}`, {
        action: 'update',
        data,
        filters
      });
      return response.data;
    }
  })
};
