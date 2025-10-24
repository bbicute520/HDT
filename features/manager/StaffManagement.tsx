
import React, { useState, useContext } from 'react';
import { AppContext, IAppContext } from '../../App';
import { Staff } from '../../types';

const StaffManagement: React.FC = () => {
  const { staff, setStaff } = useContext(AppContext) as IAppContext;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<Partial<Staff> | null>(null);

  const openModal = (item?: Staff) => {
    setCurrentItem(item || { id: `s${Date.now()}`, name: '', role: 'Cashier' });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentItem(null);
  };

  const handleSave = () => {
    if (!currentItem || !currentItem.name) {
      alert('Please enter a name for the staff member.');
      return;
    }

    const isNew = !staff.some(item => item.id === currentItem.id);
    if (!isNew) {
      setStaff(staff.map(item => item.id === currentItem.id ? (currentItem as Staff) : item));
    } else {
      setStaff([...staff, currentItem as Staff]);
    }
    closeModal();
  };
  
  const handleDelete = (id: string) => {
      if(window.confirm('Are you sure you want to delete this staff member?')) {
          setStaff(staff.filter(item => item.id !== id));
      }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCurrentItem(prev => ({ ...prev!, [name]: value }));
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-brand-dark">Staff Management</h2>
        <button onClick={() => openModal()} className="bg-green-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-600">Add New Staff</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b">
              <th className="p-2">Name</th>
              <th className="p-2">Role</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {staff.map(item => (
              <tr key={item.id} className="border-b hover:bg-brand-light">
                <td className="p-2 font-medium">{item.name}</td>
                <td className="p-2">{item.role}</td>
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
            <h3 className="text-2xl font-bold mb-4">{!staff.some(i => i.id === currentItem.id) ? 'Add' : 'Edit'} Staff Member</h3>
            <div className="space-y-4">
                <input type="text" name="name" placeholder="Name" value={currentItem.name} onChange={handleChange} className="w-full p-2 border rounded"/>
                <select name="role" value={currentItem.role} onChange={handleChange} className="w-full p-2 border rounded">
                    <option>Cashier</option>
                    <option>Manager</option>
                    {/* FIX: Add Barista as a selectable role for staff members. */}
                    <option>Barista</option>
                </select>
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

export default StaffManagement;
