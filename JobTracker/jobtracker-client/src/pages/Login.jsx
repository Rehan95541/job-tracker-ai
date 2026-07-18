import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '', password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post('/auth/login', formData);
      login(res.data);
      toast.success(`Welcome back, ${res.data.fullName}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data || 'Login failed!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br 
      from-blue-600 to-blue-800 flex items-center 
      justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl 
        w-full max-w-md overflow-hidden">

        {/* Top Banner */}
        <div className="bg-blue-600 text-white text-center py-8">
          <h1 className="text-3xl font-bold">🎯 JobTracker AI</h1>
          <p className="text-blue-200 text-sm mt-2">
            Track smarter. Apply better.
          </p>
        </div>

        <div className="p-8">
          <h2 className="text-xl font-bold text-gray-700 mb-6">
            Sign in to your account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium
                text-gray-600 mb-1">Email</label>
              <input type="email" name="email"
                value={formData.email}
                onChange={handleChange} required
                placeholder="rehan@example.com"
                className="w-full border border-gray-300
                  rounded-lg px-4 py-3 focus:outline-none
                  focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium
                text-gray-600 mb-1">Password</label>
              <input type="password" name="password"
                value={formData.password}
                onChange={handleChange} required
                placeholder="••••••••"
                className="w-full border border-gray-300
                  rounded-lg px-4 py-3 focus:outline-none
                  focus:ring-2 focus:ring-blue-500" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-blue-600 text-white py-3
                rounded-lg hover:bg-blue-700 transition
                disabled:opacity-50 font-semibold text-lg">
              {loading ? '⏳ Signing in...' : 'Sign In →'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account?{' '}
            <Link to="/register"
              className="text-blue-600 font-semibold
              hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
export default Login;