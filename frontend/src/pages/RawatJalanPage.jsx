import React, { useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import { getRawatJalanPatients } from "../services/rawatJalanService";
import "../styles/rawat-jalan-page.css";

export default function RawatJalanPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [namaPasien, setNamaPasien] = useState("");
  const [noRm, setNoRm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [patientData, setPatientData] = useState([]);
  const [stats, setStats] = useState({
    pasien_baru: 0,
    kunjungan: 0,
  });
  const [source, setSource] = useState("-");

  const statsData = useMemo(
    () => [
      {
        icon: "person_add",
        title: "Pasien Baru",
        value: `${stats.pasien_baru} Pasien`,
        subtitle: "Berdasarkan data hasil pencarian",
        colorClass: "text-primary",
        bgClass: "bg-primary/5",
      },
      {
        icon: "clinical_notes",
        title: "Total Pasien",
        value: `${stats.kunjungan} Pasien`,
        subtitle: "Total data pasien ditemukan",
        colorClass: "text-tertiary",
        bgClass: "bg-tertiary/5",
      },
    ],
    [stats],
  );

  const handleSearch = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await getRawatJalanPatients({
        namaPasien,
        noRm,
        limit: 100,
      });
      setPatientData(Array.isArray(data.patients) ? data.patients : []);
      setStats(data.stats || { pasien_baru: 0, kunjungan: 0 });
      setSource(data.source || "-");
    } catch (err) {
      console.error("Failed to fetch pasien rawat jalan:", err);
      setError(err?.detail || "Gagal mengambil data pasien dari database.");
      setPatientData([]);
      setStats({ pasien_baru: 0, kunjungan: 0 });
      setSource("-");
    } finally {
      setLoading(false);
    }
  };

  const handleDaftarkan = (patient) => {
    // Placeholder aksi pendaftaran, integrasi submit pendaftaran bisa ditambahkan di sini.
    console.log("Daftarkan pasien:", patient);
  };

  const handleDaftarPasienBaru = () => {
    // Placeholder aksi daftar pasien baru.
    console.log("Daftar pasien baru");
  };

  return (
    <div className="rawat-jalan-page bg-surface text-on-background min-h-screen font-body">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <main
        className={`p-10 min-h-screen bg-surface transition-all duration-300 ${sidebarCollapsed ? "ml-[72px]" : "ml-72"}`}
      >
        <section className="max-w-4xl mx-auto mb-12">
          <div className="text-center mb-10">
            <h2 className="text-4xl font-extrabold tracking-tight text-on-background mb-3 font-headline">
              Pendaftaran Rawat Jalan
            </h2>
            <p className="text-on-surface-variant font-medium">
              Temukan data pasien menggunakan nama pasien atau nomor rekam medis
              (bisa salah satu atau keduanya).
            </p>
          </div>

          <div className="bg-surface-container-lowest rounded-[2rem] p-10 shadow-sm relative overflow-hidden">
            <div className="absolute -bottom-10 -right-10 opacity-5 pointer-events-none">
              <span className="material-symbols-outlined text-[15rem] text-primary">
                stethoscope
              </span>
            </div>

            <form
              className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10"
              onSubmit={handleSearch}
            >
              <div className="space-y-2">
                <label className="text-sm font-bold text-on-surface ml-1">
                  Nama Pasien
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">
                    person
                  </span>
                  <input
                    className="w-full pl-12 pr-4 py-4 bg-surface-container-highest rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all"
                    placeholder="Masukkan nama lengkap..."
                    type="text"
                    value={namaPasien}
                    onChange={(ev) => setNamaPasien(ev.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-on-surface ml-1">
                  Nomor RM
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">
                    tag
                  </span>
                  <input
                    className="w-full pl-12 pr-4 py-4 bg-surface-container-highest rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all"
                    placeholder="RM-XXXX-XXXX"
                    type="text"
                    value={noRm}
                    onChange={(ev) => setNoRm(ev.target.value)}
                  />
                </div>
              </div>

              <div className="md:col-span-2 mt-2 flex flex-col items-center gap-3">
                <button
                  className="bg-gradient-to-br from-primary to-primary-container text-white px-10 py-4 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-3 disabled:opacity-60"
                  type="submit"
                  disabled={loading}
                >
                  <span className="material-symbols-outlined">search</span>
                  {loading ? "Mencari..." : "Cari Pasien"}
                </button>
                <p className="text-xs text-on-surface-variant">
                  Sumber data:{" "}
                  <span className="font-semibold text-on-surface">
                    {source}
                  </span>
                </p>
                {error && (
                  <p className="text-xs text-error font-semibold">{error}</p>
                )}
              </div>
            </form>
          </div>
        </section>

        <section className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between mb-6 px-2">
            <div>
              <h3 className="text-xl font-bold text-on-background font-headline">
                Hasil Pencarian Pasien
              </h3>
            </div>
            <button
              type="button"
              onClick={handleDaftarPasienBaru}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:opacity-90 active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-base">person_add</span>
              Daftar Pasien Baru
            </button>
          </div>

          <div className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low">
                  <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-on-surface-variant">
                    No. RM
                  </th>
                  <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-on-surface-variant">
                    Nama Lengkap
                  </th>
                  <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-on-surface-variant">
                    Usia / Gender
                  </th>
                  <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-on-surface-variant">
                    Status
                  </th>
                  <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-on-surface-variant">
                    Terakhir Berkunjung
                  </th>
                  <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-on-surface-variant text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {patientData.length === 0 && !loading && (
                  <tr>
                    <td
                      className="px-6 py-8 text-sm text-on-surface-variant"
                      colSpan={6}
                    >
                      Data pasien tidak ditemukan di tabel PASIEN.
                    </td>
                  </tr>
                )}

                {patientData.map((patient) => (
                  <tr
                    key={`${patient.no_rm}-${patient.nik}-${patient.nama}`}
                    className="hover:bg-surface-container-low transition-colors group"
                  >
                    <td className="px-6 py-5 font-bold text-primary">
                      {patient.no_rm || "-"}
                    </td>
                    <td className="px-6 py-5">
                      <p className="font-bold text-on-background">
                        {patient.nama || "-"}
                      </p>
                      <p className="text-xs text-on-surface-variant">
                        NIK: {patient.nik || "-"}
                      </p>
                    </td>
                    <td className="px-6 py-5 text-sm text-on-surface">
                      {patient.usia_gender || "-"}
                    </td>
                    <td className="px-6 py-5">
                      <span
                        className={`px-3 py-1 text-[10px] font-black uppercase rounded-full tracking-wider ${patient.status_class || "bg-secondary-container text-on-secondary-container"}`}
                      >
                        {patient.status || "-"}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-sm text-on-surface-variant">
                      {patient.terakhir_berkunjung || "-"}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDaftarkan(patient)}
                        className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:opacity-90 active:scale-[0.98]"
                      >
                        Daftarkan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="bg-surface-container-lowest p-4 flex justify-between items-center px-6 border-t border-surface-container">
              <p className="text-xs text-on-surface-variant">
                Menampilkan {patientData.length} hasil pencarian
              </p>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {statsData.map((stat) => (
            <div
              key={stat.title}
              className={`${stat.bgClass} p-6 rounded-3xl flex items-center gap-5`}
            >
              <div
                className={`w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm ${stat.colorClass}`}
              >
                <span className="material-symbols-outlined text-3xl registration-icon-fill">
                  {stat.icon}
                </span>
              </div>
              <div>
                <p
                  className={`text-xs font-black uppercase tracking-widest ${stat.colorClass} opacity-60`}
                >
                  {stat.title}
                </p>
                <p className={`text-2xl font-black ${stat.colorClass}`}>
                  {stat.value}
                </p>
                <p className="text-[10px] text-on-surface-variant">
                  {stat.subtitle}
                </p>
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
