import { useEffect, useState } from 'react';
import { api, type Dish, type AdminUser } from '../api/client';
import { Button } from '../components/ui/Button';
import { useAuthStore } from '../store/authStore';
import { Navigate } from 'react-router-dom';

export const AdminPage = () => {
  const user = useAuthStore((s) => s.user);
  const [activeTab, setActiveTab] = useState<'dishes' | 'users'>('dishes');
  
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  // Стейты для подтверждения удаления
  const [deletingDishId, setDeletingDishId] = useState<number | null>(null);
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'dishes') setDishes(await api.adminGetDishes());
      else setUsers(await api.adminGetUsers());
    } catch (e) { 
      console.error(e); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { 
    if (user?.role === 'Admin') loadData(); 
  }, [user, activeTab]);

  const handleDeleteDish = async (id: number) => {
    if (deletingDishId !== id) {
      setDeletingDishId(id);
      setTimeout(() => setDeletingDishId((prev) => (prev === id ? null : prev)), 3000);
      return;
    }
    try {
      await api.adminDeleteDish(id);
      setDishes((prev) => prev.filter((d) => d.id !== id));
      setDeletingDishId(null);
    } catch (e: any) { 
      alert(e.message); 
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (deletingUserId !== id) {
      setDeletingUserId(id);
      setTimeout(() => setDeletingUserId((prev) => (prev === id ? null : prev)), 3000);
      return;
    }
    try {
      await api.adminDeleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      setDeletingUserId(null);
    } catch (e: any) { 
      alert(e.message); 
    }
  };

  if (user?.role !== 'Admin') {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold text-dark mb-8">Панель администратора</h1>
      
      <div className="flex gap-4 mb-6 border-b border-gray-200">
        <button 
          onClick={() => setActiveTab('dishes')} 
          className={`pb-2 px-4 font-semibold transition-colors ${activeTab === 'dishes' ? 'border-b-2 border-brand text-brand' : 'text-gray-500 hover:text-gray-800'}`}
        >
          Рецепты
        </button>
        <button 
          onClick={() => setActiveTab('users')} 
          className={`pb-2 px-4 font-semibold transition-colors ${activeTab === 'users' ? 'border-b-2 border-brand text-brand' : 'text-gray-500 hover:text-gray-800'}`}
        >
          Пользователи
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500 py-8">Загрузка данных...</p>
      ) : activeTab === 'dishes' ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="p-4 font-semibold text-gray-600">ID</th>
                <th className="p-4 font-semibold text-gray-600">Название</th>
                <th className="p-4 font-semibold text-gray-600">Автор</th>
                <th className="p-4 font-semibold text-gray-600 text-right">Действия</th>
              </tr>
            </thead>
            <tbody>
              {dishes.map((dish) => (
                <tr key={dish.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="p-4 text-gray-500">{dish.id}</td>
                  <td className="p-4 font-medium">{dish.name}</td>
                  <td className="p-4 text-gray-500">{dish.author_name || 'Системное'}</td>
                  <td className="p-4 text-right">
                    <Button 
                      variant="outline" 
                      onClick={() => handleDeleteDish(dish.id)} 
                      className={`text-sm py-1 px-3 border-none text-white transition-colors ${
                        deletingDishId === dish.id ? 'bg-red-700' : 'bg-red-500 hover:bg-red-600'
                      }`}
                    >
                      {deletingDishId === dish.id ? 'Точно?' : 'Удалить'}
                    </Button>
                  </td>
                </tr>
              ))}
              {dishes.length === 0 && (
                <tr><td colSpan={4} className="p-8 text-center text-gray-500">Рецептов нет</td></tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="p-4 font-semibold text-gray-600">ID</th>
                <th className="p-4 font-semibold text-gray-600">Логин</th>
                <th className="p-4 font-semibold text-gray-600">Роль</th>
                <th className="p-4 font-semibold text-gray-600 text-right">Действия</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="p-4 text-gray-500">{u.id}</td>
                  <td className="p-4 font-medium">{u.username}</td>
                  <td className="p-4 text-gray-500">{u.role}</td>
                  <td className="p-4 text-right">
                    {u.role !== 'Admin' ? (
                      <Button 
                        variant="outline" 
                        onClick={() => handleDeleteUser(u.id)} 
                        className={`text-sm py-1 px-3 border-none text-white transition-colors ${
                          deletingUserId === u.id ? 'bg-red-700' : 'bg-red-500 hover:bg-red-600'
                        }`}
                      >
                        {deletingUserId === u.id ? 'Точно?' : 'Удалить'}
                      </Button>
                    ) : (
                      <span className="text-gray-400 text-sm">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan={4} className="p-8 text-center text-gray-500">Пользователей нет</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};