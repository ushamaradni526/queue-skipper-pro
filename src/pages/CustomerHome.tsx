import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import MenuCard from '@/components/MenuCard';
import { ShoppingCart, LogOut, ClipboardList, Loader2, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';

interface MenuItem {
  id: string;
  name: string;
  price: number;
  availability: boolean;
  image_url: string | null;
}

const CustomerHome = () => {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { items, addItem, updateQuantity, itemCount } = useCart();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchMenu = async () => {
      const { data } = await supabase
        .from('menu_items')
        .select('*')
        .order('name');
      if (data) setMenuItems(data as MenuItem[]);
      setLoading(false);
    };
    fetchMenu();

    const channel = supabase
      .channel('menu-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_items' }, () => {
        fetchMenu();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const filtered = menuItems.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const getCartQty = (id: string) => items.find(i => i.id === id)?.quantity || 0;

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div>
            <h1 className="font-display font-bold text-lg text-foreground">Menu</h1>
            <p className="text-xs text-muted-foreground">Browse & order food</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/customer/orders')} className="relative p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors">
              <ClipboardList className="w-5 h-5 text-foreground" />
            </button>
            <button onClick={handleSignOut} className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors">
              <LogOut className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-4">
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search menu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-card"
          />
        </div>

        {/* Menu Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map(item => (
              <MenuCard
                key={item.id}
                {...item}
                cartQuantity={getCartQty(item.id)}
                onAdd={() => addItem({ id: item.id, name: item.name, price: item.price, image_url: item.image_url })}
                onIncrease={() => updateQuantity(item.id, getCartQty(item.id) + 1)}
                onDecrease={() => updateQuantity(item.id, getCartQty(item.id) - 1)}
              />
            ))}
          </div>
        )}

        {filtered.length === 0 && !loading && (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-4xl mb-2">🍽️</p>
            <p>No items found</p>
          </div>
        )}
      </div>

      {/* Cart FAB */}
      {itemCount > 0 && (
        <motion.button
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          onClick={() => navigate('/customer/cart')}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-6 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 font-semibold hover:opacity-95 transition-opacity animate-pulse-glow z-30"
        >
          <ShoppingCart className="w-5 h-5" />
          <span>{itemCount} items</span>
          <span className="w-px h-5 bg-primary-foreground/30" />
          <span>View Cart</span>
        </motion.button>
      )}
    </div>
  );
};

export default CustomerHome;
