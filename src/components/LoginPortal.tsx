import React, { useState } from 'react';

interface LoginPortalProps {
  onLogin: (restaurantId: string) => void;
}

export default function LoginPortal({ onLogin }: LoginPortalProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-xl shadow-lg w-96">
        <h1 className="text-2xl font-bold mb-6 text-center text-[#013a63]">Skybird Portal</h1>
        <LoginForm onLogin={onLogin} />
        <a href="/register" className="block text-sm mt-4 text-center text-gray-600">Register New Restaurant</a>
      </div>
    </div>
  );
}

function LoginForm({ onLogin }: { onLogin: (rId: string) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    if (res.ok) {
      const { restaurantId } = await res.json();
      onLogin(restaurantId);
    } else {
      alert('Invalid credentials');
    }
  };

  return (
    <form onSubmit={handleLogin}>
      <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} className="w-full p-2 mb-4 border rounded" required />
      <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-2 mb-4 border rounded" required />
      <button type="submit" className="w-full bg-[#013a63] hover:bg-[#012a4a] text-white p-2 rounded font-bold transition-colors">Login</button>
    </form>
  );
}

