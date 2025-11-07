import React, { useState, useEffect } from 'react';
import { sendEmail } from './services/api';

const STORAGE_KEY = 'review_notification_draft';

function App() {
  const [inspectedMonth, setInspectedMonth] = useState('');
  const [contractNumber, setContractNumber] = useState('');
  const [contractName, setContractName] = useState('');
  const [rows, setRows] = useState([
    { id: 1, category: '', error: '', correctiveAction: '' }
  ]);

  // Load saved data from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setInspectedMonth(data.inspectedMonth || '');
        setContractNumber(data.contractNumber || '');
        setContractName(data.contractName || '');
        setRows(data.rows || [{ id: 1, category: '', error: '', correctiveAction: '' }]);
      } catch (e) {
        console.error('Error loading saved data:', e);
      }
    }
  }, []);

  // Save to localStorage
  const handleSave = () => {
    const data = {
      inspectedMonth,
      contractNumber,
      contractName,
      rows
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    alert('✅ Draft saved successfully!');
  };

  // Clear all data
  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      setInspectedMonth('');
      setContractNumber('');
      setContractName('');
      setRows([{ id: 1, category: '', error: '', correctiveAction: '' }]);
      localStorage.removeItem(STORAGE_KEY);
      alert('🧹 All data cleared!');
    }
  };

  // Add new row
  const handleAddRow = () => {
    const newId = rows.length > 0 ? Math.max(...rows.map(r => r.id)) + 1 : 1;
    setRows([...rows, { id: newId, category: '', error: '', correctiveAction: '' }]);
  };

  // Update row data
  const updateRow = (id, field, value) => {
    setRows(rows.map(row => 
      row.id === id ? { ...row, [field]: value } : row
    ));
  };

  // Delete row
  const deleteRow = (id) => {
    if (rows.length > 1) {
      setRows(rows.filter(row => row.id !== id));
    }
  };

  // Generate HTML for email
const generateEmailHTML = () => {
  const tableRows = rows.map(row => `
    <tr>
      <td style="border: 1px solid #000; padding: 8px; vertical-align: top; text-align: center; word-wrap: break-word; overflow-wrap: break-word;">${row.category}</td>
      <td style="border: 1px solid #000; padding: 8px; vertical-align: top; text-align: center; word-wrap: break-word; overflow-wrap: break-word;">${row.error}</td>
      <td style="border: 1px solid #000; padding: 8px; vertical-align: top; text-align: center; word-wrap: break-word; overflow-wrap: break-word;">${row.correctiveAction}</td>
    </tr>
  `).join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 0; }
  </style>
