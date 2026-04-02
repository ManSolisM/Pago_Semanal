import React, { useState } from 'react';
import Calendar from 'react-calendar';
import { useApp } from '../context/AppContext';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

export default function CalendarPage() {
  const { workRecords, employees, lands, getEmployeeById, getLandById } = useApp();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [filterEmp, setFilterEmp] = useState('');
  const [filterLand, setFilterLand] = useState('');

  const dateStr = format(selectedDate, 'yyyy-MM-dd');

  const filteredRecords = workRecords.filter(r =>
    (!filterEmp || r.employeeId === filterEmp) &&
    (!filterLand || r.landId === filterLand)
  );

  const dayRecords = filteredRecords.filter(r => r.date === dateStr);

  const getStatusForDate = (dateStr) => {
    const dayRecs = filteredRecords.filter(r => r.date === dateStr);
    if (dayRecs.length === 0) return null;
    if (dayRecs.every(r => r.status === 'paid')) return 'paid';
    if (dayRecs.some(r => r.status === 'confirmed')) return 'confirmed';
    return 'pending';
  };

  const tileContent = ({ date, view }) => {
    if (view !== 'month') return null;
    const ds = format(date, 'yyyy-MM-dd');
    const dayRecs = filteredRecords.filter(r => r.date === ds);
    if (dayRecs.length === 0) return null;

    const status = getStatusForDate(ds);

    return (
      <div style={{ display: 'flex', justifyContent: 'center', gap: 2, marginTop: 2 }}>
        {status === 'paid' && <span className="cal-dot cal-dot-paid" />}
        {status === 'confirmed' && <span className="cal-dot cal-dot-confirmed" />}
        {status === 'pending' && <span className="cal-dot cal-dot-pending" />}
        {dayRecs.length > 1 && <span style={{ fontSize: 8, color: 'var(--text-muted)' }}>+{dayRecs.length}</span>}
      </div>
    );
  };

  const tileClassName = ({ date, view }) => {
    if (view !== 'month') return '';
    const ds = format(date, 'yyyy-MM-dd');
    const status = getStatusForDate(ds);
    if (!status) return '';
    return `cal-tile-${status}`;
  };

  return (
    <div>
      {/* Legend */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="cal-dot cal-dot-pending" style={{ width: 10, height: 10 }} />
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Pendiente confirmación</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="cal-dot cal-dot-confirmed" style={{ width: 10, height: 10 }} />
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Trabajo confirmado</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="cal-dot cal-dot-paid" style={{ width: 10, height: 10 }} />
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Semana pagada</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Calendar */}
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <div className="card-title"><span className="card-title-icon" />CALENDARIO</div>
          </div>

          {/* Filters */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
            <select className="form-select" value={filterEmp} onChange={e => setFilterEmp(e.target.value)} style={{ flex: 1 }}>
              <option value="">Todos los empleados</option>
              {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
            <select className="form-select" value={filterLand} onChange={e => setFilterLand(e.target.value)} style={{ flex: 1 }}>
              <option value="">Todos los terrenos</option>
              {lands.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>

          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            tileContent={tileContent}
            tileClassName={tileClassName}
            locale="es-MX"
          />

          <style>{`
            .cal-tile-paid { background: var(--blue-dim) !important; }
            .cal-tile-confirmed { background: var(--green-dim) !important; }
            .cal-tile-pending { background: var(--yellow-dim) !important; }
            .react-calendar__navigation__label { 
              font-family: 'Bebas Neue', sans-serif !important;
              font-size: 16px !important;
              letter-spacing: 2px !important;
            }
          `}</style>
        </div>

        {/* Day detail */}
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <div className="card-title"><span className="card-title-icon" />DETALLE DEL DÍA</div>
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, color: 'var(--amber)', letterSpacing: 1 }}>
              {format(selectedDate, "EEEE dd 'de' MMMM", { locale: es }).toUpperCase()}
            </div>
          </div>

          {dayRecords.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📅</div>
              <p>Sin registros para este día{filterEmp || filterLand ? ' con los filtros aplicados' : ''}.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {dayRecords.map(r => (
                <div key={r.id} style={{
                  background: 'var(--bg-secondary)',
                  border: `1px solid ${r.status === 'paid' ? 'rgba(59,130,246,0.25)' : r.status === 'confirmed' ? 'rgba(34,197,94,0.25)' : 'rgba(234,179,8,0.25)'}`,
                  borderRadius: 'var(--radius)',
                  padding: '12px 14px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <div style={{ fontWeight: 700 }}>{getEmployeeById(r.employeeId)?.name || '—'}</div>
                    <span className={`badge badge-${r.status}`}>
                      {r.status === 'pending' ? 'Pendiente' : r.status === 'confirmed' ? 'Confirmado' : 'Pagado'}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
                    🌱 {getLandById(r.landId)?.name || '—'}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{r.activity}</div>
                  {r.notes && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{r.notes}</div>}
                </div>
              ))}
            </div>
          )}

          {/* Month summary */}
          <MonthSummary selectedDate={selectedDate} filterEmp={filterEmp} />
        </div>
      </div>

      {/* All records list for selected month */}
      <MonthRecordsList selectedDate={selectedDate} filterEmp={filterEmp} filterLand={filterLand} />
    </div>
  );
}

function MonthSummary({ selectedDate, filterEmp }) {
  const { workRecords, employees } = useApp();
  const monthStr = format(selectedDate, 'yyyy-MM');

  const monthRecords = workRecords.filter(r =>
    r.date.startsWith(monthStr) &&
    (!filterEmp || r.employeeId === filterEmp)
  );

  if (monthRecords.length === 0) return null;

  return (
    <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
      <div className="card-title" style={{ marginBottom: 12 }}>
        <span className="card-title-icon" />RESUMEN DEL MES
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        <div className="stat-card" style={{ padding: '10px 12px' }}>
          <div className="stat-label" style={{ fontSize: 9 }}>Total días</div>
          <div className="stat-value" style={{ fontSize: 22 }}>{monthRecords.length}</div>
        </div>
        <div className="stat-card" style={{ padding: '10px 12px' }}>
          <div className="stat-label" style={{ fontSize: 9 }}>Confirmados</div>
          <div className="stat-value green" style={{ fontSize: 22 }}>
            {monthRecords.filter(r => r.status === 'confirmed' || r.status === 'paid').length}
          </div>
        </div>
        <div className="stat-card" style={{ padding: '10px 12px' }}>
          <div className="stat-label" style={{ fontSize: 9 }}>Pagados</div>
          <div className="stat-value" style={{ fontSize: 22, color: 'var(--blue)' }}>
            {monthRecords.filter(r => r.status === 'paid').length}
          </div>
        </div>
      </div>
    </div>
  );
}

function MonthRecordsList({ selectedDate, filterEmp, filterLand }) {
  const { workRecords, getEmployeeById, getLandById } = useApp();
  const monthStr = format(selectedDate, 'yyyy-MM');

  const monthRecords = [...workRecords]
    .filter(r =>
      r.date.startsWith(monthStr) &&
      (!filterEmp || r.employeeId === filterEmp) &&
      (!filterLand || r.landId === filterLand)
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  if (monthRecords.length === 0) return null;

  return (
    <div className="card" style={{ marginTop: 20 }}>
      <div className="card-header">
        <div className="card-title"><span className="card-title-icon" />REGISTROS DE {format(selectedDate, 'MMMM yyyy', { locale: es }).toUpperCase()}</div>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: 'var(--text-muted)' }}>{monthRecords.length} registros</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Empleado</th>
              <th>Terreno</th>
              <th>Actividad</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {monthRecords.map(r => (
              <tr key={r.id}>
                <td style={{ fontFamily: "'DM Mono', monospace", fontSize: 12 }}>{r.date}</td>
                <td style={{ fontWeight: 600 }}>{getEmployeeById(r.employeeId)?.name || '—'}</td>
                <td style={{ color: 'var(--text-muted)' }}>{getLandById(r.landId)?.name || '—'}</td>
                <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.activity}</td>
                <td>
                  <span className={`badge badge-${r.status}`}>
                    {r.status === 'pending' ? 'Pendiente' : r.status === 'confirmed' ? 'Confirmado' : 'Pagado'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
