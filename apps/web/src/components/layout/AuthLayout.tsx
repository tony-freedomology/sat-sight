import { Outlet, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-dark-950 flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Animated gradient background */}
        <div className="absolute inset-0 animated-gradient" />
        
        {/* Decorative elements */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-bitcoin-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-bitcoin-600/10 rounded-full blur-3xl" />
        
        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-16">
          <Link to="/" className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-bitcoin-500 rounded-xl flex items-center justify-center bitcoin-glow">
              <svg viewBox="0 0 24 24" className="w-7 h-7 text-white" fill="currentColor">
                <path d="M14.24 10.56C13.93 9.8 12.96 9.55 12.31 9.55H11.18L11.6 7.88H12.73C13.38 7.88 14.06 7.63 14.22 6.88C14.38 6.13 13.84 5.63 13.2 5.63H12.07L12.31 4.5H10.93L10.69 5.63H8.5L8.06 7.88H8.5C8.77 7.88 9 8.11 9 8.38L8.32 11.51C8.27 11.73 8.05 11.88 7.82 11.88H7.38L6.94 14.13H9.13L8.7 16.38H10.08L10.51 14.13H11.64C13.19 14.13 14.68 13.06 15 11.5C15.19 10.63 14.91 10.56 14.24 10.56ZM12.77 11.25C12.62 11.88 12 12.13 11.46 12.13H10.6L11 10.2H11.86C12.4 10.2 12.92 10.63 12.77 11.25Z"/>
              </svg>
            </div>
            <span className="text-2xl font-bold text-white">SatSight</span>
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
              Your financial life,<br />
              <span className="gradient-text">in Satoshis.</span>
            </h1>
            <p className="text-lg text-dark-300 max-w-md">
              Track your spending, manage budgets, and view your entire 
              financial world through a Bitcoin lens.
            </p>
          </motion.div>

          {/* Feature highlights */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-12 space-y-4"
          >
            {[
              'Connect all your bank accounts',
              'Real-time Sats conversion',
              'Beautiful spending insights',
              'Stack more sats',
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3 text-dark-300">
                <div className="w-5 h-5 rounded-full bg-bitcoin-500/20 flex items-center justify-center">
                  <svg className="w-3 h-3 text-bitcoin-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                {feature}
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Right side - Auth form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-10 h-10 bg-bitcoin-500 rounded-xl flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-6 h-6 text-white" fill="currentColor">
                <path d="M14.24 10.56C13.93 9.8 12.96 9.55 12.31 9.55H11.18L11.6 7.88H12.73C13.38 7.88 14.06 7.63 14.22 6.88C14.38 6.13 13.84 5.63 13.2 5.63H12.07L12.31 4.5H10.93L10.69 5.63H8.5L8.06 7.88H8.5C8.77 7.88 9 8.11 9 8.38L8.32 11.51C8.27 11.73 8.05 11.88 7.82 11.88H7.38L6.94 14.13H9.13L8.7 16.38H10.08L10.51 14.13H11.64C13.19 14.13 14.68 13.06 15 11.5C15.19 10.63 14.91 10.56 14.24 10.56ZM12.77 11.25C12.62 11.88 12 12.13 11.46 12.13H10.6L11 10.2H11.86C12.4 10.2 12.92 10.63 12.77 11.25Z"/>
              </svg>
            </div>
            <span className="text-xl font-bold text-white">SatSight</span>
          </div>

          <Outlet />
        </motion.div>
      </div>
    </div>
  );
}

