import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../config/api';
import './Ganadores.css';

function Ganadores() {
  const [historial, setHistorial] = useState([]);
  const [sorteos, setSorteos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sorteoSeleccionado, setSorteoSeleccionado] = useState(null);
  const [fechaSeleccionada, setFechaSeleccionada] = useState('');
  const [vistaActiva, setVistaActiva] = useState('historial');

  useEffect(() => {
    // 🔥 FIX: Obtener fecha actual en Argentina
    const ahoraArgentina = new Date(new Date().toLocaleString('en-US', { 
      timeZone: 'America/Argentina/Buenos_Aires' 
    }));
    const year = ahoraArgentina.getFullYear();
    const month = String(ahoraArgentina.getMonth() + 1).padStart(2, '0');
    const day = String(ahoraArgentina.getDate()).padStart(2, '0');
    setFechaSeleccionada(`${year}-${month}-${day}`);
    
    cargarHistorial();
  }, []);

  useEffect(() => {
    if (vistaActiva === 'buscar' && fechaSeleccionada) {
      cargarSorteosFecha();
    }
  }, [fechaSeleccionada, vistaActiva]);

  const cargarHistorial = async () => {
    try {
      const response = await axios.get(`${API_URL}/sorteos/historial`);
      setHistorial(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar historial:', error);
      setLoading(false);
    }
  };

  const cargarSorteosFecha = async () => {
    try {
      const response = await axios.get(`${API_URL}/sorteos/fecha/${fechaSeleccionada}`);
      setSorteos(response.data.sorteos || []);
    } catch (error) {
      console.error('Error al cargar sorteos:', error);
    }
  };

  const procesarGanadores = async (sorteo) => {
    if (!sorteo.numero) {
      alert('⚠️ Este sorteo aún no tiene número ganador');
      return;
    }

    if (sorteo.procesado) {
      alert('ℹ️ Este sorteo ya fue procesado. Aparecerá en el historial de ganadores');
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/sorteos/procesar-ganadores`, {
        sorteo: sorteo.nombre,
        numeroGanador: sorteo.numero,
        fecha: fechaSeleccionada
      });

      if (response.data.cantidadGanadores > 0) {
        alert(`🎉 ¡Se encontraron ${response.data.cantidadGanadores} ganadores!`);
      } else {
        alert('ℹ️ No se encontraron ganadores para este sorteo');
      }
      
      cargarHistorial();
      cargarSorteosFecha();
    } catch (error) {
      if (error.response?.status === 400) {
        alert('⚠️ Este sorteo ya fue procesado');
      } else {
        console.error('Error al procesar ganadores:', error);
        alert('❌ Error al procesar ganadores');
      }
    }
  };

  // 🗑️ FUNCIÓN ELIMINAR GANADORES
  const eliminarGanadores = async (sorteoId, nombreSorteo, fechaSorteo) => {
    const confirmar = window.confirm(
      `¿Estás seguro de eliminar los ganadores del sorteo ${nombreSorteo}?\n\n` +
      'Esto marcará el sorteo como no procesado y podrás volver a buscar ganadores.'
    );

    if (!confirmar) return;

    try {
      const response = await axios.delete(`${API_URL}/sorteos/eliminar-ganadores/${sorteoId}`);
      
      alert(`✅ ${response.data.mensaje}\n${response.data.transaccionesActualizadas} transacciones actualizadas`);
      
      // Recargar historial
      cargarHistorial();
      
      // Cerrar modal si está abierto
      if (sorteoSeleccionado && sorteoSeleccionado._id === sorteoId) {
        cerrarDetalle();
      }
    } catch (error) {
      console.error('Error al eliminar ganadores:', error);
      alert('❌ Error al eliminar ganadores: ' + (error.response?.data?.mensaje || error.message));
    }
  };

  const verDetalleGanadores = (sorteo) => {
    setSorteoSeleccionado(sorteo);
  };

  const cerrarDetalle = () => {
    setSorteoSeleccionado(null);
  };

  // 🔥 FUNCIÓN CORREGIDA PARA FORMATEAR FECHA
  const formatFecha = (fecha) => {
    try {
      const date = new Date(fecha);
      if (isNaN(date.getTime())) {
        return 'Fecha inválida';
      }
      
      // 🔥 FIX: Usar getUTC* para evitar conversión de timezone
      const year = date.getUTCFullYear();
      const month = date.getUTCMonth();
      const day = date.getUTCDate();
      
      // Crear fecha local con los valores UTC
      const fechaLocal = new Date(year, month, day);
      
      const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      };
      
      return fechaLocal.toLocaleDateString('es-AR', options);
    } catch (error) {
      return 'Fecha inválida';
    }
  };

  const formatMonto = (monto) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(monto);
  };

  const cambiarDia = (dias) => {
    const fecha = new Date(fechaSeleccionada + 'T12:00:00');
    fecha.setDate(fecha.getDate() + dias);
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, '0');
    const day = String(fecha.getDate()).padStart(2, '0');
    setFechaSeleccionada(`${year}-${month}-${day}`);
  };

  if (loading) {
    return <div className="loading">Cargando historial de ganadores...</div>;
  }

  // 🔥 FIX: Obtener fecha actual de Argentina
  const ahoraArgentina = new Date(new Date().toLocaleString('en-US', { 
    timeZone: 'America/Argentina/Buenos_Aires' 
  }));
  const year = ahoraArgentina.getFullYear();
  const month = String(ahoraArgentina.getMonth() + 1).padStart(2, '0');
  const day = String(ahoraArgentina.getDate()).padStart(2, '0');
  const hoyStr = `${year}-${month}-${day}`;

  return (
    <div className="ganadores-container">
      <h2>🏆 Ganadores de Quiniela</h2>

      <div className="tabs-container">
        <button 
          className={`tab ${vistaActiva === 'historial' ? 'activa' : ''}`}
          onClick={() => setVistaActiva('historial')}
        >
          📜 Historial de Ganadores
        </button>
        <button 
          className={`tab ${vistaActiva === 'buscar' ? 'activa' : ''}`}
          onClick={() => setVistaActiva('buscar')}
        >
          🔍 Buscar Ganadores
        </button>
      </div>

      {/* VISTA HISTORIAL */}
      {vistaActiva === 'historial' && (
        <>
          {historial.length === 0 ? (
            <div className="sin-datos">
              <p>📋 No hay sorteos con ganadores aún</p>
              <p className="subtexto">Ve a la pestaña "Buscar Ganadores" para procesar sorteos</p>
            </div>
          ) : (
            <div className="historial-grid">
              {historial.map((sorteo) => (
                <div key={sorteo._id} className="sorteo-historial-card">
                  <div className="card-header">
                    <div className="sorteo-info">
                      <h3>{sorteo.sorteo}</h3>
                      <span className="fecha">{formatFecha(sorteo.fecha)}</span>
                    </div>
                    <div className="numero-ganador-mini">
                      {sorteo.numeroGanador.split('').map((digit, i) => (
                        <span key={i} className="digito-mini">{digit}</span>
                      ))}
                    </div>
                  </div>

                  <div className="card-body">
                    <div className="estadistica">
                      <span className="label">👥 Ganadores:</span>
                      <span className="valor">{sorteo.ganadores.length}</span>
                    </div>

                    {/* 🔥 BOTONES: VER DETALLE Y ELIMINAR */}
                    {sorteo.ganadores.length > 0 && (
                      <div className="botones-card">
                        <button 
                          className="btn-ver-detalle"
                          onClick={() => verDetalleGanadores(sorteo)}
                        >
                          👁️ Ver Ganadores
                        </button>
                        <button 
                          className="btn-eliminar-ganadores"
                          onClick={() => eliminarGanadores(sorteo._id, sorteo.sorteo, sorteo.fecha)}
                          title="Eliminar ganadores"
                        >
                          🗑️
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* VISTA BUSCAR GANADORES */}
      {vistaActiva === 'buscar' && (
        <div className="buscar-container">
          <div className="selector-fecha-buscar">
            <div className="label">📅 Seleccioná una fecha:</div>
            <div className="fecha-controls">
              <button className="btn-fecha-nav" onClick={() => cambiarDia(-1)}>
                ◀ Anterior
              </button>
              <input
                type="date"
                className="input-fecha"
                value={fechaSeleccionada}
                onChange={(e) => setFechaSeleccionada(e.target.value)}
                max={hoyStr}
              />
              <button className="btn-fecha-nav" onClick={() => cambiarDia(1)}>
                Siguiente ▶
              </button>
            </div>
            <div className="fecha-seleccionada">
              {formatFecha(fechaSeleccionada)}
            </div>
          </div>

          <div className="sorteos-buscar-grid">
            {sorteos.map((sorteo, index) => (
              <div key={index} className={`sorteo-buscar-card ${sorteo.estado}`}>
                <div className="sorteo-header-buscar">
                  <h3>{sorteo.nombre}</h3>
                  <span className="hora">{sorteo.hora} hs</span>
                </div>

                <div className="sorteo-body-buscar">
                  {sorteo.numero ? (
                    <>
                      <div className="numero-ganador-buscar">
                        {sorteo.numero.split('').map((digit, i) => (
                          <span key={i} className="digito-buscar">{digit}</span>
                        ))}
                      </div>

                      {sorteo.numerosCompletos?.length > 1 && (
                        <div className="info-20-nums">
                          📋 {sorteo.numerosCompletos.length} números disponibles
                        </div>
                      )}

                      {sorteo.procesado ? (
                        <div className="badge-ya-procesado">
                          ✅ Ya Procesado - Ver en Historial
                        </div>
                      ) : (
                        <button 
                          className="btn-procesar-ganadores"
                          onClick={() => procesarGanadores(sorteo)}
                        >
                          🏆 Buscar Ganadores
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="sorteo-sin-numero">
                      <span className="icono-pendiente">⏳</span>
                      <p>Aún no sorteado</p>
                      <p className="subtexto-pendiente">
                        Ve a "Sorteos" para ingresar el número
                      </p>
                    </div>
                  )}
                </div>

                <div className={`estado-badge ${sorteo.estado}`}>
                  {sorteo.estado === 'sorteado' ? '✅ Sorteado' : '⏳ Pendiente'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal de detalle de ganadores */}
      {sorteoSeleccionado && (
        <div className="modal-overlay" onClick={cerrarDetalle}>
          <div className="modal-ganadores" onClick={(e) => e.stopPropagation()}>
            <button className="btn-cerrar-modal" onClick={cerrarDetalle}>✕</button>
            
            <div className="modal-header">
              <h3>🏆 Ganadores del Sorteo</h3>
              <div className="sorteo-detalle">
                <span className="sorteo-nombre">{sorteoSeleccionado.sorteo}</span>
                <span className="sorteo-fecha">{formatFecha(sorteoSeleccionado.fecha)}</span>
              </div>
              <div className="numero-ganador-grande">
                Número Ganador: 
                <div className="digitos-grandes">
                  {sorteoSeleccionado.numeroGanador.split('').map((digit, i) => (
                    <span key={i} className="digito-grande">{digit}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="modal-body">
              <h4>Lista de Ganadores ({sorteoSeleccionado.ganadores.length})</h4>
              
              <div className="ganadores-lista">
                {sorteoSeleccionado.ganadores.map((transaccion, index) => {
                  const jugadaGanadora = transaccion.jugadas?.find(
                    j => j.sorteo === sorteoSeleccionado.sorteo && j.ganador
                  );

                  let numeroMostrar = sorteoSeleccionado.numeroGanador;
                  if (jugadaGanadora) {
                    const digitosJugados = jugadaGanadora.digitosJugados || 4;
                    const numeroCompleto = jugadaGanadora.numero.padStart(4, '0');
                    numeroMostrar = numeroCompleto.slice(-digitosJugados);
                  }

                  return (
                    <div key={transaccion._id} className="ganador-item">
                      <div className="ganador-numero">#{index + 1}</div>
                      <div className="ganador-info">
                        <div className="ganador-nombre">
                          <span className="icono">👤</span>
                          <strong>{transaccion.cliente || 'Sin nombre'}</strong>
                        </div>
                        <div className="ganador-detalles">
                          <span className="detalle">
                            <span className="label">Número jugado:</span>
                            <span className="valor">{numeroMostrar}</span>
                          </span>
                          <span className="detalle">
                            <span className="label">Apostó:</span>
                            <span className="valor">{formatMonto(jugadaGanadora?.monto || 0)}</span>
                          </span>
                          <span className="detalle">
                            <span className="label">Dígitos:</span>
                            <span className="valor">{jugadaGanadora?.digitosJugados || 4} dígitos</span>
                          </span>
                          <span className="detalle">
                            <span className="label">Categoría:</span>
                            <span className="valor">
                              {transaccion.categoria === 'quiniela' && '🎲 Quiniela'}
                              {transaccion.categoria === 'palpito' && '🏆 Palpito'}
                              {transaccion.categoria === 'casino' && '🎰 Casino'}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Ganadores;