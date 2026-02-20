import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { menuItemSchema, MenuItemForm } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ArrowLeft, Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface MenuItem {
  id: string;
  name: string;
  price: number;
  availability: boolean;
  image_url: string | null;
}

const MenuManagement = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<MenuItemForm>({
    resolver: zodResolver(menuItemSchema),
    defaultValues: { availability: true },
  });

  const fetchItems = async () => {
    const { data } = await supabase.from('menu_items').select('*').order('name');
    if (data) setItems(data as MenuItem[]);
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, []);

  const openCreate = () => {
    setEditingItem(null);
    reset({ name: '', price: 0, availability: true, image_url: '' });
    setDialogOpen(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditingItem(item);
    reset({ name: item.name, price: item.price, availability: item.availability, image_url: item.image_url || '' });
    setDialogOpen(true);
  };

  const onSubmit = async (data: MenuItemForm) => {
    setSaving(true);
    try {
      const payload = {
        name: data.name,
        price: data.price,
        availability: data.availability,
        image_url: data.image_url || null,
      };

      if (editingItem) {
        const { error } = await supabase.from('menu_items').update(payload).eq('id', editingItem.id);
        if (error) throw error;
        toast.success('Item updated!');
      } else {
        const { error } = await supabase.from('menu_items').insert(payload);
        if (error) throw error;
        toast.success('Item added!');
      }
      setDialogOpen(false);
      fetchItems();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (id: string) => {
    const { error } = await supabase.from('menu_items').delete().eq('id', id);
    if (error) {
      toast.error('Failed to delete');
    } else {
      toast.success('Item deleted');
      fetchItems();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/manager')} className="p-2 rounded-xl bg-muted hover:bg-muted/80">
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <h1 className="font-display font-bold text-lg text-foreground">Menu Management</h1>
          </div>
          <Button size="sm" onClick={openCreate} className="gap-1">
            <Plus className="w-4 h-4" /> Add Item
          </Button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-4">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-3">
            {items.map(item => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 bg-card p-3 rounded-xl border border-border"
              >
                <div className="w-14 h-14 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xl">🍽️</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground text-sm truncate">{item.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-primary font-bold text-sm">₹{item.price}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${item.availability ? 'status-badge-ready' : 'status-badge-pending'}`}>
                      {item.availability ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(item)} className="p-2 rounded-lg bg-muted hover:bg-muted/80 text-foreground">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteItem(item.id)} className="p-2 rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle className="font-display">{editingItem ? 'Edit Item' : 'Add Item'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div>
              <Label>Name</Label>
              <Input {...register('name')} className="mt-1" />
              {errors.name && <p className="text-destructive text-xs mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <Label>Price (₹)</Label>
              <Input type="number" step="0.01" {...register('price')} className="mt-1" />
              {errors.price && <p className="text-destructive text-xs mt-1">{errors.price.message}</p>}
            </div>
            <div>
              <Label>Image URL</Label>
              <Input {...register('image_url')} placeholder="https://..." className="mt-1" />
              {errors.image_url && <p className="text-destructive text-xs mt-1">{errors.image_url.message}</p>}
            </div>
            <div className="flex items-center justify-between">
              <Label>Available</Label>
              <Switch
                checked={watch('availability')}
                onCheckedChange={(val) => setValue('availability', val)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingItem ? 'Update' : 'Add'} Item
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MenuManagement;
