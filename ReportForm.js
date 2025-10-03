// src/ReportForm.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ReportForm() {
  const [data, setData] = useState({
    faculty_name: '', class_name: '', week_of_reporting: '', date_of_lecture: '',
    course_name: '', course_code: '', lecturer_name: '', actual_students_present: '',
    total_registered_students: '', venue: '', scheduled_time: '', topic_taught: '',
    learning_outcomes: '', lecturer_recommendations: ''
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await fetch('http://localhost:5000/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    alert('Report submitted!');
    navigate('/lecturer');
  };

  return (
    <div className="main-content">
      <h2>Lecturer Reporting Form</h2>
      <form onSubmit={handleSubmit}>
        {Object.keys(data).map(key => (
          <div className="form-group" key={key}>
            <label>{key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</label>
            <input
              name={key}
              value={data[key]}
              onChange={handleChange}
              required
            />
          </div>
        ))}
        <button type="submit" className="btn">Submit Report</button>
      </form>
    </div>
  );
}