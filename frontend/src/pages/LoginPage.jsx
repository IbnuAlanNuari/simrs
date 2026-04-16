import React, { useState, useEffect } from 'react';
import { login } from '../services/authService';
import { useNavigate } from 'react-router-dom';
import '../styles/login-page.css';

const LoginPage = () => {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    useEffect(() => {
        try {
            const existing = localStorage.getItem('user');
            if (existing) {
                const u = JSON.parse(existing);
                if (u?.username) {
                    navigate('/audit-logs', { replace: true });
                    return;
                }
            }
        } catch {
            localStorage.removeItem('user');
        }
        const savedUsername = localStorage.getItem('savedUsername');
        if (savedUsername) {
            setUsername(savedUsername);
            setRememberMe(true);
        }
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const data = await login(username, password);
            if (!data?.user?.username) {
                setError('Login gagal: respons server tidak berisi data pengguna.');
                return;
            }
            const who = data.user.fullname || data.user.username || 'Pengguna';
            setSuccess(`Selamat datang, ${who}!`);

            localStorage.setItem('user', JSON.stringify(data.user));

            if (rememberMe) {
                localStorage.setItem('savedUsername', username);
            } else {
                localStorage.removeItem('savedUsername');
            }
            
            setTimeout(() => {
                navigate('/audit-logs');
            }, 1000);
        } catch (err) {
            setError(err?.message || err?.detail || 'Username atau password salah.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex min-h-screen w-full bg-surface text-on-surface antialiased overflow-hidden font-body">
            {/* Split-Screen Left: The Anchor Section */}
            <section className="hidden md:flex w-[35%] lg:w-[30%] bg-blue-700 dark:bg-blue-900 flex-col justify-between items-start p-12 text-white relative">
                <div className="w-full text-left">
                    <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-4xl icon-fill" data-icon="medical_services">medical_services</span>
                        <h1 className="text-3xl font-extrabold tracking-tight font-headline">SIMRS</h1>
                    </div>
                    <p className="mt-4 text-blue-100 font-medium opacity-80 leading-relaxed max-w-xs">
                        Clinical Sanctuary: Kelola layanan kesehatan dengan presisi dan empati dalam satu genggaman.
                    </p>
                </div>
                <div className="flex-1 flex items-center justify-center w-full">
                    <div className="relative w-full aspect-square max-w-sm">
                        {/* Stylized Medical Illustration Mock */}
                        <div className="absolute inset-0 bg-white/5 rounded-full blur-3xl"></div>
                        <img 
                            alt="Healthcare Professional Illustration" 
                            className="relative z-10 w-full h-full object-contain mix-blend-screen drop-shadow-2xl" 
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBjJTzhEjY3kRLbx2RPgxacZ4ppbetjwLC652_5G-IA5m-56Zwsk1WYcLe1uKiAVIToOvksAJT5OFCaxSkL3IzdG0u37Bn6IIddpMekmouOTM-iccBScUkbvtUOwgYEIG0zVrTOqVgtHe9Iq7DSM0ZLuFJIK_EMKXdrtlwl0zw95utxvzIMdtoAykNWMOtBlxiYfDawEoeebQXV4N2XgoFBsVPQYAo7TlDQMEj5xGg_jwO1dorXNv8gKoMw0YKzvHPBbymePGrk0FI"
                        />
                    </div>
                </div>
                <div className="w-full text-left">
                    <p className="text-sm font-label text-blue-200/60 uppercase tracking-widest">Digital Health Ecosystem v2.0</p>
                </div>
            </section>

            {/* Split-Screen Right: The Interaction Zone */}
            <section className="flex-1 bg-surface flex flex-col justify-center items-center p-8 md:p-16">
                {/* Mobile Brand Logo */}
                <div className="md:hidden flex items-center gap-2 mb-12">
                    <span className="material-symbols-outlined text-primary text-3xl icon-fill" data-icon="medical_services">medical_services</span>
                    <span className="text-2xl font-black text-primary tracking-tight font-headline">SIMRS</span>
                </div>
                
                <div className="w-full max-w-[420px] space-y-10 z-10">
                    <header className="text-center md:text-left space-y-2">
                        <h2 className="text-4xl font-extrabold text-on-surface tracking-tight font-headline">Masuk ke SIMRS</h2>
                        <p className="text-on-surface-variant font-medium">Silakan lengkapi data untuk memulai sesi kerja Anda.</p>
                    </header>

                    {error && (
                        <div className="flex items-center space-x-3 bg-error-container/20 border border-error text-error px-4 py-3 rounded-xl mb-6 text-sm font-medium">
                            <span>{error}</span>
                        </div>
                    )}

                    {success && (
                        <div className="flex items-center space-x-3 bg-green-50 border border-green-500 text-green-700 px-4 py-3 rounded-xl mb-6 text-sm font-medium">
                            <span>{success}</span>
                        </div>
                    )}

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {/* Username Field */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-on-surface px-1 block font-label" htmlFor="username">Username</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <span className="material-symbols-outlined text-outline-variant text-xl group-focus-within:text-primary transition-colors" data-icon="person">person</span>
                                </div>
                                <input 
                                    className="block w-full pl-12 pr-4 py-4 bg-surface-container-highest border-0 rounded-xl text-on-surface placeholder:text-outline-variant focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all font-body" 
                                    id="username" 
                                    name="username" 
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Masukkan NIP atau Username" 
                                    type="text"
                                    required
                                />
                            </div>
                        </div>

                        {/* Password Field */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-on-surface px-1 block font-label" htmlFor="password">Kata Sandi</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <span className="material-symbols-outlined text-outline-variant text-xl group-focus-within:text-primary transition-colors" data-icon="lock">lock</span>
                                </div>
                                <input 
                                    className="block w-full pl-12 pr-12 py-4 bg-surface-container-highest border-0 rounded-xl text-on-surface placeholder:text-outline-variant focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all font-body" 
                                    id="password" 
                                    name="password" 
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Masukkan kata sandi" 
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                />
                                <button 
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-outline-variant hover:text-primary transition-colors" 
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    <span className="material-symbols-outlined text-xl" data-icon={showPassword ? "visibility_off" : "visibility"}>
                                        {showPassword ? "visibility_off" : "visibility"}
                                    </span>
                                </button>
                            </div>
                        </div>

                        {/* Options Row */}
                        <div className="flex items-center justify-between px-1">
                            <label className="flex items-center cursor-pointer group">
                                <div className="relative flex items-center">
                                    <input 
                                        className="peer h-5 w-5 rounded border-outline-variant text-primary focus:ring-primary/20 transition-all cursor-pointer" 
                                        type="checkbox" 
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                    />
                                </div>
                                <span className="ml-3 text-sm font-semibold text-on-surface-variant group-hover:text-on-surface transition-colors font-label">Ingat Saya</span>
                            </label>
                            <button 
                                type="button"
                                onClick={() => navigate('/reset-password', { state: { username } })}
                                className="text-sm font-bold text-primary hover:text-primary-dim transition-colors font-label"
                            >
                                Lupa Kata Sandi?
                            </button>
                        </div>

                        {/* Action Button */}
                        <button 
                            className={`w-full bg-gradient-to-br from-primary to-primary-container text-on-primary py-4 px-6 rounded-xl font-bold font-label text-lg shadow-lg shadow-primary/10 hover:shadow-primary/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`} 
                            type="submit"
                            disabled={loading}
                        >
                            <span>{loading ? 'Memproses...' : 'Masuk'}</span>
                            {!loading && <span className="material-symbols-outlined text-xl" data-icon="arrow_forward">arrow_forward</span>}
                        </button>
                    </form>

                    {/* Footer/Secondary Action */}
                    <footer className="pt-8 text-center border-t border-outline-variant/10">
                        <p className="text-sm text-on-surface-variant font-body">
                            Kesulitan masuk? <a className="text-primary font-bold hover:underline" href="#">Hubungi Tim IT</a>
                        </p>
                    </footer>
                </div>
            </section>

            {/* Background Pattern Decoration */}
            <div className="fixed top-0 right-0 w-64 h-64 opacity-[0.03] pointer-events-none z-0">
                <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                    <path d="M44.7,-76.4C58.2,-69.2,69.7,-57.4,77.3,-43.8C84.8,-30.2,88.4,-15.1,88.7,0.2C89,15.5,86,30.9,78.8,45.1C71.7,59.3,60.3,72.2,46.3,78.9C32.3,85.6,15.7,86.2,0,86.2C-15.7,86.2,-31.3,85.6,-45.3,78.9C-59.2,72.2,-71.4,59.3,-79.1,44.6C-86.8,29.9,-90,14.9,-88.4,0.9C-86.8,-13.1,-80.4,-26.2,-72,-38.7C-63.6,-51.2,-53.2,-63.1,-40.5,-70.7C-27.7,-78.3,-12.7,-81.6,1.4,-84.1C15.6,-86.6,31.1,-83.5,44.7,-76.4Z" fill="#0253CD" transform="translate(100 100)"></path>
                </svg>
            </div>
        </main>
    );
};

export default LoginPage;
