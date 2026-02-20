import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { LogOut, UtensilsCrossed, Bell, Loader2, Clock, ChefHat, CheckCircle, Filter } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface Order {
  id: string;
  token_number: number;
  total_price: number;
  status: string;
  created_at: string;
  user_id: string;
}

const statusFlow = ['Pending', 'Preparing', 'Ready'];
const statusIcons: Record<string, React.ReactNode> = {
  Pending: <Clock className="w-4 h-4" />,
  Preparing: <ChefHat className="w-4 h-4" />,
  Ready: <CheckCircle className="w-4 h-4" />,
};

const ManagerDashboard = () => {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('All');
  const [nowServing, setNowServing] = useState(0);

  const fetchOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select('*')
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
      .channel('manager-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchOrders();
        fetchNowServing();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const updateStatus = async (orderId: string, currentStatus: string) => {
    const idx = statusFlow.indexOf(currentStatus);
    if (idx >= statusFlow.length - 1) return;
    const nextStatus = statusFlow[idx + 1];

    const { error } = await supabase
      .from('orders')
      .update({ status: nextStatus })
      .eq('id', orderId);

    if (error) {
      toast.error('Failed to update status');
    } else {
      toast.success(`Updated to ${nextStatus}`);
    }
  };

  const filtered = filter === 'All' ? orders : orders.filter(o => o.status === filter);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          <div>
            <h1 className="font-display font-bold text-lg text-foreground">Manager Dashboard</h1>
            <p className="text-xs text-muted-foreground">{orders.length} total orders</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/manager/menu')} className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors">
              <UtensilsCrossed className="w-5 h-5 text-foreground" />
            </button>
            <button onClick={handleSignOut} className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors">
              <LogOut className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-4">
        {/* Now Serving */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-accent/10 border border-accent/20 rounded-2xl p-4 mb-4 text-center"
        >
          <div className="flex items-center justify-center gap-2 mb-1">
            <Bell className="w-4 h-4 text-accent" />
            <span className="text-sm font-semibold text-accent">Now Serving</span>
          </div>
          <p className="text-4xl font-display font-bold text-accent">#{nowServing || '—'}</p>
        </motion.div>

        {/* Filters */}
        <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1">
          <Filter className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          {['All', ...statusFlow].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                filter === s
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {s} {s !== 'All' && `(${orders.filter(o => o.status === s).length})`}
            </button>
          ))}
        </div>

        {/* Orders */}
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(order => {
              const canAdvance = statusFlow.indexOf(order.status) < statusFlow.length - 1;
              const nextStatus = canAdvance ? statusFlow[statusFlow.indexOf(order.status) + 1] : null;
              return (
                <motion.div
                  key={order.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-card rounded-xl border border-border p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-display font-bold text-2xl text-foreground">#{order.token_number}</span>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        order.status === 'Pending' ? 'status-badge-pending' :
                        order.status === 'Preparing' ? 'status-badge-preparing' :
                        'status-badge-ready'
                      }`}>
                        {statusIcons[order.status]}
                        {order.status}
                      </span>
                    </div>
                    <span className="font-display font-bold text-primary">₹{order.total_price}</span>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                    {canAdvance && nextStatus && (
                      <Button
                        size="sm"
                        onClick={() => updateStatus(order.id, order.status)}
                        className="text-xs h-8"
                      >
                        → {nextStatus}
                      </Button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {filtered.length === 0 && !loading && (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-4xl mb-2">📋</p>
            <p>No orders found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagerDashboard;
