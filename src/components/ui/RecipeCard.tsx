import { Button } from './Button';

interface RecipeCardProps {
  title: string; time?: string; image?: string; category?: string;
  calories?: number; description?: string; onView?: () => void;
  authorName?: string | null; // <-- Добавили
}

const FALLBACK_IMAGE = '/images/5.jpg';

export const RecipeCard = ({ title, time, image, category, calories, description, onView, authorName }: RecipeCardProps) => {
  const imageSrc = image && image.trim() !== '' ? image : FALLBACK_IMAGE;

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 border border-gray-100 group flex flex-col">
      <div className="relative h-56 overflow-hidden bg-gray-100">
        <img src={imageSrc} onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }} alt={title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
        {category && (
          <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-gray-800 shadow-sm">
            {category}
          </div>
        )}
      </div>
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-xl font-bold text-dark leading-tight mb-3 group-hover:text-brand transition-colors">{title}</h3>
        {description && <p className="text-gray-500 text-sm mb-4 line-clamp-2">{description}</p>}
        
        <div className="flex justify-between items-center text-gray-500 text-sm mb-6 mt-auto">
          <div className="flex gap-3">
            {time && <span>⏱ {time}</span>}
            {calories !== undefined && <span>🔥 {Math.round(calories)} ккал</span>}
          </div>
          {authorName && <span className="text-brand font-medium">👤 {authorName}</span>} {/* <-- Выводим автора */}
        </div>

        <Button onClick={onView} variant="outline" className="w-full text-sm py-2.5 rounded-lg border-gray-200 hover:border-brand hover:bg-brand/5">
          Смотреть рецепт
        </Button>
      </div>
    </div>
  );
};