import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { forgotPassword, resetPassword } from '../services/api';
import AuthShell from '../components/AuthShell';
import OtpInput, { showDevOtp } from '../components/OtpInput';
import PasswordInput from '../components/PasswordInput';
import { Field, SubmitButton } from '../components/ui';
import { Form, useSave } from '../motion';

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [userId, setUserId] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const { status, run, reset } = useSave();
  const navigate = useNavigate();

  const handleSendOTP = () => run(() => forgotPassword({ email }), {
    failure: (error) => error.response?.data?.message || 'Failed to send OTP',
    saved: ({ data }) => {
      setUserId(data.userId);
      if (data.devMode && data.otp) showDevOtp(data.otp);
      else toast.success('OTP sent to your email');
    },
    after: () => { reset(); setStep(2); },
  });

  const handleResetPassword = () => run(() => resetPassword({ userId, otp, newPassword }), {
    success: 'Password reset successful! Please login',
    failure: (error) => error.response?.data?.message || 'Failed to reset password',
    after: () => navigate('/login'),
  });

  return (
    <AuthShell
      key={step}
      title={step === 1 ? 'Reset your password' : 'Choose a new password'}
      description={step === 1 ? "Enter your email and we'll send you a code." : `Enter the code sent to ${email}.`}
      footer={<Link to="/login" className="link">Back to log in</Link>}
    >
      {step === 1 ? (
        <Form onSubmit={handleSendOTP} className="space-y-5">
          <Field label="Email address">
            <input type="email" className="input" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <SubmitButton status={status} busyLabel="Sending" size="lg" className="w-full">Send code</SubmitButton>
        </Form>
      ) : (
        <Form onSubmit={handleResetPassword} className="space-y-5">
          <Field label="Verification code"><OtpInput value={otp} onChange={setOtp} correct={status === 'done'} /></Field>
          <Field label="New password">
            <PasswordInput autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </Field>
          <SubmitButton status={status} busyLabel="Resetting" size="lg" className="w-full">Reset password</SubmitButton>
        </Form>
      )}
    </AuthShell>
  );
};

export default ForgotPassword;
