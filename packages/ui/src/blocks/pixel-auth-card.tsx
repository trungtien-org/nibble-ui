/**
 * @registry
 * name="pixel-auth-card"
 * type="block"
 * title="Pixel Auth Card"
 * description="Complete pixel authentication card with Sign In, Sign Up, and Password Reset flows plus validation."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* ========================================================================== */
/* Public Types                                                               */
/* ========================================================================== */

export type PixelAuthMode = "signin" | "signup" | "reset";
export type PixelOAuthProvider = "github" | "passkey";
export type PixelAuthLocale = "en" | "vi";

export interface PixelAuthPayload {
  mode: PixelAuthMode;
  email: string;
  password?: string;
  name?: string;
  rememberMe?: boolean;
}

export interface PixelAuthCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  /** Controlled active auth mode (`signin | signup | reset`). */
  mode?: PixelAuthMode;
  /** Initial auth mode when uncontrolled (default `signin`). */
  defaultMode?: PixelAuthMode;
  /** Called whenever the user switches mode tabs or links. */
  onModeChange?: (mode: PixelAuthMode) => void;
  /** Called with validated auth payload upon form submit. */
  onSubmitAuth?: (payload: PixelAuthPayload) => void;
  /** Called when an OAuth quick-action button is clicked. */
  onOAuthClick?: (provider: PixelOAuthProvider) => void;
  /** Show OAuth quick-action buttons (`GitHub`, `Passkey`). Default `true`. */
  showOAuth?: boolean;
  /** Show "Remember me" pixel checkbox on Sign In. Default `true`. */
  showRememberMe?: boolean;
  /** Optional custom heading override. */
  title?: string;
  /** Optional custom subtitle override. */
  subtitle?: string;
  /** Initial email value. */
  defaultEmail?: string;
  /** Disable all controls while submitting externally. */
  disabled?: boolean;
  /** UI language (`en | vi`, default `en`). */
  locale?: PixelAuthLocale;
}

/* ========================================================================== */
/* Bilingual Copy (EN / VI)                                                   */
/* ========================================================================== */

const COPY: Record<
  PixelAuthLocale,
  {
    tabs: Record<PixelAuthMode, string>;
    titles: Record<PixelAuthMode, string>;
    subtitles: Record<PixelAuthMode, string>;
    submit: Record<PixelAuthMode, string>;
    successTitles: Record<PixelAuthMode, string>;
    successMessages: Record<PixelAuthMode, (email: string) => string>;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    rememberMe: string;
    showPassword: string;
    hidePassword: string;
    forgotPassword: string;
    backToSignin: string;
    noAccount: string;
    hasAccount: string;
    orDivider: string;
    githubBtn: string;
    passkeyBtn: string;
    continueBtn: string;
    errors: {
      emailRequired: string;
      emailInvalid: string;
      passwordRequired: string;
      passwordMin: string;
      confirmRequired: string;
      confirmMismatch: string;
    };
  }
