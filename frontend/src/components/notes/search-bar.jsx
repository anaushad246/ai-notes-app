import React from 'react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { FaSearch } from 'react-icons/fa';

export function SearchBar({ value, onChange, onSearch }) {
  
  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      onSearch();
    }
  };

  return (
    <div className="relative w-full flex items-center gap-2">
      <Input
        placeholder="Search notes..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        className="h-11 bg-background/50 border-border/50 focus:bg-background transition-all duration-200"
      />
      <Button 
        variant="ghost" 
        size="icon" 
        onClick={onSearch}
        className="h-10 w-10"
      >
        <FaSearch className="text-muted-foreground" />
      </Button>
    </div>
  );
}