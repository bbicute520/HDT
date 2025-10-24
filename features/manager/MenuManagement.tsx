import React, { useState, useContext } from 'react';
import { AppContext, IAppContext } from '../../App';
import { MenuItem } from '../../types';

const MenuManagement: React.FC = () => {
  const { menuItems, setMenuItems } = useContext(AppContext) as IAppContext;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<Partial<MenuItem> | null>(null);

  const openModal = (item?: MenuItem) => {
    setCurrentItem(item || { id: `m${Date.now()}`, name: '', description: '', price: 0, category: 'Coffee', stock: 0, imageUrl: 'https://picsum.photos/400/300' });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentItem(null);
  };

  const handleSave = () => {
    if (!currentItem || !currentItem.name || currentItem.price! <= 0) {
      alert('Please fill in all fields correctly.');
      return;
    }

    const isNew = !menuItems.some(item => item.id === currentItem.id);
    if (!isNew) {
      setMenuItems(menuItems.map(item => item.id === currentItem.id ? (currentItem as MenuItem) : item));
    } else {
      setMenuItems([...menuItems, currentItem as MenuItem]);
    }
    closeModal();
  };
  
  const handleDelete = (id: string) => {
      if(window.confirm('Are you sure you want to delete this item?')) {
          setMenuItems(menuItems.filter(item => item.id !== id));
      }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCurrentItem(prev => ({ ...prev!, [name]: name === 'price' || name === 'stock' ? parseFloat(value) : value }));
  };


  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-brand-dark">Menu Management</h2>
        <button onClick={() => openModal()} className="bg-green-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-600">Add New Item</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b">
              <th className="p-2">Name</th>
              <th className="p-2">Category</th>
              <th className="p-2">Price</th>
              <th className="p-2">Stock</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {menuItems.map(item => (
              <tr key={item.id} className="border-b hover:bg-brand-light">
                <td className="p-2 font-medium">{item.name}</td>
                <td className="p-2">{item.category}</td>
                <td className="p-2">${item.price.toFixed(2)}</td>
                <td className="p-2">{item.stock}</td>
                <td className="p-2 space-x-2">
                  <button onClick={() => openModal(item)} className="text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && currentItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-20">
          <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
            <h3 className="text-2xl font-bold mb-4">{!menuItems.some(i => i.id === currentItem.id) ? 'Add' : 'Edit'} Menu Item</h3>
            <div className="space-y-4">
                <input type="text" name="name" placeholder="Name" value={currentItem.name} onChange={handleChange} className="w-full p-2 border rounded"/>
                <textarea name="description" placeholder="Description" value={currentItem.description} onChange={handleChange} className="w-full p-2 border rounded"/>
                <input type="number" name="price" placeholder="Price" value={currentItem.price} onChange={handleChange} className="w-full p-2 border rounded"/>
                <select name="category" value={currentItem.category} onChange={handleChange} className="w-full p-2 border rounded">
                    <option>Coffee</option>
                    <option>Tea</option>
                    <option>Pastries</option>
                    <option>Sandwiches</option>
                </select>
                <input type="number" name="stock" placeholder="Stock" value={currentItem.stock} onChange={handleChange} className="w-full p-2 border rounded"/>
            </div>
            <div className="flex justify-end space-x-4 mt-6">
                <button onClick={closeModal} className="bg-gray-300 px-4 py-2 rounded">Cancel</button>
                <button onClick={handleSave} className="bg-brand-dark text-white px-4 py-2 rounded">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuManagement;
