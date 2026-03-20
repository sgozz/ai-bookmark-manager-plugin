import type { SmartBookmark } from '@/lib/types';
import { BookmarkCard } from './BookmarkCard';

interface BookmarkListProps {
  bookmarks: SmartBookmark[];
  loading: boolean;
  onDelete: (id: string) => void;
}

export function BookmarkList({ bookmarks, loading, onDelete }: BookmarkListProps) {
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (bookmarks.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-gray-400 px-6">
        <svg className="w-10 h-10 mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
          />
        </svg>
        <p className="text-sm">No bookmarks yet</p>
        <p className="text-xs mt-1">Save your first bookmark with the + button</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {bookmarks.map((bookmark) => (
        <BookmarkCard key={bookmark.id} bookmark={bookmark} onDelete={onDelete} />
      ))}
    </div>
  );
}
