interface CategoryFilterProps {
  categories: { category: string; count: number }[];
  selected: string;
  onSelect: (category: string) => void;
}

export function CategoryFilter({ categories, selected, onSelect }: CategoryFilterProps) {
  if (categories.length === 0) return null;

  return (
    <div className="flex gap-1.5 px-3 py-2 overflow-x-auto border-b border-gray-100 scrollbar-hide">
      <button
        onClick={() => onSelect('')}
        className={`shrink-0 px-2.5 py-1 text-xs rounded-full transition-colors ${
          !selected
            ? 'bg-indigo-500 text-white'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }`}
      >
        All
      </button>
      {categories.map(({ category, count }) => (
        <button
          key={category}
          onClick={() => onSelect(category === selected ? '' : category)}
          className={`shrink-0 px-2.5 py-1 text-xs rounded-full transition-colors ${
            category === selected
              ? 'bg-indigo-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {category} <span className="opacity-60">{count}</span>
        </button>
      ))}
    </div>
  );
}
