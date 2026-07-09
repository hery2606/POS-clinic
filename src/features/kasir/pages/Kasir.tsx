"use client";

import { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BillingTable } from '@/features/kasir/components/billing/billing-table';
import { PatientCard } from '@/features/kasir/components/billing/patient-card';
import { PatientSearch } from '@/features/kasir/components/billing/patient-search';
import { PatientQueue } from '@/features/kasir/components/billing/patient-queue';
import { useRightPanel } from '@/features/kasir/context/right-panel-context';
import { billingPosService } from '@/features/kasir/services/billing.pos.service';
import { type BillingTransactionItem } from '@/features/kasir/types/billing.types';

export const KasirPage = () => {
  const [searchValue, setSearchValue] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<BillingTransactionItem | null>(null);
  const { setContent, data: panelData } = useRightPanel();

  const { data: billingResponse, isLoading } = useQuery({
    queryKey: ['billingTransactions'],
    queryFn: () => billingPosService.getAllTransactions(),
    staleTime: 1 * 60 * 1000,
  });

  const queuePatients = useMemo(() => {
    const transactions = billingResponse?.data || [];
    return transactions.filter((item) => 
      item.status !== 'LUNAS' && 
      item.status !== 'CANCELLED' && 
      item.status !== 'CANCELED' &&
      item.status !== 'DIBATALKAN'
    );
  }, [billingResponse]);

  useEffect(() => {
    if (queuePatients.length > 0 && !selectedPatient) {
      setSelectedPatient(queuePatients[0]);
    }
  }, [queuePatients, selectedPatient]);

  // 🟢 SINKRONISASI OTOMATIS: Perbarui selectedPatient jika ada perubahan data dari backend (mirip PatientQueue)
  useEffect(() => {
    if (selectedPatient && billingResponse?.data) {
      const updatedPatient = billingResponse.data.find(p => p.id === selectedPatient.id);
      if (updatedPatient && JSON.stringify(updatedPatient) !== JSON.stringify(selectedPatient)) {
        setSelectedPatient(updatedPatient);
      }
    }
  }, [billingResponse?.data, selectedPatient]);

  // 🟢 OTOMATISASI CONTEXT: Langsung daftarkan data ke panel kanan setiap kali pasien dipilih
  useEffect(() => {
    if (selectedPatient) {
      setContent('payment', {
        source: 'kasir',
        id: selectedPatient.id,
        transactionId: selectedPatient.id,
        amount: selectedPatient.status === 'PARTIAL' ? selectedPatient.remainingAmount : selectedPatient.total,
        total: selectedPatient.total,
        patientName: selectedPatient.patient?.name || 'Pasien',
        insurance: selectedPatient.patient?.insuranceType || 'UMUM',
        status: selectedPatient.status,
        paidAmount: selectedPatient.paidAmount,
        remainingAmount: selectedPatient.remainingAmount,
        paidMethods: selectedPatient.paidMethods
      });
    }
  }, [selectedPatient, setContent]);

  const   filteredPatients = useMemo(() => {
    if (!searchValue.trim()) return queuePatients;
    const query = searchValue.toLowerCase();
    return queuePatients.filter(item =>
      item.patient?.name?.toLowerCase().includes(query) ||
      item.patient?.medicalRecordNo?.toLowerCase().includes(query)
    );
  }, [queuePatients, searchValue]);

  const total = selectedPatient ? selectedPatient.total : 0;

  const handleRemovePatientFromQueue = (patientId: string) => {
    console.log("Membatalkan / menghapus transaksi ID:", patientId);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[70vh] w-full">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-[#1B9C90]" />
          <p className="text-sm font-semibold text-slate-500 animate-pulse">Memuat data POS Kasir...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 w-full max-w-[1600px] mx-auto p-2 h-[calc(100vh-100px)] animate-in fade-in duration-300">
      
      {/* PANEL KIRI: PENCARIAN & ANTREAN (35%) */}
      <div className="w-full lg:w-[35%] flex flex-col h-full gap-4">
        <div className="bg-white p-5 rounded-3xl border border-[#DFE6EB] shadow-xs flex flex-col h-full overflow-hidden relative">
          {/* Subtle top decoration */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#1B9C90]/40 to-transparent" />
          
          <div className="shrink-0 mb-4">
            <h2 className="text-sm font-black text-slate-800 mb-1">Antrean Kasir</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Pilih Pasien Untuk Pembayaran</p>
            <PatientSearch activeTab="medis" onTabChange={() => { }} searchValue={searchValue} onSearchChange={setSearchValue} totalPatientsInQueue={queuePatients.length} filteredCount={filteredPatients.length} />
          </div>

          <div className="flex-1 overflow-hidden min-h-[300px] -mx-2 px-2">
            <PatientQueue patients={filteredPatients} selectedPatientId={selectedPatient?.id || null} onSelectPatient={setSelectedPatient} onRemovePatient={handleRemovePatientFromQueue} searchQuery={searchValue} totalPatients={queuePatients.length} />
          </div>
        </div>
      </div>

      {/* PANEL KANAN: CHECKOUT & RECEIPT (65%) */}
      <div className="w-full lg:w-[65%] flex flex-col h-full gap-4">
        {selectedPatient ? (
          <div className="flex flex-col h-full gap-4">
            {/* Header Identitas Pasien */}
            <div className="shrink-0">
              <PatientCard 
                initials={selectedPatient.patient?.name?.substring(0, 2).toUpperCase() || "PS"} 
                name={selectedPatient.patient?.name || "Pasien"} 
                phone="-" 
                insurance={selectedPatient.patient?.insuranceType || "UMUM"} 
                registrationNo={selectedPatient.patient?.medicalRecordNo || "-"} 
                age="-" 
              />
            </div>
            
            {/* Receipt Table */}
            <div className="flex-1 overflow-auto rounded-3xl pb-2 scrollbar-hide">
              <BillingTable selectedPatient={selectedPatient} />
            </div>

            {/* Aksi & Info Tambahan (Sticky at bottom) */}
            <div className="shrink-0 flex flex-col sm:flex-row gap-4 items-end mt-10">
              <div className="w-full sm:w-1/3">
                <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 flex gap-3 items-start h-full">
                  <div className="p-1.5 bg-white rounded-xl shadow-xs text-emerald-500 shrink-0 mt-0.5">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                  </div>
                  <div className="space-y-0.5 text-[10px] font-semibold text-slate-600 leading-snug">
                    <p>Resi otomatis via WhatsApp setelah lunas.</p>
                    <span className="text-[9px] font-bold text-[#1B9C90] uppercase tracking-wider block pt-1">Gateway SmartClinic Active</span>
                  </div>
                </div>
              </div>

              <div className="w-full sm:w-2/3">
                <Button
                  onClick={() =>
                    setContent('payment', {
                      source: 'kasir',
                      id: selectedPatient?.id,
                      transactionId: selectedPatient?.id,
                      amount: selectedPatient?.status === 'PARTIAL' ? selectedPatient?.remainingAmount : selectedPatient?.total,
                      total: selectedPatient?.total,
                      patientName: selectedPatient?.patient?.name || 'Pasien',
                      insurance: selectedPatient?.patient?.insuranceType || 'UMUM',
                      status: selectedPatient?.status,
                      paidAmount: selectedPatient?.paidAmount,
                      remainingAmount: selectedPatient?.remainingAmount,
                      paidMethods: selectedPatient?.paidMethods
                    })
                  }
                  disabled={!selectedPatient || total === 0}
                  className="w-full h-[72px] bg-[#1B9C90] hover:bg-[#158076] text-white rounded-3xl font-black text-sm md:text-base shadow-xl shadow-[#1B9C90]/20 transition-all disabled:opacity-50 flex items-center justify-center gap-3 overflow-hidden relative group"
                >
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                  <span className="relative z-10">EKSEKUSI PEMBAYARAN</span>
                  <span className="relative z-10 bg-white/20 px-3 py-1.5 rounded-xl border border-white/20">
                    Rp {total.toLocaleString('id-ID')}
                  </span>
                </Button>
              </div>
            </div>
            
          </div>
        ) : (
          <div className="bg-slate-50/50 rounded-3xl border border-slate-100 flex flex-col items-center justify-center h-full text-slate-400 text-sm font-medium p-10 text-center">
            <div className="w-20 h-20 bg-white rounded-full shadow-xs flex items-center justify-center mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-black text-slate-600 mb-2">POS Kasir Kosong</h3>
            <p className="text-xs text-slate-400 max-w-sm">
              Silakan pilih salah satu pasien dari daftar antrean di sebelah kiri untuk mulai memproses rincian tagihan dan mengeksekusi pembayaran.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};