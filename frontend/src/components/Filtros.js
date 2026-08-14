import React from 'react';
import './Filtros.css';

function Filtros({ filtros, onFiltrar, onLimpiar, partidos }) {
  // Obtener valores únicos para los selects
  const dias = [...new Set(partidos.map((p) => p.dia))].sort((a, b) => {
    const orden = ['Viernes', 'Sábado', 'Domingo'];
    return orden.indexOf(a) - orden.indexOf(b);
  });

  const horarios = [...new Set(partidos.map((p) => p.horario))].sort();

  const categorias = [...new Set(partidos.map((p) => p.categoria))].sort();

  const hayFiltros = Object.values(filtros).some(Boolean);

  const handleChange = (e) => {
    const { name, value } = e.target;
    onFiltrar({ ...filtros, [name]: value });
  };

  return (
    <div className="filtros-bar">
      <div className="filtros-grupo">
        <label htmlFor="filtro-dia">📅 Día</label>
        <select
          id="filtro-dia"
          name="dia"
          value={filtros.dia}
          onChange={handleChange}
        >
          <option value="">Todos</option>
          {dias.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      <div className="filtros-grupo">
        <label htmlFor="filtro-horario">🕐 Horario</label>
        <select
          id="filtro-horario"
          name="horario"
          value={filtros.horario}
          onChange={handleChange}
        >
          <option value="">Todos</option>
          {horarios.map((h) => (
            <option key={h} value={h}>{h} hs</option>
          ))}
        </select>
      </div>

      <div className="filtros-grupo">
        <label htmlFor="filtro-categoria">🏆 Categoría</label>
        <select
          id="filtro-categoria"
          name="categoria"
          value={filtros.categoria}
          onChange={handleChange}
        >
          <option value="">Todas</option>
          {categorias.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {hayFiltros && (
        <button className="filtros-limpiar" onClick={onLimpiar}>
          ✕ Limpiar filtros
        </button>
      )}
    </div>
  );
}

export default Filtros;
