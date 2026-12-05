import { useEffect, useState } from 'react';
import { api, type Dish } from '../api/client';
import { RecipeCard } from '../components/ui/RecipeCard';
import { RecipeModal } from '../components/ui/RecipeModal';
import { useAuthStore } from '../store/authStore';
import { Link } from 'react-router-dom';

export const FavoritesPage = () => {
  const user = useAuthStore((s) => s.user);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      api.getFavorites()
        .then(setDishes)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user]);

  const handleRemove = async (id: number) => {
    await api.removeFavorite(id);
    setDishes((prev) => prev.filter((d) => d.id !== id));
  };

  if (!user) return <div className="text-center py-20"><Link to="/login" className="text-brand">Войдите</Link>, чтобы увидеть избранное.</div>;

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold mb-8">❤️ Избранные рецепты</h1>
      
      {loading && <p>Загрузка...</p>}
      
      {!loading && dishes.length === 0 && (
        <p className="text-gray-500 text-center py-12">Вы пока ничего не добавили в избранное.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {dishes.map((d) => (
          <RecipeCard
            key={d.id}
            title={d.name}
            description={d.description}
            calories={d.nutrition.calories}
            image={d.image_url || undefined}
            category={d.category}
            authorName={d.author_name || 'Системное'}
            isFavorite={true}
            onToggleFavorite={() => handleRemove(d.id)} // Клик по сердечку удаляет
            onView={() => setSelectedDish(d)}
          />
        ))}
      </div>

      <RecipeModal dish={selectedDish} onClose={() => setSelectedDish(null)} />
    </div>
  );
};