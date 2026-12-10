"use client";

import { ChevronDown, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import {
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";

export function AuthLogo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2 ${onDark ? "text-white" : "text-navy"}`}
      aria-label="EOHub, kembali ke beranda"
    >
      <span
        className={`grid place-items-center font-bold ${
          onDark
            ? "size-7 rounded-[2px] text-[10px] bg-white text-navy"
            : "size-9 rounded-[10px] text-xs bg-navy text-white"
        }`}
      >
        EO
      </span>
      <span
        className={
          onDark
            ? "text-[13px] font-medium"
            : "text-xl font-bold tracking-[-.04em]"
        }
      >
        EOHub
      </span>
    </Link>
  );
}

export function AuthField({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: ReactNode;
  hint?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={htmlFor} className="text-[12px] font-semibold text-navy">
          {label}
        </label>
        {hint}
      </div>
      {children}
    </div>
  );
}

export function AuthInput({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`h-12 w-full rounded-[12px] border border-[#cfd5df] bg-white px-4 text-[13px] text-navy outline-none transition placeholder:text-[#9aa1ad] focus:border-electric focus:ring-2 focus:ring-electric/15 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    />
  );
}

export function AuthSelect({
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        className={`h-12 w-full appearance-none rounded-[12px] border border-[#cfd5df] bg-white px-4 pr-10 text-[13px] text-navy outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/15 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
      />
    </div>
  );
}

export function PasswordInput({
  label,
  labelIcon,
  labelHint,
  leadingIcon,
  value,
  onChange,
  placeholder = "Minimal 8 karakter",
  required = false,
  autoComplete = "current-password",
  className = "",
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: {
  label: string;
  labelIcon?: ReactNode;
  labelHint?: ReactNode;
  leadingIcon?: ReactNode;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const [visible, setVisible] = useState(false);
  const id = useId();
  const fieldLabel = labelIcon ? (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="text-muted">
        {labelIcon}
      </span>
      {label}
    </span>
  ) : (
    label
  );

  return (
    <AuthField label={fieldLabel} hint={labelHint} htmlFor={id}>
      <div className="relative">
        {leadingIcon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-muted"
          >
            {leadingIcon}
          </span>
        )}
        <AuthInput
          id={id}
          name={label.toLowerCase().replaceAll(" ", "-")}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          className={`pr-12 ${leadingIcon ? "!pl-12" : ""} ${className}`}
        />
        <button
          type="button"
          aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
          className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center text-muted transition hover:text-navy"
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? (
            <EyeOff size={18} aria-hidden="true" />
          ) : (
            <Eye size={18} aria-hidden="true" />
          )}
        </button>
      </div>
    </AuthField>
  );
}

export function AuthButton({
  children,
  type = "button",
  onClick,
  disabled = false,
  variant = "primary",
  className = "",
}: {
  children: ReactNode;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "outline";
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] px-5 text-[13px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-55 ${
        variant === "primary"
          ? "bg-navy text-white hover:bg-[#14213d]"
          : "border border-[#cfd5df] bg-white text-navy hover:border-navy"
      } ${className}`}
    >
      {children}
    </button>
  );
}
