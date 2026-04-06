import { useEffect, useState } from "react";

interface SearchHistoryProps {
  userId: number | null;
  onSelect: (keyword: string) => void;
  // onClose is handled by onSelect or outside
  onClose?: () => void;
}

const getHistoryKey = (userId: number | null) => {
    return userId ? `recentSearches_${userId}` : "recentSearches_guest";
};

const MAX_HISTORY = 10;

const SearchHistory = ({ userId, onSelect }: SearchHistoryProps) => {
  const [history, setHistory] = useState<string[]>([]);
  const historyKey = getHistoryKey(userId);

  useEffect(() => {
    const saved = localStorage.getItem(historyKey);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch {
        setHistory([]);
      }
    } else {
        setHistory([]);
    }
  }, [historyKey]);

  const saveHistory = (newHistory: string[]) => {
    setHistory(newHistory);
    localStorage.setItem(historyKey, JSON.stringify(newHistory));
  };

  const handleRemove = (e: React.MouseEvent, index: number) => {
    e.stopPropagation(); // prevent clicking the item
    const newHistory = history.filter((_, i) => i !== index);
    saveHistory(newHistory);
  };

  const handleClearAll = () => {
    saveHistory([]);
  };

  return (
    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-grayscale-border p-4 z-50">
      <div className="flex justify-between items-center mb-2">
        <span className="font-bold text-sm text-black">최근 검색어</span>
        {history.length > 0 && (
            <button 
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleClearAll}
              className="text-xs text-grayscale-default hover:text-black hover:underline"
            >
              전체 삭제
            </button>
        )}
      </div>
      
      {history.length === 0 ? (
          <div className="text-center py-4 text-sm text-grayscale-warm">
              최근 검색어가 없습니다.
          </div>
      ) : (
          <ul className="flex flex-col">
            {history.map((keyword, index) => (
              <li 
                key={`${keyword}-${index}`} 
                className="flex items-center justify-between py-2 cursor-pointer hover:bg-gray-50 rounded px-2 -mx-2 group"
                onClick={() => onSelect(keyword)}
              >
                <div className="flex items-center gap-2 flex-1 overflow-hidden">
                  <img src="/icons/user/time.svg" alt="time" className="w-4 h-4 opacity-50" />
                  <span className="text-sm text-grayscale-dark truncate">{keyword}</span>
                </div>
                <button 
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => handleRemove(e, index)}
                    className="text-grayscale-light hover:text-grayscale-dark p-1"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
      )}
    </div>
  );
};

export const addToSearchHistory = (keyword: string, userId: number | null) => {
    if (!keyword.trim()) return;
    const key = getHistoryKey(userId);
    const saved = localStorage.getItem(key);
    let history: string[] = saved ? JSON.parse(saved) : [];
    
    // Remove duplicate -> unshift
    history = history.filter(k => k !== keyword);
    history.unshift(keyword);
    
    // Limit
    if (history.length > MAX_HISTORY) {
        history = history.slice(0, MAX_HISTORY);
    }
    
    localStorage.setItem(key, JSON.stringify(history));
};

export default SearchHistory;
