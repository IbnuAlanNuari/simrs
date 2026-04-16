import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import { getUsers } from "../services/userManagementService";
import "../styles/user-management.css";

const roleFromUser = (user) => {
  if (user.kodedokter) return "Dokter";
  return "Staf";
};

const divisionFromUser = (user) => {
  if (user.noopr) return `Operator ${user.noopr}`;
  return "-";
};

const infoFromUser = (user) => {
  if (user.nip) return `NIP: ${user.nip}`;
  if (user.nik) return `NIK: ${user.nik}`;
  return `Username: ${user.username}`;
};

export default function UserManagementPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const perPage = 10;

  const filters = useMemo(() => {
    const f = {};
    if (search) f.search = search;
    if (activeFilter === "active") f.active_only = true;
    if (activeFilter === "inactive") f.active_only = false;
    return f;
  }, [search, activeFilter]);

  useEffect(() => {
    const loadUsers = async () => {
      setLoading(true);
      try {
        const data = await getUsers(page, perPage, filters);
        setUsers(Array.isArray(data.users) ? data.users : []);
        setTotal(Number(data.total) || 0);
      } catch (err) {
        setUsers([]);
        setTotal(0);
        console.error("Failed to load users:", err);
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, [page, perPage, filters]);

  const activeCount = useMemo(
    () => users.filter((u) => u.account_active).length,
    [users],
  );
  const pendingResetCount = useMemo(
    () => users.filter((u) => !u.account_active).length,
    [users],
  );

  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return (
    <div className="user-management-page bg-surface text-on-background min-h-screen font-body">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
      />

      <main
        className={`transition-all duration-300 ${sidebarCollapsed ? "ml-[72px]" : "ml-72"}`}
      >
        <div className="max-w-[1500px] px-6 py-6">
          <section className="flex justify-between items-end mb-6 gap-4 flex-wrap">
            <div>
              <h2 className="text-4xl font-extrabold text-on-surface tracking-tight font-headline">
                Manajemen Pengguna
              </h2>
              <p className="text-on-surface-variant font-medium mt-1 text-sm">
                Kelola hak akses dan kredensial staf medis rumah sakit.
              </p>
            </div>
            <div className="flex gap-3">
              <button className="bg-surface-container-high text-primary px-4 py-2 rounded-xl font-semibold text-sm transition-all hover:bg-surface-container-highest">
                Unduh Rekap
              </button>
              <button className="bg-gradient-to-br from-primary to-primary-container text-white px-4 py-2 rounded-xl font-semibold text-sm shadow-md transition-transform hover:-translate-y-0.5">
                Tambah Pengguna Baru
              </button>
            </div>
          </section>

          <section className="grid grid-cols-12 gap-5">
            <div className="col-span-12 md:col-span-4 bg-surface-container-lowest p-5 rounded-xl um-stat-card">
              <div className="flex items-center justify-between mb-3">
                <span className="material-symbols-outlined text-primary p-2 bg-blue-50 rounded-lg text-lg">
                  group
                </span>
                <span className="text-[11px] font-bold text-primary px-2 py-1 bg-blue-50 rounded-full">
                  Data Real
                </span>
              </div>
              <p className="text-on-surface-variant text-[11px] font-bold uppercase tracking-widest">
                Total User
              </p>
              <p className="text-4xl font-extrabold text-on-surface mt-1">
                {total.toLocaleString()}
              </p>
            </div>

            <div className="col-span-12 md:col-span-4 bg-surface-container-lowest p-5 rounded-xl um-stat-card">
              <div className="flex items-center justify-between mb-3">
                <span className="material-symbols-outlined text-secondary p-2 bg-secondary-container/20 rounded-lg text-lg">
                  verified_user
                </span>
                <span className="text-[11px] font-bold text-secondary px-2 py-1 bg-secondary-container/20 rounded-full">
                  Aktif
                </span>
              </div>
              <p className="text-on-surface-variant text-[11px] font-bold uppercase tracking-widest">
                Akun Aktif (Halaman Ini)
              </p>
              <p className="text-4xl font-extrabold text-on-surface mt-1">
                {activeCount}
              </p>
            </div>

            <div className="col-span-12 md:col-span-4 bg-surface-container-lowest p-5 rounded-xl um-stat-card">
              <div className="flex items-center justify-between mb-3">
                <span className="material-symbols-outlined text-error p-2 bg-error/10 rounded-lg text-lg">
                  person_off
                </span>
                <span className="text-[11px] font-bold text-error px-2 py-1 bg-error/10 rounded-full">
                  Nonaktif
                </span>
              </div>
              <p className="text-on-surface-variant text-[11px] font-bold uppercase tracking-widest">
                Akun Nonaktif (Halaman Ini)
              </p>
              <p className="text-4xl font-extrabold text-on-surface mt-1">
                {pendingResetCount}
              </p>
            </div>

            <div className="col-span-12 bg-surface-container-lowest rounded-xl overflow-hidden um-stat-card">
              <div className="p-5 border-b border-surface-container flex flex-wrap items-center justify-between gap-4">
                <form
                  className="flex items-center bg-surface-container-low px-4 py-2.5 rounded-xl w-full max-w-lg"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setPage(1);
                    setSearch(searchInput.trim());
                  }}
                >
                  <span className="material-symbols-outlined text-on-surface-variant mr-3">
                    search
                  </span>
                  <input
                    className="bg-transparent border-none outline-none focus:ring-0 text-sm w-full font-medium"
                    placeholder="Cari nama, username, NIP, NIK, no operator..."
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                  />
                </form>

                <select
                  className="bg-surface-container-low border-none rounded-xl text-xs font-bold text-on-surface-variant outline-none py-2 px-4"
                  value={activeFilter}
                  onChange={(e) => {
                    setPage(1);
                    setActiveFilter(e.target.value);
                  }}
                >
                  <option value="all">Semua Status</option>
                  <option value="active">Aktif</option>
                  <option value="inactive">Nonaktif</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-surface-container-low/50">
                    <tr>
                      <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">
                        Staf Medis
                      </th>
                      <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">
                        Divisi & Peran
                      </th>
                      <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">
                        Status Akun
                      </th>
                      <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">
                        Data Lain
                      </th>
                      <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-on-surface-variant text-right">
                        Aksi
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-surface-container">
                    {loading && (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-10 text-center text-sm text-on-surface-variant"
                        >
                          Memuat data pengguna...
                        </td>
                      </tr>
                    )}

                    {!loading && users.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-10 text-center text-sm text-on-surface-variant"
                        >
                          Data user tidak ditemukan.
                        </td>
                      </tr>
                    )}

                    {!loading &&
                      users.map((user) => (
                        <tr
                          key={user.username}
                          className="hover:bg-surface transition-colors"
                        >
                          <td className="px-6 py-4">
                            <p className="font-bold text-on-surface text-lg leading-tight">
                              {user.fullname}
                            </p>
                            <p className="text-xs text-on-surface-variant font-medium mt-0.5">
                              {infoFromUser(user)}
                            </p>
                          </td>

                          <td className="px-6 py-4">
                            <p className="text-base font-bold text-on-surface leading-tight">
                              {divisionFromUser(user)}
                            </p>
                            <p className="text-sm text-on-surface-variant">
                              {roleFromUser(user)}
                            </p>
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                user.account_active
                                  ? "bg-secondary-container text-on-secondary-container"
                                  : "bg-error/10 text-error"
                              }`}
                            >
                              {user.account_active ? "AKTIF" : "NONAKTIF"}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <div className="text-xs text-on-surface-variant space-y-1">
                              <p>
                                Username:{" "}
                                <span className="font-semibold text-on-surface">
                                  {user.username}
                                </span>
                              </p>
                              <p>
                                Kode Dokter:{" "}
                                <span className="font-semibold text-on-surface">
                                  {user.kodedokter || "-"}
                                </span>
                              </p>
                              <p>
                                User INA-CBG:{" "}
                                <span className="font-semibold text-on-surface">
                                  {user.userinacbg || "-"}
                                </span>
                              </p>
                            </div>
                          </td>

                          <td className="px-6 py-4 text-right">
                            <button className="bg-surface-container-high text-on-surface px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all hover:bg-error/10 hover:text-error">
                              Reset Password
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              <div className="px-6 py-4 bg-surface-container-low/30 flex items-center justify-between">
                <p className="text-xs font-bold text-on-surface-variant">
                  Menampilkan {total > 0 ? (page - 1) * perPage + 1 : 0}-
                  {Math.min(page * perPage, total)} dari{" "}
                  {total.toLocaleString()} user
                </p>
                <div className="flex gap-1 items-center">
                  <button
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container transition-all disabled:opacity-40"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                  >
                    <span className="material-symbols-outlined text-base">
                      chevron_left
                    </span>
                  </button>
                  <span className="text-xs font-bold text-on-surface-variant px-2">
                    {page} / {totalPages}
                  </span>
                  <button
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container transition-all disabled:opacity-40"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                  >
                    <span className="material-symbols-outlined text-base">
                      chevron_right
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
