"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";

const schema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords do not match.", path: ["confirm"] });

type Values = z.infer<typeof schema>;
type Message = { text: string; type: "error" | "success" };

const LEVELS = [
  { label: "", color: "#f0c0cc", pct: 0 },
  { label: "Weak", color: "#ef4444", pct: 25 },
  { label: "Fair", color: "#f97316", pct: 50 },
  { label: "Good", color: "#eab308", pct: 75 },
  { label: "Strong", color: "#22c55e", pct: 100 },
];

function strength(v: string) {
  return LEVELS[[v.length >= 8, /[A-Z]/.test(v), /[0-9]/.test(v), /[^A-Za-z0-9]/.test(v)].filter(Boolean).length];
}

// The emailed link signs the user in (the browser client exchanges the ?code= on load), then updateUser sets the password.
export default function ResetForm() {
  const [message, setMessage] = useState<Message | null>(null);
  const [show, setShow] = useState({ password: false, confirm: false });
  const {
    register,
    handleSubmit,
    control,
    formState: { isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { password: "", confirm: "" } });
  const lvl = strength(useWatch({ control, name: "password" }));

  useEffect(() => {
    createClient()
      .auth.getSession()
      .then(({ data }) => {
        if (!data.session)
          setMessage({ text: "This reset link is invalid or has expired. Please request a new one.", type: "error" });
      });
  }, []);

  async function onSubmit({ password }: Values) {
    setMessage(null);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return setMessage({ text: error.message, type: "error" });

    setMessage({ text: "✅ Password reset! Redirecting to login…", type: "success" });
    // Same as legacy: log in again with the new password. Full page load keeps per-page CSS isolated.
    await supabase.auth.signOut();
    setTimeout(() => window.location.replace("/auth/login"), 2000);
  }

  function onInvalid(errors: FieldErrors<Values>) {
    const first = errors.password?.message ?? errors.confirm?.message;
    if (first) setMessage({ text: first, type: "error" });
  }

  const eye = (key: "password" | "confirm") => (
    <button
      type="button"
      className="icon clickable"
      onClick={() => setShow((s) => ({ ...s, [key]: !s[key] }))}
      aria-label={show[key] ? "Hide password" : "Show password"}
    >
      <i className={show[key] ? "fa-solid fa-lock-open" : "fa-solid fa-lock"}></i>
    </button>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate>
      {message && (
        <div className={`form-message ${message.type}`} role={message.type === "error" ? "alert" : "status"} style={{ display: "block" }}>
          {message.text}
        </div>
      )}

      <div className="field">
        <input
          type={show.password ? "text" : "password"}
          placeholder="New Password"
          autoComplete="new-password"
          aria-label="New Password"
          {...register("password")}
        />
        {eye("password")}
      </div>

      <div className="strength-wrap">
        <div className="strength-bar">
          <div className="strength-fill" style={{ width: `${lvl.pct}%`, background: lvl.color }}></div>
        </div>
        <div className="strength-label" style={{ color: lvl.color }}>
          {lvl.label}
        </div>
      </div>

      <div className="field">
        <input
          type={show.confirm ? "text" : "password"}
          placeholder="Confirm Password"
          autoComplete="new-password"
          aria-label="Confirm Password"
          {...register("confirm")}
        />
        {eye("confirm")}
      </div>

      <button type="submit" className="btn-login" disabled={isSubmitting} style={{ marginTop: 6 }}>
        <span>{isSubmitting ? "Resetting…" : "Reset Password"}</span>
      </button>
    </form>
  );
}
