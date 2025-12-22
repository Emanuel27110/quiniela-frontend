import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../config/api';
import './Sorteos.css';

function Sorteos({ setVista }) {
  const [sorteos, setSorteos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fechaSeleccionada, setFechaSeleccionada] = useState('');
  const [ultimaActualizacion, setUltimaActualizacion] = useState(null);
  const [modalIngreso, setModalIngreso] = useState({ visible: false, sorteo: null });
  const [modalNumeros, setModalNumeros] = useState({ visible: false, sorteo: null }); // NUEVO
  const [numeroIngreso, setNumeroIngreso] = useState('');
  const [fuenteAPI, setFuenteAPI] = useState(false);

  useEffect(() => {
    // FIX: Obtener fecha actual sin problemas de timezone
    const hoy = new Date();
    const year = hoy.getFullYear();
    const month = String(hoy.getMonth() + 1).padStart(2, '0');
    const day = String(hoy.getDate()).padStart(2, '0');
    setFechaSeleccionada(`${year}-${month}-${day}`);
  }, []);

  useEffect(() => {
    if (fechaSeleccionada) {
      cargarSorteos();
      
      const hoy = new Date().toISOString().split('T')[0];
      if (fechaSeleccionada === hoy) {
        const interval = setInterval(cargarSorteos, 5 * 60 * 1000);
        return () => clearInterval(interval);
      }
    }
  }, [fechaSeleccionada]);

  const cargarSorteos = async () => {
    try {
      setLoading(true);
      // FIX: Obtener fecha actual correctamente
      const hoy = new Date();
      const year = hoy.getFullYear();
      const month = String(hoy.getMonth() + 1).padStart(2, '0');
      const day = String(hoy.getDate()).padStart(2, '0');
      const hoyStr = `${year}-${month}-${day}`;
      
      let url;
      if (fechaSeleccionada === hoyStr) {
        url = `${API_URL}/sorteos/hoy`;
      } else {
        url = `${API_URL}/sorteos/fecha/${fechaSeleccionada}`;
      }
      
      const response = await axios.get(url);
      setSorteos(response.data.sorteos || []);
      setFuenteAPI(response.data.fuenteAPI || false);
      setUltimaActualizacion(new Date());
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar sorteos:', error);
      setLoading(false);
    }
  };

  const procesarGanadores = async (sorteo) => {
    if (!sorteo.numero) {
      alert('⚠️ Este sorteo aún no tiene número ganador');
      return;
    }

    if (sorteo.procesado) {
      alert('ℹ️ Este sorteo ya fue procesado. Revisa la sección "Ganadores"');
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
      
      cargarSorteos();
    } catch (error) {
      if (error.response?.status === 400) {
        alert('⚠️ Este sorteo ya fue procesado');
      } else {
        console.error('Error al procesar ganadores:', error);
        alert('❌ Error al procesar ganadores');
      }
    }
  };

  const abrirModalIngreso = (sorteo) => {
    setModalIngreso({ visible: true, sorteo });
    setNumeroIngreso('');
  };

  const cerrarModalIngreso = () => {
    setModalIngreso({ visible: false, sorteo: null });
    setNumeroIngreso('');
  };

  // 🔥 NUEVO: Abrir modal con los 20 números
  const abrirModalNumeros = (sorteo) => {
    setModalNumeros({ visible: true, sorteo });
  };

  const cerrarModalNumeros = () => {
    setModalNumeros({ visible: false, sorteo: null });
  };

  const ingresarNumero = async () => {
    if (!numeroIngreso || numeroIngreso.length < 1 || numeroIngreso.length > 4) {
      alert('⚠️ Ingresá un número entre 1 y 4 dígitos');
      return;
    }

    try {
      await axios.post(`${API_URL}/sorteos/ingresar-numero`, {
        sorteo: modalIngreso.sorteo.nombre,
        numeroGanador: numeroIngreso,
        fecha: fechaSeleccionada
      });

      alert('✅ Número ganador ingresado correctamente');
      cerrarModalIngreso();
      cargarSorteos();
    } catch (error) {
      if (error.response?.status === 400) {
        alert('⚠️ Este sorteo ya tiene un número registrado');
      } else {
        console.error('Error al ingresar número:', error);
        alert('❌ Error al ingresar número');
      }
    }
  };

  const formatFecha = (fechaStr) => {
    const fecha = new Date(fechaStr + 'T12:00:00');
    return fecha.toLocaleDateString('es-AR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const cambiarDia = (dias) => {
    const fecha = new Date(fechaSeleccionada + 'T12:00:00');
    fecha.setDate(fecha.getDate() + dias);
    const nuevaFecha = fecha.toISOString().split('T')[0];
    setFechaSeleccionada(nuevaFecha);
  };

  const irAHoy = () => {
    const hoy = new Date();
    const year = hoy.getFullYear();
    const month = String(hoy.getMonth() + 1).padStart(2, '0');
    const day = String(hoy.getDate()).padStart(2, '0');
    setFechaSeleccionada(`${year}-${month}-${day}`);
  };

  if (loading) {
    return <div className="loading">Cargando sorteos</div>;
  }

  // FIX: Obtener fecha actual correctamente
  const hoy = new Date();
  const year = hoy.getFullYear();
  const month = String(hoy.getMonth() + 1).padStart(2, '0');
  const day = String(hoy.getDate()).padStart(2, '0');
  const hoyStr = `${year}-${month}-${day}`;
  const esHoy = fechaSeleccionada === hoyStr;

  return (
    <div className="sorteos-container">
      <h2>🎲 Sorteos de Quiniela - Tucumán</h2>

      <div className="info-header">
        <div className="fecha-selector">
          <div className="label">📅 Fecha:</div>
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
            <button 
              className="btn-fecha-nav" 
              onClick={() => cambiarDia(1)}
              disabled={esHoy}
            >
              Siguiente ▶
            </button>
          </div>
          {!esHoy && (
            <button className="btn-hoy" onClick={irAHoy}>
              📍 Ir a Hoy
            </button>
          )}
        </div>

        <div className="info-datos">
          <div className="info-item">
            <span className="label">📆 Mostrando:</span>
            <span className="valor">{formatFecha(fechaSeleccionada)}</span>
          </div>
          <div className="info-item">
            <span className="label">🔄 Última actualización:</span>
            <span className="valor">
              {ultimaActualizacion ? ultimaActualizacion.toLocaleTimeString('es-AR') : '-'}
            </span>
          </div>
          {fuenteAPI && (
            <div className="info-item">
              <span className="badge-api">✅ API Conectada</span>
            </div>
          )}
        </div>

        <button className="btn-refresh" onClick={cargarSorteos}>
          🔄 Actualizar
        </button>
      </div>

      <div className="sorteos-grid">
        {sorteos.map((sorteo, index) => (
          <div key={index} className={`sorteo-card ${sorteo.estado}`}>
            <div className="sorteo-header">
              <h3>{sorteo.nombre}</h3>
              <span className="hora">{sorteo.hora} hs</span>
            </div>

            <div className="sorteo-body">
              {sorteo.numero ? (
                <>
                  <div 
                    className="numero-ganador" 
                    onClick={() => sorteo.numerosCompletos?.length > 0 && abrirModalNumeros(sorteo)}
                    style={{ cursor: sorteo.numerosCompletos?.length > 0 ? 'pointer' : 'default' }}
                    title={sorteo.numerosCompletos?.length > 0 ? 'Click para ver los 20 números' : ''}
                  >
                    {sorteo.numero.split('').map((digit, i) => (
                      <span key={i} className="digito">{digit}</span>
                    ))}
                  </div>
                  
                  {/* 🔥 NUEVO: Botón para ver todos los números */}
                  {sorteo.numerosCompletos?.length > 1 && (
                    <button 
                      className="btn-ver-20-numeros"
                      onClick={() => abrirModalNumeros(sorteo)}
                    >
                      📋 Ver los {sorteo.numerosCompletos.length} Números
                    </button>
                  )}

                  {/* Estado del sorteo procesado */}
                  {sorteo.procesado && (
                    <div className="badge-procesado">
                      ✅ Ganadores Procesados
                    </div>
                  )}
                </>
              ) : (
                <div className="pendiente-sorteo">
                  <span className="icono-reloj">⏳</span>
                  <p>Pendiente de sorteo</p>
                  <button 
                    className="btn-ingresar-numero"
                    onClick={() => abrirModalIngreso(sorteo)}
                  >
                    ✏️ Ingresar Número
                  </button>
                </div>
              )}
            </div>

            <div className={`estado-badge ${sorteo.estado}`}>
              {sorteo.estado === 'sorteado' ? '✅ Sorteado' : '⏳ Pendiente'}
            </div>
          </div>
        ))}
      </div>

      <div className="info-box">
        <h4>ℹ️ Información</h4>
        <ul>
          <li>
            {esHoy 
              ? '🔄 Los resultados se actualizan automáticamente cada 5 minutos'
              : '📅 Estás viendo sorteos de una fecha anterior'
            }
          </li>
          <li>📋 Click en el número ganador o en "Ver X Números" para ver la lista completa</li>
          <li>✏️ Click en "Ingresar Número" para registrar resultados manualmente</li>
          <li>🏆 Click en "Buscar Ganadores" para comparar con las jugadas registradas</li>
          <li>📆 Los sorteos están disponibles de Lunes a Sábado</li>
          <li>🎲 5 sorteos diarios: Matutina, Vespertina, Siesta, Tarde y Nocturna</li>
          {fuenteAPI && (
            <li>✅ Los resultados se obtienen automáticamente de la web oficial</li>
          )}
        </ul>
      </div>

      {/* MODAL INGRESAR NÚMERO */}
      {modalIngreso.visible && (
        <div className="modal-overlay" onClick={cerrarModalIngreso}>
          <div className="modal-ingreso" onClick={(e) => e.stopPropagation()}>
            <h3>Ingresar Número Ganador</h3>
            <p className="modal-sorteo-info">
              <strong>{modalIngreso.sorteo.nombre}</strong> - {modalIngreso.sorteo.hora} hs
              <br />
              {formatFecha(fechaSeleccionada)}
            </p>
            
            <div className="input-numero">
              <label>Número Ganador (1-4 dígitos):</label>
              <input
                type="text"
                maxLength="4"
                placeholder="Ej: 1234"
                value={numeroIngreso}
                onChange={(e) => setNumeroIngreso(e.target.value.replace(/[^0-9]/g, ''))}
                autoFocus
              />
            </div>

            <div className="modal-buttons">
              <button className="btn-confirmar" onClick={ingresarNumero}>
                ✅ Confirmar
              </button>
              <button className="btn-cancelar" onClick={cerrarModalIngreso}>
                ❌ Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🔥 NUEVO: MODAL DE 20 NÚMEROS */}
      {modalNumeros.visible && modalNumeros.sorteo && (
        <div className="modal-overlay" onClick={cerrarModalNumeros}>
          <div className="modal-20-numeros" onClick={(e) => e.stopPropagation()}>
            <button className="btn-cerrar-modal" onClick={cerrarModalNumeros}>✕</button>
            
            <h3>📋 Resultados Completos</h3>
            <div className="modal-sorteo-header">
              <span className="sorteo-nombre">{modalNumeros.sorteo.nombre}</span>
              <span className="sorteo-fecha">{formatFecha(fechaSeleccionada)}</span>
            </div>

            <div className="grid-20-numeros">
              {modalNumeros.sorteo.numerosCompletos.map((numero, index) => (
                <div key={index} className={`numero-item ${index === 0 ? 'ganador-principal' : ''}`}>
                  <div className="numero-posicion">{index + 1}º</div>
                  <div className="numero-valor">
                    {numero.split('').map((digit, i) => (
                      <span key={i} className="digito-20">{digit}</span>
                    ))}
                  </div>
                  {index === 0 && <div className="badge-ganador">🏆 GANADOR</div>}
                </div>
              ))}
            </div>

            <button className="btn-cerrar-grande" onClick={cerrarModalNumeros}>
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Sorteos;