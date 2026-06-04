'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { z } from 'zod';
import {
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Loader2,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Info,
  X,
  Zap,
  AlertTriangle,
  LogIn,
  RotateCcw,
} from 'lucide-react';
import './forgot_password.css';
import Image from 'next/image';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');

// ══ ZOD SCHEMAS ══
const referralSchema = z.object({
  referral_code: z.string().min(1, 'Username is required').min(4, 'Enter a valid Username'),
});

const otpSchema = z.object({
  otp: z.string().length(6, 'Enter all 6 digits'),
});

const newPasswordSchema = z
  .object({
    password: z
      .string()
      .min(1, 'Password is required')
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number')
      .regex(/[^a-zA-Z0-9]/, 'Must contain at least one special character'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

// ══ PASSWORD STRENGTH ══
const getPasswordStrength = (password) => {
  if (!password.length) return { score: 0, label: '', level: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  if (score <= 1) return { score: 1, label: 'Weak', level: 'weak' };
  if (score <= 2) return { score: 2, label: 'Medium', level: 'medium' };
  return { score: 4, label: 'Strong', level: 'strong' };
};

// ══ TOAST ══
const toastIconMap = {
  success: <CheckCircle2 size={17} strokeWidth={2} />,
  error: <XCircle size={17} strokeWidth={2} />,
  info: <Info size={17} strokeWidth={2} />,
};

const Toast = ({ toasts, removeToast }) => (
  <div className="fpToastContainer">
    {toasts.map((t) => (
      <div key={t.id} className={`fpToast fpToast--${t.type} ${t.exiting ? 'fpToast--exit' : 'fpToast--enter'}`}>
        <span className="fpToastIcon">{toastIconMap[t.type]}</span>
        <div className="fpToastBody">
          <p className="fpToastTitle">{t.title}</p>
          {t.message && <p className="fpToastMsg">{t.message}</p>}
        </div>
        <button className="fpToastClose" onClick={() => removeToast(t.id)}>
          <X size={12} strokeWidth={2.5} />
        </button>
        <div className="fpToastProgress" style={{ animationDuration: `${t.duration}ms` }} />
      </div>
    ))}
  </div>
);

const useToast = () => {
  const [toasts, setToasts] = useState([]);
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)));
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 350);
  }, []);
  const addToast = useCallback(
    ({ type = 'info', title, message, duration = 4000 }) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, type, title, message, duration, exiting: false }]);
      setTimeout(() => removeToast(id), duration);
    },
    [removeToast]
  );
  return { toasts, addToast, removeToast };
};

// ══ STEP INDICATOR ══
const STEPS = ['Username', 'OTP', 'Reset'];

