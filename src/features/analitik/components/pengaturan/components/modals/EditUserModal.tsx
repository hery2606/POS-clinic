import React, { useState, useEffect } from "react";
import { Eye, EyeOff, X, Edit3, AlertCircle, CheckCircle, Zap, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useAuthContext } from "@/features/auth/context/auth-context";
import { settingService } from "@/features/analitik/services/setting.service";
import bcrypt from "bcryptjs";
import zxcvbn from "zxcvbn";

type EditUserModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onUserUpdated: (u: any) => void;
  user: any;
  users: any[];
};

export const EditUserModal: React.FC<EditUserModalProps> = ({
  isOpen,
  onClose,
  onUserUpdated,
  user,
  users,
}) => {
  const { user: currentUser, updateUser } = useAuthContext();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "KASIR",
  });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "success">("idle");

  useEffect(() => {
    if (user)
      setForm({
        name: user.name,
        email: user.email,
        password: "",
        role: user.role,
      });
  }, [user]);

  if (!isOpen || !user) return null;

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim())
      return setError("Nama dan Email wajib diisi");

    const isEmailUsed = users.some(u => u.email?.toLowerCase() === form.email.trim().toLowerCase() && u.id !== user.id);
    const isNameUsed = users.some(u => u.name?.toLowerCase() === form.name.trim().toLowerCase() && u.id !== user.id);

    if (isEmailUsed) return setError("Email sudah digunakan pengguna lain");
    if (isNameUsed) return setError("Nama pengguna sudah terdaftar");

    if (form.password) {
      if (form.password.length < 8) return setError("Password minimal 8 karakter");
      if (zxcvbn(form.password).score < 3) return setError("Kata sandi terlalu umum atau mudah ditebak");
    }

    setStatus("saving");
    setError("");
    const payload: any = {
      name: form.name,
      email: form.email,
      role: form.role,
      isActive: user.status === 'AKTIF',
    };
    if (form.password) {
      payload.password = await bcrypt.hash(form.password, 12);
    }

    try {
      await settingService.updateUser(user.id, payload);
      
      // Auto-sync jika admin yang sedang login memperbarui datanya sendiri
      if (currentUser?.id === user.id) {
        updateUser({ name: form.name, email: form.email, role: form.role as any });
      }

      onUserUpdated({ ...user, ...payload });
      setStatus("success");
      setTimeout(() => {
        onClose();
        setStatus("idle");
      }, 1000);
    } catch (err: any) {
      console.error("UPDATE USER ERROR:", err.response?.data);
      let m = "Gagal update data pengguna";
      if (err.response?.data?.detail) {
        if (Array.isArray(err.response.data.detail)) {
          m = err.response.data.detail.map((d: any) => `${d.loc?.join('.') || 'Field'}: ${d.msg}`).join(', ');
        } else if (typeof err.response.data.detail === 'string') {
          m = err.response.data.detail;
        }
      } else if (err.response?.data?.message) {
        m = err.response.data.message;
      } else if (err.message) {
        m = err.message;
      }
      setError(m);
      setStatus("idle");
    }
  };

  const valErrs = form.password ? [
    form.password.length < 8 && "Password minimal 8 karakter",
    zxcvbn(form.password).score < 3 && "Kata sandi terlalu umum atau mudah ditebak"
  ].filter(Boolean) : [];
  const zxcvbnScore = form.password ? zxcvbn(form.password).score : 0;
  const strength = zxcvbnScore * 25;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#13222D]/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white w-full max-w-md rounded-2xl p-6 z-10 shadow-xl border border-[#DFE6EB] animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-[#DFE6EB] mb-4">
          <h3 className="font-bold text-base text-[#13222D] flex items-center gap-2">
            <Edit3 className="w-5 h-5 text-[#1B9C90]" /> Edit Pengguna
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-[#67737C] hover:bg-slate-100 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="text-sm font-bold block mb-1.5">Nama</label>
            <Input
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="h-10 text-sm rounded-xl"
            />
          </div>
          <div>
            <label className="text-sm font-bold block mb-1.5">Email</label>
            <Input
              value={form.email}
              onChange={(e) =>
                setForm((p) => ({ ...p, email: e.target.value }))
              }
              className="h-10 text-sm rounded-xl"
            />
          </div>
          <div>
            <label className="text-sm font-bold block mb-1.5">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              className="w-full border rounded-xl h-10 px-3 text-sm focus:outline-none focus:border-[#1B9C90] bg-white"
            >
              <option value="KASIR">Kasir / POS</option>
              <option value="SUPER_ADMIN">Super Admin</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-bold block mb-1.5">
              Password Baru{" "}
              <span className="text-xs text-[#67737C] font-normal">
                (opsional)
              </span>
            </label>
            <div className="relative">
              <Input
                type={showPwd ? "text" : "password"}
                placeholder="Kosongkan jika tidak diubah"
                value={form.password}
                onChange={(e) =>
                  setForm((p) => ({ ...p, password: e.target.value }))
                }
                className="h-10 text-sm pr-20 rounded-xl"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="text-[#67737C] hover:text-[#1B9C90] transition-colors"
                  title="Lihat password"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                {form.password && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(form.password);
                      alert("Password berhasil disalin!");
                    }}
                    className="text-[#67737C] hover:text-[#1B9C90] transition-colors"
                    title="Salin password"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {form.password && (
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200 rounded-xl overflow-hidden mt-2">
              <CardContent className="p-3 space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2"><Zap className="w-3.5 h-3.5 text-blue-600" /><span className="text-[11px] font-bold text-blue-900">Kekuatan Password</span></div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${!valErrs.length && zxcvbnScore >= 3 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{!valErrs.length && zxcvbnScore >= 3 ? 'Kuat' : 'Lemah'}</span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-1.5 overflow-hidden"><div className={`h-full transition-all duration-300 rounded-full ${strength >= 75 ? 'bg-green-500' : strength >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${strength}%` }} /></div>
                </div>
                <div className="space-y-1.5">
                  {[
                    { text: 'Minimal 8 karakter', check: form.password.length >= 8 },
                    { text: 'Kekuatan: Menengah ke atas', check: zxcvbnScore >= 2 },
                    { text: 'Kekuatan: Sangat Kuat', check: zxcvbnScore >= 3 },
                    { text: 'Bukan password pasaran', check: zxcvbnScore > 1 }
                  ].map((r, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${r.check ? 'bg-green-500 border-green-500' : 'border-blue-300 bg-transparent'}`}>{r.check && <CheckCircle className="w-2.5 h-2.5 text-white" />}</div>
                      <span className={`text-[10px] font-medium transition-colors ${r.check ? 'text-green-700' : 'text-blue-700'}`}>{r.text}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {error && (
            <div className="text-xs font-semibold text-red-600 bg-red-50 p-2.5 rounded-xl flex items-center gap-2 border border-red-100">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}
          {status === "success" && (
            <div className="text-xs font-semibold text-green-600 bg-green-50 p-2.5 rounded-xl flex items-center gap-2 border border-green-100">
              <CheckCircle className="w-4 h-4 shrink-0" />
              Berhasil disimpan
            </div>
          )}
          <div className="flex gap-3 pt-3 border-t mt-5">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 h-10 text-sm rounded-xl border-2"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={status === "saving"}
              className="flex-1 bg-[#1B9C90] hover:bg-[#157A71] text-white h-10 text-sm rounded-xl font-bold"
            >
              {status === "saving" ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
