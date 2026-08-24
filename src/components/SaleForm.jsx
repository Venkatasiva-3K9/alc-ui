import React, { useEffect, useMemo, useState } from 'react';

const COMMISSION_RATE = 0.10;
const COOLIE_PER = 5;
const CHARITY_PER = 1;
const emptyItem = () => ({ sacks: '', price: '', total: 0 });
const newSale = () => ({ farmerName: '', items: [emptyItem()], cash: '' });

export default function SaleForm({ editing, onSave, onCancel, saving = false, onSaved }) {
  const [sale, setSale] = useState(newSale());

  useEffect(() => {
    if (!editing) {
      setSale(newSale());
      return;
    }
    const items = Array.isArray(editing.items) && editing.items.length
      ? editing.items.map(item => ({ sacks: item.sacks ?? '', price: item.price ?? '', total: Number(item.total ?? ((Number(item.sacks) || 0) * (Number(item.price) || 0))) }))
      : [emptyItem()];
    setSale({ farmerName: editing.farmerName ?? '', items, cash: editing.cash ?? '' });
  }, [editing]);

  const updateItem = (index, field, value) => {
    setSale(prev => {
      const items = [...prev.items];
      const item = { ...items[index], [field]: value };
      item.total = (Number(item.sacks) || 0) * (Number(item.price) || 0);
      items[index] = item;
      const isLast = index === items.length - 1;
      if (isLast && item.sacks !== '' && item.price !== '') items.push(emptyItem());
      return { ...prev, items };
    });
  };

  const removeRow = index => {
    setSale(prev => {
      const items = prev.items.filter((_, i) => i !== index);
      return { ...prev, items: items.length ? items : [emptyItem()] };
    });
  };

  const totals = useMemo(() => {
    const valid = sale.items.filter(item => item.sacks !== '' || item.price !== '');
    const subtotal = valid.reduce((sum, item) => sum + (Number(item.sacks) || 0) * (Number(item.price) || 0), 0);
    const totalSacks = valid.reduce((sum, item) => sum + (Number(item.sacks) || 0), 0);
    const commission = Number((subtotal * COMMISSION_RATE).toFixed(2));
    const coolie = totalSacks * COOLIE_PER;
    const charity = totalSacks * CHARITY_PER;
    const cash = Number(sale.cash) || 0;
    const net = Number((subtotal - commission - coolie - charity - cash).toFixed(2));
    return { subtotal, totalSacks, commission, coolie, charity, cash, net };
  }, [sale]);

  const handleEnter = (event, index, field) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    if (field === 'sacks') {
      document.getElementById(`price-${index}`)?.focus();
    } else {
      setTimeout(() => document.getElementById(`sacks-${index + 1}`)?.focus(), 30);
    }
  };

  const reset = () => setSale(newSale());

  const submit = async () => {
    if (!sale.farmerName.trim()) {
      alert('Please enter farmer name.');
      return;
    }
    const items = sale.items.filter(item => item.sacks !== '' || item.price !== '').map(item => ({
      sacks: Number(item.sacks) || 0,
      price: Number(item.price) || 0,
      total: (Number(item.sacks) || 0) * (Number(item.price) || 0)
    }));
    if (!items.length) {
      alert('Please enter at least one item.');
      return;
    }
    const payload = {
      ...(editing?.id ? { id: editing.id } : {}),
      farmerName: sale.farmerName.trim(),
      date: editing?.date || new Date().toISOString(),
      items,
      subtotal: Number(totals.subtotal.toFixed(2)),
      commission: totals.commission,
      totalSacks: totals.totalSacks,
      coolie: totals.coolie,
      charity: totals.charity,
      cash: totals.cash,
      netPayable: totals.net
    };
    if (onSave) {
      await onSave(payload);
    } else if (onSaved) {
      await onSaved(payload);
    }
  };

  return (
    <div className="sale-entry-form">
      <div className="farmer-row">
        <label htmlFor="farmerName">Farmer Name</label>
        <input id="farmerName" className="farmer-input" placeholder="Enter farmer name" value={sale.farmerName} onChange={e => setSale(prev => ({ ...prev, farmerName: e.target.value }))} autoFocus />
      </div>

      <div className="entry-grid">
        <div className="table-card">
          <div className="table-scroll">
            <table className="items-table">
              <thead>
                <tr><th className="serial-header">S.No</th><th>Sacks</th><th>Price (₹)</th><th>Total (₹)</th><th className="action-header">Action</th></tr>
              </thead>
              <tbody>
                {sale.items.map((item, index) => (
                  <tr key={index}>
                    <td className="row-number">{index + 1}</td>
                    <td><input id={`sacks-${index}`} className="table-input" type="number" min="0" placeholder="Enter sacks" value={item.sacks} onFocus={e => e.target.select()} onChange={e => updateItem(index, 'sacks', e.target.value)} onKeyDown={e => handleEnter(e, index, 'sacks')} /></td>
                    <td><input id={`price-${index}`} className="table-input" type="number" min="0" step="0.01" placeholder="Enter price" value={item.price} onFocus={e => e.target.select()} onChange={e => updateItem(index, 'price', e.target.value)} onKeyDown={e => handleEnter(e, index, 'price')} /></td>
                    <td className="total-cell">₹{item.total.toFixed(2)}</td>
                    <td className="action-cell"><button type="button" className="row-edit-btn" title="Edit row" onClick={() => document.getElementById(`sacks-${index}`)?.focus()}>✎</button><button type="button" className="row-delete-btn" title="Delete row" onClick={() => removeRow(index)}>♜</button></td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><td></td><td className="sacks-total"><strong>{totals.totalSacks}</strong></td><td className="subtotal-label"><strong>Sub Total</strong></td><td className="subtotal-value"><strong>₹{totals.subtotal.toFixed(2)}</strong></td><td></td></tr>
              </tfoot>
            </table>
          </div>
          <button type="button" className="add-row-btn" onClick={() => setSale(prev => ({ ...prev, items: [...prev.items, emptyItem()] }))}>＋ Add Row</button>
        </div>

        <aside className="summary-panel">
          <h2><span>🍋</span> Summary</h2>
          <div className="summary-row"><span>Total Sacks</span><strong>{totals.totalSacks}</strong></div>
          <div className="summary-row"><span>Sub Total</span><span>₹{totals.subtotal.toFixed(2)}</span></div>
          <div className="summary-row"><span>Commission (10%)</span><span>₹{totals.commission.toFixed(2)}</span></div>
          <div className="summary-divider" />
          <div className="summary-row cash-summary"><span>Cash Received</span><input id="cash" type="number" min="0" step="0.01" value={sale.cash} onChange={e => setSale(prev => ({ ...prev, cash: e.target.value }))} /></div>
          <div className="summary-row"><span>Coolie (₹5 per bag)</span><span>₹{totals.coolie.toFixed(2)}</span></div>
          <div className="summary-row"><span>Charity (₹1 per bag)</span><span>₹{totals.charity.toFixed(2)}</span></div>
          <div className="summary-divider" />
          <div className="net-payable"><span>Net Payable</span><strong>₹{totals.net.toFixed(2)}</strong></div>
        </aside>
      </div>

      <div className="form-actions">
        <button type="button" className="reset-btn" disabled={saving} onClick={reset}>↻ Reset</button>
        <button type="button" className="save-btn" disabled={saving} onClick={submit}>{saving ? 'Saving...' : editing ? '▣ Update Sale' : '▣ Save Sale'}</button>
        {editing && <button type="button" className="cancel-link" disabled={saving} onClick={onCancel}>Cancel</button>}
      </div>
    </div>
  );
}
