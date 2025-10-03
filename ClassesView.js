import React, { useState, useEffect } from 'react';

export default function ClassesView() {
  const userRole = localStorage.getItem('userRole'); // 👈 Get current user role

  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [newClass, setNewClass] = useState({ 
    class_name: '', 
    course_id: '', 
    lecturer_id: '', 
    schedule: '', 
    venue: '' 
  });

  useEffect(() => {
    fetch('http://localhost:5000/api/classes')
      .then(r => r.json())
      .then(setClasses);
    fetch('http://localhost:5000/api/courses')
      .then(r => r.json())
      .then(setCourses);
    fetch('http://localhost:5000/api/users')
      .then(r => r.json())
      .then(setUsers);
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    const res = await fetch('http://localhost:5000/api/classes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newClass)
    });
    if (res.ok) {
      // Refresh list
      fetch('http://localhost:5000/api/classes')
        .then(r => r.json())
        .then(setClasses);
      setNewClass({ class_name: '', course_id: '', lecturer_id: '', schedule: '', venue: '' });
    } else {
      alert('Failed to add class');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this class?')) return;
    const res = await fetch(`http://localhost:5000/api/classes/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setClasses(classes.filter(c => c.id !== id));
    } else {
      alert('Failed to delete class');
    }
  };

  return (
    <div className="main-content">
      <h2>Classes</h2>

      {/* 👇 Show "Add Class" form ONLY to PL or PRL */}
      {(userRole === 'PL' || userRole === 'PRL') && (
        <form 
          onSubmit={handleAdd} 
          style={{ 
            marginBottom: '30px', 
            padding: '15px', 
            background: '#f9f9f9', 
            borderRadius: '6px' 
          }}
        >
          <h4>Add New Class</h4>
          <input
            placeholder="Class Name"
            value={newClass.class_name}
            onChange={e => setNewClass({...newClass, class_name: e.target.value})}
            required
          /><br/>
          <select
            value={newClass.course_id}
            onChange={e => setNewClass({...newClass, course_id: e.target.value})}
            required
          >
            <option value="">Select Course</option>
            {courses.map(c => (
              <option key={c.id} value={c.id}>{c.course_name}</option>
            ))}
          </select><br/>
          <select
            value={newClass.lecturer_id}
            onChange={e => setNewClass({...newClass, lecturer_id: e.target.value})}
          >
            <option value="">Assign Lecturer (optional)</option>
            {users.filter(u => u.role === 'Lecturer').map(u => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select><br/>
          <input
            placeholder="Schedule (e.g., Mon 10:00)"
            value={newClass.schedule}
            onChange={e => setNewClass({...newClass, schedule: e.target.value})}
          /><br/>
          <input
            placeholder="Venue"
            value={newClass.venue}
            onChange={e => setNewClass({...newClass, venue: e.target.value})}
          /><br/>
          <button type="submit" className="btn">Add Class</button>
        </form>
      )}

      {/* Classes Table — visible to all */}
      <table>
        <thead>
          <tr>
            <th>Class</th>
            <th>Course</th>
            <th>Lecturer</th>
            <th>Schedule</th>
            <th>Venue</th>
            {(userRole === 'PL' || userRole === 'PRL') && <th>Action</th>}
          </tr>
        </thead>
        <tbody>
          {classes.map(c => (
            <tr key={c.id}>
              <td>{c.class_name}</td>
              <td>{c.course_name}</td>
              <td>{c.lecturer_name || '—'}</td>
              <td>{c.schedule}</td>
              <td>{c.venue}</td>
              {/* 👇 Delete button ONLY for PL/PRL */}
              {(userRole === 'PL' || userRole === 'PRL') && (
                <td>
                  <button 
                    className="btn-danger" 
                    onClick={() => handleDelete(c.id)}
                    style={{ padding: '4px 8px', fontSize: '0.85rem' }}
                  >
                    Delete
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