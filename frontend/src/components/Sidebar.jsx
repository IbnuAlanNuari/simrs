import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const DASHBOARD_OPEN_KEY = 'sidebar.dashboardOpen';
const REGISTRATION_OPEN_KEY = 'sidebar.registrationOpen';

const readStoredOpenState = (key, fallback = false) => {
    try {
        const value = sessionStorage.getItem(key);
        if (value === null) return fallback;
        return value === '1';
    } catch {
        return fallback;
    }
};

const writeStoredOpenState = (dashboardOpen, registrationOpen) => {
    try {
        sessionStorage.setItem(DASHBOARD_OPEN_KEY, dashboardOpen ? '1' : '0');
        sessionStorage.setItem(REGISTRATION_OPEN_KEY, registrationOpen ? '1' : '0');
    } catch {
        // ignore storage failures
    }
};

const Sidebar = ({ collapsed, onToggleCollapse }) => {
    const navigate = useNavigate();
    const location = useLocation();
    let user = { fullname: 'Pengguna', username: '' };
    try {
        const raw = localStorage.getItem('user');
        if (raw) user = { ...user, ...JSON.parse(raw) };
    } catch {
        localStorage.removeItem('user');
    }

    const [dashboardOpen, setDashboardOpen] = useState(() => readStoredOpenState(DASHBOARD_OPEN_KEY, false));
    const [registrationOpen, setRegistrationOpen] = useState(() => readStoredOpenState(REGISTRATION_OPEN_KEY, false));

    const handleDashboardToggle = () => {
        if (collapsed) {
            if (onToggleCollapse) onToggleCollapse();
            setDashboardOpen(true);
            setRegistrationOpen(false);
            writeStoredOpenState(true, false);
            return;
        }

        const nextDashboard = !dashboardOpen;
        const nextRegistration = nextDashboard ? false : registrationOpen;
        setDashboardOpen(nextDashboard);
        setRegistrationOpen(nextRegistration);
        writeStoredOpenState(nextDashboard, nextRegistration);
    };

    const handleRegistrationToggle = () => {
        if (collapsed) {
            if (onToggleCollapse) onToggleCollapse();
            setRegistrationOpen(true);
            setDashboardOpen(false);
            writeStoredOpenState(false, true);
            return;
        }

        const nextRegistration = !registrationOpen;
        const nextDashboard = nextRegistration ? false : dashboardOpen;
        setRegistrationOpen(nextRegistration);
        setDashboardOpen(nextDashboard);
        writeStoredOpenState(nextDashboard, nextRegistration);
    };

    const navigateFromDashboard = (path) => {
        if (path === '#') return;
        setDashboardOpen(true);
        writeStoredOpenState(true, registrationOpen);
        navigate(path);
    };

    const navigateFromRegistration = (path) => {
        if (path === '#') return;
        setRegistrationOpen(true);
        writeStoredOpenState(dashboardOpen, true);
        navigate(path);
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        try {
            sessionStorage.removeItem(DASHBOARD_OPEN_KEY);
            sessionStorage.removeItem(REGISTRATION_OPEN_KEY);
        } catch {
            // ignore storage failures
        }
        navigate('/login');
    };

    const dashboardChildren = [
        { icon: 'history', label: 'Log Aktivitas & Audit', path: '/audit-logs' },
        { icon: 'manage_accounts', label: 'Manajemen Pengguna', path: '/user-management' },
        { icon: 'settings_applications', label: 'Konfigurasi Sistem', path: '#' },
        { icon: 'campaign', label: 'Pusat Pemberitahuan', path: '#' },
        { icon: 'monitor_heart', label: 'Pemantauan Server', path: '#' },
    ];

    const registrationChildren = [
        { icon: 'local_hospital', label: 'Rawat Jalan', path: '/rawat-jalan' },
    ];

    const isChildActive = dashboardChildren.some(c => c.path === location.pathname);
    const isRegistrationActive = registrationChildren.some(c => c.path === location.pathname);

    return (
        <aside className={`fixed left-0 top-0 h-full flex flex-col bg-slate-50 dark:bg-slate-900 z-50 transition-all duration-300 ease-in-out ${collapsed ? 'w-[72px]' : 'w-72'}`}>
            {/* Toggle Button */}
            <button
                onClick={onToggleCollapse}
                className="absolute -right-3 top-20 w-6 h-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-center shadow-md hover:bg-blue-50 hover:border-blue-300 transition-colors z-50"
            >
                <span className="material-symbols-outlined text-xs text-slate-500">
                    {collapsed ? 'chevron_right' : 'chevron_left'}
                </span>
            </button>

            {/* Branding */}
            <div className={`px-4 pt-5 pb-6 ${collapsed ? 'flex justify-center' : ''}`}>
                {collapsed ? (
                    <div className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center">
                        <span className="material-symbols-outlined text-white text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>medical_services</span>
                    </div>
                ) : (
                    <div className="px-2">
                        <h2 className="text-xl font-bold text-blue-700 dark:text-blue-400 font-headline">SIMRS</h2>
                        <p className="text-xs text-on-surface-variant font-medium">Clinical Sanctuary</p>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 space-y-1 overflow-y-auto overflow-x-hidden no-scrollbar">
                {/* Dashboard Dropdown */}
                <button
                    onClick={handleDashboardToggle}
                    className={`flex items-center w-full rounded-xl transition-all duration-200 active:scale-[0.98]
                        ${collapsed ? 'justify-center px-0 py-3' : 'justify-between px-4 py-3'}
                        ${isChildActive
                            ? 'bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-300'
                            : 'text-slate-500 dark:text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800'
                        }
                    `}
                    title={collapsed ? 'Dashboard' : ''}
                >
                    <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined">dashboard</span>
                        {!collapsed && <span className="font-semibold text-sm">Dashboard</span>}
                    </div>
                    {!collapsed && (
                        <span className={`material-symbols-outlined text-sm transition-transform duration-200 ${dashboardOpen ? 'rotate-180' : ''}`}>
                            expand_more
                        </span>
                    )}
                </button>

                {/* Dashboard Children */}
                {!collapsed && (
                    <div className={`overflow-hidden transition-all duration-300 ease-in-out ${dashboardOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                        <div className="ml-4 pl-4 border-l-2 border-slate-200 dark:border-slate-700 space-y-0.5 py-1">
                            {dashboardChildren.map((item) => {
                                const isActive = location.pathname === item.path;
                                return (
                                    <button
                                        key={item.label}
                                        onClick={() => navigateFromDashboard(item.path)}
                                        className={`flex items-center gap-3 px-3 py-2.5 w-full text-left rounded-lg transition-all duration-150
                                            ${isActive
                                                ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-bold shadow-sm'
                                                : 'text-slate-500 dark:text-slate-400 hover:text-blue-600 hover:bg-white/60 dark:hover:bg-slate-800/60'
                                            }
                                            ${item.path === '#' ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                                        `}
                                    >
                                        <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                                        <span className="text-sm font-medium truncate">{item.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Registration Dropdown (Outside Dashboard) */}
                <button
                    onClick={handleRegistrationToggle}
                    className={`flex items-center w-full rounded-xl transition-all duration-200 active:scale-[0.98]
                        ${collapsed ? 'justify-center px-0 py-3' : 'justify-between px-4 py-3'}
                        ${isRegistrationActive
                            ? 'bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-300'
                            : 'text-slate-500 dark:text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800'
                        }
                    `}
                    title={collapsed ? 'Pendaftaran' : ''}
                >
                    <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined">assignment</span>
                        {!collapsed && <span className="font-semibold text-sm">Pendaftaran</span>}
                    </div>
                    {!collapsed && (
                        <span className={`material-symbols-outlined text-sm transition-transform duration-200 ${registrationOpen ? 'rotate-180' : ''}`}>
                            expand_more
                        </span>
                    )}
                </button>

                {!collapsed && (
                    <div className={`overflow-hidden transition-all duration-300 ease-in-out ${registrationOpen ? 'max-h-[200px] opacity-100' : 'max-h-0 opacity-0'}`}>
                        <div className="ml-4 pl-4 border-l-2 border-slate-200 dark:border-slate-700 space-y-0.5 py-1">
                            {registrationChildren.map((item) => {
                                const isActive = location.pathname === item.path;
                                return (
                                    <button
                                        key={item.label}
                                        onClick={() => navigateFromRegistration(item.path)}
                                        className={`flex items-center gap-3 px-3 py-2.5 w-full text-left rounded-lg transition-all duration-150
                                            ${isActive
                                                ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-bold shadow-sm'
                                                : 'text-slate-500 dark:text-slate-400 hover:text-blue-600 hover:bg-white/60 dark:hover:bg-slate-800/60'
                                            }
                                            ${item.path === '#' ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                                        `}
                                    >
                                        <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                                        <span className="text-sm font-medium truncate">{item.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

            </nav>

            {/* User Footer */}
            <div className={`mt-auto border-t border-slate-200 dark:border-slate-800 pt-4 pb-4 ${collapsed ? 'px-2' : 'px-4'}`}>
                {collapsed ? (
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                            <span className="material-symbols-outlined text-[20px]">account_circle</span>
                        </div>
                        <button
                            onClick={handleLogout}
                            title="Logout"
                            className="w-10 h-10 flex items-center justify-center bg-error/10 hover:bg-error/20 text-error rounded-xl transition-colors"
                        >
                            <span className="material-symbols-outlined text-sm">logout</span>
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="flex items-center gap-3 mb-4 px-2">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                <span className="material-symbols-outlined">account_circle</span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user.fullname}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Administrator</p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center justify-center gap-2 w-full py-2.5 bg-error/10 hover:bg-error/20 text-error rounded-xl transition-colors font-bold text-sm"
                        >
                            <span className="material-symbols-outlined text-sm">logout</span>
                            Logout
                        </button>
                    </>
                )}
            </div>
        </aside>
    );
};

export default Sidebar;
