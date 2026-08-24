import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SaleForm from '../components/SaleForm';
import { createSale, deleteSale, getSales } from '../services/saleService';
import { useNotify } from '../context';

export default function Dashboard() {
  const navigate = useNavigate();
  const [sales, setSales] = useState([]);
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
      console.error(e);
      setError(`Unable to load sales. ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSales(); }, []);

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

  const handleSave = async payload => {
    try {
      setError('');
      await createSale(payload);
      await loadSales();
      notify('Sale saved successfully');
    } catch (e) {
      setError(`Unable to save the sale. ${e.message}`);
      throw e;
    }
  };

  return (
    <div className="dashboard-page">
      <section className="entry-card">
        <div className="section-heading">
          <h1><span className="heading-lemon">🍋</span> Farmer's Sales Management</h1>
          <button className="outline-button" onClick={() => navigate('/sales')}>Sales List</button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <SaleForm onSave={handleSave} />
      </section>

      <section className="saved-sales-card">
        <div className="saved-sales-heading">
          <h2><span className="heading-icon">☷</span> Saved Sales</h2>
          <button className="outline-button small" onClick={() => navigate('/sales')}>View All <span>›</span></button>
        </div>

        {loading ? (
          <div className="message">Loading sales...</div>
        ) : sales.length === 0 ? (
          <div className="empty-state">No sales yet. Save the first farmer sale above.</div>
        ) : (
          <div className="sales-table-wrap">
            <table className="saved-sales-table">
              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Farmer Name</th>
                  <th>Total Sacks</th>
                  <th>Sub Total</th>
                  <th>Net Payable</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sales.slice(0, 5).map(sale => (
                  <tr key={sale.id}>
                    <td>{sales.slice(0, 5).findIndex(item => item.id === sale.id) + 1}</td>
                    <td className="farmer-name">{sale.farmerName}</td>
                    <td>{sale.totalSacks ?? 0}</td>
                    <td>₹{Number(sale.subtotal || 0).toFixed(2)}</td>
                    <td className="net-cell">₹{Number(sale.netPayable || 0).toFixed(2)}</td>
                    <td>{formatDateTime(sale.date)}</td>
                    <td>
                      <div className="saved-actions">
                        <button className="icon-btn view" title="View" onClick={() => navigate(`/sales/edit/${sale.id}`)}>◉</button>
                        <button className="icon-btn edit" title="Edit" onClick={() => navigate(`/sales/edit/${sale.id}`)}>✎</button>
                        <button className="icon-btn delete" title="Delete" onClick={() => handleDelete(sale.id)}>♜</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-IN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}
