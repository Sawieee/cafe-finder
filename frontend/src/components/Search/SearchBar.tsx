import { KeyboardEvent, useState } from 'react';

interface SearchBarProps {
  onSearch: (query: string) => void;
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const [value, setValue] = useState('');

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && value.trim()) onSearch(value.trim());
  };

  return (
    <div className="flex-1 flex items-center gap-2 bg-creamDim rounded-full px-3.5 py-2 max-w-[520px]">
      <span className="opacity-60" aria-hidden="true">
        ⌕
      </span>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder='Search a place, e.g. "Clark, Angeles City"'
        aria-label="Search for cafes by place"
        className="bg-transparent outline-none text-sm w-full placeholder:text-espresso/50"
      />
    </div>
  );
}
