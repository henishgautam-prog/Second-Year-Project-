import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { db } from '../../lib/firebase';
import { FOOD_CATEGORIES, formatCurrency, sortByCreatedAtDesc } from '../../lib/format';
import { SafeImage } from '../../components/SafeImage';

const DIETARY_OPTIONS = [
  { value: 'veg', label: 'Veg' },
  { value: 'non-veg', label: 'Non-veg' },
];

const EMPTY_FORM = {
  name: '',
  price: '',
  category: FOOD_CATEGORIES[0].id,
  dietary: 'veg',
  description: '',
  imageUrl: '',
};

export function MenuManager({ kitchen }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!kitchen?.id) return;
    const q = query(collection(db, 'menuItems'), where('kitchenId', '==', kitchen.id));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setItems(sortByCreatedAtDesc(list));
        setLoading(false);
      },
      (err) => {
        console.error('Menu items listener error:', err);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [kitchen?.id]);

  function openAddModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingId(item.id);
    const validCategory = FOOD_CATEGORIES.some(
      (c) => c.id.toLowerCase() === (item.category || '').toLowerCase()
    )
      ? FOOD_CATEGORIES.find((c) => c.id.toLowerCase() === (item.category || '').toLowerCase()).id
      : FOOD_CATEGORIES[0].id;

    setForm({
      name: item.name || '',
      price: String(item.price ?? ''),
      category: validCategory,
      dietary: item.dietary || 'veg',
      description: item.description || '',
      imageUrl: item.imageUrl || '',
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const numericPrice = Number(form.price);
    if (!form.name.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
      toast.error('Enter a valid dish name and price.');
      return;
    }

    setSaving(true);
    const baseFields = {
      name: form.name.trim(),
      price: Number(numericPrice.toFixed(2)),
      category: form.category.trim() || FOOD_CATEGORIES[0].id,
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
    };
    const fieldsWithDietary = {
      ...baseFields,
      dietary: form.dietary || 'veg',
    };

    try {
      if (editingId) {
        try {
          await updateDoc(doc(db, 'menuItems', editingId), fieldsWithDietary);
        } catch (innerErr) {
          if (innerErr?.code === 'permission-denied') {
            await updateDoc(doc(db, 'menuItems', editingId), baseFields);
          } else {
            throw innerErr;
          }
        }
        toast.success('Dish updated.');
      } else {
        const baseCreateDoc = {
          kitchenId: kitchen.id,
          kitchenName: kitchen.name,
          ...baseFields,
          isAvailable: true,
          createdAt: serverTimestamp(),
        };
        try {
          await addDoc(collection(db, 'menuItems'), {
            ...baseCreateDoc,
            dietary: form.dietary || 'veg',
          });
        } catch (innerErr) {
          if (innerErr?.code === 'permission-denied') {
            await addDoc(collection(db, 'menuItems'), baseCreateDoc);
          } else {
            throw innerErr;
          }
        }
        toast.success('Dish published to menu.');
      }
      setModalOpen(false);
    } catch (err) {
      console.error('Save dish error:', err);
      toast.error('Could not save dish.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability(item) {
    try {
      await updateDoc(doc(db, 'menuItems', item.id), {
        isAvailable: !item.isAvailable,
      });
    } catch (err) {
      console.error('Toggle availability error:', err);
      toast.error('Could not update availability.');
    }
  }

  async function handleDelete(itemId) {
    try {
      await deleteDoc(doc(db, 'menuItems', itemId));
      toast.success('Dish removed.');
    } catch (err) {
      console.error('Delete dish error:', err);
      toast.error('Could not delete dish.');
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#7E7E8A]">
            Catalog Inventory
          </h2>
          <p className="text-xs text-[#9B9BA5]">
            Configure available culinary offerings, real-time prices, and 86'd stock states.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-[#F97316] px-3.5 text-xs font-medium text-[#08080A] shadow-sm hover:bg-[#EA580C] active:scale-[0.99] transition-all"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          <span>Add Dish</span>
        </button>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl border border-white/[0.08] bg-[#121217] animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-white/[0.08] bg-[#121217]/70 p-12 text-center text-xs text-[#9B9BA5]">
          Your menu is currently empty. Add dishes to open your storefront for ordering.
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex gap-4 rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-4 shadow-sm backdrop-blur-xl transition-all hover:border-white/[0.15]"
            >
              <SafeImage
                src={item.imageUrl}
                alt={item.name}
                className="h-20 w-20 shrink-0 rounded-xl bg-[#08080A]"
              />
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate text-xs font-semibold text-[#F4F4F6]">
                      {item.name}
                    </h3>
                    <span className="tabular-nums shrink-0 font-mono text-xs font-semibold text-[#F4F4F6]">
                      {formatCurrency(item.price)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#7E7E8A]">{item.category}</p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleAvailability(item)}
                    className={`inline-flex h-6 items-center gap-1.5 rounded-md border px-2 text-[10px] font-medium transition-all ${
                      item.isAvailable
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                        : 'border-white/[0.08] bg-[#0A0A0E] text-[#8E8E98]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        item.isAvailable ? 'bg-emerald-400' : 'bg-[#656570]'
                      }`}
                    />
                    {item.isAvailable ? 'In Stock' : '86 / Sold Out'}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0A0A0E] text-[#9B9BA5] hover:text-[#F4F4F6] transition-colors"
                      aria-label="Edit dish"
                    >
                      <Pencil className="h-3 w-3" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0A0A0E] text-[#9B9BA5] hover:text-rose-400 transition-colors"
                      aria-label="Delete dish"
                    >
                      <Trash2 className="h-3 w-3" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#121217] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#F4F4F6]">
                {editingId ? 'Edit Dish' : 'Add New Dish'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0A0A0E] text-[#9B9BA5] hover:text-[#F4F4F6]"
                aria-label="Close"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">Dish Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Charred Neapolitan Pizza"
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] px-3 text-xs text-[#F4F4F6] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">Price (Rs.)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="250"
                    className="tabular-nums h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] px-3 font-mono text-xs text-[#F4F4F6] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">Category</label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] px-3 text-xs text-[#F4F4F6] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
                  >
                    {FOOD_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.icon} {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">Dietary Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {DIETARY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm({ ...form, dietary: opt.value })}
                      className={`h-9 rounded-xl border text-xs font-medium transition-all ${
                        form.dietary === opt.value
                          ? 'border-[#F97316] bg-[#F97316]/15 text-[#F97316]'
                          : 'border-white/[0.08] bg-[#0A0A0E] text-[#8E8E98] hover:text-[#F4F4F6]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="San Marzano tomatoes, fresh mozzarella, extra virgin olive oil."
                  className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] p-3 text-xs text-[#F4F4F6] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">Image URL</label>
                <input
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] px-3 text-xs text-[#F4F4F6] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-8 rounded-lg border border-white/[0.08] bg-[#0A0A0E] px-3.5 text-xs text-[#9B9BA5] hover:text-[#F4F4F6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-8 rounded-lg bg-[#F97316] px-4 text-xs font-medium text-[#08080A] shadow-sm hover:bg-[#EA580C] disabled:opacity-50 transition-all"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
