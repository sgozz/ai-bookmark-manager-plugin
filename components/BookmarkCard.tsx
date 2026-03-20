import type { SmartBookmark } from '@/lib/types';

interface BookmarkCardProps {
  bookmark: SmartBookmark;
  onDelete: (id: string) => void;
}

function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

export function BookmarkCard({ bookmark, onDelete }: BookmarkCardProps) {
  const domain = (() => {
    try { return new URL(bookmark.url).hostname.replace('www.', ''); }
    catch { return ''; }
  })();

  return (
    <div className="group px-3 py-2 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0">
      <div className="flex items-start gap-2.5">
        {/* Favicon */}
        <img
          src={bookmark.favicon}
          alt=""
          className="w-4 h-4 mt-0.5 rounded-sm shrink-0"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
        />

        <div className="flex-1 min-w-0">
          {/* Title */}
          <a
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-sm font-medium text-gray-900 hover:text-indigo-600 truncate transition-colors"
            title={bookmark.title}
          >
            {bookmark.title}
          </a>

          {/* Description */}
          {bookmark.description && (
            <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
              {bookmark.description}
            </p>
          )}

          {/* Meta row */}
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] text-gray-400">{domain}</span>
            <span className="text-[10px] px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded">
              {bookmark.category}
            </span>
            {bookmark.source === 'auto' && (
              <span className="text-[10px] px-1.5 py-0.5 bg-green-50 text-green-600 rounded">
                auto
              </span>
            )}
            <span className="text-[10px] text-gray-400 ml-auto">
              {timeAgo(bookmark.createdAt)}
            </span>
          </div>

          {/* Tags */}
          {bookmark.tags.length > 0 && (
            <div className="flex gap-1 mt-1 flex-wrap">
              {bookmark.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Delete button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(bookmark.id);
          }}
          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all shrink-0"
          title="Delete bookmark"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
