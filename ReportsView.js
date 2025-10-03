// src/ReportsView.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export default function ReportsView() {
  const userRole = localStorage.getItem('userRole');
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/reports')
      .then(res => res.json())
      .then(setReports)
      .catch(err => console.error('Failed to load reports:', err));
  }, []);

  const filtered = reports.filter(r =>
    r.course_name.toLowerCase().includes(search.toLowerCase()) ||
    r.lecturer_name.toLowerCase().includes(search.toLowerCase())
  );

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filtered);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Lecture Reports");
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([buf]), 'lecture_reports.xlsx');
  };

  return (
    <div className="main-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Reports</h2>
        
        {/* ✅ Only Lecturer can submit new reports */}
        {userRole === 'Lecturer' && (
          <button 
            className="btn" 
            onClick={() => navigate('/lecturer/report-form')}
            style={{ padding: '6px 12px' }}
          >
            + Submit Report
          </button>
        )}

        {/* ✅ Only PRL can export to Excel (Extra Credit) */}
        {userRole === 'PRL' && (
          <button 
            className="btn" 
            onClick={exportExcel}
            style={{ padding: '6px 12px' }}
          >
            Export Excel
          </button>
        )}
      </div>

      {/* Search (for all roles – Extra Credit) */}
      <div className="search-box" style={{ marginBottom: '20px' }}>
        <input
          placeholder="Search by course or lecturer..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ padding: '0.5rem', width: '300px' }}
        />
      </div>

      {/* Reports Table */}
      <table>
        <thead>
          <tr>
            <th>Course</th>
            <th>Lecturer</th>
            <th>Date</th>
            <th>Students (Present / Registered)</th>
            <th>Topic</th>
            {/* Optional: PRL can add feedback per report */}
            {userRole === 'PRL' && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {filtered.map(r => (
            <tr key={r.id}>
              <td>{r.course_name} ({r.course_code})</td>
              <td>{r.lecturer_name}</td>
              <td>{r.date_of_lecture}</td>
              <td>{r.actual_students_present} / {r.total_registered_students}</td>
              <td>{r.topic_taught.length > 30 ? r.topic_taught.substring(0, 30) + '...' : r.topic_taught}</td>
              
              {/* PRL: Add feedback button (optional enhancement) */}
              {userRole === 'PRL' && (
                <td>
                  <button className="btn" style={{ fontSize: '0.85rem', padding: '4px 8px' }}>
                    Add Feedback
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}