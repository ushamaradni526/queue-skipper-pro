import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { ArrowLeft, Loader2, Clock, ChefHat, CheckCircle, Bell } from 'lucide-react';
import { motion } from 'framer-motion';

interface Order {
  id: string;
  token_number: number;
  total_price: number;
  status: string;
  created_at: string;
}

const statusConfig: Record<string, { icon: React.ReactNode; class: string; label: string }> = {
  Pending: { icon: <Clock className="w-4 h-4" />, class: 'status-badge-pending', label: 'Pending' },
  Preparing: { icon: <ChefHat className="w-4 h-4" />, class: 'status-badge-preparing', label: 'Preparing' },
  Ready: { icon: <CheckCircle className="w-4 h-4" />, class: 'status-badge-ready', label: 'Ready' },
};

const OrderStatus = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [nowServing, setNowServing] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) setOrders(data as Order[]);
    setLoading(false);
  };

  const fetchNowServing = async () => {
    const { data } = await supabase.rpc('get_now_serving');
    if (data !== null) setNowServing(data as number);
  };

  useEffect(() => {
    fetchOrders();
    fetchNowServing();

    const channel = supabase
      .channel('order-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchOrders();
        fetchNowServing();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3">
        <div className="flex items-center gap-3 max-w-lg mx-auto">
          <button onClick={() => navigate('/customer')} className="p-2 rounded-xl bg-muted hover:bg-muted/80">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <h1 className="font-display font-bold text-lg text-foreground">My Orders</h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-4">
        {/* Now Serving Banner */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-primary/10 border border-primary/20 rounded-2xl p-4 mb-6 text-center"
        >
          <div className="flex items-center justify-center gap-2 mb-1">
            <Bell className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold text-primary">Now Serving</span>
          </div>
          <p className="text-4xl font-display font-bold text-primary">
            #{nowServing || '—'}
          </p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-4xl mb-2">📋</p>
            <p>No orders yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map(order => {
              const config = statusConfig[order.status] || statusConfig.Pending;
              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-card rounded-xl border border-border p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-xl text-foreground">
                        #{order.token_number}
                      </span>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${config.class}`}>
                        {config.icon}
                        {config.label}
                      </span>
                    </div>
                    <span className="font-display font-bold text-primary">₹{order.total_price}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date(order.created_at).toLocaleString()}
                  </p>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderStatus;
