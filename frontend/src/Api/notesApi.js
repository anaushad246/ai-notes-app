// src/Api/notesApi.js
import { Capacitor } from '@capacitor/core';
import { CapacitorHttp } from '@capacitor/core';
import axios from 'axios';
import { tokenManager } from '../utils/tokenManager'; // We still need this for storage
// Find and replace your current API_URL definition with this:
// const API_URL = 'http://10.148.217.83:8080/api/v1';
const API_URL = import.meta.env.VITE_API_URL || 'https://ai-notes-app-bv2.onrender.com/api/v1';
// Replace your API_URL definition with this line
// const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://10.148.217.83:8080/api/v1';

// This variable will hold the token for immediate access, avoiding storage delays.
let inMemoryToken = null;

// Function to load the token from storage at startup
export const loadToken = async () => {
    inMemoryToken = await tokenManager.get();
    return inMemoryToken;
};

// Functions to update the in-memory token
export const setToken = (token) => {
    inMemoryToken = token;
    tokenManager.set(token); // We still save to storage for persistence
};

export const clearToken = () => {
    inMemoryToken = null;
    tokenManager.clear(); // Clear from storage as well
};


// --- Universal API Client ---
const apiClient = {
    async request(options) {
        const headers = { ...options.headers };
        if (inMemoryToken) { // Use the fast in-memory token
            headers['Authorization'] = `Bearer ${inMemoryToken}`;
        }

        if (Capacitor.isNativePlatform()) {
            const capacitorOptions = {
                ...options,
                url: `${API_URL}${options.url}`,
                headers: { 'Content-Type': 'application/json', ...headers },
            };
            try {
                const response = await CapacitorHttp.request(capacitorOptions);
                return response;
            } catch (error) {
                console.error('API request failed:', error);
                throw error;
            }
        } else {
            const axiosOptions = { ...options, headers };
            return axios.create({ baseURL: API_URL, withCredentials: true }).request(axiosOptions);
        }
    },
    get(url, options) { return this.request({ ...options, method: 'GET', url }); },
    post(url, data, options) { return this.request({ ...options, method: 'POST', url, data }); },
    patch(url, data, options) { return this.request({ ...options, method: 'PATCH', url, data }); },
    delete(url, options) { return this.request({ ...options, method: 'DELETE', url }); },
};

// Export all your API functions
export { apiClient as api };
export const loginUser = (data) => apiClient.post('/users/login', data);
export const registerUser = (data) => apiClient.post('/users/register', data);
export const logoutUser = (data) => apiClient.post('/users/logout', data);
export const getCurrentUser = () => apiClient.get('/users/current-user');
export const swrFetcher = (url) => apiClient.get(url).then(res => res.data);
export const createNote = (data) => apiClient.post('/notes', data);
export const updateNote = (noteId, data) => apiClient.patch(`/notes/${noteId}`, data);
export const deleteNote = (noteId) => apiClient.delete(`/notes/${noteId}`);
export const deleteMultipleNotes = (noteIds) => apiClient.delete('/notes', { data: { noteIds } });
export const summarizeNote = (noteId) => apiClient.post(`/notes/${noteId}/summarize`);
export const retagNote = (noteId) => apiClient.post(`/notes/${noteId}/retag`);
export const embedNote = (noteId) => apiClient.post(`/notes/${noteId}/embed`);
export const searchNotes = (query) => apiClient.get(`/notes/search?query=${encodeURIComponent(query)}`);
export const fetchNotebooks = () => apiClient.get('/notebooks');
export const createNotebook = (name) => apiClient.post('/notebooks', { name });
export const updateNotebook = (notebookId, name) => apiClient.patch(`/notebooks/${notebookId}`, { name });
export const deleteNotebook = (notebookId) => apiClient.delete(`/notebooks/${notebookId}`);
export const googleLogin = (idToken) => apiClient.post('/auth/google/token', { idToken });
// --- Add this new function to your notesApi.js file ---
// import { Capacitor } from '@capacitor/core';

// Helper function to convert blob to base64


export const transcribeAndSummarizeAudio = async (audioBlob) => {
  console.log('=== Preparing Audio Upload ===');
  console.log('Blob type:', audioBlob.type);
  console.log('Blob size:', audioBlob.size);
  
  // Use FormData for both web and native - NO base64 conversion
  const formData = new FormData();
  const extension = audioBlob.type.split('/')[1] || 'webm';
  const filename = `recording.${extension}`;
  formData.append('audio', audioBlob, filename);

  console.log('Uploading audio file...');

  return apiClient.post('/notes/transcribe-summarize', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};