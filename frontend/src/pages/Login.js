import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';
import PasswordInput from '../components/PasswordInput';
import { Field, SubmitButton } from '../components/ui';
import { Form, useSave } from '../motion';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const { status, run } = useSave();
  const { loginUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = () => run(() => login(formData), {
    success: 'Login successful!',
    failure: (error) => error.response?.data?.message || 'Login failed',
    // The dashboard downloads while the button shows its tick
    saved: () => import('./Dashboard').catch(() => {}),
    after: ({ data }) => {
      loginUser(data.token, data.user);
      navigate('/dashboard');
    },
    surviveUnmount: true,
  });

  return (
    <AuthShell
      title="Welcome back"
      description="Log in to see what's happening in your village."
      footer={<>New to GramSathi? <Link to="/register" className="link">Create an account</Link></>}
    >
      <Form onSubmit={handleSubmit} className="space-y-5">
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
        <Field label="Password" action={<Link to="/forgot-password" className="link">Forgot password?</Link>}>
          <PasswordInput
            autoComplete="current-password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />
        </Field>
        <SubmitButton status={status} busyLabel="Logging in" size="lg" className="w-full">Log in</SubmitButton>
      </Form>
    </AuthShell>
  );
};

export default Login;
