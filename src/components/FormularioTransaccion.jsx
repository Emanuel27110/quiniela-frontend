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
  const [mensaje, setMensaje] = useState('');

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

    try {
      await axios.post(`${API_URL}/transacciones`, {
        tipo,
        ...formData,
        monto: parseFloat(formData.monto)
      });
      
      if (formData.metodoPago === 'fiado') {
        setMensaje(`✅ Fiado registrado correctamente para ${formData.cliente}`);
      } else {
        setMensaje(`✅ ${tipo === 'ingreso' ? 'Ingreso' : 'Egreso'} registrado correctamente`);
      }
      
      setFormData({
        categoria: 'quiniela',
        monto: '',
        metodoPago: 'efectivo',
        cliente: ''
      });
      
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

        <div className="form-group">
          <label>Monto:</label>
          <input
            type="number"
            name="monto"
            value={formData.monto}
            onChange={handleChange}
            placeholder="0.00"
            step="0.01"
            required
          />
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