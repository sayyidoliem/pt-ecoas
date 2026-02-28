'use client';

import { useEffect, useState } from 'react';

export type Employee = {
  id?: number;
  name: string;
  age: number | string;
  address: string;
  phone: string;
};

type Props = {
  onSaved: () => Promise<void>;
  editing?: Employee | null;
  onCancelEdit: () => void;
};

export default function EmployeeForm({ onSaved, editing, onCancelEdit }: Props) {
  const [name, setName] = useState('');
  const [age, setAge] = useState<number | string>('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{msg: string, ok: boolean} | null>(null);

  useEffect(() => {
    if (editing) {
      setName(editing.name);
      setAge(editing.age);
      setAddress(editing.address);
      setPhone(editing.phone);
    } else {
      reset();
    }
  }, [editing]);

  function reset() {
    setName('');
    setAge('');
    setAddress('');
    setPhone('');
  }

  function validateClient(): string[] {
    const errors: string[] = [];
    const nameLen = name.trim().length;
    if (nameLen < 5 || nameLen > 20) errors.push('Nama harus 5–20 karakter.');

    const ageNum = Number(age);
    if (!Number.isInteger(ageNum) || ageNum <= 20) errors.push('Umur minimal 21.');

    const addrLen = address.trim().length;
    if (addrLen < 10 || addrLen > 40) errors.push('Alamat harus 10–40 karakter.');

    if (!/^08\d{7,10}$/.test(phone.trim())) errors.push('Nomor telp 9–12 digit, diawali 08.');

    return errors;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validateClient();
    if (errs.length) {
      setToast({ msg: errs.join(' '), ok: false });
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        name: name.trim(),
        age: Number(age),
        address: address.trim(),
        phone: phone.trim()
      };

      const base = process.env.NEXT_PUBLIC_API_BASE_URL!;
      const isEdit = !!editing?.id;
      const url = isEdit ? `/api/employees/${editing!.id}` : `/api/employees`;
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = json?.errors ? Object.values(json.errors as Record<string,string>).join(' ') : (json?.message || 'Terjadi kesalahan.');
        setToast({ msg, ok: false });
        return;
      }

      setToast({ msg: isEdit ? 'Data karyawan diperbarui.' : 'Karyawan berhasil ditambahkan.', ok: true });
      reset();
      onCancelEdit();
      await onSaved();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-lg font-semibold mb-4">
        {editing ? 'Ubah Data Karyawan' : 'Tambah Karyawan'}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nama (5–20)</label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            value={name}
            onChange={e => setName(e.target.value)}
            maxLength={20}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Umur (&gt; 20)</label>
          <input
            type="number"
            className="w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            value={age}
            onChange={e => setAge(e.target.value)}
            min={21}
            step={1}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Alamat (10–40)</label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            value={address}
            onChange={e => setAddress(e.target.value)}
            maxLength={40}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">No. Telp (9–12, diawali 08)</label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            maxLength={12}
            required
            pattern="^08\d{7,10}$"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center rounded-md bg-blue-600 text-white px-4 py-2 hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? 'Menyimpan...' : (editing ? 'Perbarui' : 'Simpan')}
          </button>
          {editing && (
            <button
              type="button"
              onClick={() => { reset(); onCancelEdit(); }}
              className="inline-flex items-center rounded-md border border-slate-300 px-4 py-2 hover:bg-slate-100"
            >
              Batal
            </button>
          )}
        </div>
      </form>

      {toast && (
        <div className={`mt-4 rounded-md px-4 py-3 text-sm ${toast.ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {toast.msg}
        </div>
      )}
      <p className="mt-3 text-xs text-slate-500">Validasi klien dan server diterapkan agar konsisten.</p>
    </div>
  );
}