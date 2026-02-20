import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UtensilsCrossed } from 'lucide-react';

const SplashScreen = () => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 500);
    const t2 = setTimeout(() => setPhase(2), 1500);
    const t3 = setTimeout(() => navigate('/role-select'), 2800);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-primary relative overflow-hidden">
      {/* Background circles */}
      <motion.div
        className="absolute w-96 h-96 rounded-full bg-primary-foreground/5"
        animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.1, 0.3] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      <motion.div
        className="absolute w-64 h-64 rounded-full bg-primary-foreground/10"
        animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 2.5, repeat: Infinity }}
      />

      {/* Logo */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: phase >= 0 ? 1 : 0, opacity: phase >= 0 ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="relative z-10 mb-6"
      >
        <div className="w-24 h-24 rounded-3xl bg-primary-foreground/20 flex items-center justify-center backdrop-blur-sm">
          <UtensilsCrossed className="w-12 h-12 text-primary-foreground" />
        </div>
      </motion.div>

      {/* Title */}
      <motion.h1
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: phase >= 1 ? 0 : 30, opacity: phase >= 1 ? 1 : 0 }}
        transition={{ duration: 0.6 }}
        className="text-3xl font-display font-bold text-primary-foreground relative z-10"
      >
        Queue Skipper
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: phase >= 2 ? 0 : 20, opacity: phase >= 2 ? 1 : 0 }}
        transition={{ duration: 0.5 }}
        className="text-primary-foreground/70 mt-2 text-sm font-medium relative z-10"
      >
        Skip the queue, not the meal
      </motion.p>
    </div>
  );
};

export default SplashScreen;
