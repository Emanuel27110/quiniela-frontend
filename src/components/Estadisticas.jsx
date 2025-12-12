import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../config/api';
import './Estadisticas.css';

function Estadisticas({ refresh }) {
  const [estadisticas, setEstadisticas] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(true);
  const [periodo, setPeriodo] = useState('dia');
  const [filtros, setFiltros] = useState({
    tipo: 'todos',
    categoria: 'todas'
  });

  useEffect(() => {
    cargarDatos();
  }, [refresh, periodo, filtros]);

  const cargarDatos = async () => {
    setLoading(true);
    try {
      // Cargar estadísticas
      const respStats = await axios.get(`${API_URL}/transacciones/estadisticas?periodo=${periodo}`);
      setEstadisticas(respStats.data);
      
      // Cargar historial
      const respHistorial = await axios.get(
        `${API_URL}/transacciones/historial?periodo=${periodo}&tipo=${filtros.tipo}&categoria=${filtros.categoria}`
      );
      setHistorial(respHistorial.data);
      
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      setLoading(false);
    }
  };

  const handleEliminar = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar esta transacción?')) {
      try {
        await axios.delete(`${API_URL}/transacciones/${id}`);
        cargarDatos();
      } catch (error) {
        console.error('Error al eliminar:', error);
      }
    }
  };

  const formatMonto = (monto) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(monto);
  };

  const formatFecha = (fecha) => {
    const date = new Date(fecha);
    return date.toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div className="loading">Cargando estadísticas</div>;
  }

  if (!estadisticas) {
    return <div className="error">Error al cargar datos</div>;
  }

  return (
    <div className="estadisticas-container">
      <h2>📊 Caja - Estadísticas</h2>

      {/* Filtros de periodo */}
      <div className="filtros-periodo">
        <button 
          className={periodo === 'dia' ? 'activo' : ''}
          onClick={() => setPeriodo('dia')}
        >
          📅 Hoy
        </button>
        <button 
          className={periodo === 'semana' ? 'activo' : ''}
          onClick={() => setPeriodo('semana')}
        >
          📆 Esta Semana
        </button>
        <button 
          className={periodo === 'mes' ? 'activo' : ''}
          onClick={() => setPeriodo('mes')}
        >
          🗓️ Este Mes
        </button>
        <button 
          className={periodo === 'todo' ? 'activo' : ''}
          onClick={() => setPeriodo('todo')}
        >
          🌐 Todo
        </button>
      </div>

      <div className="resumen-general">
        <div className="card total-ingresos">
          <h3>💰 Total Ingresos</h3>
          <p className="monto-grande">{formatMonto(estadisticas.ingresos.total)}</p>
          <p className="cantidad">{estadisticas.ingresos.cantidad} transacciones</p>
        </div>
        
        <div className="card total-egresos">
          <h3>💸 Total Egresos</h3>
          <p className="monto-grande">{formatMonto(estadisticas.egresos.total)}</p>
          <p className="cantidad">{estadisticas.egresos.cantidad} transacciones</p>
        </div>
        
        <div className={`card balance ${estadisticas.balance >= 0 ? 'positivo' : 'negativo'}`}>
          <h3>💼 Balance</h3>
          <p className="monto-grande">{formatMonto(estadisticas.balance)}</p>
        </div>
      </div>

      <div className="estadisticas-detalle">
        <div className="seccion">
          <h3>📈 Ingresos por Categoría</h3>
          <div className="categorias">
            <div className="categoria-item">
              <span>🎲 Quiniela:</span>
              <strong>{formatMonto(estadisticas.ingresos.quiniela)}</strong>
            </div>
            <div className="categoria-item">
              <span>🏆 Palpito:</span>
              <strong>{formatMonto(estadisticas.ingresos.palpito)}</strong>
            </div>
            <div className="categoria-item">
              <span>🎰 Casino:</span>
              <strong>{formatMonto(estadisticas.ingresos.casino)}</strong>
            </div>
          </div>
          
          <h4>Por Método de Pago</h4>
          <div className="categorias">
            <div className="categoria-item">
              <span>💵 Efectivo:</span>
              <strong>{formatMonto(estadisticas.ingresos.efectivo)}</strong>
            </div>
            <div className="categoria-item">
              <span>🏦 Transferencia:</span>
              <strong>{formatMonto(estadisticas.ingresos.transferencia)}</strong>
            </div>
          </div>
        </div>

        <div className="seccion">
          <h3>📉 Egresos por Categoría</h3>
          <div className="categorias">
            <div className="categoria-item">
              <span>🎲 Quiniela:</span>
              <strong>{formatMonto(estadisticas.egresos.quiniela)}</strong>
            </div>
            <div className="categoria-item">
              <span>🏆 Palpito:</span>
              <strong>{formatMonto(estadisticas.egresos.palpito)}</strong>
            </div>
            <div className="categoria-item">
              <span>🎰 Casino:</span>
              <strong>{formatMonto(estadisticas.egresos.casino)}</strong>
            </div>
          </div>
          
          <h4>Por Método de Pago</h4>
          <div className="categorias">
            <div className="categoria-item">
              <span>💵 Efectivo:</span>
              <strong>{formatMonto(estadisticas.egresos.efectivo)}</strong>
            </div>
            <div className="categoria-item">
              <span>🏦 Transferencia:</span>
              <strong>{formatMonto(estadisticas.egresos.transferencia)}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="analisis">
        <h3>📊 Análisis</h3>
        <div className="analisis-items">
          <div className="analisis-item">
            <span>Categoría con más ingresos:</span>
            <strong>
              {estadisticas.ingresos.quiniela >= estadisticas.ingresos.palpito && 
               estadisticas.ingresos.quiniela >= estadisticas.ingresos.casino 
                ? '🎲 Quiniela' 
                : estadisticas.ingresos.palpito >= estadisticas.ingresos.casino 
                ? '🏆 Palpito' 
                : '🎰 Casino'}
            </strong>
          </div>
          <div className="analisis-item">
            <span>Método más usado (ingresos):</span>
            <strong>
              {estadisticas.ingresos.efectivo >= estadisticas.ingresos.transferencia 
                ? '💵 Efectivo' 
                : '🏦 Transferencia'}
            </strong>
          </div>
        </div>
      </div>

      {/* HISTORIAL */}
      <div className="historial-seccion">
        <h3>📜 Historial de Transacciones</h3>
        
        <div className="filtros-historial">
          <select 
            value={filtros.tipo} 
            onChange={(e) => setFiltros({...filtros, tipo: e.target.value})}
          >
            <option value="todos">Todos los tipos</option>
            <option value="ingreso">Solo Ingresos</option>
            <option value="egreso">Solo Egresos</option>
          </select>

          <select 
            value={filtros.categoria} 
            onChange={(e) => setFiltros({...filtros, categoria: e.target.value})}
          >
            <option value="todas">Todas las categorías</option>
            <option value="quiniela">🎲 Quiniela</option>
            <option value="palpito">🏆 Palpito</option>
            <option value="casino">🎰 Casino</option>
          </select>
        </div>

        <div className="tabla-historial">
          {historial.length === 0 ? (
            <div className="sin-datos">No hay transacciones para mostrar</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Fecha y Hora</th>
                  <th>Tipo</th>
                  <th>Categoría</th>
                  <th>Monto</th>
                  <th>Método</th>
                  <th>Cliente</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {historial.map((transaccion) => (
                  <tr key={transaccion._id} className={`tipo-${transaccion.tipo}`}>
                    <td className="fecha">{formatFecha(transaccion.fecha)}</td>
                    <td>
                      <span className={`badge ${transaccion.tipo}`}>
                        {transaccion.tipo === 'ingreso' ? '💰 Ingreso' : '💸 Egreso'}
                      </span>
                    </td>
                    <td>
                      {transaccion.categoria === 'quiniela' && '🎲 Quiniela'}
                      {transaccion.categoria === 'palpito' && '🏆 Palpito'}
                      {transaccion.categoria === 'casino' && '🎰 Casino'}
                    </td>
                    <td className="monto">{formatMonto(transaccion.monto)}</td>
                    <td>
                      {transaccion.metodoPago === 'efectivo' ? '💵 Efectivo' : '🏦 Transferencia'}
                    </td>
                    <td className="cliente">{transaccion.cliente || '-'}</td>
                    <td>
                      <button 
                        className="btn-eliminar"
                        onClick={() => handleEliminar(transaccion._id)}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default Estadisticas;