import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import SaleForm from '../components/SaleForm';
import { createSale, getSale, updateSale } from '../services/saleService';
import { useNotify } from '../context';

export default function SaleEntryPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const editing = Boolean(id);
  const [sale, setSale] = useState(null);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const notify = useNotify();

  useEffect(() => {
    if (!editing) return;
    let active = true;
    (async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getSale(id);
        if (active) setSale(data);
      } catch (e) {
        console.error(e);
        if (active) setError(`Unable to load the selected sale. ${e.message}`);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [editing, id]);

  const handleSave = async payload => {
    try {
      setSaving(true);
      setError('');
      if (editing) {
        await updateSale(id, payload);
        notify('Sale updated successfully');
      } else {
        await createSale(payload);
        notify('Sale saved successfully');
      }
      navigate('/');
    } catch (e) {
      console.error(e);
      setError(`Unable to ${editing ? 'update' : 'save'} the sale. ${e.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="message-page"><div className="message">Loading sale...</div></div>;

  if (editing && !sale) {
    return <div className="message-page"><div className="error-message">{error || 'Sale not found.'}</div><button className="outline-button" onClick={() => navigate('/')}>Back to Dashboard</button></div>;
  }

  return (
    <section className="entry-page">
      <div className="entry-page-heading">
        <div>
          <h1><span className="heading-lemon">🍋</span> {editing ? 'Edit Farmer Sale' : "Farmer's Sales Management"}</h1>
          <p>{editing ? 'Update the selected sale and save your changes.' : 'Enter sacks and price quickly using the keyboard.'}</p>
        </div>
        <button className="outline-button" onClick={() => navigate('/')}>Dashboard</button>
      </div>
      {error && <div className="error-message">{error}</div>}
      <SaleForm editing={sale} onSave={handleSave} onCancel={() => navigate('/')} saving={saving} />
    </section>
  );
}
