import React from 'react';
import CityGame from '../game/CityGame';

const GamePage: React.FC = () => (
  <div style={{
    minHeight: '100vh',
    background: '#0a0a1a',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    fontFamily: 'sans-serif',
  }}>
    <div style={{
      color: '#ffdd00', fontSize: 13, marginBottom: 12,
      letterSpacing: 2, textTransform: 'uppercase', opacity: 0.7,
    }}>
      🚗 City Helper — Top-Down Adventure
    </div>
    <div style={{
      boxShadow: '0 0 60px rgba(100,180,255,0.3), 0 0 120px rgba(100,100,255,0.15)',
      borderRadius: 4,
      overflow: 'hidden',
    }}>
      <CityGame />
    </div>
    <div style={{
      marginTop: 16, color: 'rgba(255,255,255,0.35)',
      fontSize: 12, textAlign: 'center',
    }}>
      WASD / Arrow Keys = Drive &nbsp;|&nbsp; SPACE = Talk &amp; Deliver &nbsp;|&nbsp; P = Pause / Menu
    </div>
  </div>
);

export default GamePage;
