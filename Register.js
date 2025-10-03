import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('http://localhost:5000/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    if (res.ok) {
      alert('✅ Registration successful! Please log in.');
      navigate('/login');
    } else {
      const data = await res.json();
      alert('❌ ' + data.error);
    }
  };

  return (
    <div style={{ padding: '60px', maxWidth: '400px', margin: '0 auto' }}>
      <h2>Student Registration</h2>
      <form onSubmit={handleSubmit}>
        <input className="form-control" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required /><br/>
        <input type="email" className="form-control" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required /><br/>
        <input type="password" className="form-control" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required /><br/>
        <button type="submit" className="btn">Register</button>
        <p><a href="/login">← Back to Login</a></p>
      </form>
    </div>
  );
}