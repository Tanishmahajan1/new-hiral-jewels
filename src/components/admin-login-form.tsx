"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";

export default function AdminLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const login = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
      });
      const result = await response.json().catch(() => ({
        error: `Sign-in failed (HTTP ${response.status}). Check that this is the fullstack Netlify deploy, not a static Drop deploy.`,
      })) as { error?: string; code?: string };
      if (!response.ok) throw new Error(result.error || "Could not sign in.");
      // A full navigation avoids stale logged-out RSC/router caches on Netlify.
      window.location.replace(`${window.location.origin}/admin`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign in."); setLoading(false);
    }
  };

  return (
    <main className="owner-login">
      <section className="owner-login-brand">
        <Link href="/" className="owner-login-logo"><Image src="/images/hiral-logo.png" alt="Hiral Jewels" width={76} height={76} priority /><span><strong>HIRAL JEWELS</strong><small>OWNER WORKSPACE</small></span></Link>
        <div><span className="owner-login-kicker">PRIVATE & SECURE</span><h1>Your business.<br /><em>Your private space.</em></h1><p>Manage your wholesale collection, product photography, stock and customer enquiries—all in one place.</p></div>
        <div className="owner-login-security"><ShieldCheck size={20} /><span><strong>Owner-only access</strong><small>Protected by an encrypted, HTTP-only server session.</small></span></div>
      </section>
      <section className="owner-login-form-wrap">
        <Link href="/" className="owner-back-store"><ArrowLeft size={15} /> Back to website</Link>
        <form className="owner-login-form" onSubmit={login}>
          <span className="owner-lock"><LockKeyhole size={23} /></span><p className="owner-login-kicker">HIRAL JEWELS · ADMIN</p><h2>Welcome back.</h2><p>Sign in with your owner credentials to continue.</p>
          <label>Email address<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="owner@hiraljewels.com" autoComplete="username" autoFocus /></label>
          <label>Password<div className="owner-password"><input type={show ? "text" : "password"} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" autoComplete="current-password" /><button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
          {error && <div className="owner-login-error" role="alert">{error}</div>}
          <button className="owner-signin" disabled={loading}>{loading ? "Signing in securely…" : "Sign in to dashboard"}{!loading && <ArrowRight size={17} />}</button>
          <small><LockKeyhole size={11} /> This area is private. Please do not share your credentials.</small>
        </form>
        <p className="owner-login-footer">Hiral Jewels · Dhar, Madhya Pradesh</p>
      </section>
    </main>
  );
}
