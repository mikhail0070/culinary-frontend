import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, type Dish } from '../api/client';
import { Button } from '../components/ui/Button';
import { useAuthStore } from '../store/authStore';

export const MyRecipesPage = () => {
  const user = useAuthStore((s) => s.user);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadDishes = () => {
    if (!user) return;
    api.myDishes()
      .then(setDishes)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { 
    loadDishes(); 
  }, [user]);

  const handleDelete = async (id: number) => {
    if (deletingId !== id) {
      // Первый клик: запрашиваем подтверждение
      setDeletingId(id);
      setTimeout(() => setDeletingId((prev) => (prev === id ? null : prev)), 3000);
      return;
    }

    // Второй клик: удаляем
    try {
      await api.deleteDish(id);
      setDishes((prev) => prev.filter((d) => d.id !== id));
      setDeletingId(null);
    } catch (e: any) {
      alert('Ошибка удаления: ' + e.message);
    }
  };

  if (!user) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold mb-4">Вы не авторизованы</h2>
        <Link to="/login"><Button>Войти</Button></Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-dark">Мои рецепты</h1>
        <Link to="/add-recipe"><Button>+ Добавить рецепт</Button></Link>
      </div>

      {loading ? (
        <p className="text-gray-500">Загрузка...</p>
      ) : dishes.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 flex flex-col items-center justify-center">
          <p className="text-gray-500 mb-4">Вы пока не добавили ни одного рецепта.</p>
          <div className="flex justify-center mt-2">
            <Link to="/add-recipe"><Button variant="outline">Создать первый рецепт</Button></Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {dishes.map((dish) => (
            <div key={dish.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-6 items-center">
              <div className="w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-gray-100">
                <img src={dish.image_url || '/images/5.jpg'} alt={dish.name} className="w-full h-full object-cover" />
              </div>
              
              <div className="flex-grow text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
                  <h3 className="text-xl font-bold text-dark">{dish.name}</h3>
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
                    {dish.category}
                  </span>
                </div>
                <p className="text-gray-500 text-sm line-clamp-1">{dish.description}</p>
              </div>

              <div className="shrink-0 flex gap-2 w-full sm:w-auto justify-center">
                <Link to={`/edit-recipe/${dish.id}`} className="flex-1 sm:flex-none">
                  <Button variant="outline" className="w-full text-sm px-4 py-2">Изменить</Button>
                </Link>
                <Button 
                  onClick={() => handleDelete(dish.id)} 
                  className={`flex-1 sm:flex-none text-sm px-4 py-2 border-none text-white transition-colors ${
                    deletingId === dish.id ? 'bg-red-700' : 'bg-red-500 hover:bg-red-600'
                  }`}
                >
                  {deletingId === dish.id ? 'Точно?' : 'Удалить'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};