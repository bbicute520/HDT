import React, { useState, useContext } from 'react';
import { AppContext, IAppContext } from '../../App';
import { Promotion } from '../../types';

const PromotionManagement: React.FC = () => {
  const { promotions, setPromotions } = useContext(AppContext) as IAppContext;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPromo, setCurrentPromo] = useState<Partial<Promotion> | null>(null);

  const openModal = (promo?: Promotion) => {
    setCurrentPromo(promo || { id: `p${Date.now()}`, code: '', discountPercentage: 10, isActive: true });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentPromo(null);
  };

  const handleSave = () => {
    if (!currentPromo || !currentPromo.code || currentPromo.discountPercentage! <= 0) {
      alert('Please fill in all fields correctly.');
      return;
    }
    
    const promoToSave = {
        ...currentPromo,
        code: currentPromo.code!.toUpperCase(),
    } as Promotion;

    const existing = promotions.find(p => p.id === promoToSave.id);
    if (existing) {
      setPromotions(promotions.map(p => p.id === promoToSave.id ? promoToSave : p));
    } else {
      setPromotions([...promotions, promoToSave]);
    }
    closeModal();
  };

  const toggleStatus = (id: string) => {
      setPromotions(promotions.map(p => p.id === id ? {...p, isActive: !p.isActive } : p));
  };
  
  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this promotion?')) {
        setPromotions(promotions.filter(p => p.id !== id));
    }
  }
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setCurrentPromo(prev => ({ ...prev!, [name]: type === 'checkbox' ? checked : (name === 'discountPercentage' ? parseInt(value) : value) }));
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-brand-dark">Promotion Management</h2>
        <button onClick={() => openModal()} className="bg-green-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-600">Add New Promotion</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b">
              <th className="p-2">Code</th>
              <th className="p-2">Discount</th>
              <th className="p-2">Status</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {promotions.map(promo => (
              <tr key={promo.id} className="border-b hover:bg-brand-light">
                <td className="p-2 font-medium">{promo.code}</td>
                <td className="p-2">{promo.discountPercentage}%</td>
                <td className="p-2">
                  <span onClick={() => toggleStatus(promo.id)} className={`cursor-pointer px-2 py-1 text-xs font-semibold rounded-full ${promo.isActive ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                    {promo.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="p-2 space-x-2">
                  <button onClick={() => openModal(promo)} className="text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(promo.id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && currentPromo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-20">
          <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
            <h3 className="text-2xl font-bold mb-4">{!promotions.some(p => p.id === currentPromo.id) ? 'Add' : 'Edit'} Promotion</h3>
            <div className="space-y-4">
                <input type="text" name="code" placeholder="Promo Code" value={currentPromo.code} onChange={handleChange} className="w-full p-2 border rounded uppercase"/>
                <input type="number" name="discountPercentage" placeholder="Discount %" value={currentPromo.discountPercentage} onChange={handleChange} className="w-full p-2 border rounded"/>
                <label className="flex items-center space-x-2">
                    <input type="checkbox" name="isActive" checked={currentPromo.isActive} onChange={handleChange} className="h-5 w-5"/>
                    <span>Active</span>
                </label>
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

export default PromotionManagement;
