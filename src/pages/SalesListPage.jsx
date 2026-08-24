import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteSale, getSales } from '../services/saleService';
import { useNotify } from '../context';

export default function SalesListPage() {
  const navigate = useNavigate();
  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const notify = useNotify();

  const loadSales = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getSales();
      setSales(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(`Unable to load sales. ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSales(); }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sales;
    return sales.filter(sale => String(sale.farmerName || '').toLowerCase().includes(q));
  }, [sales, search]);

  const handleDelete = async id => {
    if (!window.confirm('Delete this sale? This cannot be undone.')) return;
    try {
      await deleteSale(id);
      setSales(prev => prev.filter(sale => sale.id !== id));
      notify('Sale deleted successfully');
    } catch (e) {
      setError(`Unable to delete sale. ${e.message}`);
    }
  };

  return (
    <section className="list-page">
      <div className="list-page-header">
        <div>
          <h1><span className="heading-lemon">🍋</span> Saved Sales</h1>
          <p>Search, edit or delete saved farmer sales.</p>
        </div>
        <button className="primary-button" onClick={() => navigate('/sales/new')}>＋ New Sale</button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="list-toolbar">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search farmer name..." />
        <button className="outline-button" onClick={loadSales}>Refresh</button>
      </div>

      {loading ? <div className="message">Loading sales...</div> : (
        <div className="sales-table-wrap full-list">
          <table className="saved-sales-table">
            <thead>
              <tr><th>S.No</th><th>Farmer Name</th><th>Total Sacks</th><th>Sub Total</th><th>Net Payable</th><th>Date</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map((sale, index) => (
                <tr key={sale.id}>
                  <td>{index + 1}</td>
                  <td className="farmer-name">{sale.farmerName}</td>
                  <td>{sale.totalSacks ?? 0}</td>
                  <td>₹{Number(sale.subtotal || 0).toFixed(2)}</td>
                  <td className="net-cell">₹{Number(sale.netPayable || 0).toFixed(2)}</td>
                  <td>{formatDateTime(sale.date)}</td>
                  <td><div className="saved-actions"><button className="icon-btn edit" onClick={() => navigate(`/sales/edit/${sale.id}`)}>✎</button><button className="icon-btn delete" onClick={() => handleDelete(sale.id)}>♜</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && <div className="empty-state">No matching sales found.</div>}
        </div>
      )}
    </section>
  );
}

function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
