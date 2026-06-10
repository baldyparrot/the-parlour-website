import React from 'react';
import { createRoot } from 'react-dom/client';
import LiteracyGame from './pages/LiteracyGame';
import './standalone.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <LiteracyGame />
  </React.StrictMode>
);
