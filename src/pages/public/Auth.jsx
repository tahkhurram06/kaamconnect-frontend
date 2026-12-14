import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Info } from "lucide-react";
import { useApp, ROLE_HOME } from "../../context/AppContext.jsx";
import { useUI } from "../../context/UIContext.jsx";
import { Button, Card, Field, Input, PasswordInput, Logo, cx } from "../../components/ui.jsx";
import { ROLE_LABEL, validators } from "../../utils/format.js";

export const AuthShell = ({ title, sub, children, note = true }) => (
  <div className="grid min-h-[80vh] place-items-center px-4 py-12">
    <div className="anim-up w-full max-w-md">
      <div className="mb-6 text-center">
        <Logo />
        <h1 className="mt-4 text-2xl font-extrabold">{title}</h1>
        <p className="text-sm text-muted">{sub}</p>
      </div>
      {children}
      {note && (
        <p className="mt-4 flex gap-2 rounded-2xl bg-sand p-3 text-xs text-amber-950 dark:text-amber-100">
          <Info size={16} className="shrink-0" /> Beta version: your account
          is saved on our server.
        </p>
      )}
    </div>
  </div>
);

export function Login() {
  const { login } = useApp();
  const { toast } = useUI();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem("kc_session_expired")) {
      sessionStorage.removeItem("kc_session_expired");
      toast.info("Your session expired. Please log in again.");
    }
  }, []);
  const submit = async (e) => {
    e.preventDefault();
    if (!validators.email(f.email) || !f.password)
      return setErr("Enter your email and password.");
    setBusy(true);
    try {
      const r = await login(f.email, f.password);
      if (!r.ok) return setErr(r.error);
      toast.success(`Welcome back, ${r.user.name.split(" ")[0]}!`);
      nav(loc.state?.from || ROLE_HOME[r.user.role], { replace: true });
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthShell title="Welcome back" sub="Log in to manage your moves">
      <Card>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <Field label="Email">
            <Input
              type="email"
              autoComplete="email"
              value={f.email}
              onChange={(e) => setF({ ...f, email: e.target.value })}
            />
          </Field>
          <Field label="Password">
            <PasswordInput
              autoComplete="current-password"
              value={f.password}
              onChange={(e) => setF({ ...f, password: e.target.value })}
            />
          </Field>
          {err && (
            <p role="alert" className="text-sm font-bold text-red-700 dark:text-red-400">
              {err}
            </p>
          )}
          <Button type="submit" disabled={busy}>{busy ? "Logging in..." : "Log in"}</Button>
        </form>
        <p className="mt-3 text-center text-sm">
          <Link className="font-bold text-brand" to="/forgot-password">
            Forgot password?
          </Link>
        </p>
        <p className="mt-2 text-center text-sm">
          New here?{" "}
          <Link className="font-bold text-brand" to="/signup">
            Create an account
          </Link>
        </p>
      </Card>
    </AuthShell>
  );
}

export function ForgotPassword() {
  const { forgotPassword } = useApp();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!validators.email(email)) return setErr("Enter a valid email.");
    setErr("");
    setBusy(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthShell title="Reset your password" sub="We'll email you a link to choose a new one" note={false}>
      <Card>
        {sent ? (
          <p className="text-sm">
            If an account exists for <strong>{email}</strong>, a reset link is on its way. Check your inbox (and spam folder).
          </p>
        ) : (
          <form onSubmit={submit} className="grid gap-4" noValidate>
            <Field label="Email" error={err}>
              <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Button type="submit" disabled={busy}>{busy ? "Sending..." : "Send reset link"}</Button>
          </form>
        )}
        <p className="mt-4 text-center text-sm">
          <Link className="font-bold text-brand" to="/login">
            Back to login
          </Link>
        </p>
      </Card>
    </AuthShell>
  );
}