</head>
<body>
  <!-- Fixed-width wrapper table (Outlook safe) -->
  <table role="presentation" style="width:820px; margin:0 auto; border-collapse:collapse; font-family:Arial, sans-serif; font-size:11pt; color:#000;">
    <tr>
      <td>
        <!-- Title -->
        <div style="font-size:14pt; font-weight:bold; margin-bottom:20px; color:#3567A0;">Review Notification</div>
        
        <!-- Contract details -->
        <div style="border-top:1px solid #d0d0d0; padding-top:15px; margin-bottom:15px;">
          <table style="width:100%; border-collapse:collapse;">
            <tr>
              <td style="width:150px; padding:4px 0;"><strong>Inspected Month:</strong></td>
              <td style="padding:4px 0;">${inspectedMonth}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;"><strong>Contract Number:</strong></td>
              <td style="padding:4px 0;">${contractNumber}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;"><strong>Contract Name:</strong></td>
              <td style="padding:4px 0;">${contractName}</td>
            </tr>
          </table>
        </div>

        <!-- Inspection details -->
        <div style="border-top:1px solid #d0d0d0; padding-top:15px; margin-bottom:15px;">
          <p style="margin:0 0 6px 0; color:#3567A0;">Hi, please see your inspection details below:</p>
          <hr style="border:none; border-top:1px solid #d0d0d0; margin:6px 0 14px 0;">

          <!-- Table -->
          <table style="width:100%; border-collapse:collapse; border:1px solid #000; table-layout:fixed;">
            <thead>
              <tr style="background-color:#f0f0f0;">
                <th style="width:33.3%; border:1px solid #000; padding:8px; text-align:center; font-weight:bold;">Category</th>
                <th style="width:33.3%; border:1px solid #000; padding:8px; text-align:center; font-weight:bold;">Error</th>
                <th style="width:33.3%; border:1px solid #000; padding:8px; text-align:center; font-weight:bold;">Corrective Action</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>
        </div>

        <div style="border-top:1px solid #d0d0d0; padding-top:15px;"></div>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
};



  // Handle submit
  const handleSubmit = async () => {
    // Validate required fields
    if (!inspectedMonth || !contractNumber || !contractName) {
      alert('⚠️ Please fill in all required fields (Inspected Month, Contract Number, Contract Name)');
      return;
    }

    // Check if at least one row has data
    const hasData = rows.some(row => row.category || row.error || row.correctiveAction);
    if (!hasData) {
      alert('⚠️ Please add at least one row with data in the table');
      return;
    }

    const html = generateEmailHTML();
    
    try {
      const result = await sendEmail(html);
      if (result.ok) {
        alert('✅ Email created successfully! Check your Outlook.');
      } else {
        alert(`❌ Error: ${result.error || 'Failed to create email'}`);
      }
    } catch (error) {
      alert(`❌ Error: ${error.message}`);
    }
  };

  return (
    <div className="app-container">
      <div className="card">
        <h1 className="title">Review Notification</h1>
        
        <div className="header-section">
          <div className="form-group">
            <label>Inspected Month:</label>
            <input
              type="text"
              value={inspectedMonth}
              onChange={(e) => setInspectedMonth(e.target.value)}
              placeholder="e.g., October Billing Cycle, 2025"
            />
          </div>
          
          <div className="form-group">
            <label>Contract Number:</label>
            <input
              type="text"
              value={contractNumber}
              onChange={(e) => setContractNumber(e.target.value)}
              placeholder="e.g., 7151078-002-S739"
            />
          </div>
          
          <div className="form-group">
            <label>Contract Name:</label>
            <input
              type="text"
              value={contractName}
              onChange={(e) => setContractName(e.target.value)}
              placeholder="e.g., GE DUS RENEWAL"
            />
          </div>
        </div>

        <div className="content-section">
          <p className="static-text">Hi, please see your inspection details below:</p>
          
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Error</th>
                  <th>Corrective Action</th>
                  <th style={{ width: '50px' }}></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <textarea
                        value={row.category}
                        onChange={(e) => updateRow(row.id, 'category', e.target.value)}
                        placeholder="Enter category"
                        rows="3"
                      />
                    </td>
                    <td>
                      <textarea
                        value={row.error}
                        onChange={(e) => updateRow(row.id, 'error', e.target.value)}
                        placeholder="Enter error description"
                        rows="3"
                      />
                    </td>
                    <td>
                      <textarea
                        value={row.correctiveAction}
                        onChange={(e) => updateRow(row.id, 'correctiveAction', e.target.value)}
                        placeholder="Enter corrective action"
                        rows="3"
                      />
                    </td>
                    <td>
                      {rows.length > 1 && (
                        <button
                          className="delete-btn"
                          onClick={() => deleteRow(row.id)}
                          title="Delete row"
                        >
                          ×
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button className="add-row-btn" onClick={handleAddRow}>
            + Add Row
          </button>
        </div>

        <div className="button-group">
          <button className="btn btn-save" onClick={handleSave}>
            💾 Save
          </button>
          <button className="btn btn-submit" onClick={handleSubmit}>
            📧 Submit
          </button>
          <button className="btn btn-clear" onClick={handleClear}>
            🧹 Clear
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;