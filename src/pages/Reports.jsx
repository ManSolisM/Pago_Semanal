import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { format, parseISO, startOfMonth, endOfMonth, eachMonthOfInterval, subMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: 6, padding: '8px 12px', fontSize: 12 }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} style={{ color: p.fill || 'var(--amber)' }}>
          {p.name}: <strong>{p.value}</strong>
        </div>
      ))}
    </div>
  );
};

export default function Reports() {
  const { employees, lands, workRecords, paymentHistory, dayValue, getEmployeeById, getLandById } = useApp();

  const [filterEmp, setFilterEmp] = useState('');
  const [filterLand, setFilterLand] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Filtered records
  const filtered = useMemo(() => workRecords.filter(r => {
    if (filterEmp && r.employeeId !== filterEmp) return false;
    if (filterLand && r.landId !== filterLand) return false;
    if (filterMonth && !r.date.startsWith(filterMonth)) return false;
    if (filterStatus && r.status !== filterStatus) return false;
    return true;
  }), [workRecords, filterEmp, filterLand, filterMonth, filterStatus]);

  // Days per employee chart
  const empChartData = employees.map(e => ({
    name: e.name.split(' ')[0],
    total: filtered.filter(r => r.employeeId === e.id).length,
    pagados: filtered.filter(r => r.employeeId === e.id && r.status === 'paid').length,
    pendientes: filtered.filter(r => r.employeeId === e.id && r.status !== 'paid').length,
  })).filter(d => d.total > 0);

  // Monthly trend chart
  const monthlyData = useMemo(() => {
    const months = eachMonthOfInterval({ start: subMonths(new Date(), 5), end: new Date() });
    return months.map(m => {
      const ms = format(m, 'yyyy-MM');
      const monthRecords = workRecords.filter(r => r.date.startsWith(ms));
      return {
        name: format(m, 'MMM', { locale: es }).toUpperCase(),
        registros: monthRecords.length,
        pagados: monthRecords.filter(r => r.status === 'paid').length,
      };
    });
  }, [workRecords]);

  // Stats
  const totalDays = filtered.length;
  const paidDays = filtered.filter(r => r.status === 'paid').length;
  const pendingDays = filtered.filter(r => r.status !== 'paid').length;
  const pendingAmount = pendingDays * dayValue;
  const paidAmount = paymentHistory.reduce((s, p) => s + p.totalAmount, 0);

  // Months for filter
  const availableMonths = [...new Set(workRecords.map(r => r.date.slice(0, 7)))].sort().reverse();

  // EXPORT PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('REPORTE DE TRABAJO Y PAGOS', 14, 20);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(120, 120, 120);
    doc.text(`Generado: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 14, 28);
    doc.text(`Valor por día: $${dayValue}`, 14, 34);

    // Summary
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('RESUMEN', 14, 46);

    autoTable(doc, {
      startY: 50,
      head: [['Métrica', 'Valor']],
      body: [
        ['Total registros (filtro actual)', totalDays],
        ['Días pagados', paidDays],
        ['Días pendientes', pendingDays],
        ['Monto pendiente', `$${pendingAmount.toLocaleString()}`],
        ['Total pagado histórico', `$${paidAmount.toLocaleString()}`],
      ],
      theme: 'grid',
      headStyles: { fillColor: [245, 158, 11], textColor: 0 },
    });

    // Records table
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('REGISTROS', 14, doc.lastAutoTable.finalY + 14);

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 18,
      head: [['Fecha', 'Empleado', 'Terreno', 'Actividad', 'Estado']],
      body: filtered.slice(0, 200).map(r => [
        r.date,
        getEmployeeById(r.employeeId)?.name || '—',
        getLandById(r.landId)?.name || '—',
        r.activity.slice(0, 40),
        r.status === 'paid' ? 'Pagado' : r.status === 'confirmed' ? 'Confirmado' : 'Pendiente',
      ]),
      theme: 'striped',
      headStyles: { fillColor: [30, 30, 30], textColor: 240 },
      styles: { fontSize: 8 },
    });

    doc.save('reporte-pagos.pdf');
  };

  // EXPORT EXCEL
  const exportExcel = () => {
    const wb = XLSX.utils.book_new();

    // Records sheet
    const recordsData = filtered.map(r => ({
      Fecha: r.date,
      Empleado: getEmployeeById(r.employeeId)?.name || '',
      Terreno: getLandById(r.landId)?.name || '',
      Actividad: r.activity,
      Notas: r.notes || '',
      Estado: r.status === 'paid' ? 'Pagado' : r.status === 'confirmed' ? 'Confirmado' : 'Pendiente',
    }));
    const ws1 = XLSX.utils.json_to_sheet(recordsData);
    XLSX.utils.book_append_sheet(wb, ws1, 'Registros');

    // Payments sheet
    const paymentsData = paymentHistory.map(p => ({
      'Fecha de Pago': format(parseISO(p.paidAt), 'dd/MM/yyyy HH:mm'),
      Empleado: getEmployeeById(p.employeeId)?.name || '',
      Días: p.totalDays,
      'Valor/Día': p.dayValue,
      Total: p.totalAmount,
      'Semana Desde': p.weekDates?.[0] || '',
      'Semana Hasta': p.weekDates?.[6] || '',
    }));
    const ws2 = XLSX.utils.json_to_sheet(paymentsData);
    XLSX.utils.book_append_sheet(wb, ws2, 'Historial de Pagos');

    // Summary per employee
    const summaryData = employees.map(e => {
      const empRecords = workRecords.filter(r => r.employeeId === e.id);
      const empPayments = paymentHistory.filter(p => p.employeeId === e.id);
      return {
        Empleado: e.name,
        'Total Días': empRecords.length,
        'Días Pagados': empRecords.filter(r => r.status === 'paid').length,
        'Días Pendientes': empRecords.filter(r => r.status !== 'paid').length,
        'Total Cobrado': empPayments.reduce((s, p) => s + p.totalAmount, 0),
        'Pendiente': empRecords.filter(r => r.status !== 'paid').length * dayValue,
      };
    });
    const ws3 = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, ws3, 'Resumen por Empleado');

    XLSX.writeFile(wb, 'reporte-pagos.xlsx');
  };

  return (
    <div>
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total registros</div>
          <div className="stat-value">{totalDays}</div>
          <div className="stat-sub">en el filtro actual</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Días pagados</div>
          <div className="stat-value green">{paidDays}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Días pendientes</div>
          <div className="stat-value amber">{pendingDays}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Monto pendiente</div>
          <div className="stat-value amber">${pendingAmount.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total pagado hist.</div>
          <div className="stat-value">${paidAmount.toLocaleString()}</div>
        </div>
      </div>

      {/* Filters & Export */}
      <div className="card">
        <div className="card-header">
          <div className="card-title"><span className="card-title-icon" />FILTROS Y EXPORTACIÓN</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={exportPDF}>
              ↓ PDF
            </button>
            <button className="btn btn-primary btn-sm" onClick={exportExcel}>
              ↓ Excel
            </button>
          </div>
        </div>
        <div className="filters-bar">
          <select className="form-select" value={filterEmp} onChange={e => setFilterEmp(e.target.value)}>
            <option value="">Todos los empleados</option>
            {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <select className="form-select" value={filterLand} onChange={e => setFilterLand(e.target.value)}>
            <option value="">Todos los terrenos</option>
            {lands.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select className="form-select" value={filterMonth} onChange={e => setFilterMonth(e.target.value)}>
            <option value="">Todos los meses</option>
            {availableMonths.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <select className="form-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">Todos los estados</option>
            <option value="pending">Pendiente</option>
            <option value="confirmed">Confirmado</option>
            <option value="paid">Pagado</option>
          </select>
          {(filterEmp || filterLand || filterMonth || filterStatus) && (
            <button className="btn btn-secondary btn-sm" onClick={() => { setFilterEmp(''); setFilterLand(''); setFilterMonth(''); setFilterStatus(''); }}>
              ✕ Limpiar
            </button>
          )}
        </div>
      </div>

      {/* Charts */}
      {employees.length > 0 && workRecords.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          <div className="card" style={{ marginBottom: 0 }}>
            <div className="card-header">
              <div className="card-title"><span className="card-title-icon" />DÍAS POR EMPLEADO</div>
            </div>
            {empChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={empChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                  <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="pagados" name="Pagados" fill="var(--blue)" radius={[3,3,0,0]} />
                  <Bar dataKey="pendientes" name="Pendientes" fill="var(--amber)" radius={[3,3,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state" style={{ padding: 24 }}><p>Sin datos</p></div>
            )}
          </div>

          <div className="card" style={{ marginBottom: 0 }}>
            <div className="card-header">
              <div className="card-title"><span className="card-title-icon" />TENDENCIA MENSUAL</div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="registros" name="Total" fill="var(--amber-dim)" stroke="var(--amber)" radius={[3,3,0,0]} />
                <Bar dataKey="pagados" name="Pagados" fill="var(--blue)" radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Per employee summary */}
      {employees.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div className="card-title"><span className="card-title-icon" />RESUMEN POR EMPLEADO</div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Empleado</th>
                  <th>Total días</th>
                  <th>Pagados</th>
                  <th>Pendientes</th>
                  <th>Monto pendiente</th>
                  <th>Total cobrado</th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => {
                  const empRecords = filtered.filter(r => r.employeeId === emp.id);
                  const paid = empRecords.filter(r => r.status === 'paid').length;
                  const pending = empRecords.filter(r => r.status !== 'paid').length;
                  const totalPaid = paymentHistory.filter(p => p.employeeId === emp.id).reduce((s, p) => s + p.totalAmount, 0);
                  return (
                    <tr key={emp.id}>
                      <td style={{ fontWeight: 700 }}>{emp.name}</td>
                      <td style={{ fontFamily: "'DM Mono', monospace" }}>{empRecords.length}</td>
                      <td style={{ fontFamily: "'DM Mono', monospace", color: 'var(--blue)' }}>{paid}</td>
                      <td style={{ fontFamily: "'DM Mono', monospace", color: 'var(--amber)' }}>{pending}</td>
                      <td style={{ fontFamily: "'DM Mono', monospace", color: pending > 0 ? 'var(--amber)' : 'var(--text-muted)', fontWeight: 600 }}>
                        ${(pending * dayValue).toLocaleString()}
                      </td>
                      <td style={{ fontFamily: "'DM Mono', monospace", color: 'var(--green)' }}>
                        ${totalPaid.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Records table */}
      <div className="card">
        <div className="card-header">
          <div className="card-title"><span className="card-title-icon" />HISTORIAL DE ACTIVIDADES ({filtered.length})</div>
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📊</div>
            <p>Sin registros con los filtros aplicados.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Empleado</th>
                  <th>Terreno</th>
                  <th>Actividad</th>
                  <th>Notas</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {[...filtered].sort((a,b) => new Date(b.date) - new Date(a.date)).map(r => (
                  <tr key={r.id}>
                    <td style={{ fontFamily: "'DM Mono', monospace", fontSize: 12 }}>{r.date}</td>
                    <td style={{ fontWeight: 600 }}>{getEmployeeById(r.employeeId)?.name || '—'}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{getLandById(r.landId)?.name || '—'}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.activity}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{r.notes || '—'}</td>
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
        )}
      </div>
    </div>
  );
}
