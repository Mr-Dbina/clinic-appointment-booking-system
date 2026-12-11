"use client";

import { useState } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import DobPicker from "./dob-picker";
import AddressPicker, { type Address } from "./address-picker";

// Messages and order match legacy/public/js/register.js.
const schema = z.object({
  firstName: z.string().trim().min(1, "Please enter your first and last name."),
  lastName: z.string().trim().min(1, "Please enter your first and last name."),
  email: z.string().trim().min(1, "Please enter your email address.").pipe(z.email("Please enter a valid email address.")),
  phone: z.string().trim().min(1, "Please enter your phone number."),
  dob: z.string().min(1, "Please select your date of birth."),
  sex: z.enum(["male", "female"], "Please select your sex."),
  region: z.string().min(1, "Please select your complete address."),
  province: z.string(), // empty for regions without provinces (NCR)
  city: z.string().min(1, "Please select your complete address."),
  barangay: z.string().min(1, "Please select your complete address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  terms: z.boolean().refine((v) => v, "You must agree to the Terms of Service."),
});

type Values = z.infer<typeof schema>;
type Message = { text: string; type: "error" | "success" };
const ORDER: (keyof Values)[] = ["firstName", "lastName", "email", "phone", "dob", "sex", "region", "city", "barangay", "password", "terms"];

export default function RegisterForm() {
  const [showPwd, setShowPwd] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      dob: "",
      sex: "" as Values["sex"],
      region: "",
      province: "",
      city: "",
      barangay: "",
      password: "",
      terms: false,
    },
  });
  const sex = useWatch({ control, name: "sex" });

  async function onSubmit(v: Values) {
    setMessage(null);
    const supabase = createClient();
    // Keys must match handle_new_user() in supabase/migrations/002_functions.sql, which creates the patients row.
    const { data, error } = await supabase.auth.signUp({
      email: v.email,
      password: v.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/verify-email`,
        data: {
          first_name: v.firstName,
          last_name: v.lastName,
          phone: v.phone,
          date_of_birth: v.dob,
          sex: v.sex,
          region: v.region,
          province: v.province,
          city: v.city,
          barangay: v.barangay,
        },
      },
    });

    if (error) return setMessage({ text: error.message, type: "error" });

    setMessage({ text: "✅ Account created! Redirecting…", type: "success" });
    // Full page loads: each page's CSS is global (see app/layout.tsx).
    if (data.session) window.location.replace("/users/main");
    else window.location.replace(`/auth/verify-email?email=${encodeURIComponent(v.email)}`);
  }

  // Legacy showed the first validation error in the alert box above the form.
  function onInvalid(errors: FieldErrors<Values>) {
    const first = ORDER.map((k) => errors[k]?.message).find(Boolean);
    if (first) {
      setMessage({ text: first, type: "error" });
      document.querySelector(".form-message")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function setAddress(a: Address) {
    for (const [k, val] of Object.entries(a)) setValue(k as keyof Address, val);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate>
      {message && (
        <div className={`form-message ${message.type}`} role={message.type === "error" ? "alert" : "status"} style={{ display: "block" }}>
          {message.text}
        </div>
      )}

      <div className="field-row">
        <div className="field">
          <input type="text" placeholder="First Name" autoComplete="given-name" aria-label="First Name" {...register("firstName")} />
        </div>
        <div className="field">
          <input type="text" placeholder="Last Name" autoComplete="family-name" aria-label="Last Name" {...register("lastName")} />
        </div>
      </div>
      <div className="field">
        <input type="email" placeholder="Email Address" autoComplete="email" aria-label="Email Address" {...register("email")} />
      </div>
      <div className="field">
        <input type="tel" placeholder="Phone Number" autoComplete="tel" aria-label="Phone Number" {...register("phone")} />
      </div>
      <div className="field-row">
        <DobPicker onChange={(iso) => setValue("dob", iso)} />
        <div className="field">
          <select className={sex ? undefined : "unselected"} aria-label="Sex" {...register("sex")}>
            <option value="" disabled>
              Sex
            </option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
          <span className="icon">
            <i className="fa-solid fa-chevron-down"></i>
          </span>
        </div>
      </div>

      <AddressPicker onChange={setAddress} />

      <div className="field">
        <input
          type={showPwd ? "text" : "password"}
          placeholder="Password"
          autoComplete="new-password"
          aria-label="Password"
          {...register("password")}
        />
        <button
          type="button"
          className="icon clickable"
          onClick={() => setShowPwd((v) => !v)}
          aria-label={showPwd ? "Hide password" : "Show password"}
        >
          <i className={showPwd ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"}></i>
        </button>
      </div>
      <div className="terms-row">
        <input type="checkbox" id="terms" {...register("terms")} />
        <label htmlFor="terms">
          I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a> of Happy Care Clinic.
        </label>
      </div>
      <div className="divider"></div>
      <button type="submit" className="btn-register" disabled={isSubmitting}>
        <span>{isSubmitting ? "Creating account…" : "Register"}</span>
      </button>
    </form>
  );
}
