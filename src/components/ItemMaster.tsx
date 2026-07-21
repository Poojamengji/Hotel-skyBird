import React, { useState, useEffect } from 'react';
import { Edit, Trash2 } from 'lucide-react';

interface Item {
  id: number;
  name: string;
  price: number;
  categoryId: number;
}

interface Category {
  id: number;
  name: string;
}

export default function ItemMaster({ 
  restaurantId, 
  onRefresh 
}: { 
  restaurantId: string; 
  onRefresh?: () => void; 
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  
  // Edit state
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  // Delete confirmation state
  const [deletingItemId, setDeletingItemId] = useState<number | null>(null);

  // Category form state
  const [newCategoryName, setNewCategoryName] = useState('');

  const fetchItemsAndCategories = async () => {
    if (!restaurantId) return;
    try {
      const itemsRes = await fetch(`/api/items/${restaurantId}`);
      if (itemsRes.ok && itemsRes.headers.get("content-type")?.includes("application/json")) {
        const data = await itemsRes.json();
        setItems(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching items:", err);
    }

    try {
      const catsRes = await fetch(`/api/categories/${restaurantId}`);
      if (catsRes.ok && catsRes.headers.get("content-type")?.includes("application/json")) {
        const data = await catsRes.json();
        setCategories(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  useEffect(() => {
    fetchItemsAndCategories();
  }, [restaurantId]);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingItem ? `/api/items/${editingItem.id}` : '/api/items';
    const method = editingItem ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ restaurantId, name, price, categoryId })
    });
    if (res.ok) {
      setName('');
      setPrice('');
      setCategoryId('');
      setEditingItem(null);
      fetchItemsAndCategories();
      if (onRefresh) onRefresh();
    }
  };

  const handleStartEdit = (item: Item) => {
    setEditingItem(item);
    setName(item.name || '');
    setPrice(item.price?.toString() || '');
    setCategoryId(item.categoryId?.toString() || '');
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    setName('');
    setPrice('');
    setCategoryId('');
  };

  const handleDeleteItem = async (itemId: number) => {
    const res = await fetch(`/api/items/${itemId}`, {
      method: 'DELETE'
    });
    if (res.ok) {
      if (editingItem?.id === itemId) {
        handleCancelEdit();
      }
      setDeletingItemId(null);
      fetchItemsAndCategories();
      if (onRefresh) onRefresh();
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    const isDuplicate = categories.some(cat => cat.name.toLowerCase() === trimmed.toLowerCase());
    if (isDuplicate) {
      alert("A category with this name already exists.");
      return;
    }

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ restaurantId, name: trimmed })
      });
      if (res.ok) {
        setNewCategoryName('');
        fetchItemsAndCategories();
        if (onRefresh) onRefresh();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to add category");
      }
    } catch (err) {
      console.error("Error adding category:", err);
      alert("An unexpected error occurred while adding the category.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Forms column (Add Category & Add Item) */}
      <div className="lg:col-span-1 space-y-6">
        {/* Form 1: Add Category */}
        <div className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-sm font-black text-gray-800 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
            Add New Category
          </h3>
          <form onSubmit={handleAddCategory} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Category Name
              </label>
              <input 
                type="text" 
                placeholder="e.g. Main Course, Desserts" 
                value={newCategoryName} 
                onChange={e => setNewCategoryName(e.target.value)} 
                className="w-full p-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#013a63]" 
                required 
              />
            </div>
            <button 
              type="submit" 
              className="w-full bg-[#013a63] hover:bg-[#012a4a] text-white text-xs font-black uppercase py-2 px-4 rounded transition-colors"
            >
              Add Category
            </button>
          </form>
        </div>

        {/* Form 2: Add or Edit Item */}
        <div className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-sm font-black text-gray-800 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
            {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
          </h3>
          <form onSubmit={handleAddItem} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Item Name
              </label>
              <input 
                type="text" 
                placeholder="e.g. Kaju Korma" 
                value={name} 
                onChange={e => setName(e.target.value)} 
                className="w-full p-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#013a63]" 
                required 
              />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Price (₹)
              </label>
              <input 
                type="number" 
                placeholder="Price in Rs." 
                value={price} 
                onChange={e => setPrice(e.target.value)} 
                className="w-full p-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#013a63]" 
                required 
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Category
              </label>
              <select 
                value={categoryId} 
                onChange={e => setCategoryId(e.target.value)} 
                className="w-full p-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#013a63]" 
                required
              >
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-2 pt-2">
              <button 
                type="submit" 
                className="flex-1 bg-[#013a63] hover:bg-[#012a4a] text-white text-xs font-black uppercase py-2 px-4 rounded transition-colors"
              >
                {editingItem ? 'Update Item' : 'Add Item'}
              </button>
              {editingItem && (
                <button 
                  type="button" 
                  onClick={handleCancelEdit}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-black uppercase py-2 px-4 rounded transition-colors"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Items list column */}
      <div className="lg:col-span-2 p-6 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-fit">
        <h3 className="text-sm font-black text-gray-800 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
          Menu Items List
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-gray-400 text-xs uppercase font-black">
                <th className="p-2 text-left">Name</th>
                <th className="p-2 text-left">Price</th>
                <th className="p-2 text-left font-black">Category</th>
                <th className="p-2 text-right font-black">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-gray-400 text-xs">
                    No items in this restaurant yet. Add items above to get started.
                  </td>
                </tr>
              ) : (
                items.map(item => {
                  const category = categories.find(c => c.id === item.categoryId);
                  const isEditingThis = editingItem?.id === item.id;
                  const isDeletingThis = deletingItemId === item.id;
                  return (
                    <tr 
                      key={item.id} 
                      className={`hover:bg-gray-50 transition-colors ${
                        isEditingThis ? 'bg-amber-50/50' : ''
                      }`}
                    >
                      <td className="p-2 font-semibold text-gray-700">{item.name}</td>
                      <td className="p-2 text-gray-900 font-bold">₹{item.price}</td>
                      <td className="p-2">
                        <span className="bg-amber-100 text-amber-800 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                          {category?.name || 'Unknown'}
                        </span>
                      </td>
                      <td className="p-2 text-right">
                        {isDeletingThis ? (
                          <div className="flex justify-end items-center gap-1.5">
                            <span className="text-[10px] text-red-600 font-black uppercase">Delete?</span>
                            <button
                              onClick={() => handleDeleteItem(item.id)}
                              className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-black uppercase rounded hover:bg-red-700 transition-colors"
                            >
                              Yes
                            </button>
                            <button
                              onClick={() => setDeletingItemId(null)}
                              className="px-2 py-0.5 bg-gray-100 text-gray-700 text-[10px] font-black uppercase rounded hover:bg-gray-200 transition-colors"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-1">
                            <button
                              onClick={() => handleStartEdit(item)}
                              title="Edit Item"
                              className="p-1.5 text-gray-500 hover:text-[#013a63] hover:bg-gray-100 rounded transition-colors"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => setDeletingItemId(item.id)}
                              title="Delete Item"
                              className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-gray-100 rounded transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