> = {
  en: {
    tabs: {
      signin: "Sign In",
      signup: "Sign Up",
      reset: "Reset",
    },
    titles: {
      signin: "Welcome back",
      signup: "Create account",
      reset: "Reset password",
    },
    subtitles: {
      signin: "Sign in to continue to your pixel workspace.",
      signup: "Start building retro interfaces in seconds.",
      reset: "We will send a recovery link to your inbox.",
    },
    submit: {
      signin: "Sign In",
      signup: "Create Account",
      reset: "Send Reset Link",
    },
    successTitles: {
      signin: "Signed in!",
      signup: "Account created!",
      reset: "Reset link sent!",
    },
    successMessages: {
      signin: (email) => `Authenticated as ${email}. Ready to play.`,
      signup: (email) => `Welcome aboard! Confirmation sent to ${email}.`,
      reset: (email) => `Check ${email} for your password recovery link.`,
    },
    nameLabel: "Display name",
    namePlaceholder: "Pixel Maker",
    emailLabel: "Email address",
    emailPlaceholder: "hello@pixelcraft.dev",
    passwordLabel: "Password",
    passwordPlaceholder: "At least 8 characters",
    confirmPasswordLabel: "Confirm password",
    confirmPasswordPlaceholder: "Repeat your password",
    rememberMe: "Remember me",
    showPassword: "Show password",
    hidePassword: "Hide password",
    forgotPassword: "Forgot password?",
    backToSignin: "Back to Sign In",
    noAccount: "New here?",
    hasAccount: "Already have an account?",
    orDivider: "OR CONTINUE WITH",
    githubBtn: "GitHub",
    passkeyBtn: "Passkey",
    continueBtn: "Start over",
    errors: {
      emailRequired: "Email is required.",
      emailInvalid: "Please enter a valid email address.",
      passwordRequired: "Password is required.",
      passwordMin: "Password must be at least 8 characters.",
      confirmRequired: "Please confirm your password.",
      confirmMismatch: "Passwords do not match.",
    },
  },
  vi: {
    tabs: {
      signin: "Đăng nhập",
      signup: "Đăng ký",
      reset: "Khôi phục",
    },
    titles: {
      signin: "Chào mừng trở lại",
      signup: "Tạo tài khoản mới",
      reset: "Đặt lại mật khẩu",
    },
    subtitles: {
      signin: "Đăng nhập để tiếp tục vào không gian pixel của bạn.",
      signup: "Bắt đầu dựng giao diện retro chỉ trong vài giây.",
      reset: "Chúng tôi sẽ gửi liên kết khôi phục về hộp thư của bạn.",
    },
    submit: {
      signin: "Đăng nhập",
      signup: "Tạo tài khoản",
      reset: "Gửi liên kết đặt lại",
    },
    successTitles: {
      signin: "Đăng nhập thành công!",
      signup: "Tạo tài khoản thành công!",
      reset: "Đã gửi liên kết!",
    },
    successMessages: {
      signin: (email) => `Đã xác thực với ${email}. Sẵn sàng bắt đầu.`,
      signup: (email) => `Chào mừng bạn! Đã gửi xác nhận tới ${email}.`,
      reset: (email) => `Kiểm tra hộp thư ${email} để đặt lại mật khẩu.`,
    },
    nameLabel: "Tên hiển thị",
    namePlaceholder: "Nghệ sĩ Pixel",
    emailLabel: "Địa chỉ email",
    emailPlaceholder: "hello@pixelcraft.dev",
    passwordLabel: "Mật khẩu",
    passwordPlaceholder: "Tối thiểu 8 ký tự",
    confirmPasswordLabel: "Xác nhận mật khẩu",
    confirmPasswordPlaceholder: "Nhập lại mật khẩu",
    rememberMe: "Ghi nhớ đăng nhập",
    showPassword: "Hiện mật khẩu",
    hidePassword: "Ẩn mật khẩu",
    forgotPassword: "Quên mật khẩu?",
    backToSignin: "Quay lại đăng nhập",
    noAccount: "Chưa có tài khoản?",
    hasAccount: "Đã có tài khoản?",
    orDivider: "HOẶC TIẾP TỤC VỚI",
    githubBtn: "GitHub",
    passkeyBtn: "Passkey",
    continueBtn: "Quay lại biểu mẫu",
    errors: {
      emailRequired: "Vui lòng nhập email.",
      emailInvalid: "Email không đúng định dạng.",
      passwordRequired: "Vui lòng nhập mật khẩu.",
      passwordMin: "Mật khẩu phải có ít nhất 8 ký tự.",
      confirmRequired: "Vui lòng xác nhận mật khẩu.",
      confirmMismatch: "Mật khẩu xác nhận không khớp.",
    },
  },
};

/* ========================================================================== */
/* Crisp Inline Pixel Icons                                                   */
/* ========================================================================== */

function PixelEyeIcon({ hidden }: { hidden?: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 12"
      width={16}
      height={12}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="shrink-0 nb-pixelated"
    >
      <rect x="4" y="1" width="8" height="2" />
      <rect x="2" y="3" width="2" height="2" />
      <rect x="12" y="3" width="2" height="2" />
      <rect x="0" y="5" width="2" height="2" />
      <rect x="14" y="5" width="2" height="2" />
      <rect x="2" y="7" width="2" height="2" />
      <rect x="12" y="7" width="2" height="2" />
      <rect x="4" y="9" width="8" height="2" />
      <rect x="6" y="4" width="4" height="4" />
      {hidden ? (
        <>
          <rect x="1" y="1" width="2" height="2" />
          <rect x="3" y="3" width="2" height="2" />
          <rect x="5" y="5" width="2" height="2" />
          <rect x="7" y="7" width="2" height="2" />
          <rect x="9" y="9" width="2" height="2" />
          <rect x="11" y="10" width="2" height="2" />
        </>
      ) : null}
    </svg>
  );
}

function PixelGitHubIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 12 12"
      width={14}
      height={14}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="shrink-0 nb-pixelated"
    >
      <rect x="2" y="1" width="2" height="2" />
      <rect x="8" y="1" width="2" height="2" />
      <rect x="2" y="3" width="8" height="5" />
      <rect x="1" y="4" width="1" height="3" />
      <rect x="10" y="4" width="1" height="3" />
      <rect x="3" y="8" width="2" height="2" />
      <rect x="7" y="8" width="2" height="2" />
      <rect x="4" y="10" width="4" height="1" />
    </svg>
  );
}

function PixelKeyIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 14 10"
      width={15}
      height={11}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="shrink-0 nb-pixelated"
    >
      <rect x="1" y="2" width="4" height="2" />
      <rect x="0" y="4" width="2" height="2" />
      <rect x="4" y="4" width="2" height="2" />
      <rect x="1" y="6" width="4" height="2" />
      <rect x="6" y="4" width="8" height="2" />
      <rect x="10" y="6" width="2" height="2" />
      <rect x="13" y="6" width="1" height="2" />
    </svg>
  );
}

function PixelCheckSmall() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 10 10"
      width={11}
      height={11}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="shrink-0 nb-pixelated"
    >
      <rect x="8" y="1" width="2" height="2" />
      <rect x="6" y="3" width="2" height="2" />
      <rect x="4" y="5" width="2" height="2" />
      <rect x="2" y="6" width="2" height="2" />
      <rect x="0" y="4" width="2" height="2" />
    </svg>
  );
}

function PixelAlertIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 10 10"
      width={12}
      height={12}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="shrink-0 nb-pixelated"
    >
      <rect x="4" y="1" width="2" height="5" />
      <rect x="4" y="7" width="2" height="2" />
    </svg>
  );
}

/* ========================================================================== */
/* Helpers                                                                    */
/* ========================================================================== */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const AUTH_MODES: readonly PixelAuthMode[] = ["signin", "signup", "reset"];

type AuthFieldErrors = Partial<Record<"email" | "password" | "confirmPassword", string>>;

/* ========================================================================== */
/* PixelAuthCard                                                              */
/* ========================================================================== */

