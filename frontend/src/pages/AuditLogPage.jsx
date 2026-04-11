import React, { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from '../components/Sidebar';
import { getAuditLogs, getAuditStats, seedAuditLogs, deleteAuditLog, clearAllAuditLogs, exportAuditLogsCsv } from '../services/auditService';

const AuditLogPage = () => {
    const [logs, setLogs] = useState([]);
    const [stats, setStats] = useState(null);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const perPage = 15;

    // Filter states
    const [showFilters, setShowFilters] = useState(false);
    const [filterAction, setFilterAction] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [filterModule, setFilterModule] = useState('');
    const [filterUsername, setFilterUsername] = useState('');
    const [filterDateFrom, setFilterDateFrom] = useState('');
    const [filterDateTo, setFilterDateTo] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFiltersCount, setActiveFiltersCount] = useState(0);

    // Detail modal
    const [selectedLog, setSelectedLog] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);

    // Delete confirmation
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Clear all confirmation
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    const [clearing, setClearing] = useState(false);

    // Export
    const [exporting, setExporting] = useState(false);

    // Toast notification
    const [toast, setToast] = useState(null);
    const toastTimeout = useRef(null);

    const showToast = useCallback((message, type = 'success') => {
        if (toastTimeout.current) clearTimeout(toastTimeout.current);
        setToast({ message, type });
        toastTimeout.current = setTimeout(() => setToast(null), 3500);
    }, []);

    const buildFilters = useCallback(() => {
        const filters = {};
        if (filterAction) filters.action = filterAction;
        if (filterStatus) filters.status = filterStatus;
        if (filterModule) filters.module = filterModule;
        if (filterUsername) filters.username = filterUsername;
        if (filterDateFrom) filters.date_from = filterDateFrom;
        if (filterDateTo) filters.date_to = filterDateTo;
        if (searchQuery) filters.search = searchQuery;
        return filters;
    }, [filterAction, filterStatus, filterModule, filterUsername, filterDateFrom, filterDateTo, searchQuery]);

    useEffect(() => {
        loadData();
    }, [page]);

    useEffect(() => {
        const count = [filterAction, filterStatus, filterModule, filterUsername, filterDateFrom, filterDateTo].filter(Boolean).length;
        setActiveFiltersCount(count);
    }, [filterAction, filterStatus, filterModule, filterUsername, filterDateFrom, filterDateTo]);

    const loadData = async () => {
        setLoading(true);
        try {
            const filters = buildFilters();
            const [logsData, statsData] = await Promise.all([
                getAuditLogs(page, perPage, filters),
                getAuditStats()
            ]);
            setLogs(logsData.logs);
            setTotal(logsData.total);
            setStats(statsData);
        } catch (err) {
            console.error('Failed to load audit data:', err);
            showToast('Gagal memuat data audit.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
        showToast('Data berhasil diperbarui.');
    };

    const handleSeed = async () => {
        try {
            await seedAuditLogs();
            await loadData();
            showToast('Data demo berhasil ditambahkan.');
        } catch (err) {
            console.error('Seed failed:', err);
            showToast('Gagal menambahkan data demo.', 'error');
        }
    };

    const handleApplyFilters = () => {
        setPage(1);
        loadData();
    };

    const handleResetFilters = () => {
        setFilterAction('');
        setFilterStatus('');
        setFilterModule('');
        setFilterUsername('');
        setFilterDateFrom('');
        setFilterDateTo('');
        setSearchQuery('');
        setPage(1);
        // we need to reload after state is clear, use setTimeout
        setTimeout(() => loadData(), 50);
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setPage(1);
        loadData();
    };

    const handleExport = async () => {
        setExporting(true);
        try {
            const filters = buildFilters();
            await exportAuditLogsCsv(filters);
            showToast('File CSV berhasil diunduh.');
        } catch (err) {
            console.error('Export failed:', err);
            showToast('Gagal mengexport data.', 'error');
        } finally {
            setExporting(false);
        }
    };

    const handleDeleteClick = (logId) => {
        setDeleteTargetId(logId);
        setShowDeleteConfirm(true);
    };

    const handleDeleteConfirm = async () => {
        setDeleting(true);
        try {
            await deleteAuditLog(deleteTargetId);
            showToast(`Log #${deleteTargetId} berhasil dihapus.`);
            setShowDeleteConfirm(false);
            setDeleteTargetId(null);
            await loadData();
        } catch (err) {
            console.error('Delete failed:', err);
            showToast('Gagal menghapus log.', 'error');
        } finally {
            setDeleting(false);
        }
    };

    const handleClearAll = async () => {
        setClearing(true);
        try {
            await clearAllAuditLogs();
            showToast('Seluruh audit log berhasil dihapus.');
            setShowClearConfirm(false);
            await loadData();
        } catch (err) {
            console.error('Clear failed:', err);
            showToast('Gagal menghapus seluruh log.', 'error');
        } finally {
            setClearing(false);
        }
    };

    const openDetailModal = (log) => {
        setSelectedLog(log);
        setShowDetailModal(true);
    };

    const totalPages = Math.ceil(total / perPage);

    const getActionColor = (action) => {
        switch(action) {
            case 'LOGIN': case 'LOGOUT': return 'bg-emerald-500';
            case 'DELETE': return 'bg-error';
            case 'UPDATE': return 'bg-yellow-400';
            case 'CREATE': return 'bg-blue-500';
            default: return 'bg-slate-400';
        }
    };

    const getActionGlow = (action) => {
        switch(action) {
            case 'LOGIN': case 'LOGOUT': return 'shadow-[0_0_8px_rgba(16,185,129,0.4)]';
            case 'DELETE': return 'shadow-[0_0_8px_rgba(179,27,37,0.4)]';
            case 'UPDATE': return 'shadow-[0_0_8px_rgba(250,204,21,0.4)]';
            case 'CREATE': return 'shadow-[0_0_8px_rgba(59,130,246,0.4)]';
            default: return '';
        }
    };

    const getActionBgLight = (action) => {
        switch(action) {
            case 'LOGIN': case 'LOGOUT': return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300';
            case 'DELETE': return 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300';
            case 'UPDATE': return 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300';
            case 'CREATE': return 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
            default: return 'bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
        }
    };

    const getActionLabel = (action) => {
        switch(action) {
            case 'LOGIN': return 'User Login';
            case 'LOGOUT': return 'User Logout';
            case 'DELETE': return 'Delete Record';
            case 'UPDATE': return 'Update Config';
            case 'CREATE': return 'Create Record';
            default: return action;
        }
    };

    const getStatusBadge = (status) => {
        switch(status) {
            case 'SUCCESS':
                return <span className="bg-tertiary-container/30 text-on-tertiary-container px-2 py-1 rounded text-[10px] font-bold">SUCCESS</span>;
            case 'FAILED':
                return <span className="bg-on-error-container/10 text-error px-2 py-1 rounded text-[10px] font-bold">FAILED</span>;
            case 'AUTHORIZED':
                return <span className="bg-on-error-container/10 text-error px-2 py-1 rounded text-[10px] font-bold">AUTHORIZED</span>;
            default:
                return <span className="bg-secondary-container/30 text-on-secondary-container px-2 py-1 rounded text-[10px] font-bold">{status}</span>;
        }
    };

    const getInitials = (name) => {
        if (!name) return '??';
        return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return { time: '--:--', date: '--', full: '--' };
        const d = new Date(timestamp);
        return {
            time: d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            date: d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
            full: d.toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'medium' })
        };
    };

    // Calculate weekly chart heights
    const maxFailed = stats ? Math.max(...stats.failed_login_weekly, 1) : 1;
    const dayLabels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

    // Pagination helper
    const getPaginationRange = () => {
        if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
        const range = [];
        if (page <= 3) {
            for (let i = 1; i <= 4; i++) range.push(i);
            range.push('...');
            range.push(totalPages);
        } else if (page >= totalPages - 2) {
            range.push(1);
            range.push('...');
            for (let i = totalPages - 3; i <= totalPages; i++) range.push(i);
        } else {
            range.push(1);
            range.push('...');
            for (let i = page - 1; i <= page + 1; i++) range.push(i);
            range.push('...');
            range.push(totalPages);
        }
        return range;
    };

    return (
        <div className="bg-surface text-on-surface min-h-screen font-body">
            <Sidebar collapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} />

            {/* Top App Bar */}
            <header 
                className={`flex justify-between items-center h-16 px-8 sticky top-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl transition-all duration-300`}
                style={{ marginLeft: sidebarCollapsed ? '72px' : '18rem', width: sidebarCollapsed ? 'calc(100% - 72px)' : 'calc(100% - 18rem)', boxShadow: '0px 20px 40px rgba(2, 83, 205, 0.06)' }}
            >
                <div className="flex items-center gap-8">
                    <h1 className="text-2xl font-black tracking-tight text-blue-700 dark:text-blue-400 font-headline"></h1>
                </div>
                <nav className="flex items-center gap-6">
                    <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 pl-2">
                            <span className="material-symbols-outlined text-primary">account_circle</span>
                        </button>
                    </div>
                </nav>
            </header>

            {/* Main Content */}
            <main className={`p-8 space-y-8 max-w-[1600px] transition-all duration-300 ${sidebarCollapsed ? 'ml-[72px]' : 'ml-72'}`}>
                {/* Header Section */}
                <section className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                    <div>
                        <h2 className="text-3xl font-extrabold tracking-tight text-on-surface font-headline">Audit Logs & Aktivitas</h2>
                        <p className="text-on-surface-variant mt-1">Rekam jejak komprehensif seluruh operasional sistem SIMRS Nexus.</p>
                    </div>
                    <div className="flex gap-3 flex-wrap">
                        {/* Refresh Button */}
                        <button 
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="px-4 py-2.5 bg-surface-container-high text-on-surface-variant font-bold rounded-xl text-sm hover:bg-surface-container-highest transition-all disabled:opacity-50 flex items-center gap-2"
                            title="Refresh data"
                        >
                            <span className={`material-symbols-outlined text-base ${refreshing ? 'animate-spin' : ''}`}>refresh</span>
                            {!refreshing ? 'Refresh' : 'Memuat...'}
                        </button>

                        {/* Seed Button */}
                        <button 
                            onClick={handleSeed}
                            className="px-4 py-2.5 bg-surface-container-high text-primary font-bold rounded-xl text-sm hover:bg-surface-container-highest transition-colors flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-base">database</span>
                            Seed Demo
                        </button>

                        {/* Export CSV Button */}
                        <button
                            onClick={handleExport}
                            disabled={exporting}
                            className="px-4 py-2.5 bg-surface-container-high text-emerald-600 font-bold rounded-xl text-sm hover:bg-surface-container-highest transition-colors flex items-center gap-2 disabled:opacity-50"
                        >
                            <span className={`material-symbols-outlined text-base ${exporting ? 'animate-pulse' : ''}`}>download</span>
                            {exporting ? 'Mengunduh...' : 'Export CSV'}
                        </button>

                        {/* Clear All Button */}
                        <button
                            onClick={() => setShowClearConfirm(true)}
                            className="px-4 py-2.5 bg-error/10 text-error font-bold rounded-xl text-sm hover:bg-error/20 transition-colors flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-base">delete_sweep</span>
                            Hapus Semua
                        </button>

                        {/* Filter Button */}
                        <button 
                            onClick={() => setShowFilters(!showFilters)}
                            className={`px-5 py-2.5 font-bold rounded-xl text-sm shadow-lg transition-all flex items-center gap-2
                                ${showFilters 
                                    ? 'bg-primary text-white shadow-primary/20 scale-[1.02]' 
                                    : 'bg-gradient-to-br from-primary to-primary-container text-white shadow-primary/20 hover:scale-[1.02]'}`}
                        >
                            <span className="material-symbols-outlined text-base">tune</span>
                            Filter Lanjutan
                            {activeFiltersCount > 0 && (
                                <span className="bg-white/30 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full ml-1">
                                    {activeFiltersCount}
                                </span>
                            )}
                        </button>
                    </div>
                </section>

                {/* Advanced Filter Panel */}
                <div className={`overflow-hidden transition-all duration-400 ease-in-out ${showFilters ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-sm border border-surface-container">
                        <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-primary">filter_list</span>
                                <h3 className="font-bold text-lg font-headline">Filter Lanjutan</h3>
                            </div>
                            <button 
                                onClick={handleResetFilters}
                                className="text-xs font-bold text-on-surface-variant hover:text-error transition-colors flex items-center gap-1"
                            >
                                <span className="material-symbols-outlined text-sm">restart_alt</span>
                                Reset Filter
                            </button>
                        </div>

                        {/* Search Bar */}
                        <form onSubmit={handleSearchSubmit} className="mb-5">
                            <div className="relative">
                                <span className="material-symbols-outlined text-on-surface-variant absolute left-4 top-1/2 -translate-y-1/2">search</span>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari berdasarkan username, nama, modul, resource, IP..."
                                    className="w-full pl-12 pr-4 py-3 bg-surface-container rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all placeholder:text-on-surface-variant/50"
                                />
                                {searchQuery && (
                                    <button 
                                        type="button"
                                        onClick={() => { setSearchQuery(''); setTimeout(() => loadData(), 50); }}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-error transition-colors"
                                    >
                                        <span className="material-symbols-outlined text-sm">close</span>
                                    </button>
                                )}
                            </div>
                        </form>

                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            {/* Action Filter */}
                            <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Aksi</label>
                                <select
                                    value={filterAction}
                                    onChange={(e) => setFilterAction(e.target.value)}
                                    className="w-full px-3 py-2.5 bg-surface-container rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none cursor-pointer"
                                >
                                    <option value="">Semua Aksi</option>
                                    <option value="LOGIN">Login</option>
                                    <option value="LOGOUT">Logout</option>
                                    <option value="CREATE">Create</option>
                                    <option value="UPDATE">Update</option>
                                    <option value="DELETE">Delete</option>
                                </select>
                            </div>

                            {/* Status Filter */}
                            <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Status</label>
                                <select
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                    className="w-full px-3 py-2.5 bg-surface-container rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none cursor-pointer"
                                >
                                    <option value="">Semua Status</option>
                                    <option value="SUCCESS">Success</option>
                                    <option value="FAILED">Failed</option>
                                    <option value="AUTHORIZED">Authorized</option>
                                </select>
                            </div>

                            {/* Module Filter */}
                            <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Modul</label>
                                <select
                                    value={filterModule}
                                    onChange={(e) => setFilterModule(e.target.value)}
                                    className="w-full px-3 py-2.5 bg-surface-container rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none cursor-pointer"
                                >
                                    <option value="">Semua Modul</option>
                                    <option value="Auth">Auth</option>
                                    <option value="Pasien">Pasien</option>
                                    <option value="Farmasi">Farmasi</option>
                                    <option value="Rekam Medis">Rekam Medis</option>
                                    <option value="Settings">Settings</option>
                                </select>
                            </div>

                            {/* Username Filter */}
                            <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Username</label>
                                <input
                                    type="text"
                                    value={filterUsername}
                                    onChange={(e) => setFilterUsername(e.target.value)}
                                    placeholder="Cari user..."
                                    className="w-full px-3 py-2.5 bg-surface-container rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 placeholder:text-on-surface-variant/50"
                                />
                            </div>

                            {/* Date From */}
                            <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Dari Tanggal</label>
                                <input
                                    type="date"
                                    value={filterDateFrom}
                                    onChange={(e) => setFilterDateFrom(e.target.value)}
                                    className="w-full px-3 py-2.5 bg-surface-container rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                                />
                            </div>

                            {/* Date To */}
                            <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Sampai Tanggal</label>
                                <input
                                    type="date"
                                    value={filterDateTo}
                                    onChange={(e) => setFilterDateTo(e.target.value)}
                                    className="w-full px-3 py-2.5 bg-surface-container rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end mt-5 gap-3">
                            <button 
                                onClick={() => setShowFilters(false)}
                                className="px-5 py-2.5 text-sm font-bold text-on-surface-variant hover:text-on-surface transition-colors"
                            >
                                Tutup
                            </button>
                            <button 
                                onClick={handleApplyFilters}
                                className="px-6 py-2.5 bg-primary text-white font-bold rounded-xl text-sm shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform flex items-center gap-2"
                            >
                                <span className="material-symbols-outlined text-base">check</span>
                                Terapkan Filter
                            </button>
                        </div>
                    </div>
                </div>

                {/* Insights Bento Grid */}
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Daily Failed Attempts Chart */}
                    <div className="lg:col-span-2 bg-surface-container-lowest p-6 rounded-3xl shadow-sm">
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h3 className="text-lg font-bold font-headline">Percobaan Login Gagal</h3>
                                <p className="text-xs text-on-surface-variant">Monitoring keamanan 7 hari terakhir</p>
                            </div>
                            <div className="flex gap-2">
                                <span className="flex items-center gap-1 text-[10px] font-bold text-error bg-error-container/20 px-2 py-1 rounded-full">
                                    <span className="w-1.5 h-1.5 bg-error rounded-full"></span> 
                                    {stats ? `${stats.failed_logins_today} gagal hari ini` : 'Memuat...'}
                                </span>
                            </div>
                        </div>
                        {/* Visual Bar Chart */}
                        <div className="flex items-end justify-between h-48 gap-4 px-2">
                            {stats && stats.failed_login_weekly.map((count, i) => {
                                const height = maxFailed > 0 ? Math.max((count / maxFailed) * 100, 5) : 5;
                                const isMax = count === Math.max(...stats.failed_login_weekly) && count > 0;
                                return (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                                        <span className="text-[10px] font-bold text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity">{count}</span>
                                        <div 
                                            className={`w-full rounded-t-lg transition-all ${isMax ? 'bg-error-container shadow-md' : 'bg-surface-container group-hover:bg-error-container/40'}`}
                                            style={{ height: `${height}%` }}
                                        ></div>
                                        <span className={`text-[10px] font-medium ${isMax ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>{dayLabels[i]}</span>
                                    </div>
                                );
                            })}
                            {!stats && Array(7).fill(0).map((_, i) => (
                                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                                    <div className="w-full bg-surface-container rounded-t-lg animate-pulse" style={{ height: '30%' }}></div>
                                    <span className="text-[10px] font-medium text-on-surface-variant">{dayLabels[i]}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Metrics Column */}
                    <div className="flex flex-col gap-6">
                        <div className="flex-1 bg-surface-container-low p-6 rounded-3xl relative overflow-hidden">
                            <div className="relative z-10">
                                <span className="material-symbols-outlined text-primary mb-2">security</span>
                                <h4 className="text-sm font-bold text-on-surface-variant">Skor Kredibilitas Sistem</h4>
                                <p className="text-4xl font-black mt-2 font-headline">
                                    {stats ? (stats.total_logs_today > 0 ? ((1 - stats.failed_logins_today / Math.max(stats.total_logs_today, 1)) * 100).toFixed(1) : '100.0') : '--'}
                                    <span className="text-xl text-primary">%</span>
                                </p>
                                <p className="text-xs text-on-surface-variant mt-2">
                                    Berdasarkan {stats ? stats.total_logs_today.toLocaleString() : '...'} audit trails hari ini
                                </p>
                            </div>
                            <div className="absolute -right-8 -bottom-8 opacity-10">
                                <span className="material-symbols-outlined text-[120px]">verified_user</span>
                            </div>
                        </div>
                        <div className="flex-1 bg-gradient-to-br from-blue-700 to-primary p-6 rounded-3xl text-white">
                            <span className="material-symbols-outlined text-white/50 mb-2">storage</span>
                            <h4 className="text-sm font-medium text-white/80">Total Log Entries</h4>
                            <p className="text-3xl font-black mt-2 font-headline">{total.toLocaleString()}</p>
                            <div className="w-full bg-white/20 h-1.5 rounded-full mt-4">
                                <div className="bg-white h-full rounded-full transition-all" style={{ width: `${Math.min((total / 10000) * 100, 100)}%` }}></div>
                            </div>
                            <p className="text-[10px] text-white/60 mt-2">Kapasitas: {total.toLocaleString()} / 10,000 entries</p>
                        </div>
                    </div>
                </section>

                {/* Detailed Activity Logs Table */}
                <section className="bg-surface-container-lowest rounded-3xl overflow-hidden">
                    <div className="p-6 border-b border-surface-container flex justify-between items-center bg-surface-container-lowest">
                        <h3 className="font-bold text-lg font-headline">Log Aktivitas Real-time</h3>
                        <div className="flex gap-4 items-center">
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-error"></span>
                                <span className="text-xs font-medium">Deletions</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-yellow-400"></span>
                                <span className="text-xs font-medium">Updates</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                                <span className="text-xs font-medium">Logins</span>
                            </div>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-surface text-on-surface-variant text-[11px] uppercase tracking-wider font-bold">
                                    <th className="px-6 py-4">Waktu & Tanggal</th>
                                    <th className="px-6 py-4">Aksi</th>
                                    <th className="px-6 py-4">Pengguna (Role)</th>
                                    <th className="px-6 py-4">Modul / Resource</th>
                                    <th className="px-6 py-4">Status & IP</th>
                                    <th className="px-6 py-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-surface-container">
                                {loading && (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center text-on-surface-variant">
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                                                <span className="text-sm font-medium">Memuat data audit...</span>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                                {!loading && logs.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center text-on-surface-variant">
                                            <div className="flex flex-col items-center gap-3">
                                                <span className="material-symbols-outlined text-4xl text-outline-variant">inbox</span>
                                                <p className="text-sm font-medium">Belum ada data audit log.</p>
                                                <button onClick={handleSeed} className="text-primary font-bold text-sm hover:underline">Klik untuk seed data demo</button>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                                {!loading && logs.map((log) => {
                                    const { time, date } = formatTime(log.timestamp);
                                    return (
                                        <tr key={log.id} className="hover:bg-surface-container-low transition-colors group">
                                            <td className="px-6 py-4">
                                                <p className="text-sm font-bold">{time}</p>
                                                <p className="text-[10px] text-on-surface-variant">{date}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-2.5 h-2.5 rounded-full ${getActionColor(log.action)} ${getActionGlow(log.action)}`}></div>
                                                    <span className="text-sm font-semibold">{getActionLabel(log.action)}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-primary font-bold text-xs">
                                                        {getInitials(log.fullname)}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold">{log.fullname || log.username}</p>
                                                        <p className="text-[10px] text-on-surface-variant">{log.role}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-sm font-medium">{log.module} / {log.resource}</p>
                                                {log.detail && <p className="text-[10px] text-error font-medium">{log.detail}</p>}
                                            </td>
                                            <td className="px-6 py-4">
                                                {getStatusBadge(log.status)}
                                                <p className="text-[10px] text-on-surface-variant mt-1">{log.ip_address}</p>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button 
                                                        onClick={() => openDetailModal(log)}
                                                        className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-lg transition-all"
                                                        title="Lihat detail"
                                                    >
                                                        <span className="material-symbols-outlined text-lg">visibility</span>
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDeleteClick(log.id)}
                                                        className="p-2 text-on-surface-variant hover:text-error hover:bg-error/10 rounded-lg transition-all"
                                                        title="Hapus log"
                                                    >
                                                        <span className="material-symbols-outlined text-lg">delete</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Footer */}
                    <div className="p-6 bg-surface-container-lowest border-t border-surface-container flex justify-between items-center">
                        <p className="text-xs text-on-surface-variant">
                            Menampilkan <b>{total > 0 ? Math.min((page - 1) * perPage + 1, total) : 0}-{Math.min(page * perPage, total)}</b> dari <b>{total.toLocaleString()}</b> log aktivitas
                        </p>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page <= 1}
                                className="w-8 h-8 flex items-center justify-center border border-outline-variant/30 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors disabled:opacity-30"
                            >
                                <span className="material-symbols-outlined text-sm">chevron_left</span>
                            </button>
                            {getPaginationRange().map((p, idx) => (
                                p === '...' ? (
                                    <span key={`dot-${idx}`} className="w-8 h-8 flex items-center justify-center text-xs text-on-surface-variant">...</span>
                                ) : (
                                    <button 
                                        key={p}
                                        onClick={() => setPage(p)}
                                        className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-bold transition-colors
                                            ${page === p ? 'bg-primary text-white' : 'hover:bg-surface-container'}
                                        `}
                                    >
                                        {p}
                                    </button>
                                )
                            ))}
                            <button 
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page >= totalPages}
                                className="w-8 h-8 flex items-center justify-center border border-outline-variant/30 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors disabled:opacity-30"
                            >
                                <span className="material-symbols-outlined text-sm">chevron_right</span>
                            </button>
                        </div>
                    </div>
                </section>

                {/* Threat Intelligence / Quick Stats */}
                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pb-8">
                    <div className="bg-surface-container-lowest p-5 rounded-2xl border-l-4 border-error">
                        <p className="text-[10px] font-bold text-error uppercase tracking-widest">Kritikal</p>
                        <h5 className="text-xl font-black mt-1 font-headline">{stats ? stats.deletions_after_hours : '--'}</h5>
                        <p className="text-xs text-on-surface-variant">Deletions luar jam kerja</p>
                    </div>
                    <div className="bg-surface-container-lowest p-5 rounded-2xl border-l-4 border-primary">
                        <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Geo-Fencing</p>
                        <h5 className="text-xl font-black mt-1 font-headline">100%</h5>
                        <p className="text-xs text-on-surface-variant">Akses dari IP lokal RS</p>
                    </div>
                    <div className="bg-surface-container-lowest p-5 rounded-2xl border-l-4 border-yellow-400">
                        <p className="text-[10px] font-bold text-yellow-600 uppercase tracking-widest">Log Hari Ini</p>
                        <h5 className="text-xl font-black mt-1 font-headline">{stats ? stats.total_logs_today : '--'}</h5>
                        <p className="text-xs text-on-surface-variant">Total aktivitas tercatat</p>
                    </div>
                    <div className="bg-surface-container-lowest p-5 rounded-2xl border-l-4 border-emerald-500">
                        <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">User Aktif</p>
                        <h5 className="text-xl font-black mt-1 font-headline">{stats ? stats.active_users : '--'}</h5>
                        <p className="text-xs text-on-surface-variant">User unik hari ini</p>
                    </div>
                </section>
            </main>

            {/* ==================== MODALS ==================== */}

            {/* Detail Modal */}
            {showDetailModal && selectedLog && (
                <div 
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-[fadeIn_150ms_ease-out]"
                    onClick={() => setShowDetailModal(false)}
                >
                    <div 
                        className="bg-surface-container-lowest rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-[slideUp_250ms_ease-out]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="p-6 border-b border-surface-container flex justify-between items-start">
                            <div>
                                <h3 className="text-xl font-bold font-headline">Detail Audit Log</h3>
                                <p className="text-xs text-on-surface-variant mt-1">ID: #{selectedLog.id}</p>
                            </div>
                            <button 
                                onClick={() => setShowDetailModal(false)}
                                className="p-2 hover:bg-surface-container rounded-xl transition-colors"
                            >
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-5">
                            {/* Action & Status row */}
                            <div className="flex items-center gap-4">
                                <span className={`px-3 py-1.5 rounded-xl text-xs font-bold ${getActionBgLight(selectedLog.action)}`}>
                                    {getActionLabel(selectedLog.action)}
                                </span>
                                {getStatusBadge(selectedLog.status)}
                            </div>

                            {/* User info */}
                            <div className="flex items-center gap-4 p-4 bg-surface-container rounded-2xl">
                                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                                    {getInitials(selectedLog.fullname)}
                                </div>
                                <div>
                                    <p className="font-bold text-sm">{selectedLog.fullname || selectedLog.username}</p>
                                    <p className="text-xs text-on-surface-variant">@{selectedLog.username} • {selectedLog.role}</p>
                                </div>
                            </div>

                            {/* Detail fields */}
                            <div className="grid grid-cols-2 gap-4">
                                <DetailField icon="schedule" label="Waktu" value={formatTime(selectedLog.timestamp).full} />
                                <DetailField icon="dns" label="Modul" value={selectedLog.module} />
                                <DetailField icon="description" label="Resource" value={selectedLog.resource} />
                                <DetailField icon="lan" label="IP Address" value={selectedLog.ip_address} />
                            </div>

                            {/* Detail/Note */}
                            {selectedLog.detail && (
                                <div className="p-4 bg-error/5 border border-error/20 rounded-2xl">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="material-symbols-outlined text-error text-sm">warning</span>
                                        <span className="text-xs font-bold text-error uppercase tracking-wider">Detail / Catatan</span>
                                    </div>
                                    <p className="text-sm text-on-surface">{selectedLog.detail}</p>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="p-6 border-t border-surface-container flex justify-between">
                            <button 
                                onClick={() => { handleDeleteClick(selectedLog.id); setShowDetailModal(false); }}
                                className="px-4 py-2.5 bg-error/10 text-error font-bold rounded-xl text-sm hover:bg-error/20 transition-colors flex items-center gap-2"
                            >
                                <span className="material-symbols-outlined text-base">delete</span>
                                Hapus Log
                            </button>
                            <button 
                                onClick={() => setShowDetailModal(false)}
                                className="px-6 py-2.5 bg-primary text-white font-bold rounded-xl text-sm"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div 
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[110] flex items-center justify-center p-4 animate-[fadeIn_150ms_ease-out]"
                    onClick={() => !deleting && setShowDeleteConfirm(false)}
                >
                    <div 
                        className="bg-surface-container-lowest rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-[slideUp_250ms_ease-out]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-6 text-center">
                            <div className="w-16 h-16 bg-error/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <span className="material-symbols-outlined text-error text-3xl">delete_forever</span>
                            </div>
                            <h3 className="text-lg font-bold font-headline">Hapus Audit Log?</h3>
                            <p className="text-sm text-on-surface-variant mt-2">
                                Anda akan menghapus log <b>#{deleteTargetId}</b>. Tindakan ini tidak dapat dibatalkan.
                            </p>
                        </div>
                        <div className="p-6 pt-0 flex gap-3">
                            <button 
                                onClick={() => setShowDeleteConfirm(false)}
                                disabled={deleting}
                                className="flex-1 px-4 py-2.5 bg-surface-container text-on-surface font-bold rounded-xl text-sm hover:bg-surface-container-high transition-colors disabled:opacity-50"
                            >
                                Batal
                            </button>
                            <button 
                                onClick={handleDeleteConfirm}
                                disabled={deleting}
                                className="flex-1 px-4 py-2.5 bg-error text-white font-bold rounded-xl text-sm hover:bg-error/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {deleting ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Menghapus...
                                    </>
                                ) : 'Ya, Hapus'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Clear All Confirmation Modal */}
            {showClearConfirm && (
                <div 
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[110] flex items-center justify-center p-4 animate-[fadeIn_150ms_ease-out]"
                    onClick={() => !clearing && setShowClearConfirm(false)}
                >
                    <div 
                        className="bg-surface-container-lowest rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-[slideUp_250ms_ease-out]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-6 text-center">
                            <div className="w-16 h-16 bg-error/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <span className="material-symbols-outlined text-error text-3xl">delete_sweep</span>
                            </div>
                            <h3 className="text-lg font-bold font-headline">Hapus Seluruh Audit Log?</h3>
                            <p className="text-sm text-on-surface-variant mt-2">
                                Anda akan menghapus <b>{total.toLocaleString()}</b> data audit log. Tindakan ini <b className="text-error">permanen</b> dan tidak dapat dibatalkan.
                            </p>
                        </div>
                        <div className="p-6 pt-0 flex gap-3">
                            <button 
                                onClick={() => setShowClearConfirm(false)}
                                disabled={clearing}
                                className="flex-1 px-4 py-2.5 bg-surface-container text-on-surface font-bold rounded-xl text-sm hover:bg-surface-container-high transition-colors disabled:opacity-50"
                            >
                                Batal
                            </button>
                            <button 
                                onClick={handleClearAll}
                                disabled={clearing}
                                className="flex-1 px-4 py-2.5 bg-error text-white font-bold rounded-xl text-sm hover:bg-error/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {clearing ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Menghapus...
                                    </>
                                ) : 'Ya, Hapus Semua'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Notification */}
            {toast && (
                <div className={`fixed bottom-8 right-8 z-[200] animate-[slideUp_300ms_ease-out] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl font-bold text-sm
                    ${toast.type === 'error' 
                        ? 'bg-error text-white shadow-error/30' 
                        : 'bg-emerald-600 text-white shadow-emerald-600/30'
                    }`}
                >
                    <span className="material-symbols-outlined text-base">
                        {toast.type === 'error' ? 'error' : 'check_circle'}
                    </span>
                    {toast.message}
                    <button onClick={() => setToast(null)} className="ml-2 hover:opacity-70 transition-opacity">
                        <span className="material-symbols-outlined text-sm">close</span>
                    </button>
                </div>
            )}

            {/* CSS Keyframes */}
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px) scale(0.97); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </div>
    );
};

// Reusable detail field component
const DetailField = ({ icon, label, value }) => (
    <div className="space-y-1">
        <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-on-surface-variant text-sm">{icon}</span>
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">{label}</span>
        </div>
        <p className="text-sm font-medium text-on-surface pl-6">{value || '-'}</p>
    </div>
);

export default AuditLogPage;
