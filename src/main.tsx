import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { GoldLayer } from './gold/GoldLayer';
import { AngelLayer } from './angel/AngelLayer';
import { getAngelPlayer } from './angel/player';
import './styles.css';

// Register the PWA worker so new deployments activate automatically.
registerSW({ immediate: true });

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <GoldLayer />
      <AngelLayer name={() => getAngelPlayer().name} variant={() => getAngelPlayer().variant} skin={() => getAngelPlayer().skin} />
    </BrowserRouter>
  </React.StrictMode>
);