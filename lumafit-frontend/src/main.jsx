import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { WishlistProvider } from './context/WishlistContext.jsx'; // ← ADD THIS

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <WishlistProvider>   {/* ← ADD THIS */}
          <App />
        </WishlistProvider>  {/* ← ADD THIS */}
      </ThemeProvider>
    </AuthProvider>
  </React.StrictMode>
);