export function ResetPassword() {
  const { resetPassword } = useApp();
  const { toast } = useUI();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const email = params.get("email") || "";
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 6) return setErr("Use at least 6 characters.");
    setErr("");
    setBusy(true);
    try {
      const r = await resetPassword({ email, token, password });
      if (!r.ok) return setErr(r.error);
      toast.success("Password updated. Log in with your new password.");
      nav("/login", { replace: true });
    } finally {
      setBusy(false);
    }
  };
  if (!token || !email) {
    return (
      <AuthShell title="Reset your password" sub="" note={false}>
        <Card>
          <p className="text-sm font-bold text-red-700 dark:text-red-400">This reset link is missing or invalid.</p>
          <p className="mt-4 text-center text-sm">
            <Link className="font-bold text-brand" to="/forgot-password">
              Request a new one
            </Link>
          </p>
        </Card>
      </AuthShell>
    );
  }
  return (
    <AuthShell title="Choose a new password" sub={`For ${email}`} note={false}>
      <Card>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <Field label="New password" error={err}>
            <PasswordInput autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save new password"}</Button>
        </form>
      </Card>
    </AuthShell>
  );
}

export function Signup() {
  const { signup } = useApp();
  const { toast } = useUI();
  const nav = useNavigate();
  const [f, setF] = useState({
    role: "customer",
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [e, setE] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (ev) => setF({ ...f, [k]: ev.target.value });
  const submit = async (ev) => {
    ev.preventDefault();
    const x = {};
    if (f.name.trim().length < 3) x.name = "Enter your full name.";
    if (!validators.email(f.email)) x.email = "Enter a valid email.";
    if (!validators.phone(f.phone))
      x.phone = "Use a Pakistani mobile number, e.g. 0300-1234567.";
    if (f.password.length < 6) x.password = "Use at least 6 characters.";
    setE(x);
    if (Object.keys(x).length) return;
    setBusy(true);
    try {
      const r = await signup({ ...f, name: f.name.trim() });
      if (!r.ok) return setE({ email: r.error });
      toast.success("Account created. Welcome to KaamConnect!");
      nav(ROLE_HOME[r.user.role], { replace: true });
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthShell
      title="Create your account"
      sub="Join as a customer, crew member or driver"
    >
      <Card>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <div
            role="radiogroup"
            aria-label="Account type"
            className="grid grid-cols-3 gap-2"
          >
            {["customer", "worker", "driver"].map((v) => (
              <button
                type="button"
                key={v}
                role="radio"
                aria-checked={f.role === v}
                onClick={() => setF({ ...f, role: v })}
                className={cx(
                  "min-h-[44px] rounded-xl border-2 px-1 text-sm font-bold transition",
                  f.role === v
                    ? "border-brand bg-mint text-deep"
                    : "border-line bg-surface",
                )}
              >
                {ROLE_LABEL[v]}
              </button>
            ))}
          </div>
          <Field label="Full name" error={e.name}>
            <Input value={f.name} onChange={set("name")} autoComplete="name" />
          </Field>
          <Field label="Email" error={e.email}>
            <Input
              type="email"
              value={f.email}
              onChange={set("email")}
              autoComplete="email"
            />
          </Field>
          <Field label="Mobile number" error={e.phone}>
            <Input
              value={f.phone}
              onChange={set("phone")}
              placeholder="0300-1234567"
              inputMode="tel"
            />
          </Field>
          <Field label="Password" error={e.password}>
            <PasswordInput
              value={f.password}
              onChange={set("password")}
              autoComplete="new-password"
            />
          </Field>
          <Button type="submit" disabled={busy}>{busy ? "Creating account..." : "Create account"}</Button>
          <p className="text-center text-xs text-muted">
            By creating an account you agree to our{" "}
            <Link className="font-bold text-brand" to="/terms">Terms of Service</Link> and{" "}
            <Link className="font-bold text-brand" to="/privacy">Privacy Policy</Link>.
          </p>
        </form>
        <p className="mt-4 text-center text-sm">
          Already registered?{" "}
          <Link className="font-bold text-brand" to="/login">
            Log in
          </Link>
        </p>
      </Card>
    </AuthShell>
  );
}
