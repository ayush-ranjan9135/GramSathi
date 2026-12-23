import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { login } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';
import PasswordInput from '../components/PasswordInput';
import { Field, SubmitButton } from '../components/ui';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { loginUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await login(formData);
      loginUser(data.token, data.user);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      description="Log in to see what's happening in your village."
      footer={<>New to GramSathi? <Link to="/register" className="link">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Email or phone number">
          <input
            type="text"
            className="input"
            autoComplete="username"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
        </Field>
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="login-password" className="field-label">Password</label>
            <Link to="/forgot-password" className="link text-sm">Forgot password?</Link>
          </div>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />
        </div>
        <SubmitButton busy={loading} busyLabel="Logging in" className="btn-primary btn-lg w-full">Log in</SubmitButton>
      </form>
    </AuthShell>
  );
};

export default Login;
