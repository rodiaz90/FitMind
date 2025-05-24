import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.1.68:3000/api';

export const supabase = {
  auth: { // This section remains exactly as you provided
    signInWithPassword: async ({ email, password }) => {
      try {
        const response = await axios.post(`${API_URL}/auth/login`, { email, password });
        if (response.data.error) {
          throw new Error(response.data.error);
        }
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
        // It's good practice to check if the token exists before making the call
        if (!token) {
          return { data: null, error: { message: 'No token found' } };
        }
        const response = await axios.get(`${API_URL}/auth/user`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        // The backend /api/auth/user should return { user: userData } or { error: ... }
        // So response.data would be { user: ... } or { error: ... }
        // If response.data.error exists, it's an error from the backend logic for getUser
        if (response.data.error) {
          // This error is one defined by your backend's /api/auth/user route
          throw new Error(response.data.error.message || response.data.error);
        }
        // If your backend returns { user: object }, then response.data itself is what getUser should return.
        // If backend returns { user: object, session: object }, adjust accordingly.
        // Assuming backend returns { user: object } on success for this route:
        return { data: { user: response.data.user }, error: null };
      } catch (error) {
        console.error('Error al obtener usuario:', error);
        // error.response.data.error would be from Axios if the HTTP request itself failed (e.g. 401)
        // error.message would be for other errors (e.g., network, or the one thrown above)
        return { data: null, error: { message: error.response?.data?.error || error.message } };
      }
    }
  },
  from: (table) => {
    // State for building the select query
    const currentSelectBuilderState = {
      table,
      columns: '*',
      filters: []
    };

    // This object is returned by select().eq() and allows further chaining or execution
    const selectExecutor = {
      eq: (column, value) => {
        currentSelectBuilderState.filters.push({ column, operator: 'eq', value });
        return selectExecutor; // Allows chaining .eq().eq() or awaiting/calling .single()
      },
      // Makes `await supabase.from().select().eq()` work for multiple records
      async then(resolve, reject) {
        try {
          const response = await axios.post(`${API_URL}/data/${currentSelectBuilderState.table}`, {
            action: 'select',
            data: currentSelectBuilderState.columns,
            filters: currentSelectBuilderState.filters,
            single: false // Fetch multiple records
          });
          // response.data is the { data, error, ... } object from your backend
          resolve(response.data); 
        } catch (error) { // Axios network error or similar
          reject({ data: null, error: { message: error.message, details: 'Axios request failed' } });
        }
      },
      // For `await supabase.from().select().eq().single()`
      single: async () => {
        try {
          const response = await axios.post(`${API_URL}/data/${currentSelectBuilderState.table}`, {
            action: 'select',
            data: currentSelectBuilderState.columns,
            filters: currentSelectBuilderState.filters,
            single: true // Fetch a single record
          });
          return response.data; // Returns the { data, error, ... } object
        } catch (error) {
          return { data: null, error: { message: error.message, details: 'Axios request failed' } };
        }
      }
      // You could add other filter methods like .gt(), .lt(), .like() here, returning selectExecutor
    };

    return {
      select: (columns = '*') => {
        currentSelectBuilderState.columns = columns;
        currentSelectBuilderState.filters = []; // Reset filters for a new select chain
        return selectExecutor; // Return the executor object
      },
      insert: async (data) => { // Remains as you provided
        const response = await axios.post(`${API_URL}/data/${table}`, {
          action: 'insert',
          data
        });
        return response.data; // This is the { data, error, ... } object from backend
      },
      update: async (data, filters) => { // Remains as you provided
        const response = await axios.post(`${API_URL}/data/${table}`, {
          action: 'update',
          data,
          filters
        });
        return response.data; // This is the { data, error, ... } object from backend
      },
      delete: async (filters) => { // NEW method for delete operations
        try {
          const response = await axios.post(`${API_URL}/data/${table}`, {
            action: 'delete',
            filters // Filters to specify which record(s) to delete
          });
          return response.data; // This is the { data, error, ... } object from backend
        } catch (error) {
          return { data: null, error: { message: error.message, details: 'Axios request failed' } };
        }
      }
    };
  }
};
