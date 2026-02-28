'use client';

import { useEffect, useState } from 'react';
import EmployeeForm, { type Employee } from '@/components/EmployeeForm';
import EmployeeTable from '@/components/EmployeeTable';

type EmployeeRow = Required<Employee>;

export default function HomePage() {
  const [list, setList] = useState<EmployeeRow[]>([]);
  const [editing, setEditing] = useState<EmployeeRow | null>(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const base = process.env.NEXT_PUBLIC_API_BASE_URL!;
      const res = await fetch('/api/employees', { cache: 'no-store' });
      const json = await res.json();
      setList(json.data ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <main>
      <header className="bg-gradient-to-r from-blue-600 to-violet-600 text-white">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <h1 className="text-3xl font-semibold">PT ECOAS</h1>
          <p className="text-white/90">Manajemen Data Karyawan — Dibangun oleh PT Londo Bell</p>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <EmployeeForm
              editing={editing}
              onCancelEdit={() => setEditing(null)}
              onSaved={async () => { await load(); }}
            />
          </div>
          <div className="lg:col-span-2">
            <div className="mb-3">
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Cari nama/alamat/telepon..."
                className="w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {loading ? (
              <div className="bg-white rounded-xl shadow-lg p-6 text-slate-600">
                Memuat data...
              </div>
            ) : (
              <EmployeeTable
                employees={list}
                query={query}
                onEdit={(emp: any) => setEditing(emp)}
                onDeleted={async (deletedId?: number) => {
                  await load();
                  if (editing?.id === deletedId) setEditing(null);
                }}
              />
            )}
          </div>
        </div>
      </section>
    </main>
  );
}