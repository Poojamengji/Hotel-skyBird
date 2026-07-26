import React, { useState, useEffect } from 'react';

interface LoginPortalProps {
  onLogin: (restaurantId: string) => void;
}

export default function LoginPortal({ onLogin }: LoginPortalProps) {
  const [showRegister, setShowRegister] = useState(false);

  useEffect(() => {
    const keysPressed = new Set<string>();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e) return;
      const keyChar = (e.key || '').toLowerCase();
      const codeChar = (e.code || '').toLowerCase().replace('key', '');
      if (keyChar) keysPressed.add(keyChar);
      if (codeChar) keysPressed.add(codeChar);

      if (e.altKey && keysPressed.has('s') && keysPressed.has('m')) {
        setShowRegister(prev => !prev);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (!e) return;
      const keyChar = (e.key || '').toLowerCase();
      const codeChar = (e.code || '').toLowerCase().replace('key', '');
      if (keyChar) keysPressed.delete(keyChar);
      if (codeChar) keysPressed.delete(codeChar);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-xl shadow-lg w-96">
        <h1 className="text-2xl font-bold mb-6 text-center text-[#013a63]">Skybird Portal</h1>
        <LoginForm onLogin={onLogin} />
        {showRegister && (
          <a href="/register" onClick={() => localStorage.removeItem('restaurantId')} className="block text-sm mt-4 text-center text-gray-600">Register New Restaurant</a>
        )}
      </div>
    </div>
  );
}

function LoginForm({ onLogin }: { onLogin: (rId: string) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const contentType = res.headers.get("content-type") || "";
      if (res.ok && contentType.includes("application/json")) {
        const { restaurantId } = await res.json();
        onLogin(restaurantId);
      } else {
        alert('Invalid credentials');
      }
    } catch (err) {
      console.error("Login request failed", err);
      alert('Unable to connect to login server.');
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

