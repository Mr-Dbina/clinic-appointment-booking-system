"use client";

import { useState } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import DobPicker from "./dob-picker";
import AddressPicker, { type Address } from "./address-picker";

// Messages and order match legacy/public/js/register.js.
const schema = z
  .object({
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
    confirm: z.string(),
    terms: z.boolean().refine((v) => v, "You must agree to the Terms of Service."),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords do not match.", path: ["confirm"] });

type Values = z.infer<typeof schema>;
type Message = { text: string; type: "error" | "success" };
const ORDER: (keyof Values)[] = ["firstName", "lastName", "email", "phone", "dob", "sex", "region", "city", "barangay", "password", "confirm", "terms"];

export default function RegisterForm() {
  const [show, setShow] = useState({ password: false, confirm: false });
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
      confirm: "",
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

    setMessage({ text: "Account created. Redirecting…", type: "success" });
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

      <div className="rows">
        <div className="row row-name">
          <div className="field">
            <label htmlFor="firstName">First name</label>
            <div className="control">
              <input id="firstName" type="text" autoComplete="given-name" {...register("firstName")} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="lastName">Last name</label>
            <div className="control">
              <input id="lastName" type="text" autoComplete="family-name" {...register("lastName")} />
            </div>
          </div>
          <DobPicker onChange={(iso) => setValue("dob", iso)} />
        </div>

        <div className="row row-contact">
          <div className="field">
            <label htmlFor="sex">Sex</label>
            <div className="control">
              <select id="sex" className={sex ? undefined : "unselected"} {...register("sex")}>
                <option value="" disabled>
                  Select
                </option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
              <span className="icon">
                <i className="fa-solid fa-chevron-down"></i>
              </span>
            </div>
          </div>
          <div className="field">
            <label htmlFor="phone">Phone number</label>
            <div className="control">
              <input id="phone" type="tel" autoComplete="tel" placeholder="09XX XXX XXXX" {...register("phone")} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="email">Email address</label>
            <div className="control">
              <input id="email" type="email" autoComplete="email" {...register("email")} />
            </div>
          </div>
        </div>

        <AddressPicker onChange={setAddress} />

        <div className="row">
          {(["password", "confirm"] as const).map((key) => (
            <div className="field" key={key}>
              <label htmlFor={key}>{key === "password" ? "Password" : "Confirm password"}</label>
              <div className="control">
                <input id={key} type={show[key] ? "text" : "password"} autoComplete="new-password" {...register(key)} />
                <button
                  type="button"
                  className="icon clickable"
                  onClick={() => setShow((v) => ({ ...v, [key]: !v[key] }))}
                  aria-label={show[key] ? "Hide password" : "Show password"}
                >
                  <i className={show[key] ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"}></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="terms-row">
        <input type="checkbox" id="terms" {...register("terms")} />
        <label htmlFor="terms">
          I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a> of Happy Care Clinic.
        </label>
      </div>

      <div className="actions">
        <p className="privacy-note">
          <i className="fa-solid fa-lock"></i> Your personal health details are encrypted and kept private
        </p>
        <button type="submit" className="btn-register" disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create Account"}
        </button>
      </div>
    </form>
  );
}
