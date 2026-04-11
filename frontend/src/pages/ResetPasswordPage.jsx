import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // This will store username if passed from the login page
  const username = location.state?.username || '';
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Kata sandi dan konfirmasi tidak cocok.');
      return;
    }
    if (password.length < 8) {
      setError('Kata sandi harus minimal 8 karakter.');
      return;
    }

    // Mock API Reset Password Call
    setSuccess(true);
    setTimeout(() => {
      navigate('/login');
    }, 2000);
  };

  return (
    <main className="flex min-h-screen w-full bg-surface text-on-surface antialiased overflow-hidden font-body">
      {/* Split-Screen Left: The Anchor Section (Same as Login) */}
      <section className="hidden md:flex w-[35%] lg:w-[30%] bg-blue-700 dark:bg-blue-900 flex-col justify-between items-start p-12 text-white relative">
          <div className="w-full text-left">
              <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-4xl" data-icon="medical_services" style={{ fontVariationSettings: "'FILL' 1" }}>medical_services</span>
                  <h1 className="text-3xl font-extrabold tracking-tight font-headline">SIMRS</h1>
              </div>
              <p className="mt-4 text-blue-100 font-medium opacity-80 leading-relaxed max-w-xs">
                  Clinical Sanctuary: Kelola layanan kesehatan dengan presisi dan empati dalam satu genggaman.
              </p>
          </div>
          <div className="flex-1 flex items-center justify-center w-full">
              <div className="relative w-full aspect-square max-w-sm">
                  <div className="absolute inset-0 bg-white/5 rounded-full blur-3xl"></div>
                  <img 
                      alt="Healthcare Professional Illustration" 
                      className="relative z-10 w-full h-full object-contain mix-blend-screen drop-shadow-2xl" 
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDkzIwaMkUNE3h6BPEzQSFWcJJPqUpRWTts8aFrs-UfL9DvWmgin7KEZncBLxmRaCsS9iqTZSEK3TxuKmHJXsT2RdrSrFFj6o2UgnMHD0mzuL5W7JEXE1MoS2_vSQzw3qrr0mzzhpl7btJGzyjdiplnK4pSPj4xZX2Lls-DsFS2Bx45jzJPiZLQiwNnO0tSPsDh7Op4SlUmsC1YOTu1TojMXOvHauRl1-L-sHXpFKzus_kxnp6npnVvbyfv3TI_wYS-NrdD0-7s7dc"
                  />
              </div>
          </div>
          <div className="w-full text-left">
              <p className="text-sm font-label text-blue-200/60 uppercase tracking-widest">Digital Health Ecosystem v2.0</p>
          </div>
      </section>

      {/* Split-Screen Right: The Interaction Zone */}
      <section className="flex-1 bg-surface flex flex-col justify-center items-center p-8 md:p-16">
        <div className="w-full max-w-[420px] space-y-10 z-10">
          
          <div className="flex md:hidden items-center justify-center space-x-3 mb-12">
            <span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>medical_services</span>
            <span className="font-headline font-extrabold text-2xl text-primary tracking-tight">SIMRS</span>
          </div>
          
          <header className="text-center md:text-left space-y-2">
            <h2 className="text-4xl font-extrabold text-on-surface tracking-tight font-headline">Atur Ulang Sandi</h2>
            <p className="text-on-surface-variant font-medium">Silakan masukkan kata sandi baru Anda untuk mengamankan akun.</p>
            {username && (
              <p className="text-sm font-semibold text-primary mt-2">Akun: {username}</p>
            )}
          </header>

          {error && (
            <div className="flex items-center space-x-3 bg-error-container/20 border border-error text-error px-4 py-3 rounded-xl text-sm font-medium">
                <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-center space-x-3 bg-green-50 border border-green-500 text-green-700 px-4 py-3 rounded-xl text-sm font-medium">
                <span>Kata sandi berhasil diubah! Mengalihkan...</span>
            </div>
          )}
          
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-bold text-on-surface px-1 block font-label" htmlFor="password">Kata Sandi Baru</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-outline-variant text-xl group-focus-within:text-primary transition-colors">lock</span>
                </div>
                <input 
                  className="block w-full pl-12 pr-12 py-4 bg-surface-container-highest border-0 rounded-xl text-on-surface placeholder:text-outline-variant focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all font-body" 
                  id="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi baru" 
                  type={showPassword ? "text" : "password"} 
                  required
                />
                <button 
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-outline-variant hover:text-primary transition-colors" 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <span className="material-symbols-outlined text-xl">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-on-surface px-1 block font-label" htmlFor="confirm-password">Konfirmasi Kata Sandi Baru</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-outline-variant text-xl group-focus-within:text-primary transition-colors">lock_reset</span>
                </div>
                <input 
                  className="block w-full pl-12 pr-12 py-4 bg-surface-container-highest border-0 rounded-xl text-on-surface placeholder:text-outline-variant focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all font-body" 
                  id="confirm-password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi kata sandi baru" 
                  type={showConfirmPassword ? "text" : "password"} 
                  required
                />
                <button 
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-outline-variant hover:text-primary transition-colors" 
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <span className="material-symbols-outlined text-xl">
                    {showConfirmPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2 mt-4 px-1">
              <div className="flex items-center space-x-2">
                <span className={`material-symbols-outlined text-sm ${password.length >= 8 ? 'text-green-500' : 'text-tertiary-dim'}`} style={{ fontVariationSettings: '"FILL" 1' }}>check_circle</span>
                <span className="text-xs text-on-surface-variant font-label">Min. 8 Karakter</span>
              </div>
              <div className="flex items-center space-x-2 opacity-50">
                <span className={`material-symbols-outlined text-sm ${/[A-Z]/.test(password) && /[0-9]/.test(password) ? 'text-green-500 opacity-100' : 'text-outline-variant'}`}>
                  {/[A-Z]/.test(password) && /[0-9]/.test(password) ? 'check_circle' : 'radio_button_unchecked'}
                </span>
                <span className="text-xs text-on-surface-variant font-label">Huruf Besar & Angka</span>
              </div>
            </div>
            
            <button 
              className="w-full flex justify-center items-center py-4 px-6 gap-2 bg-gradient-to-r from-primary to-primary-container text-white font-headline font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all duration-200 mt-6" 
              type="submit"
            >
              <span>Simpan Kata Sandi</span>
            </button>
          </form>
          
          <div className="mt-12 text-center border-t border-outline-variant/10 pt-8">
            <button 
              className="inline-flex items-center space-x-2 text-primary font-bold hover:underline transition-transform group font-label" 
              onClick={() => navigate('/login')}
              type="button"
            >
              <span className="material-symbols-outlined text-sm group-hover:-translate-x-1 transition-transform">arrow_back</span>
              <span>Kembali ke Masuk</span>
            </button>
          </div>
          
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
}
