// client/src/RatingView.js
import React, { useState, useEffect } from 'react';

export default function RatingView() {
  const userRole = localStorage.getItem('userRole');
  const userId = localStorage.getItem('userId');

  const [reports, setReports] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [selectedReport, setSelectedReport] = useState('');
  const [ratingValue, setRatingValue] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/reports')
      .then(r => r.json())
      .then(setReports)
      .catch(err => console.error('Failed to load reports'));

    fetch('http://localhost:5000/api/ratings')
      .then(r => r.json())
      .then(setRatings)
      .catch(err => console.error('Failed to load ratings'));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId) return alert('You must be logged in to rate.');

    // Only Students can submit ratings
    if (userRole !== 'Student') {
      return alert('Only students can submit ratings.');
    }

    const res = await fetch('http://localhost:5000/api/ratings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        rater_id: userId,       // Use 'rater_id' to match updated backend
        report_id: selectedReport, 
        rating: ratingValue, 
        comment 
      })
    });

    if (res.ok) {
      alert('Rating submitted successfully!');
      setComment('');
      setSelectedReport('');
      // Optionally refresh ratings
      fetch('http://localhost:5000/api/ratings')
        .then(r => r.json())
        .then(setRatings);
    } else {
      const error = await res.json();
      alert('❌ ' + (error.error || 'Failed to submit rating'));
    }
  };

  return (
    <div className="main-content">
      <h2>Lecture Ratings</h2>

      {/* Rating form ONLY for Students */}
      {userRole === 'Student' && (
        <form onSubmit={handleSubmit} style={{ marginBottom: '30px', padding: '15px', background: '#f9f9f9', borderRadius: '6px' }}>
          <h4>Submit Your Rating</h4>
          <div className="form-group">
            <label>Select Lecture Report</label>
            <select 
              value={selectedReport} 
              onChange={e => setSelectedReport(e.target.value)} 
              required
            >
              <option value="">-- Choose a report --</option>
              {reports.map(r => (
                <option key={r.id} value={r.id}>
                  {r.course_name} ({r.course_code}) - {r.date_of_lecture}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Rating (1–5)</label>
            <select 
              value={ratingValue} 
              onChange={e => setRatingValue(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5].map(n => (
                <option key={n} value={n}>{n} ⭐</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Comment (Optional)</label>
            <textarea 
              value={comment} 
              onChange={e => setComment(e.target.value)} 
              rows="3"
              placeholder="Share your feedback..."
            />
          </div>
          <button type="submit" className="btn">Submit Rating</button>
        </form>
      )}

      {/* Existing Ratings — visible to all roles */}
      <h3>Submitted Ratings</h3>
      {ratings.length === 0 ? (
        <p>No ratings available yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Course</th>
              <th>Rater</th>
              <th>Rating</th>
              <th>Comment</th>
            </tr>
          </thead>
          <tbody>
            {ratings.map((r, i) => (
              <tr key={i}>
                <td>{r.course_name}</td>
                <td>{r.rater_name || 'Anonymous'}</td>
                <td>{'⭐'.repeat(r.rating)}</td>
                <td>{r.comment || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}