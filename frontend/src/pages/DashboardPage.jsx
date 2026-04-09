import React from 'react';
import { useNavigate } from 'react-router-dom';

const DashboardPage = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user')) || { fullname: 'User' };

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans">
            {/* Sidebar Placeholder */}
            <div className="flex h-screen overflow-hidden">
                <aside className="w-64 bg-gray-800 border-r border-gray-700 hidden md:block">
                    <div className="p-6">
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
                            SIMRS Pro
                        </h1>
                    </div>
                    <nav className="mt-6 px-4 space-y-2">
                        <div className="px-4 py-3 bg-blue-600/20 text-blue-400 rounded-lg font-medium cursor-pointer">
                            Dashboard
                        </div>
                        <div className="px-4 py-3 text-gray-400 hover:bg-gray-700 rounded-lg cursor-pointer transition-colors">
                            Pasien
                        </div>
                        <div className="px-4 py-3 text-gray-400 hover:bg-gray-700 rounded-lg cursor-pointer transition-colors">
                            Rekam Medis
                        </div>
                        <div className="px-4 py-3 text-gray-400 hover:bg-gray-700 rounded-lg cursor-pointer transition-colors">
                            Farmasi
                        </div>
                    </nav>
                </aside>

                <main className="flex-1 flex flex-col overflow-y-auto">
                    {/* Top Nav */}
                    <header className="h-16 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-8">
                        <h2 className="text-xl font-semibold">Dashboard Overview</h2>
                        <div className="flex items-center space-x-4">
                            <span className="text-gray-300">Halo, <span className="text-white font-medium">{user.fullname}</span></span>
                            <button 
                                onClick={handleLogout}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    </header>

                    {/* Content */}
                    <div className="p-8">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div className="p-6 bg-gray-800 rounded-xl border border-gray-700 shadow-lg group hover:border-blue-500/50 transition-all">
                                <p className="text-gray-400 text-sm font-medium">Total Pasien Hari Ini</p>
                                <h3 className="text-3xl font-bold mt-2">124</h3>
                                <div className="mt-4 flex items-center text-green-400 text-sm">
                                    <span>↑ 12% dibanding kemarin</span>
                                </div>
                            </div>
                            <div className="p-6 bg-gray-800 rounded-xl border border-gray-700 shadow-lg group hover:border-blue-500/50 transition-all">
                                <p className="text-gray-400 text-sm font-medium">Ketersediaan Kamar</p>
                                <h3 className="text-3xl font-bold mt-2">42 <span className="text-lg text-gray-500 font-normal">/ 150</span></h3>
                                <div className="mt-4 h-2 w-full bg-gray-700 rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 w-[28%]"></div>
                                </div>
                            </div>
                            <div className="p-6 bg-gray-800 rounded-xl border border-gray-700 shadow-lg group hover:border-blue-500/50 transition-all">
                                <p className="text-gray-400 text-sm font-medium">Janji Temu Menunggu</p>
                                <h3 className="text-3xl font-bold mt-2">18</h3>
                                <div className="mt-4 flex items-center text-indigo-400 text-sm">
                                    <span>Lihat Semua Jadwal →</span>
                                </div>
                            </div>
                        </div>

                        {/* Chart/Table area placeholder */}
                        <div className="bg-gray-800 rounded-xl border border-gray-700 p-8 flex flex-col items-center justify-center min-h-[400px]">
                            <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mb-4">
                                <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                            </div>
                            <h4 className="text-xl font-medium">Statistik Data Belum Tersedia</h4>
                            <p className="text-gray-400 mt-2 text-center max-w-sm">
                                Modul integrasi database untuk statistik sedang dalam tahap pengembangan.
                            </p>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardPage;
