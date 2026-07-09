import React, { useMemo } from "react";

import { useRightPanel } from "../context/right-panel-context";
import { useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { warehouseService } from "../services/warehouse.service";
import type { WarehouseMedicine } from "../types/warehouse.types";

export function Header() {
  const { setContent } = useRightPanel();
  const location = useLocation();

  const getHeaderInfo = () => {
    const path = location.pathname.toLowerCase();

    if (path === "/kasir" || path === "/kasir/") {
      return {
        title: "Kasir",
        subtitle: "Kelola transaksi penjualan obat dan rekam medis pasien",
      };
    }
    if (path.includes("riwayat")) {
      return {
        title: "Riwayat Transaksi",
        subtitle: "Catatan transaksi penjualan obat",
      };
    }
    if (path.includes("stok")) {
      return {
        title: "Stok Obat",
        subtitle: "Manajemen ketersediaan obat dan alat kesehatan",
      };
    }
    if (path.includes("pengaturan")) {
      return {
        title: "Pengaturan",
        subtitle: "Konfigurasi aplikasi kasir",
      };
    }
    if (path.includes("pasien")) {
      return {
        title: "Data Pasien",
        subtitle: "Pencarian dan manajemen pasien klinik",
      };
    }

    return {
      title: "Kasir",
      subtitle: "Kelola transaksi penjualan obat dan rekam medis pasien",
    };
  };

  const { title, subtitle } = getHeaderInfo();

  // Fetch medicines to count critical/low stock items
  const { data: medicinesData } = useQuery<{ data: WarehouseMedicine[] }>({
    queryKey: ["medicines"],
    queryFn: warehouseService.getMedicinesList,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  return (
    <header className="border-b border-[#DFE6EB] bg-white sticky top-0 z-10 w-full">
      <div className="px-6 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* LEFT PANEL: DYNAMIC TITLES */}
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-[#13222D] tracking-wide">
            {title}
          </h1>
          <p className="text-xs font-medium text-[#67737C]">{subtitle}</p>
        </div>
      </div>
    </header>
  );
}
