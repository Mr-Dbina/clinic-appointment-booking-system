"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Message = { text: string; type: "error" | "success" };
const RESEND_AFTER = 120;

// Port of the OTP screen in legacy/auth/verify_otp.php, wired to Supabase sign-up confirmation.
export default function VerifyForm({ email }: { email: string }) {
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [message, setMessage] = useState<Message | null>(null);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_AFTER);
  const [resend, setResend] = useState<string | null>(null);

  // Opening the emailed link lands here with ?code=; creating the client exchanges it for a session.
  useEffect(() => {
    createClient()
      .auth.getSession()
      .then(({ data }) => {
        if (data.session) window.location.replace("/users/main");
      });
  }, []);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  function setDigit(i: number, raw: string) {
    const d = raw.replace(/\D/g, "").slice(-1);
    setDigits((prev) => prev.map((v, j) => (j === i ? d : v)));
    if (d && i < 5) boxes.current[i + 1]?.focus();
  }

  function onPaste(e: React.ClipboardEvent) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      e.preventDefault();
      setDigits(pasted.split(""));
      boxes.current[5]?.focus();
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    const token = digits.join("");
    if (token.length < 6) return setMessage({ text: "Please enter all 6 digits.", type: "error" });

    setBusy(true);
    setMessage(null);
    const { data, error } = await createClient().auth.verifyOtp({ email, token, type: "email" });
    setBusy(false);
    if (error) return setMessage({ text: error.message, type: "error" });

    setMessage({ text: "✅ Email verified! Redirecting…", type: "success" });
    window.location.replace(data.session ? "/users/main" : "/auth/login");
  }

  async function resendEmail() {
    setResend("Sending…");
    const { error } = await createClient().auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/verify-email` },
    });
    setResend(error ? `❌ ${error.message}` : "✅ New email sent!");
  }

  if (!email) {
    return <p className="sub">Open the confirmation link we emailed you to activate your account, then sign in.</p>;
  }

  const m = Math.floor(seconds / 60);
  const s = String(seconds % 60).padStart(2, "0");

  return (
    <>
      <p className="sub">
        We sent a confirmation link and 6-digit code to
        <br />
        <strong style={{ color: "var(--pink)" }}>{email}</strong>
      </p>

      <form onSubmit={verify} noValidate>
        {message && (
          <div className={`form-message ${message.type}`} role={message.type === "error" ? "alert" : "status"} style={{ display: "block" }}>
            {message.text}
          </div>
        )}

        <div className="otp-row" onPaste={onPaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                boxes.current[i] = el;
              }}
              className={`otp-box${d ? " filled" : ""}`}
              type="text"
              inputMode="numeric"
              maxLength={1}
              autoComplete={i === 0 ? "one-time-code" : "off"}
              aria-label={`Digit ${i + 1}`}
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !d && i > 0) boxes.current[i - 1]?.focus();
              }}
            />
          ))}
        </div>

        <div className="resend-row">
          Didn&apos;t get it?{" "}
          {resend ??
            (seconds > 0 ? (
              <>
                Resend in <span className="countdown">{`${m}:${s}`}</span>
              </>
            ) : (
              <button type="button" onClick={resendEmail}>
                Resend Email
              </button>
            ))}
        </div>

        <button type="submit" className="btn-login" disabled={busy}>
          <span>{busy ? "Verifying…" : "Verify Code"}</span>
        </button>
      </form>
    </>
  );
}
