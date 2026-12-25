"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

const ADMIN_EMAIL = "piyush@computer.com";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const response = await fetch("/api/admin-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const result = await response.json();

    setLoading(false);
    if (!response.ok) {
      setError(result.error || "Unable to login.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="container auth-page">
      <form className="glass pad auth-card" onSubmit={login}>
        <span className="eyebrow">Restricted</span>
        <h1>Admin login</h1>
        <label>
          Email
          <input type="email" value={ADMIN_EMAIL} readOnly required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Logging in..." : "Login to admin"}
        </button>
      </form>
    </div>
  );
}
