"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";

const schema = z.object({
  email: z.string().trim().min(1, "Please enter your email address.").pipe(z.email("Please enter a valid email address.")),
  password: z.string().min(1, "Please enter your password."),
});

type Values = z.infer<typeof schema>;
type Message = { text: string; type: "error" | "success" };

export default function LoginForm() {
  const router = useRouter();
  const [showPwd, setShowPwd] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  async function onSubmit({ email, password }: Values) {
    setMessage(null);
    const { data, error } = await createClient().auth.signInWithPassword({ email, password });

    if (error) {
      if (error.code === "invalid_credentials")
        return setMessage({ text: "Incorrect email or password. Please try again.", type: "error" });
      if (error.code === "email_not_confirmed")
        return setMessage({ text: "Please verify your email address before logging in.", type: "error" });
      return setMessage({ text: error.message, type: "error" });
    }

    setMessage({ text: "Logged in. Redirecting…", type: "success" });
    router.refresh();
    // Full page load, not router.push: login.css is global and would leak into the next page (see app/layout.tsx).
    window.location.replace(data.user.app_metadata?.role === "admin" ? "/admin/dashboard" : "/users/main");
  }

  // Legacy showed the first validation error in the same alert box.
  function onInvalid(errors: FieldErrors<Values>) {
    const first = errors.email?.message ?? errors.password?.message;
    if (first) setMessage({ text: first, type: "error" });
  }

  return (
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
      <div className="field">
        <label htmlFor="password">Password</label>
        <div className="control">
          <input id="password" type={showPwd ? "text" : "password"} autoComplete="current-password" {...register("password")} />
          <button
            type="button"
            className="icon clickable"
            onClick={() => setShowPwd((v) => !v)}
            aria-label={showPwd ? "Hide password" : "Show password"}
          >
            <i className={showPwd ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"}></i>
          </button>
        </div>
      </div>
      <div className="row-mid">
        {/* shortcut: not wired, same as legacy; Supabase sessions already persist via cookies */}
        <label>
          <input type="checkbox" /> Keep me logged in
        </label>
        <a href="/auth/forgot-password">Forgot password?</a>
      </div>

      <button type="submit" className="btn-login" disabled={isSubmitting}>
        {isSubmitting ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
