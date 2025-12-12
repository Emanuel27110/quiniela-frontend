import React from 'react';
import './Home.css';

function Home({ setVista }) {
  return (
    <div className="home-container">
      <h2>Seleccioná una opción</h2>
      <div className="botones-principales">
        <button 
          className="boton-principal ingreso"
          onClick={() => setVista('ingreso')}
        >
          <span className="icono">💰</span>
          <h3>INGRESOS</h3>
          <p>Registrar ventas</p>
        </button>

        <button 
          className="boton-principal egreso"
          onClick={() => setVista('egreso')}
        >
          <span className="icono">💸</span>
          <h3>EGRESOS</h3>
          <p>Registrar gastos</p>
        </button>
      </div>
    </div>
  );
}

export default Home;