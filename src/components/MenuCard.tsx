import { Plus, Minus } from 'lucide-react';
import { motion } from 'framer-motion';

interface MenuCardProps {
  id: string;
  name: string;
  price: number;
  availability: boolean;
  image_url: string | null;
  cartQuantity: number;
  onAdd: () => void;
  onIncrease: () => void;
  onDecrease: () => void;
}

const MenuCard = ({ name, price, availability, image_url, cartQuantity, onAdd, onIncrease, onDecrease }: MenuCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="relative h-36 bg-muted overflow-hidden">
        {image_url ? (
          <img src={image_url} alt={name} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-4xl">🍽️</div>
        )}
        {!availability && (
          <div className="absolute inset-0 bg-foreground/60 flex items-center justify-center">
            <span className="text-primary-foreground font-semibold text-sm bg-destructive px-3 py-1 rounded-full">
              Unavailable
            </span>
          </div>
        )}
        {availability && (
          <span className="absolute top-2 right-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-accent text-accent-foreground">
            Available
          </span>
        )}
      </div>

      <div className="p-3">
        <h3 className="font-display font-bold text-foreground text-sm truncate">{name}</h3>
        <div className="flex items-center justify-between mt-2">
          <span className="font-display font-bold text-primary text-lg">₹{price}</span>

          {availability && (
            cartQuantity > 0 ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={onDecrease}
                  className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary hover:bg-primary/20 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-bold text-foreground w-5 text-center">{cartQuantity}</span>
                <button
                  onClick={onIncrease}
                  className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground hover:opacity-90 transition-opacity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onAdd}
                className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                ADD
              </button>
            )
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default MenuCard;
