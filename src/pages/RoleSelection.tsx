import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingBag, ChefHat, UtensilsCrossed } from 'lucide-react';

const RoleSelection = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mb-8 flex flex-col items-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mb-4">
          <UtensilsCrossed className="w-8 h-8 text-primary-foreground" />
        </div>
        <h1 className="text-2xl font-display font-bold text-foreground">Welcome!</h1>
        <p className="text-muted-foreground mt-1 text-sm">Choose how you want to continue</p>
      </motion.div>

      <div className="w-full max-w-sm space-y-4">
        <motion.button
          initial={{ x: -40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          onClick={() => navigate('/login?role=customer')}
          className="w-full p-5 rounded-2xl bg-card border border-border hover:border-primary/50 hover:shadow-lg transition-all flex items-center gap-4 group"
        >
          <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <ShoppingBag className="w-7 h-7 text-primary" />
          </div>
          <div className="text-left">
            <p className="font-display font-bold text-foreground text-lg">Customer</p>
            <p className="text-muted-foreground text-sm">Browse menu & place orders</p>
          </div>
        </motion.button>

        <motion.button
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.35 }}
          onClick={() => navigate('/login?role=manager')}
          className="w-full p-5 rounded-2xl bg-card border border-border hover:border-primary/50 hover:shadow-lg transition-all flex items-center gap-4 group"
        >
          <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
            <ChefHat className="w-7 h-7 text-accent" />
          </div>
          <div className="text-left">
            <p className="font-display font-bold text-foreground text-lg">Manager</p>
            <p className="text-muted-foreground text-sm">Manage orders & menu</p>
          </div>
        </motion.button>
      </div>
    </div>
  );
};

export default RoleSelection;
