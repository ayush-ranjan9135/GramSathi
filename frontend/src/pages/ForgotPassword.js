import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { forgotPassword, resetPassword } from '../services/api';
import AuthShell from '../components/AuthShell';
import OtpInput, { showDevOtp } from '../components/OtpInput';
import PasswordInput from '../components/PasswordInput';
import { Field, SubmitButton } from '../components/ui';

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [userId, setUserId] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await forgotPassword({ email });
      setUserId(data.userId);
      setStep(2);
      if (data.devMode && data.otp) showDevOtp(data.otp);
      else toast.success('OTP sent to your email');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await resetPassword({ userId, otp, newPassword });
      toast.success('Password reset successful! Please login');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={step === 1 ? 'Reset your password' : 'Choose a new password'}
      description={step === 1 ? "Enter your email and we'll send you a code." : `Enter the code sent to ${email}.`}
      footer={<Link to="/login" className="link">Back to log in</Link>}
    >
      {step === 1 ? (
        <form onSubmit={handleSendOTP} className="space-y-5">
          <Field label="Email address">
            <input type="email" className="input" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <SubmitButton busy={loading} busyLabel="Sending" className="btn-primary btn-lg w-full">Send code</SubmitButton>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-5">
          <Field label="Verification code"><OtpInput value={otp} onChange={setOtp} /></Field>
          <Field label="New password">
            <PasswordInput autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </Field>
          <SubmitButton busy={loading} busyLabel="Resetting" className="btn-primary btn-lg w-full">Reset password</SubmitButton>
        </form>
      )}
    </AuthShell>
  );
};

export default ForgotPassword;
