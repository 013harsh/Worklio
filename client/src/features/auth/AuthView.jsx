import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { clearAuthError, loginUser, registerUser } from "./authSlice";
import { showToast } from "../ui/uiSlice";

export function AuthView() {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);

  const [mode, setMode] = useState("login"); // 'login' | 'register'
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const switchMode = (nextMode) => {
    setMode(nextMode);
    dispatch(clearAuthError());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === "login") {
      const res = await dispatch(loginUser({ email, password }));
      if (loginUser.fulfilled.match(res)) {
        dispatch(showToast({ message: "Welcome back!", type: "success" }));
      }
    } else {
      const res = await dispatch(registerUser({ name, email, password }));
      if (registerUser.fulfilled.match(res)) {
        dispatch(
          showToast({ message: "Account created successfully!", type: "success" }),
        );
      }
    }
  };

  return (
    <div className="min-h-screen w-screen bg-[#0b1326] text-[#dae2fd] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#131b2e] border border-[#20293d] rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col items-center mb-6">
          <img
            src="/worklio-logo-darkmode.png"
            alt="Worklio"
            className="h-9 w-auto object-contain mb-3"
          />
          <p className="text-xs text-[#908fa0]">
            {mode === "login"
              ? "Sign in to your Worklio workspace"
              : "Create your Worklio account"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 bg-[#0b1326] p-1 rounded-xl border border-[#20293d] mb-6">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`py-2 rounded-lg text-xs font-semibold transition-all ${
              mode === "login"
                ? "bg-[#6366f1] text-white shadow-sm"
                : "text-[#908fa0] hover:text-white"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`py-2 rounded-lg text-xs font-semibold transition-all ${
              mode === "register"
                ? "bg-[#6366f1] text-white shadow-sm"
                : "text-[#908fa0] hover:text-white"
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="mb-4 px-3 py-2.5 rounded-xl bg-[#f43f5e]/15 border border-[#f43f5e]/40 text-xs text-[#fda4af]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-[11px] font-semibold text-[#908fa0] uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Harsh Kumar"
                className="w-full bg-[#0b1326] border border-[#2d3449] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#6b7280] focus:outline-none focus:border-[#6366f1]"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-[#908fa0] uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full bg-[#0b1326] border border-[#2d3449] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#6b7280] focus:outline-none focus:border-[#6366f1]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#908fa0] uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#0b1326] border border-[#2d3449] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#6b7280] focus:outline-none focus:border-[#6366f1]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#6366f1] hover:bg-[#5558e6] disabled:opacity-60 text-white text-xs font-bold transition-all shadow-sm"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AuthView;
