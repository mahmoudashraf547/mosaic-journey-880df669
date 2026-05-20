import { useState } from "react";
import { Lock, LogOut, X, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export function LoginButton() {
  const { isAdmin, login, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (isAdmin) {
    return (
      <button
        onClick={() => { logout(); toast.success("تم تسجيل الخروج"); }}
        className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/70 hover:bg-white text-violet-700 text-sm font-medium border border-violet-200"
        title="تسجيل الخروج"
      >
        <LogOut className="w-4 h-4" />
        <span className="hidden sm:inline">خروج</span>
      </button>
    );
  }

  return (
    <>
      <button
        onClick={() => { setOpen(true); setError(""); }}
        className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl gradient-brand text-white text-sm font-medium shadow"
        title="تسجيل دخول المسؤول"
      >
        <Lock className="w-4 h-4" />
        <span className="hidden sm:inline">دخول المسؤول</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-violet-950/70 backdrop-blur-md p-4 animate-fade-up"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setOpen(false)}
              className="absolute top-3 left-3 p-2 rounded-lg hover:bg-violet-100 text-violet-700"
              aria-label="إغلاق"
            ><X className="w-5 h-5" /></button>

            <div className="text-center mb-5">
              <div className="inline-flex p-3 rounded-2xl gradient-brand text-white shadow-lg mb-3">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-violet-900">دخول المسؤول</h2>
              <p className="text-sm text-violet-700/70 mt-1">سجّل الدخول لتفعيل وضع التعديل</p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (login(username, password)) {
                  toast.success("مرحبًا بك — تم تفعيل وضع التعديل");
                  setOpen(false);
                  setUsername(""); setPassword(""); setError("");
                } else {
                  setError("اسم المستخدم أو كلمة المرور غير صحيحة");
                }
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-sm font-medium text-violet-800 mb-1">اسم المستخدم</label>
                <input
                  autoFocus
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl border border-violet-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400"
                  placeholder="admin"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-violet-800 mb-1">كلمة المرور</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-violet-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400"
                  placeholder="••••••••"
                />
              </div>
              {error && (
                <p className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}
              <button
                type="submit"
                className="w-full px-4 py-2.5 rounded-xl gradient-brand text-white font-semibold shadow hover:shadow-lg transition"
              >تسجيل الدخول</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
