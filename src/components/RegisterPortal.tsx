import React, { useState } from 'react';

export default function RegisterPortal() {
  const [formData, setFormData] = useState({ name: '', username: '', password: '' });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          ownerName: '',
          mobile: '',
          email: '',
          address: ''
        })
      });
      const contentType = res.headers.get("content-type") || "";
      if (res.ok && contentType.includes("application/json")) {
        const data = await res.json();
        if (data.restaurantId) {
          localStorage.setItem('restaurantId', String(data.restaurantId));
        }
        alert('Registration successful! Logging you in automatically...');
        window.location.href = '/'; // Back to main portal
      } else if (contentType.includes("application/json")) {
        const data = await res.json();
        alert(data.error || 'Failed to register');
      } else {
        alert('Registration failed due to server error');
      }
    } catch (err) {
      console.error("Registration request failed", err);
      alert('Unable to connect to registration server.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form onSubmit={handleRegister} className="bg-white p-8 rounded-xl shadow-lg w-96">
        <h1 className="text-2xl font-bold mb-6 text-center text-[#013a63]">Register New Restaurant</h1>
        <input type="text" placeholder="Restaurant Name" onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 mb-2 border rounded" required />
        <input type="text" placeholder="Username" onChange={e => setFormData({...formData, username: e.target.value})} className="w-full p-2 mb-2 border rounded" required />
        <input type="password" placeholder="Password" onChange={e => setFormData({...formData, password: e.target.value})} className="w-full p-2 mb-2 border rounded" required />
        <button type="submit" className="w-full bg-[#013a63] hover:bg-[#012a4a] text-white p-2 rounded font-bold transition-colors">Register</button>
      </form>
    </div>
  );
}