function StepIndicator({ current }) {
  return (
    <div className="stepIndicator">
      {STEPS.map((label, i) => {
        const state = i < current ? 'done' : i === current ? 'active' : '';
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
            <div className="step">
              <div className={`stepCircle ${state}`}>
                {i < current ? <CheckCircle2 size={14} strokeWidth={2.5} /> : i + 1}
              </div>
              <span className={`stepLabel ${state}`}>{label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`stepLine ${i < current ? 'done' : ''}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ══ SUCCESS MODAL ══
const SuccessModal = ({ message, onClose }) => (
  <div className="fpModalOverlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
    <div className="fpSuccessModal">
      <div className="fpModalTopLine" />

      <div className="fpModalIconWrap">
        <div className="fpModalIconRing">
          <ShieldCheck size={38} strokeWidth={1.7} />
        </div>
        <div className="fpParticle fp1" />
        <div className="fpParticle fp2" />
        <div className="fpParticle fp3" />
        <div className="fpParticle fp4" />
      </div>

      <h2 className="fpModalTitle">Password <span>Reset!</span></h2>
      <p className="fpModalDesc">
        {message || 'Your password has been updated successfully. You can now log in with your new password.'}
      </p>

      <div className="fpModalActions">
        <Link href="/login" className="fpModalLoginBtn">
          <LogIn size={16} strokeWidth={2.5} />
          Go to Login
        </Link>
        <button className="fpModalDismissBtn" onClick={onClose}>Close</button>
      </div>
    </div>
  </div>
);

// ══ MAIN COMPONENT ══
export default function ForgotPasswordPage() {
  const { toasts, addToast, removeToast } = useToast();

  const [step, setStep] = useState(0);
  const [successModal, setSuccessModal] = useState({ show: false, message: '' });

  const [referralCode, setReferralCode] = useState('');
  const [referralError, setReferralError] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [timer, setTimer] = useState(0);
  const otpRefs = useRef([]);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passErrors, setPassErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  // ══ STEP 0 ══
  const handleReferralSubmit = async (e) => {
    e.preventDefault();
    setReferralError('');

    const result = referralSchema.safeParse({ referral_code: referralCode });
    if (!result.success) {
      setReferralError(result.error.errors[0].message);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referral_code: referralCode }),
      });
      const data = await res.json();

      if (!res.ok || data.status === false) {
        const msg = data.message || 'Something went wrong. Try again.';
        setReferralError(msg);
        addToast({ type: 'error', title: 'Failed to Send OTP', message: msg });
        return;
      }

      setMaskedEmail(data.email || '');
      addToast({ type: 'success', title: 'OTP Sent!', message: data.message || 'Check your registered email.' });
      setStep(1);
      setTimer(60);
    } catch {
      addToast({ type: 'error', title: 'Network Error', message: 'Could not reach server. Check your connection.' });
    } finally {
      setLoading(false);
    }
  };

  // ══ OTP INPUT ══
  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setOtpError('');
    if (value && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) otpRefs.current[index - 1]?.focus();
    if (e.key === 'ArrowLeft'  && index > 0) otpRefs.current[index - 1]?.focus();
    if (e.key === 'ArrowRight' && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newOtp = Array(6).fill('');
    pasted.split('').forEach((ch, i) => { newOtp[i] = ch; });
    setOtp(newOtp);
    const nextEmpty = newOtp.findIndex((v) => !v);
    otpRefs.current[nextEmpty === -1 ? 5 : nextEmpty]?.focus();
  };

  // ══ STEP 1 ══
  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    const otpValue = otp.join('');

    const result = otpSchema.safeParse({ otp: otpValue });
    if (!result.success) {
      setOtpError(result.error.errors[0].message);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/verify-forgot-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referral_code: referralCode, otp: otpValue }),
      });
      const data = await res.json();

      if (!res.ok || data.status === false) {
        const msg = data.message || 'Invalid OTP. Please try again.';
        setOtpError(msg);
        addToast({ type: 'error', title: 'OTP Failed', message: msg });
        return;
      }

      addToast({ type: 'success', title: 'OTP Verified!', message: data.message || 'Set your new password.' });
      setStep(2);
    } catch {
      addToast({ type: 'error', title: 'Network Error', message: 'Could not reach server.' });
    } finally {
      setLoading(false);
    }
  };

  // ══ RESEND ══
  const handleResend = async () => {
    setOtp(['', '', '', '', '', '']);
    setOtpError('');
    setTimer(60);
    otpRefs.current[0]?.focus();

    try {
      const res = await fetch(`${BASE_URL}/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referral_code: referralCode }),
      });
      const data = await res.json();
      if (data.status !== false) {
        addToast({ type: 'info', title: 'OTP Resent', message: 'A new code has been sent to your email.' });
      } else {
        addToast({ type: 'error', title: 'Resend Failed', message: data.message || 'Could not resend OTP.' });
      }
    } catch {
      addToast({ type: 'error', title: 'Network Error', message: 'Could not reach server.' });
    }
  };

  // ══ STEP 2 ══
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPassErrors({});

    const result = newPasswordSchema.safeParse({ password, confirmPassword });
    if (!result.success) {
      const errs = {};
      result.error.errors.forEach((err) => {
        if (!errs[err.path[0]]) errs[err.path[0]] = err.message;
      });
      setPassErrors(errs);
      addToast({ type: 'error', title: 'Fix the errors below', duration: 3000 });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referral_code: referralCode,
          otp: otp.join(''),
          password: result.data.password,
          password_confirmation: result.data.confirmPassword,
        }),
      });
      const data = await res.json();

      if (!res.ok || data.status === false) {
        if (data.errors && typeof data.errors === 'object') {
          const backendErrs = {};
          Object.entries(data.errors).forEach(([field, msgs]) => {
            backendErrs[field] = Array.isArray(msgs) ? msgs[0] : msgs;
          });
          setPassErrors(backendErrs);
        }
        addToast({ type: 'error', title: 'Reset Failed', message: data.message || 'Could not reset password.' });
        return;
      }

      setSuccessModal({ show: true, message: data.message || 'Password reset successful!' });
    } catch {
      addToast({ type: 'error', title: 'Network Error', message: 'Could not reach server.' });
    } finally {
      setLoading(false);
    }
  };

  const handlePassBlur = (field) => {
    const result = newPasswordSchema.safeParse({ password, confirmPassword });
    if (!result.success) {
      const err = result.error.errors.find((e) => e.path[0] === field);
      if (err) setPassErrors((prev) => ({ ...prev, [field]: err.message }));
    } else {
      setPassErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const passwordStrength = getPasswordStrength(password);

  return (
    <div className="forgotPage">
      <Toast toasts={toasts} removeToast={removeToast} />

      {successModal.show && (
        <SuccessModal
          message={successModal.message}
          onClose={() => setSuccessModal({ show: false, message: '' })}
        />
      )}

      <div className="ambient" />
      <div className="gridBg" />
      <div className="orb orb1" />
      <div className="orb orb2" />
      <div className="orb orb3" />

      <div className="forgotWrapper">
        <Link href="/login" className="backLink">
          <ArrowLeft size={15} strokeWidth={2.5} />
          Back to Login
        </Link>

        <div className="forgotCard">

          {/* Logo */}
          <Link href="/" className="logoWrap">
            <div className="logoIcon">
              <Image src="/voltrixa/logo.png" alt="Logo" width={44} height={44} />
            </div>
          </Link>

          <StepIndicator current={step} />

          {/* ══ STEP 0 — USERNAME ══ */}
          {step === 0 && (
            <>
              <div className="iconWrap">
                <div className="iconCircle">
                  <KeyRound size={30} strokeWidth={1.6} />
                </div>
              </div>
              <div className="formHead">
                <h1 className="formTitle">Forgot your <span>Password?</span></h1>
                <p className="formSubtitle">
                  Enter your Username and we&apos;ll send a 6-digit reset OTP to your registered email.
                </p>
              </div>
              <form onSubmit={handleReferralSubmit} className="form" noValidate>
                <div className="fieldWrap">
                  <label className="fieldLabel">Your Username</label>
                  <div className="inputWrap">
                    <span className="inputIcon"><KeyRound size={16} strokeWidth={2} /></span>
                    <input
                      type="text"
                      name="referral_code"
                      placeholder="e.g. REFE000000"
                      value={referralCode}
                      onChange={(e) => { setReferralCode(e.target.value.toUpperCase()); setReferralError(''); }}
                      onBlur={() => {
                        const r = referralSchema.safeParse({ referral_code: referralCode });
                        if (!r.success) setReferralError(r.error.errors[0].message);
                        else setReferralError('');
                      }}
                      className={`fieldInput${referralError ? ' error' : ''}`}
                      autoComplete="off"
                      autoFocus
                    />
                  </div>
                  {referralError && (
                    <span className="fieldError">
                      <AlertTriangle size={12} strokeWidth={2.5} /> {referralError}
                    </span>
                  )}
                </div>

                <div className="infoBox">
                  <Info size={15} strokeWidth={2} className="infoIcon" />
                  <p className="infoText">
                    We&apos;ll send a one-time code to your registered email. Check your spam folder if you don&apos;t see it.
                  </p>
                </div>

                <button type="submit" className="submitBtn" disabled={loading}>
                  {loading
                    ? <><Loader2 size={17} strokeWidth={2.5} className="spinnerIcon" /> Sending Code...</>
                    : <>Send Reset Code <ArrowRight size={17} strokeWidth={2.5} className="btnArrow" /></>}
                </button>

                <div className="bottomLink">
                  Remember your password? <Link href="/login">Login</Link>
                </div>
              </form>
            </>
          )}

          {/* ══ STEP 1 — OTP ══ */}
          {step === 1 && (
            <>
              <div className="iconWrap">
                <div className="iconCircle"><ShieldCheck size={30} strokeWidth={1.6} /></div>
              </div>
              <div className="formHead">
                <h1 className="formTitle">Enter <span>OTP</span> Code</h1>
                <p className="formSubtitle">
                  We sent a 6-digit code to{' '}
                  {maskedEmail
                    ? <strong style={{ color: 'var(--white)' }}>{maskedEmail}</strong>
                    : 'your registered email'}
                </p>
              </div>
              <form onSubmit={handleOtpSubmit} className="form" noValidate>
                <div className="fieldWrap">
                  <label className="fieldLabel" style={{ textAlign: 'center' }}>6-Digit Code</label>
                  <div className="otpWrap" onPaste={handleOtpPaste}>
                    {otp.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => (otpRefs.current[i] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                        className={`otpInput${digit ? ' filled' : ''}${otpError ? ' errorBox' : ''}`}
                        autoFocus={i === 0}
                      />
                    ))}
                  </div>
                  {otpError && (
                    <span className="fieldError" style={{ justifyContent: 'center' }}>
                      <AlertTriangle size={12} strokeWidth={2.5} /> {otpError}
                    </span>
                  )}
                </div>

                <div className="resendWrap">
                  <span className="resendText">Didn&apos;t receive it?</span>
                  {timer > 0
                    ? <span className="timerText">Resend in {timer}s</span>
                    : (
                      <button type="button" className="resendBtn" onClick={handleResend}>
                        <RefreshCw size={13} strokeWidth={2.5} /> Resend Code
                      </button>
                    )}
                </div>

                <button type="submit" className="submitBtn" disabled={loading || otp.join('').length < 6}>
                  {loading
                    ? <><Loader2 size={17} strokeWidth={2.5} className="spinnerIcon" /> Verifying...</>
                    : <>Verify Code <ArrowRight size={17} strokeWidth={2.5} className="btnArrow" /></>}
                </button>

                <div className="orDivider">
                  <div className="orLine" /><span className="orText">Wrong Username?</span><div className="orLine" />
                </div>
                <div className="bottomLink">
                  <button
                    type="button"
                    className="ghostBtn"
                    onClick={() => { setStep(0); setOtp(['', '', '', '', '', '']); setOtpError(''); }}
                  >
                    <RotateCcw size={13} strokeWidth={2.5} /> Change Username
                  </button>
                </div>
              </form>
            </>
          )}

          {/* ══ STEP 2 — NEW PASSWORD ══ */}
          {step === 2 && (
            <>
              <div className="iconWrap">
                <div className="iconCircle"><Lock size={30} strokeWidth={1.6} /></div>
              </div>
              <div className="formHead">
                <h1 className="formTitle">Set New <span>Password</span></h1>
                <p className="formSubtitle">
                  Choose a strong password. You&apos;ll use this to log in going forward.
                </p>
              </div>
              <form onSubmit={handlePasswordSubmit} className="form" noValidate>
                <div className="fieldWrap">
                  <label className="fieldLabel">New Password</label>
                  <div className="inputWrap">
                    <span className="inputIcon"><Lock size={15} strokeWidth={2} /></span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      placeholder="Create a strong password"
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); if (passErrors.password) setPassErrors((p) => ({ ...p, password: undefined })); }}
                      onBlur={() => handlePassBlur('password')}
                      className={`fieldInput${passErrors.password ? ' error' : ''}`}
                      autoComplete="new-password"
                      autoFocus
                    />
                    <button type="button" className="eyeBtn" onClick={() => setShowPassword((p) => !p)}>
                      {showPassword ? <EyeOff size={16} strokeWidth={2} /> : <Eye size={16} strokeWidth={2} />}
                    </button>
                  </div>
                  {password && (
                    <>
                      <div className="strengthBar">
                        {[1, 2, 3, 4].map((seg) => (
                          <div key={seg} className={`strengthSeg ${seg <= passwordStrength.score ? passwordStrength.level : ''}`} />
                        ))}
                      </div>
                      <span className={`strengthLabel ${passwordStrength.level}`}>{passwordStrength.label} password</span>
                    </>
                  )}
                  {passErrors.password && (
                    <span className="fieldError"><AlertTriangle size={12} strokeWidth={2.5} /> {passErrors.password}</span>
                  )}
                </div>

                <div className="fieldWrap">
                  <label className="fieldLabel">Confirm Password</label>
                  <div className="inputWrap">
                    <span className="inputIcon"><Lock size={15} strokeWidth={2} /></span>
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      name="confirmPassword"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => { setConfirmPassword(e.target.value); if (passErrors.confirmPassword) setPassErrors((p) => ({ ...p, confirmPassword: undefined })); }}
                      onBlur={() => handlePassBlur('confirmPassword')}
                      className={`fieldInput${passErrors.confirmPassword ? ' error' : ''}`}
                      autoComplete="new-password"
                    />
                    <button type="button" className="eyeBtn" onClick={() => setShowConfirm((p) => !p)}>
                      {showConfirm ? <EyeOff size={16} strokeWidth={2} /> : <Eye size={16} strokeWidth={2} />}
                    </button>
                  </div>
                  {passErrors.confirmPassword && (
                    <span className="fieldError"><AlertTriangle size={12} strokeWidth={2.5} /> {passErrors.confirmPassword}</span>
                  )}
                </div>

                <button type="submit" className="submitBtn" disabled={loading}>
                  {loading
                    ? <><Loader2 size={17} strokeWidth={2.5} className="spinnerIcon" /> Resetting...</>
                    : <>Reset Password <ArrowRight size={17} strokeWidth={2.5} className="btnArrow" /></>}
                </button>
              </form>
            </>
          )}

        </div>
      </div>
    </div>
  );
}