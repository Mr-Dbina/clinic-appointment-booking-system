"use client";

import { useState } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";

const schema = z.object({
  email: z.string().trim().min(1, "Please enter your email address.").pipe(z.email("Please enter a valid email address.")),
});

type Values = z.infer<typeof schema>;
type Message = { text: string; type: "error" | "success" };

// Legacy sent a 6-digit OTP through PHP; Supabase emails a reset link that opens /auth/reset-password.
export default function ForgotForm() {
  const [message, setMessage] = useState<Message | null>(null);
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  async function onSubmit({ email }: Values) {
    setMessage(null);
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });
    if (error) return setMessage({ text: error.message, type: "error" });
    setSent(true);
    setMessage({ text: "Reset link sent. Check your inbox and spam folder.", type: "success" });
  }

  function onInvalid(errors: FieldErrors<Values>) {
    if (errors.email?.message) setMessage({ text: errors.email.message, type: "error" });
  }

  return (
    <>
      <div className="steps">
        <div className="step-dot active"></div>
        <div className={`step-dot${sent ? " active" : ""}`}></div>
        <div className="step-dot"></div>
      </div>

      <p className="eyebrow">Step {sent ? 2 : 1} of 3</p>
      <h1>Reset your password</h1>
      <p className="sub">Enter your account email. We&apos;ll send a link to set a new password.</p>

      <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate>
        {message && (
          <div className={`form-message ${message.type}`} role={message.type === "error" ? "alert" : "status"} style={{ display: "block" }}>
            {message.text}
          </div>
        )}

        <div className="field">
          <label htmlFor="email">Email</label>
          <div className="control">
            <input id="email" type="email" autoComplete="email" {...register("email")} />
          </div>
        </div>

        <button type="submit" className="btn-login" disabled={isSubmitting}>
          {isSubmitting ? "Sending…" : sent ? "Resend link" : "Send reset link"}
        </button>
      </form>
    </>
  );
}
