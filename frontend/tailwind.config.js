export default {
    content: [
        "./index.html",
        "./src/**/*.{js,jsx}"
    ],
    theme: {
        extend: {
            colors: {
                'dark-bg': '#0f1419',
                'dark-card': '#1a1f2e',
                'dark-border': '#2a3142',
                'threat-safe': '#10b981',
                'threat-low': '#6366f1',
                'threat-medium': '#f59e0b',
                'threat-high': '#ef4444',
            },
            animation: {
                'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'glow': 'glow 2s ease-in-out infinite',
            },
            keyframes: {
                glow: {
                    '0%, 100%': {
                        boxShadow: '0 0 10px rgba(239, 68, 68, 0.2)',
                    },
                    '50%': {
                        boxShadow: '0 0 20px rgba(239, 68, 68, 0.4)',
                    },
                }
            }
        }
    },
    plugins: []
}