export function PixelAuthCard({
  mode: controlledMode,
  defaultMode = "signin",
  onModeChange,
  onSubmitAuth,
  onOAuthClick,
  showOAuth = true,
  showRememberMe = true,
  title,
  subtitle,
  defaultEmail = "",
  disabled = false,
  locale = "en",
  className,
  ...rest
}: PixelAuthCardProps) {
  const { playSound } = usePixelSound();
  const copy = COPY[locale];
  const idPrefix = React.useId();

  const [internalMode, setInternalMode] = React.useState<PixelAuthMode>(defaultMode);
  const mode = controlledMode ?? internalMode;

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState(defaultEmail);
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [rememberMe, setRememberMe] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState<AuthFieldErrors>({});
  const [submittedPayload, setSubmittedPayload] =
    React.useState<PixelAuthPayload | null>(null);

  const nameId = `${idPrefix}-name`;
  const emailId = `${idPrefix}-email`;
  const passwordId = `${idPrefix}-password`;
  const confirmId = `${idPrefix}-confirm`;
  const rememberId = `${idPrefix}-remember`;

  const switchMode = (nextMode: PixelAuthMode) => {
    if (nextMode === mode && !submittedPayload) return;
    playSound("toggle");
    setErrors({});
    setSubmittedPayload(null);
    if (controlledMode === undefined) {
      setInternalMode(nextMode);
    }
    onModeChange?.(nextMode);
  };

  const validate = (): AuthFieldErrors => {
    const nextErrors: AuthFieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = copy.errors.emailRequired;
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = copy.errors.emailInvalid;
    }

    if (mode === "signin" || mode === "signup") {
      if (!password) {
        nextErrors.password = copy.errors.passwordRequired;
      } else if (password.length < 8) {
        nextErrors.password = copy.errors.passwordMin;
      }
    }

    if (mode === "signup") {
      if (!confirmPassword) {
        nextErrors.confirmPassword = copy.errors.confirmRequired;
      } else if (confirmPassword !== password) {
        nextErrors.confirmPassword = copy.errors.confirmMismatch;
      }
    }

    return nextErrors;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      playSound("error");
      return;
    }

    setErrors({});
    const payload: PixelAuthPayload = {
      mode,
      email: email.trim(),
      ...(mode !== "reset" ? { password } : {}),
      ...(mode === "signup" && name.trim() ? { name: name.trim() } : {}),
      ...(mode === "signin" ? { rememberMe } : {}),
    };

    playSound("success");
    setSubmittedPayload(payload);
    onSubmitAuth?.(payload);
  };

  const handleOAuth = (provider: PixelOAuthProvider) => {
    if (disabled) return;
    playSound("click");
    onOAuthClick?.(provider);
  };

  const clearFieldError = (field: keyof AuthFieldErrors) => {
    if (!errors[field]) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const heading = title ?? copy.titles[mode];
  const subheading = subtitle ?? copy.subtitles[mode];

  return (
    <div
      data-slot="pixel-auth-card"
      data-mode={mode}
      data-submitted={submittedPayload ? "true" : "false"}
      className={cn(
        "nb-frame w-full max-w-md min-w-0 p-5 sm:p-6 bg-[var(--nb-surface)] text-[var(--nb-fg)] space-y-4",
        className,
      )}
      {...rest}
    >
      {/* Header */}
      <div className="space-y-1">
        <h2 className="nb-font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--nb-fg)]">
          {heading}
        </h2>
        <p className="text-xs nb-font-mono text-[var(--nb-muted)] leading-relaxed">
          {subheading}
        </p>
      </div>

      {/* Mode Tabs */}
      <div
        role="tablist"
        aria-label="Authentication mode"
        className="grid grid-cols-3 gap-1 p-1 nb-inset bg-[var(--nb-surface-alt)]"
      >
        {AUTH_MODES.map((tabMode) => {
          const active = mode === tabMode;
          return (
            <button
              key={tabMode}
              type="button"
              role="tab"
              aria-selected={active}
              data-slot={`auth-tab-${tabMode}`}
              onClick={() => switchMode(tabMode)}
              className={cn(
                "nb-interactive px-2 py-1.5 text-[11px] sm:text-xs nb-font-mono font-bold truncate border-2 transition-none",
                active
                  ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                  : "border-transparent bg-transparent text-[var(--nb-muted)] hover:text-[var(--nb-fg)]",
              )}
            >
              {copy.tabs[tabMode]}
            </button>
          );
        })}
      </div>

      {/* Success Banner State */}
      {submittedPayload ? (
        <div
          role="status"
          aria-live="polite"
          data-slot="auth-success-banner"
          className="space-y-4"
        >
          <div className="p-4 border-2 border-[var(--nb-success)] bg-[var(--nb-surface-alt)] space-y-1.5">
            <div className="flex items-center gap-2 text-sm nb-font-display font-bold text-[var(--nb-success)]">
              <PixelCheckSmall />
              <span>{copy.successTitles[submittedPayload.mode]}</span>
            </div>
            <p className="text-xs nb-font-mono text-[var(--nb-fg)] leading-relaxed break-words">
              {copy.successMessages[submittedPayload.mode](submittedPayload.email)}
            </p>
          </div>
          <button
            type="button"
            data-slot="auth-continue-btn"
            onClick={() => {
              playSound("click");
              setSubmittedPayload(null);
            }}
            className="nb-interactive w-full px-4 py-2 text-xs nb-font-mono font-bold uppercase tracking-wider border-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] shadow-[var(--nb-shadow-offset)_var(--nb-shadow-offset)_0_0_var(--nb-shadow-color)]"
          >
            {copy.continueBtn}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          {/* Display Name (Sign Up only) */}
          {mode === "signup" ? (
            <div className="space-y-1">
              <label
                htmlFor={nameId}
                className="block text-[11px] nb-font-mono font-bold uppercase tracking-wider text-[var(--nb-fg)]"
              >
                {copy.nameLabel}
              </label>
              <input
                id={nameId}
                name="name"
                type="text"
                autoComplete="name"
                disabled={disabled}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={copy.namePlaceholder}
                className="nb-inset w-full px-3 py-2 text-xs sm:text-sm nb-font-mono bg-[var(--nb-bg)] text-[var(--nb-fg)] placeholder:text-[var(--nb-muted)]"
              />
            </div>
          ) : null}

          {/* Email */}
          <div className="space-y-1">
            <label
              htmlFor={emailId}
              className="block text-[11px] nb-font-mono font-bold uppercase tracking-wider text-[var(--nb-fg)]"
            >
              {copy.emailLabel}
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              autoComplete="email"
              disabled={disabled}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError("email");
              }}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${emailId}-error` : undefined}
              placeholder={copy.emailPlaceholder}
              className={cn(
                "nb-inset w-full px-3 py-2 text-xs sm:text-sm nb-font-mono bg-[var(--nb-bg)] text-[var(--nb-fg)] placeholder:text-[var(--nb-muted)]",
                errors.email && "border-[var(--nb-danger)]",
              )}
            />
            {errors.email ? (
              <p
                id={`${emailId}-error`}
                role="alert"
                data-slot="auth-error-email"
                className="flex items-center gap-1 text-[11px] nb-font-mono font-bold text-[var(--nb-danger)]"
              >
                <PixelAlertIcon />
                <span>{errors.email}</span>
              </p>
            ) : null}
          </div>

          {/* Password (Sign In & Sign Up) */}
          {mode !== "reset" ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={passwordId}
                  className="block text-[11px] nb-font-mono font-bold uppercase tracking-wider text-[var(--nb-fg)]"
                >
                  {copy.passwordLabel}
                </label>
                {mode === "signin" ? (
                  <button
                    type="button"
                    onClick={() => switchMode("reset")}
                    className="text-[11px] nb-font-mono text-[var(--nb-accent)] hover:underline cursor-pointer"
                  >
                    {copy.forgotPassword}
                  </button>
                ) : null}
              </div>
              <div className="flex items-stretch gap-1.5">
                <input
                  id={passwordId}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    mode === "signup" ? "new-password" : "current-password"
                  }
                  disabled={disabled}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError("password");
                  }}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? `${passwordId}-error` : undefined
                  }
                  placeholder={copy.passwordPlaceholder}
                  className={cn(
                    "nb-inset flex-1 min-w-0 px-3 py-2 text-xs sm:text-sm nb-font-mono bg-[var(--nb-bg)] text-[var(--nb-fg)] placeholder:text-[var(--nb-muted)]",
                    errors.password && "border-[var(--nb-danger)]",
                  )}
                />
                <button
                  type="button"
                  data-slot="auth-password-toggle"
                  disabled={disabled}
                  aria-pressed={showPassword}
                  aria-label={
                    showPassword ? copy.hidePassword : copy.showPassword
                  }
                  onClick={() => {
                    playSound("click");
                    setShowPassword((prev) => !prev);
                  }}
                  className="nb-interactive inline-flex items-center justify-center w-10 shrink-0 border-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
                >
                  <PixelEyeIcon hidden={showPassword} />
                </button>
              </div>
              {errors.password ? (
                <p
                  id={`${passwordId}-error`}
                  role="alert"
                  data-slot="auth-error-password"
                  className="flex items-center gap-1 text-[11px] nb-font-mono font-bold text-[var(--nb-danger)]"
                >
                  <PixelAlertIcon />
                  <span>{errors.password}</span>
                </p>
              ) : null}
            </div>
          ) : null}

          {/* Confirm Password (Sign Up only) */}
          {mode === "signup" ? (
            <div className="space-y-1">
              <label
                htmlFor={confirmId}
                className="block text-[11px] nb-font-mono font-bold uppercase tracking-wider text-[var(--nb-fg)]"
              >
                {copy.confirmPasswordLabel}
              </label>
              <input
                id={confirmId}
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                disabled={disabled}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearFieldError("confirmPassword");
                }}
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword ? `${confirmId}-error` : undefined
                }
                placeholder={copy.confirmPasswordPlaceholder}
                className={cn(
                  "nb-inset w-full px-3 py-2 text-xs sm:text-sm nb-font-mono bg-[var(--nb-bg)] text-[var(--nb-fg)] placeholder:text-[var(--nb-muted)]",
                  errors.confirmPassword && "border-[var(--nb-danger)]",
                )}
              />
              {errors.confirmPassword ? (
                <p
                  id={`${confirmId}-error`}
                  role="alert"
                  data-slot="auth-error-confirm"
                  className="flex items-center gap-1 text-[11px] nb-font-mono font-bold text-[var(--nb-danger)]"
                >
                  <PixelAlertIcon />
                  <span>{errors.confirmPassword}</span>
                </p>
              ) : null}
            </div>
          ) : null}

          {/* Remember Me Pixel Checkbox (Sign In only) */}
          {mode === "signin" && showRememberMe ? (
            <label
              htmlFor={rememberId}
              className="inline-flex items-center gap-2 cursor-pointer select-none"
            >
              <span className="relative inline-flex items-center justify-center w-4 h-4 shrink-0">
                <input
                  id={rememberId}
                  name="rememberMe"
                  type="checkbox"
                  disabled={disabled}
                  checked={rememberMe}
                  onChange={(e) => {
                    playSound("toggle");
                    setRememberMe(e.target.checked);
                  }}
                  className="sr-only peer"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-flex items-center justify-center w-4 h-4 border-2 border-[var(--nb-border)] peer-focus-visible:outline-2 peer-focus-visible:outline-[var(--nb-accent)] peer-focus-visible:outline-offset-2",
                    rememberMe
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "bg-[var(--nb-bg)] text-transparent",
                  )}
                >
                  <PixelCheckSmall />
                </span>
              </span>
              <span className="text-xs nb-font-mono text-[var(--nb-fg)]">
                {copy.rememberMe}
              </span>
            </label>
          ) : null}

          {/* Primary Submit Button */}
          <button
            type="submit"
            disabled={disabled}
            data-slot="auth-submit-btn"
            className="nb-interactive w-full px-4 py-2.5 text-xs sm:text-sm nb-font-mono font-bold uppercase tracking-wider border-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[var(--nb-shadow-offset)_var(--nb-shadow-offset)_0_0_var(--nb-shadow-color)]"
          >
            {copy.submit[mode]}
          </button>

          {/* OAuth Quick Actions */}
          {showOAuth && mode !== "reset" ? (
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-2">
                <span className="h-[2px] flex-1 bg-[var(--nb-border)] opacity-30" />
                <span className="text-[10px] nb-font-mono text-[var(--nb-muted)] uppercase tracking-wider whitespace-nowrap">
                  {copy.orDivider}
                </span>
                <span className="h-[2px] flex-1 bg-[var(--nb-border)] opacity-30" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={disabled}
                  data-slot="auth-oauth-github"
                  onClick={() => handleOAuth("github")}
                  className="nb-interactive inline-flex items-center justify-center gap-2 px-3 py-2 text-xs nb-font-mono font-bold border-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                >
                  <PixelGitHubIcon />
                  <span>{copy.githubBtn}</span>
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  data-slot="auth-oauth-passkey"
                  onClick={() => handleOAuth("passkey")}
                  className="nb-interactive inline-flex items-center justify-center gap-2 px-3 py-2 text-xs nb-font-mono font-bold border-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                >
                  <PixelKeyIcon />
                  <span>{copy.passkeyBtn}</span>
                </button>
              </div>
            </div>
          ) : null}

          {/* Mode Footer Helper */}
          <div className="pt-1 text-center text-[11px] nb-font-mono text-[var(--nb-muted)]">
            {mode === "signin" ? (
              <>
                {copy.noAccount}{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="font-bold text-[var(--nb-accent)] hover:underline cursor-pointer"
                >
                  {copy.tabs.signup}
                </button>
              </>
            ) : mode === "signup" ? (
              <>
                {copy.hasAccount}{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className="font-bold text-[var(--nb-accent)] hover:underline cursor-pointer"
                >
                  {copy.tabs.signin}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => switchMode("signin")}
                className="font-bold text-[var(--nb-accent)] hover:underline cursor-pointer"
              >
                {copy.backToSignin}
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
