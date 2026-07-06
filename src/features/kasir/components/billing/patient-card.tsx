import { CheckCircle2, Calendar, Phone, Stethoscope, Shield } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PatientCardProps {
  initials?: string
  name?: string
  phone?: string
  insurance?: string
  registrationNo?: string
  age?: number | string
}

export function PatientCard({ 
  initials = 'BS', 
  name = 'Budi Santoso', 
  phone = '+62 812-3456-7890',
  insurance = 'BPJS Kesehatan',
  registrationNo = 'RM-001',
  age = 45
}: PatientCardProps) {
  
  const isBPJS = insurance.toLowerCase().includes('bpjs');

  return (
    <div className="w-full bg-white border border-[#DFE6EB] rounded-3xl p-5 flex flex-col sm:flex-row items-center sm:items-stretch gap-5 shadow-xs transition-all duration-200">
      
      {/* SECTION KIRI: AVATAR & NAMA */}
      <div className="flex items-center gap-4 flex-1 min-w-0 w-full">
        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#1B9C90] to-[#127067] text-white flex items-center justify-center font-black text-xl shadow-md shadow-[#1B9C90]/20 shrink-0">
          {initials}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h3 className="font-black text-slate-800 text-lg tracking-tight truncate">
              {name}
            </h3>
            <div className={cn(
              "flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black tracking-wider uppercase border",
              isBPJS 
                ? "bg-blue-50 text-blue-700 border-blue-100" 
                : "bg-emerald-50 text-[#1B9C90] border-emerald-100"
            )}>
              <Shield className="h-3 w-3 shrink-0 opacity-80" />
              <span>{isBPJS ? 'BPJS' : 'UMUM'}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold text-slate-500">
            <div className="flex items-center gap-1.5">
              <Stethoscope className="h-3.5 w-3.5 text-slate-400" />
              <span>{registrationNo}</span>
            </div>
            <span className="text-slate-300">•</span>
            <div className="flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-mono">{phone}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Garis Pemisah Vertikal (Hanya tampil di mode desktop) */}
      <div className="hidden sm:block w-px bg-slate-100 my-1" />

      {/* SECTION KANAN: INFO TAMBAHAN */}
      <div className="flex sm:flex-col justify-between sm:justify-center w-full sm:w-auto gap-4 sm:gap-2 px-2 sm:px-4 shrink-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1.5">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black">Usia:</span>
            <span>{age === '-' || age === undefined || age === null ? '-' : `${age} thn`}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          <CheckCircle2 className={cn("h-4 w-4 shrink-0", isBPJS ? "text-blue-500" : "text-[#1B9C90]")} />
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1.5">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black">Status:</span>
            <span className={isBPJS ? "text-blue-700" : "text-[#1B9C90]"}>Terverifikasi</span>
          </div>
        </div>
      </div>

    </div>
  )
}