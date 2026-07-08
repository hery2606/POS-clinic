import React, { useState, useEffect } from "react";
import { Eye, EyeOff, X, Edit3, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { settingService } from "@/features/analitik/services/setting.service";
import bcrypt from "bcryptjs";

type EditUserModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onUserUpdated: (u: any) => void;
  user: any;
};

export const EditUserModal: React.FC<EditUserModalProps> = ({
  isOpen,
  onClose,
  onUserUpdated,
  user,
}) => {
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#13222D]/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white w-full max-w-sm rounded-2xl p-6 z-10 shadow-xl border border-[#DFE6EB] animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-[#DFE6EB] mb-4">
          <h3 className="font-bold text-sm text-[#13222D] flex items-center gap-2">
            <Edit3 className="w-5 h-5 text-[#1B9C90]" /> Edit Pengguna
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-[#67737C] hover:bg-slate-100 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleUpdate} className="space-y-3">
          <div>
            <label className="text-xs font-bold block mb-1">Nama</label>
            <Input
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="h-9 text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold block mb-1">Email</label>
            <Input
              value={form.email}
              onChange={(e) =>
                setForm((p) => ({ ...p, email: e.target.value }))
              }
              className="h-9 text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold block mb-1">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              className="w-full border rounded-xl h-9 px-3 text-xs focus:outline-none focus:border-[#1B9C90]"
            >
              <option value="KASIR">Kasir / POS</option>
              <option value="SUPER_ADMIN">Super Admin</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold block mb-1">
              Password Baru{" "}
              <span className="text-[10px] text-[#67737C] font-normal">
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
                className="h-9 text-xs pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#67737C]"
              >
                {showPwd ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
          {error && (
            <div className="text-[10px] font-semibold text-red-600 bg-red-50 p-2 rounded flex items-center gap-2">
              <AlertCircle className="w-3 h-3" />
              {error}
            </div>
          )}
          {status === "success" && (
            <div className="text-[10px] font-semibold text-green-600 bg-green-50 p-2 rounded flex items-center gap-2">
              <CheckCircle className="w-3 h-3" />
              Berhasil disimpan
            </div>
          )}
          <div className="flex gap-2 pt-2 border-t mt-4">
            <Button
              type="submit"
              disabled={status === "saving"}
              className="flex-1 bg-[#1B9C90] hover:bg-[#157A71] text-white h-9 text-xs rounded-xl"
            >
              {status === "saving" ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
