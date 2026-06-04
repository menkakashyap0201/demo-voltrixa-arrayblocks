'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { z } from 'zod';
import {
  Zap,
  Ticket,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  Mail,
  Check,
  CheckCircle2,
  XCircle,
  X,
  RotateCcw,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import './login.css';
import Image from 'next/image';

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

// ══ ZOD VALIDATION SCHEMA ══
const loginSchema = z.object({
  referral_code: z.string().min(1, 'Referral code is required'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
  remember: z.boolean().optional(),
});

// ══ MAIN LOGIN PAGE ══
export default function LoginPage() {

  const [formData, setFormData] = useState({
    referral_code: '',
    password: '',
    remember: false,
  });
  const [errors, setErrors]             = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]           = useState(false);
  const [maskedEmail, setMaskedEmail]   = useState('');

  const [showOtpModal, setShowOtpModal]   = useState(false);
  const [otp, setOtp]                     = useState(Array(OTP_LENGTH).fill(''));
  const [otpError, setOtpError]           = useState('');
  const [otpLoading, setOtpLoading]       = useState(false);
  const [verified, setVerified]           = useState(false);
  const [timer, setTimer]                 = useState(RESEND_SECONDS);
  const [canResend, setCanResend]         = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  const [toasts, setToasts] = useState([]);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (!showOtpModal) return;
    if (timer <= 0) { setCanResend(true); return; }
    const t = setTimeout(() => setTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timer, showOtpModal]);

  useEffect(() => {
    if (showOtpModal && !verified) {
      setTimeout(() => inputRefs.current[0]?.focus(), 120);
    }
  }, [showOtpModal, verified]);

  useEffect(() => {
    document.body.style.overflow = showOtpModal ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [showOtpModal]);

  // ══ Toast helpers ══
  const addToast = (type, title, message = '') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 5000);
  };
  const removeToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  // ══ Login form handlers ══
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    const result = loginSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors = {};
      result.error.errors.forEach((err) => {
        const field = err.path[0];
        if (!fieldErrors[field]) fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      addToast('error', 'Please fix the errors below', 'Check the highlighted fields');
      return;
    }

    setLoading(true);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');
      const res = await fetch(`${baseUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referral_code: result.data.referral_code,
          password:      result.data.password,
        }),
      });

      const data = await res.json();

      if (!res.ok || data.status === false) {
        if (data.errors && typeof data.errors === 'object') {
          const backendErrors = {};
          Object.entries(data.errors).forEach(([field, msgs]) => {
            backendErrors[field] = Array.isArray(msgs) ? msgs[0] : msgs;
          });
          setErrors(backendErrors);
        }
        addToast('error', 'Login Failed', data.message || 'Invalid credentials. Please try again.');
        return;
      }

      setMaskedEmail(data.email || '');
      setOtp(Array(OTP_LENGTH).fill(''));
      setOtpError('');
      setTimer(RESEND_SECONDS);
      setCanResend(false);
      setVerified(false);
      setShowOtpModal(true);
      addToast('success', data.message || 'OTP sent!', `Check your inbox: ${data.email || 'your email'}`);

    } catch {
      addToast('error', 'Network Error', 'Could not reach the server. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  // ══ OTP handlers ══
  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    setOtpError('');
    if (digit && index < OTP_LENGTH - 1) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (otp[index]) {
        const newOtp = [...otp]; newOtp[index] = ''; setOtp(newOtp);
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
    if (e.key === 'ArrowLeft'  && index > 0)              inputRefs.current[index - 1]?.focus();
    if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) inputRefs.current[index + 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    const newOtp = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((ch, i) => { newOtp[i] = ch; });
    setOtp(newOtp);
    setOtpError('');
    const nextIdx = pasted.length < OTP_LENGTH ? pasted.length : OTP_LENGTH - 1;
    inputRefs.current[nextIdx]?.focus();
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setOtpError('');

    const code = otp.join('');
    if (code.length === 0) { setOtpError('OTP is required'); return; }
    if (code.length < OTP_LENGTH) { setOtpError(`Please enter all ${OTP_LENGTH} digits`); return; }

    setOtpLoading(true);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');
      const res = await fetch(`${baseUrl}/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referral_code: formData.referral_code, otp: code }),
      });

      const data = await res.json();

      if (!res.ok || data.status === false) {
        setOtpError(data.message || 'Invalid OTP. Please try again.');
        addToast('error', 'Verification Failed', data.message || 'Invalid OTP.');
        return;
      }

      if (data.token) {
        localStorage.setItem('token', data.token);
        if (formData.remember) localStorage.setItem('referral_code', formData.referral_code);
      }

      addToast('success', data.message || 'Login successful!', `Welcome, ${data.user?.name || 'User'}!`);
      setVerified(true);

    } catch {
      addToast('error', 'Network Error', 'Could not reach the server.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend || resendLoading) return;
    setResendLoading(true);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');
      const res = await fetch(`${baseUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referral_code: formData.referral_code, password: formData.password }),
      });
      const data = await res.json();
      if (!res.ok || data.status === false) {
        addToast('error', 'Resend Failed', data.message || 'Could not resend OTP.');
        return;
      }
      setOtp(Array(OTP_LENGTH).fill(''));
      setOtpError('');
      setTimer(RESEND_SECONDS);
      setCanResend(false);
      setTimeout(() => inputRefs.current[0]?.focus(), 50);
      addToast('success', 'OTP Resent!', `Check your inbox: ${data.email || maskedEmail}`);
    } catch {
      addToast('error', 'Network Error', 'Could not reach the server.');
    } finally {
      setResendLoading(false);
    }
  };

  const closeModal = () => {
    if (otpLoading) return;
    setShowOtpModal(false);
    setOtp(Array(OTP_LENGTH).fill(''));
    setOtpError('');
  };

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="loginPage">

      <div className="ambient" />
      <div className="gridBg" />
      <div className="orb orb1" />
      <div className="orb orb2" />

      {/* ══ TOAST ══ */}
      <div className="toastContainer">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.type}`}>
            <span className="toastIcon">
              {t.type === 'success'
                ? <CheckCircle2 size={17} strokeWidth={2} />
                : <XCircle size={17} strokeWidth={2} />}
            </span>
            <div className="toastBody">
              <p className="toastTitle">{t.title}</p>
              {t.message && <p className="toastMsg">{t.message}</p>}
            </div>
            <button className="toastClose" onClick={() => removeToast(t.id)}>
              <X size={12} strokeWidth={2.5} />
            </button>
            <div className="toastProgress" style={{ animationDuration: '5000ms' }} />
          </div>
        ))}
      </div>

      {/* ══ OTP MODAL ══ */}
      {showOtpModal && (
        <div className="modalOverlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="modalCard">
            <div className="modalTopLine" />

            {!verified && (
              <button className="modalClose" onClick={closeModal} aria-label="Close">
                <X size={14} strokeWidth={2.5} />
              </button>
            )}

            {verified ? (
              <div className="otpSuccess">
                <div className="otpSuccessRing">
                  <CheckCircle2 size={36} strokeWidth={1.8} />
                </div>
                <h3 className="otpSuccessTitle">Login <span>Successful!</span></h3>
                <p className="otpSuccessDesc">
                  Welcome back! You have been verified and logged in.
                </p>
                <Link href="/dashboard" className="submitBtn" style={{ textDecoration: 'none', marginTop: '8px' }}>
                  Go to Dashboard <ArrowRight size={16} strokeWidth={2.5} />
                </Link>
              </div>
            ) : (
              <>
                <div className="modalIconWrap">
                  <div className="modalIconRing">
                    <Mail size={30} strokeWidth={1.6} />
                  </div>
                </div>

                <div className="modalHead">
                  <h2 className="modalTitle">Verify <span>OTP</span></h2>
                  <p className="modalSubtitle">
                    We sent a 6-digit code to{' '}
                    <strong>{maskedEmail || 'your registered email'}</strong>
                  </p>
                </div>

                <form onSubmit={handleOtpSubmit} noValidate>
                  <div className="otpRow" onPaste={handlePaste}>
                    {otp.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => (inputRefs.current[i] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        placeholder="·"
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(i, e)}
                        className={`otpBox${digit ? ' filled' : ''}${otpError ? ' hasError' : ''}`}
                        autoComplete="off"
                      />
                    ))}
                  </div>

                  <div className="otpErrorWrap">
                    {otpError && <span className="otpError">⚠ {otpError}</span>}
                  </div>

                  <div className="timerWrap">
                    {canResend ? (
                      <button type="button" className="resendBtn" onClick={handleResend} disabled={resendLoading}>
                        {resendLoading
                          ? <><Loader2 size={13} strokeWidth={2.5} className="spinnerIcon" /> Resending...</>
                          : <><RefreshCw size={13} strokeWidth={2.5} /> Resend OTP</>}
                      </button>
                    ) : (
                      <p className="timerText">
                        Resend code in <span className="timerCount">{fmt(timer)}</span>
                      </p>
                    )}
                  </div>

                  <button type="submit" className="submitBtn" disabled={otpLoading}>
                    {otpLoading
                      ? <><Loader2 size={17} strokeWidth={2.5} className="spinnerIcon" /> Verifying...</>
                      : <>Verify OTP <ArrowRight size={17} strokeWidth={2.5} /></>}
                  </button>
                </form>

                <div className="modalBackWrap">
                  <button className="modalBackBtn" onClick={closeModal}>
                    <RotateCcw size={13} strokeWidth={2.5} /> Back to Login
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ══ LOGIN CARD ══ */}
      <div className="loginWrapper">

        <div className="topBadge">
          <div className="badge">
            <div className="badgeDot" />
            <span className="badgeText">Secure Login</span>
          </div>
        </div>

        <div className="loginCard">

          {/* Logo */}
          <Link href="/" className="logoWrap">
            <div className="logoIcon">
              <Image src="/voltrixa/logo.png" alt="Logo" width={44} height={44} />
            </div>
          </Link>

          {/* Heading */}
          <div className="formHead">
            <h1 className="formTitle">Welcome <span>Back</span></h1>
            <p className="formSubtitle">
              Don&apos;t have an account?{' '}
              <Link href="/register">New Register</Link>
            </p>
          </div>

          <div className="orDivider">
            <div className="orLine" />
            <span className="orText">Login</span>
            <div className="orLine" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="form" noValidate>

            {/* Username */}
            <div className="fieldWrap">
              <label className="fieldLabel">Username</label>
              <div className="inputWrap">
                <span className="inputIcon"><Ticket size={15} strokeWidth={2} /></span>
                <input
                  type="text"
                  name="referral_code"
                  placeholder="Enter your username"
                  value={formData.referral_code}
                  onChange={handleChange}
                  className={`fieldInput${errors.referral_code ? ' error' : ''}`}
                  autoComplete="username"
                />
              </div>
              {errors.referral_code && (
                <span className="fieldError">⚠ {errors.referral_code}</span>
              )}
            </div>

            {/* Password */}
            <div className="fieldWrap">
              <label className="fieldLabel">Password</label>
              <div className="inputWrap">
                <span className="inputIcon"><Lock size={15} strokeWidth={2} /></span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`fieldInput${errors.password ? ' error' : ''}`}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="eyeBtn"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} strokeWidth={2} /> : <Eye size={16} strokeWidth={2} />}
                </button>
              </div>
              {errors.password && (
                <span className="fieldError">⚠ {errors.password}</span>
              )}
            </div>

            {/* Remember me + Forgot */}
            <div className="formOptions">
              <label className="checkWrap">
                <input type="checkbox" name="remember" checked={formData.remember} onChange={handleChange} />
                <div className="customCheck">
                  {formData.remember && <Check size={11} strokeWidth={3} />}
                </div>
                <span className="checkLabel">Remember me</span>
              </label>
              <Link href="/forgot-password" className="forgotLink">Forgot password?</Link>
            </div>

            {/* Submit */}
            <button type="submit" className="submitBtn" disabled={loading}>
              {loading
                ? <><Loader2 size={17} strokeWidth={2.5} className="spinnerIcon" /> Signing In...</>
                : <>Sign In <ArrowRight size={17} strokeWidth={2.5} /></>}
            </button>

          </form>

          {/* Stats */}
          <div className="loginStats">
            <div className="statItem">
              <div className="statNum">50<span>K+</span></div>
              <div className="statLbl">Active Users</div>
            </div>
            <div className="statDivider" />
            <div className="statItem">
              <div className="statNum">99<span>%</span></div>
              <div className="statLbl">Uptime</div>
            </div>
            <div className="statDivider" />
            <div className="statItem">
              <div className="statNum">4.9<span>★</span></div>
              <div className="statLbl">User Rating</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}