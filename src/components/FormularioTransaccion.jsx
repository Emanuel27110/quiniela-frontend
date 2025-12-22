import React, { useState } from 'react';
import axios from 'axios';
import API_URL from '../config/api';
import './FormularioTransaccion.css';

function FormularioTransaccion({ tipo, setVista, onSuccess }) {
  const [formData, setFormData] = useState({
    categoria: 'quiniela',
    monto: '',
    metodoPago: 'efectivo',
    cliente: ''
  });
  const [jugadas, setJugadas] = useState([
    { numero: '', sorteo: 'Matutina', monto: '' }
  ]);
  const [mensaje, setMensaje] = useState('');

  // 🔥 FUNCIÓN CORREGIDA PARA VERIFICAR SI EL SORTEO YA CERRÓ
  const sorteoYaCerro = (nombreSorteo) => {
    // Obtener hora actual de Argentina
    const ahoraArgentina = new Date().toLocaleString('en-US', { 
      timeZone: 'America/Argentina/Buenos_Aires' 
    });
    const fechaArgentina = new Date(ahoraArgentina);
    
    const horaActual = fechaArgentina.getHours() * 60 + fechaArgentina.getMinutes();
    
    // Horarios de cierre (en minutos desde medianoche)
    const horarios = {
      'Matutina': 11 * 60 + 30,      // 11:30
      'Vespertina': 14 * 60 + 30,    // 14:30
      'Siesta': 17 * 60 + 30,        // 17:30
      'Tarde': 19 * 60 + 30,         // 19:30
      'Nocturna': 22 * 60            // 22:00
    };
    
    // Si el sorteo no existe, no está cerrado
    if (!horarios[nombreSorteo]) return false;
    
    // Retorna true si ya pasó la hora de cierre
    return horaActual >= horarios[nombreSorteo];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.monto || formData.monto <= 0) {
      setMensaje('⚠️ Ingresá un monto válido');
      return;
    }

    // Validar que si es fiado, el cliente sea obligatorio
    if (formData.metodoPago === 'fiado' && !formData.cliente.trim()) {
      setMensaje('⚠️ Para fiados es obligatorio ingresar el nombre del cliente');
      return;
    }

    // Validar jugadas si es quiniela de ingreso
    if (tipo === 'ingreso' && formData.categoria === 'quiniela') {
      if (!formData.cliente.trim()) {
        setMensaje('⚠️ Para quiniela es obligatorio ingresar el nombre del cliente');
        return;
      }

      // Validar que todas las jugadas tengan número y monto
      const jugadasValidas = jugadas.filter(j => j.numero && j.monto > 0);
      if (jugadasValidas.length === 0) {
        setMensaje('⚠️ Debe agregar al menos una jugada con número y monto');
        return;
      }

      // Validar que los números sean de 1 a 4 dígitos
      const numerosInvalidos = jugadasValidas.filter(j => !/^[0-9]{1,4}$/.test(j.numero));
      if (numerosInvalidos.length > 0) {
        setMensaje('⚠️ Los números deben tener entre 1 y 4 dígitos');
        return;
      }

      // 🔥 VALIDAR QUE NO HAYA SORTEOS CERRADOS
      const sorteosCerrados = jugadasValidas.filter(j => sorteoYaCerro(j.sorteo));
      if (sorteosCerrados.length > 0) {
        const nombresSorteos = [...new Set(sorteosCerrados.map(j => j.sorteo))].join(', ');
        setMensaje(`⚠️ No se pueden registrar jugadas para sorteos ya cerrados: ${nombresSorteos}`);
        return;
      }

      // Calcular total de jugadas
      const totalJugadas = jugadasValidas.reduce((sum, j) => sum + parseFloat(j.monto), 0);
      if (Math.abs(totalJugadas - parseFloat(formData.monto)) > 0.01) {
        setMensaje(`⚠️ El total de las jugadas ($${totalJugadas}) debe coincidir con el monto total ($${formData.monto})`);
        return;
      }
    }

    try {
      const datos = {
        tipo,
        ...formData,
        monto: parseFloat(formData.monto)
      };

      // Si es quiniela de ingreso, agregar jugadas con dígitos originales
      if (tipo === 'ingreso' && formData.categoria === 'quiniela') {
        datos.jugadas = jugadas
          .filter(j => j.numero && j.monto > 0)
          .map(j => {
            const numeroSinCeros = j.numero.replace(/^0+/, '') || '0'; // Eliminar ceros a la izquierda
            return {
              numero: j.numero.padStart(4, '0'), // Normalizar a 4 dígitos para guardar
              sorteo: j.sorteo,
              monto: parseFloat(j.monto),
              digitosJugados: numeroSinCeros.length // 🔥 GUARDAR CANTIDAD DE DÍGITOS ORIGINALES
            };
          });
      }

      await axios.post(`${API_URL}/transacciones`, datos);
      
      if (formData.metodoPago === 'fiado') {
        setMensaje(`✅ Fiado registrado correctamente para ${formData.cliente}`);
      } else if (formData.categoria === 'quiniela' && tipo === 'ingreso') {
        setMensaje(`✅ Jugadas registradas correctamente para ${formData.cliente}`);
      } else {
        setMensaje(`✅ ${tipo === 'ingreso' ? 'Ingreso' : 'Egreso'} registrado correctamente`);
      }
      
      setFormData({
        categoria: 'quiniela',
        monto: '',
        metodoPago: 'efectivo',
        cliente: ''
      });
      setJugadas([{ numero: '', sorteo: 'Matutina', monto: '' }]);
      
      onSuccess();
      
      setTimeout(() => {
        setMensaje('');
      }, 2000);
    } catch (error) {
      setMensaje('❌ Error al registrar la transacción');
      console.error(error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const agregarJugada = () => {
    setJugadas([...jugadas, { numero: '', sorteo: 'Matutina', monto: '' }]);
  };

  const eliminarJugada = (index) => {
    if (jugadas.length > 1) {
      const nuevasJugadas = jugadas.filter((_, i) => i !== index);
      setJugadas(nuevasJugadas);
      
      // Actualizar monto total
      if (tipo === 'ingreso' && formData.categoria === 'quiniela') {
        const nuevoTotal = nuevasJugadas.reduce((sum, j) => sum + (parseFloat(j.monto) || 0), 0);
        setFormData({
          ...formData,
          monto: nuevoTotal.toString()
        });
      }
    }
  };

  const handleJugadaChange = (index, field, value) => {
    const nuevasJugadas = [...jugadas];
    nuevasJugadas[index][field] = value;
    setJugadas(nuevasJugadas);
    
    // Si es quiniela, actualizar monto total automáticamente
    if (tipo === 'ingreso' && formData.categoria === 'quiniela') {
      const nuevoTotal = nuevasJugadas.reduce((sum, j) => sum + (parseFloat(j.monto) || 0), 0);
      setFormData({
        ...formData,
        monto: nuevoTotal.toString()
      });
    }
  };

  // 🔥 FUNCIÓN PARA OBTENER ESTADO DEL SORTEO
  const getEstadoSorteo = (nombreSorteo) => {
    if (sorteoYaCerro(nombreSorteo)) {
      return { cerrado: true, clase: 'sorteo-cerrado' };
    }
    return { cerrado: false, clase: '' };
  };

  return (
    <div className="formulario-container">
      <button className="btn-volver" onClick={() => setVista('home')}>
        ← Volver
      </button>
      
      <h2>{tipo === 'ingreso' ? '💰 Registrar Ingreso' : '💸 Registrar Egreso'}</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Categoría:</label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="categoria"
                value="quiniela"
                checked={formData.categoria === 'quiniela'}
                onChange={handleChange}
              />
              🎲 Quiniela
            </label>
            <label>
              <input
                type="radio"
                name="categoria"
                value="palpito"
                checked={formData.categoria === 'palpito'}
                onChange={handleChange}
              />
              🏆 Palpito
            </label>
            <label>
              <input
                type="radio"
                name="categoria"
                value="casino"
                checked={formData.categoria === 'casino'}
                onChange={handleChange}
              />
              🎰 Casino
            </label>
          </div>
        </div>

        {/* JUGADAS - Solo para quiniela de ingreso */}
        {tipo === 'ingreso' && formData.categoria === 'quiniela' && (
          <div className="jugadas-section">
            <h3>🎲 Jugadas</h3>
            {jugadas.map((jugada, index) => {
              const estadoSorteo = getEstadoSorteo(jugada.sorteo);
              return (
                <div key={index} className={`jugada-item ${estadoSorteo.clase}`}>
                  <div className="jugada-fields">
                    <div className="field">
                      <label>Número:</label>
                      <input
                        type="text"
                        placeholder="1 a 4 dígitos"
                        maxLength="4"
                        value={jugada.numero}
                        onChange={(e) => handleJugadaChange(index, 'numero', e.target.value.replace(/[^0-9]/g, ''))}
                      />
                      <small style={{color: 'rgba(255, 215, 0, 0.7)', fontSize: '11px', marginTop: '3px', display: 'block'}}>
                        Ej: 86, 123, 1234
                      </small>
                    </div>
                    
                    <div className="field">
                      <label>Sorteo:</label>
                      <select
                        value={jugada.sorteo}
                        onChange={(e) => handleJugadaChange(index, 'sorteo', e.target.value)}
                        className={estadoSorteo.cerrado ? 'sorteo-cerrado-select' : ''}
                      >
                        <option value="Matutina" disabled={sorteoYaCerro('Matutina')}>
                          🌅 Matutina (11:30) {sorteoYaCerro('Matutina') ? '🔒' : ''}
                        </option>
                        <option value="Vespertina" disabled={sorteoYaCerro('Vespertina')}>
                          ☀️ Vespertina (14:30) {sorteoYaCerro('Vespertina') ? '🔒' : ''}
                        </option>
                        <option value="Siesta" disabled={sorteoYaCerro('Siesta')}>
                          🌤️ Siesta (17:30) {sorteoYaCerro('Siesta') ? '🔒' : ''}
                        </option>
                        <option value="Tarde" disabled={sorteoYaCerro('Tarde')}>
                          🌆 Tarde (19:30) {sorteoYaCerro('Tarde') ? '🔒' : ''}
                        </option>
                        <option value="Nocturna" disabled={sorteoYaCerro('Nocturna')}>
                          🌙 Nocturna (22:00) {sorteoYaCerro('Nocturna') ? '🔒' : ''}
                        </option>
                      </select>
                    </div>
                    
                    <div className="field">
                      <label>Monto:</label>
                      <input
                        type="number"
                        placeholder="0.00"
                        step="0.01"
                        value={jugada.monto}
                        onChange={(e) => handleJugadaChange(index, 'monto', e.target.value)}
                      />
                    </div>

                    {jugadas.length > 1 && (
                      <button
                        type="button"
                        className="btn-eliminar-jugada"
                        onClick={() => eliminarJugada(index)}
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            
            <button type="button" className="btn-agregar-jugada" onClick={agregarJugada}>
              ➕ Agregar otra jugada
            </button>
          </div>
        )}

        <div className="form-group">
          <label>Monto Total:</label>
          <input
            type="number"
            name="monto"
            value={formData.monto}
            onChange={handleChange}
            placeholder="0.00"
            step="0.01"
            required
            disabled={tipo === 'ingreso' && formData.categoria === 'quiniela'}
            style={tipo === 'ingreso' && formData.categoria === 'quiniela' ? {
              opacity: 0.6,
              cursor: 'not-allowed'
            } : {}}
          />
          {tipo === 'ingreso' && formData.categoria === 'quiniela' && (
            <small style={{color: '#ffd700', marginTop: '5px', display: 'block'}}>
              ℹ️ Se calcula automáticamente sumando las jugadas
            </small>
          )}
        </div>

        <div className="form-group">
          <label>Método de Pago:</label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="metodoPago"
                value="efectivo"
                checked={formData.metodoPago === 'efectivo'}
                onChange={handleChange}
              />
              💵 Efectivo
            </label>
            <label>
              <input
                type="radio"
                name="metodoPago"
                value="transferencia"
                checked={formData.metodoPago === 'transferencia'}
                onChange={handleChange}
              />
              🏦 Transferencia
            </label>
            {tipo === 'ingreso' ? (
              <label>
                <input
                  type="radio"
                  name="metodoPago"
                  value="fiado"
                  checked={formData.metodoPago === 'fiado'}
                  onChange={handleChange}
                />
                📝 Fiado
              </label>
            ) : null}
          </div>
        </div>

        {formData.metodoPago === 'fiado' ? (
          <div className="form-group" key="cliente-fiado">
            <label>
              Cliente <span style={{color: '#e53935'}}>(obligatorio)</span>:
            </label>
            <input
              type="text"
              name="cliente"
              value={formData.cliente}
              onChange={handleChange}
              placeholder="Nombre del cliente"
            />
          </div>
        ) : tipo === 'ingreso' && formData.categoria === 'quiniela' ? (
          <div className="form-group" key="cliente-quiniela">
            <label>
              Cliente <span style={{color: '#e53935'}}>(obligatorio)</span>:
            </label>
            <input
              type="text"
              name="cliente"
              value={formData.cliente}
              onChange={handleChange}
              placeholder="Nombre del cliente"
            />
          </div>
        ) : (
          <div className="form-group" key="cliente-opcional">
            <label>Cliente (opcional):</label>
            <input
              type="text"
              name="cliente"
              value={formData.cliente}
              onChange={handleChange}
              placeholder="Nombre del cliente (opcional)"
            />
          </div>
        )}

        <button type="submit" className="btn-submit">
          Registrar {tipo === 'ingreso' ? 'Ingreso' : 'Egreso'}
        </button>
      </form>

      {mensaje && <div className="mensaje">{mensaje}</div>}
    </div>
  );
}

export default FormularioTransaccion;