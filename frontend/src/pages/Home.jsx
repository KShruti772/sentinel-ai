import { useNavigate } from 'react-router-dom';

const Home = () => {
    const navigate = useNavigate();

    const scrollToSection = (id) => {
        const element = document.getElementById(id);
        element?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
            {/* Navigation Bar */}
            <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="text-2xl font-bold bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">
                        SentinelAI
                    </div>
                    <div className="flex gap-8 items-center">
                        <button
                            onClick={() => scrollToSection('features')}
                            className="text-slate-300 hover:text-white transition-colors"
                        >
                            Features
                        </button>
                        <button
                            onClick={() => scrollToSection('how-it-works')}
                            className="text-slate-300 hover:text-white transition-colors"
                        >
                            How It Works
                        </button>
                        <button
                            onClick={() => scrollToSection('use-cases')}
                            className="text-slate-300 hover:text-white transition-colors"
                        >
                            Use Cases
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="min-h-screen flex items-center justify-center px-6 pt-20 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900">
                <div className="max-w-4xl mx-auto text-center animate-fade-in">
                    <div className="mb-6 inline-block">
                        <div className="text-6xl mb-4">🛡️</div>
                    </div>
                    <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight">
                        <span className="bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">
                            SentinelAI
                        </span>
                        <br />
                        Real-Time Surveillance Command Center
                    </h1>
                    <p className="text-xl md:text-2xl text-slate-300 mb-12 max-w-2xl mx-auto">
                        AI-powered system that detects threats instantly and alerts security teams in real time.
                        Proactive monitoring meets intelligent response.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16">
                        <button
                            onClick={() => navigate('/admin')}
                            className="rounded-2xl bg-gradient-to-r from-sky-600 to-blue-600 px-8 py-4 text-lg font-semibold text-white hover:from-sky-500 hover:to-blue-500 transition-all shadow-lg hover:shadow-sky-600/50"
                        >
                            Enter Admin Dashboard
                        </button>
                        <button
                            onClick={() => navigate('/staff')}
                            className="rounded-2xl border-2 border-sky-500 px-8 py-4 text-lg font-semibold text-sky-400 hover:bg-sky-500/10 transition-all"
                        >
                            Enter Staff Dashboard
                        </button>
                    </div>
                    <p className="text-slate-400">
                        Trusted by security teams worldwide for rapid threat detection and response
                    </p>
                </div>
            </section>

            {/* Problem Section */}
            <section className="py-20 px-6 bg-slate-900/50">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-4xl font-bold text-center mb-16">The Problem</h2>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="rounded-3xl bg-slate-800/50 border border-slate-700 p-8 hover:bg-slate-800/70 transition-colors">
                            <div className="text-4xl mb-4">📹</div>
                            <h3 className="text-xl font-semibold mb-4">Traditional CCTV is Passive</h3>
                            <p className="text-slate-300">
                                Cameras record footage but don't actively detect threats. Security teams review hours of content manually.
                            </p>
                        </div>
                        <div className="rounded-3xl bg-slate-800/50 border border-slate-700 p-8 hover:bg-slate-800/70 transition-colors">
                            <div className="text-4xl mb-4">⏱️</div>
                            <h3 className="text-xl font-semibold mb-4">No Real-Time Alerts</h3>
                            <p className="text-slate-300">
                                Security incidents often go unnoticed until it's too late. Response times are measured in hours, not seconds.
                            </p>
                        </div>
                        <div className="rounded-3xl bg-slate-800/50 border border-slate-700 p-8 hover:bg-slate-800/70 transition-colors">
                            <div className="text-4xl mb-4">⚠️</div>
                            <h3 className="text-xl font-semibold mb-4">Delayed Response = Higher Risk</h3>
                            <p className="text-slate-300">
                                Every minute counts during a security incident. Slow response means greater exposure to threats.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Solution Section */}
            <section className="py-20 px-6 bg-gradient-to-r from-sky-900/20 to-blue-900/20">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-4xl font-bold text-center mb-16">Our Solution</h2>
                    <div className="rounded-3xl bg-gradient-to-br from-slate-800 to-slate-900 border border-sky-500/30 p-12">
                        <div className="grid md:grid-cols-3 gap-12">
                            <div className="text-center">
                                <div className="text-5xl mb-4">🤖</div>
                                <h3 className="text-2xl font-semibold mb-4">AI-Powered Detection</h3>
                                <p className="text-slate-300">
                                    Advanced machine learning models analyze every frame in real time, identifying threats with precision.
                                </p>
                            </div>
                            <div className="text-center">
                                <div className="text-5xl mb-4">⚡</div>
                                <h3 className="text-2xl font-semibold mb-4">Instant Alerts</h3>
                                <p className="text-slate-300">
                                    WebSocket-powered notifications reach your security team instantly. No delays, no missed incidents.
                                </p>
                            </div>
                            <div className="text-center">
                                <div className="text-5xl mb-4">📊</div>
                                <h3 className="text-2xl font-semibold mb-4">Live Command Center</h3>
                                <p className="text-slate-300">
                                    Centralized dashboard for admins and staff to monitor, analyze, and respond to threats in real time.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-20 px-6 bg-slate-900/50">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-4xl font-bold text-center mb-16">Key Features</h2>
                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="rounded-3xl bg-slate-800/50 border border-slate-700 p-8 hover:border-sky-500/50 transition-colors">
                            <div className="flex items-start gap-4">
                                <div className="text-3xl">🎯</div>
                                <div>
                                    <h3 className="text-xl font-semibold mb-2">Real-Time Detection</h3>
                                    <p className="text-slate-300">
                                        Powered by YOLOv8 AI model. Detects threats, suspicious activity, and anomalies instantly as they happen.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-3xl bg-slate-800/50 border border-slate-700 p-8 hover:border-sky-500/50 transition-colors">
                            <div className="flex items-start gap-4">
                                <div className="text-3xl">📡</div>
                                <div>
                                    <h3 className="text-xl font-semibold mb-2">WebSocket Alerts</h3>
                                    <p className="text-slate-300">
                                        Push notifications delivered instantly to all connected devices. Real-time is actually real-time.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-3xl bg-slate-800/50 border border-slate-700 p-8 hover:border-sky-500/50 transition-colors">
                            <div className="flex items-start gap-4">
                                <div className="text-3xl">👥</div>
                                <div>
                                    <h3 className="text-xl font-semibold mb-2">Dual Dashboard Interface</h3>
                                    <p className="text-slate-300">
                                        Admin dashboard for oversight and analytics. Staff dashboard for rapid response and action management.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-3xl bg-slate-800/50 border border-slate-700 p-8 hover:border-sky-500/50 transition-colors">
                            <div className="flex items-start gap-4">
                                <div className="text-3xl">✅</div>
                                <div>
                                    <h3 className="text-xl font-semibold mb-2">Alert Resolution System</h3>
                                    <p className="text-slate-300">
                                        Staff can accept, ignore, or resolve alerts. Full audit trail and alert lifecycle management.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-3xl bg-slate-800/50 border border-slate-700 p-8 hover:border-sky-500/50 transition-colors">
                            <div className="flex items-start gap-4">
                                <div className="text-3xl">📊</div>
                                <div>
                                    <h3 className="text-xl font-semibold mb-2">Advanced Analytics</h3>
                                    <p className="text-slate-300">
                                        Real-time statistics, threat trends, zone-based monitoring, and predictive analytics for your security team.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-3xl bg-slate-800/50 border border-slate-700 p-8 hover:border-sky-500/50 transition-colors">
                            <div className="flex items-start gap-4">
                                <div className="text-3xl">🚀</div>
                                <div>
                                    <h3 className="text-xl font-semibold mb-2">Scalable Architecture</h3>
                                    <p className="text-slate-300">
                                        Built with FastAPI and React. Scales from single camera to enterprise-wide deployment.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section id="how-it-works" className="py-20 px-6 bg-gradient-to-r from-sky-900/20 to-blue-900/20">
                <div className="max-w-4xl mx-auto">
                    <h2 className="text-4xl font-bold text-center mb-16">How It Works</h2>
                    <div className="rounded-3xl bg-slate-800/50 border border-sky-500/30 p-12">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
                            <div className="flex flex-col items-center">
                                <div className="w-16 h-16 rounded-full bg-sky-600 flex items-center justify-center mb-4 text-2xl">
                                    📹
                                </div>
                                <p className="font-semibold">Camera Feed</p>
                            </div>
                            <div className="text-3xl text-sky-400 hidden md:block">→</div>
                            <div className="flex flex-col items-center">
                                <div className="w-16 h-16 rounded-full bg-sky-600 flex items-center justify-center mb-4 text-2xl">
                                    🤖
                                </div>
                                <p className="font-semibold">AI Detection</p>
                            </div>
                            <div className="text-3xl text-sky-400 hidden md:block">→</div>
                            <div className="flex flex-col items-center">
                                <div className="w-16 h-16 rounded-full bg-sky-600 flex items-center justify-center mb-4 text-2xl">
                                    🔍
                                </div>
                                <p className="font-semibold">Analysis</p>
                            </div>
                            <div className="text-3xl text-sky-400 hidden md:block">→</div>
                            <div className="flex flex-col items-center">
                                <div className="w-16 h-16 rounded-full bg-sky-600 flex items-center justify-center mb-4 text-2xl">
                                    ⚙️
                                </div>
                                <p className="font-semibold">Backend</p>
                            </div>
                        </div>
                        <div className="text-center text-xl text-slate-300 mb-8">
                            ↓
                        </div>
                        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                            <div className="flex flex-col items-center flex-1">
                                <div className="w-16 h-16 rounded-full bg-emerald-600 flex items-center justify-center mb-4 text-2xl">
                                    📊
                                </div>
                                <p className="font-semibold">Live Dashboard</p>
                            </div>
                            <div className="text-3xl text-emerald-400 hidden md:block">→</div>
                            <div className="flex flex-col items-center flex-1">
                                <div className="w-16 h-16 rounded-full bg-emerald-600 flex items-center justify-center mb-4 text-2xl">
                                    👥
                                </div>
                                <p className="font-semibold">Security Team</p>
                            </div>
                            <div className="text-3xl text-emerald-400 hidden md:block">→</div>
                            <div className="flex flex-col items-center flex-1">
                                <div className="w-16 h-16 rounded-full bg-emerald-600 flex items-center justify-center mb-4 text-2xl">
                                    ⚡
                                </div>
                                <p className="font-semibold">Rapid Response</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Use Cases Section */}
            <section id="use-cases" className="py-20 px-6 bg-slate-900/50">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-4xl font-bold text-center mb-16">Perfect For</h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="rounded-3xl bg-gradient-to-br from-sky-500/20 to-blue-500/20 border border-sky-500/30 p-8 text-center hover:border-sky-500 transition-colors">
                            <div className="text-4xl mb-4">🎓</div>
                            <h3 className="text-lg font-semibold mb-2">Universities & Campuses</h3>
                            <p className="text-sm text-slate-300">Secure student and faculty safety across sprawling campus grounds.</p>
                        </div>
                        <div className="rounded-3xl bg-gradient-to-br from-sky-500/20 to-blue-500/20 border border-sky-500/30 p-8 text-center hover:border-sky-500 transition-colors">
                            <div className="text-4xl mb-4">🏢</div>
                            <h3 className="text-lg font-semibold mb-2">Corporate Offices</h3>
                            <p className="text-sm text-slate-300">Protect sensitive areas, data centers, and executive floors.</p>
                        </div>
                        <div className="rounded-3xl bg-gradient-to-br from-sky-500/20 to-blue-500/20 border border-sky-500/30 p-8 text-center hover:border-sky-500 transition-colors">
                            <div className="text-4xl mb-4">🏬</div>
                            <h3 className="text-lg font-semibold mb-2">Public Spaces</h3>
                            <p className="text-sm text-slate-300">Monitor malls, parks, transit hubs, and crowded venues.</p>
                        </div>
                        <div className="rounded-3xl bg-gradient-to-br from-sky-500/20 to-blue-500/20 border border-sky-500/30 p-8 text-center hover:border-sky-500 transition-colors">
                            <div className="text-4xl mb-4">🌍</div>
                            <h3 className="text-lg font-semibold mb-2">Smart Cities</h3>
                            <p className="text-sm text-slate-300">Integrate across municipal infrastructure for citywide security.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-6 bg-gradient-to-r from-sky-900/40 to-blue-900/40">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-4xl font-bold mb-8">Ready to Get Started?</h2>
                    <p className="text-xl text-slate-300 mb-12">
                        Deploy SentinelAI in your facility and start detecting threats in real time.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-6 justify-center">
                        <button
                            onClick={() => navigate('/admin')}
                            className="rounded-2xl bg-gradient-to-r from-sky-600 to-blue-600 px-8 py-4 text-lg font-semibold text-white hover:from-sky-500 hover:to-blue-500 transition-all shadow-lg hover:shadow-sky-600/50"
                        >
                            Admin Dashboard
                        </button>
                        <button
                            onClick={() => navigate('/staff')}
                            className="rounded-2xl border-2 border-sky-500 px-8 py-4 text-lg font-semibold text-sky-400 hover:bg-sky-500/10 transition-all"
                        >
                            Staff Dashboard
                        </button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-800 py-12 px-6 bg-slate-950">
                <div className="max-w-6xl mx-auto">
                    <div className="grid md:grid-cols-3 gap-8 mb-8">
                        <div>
                            <div className="text-2xl font-bold bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent mb-2">
                                SentinelAI
                            </div>
                            <p className="text-slate-400">
                                Real-time AI surveillance for modern security
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Product</h4>
                            <ul className="space-y-2 text-slate-400">
                                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                                <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
                                <li><a href="#use-cases" className="hover:text-white transition-colors">Use Cases</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Dashboards</h4>
                            <ul className="space-y-2 text-slate-400">
                                <li><button onClick={() => navigate('/admin')} className="hover:text-white transition-colors">Admin</button></li>
                                <li><button onClick={() => navigate('/staff')} className="hover:text-white transition-colors">Staff</button></li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row justify-between items-center">
                        <p className="text-slate-400">© 2026 SentinelAI. All rights reserved.</p>
                        <p className="text-slate-400">Built with 🤖 AI & 🛡️ Security Excellence</p>
                    </div>
                </div>
            </footer>

            {/* CSS for fade-in animation */}
            <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }
      `}</style>
        </div>
    );
};

export default Home;
