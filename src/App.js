import React, { useState } from 'react';
import './App.css';
import Home from './components/Home';
import FormularioTransaccion from './components/FormularioTransaccion';
import Estadisticas from './components/Estadisticas';
import Fiados from './components/Fiados';

function App() {
  const [vista, setVista] = useState('home'); // 'home', 'ingreso', 'egreso', 'caja', 'fiados'
  const [refresh, setRefresh] = useState(0);

  const handleRefresh = () => {
    setRefresh(prev => prev + 1);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>🎰 Sistema Quiniela</h1>
        <nav>
          <button onClick={() => setVista('home')} className={vista === 'home' ? 'active' : ''}>
            Inicio
          </button>
          <button onClick={() => setVista('fiados')} className={vista === 'fiados' ? 'active' : ''}>
            📝 Fiados
          </button>
          <button onClick={() => setVista('caja')} className={vista === 'caja' ? 'active' : ''}>
            📊 Caja
          </button>
        </nav>
      </header>

      <main>
        {vista === 'home' && <Home setVista={setVista} />}
        
        {vista === 'ingreso' && (
          <FormularioTransaccion 
            tipo="ingreso" 
            setVista={setVista}
            onSuccess={handleRefresh}
          />
        )}
        
        {vista === 'egreso' && (
          <FormularioTransaccion 
            tipo="egreso" 
            setVista={setVista}
            onSuccess={handleRefresh}
          />
        )}
        
        {vista === 'fiados' && <Fiados refresh={refresh} />}
        
        {vista === 'caja' && <Estadisticas refresh={refresh} />}
      </main>
    </div>
  );
}

export default App;