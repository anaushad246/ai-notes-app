import React from 'react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';
import { useLongPress } from '../../lib/useLongPress';
import { FaCheckCircle } from 'react-icons/fa';

// --- Single Note Item Component ---
const NoteItem = ({ note, isSelectedForDeletion, isSelected, isInSelectionMode, onToggleSelection, onSelect }) => {
    const id = note._id;

    const longPressEvents = useLongPress(
        () => onToggleSelection(id),
        () => {
            if (isInSelectionMode) {
                onToggleSelection(id);
            } else {
                onSelect(id);
            }
        },
         { delay: 800 }
    );

    return (
        <div
            {...longPressEvents}
            className={cn(
                'cursor-pointer p-4 rounded-lg transition-all duration-200 border-2 relative',
                isSelectedForDeletion
                    ? 'bg-primary/20 border-primary/50'
                    : isSelected && !isInSelectionMode
                    ? 'bg-primary/10 border-primary/30'
                    : 'bg-card/50 border-transparent hover:bg-card hover:border-border/80'
            )}
        >
            {isSelectedForDeletion && (
                <FaCheckCircle className="absolute top-2 right-2 text-primary" />
            )}
            <h3 className="text-base font-semibold text-foreground truncate pr-2">
                {note.title || 'Untitled'}
            </h3>
            
            {/* --- THIS IS THE FIX --- */}
            {/* We replace the <p> tag with a div that renders the HTML content */}
            <div
                className="text-sm text-muted-foreground line-clamp-2"
                dangerouslySetInnerHTML={{ __html: note.content || 'No content' }} 
            />
            
        </div>
    );
};

// The rest of your NotesList component remains the same...
export function NotesList({ 
    notes, 
    selectedId, 
    onSelect, 
    onLoadMore, 
    isLoadingMore, 
    isReachingEnd,
    selection,
    onToggleSelection
}) {
    const isInSelectionMode = selection.length > 0;

    if (!notes || notes.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <p className="text-sm text-muted-foreground">No notes found.</p>
            </div>
        );
    }

    return (
        <div className="space-y-2 p-2">
            {notes.map((note) => (
                <NoteItem
                    key={note._id}
                    note={note}
                    isSelectedForDeletion={selection.includes(note._id)}
                    isSelected={selectedId === note._id}
                    isInSelectionMode={isInSelectionMode}
                    onToggleSelection={onToggleSelection}
                    onSelect={onSelect}
                />
            ))}

            <div className="py-4 text-center">
                {!isReachingEnd && (
                    <Button 
                        variant="outline" 
                        onClick={onLoadMore} 
                        disabled={isLoadingMore}
                    >
                        {isLoadingMore ? 'Loading...' : 'Load More'}
                    </Button>
                )}
                {isReachingEnd && (
                    <p className="text-sm text-muted-foreground">You've reached the end.</p>
                )}
            </div>
        </div>
    );
}