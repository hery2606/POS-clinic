"use client";

import { Stethoscope, Copy, Receipt, CheckCircle2, AlertCircle } from 'lucide-react';
import { type BillingTransactionItem } from '@/features/kasir/types/billing.types';
import { cn } from '@/lib/utils';

interface BillingTableProps {
  selectedPatient: BillingTransactionItem | null;
}

export function BillingTable({ selectedPatient }: BillingTableProps) {
  const subtotal = selectedPatient?.subtotal || 0;
  const total = selectedPatient?.total || 0;
  const paidAmount = selectedPatient?.paidAmount || 0;
  const remainingAmount = selectedPatient?.remainingAmount || 0;
  const status = selectedPatient?.status || 'PENDING';

  const handleCopyTotal = () => {
    const text = `Rp ${total.toLocaleString('id-ID')}`;
    navigator.clipboard.writeText(text);
  };

  if (!selectedPatient) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-slate-50/50 rounded-3xl border border-slate-100 min-h-[300px]">
        <Receipt className="w-12 h-12 text-slate-300 mb-4" />
        <h3 className="text-sm font-bold text-slate-400">Belum ada struk aktif</h3>
        <p className="text-xs text-slate-400 mt-1">Pilih pasien di antrean untuk memproses pembayaran</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-3xl border border-[#DFE6EB] shadow-xs flex flex-col overflow-hidden font-mono sm:font-sans">
      {/* Receipt Header */}
      <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex items-start justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-linear-to-bl from-[#1B9C90]/10 to-transparent rounded-full -mr-16 -mt-16 blur-2xl" />
        
        <div>
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Rincian Transaksi</h2>
          <div className="flex items-center gap-2">
            <p className="text-lg font-bold text-[#13222D]">INVOICE-{selectedPatient.id.substring(0, 8).toUpperCase()}</p>
            <div className={cn(
              "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider",
              status === 'LUNAS' ? "bg-emerald-100 text-emerald-700" :
              status === 'PARTIAL' ? "bg-amber-100 text-amber-700" :
              "bg-slate-200 text-slate-600"
            )}>
              {status}
            </div>
          </div>
        </div>
        <Receipt className="w-6 h-6 text-slate-300" />
      </div>

      {/* Receipt Body (Itemized List) */}
      <div className="flex-1 p-6 space-y-4 relative">
        <div className="absolute left-6 right-6 top-0 h-px bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-200 via-slate-100 to-transparent" />
        
        {/* Item 1 */}
        <div className="flex items-start justify-between gap-4 py-2">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#1B9C90]/10 flex items-center justify-center shrink-0 mt-0.5">
              <Stethoscope className="w-4 h-4 text-[#1B9C90]" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#13222D]">Tindakan & Perawatan RME</p>
              <p className="text-[11px] font-medium text-slate-400 mt-0.5">Akumulasi {selectedPatient.itemCount} item pemeriksaan</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-[#13222D]">Rp {subtotal.toLocaleString('id-ID')}</p>
            <p className="text-[10px] font-bold text-slate-400 mt-0.5">x1</p>
          </div>
        </div>
        
        {/* Divider Dashed */}
        <div className="w-full border-t border-dashed border-slate-200 my-4" />
        
        {/* Payment History */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-slate-500">Subtotal Tagihan</span>
            <span className="font-bold text-[#13222D]">Rp {total.toLocaleString('id-ID')}</span>
          </div>
          
          {paidAmount > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold flex items-center gap-1.5 text-emerald-600">
                <CheckCircle2 className="w-4 h-4" /> Telah Dibayar
              </span>
              <span className="font-bold text-emerald-600">- Rp {paidAmount.toLocaleString('id-ID')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Receipt Footer (Totalizer) */}
      <div className="p-6 bg-[#13222D] text-white flex items-center justify-between group rounded-b-3xl relative overflow-hidden">
        {/* Abstract shape */}
        <div className="absolute right-0 bottom-0 w-48 h-48 bg-[#1B9C90] opacity-10 rounded-full -mr-12 -mb-24 blur-3xl pointer-events-none" />
        
        <div className="relative z-10">
          <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1">
            {status === 'LUNAS' ? 'Transaksi Lunas' : 'Sisa Tagihan / Harus Dibayar'}
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-bold text-[#1B9C90]">Rp</span>
            <span className="text-4xl font-black tracking-tight text-white">
              {remainingAmount > 0 ? remainingAmount.toLocaleString('id-ID') : total.toLocaleString('id-ID')}
            </span>
          </div>
        </div>
        
        <button
          onClick={handleCopyTotal}
          className="relative z-10 w-12 h-12 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-slate-300 hover:text-white"
          title="Salin ke clipboard"
        >
          <Copy className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}