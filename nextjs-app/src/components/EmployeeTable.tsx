'use client';

import { useMemo } from 'react';
import type { Employee } from './EmployeeForm';

type Props = {
  employees: Required<Employee>[];
  query: string;
  onEdit: (emp: Required<Employee>) => void;
  onDeleted: (deletedId?: number) => Promise<void>;
};

export default function EmployeeTable({ employees, query, onEdit, onDeleted }: Props) {
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(e =>
      e.name.toLowerCase().includes(q) ||
      e.address.toLowerCase().includes(q) ||
      e.phone.toLowerCase().includes(q)
    );
  }, [employees, query]);

  async function handleDelete(e: Required<Employee>) {
    if (!confirm(`Hapus karyawan "${e.name}"?`)) return;
    const base = process.env.NEXT_PUBLIC_API_BASE_URL!;
    const res = await fetch(`/api/employees/${e.id}`, { method: 'DELETE' });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      alert(json?.message || 'Gagal menghapus karyawan.');
      return;
    }
    await onDeleted(e.id);
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">Daftar Karyawan</h2>
        <p className="text-xs text-slate-500">Urutan terbaru di atas.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-slate-100 text-slate-700">
              <th className="px-3 py-2 text-left">#</th>
              <th className="px-3 py-2 text-left">Nama</th>
              <th className="px-3 py-2 text-left">Umur</th>
              <th className="px-3 py-2 text-left">Alamat</th>
              <th className="px-3 py-2 text-left">Telp</th>
              <th className="px-3 py-2 text-left">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td className="px-3 py-4 text-center text-slate-500" colSpan={6}>
                  Tidak ada data.
                </td>
              </tr>
            )}
            {filtered.map((e, idx) => (
              <tr key={e.id} className="border-b last:border-0">
                <td className="px-3 py-2">{idx + 1}</td>
                <td className="px-3 py-2">{e.name}</td>
                <td className="px-3 py-2">{e.age}</td>
                <td className="px-3 py-2">{e.address}</td>
                <td className="px-3 py-2">{e.phone}</td>
                <td className="px-3 py-2">
                  <div className="flex gap-2">
                    <button
                      onClick={() => onEdit(e)}
                      className="rounded-md border border-blue-600 text-blue-700 px-3 py-1 hover:bg-blue-50"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(e)}
                      className="rounded-md border border-red-600 text-red-700 px-3 py-1 hover:bg-red-50"
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
``