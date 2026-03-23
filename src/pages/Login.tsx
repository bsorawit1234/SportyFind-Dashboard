import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { verifyAdminRole } from '../api';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      verifyAdminRole()
        .then((roleData) => {
          if (roleData.isAdmin && roleData.role === 'ADMIN') {
            navigate('/admin/dashboard', { replace: true });
          }
        })
        .catch(() => {
          // Token might be expired or invalid, just let them see the login page
        });
    }
  }, [navigate]);

  const handleLoginSuccess = async (user: any) => {
    try {
      const token = await user.getIdToken();
      localStorage.setItem('adminToken', token);
      
      const roleData = await verifyAdminRole();
      if (roleData.isAdmin && roleData.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        auth.signOut();
        localStorage.removeItem('adminToken');
        setError('Access denied: You are not an administrator.');
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      auth.signOut();
      localStorage.removeItem('adminToken');
      setError('Failed to verify admin status.');
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      await handleLoginSuccess(userCredential.user);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to sign in with email/password');
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      await handleLoginSuccess(userCredential.user);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to sign in with Google');
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: 'linear-gradient(135deg, #f6f8fb 0%, #f1f4f9 100%)',
      fontFamily: "'Inter', sans-serif"
    }}>
      <div style={{
        background: 'white', padding: '40px', borderRadius: '16px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.05)', width: '100%', maxWidth: '400px',
        textAlign: 'center'
      }}>
        <h2 style={{ marginBottom: '8px', color: '#1a202c' }}>Admin Dashboard</h2>
        <p style={{ color: '#718096', marginBottom: '32px', fontSize: '14px' }}>Sign in to manage SportyFind</p>
        
        {error && (
          <div style={{
            background: '#fff5f5', color: '#c53030', padding: '12px',
            borderRadius: '8px', marginBottom: '20px', fontSize: '14px',
            border: '1px solid #fed7d7'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleEmailLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <input 
              type="email" 
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0',
                borderRadius: '10px', fontSize: '14px', boxSizing: 'border-box'
              }}
            />
          </div>
          <div>
            <input 
              type="password" 
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0',
                borderRadius: '10px', fontSize: '14px', boxSizing: 'border-box'
              }}
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            style={{
              width: '100%', padding: '14px', background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              color: 'white', border: 'none', borderRadius: '10px', fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.3s',
              boxShadow: '0 4px 12px rgba(99, 102, 241, 0.2)'
            }}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={{
          display: 'flex', alignItems: 'center', margin: '24px 0',
          color: '#a0aec0', fontSize: '14px'
        }}>
          <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }}></div>
          <span style={{ padding: '0 12px' }}>OR</span>
          <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }}></div>
        </div>

        <button 
          onClick={handleGoogleLogin} 
          disabled={loading}
          style={{
            width: '100%', padding: '12px', background: 'white',
            color: '#4a5568', border: '2px solid #e2e8f0', borderRadius: '10px',
            fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
            transition: 'all 0.3s'
          }}
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{ width: '18px' }} />
          Sign in with Google
        </button>
      </div>
    </div>
  );
};

export default Login;
