import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext'; // Context must be created first
import { ThemeProvider } from './context/ThemeContext'; // Context must be created first
import App from './App.jsx';
// Import your CSS files directly here
import './index.css';         // This should contain ONLY Tailwind directives
// import './styles/index.css'; // This contains your custom theme and variables

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);