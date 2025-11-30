import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/button';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
// ✅ FIXED: Using FaEllipsisVertical (FaEllipsisV replacement)
import { FaXmark, FaPlus, FaMoon, FaSun, FaFolderOpen, FaRegNoteSticky, FaEllipsisVertical, FaTrash, FaPen, FaCheck } from "react-icons/fa6";
import { LuLogOut } from "react-icons/lu";
import { cn } from '../../lib/utils';
import { createNotebook, updateNotebook, deleteNotebook } from '../../Api/notesApi';
import toast from 'react-hot-toast';
import { FaSpinner } from 'react-icons/fa';


// --- Notebook Item Component ---
// // --- Notebook Item Component (Fixed - Menu button doesn't trigger selection) ---
const NotebookItem = ({ notebook, isSelected, onSelect, onMutate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [newName, setNewName] = useState(notebook.name);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isClicked, setIsClicked] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, []);

    const handleRename = async () => {
        if (!newName.trim() || newName === notebook.name) {
            setIsEditing(false);
            return;
        }
        const toastId = toast.loading('Renaming...');
        try {
            await updateNotebook(notebook._id, newName);
            toast.success('Notebook renamed!', { id: toastId });
            await onMutate();
        } catch (error) {
            toast.error('Failed to rename.', { id: toastId });
            setNewName(notebook.name);
        } finally {
            setIsEditing(false);
            setIsMenuOpen(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm(`Are you sure you want to delete the notebook "${notebook.name}"? This will also permanently delete ALL notes inside it.`)) {
            return;
        }
        const toastId = toast.loading('Deleting notebook...');
        try {
            await deleteNotebook(notebook._id);
            toast.success('Notebook deleted!', { id: toastId });
            await onSelect(null);
            await onMutate();
        } catch (error) {
            toast.error('Failed to delete notebook.', { id: toastId });
        }
        setIsMenuOpen(false);
    };

    const handleNotebookClick = (e) => {
        // ✅ Only select if clicking on the main content area, NOT the menu button area
        if (!e.target.closest('.notebook-menu')) {
            setIsClicked(true);
            onSelect(notebook._id);

            // Reset the click animation after a short delay
            setTimeout(() => {
                setIsClicked(false);
            }, 300);
        }
    };

    return (
        <div className="group relative">
            <div
                className={cn(
                    'flex items-center justify-between px-3 py-2 cursor-pointer rounded-lg transition-all duration-200',
                    isSelected
                        ? 'bg-primary/30 text-primary font-extrabold shadow-sm border-l-4 border-primary'
                        : isClicked
                            ? 'bg-primary/20 text-primary shadow-sm border-l-4 border-primary/70'
                            : 'hover:bg-muted/50 text-foreground border-l-4 border-transparent'
                )}
                onClick={handleNotebookClick}
            >
                {/* Main Content Area - This part is clickable for selection */}
                <div className="flex items-center gap-2 min-w-0 flex-1">
                    <FaFolderOpen className={cn(
                        "w-4 h-4 flex-shrink-0 transition-transform duration-200",
                        isClicked ? "scale-110" : "scale-100"
                    )} />
                    {isEditing ? (
                        <input
                            type="text"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            onBlur={handleRename}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleRename(); }}
                            className="bg-transparent border-b border-primary/50 text-sm focus:outline-none w-full"
                            autoFocus
                        />
                    ) : (
                        <span className={cn(
                            "text-sm truncate transition-all duration-200",
                            isClicked ? "font-semibold" : ""
                        )}>{notebook.name}</span>
                    )}
                </div>

                {/* Menu Button Area - This part is NOT clickable for selection */}
                <div
                    className={cn(
                        "transition-all duration-200 notebook-menu",
                        isSelected || isClicked ? "opacity-100 scale-100" : "opacity-0 scale-95"
                    )}
                    ref={menuRef}
                    onClick={(e) => e.stopPropagation()} // ✅ Prevent notebook selection when menu area is clicked
                >
                    <div className="dropdown dropdown-left">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="w-6 h-6 p-0 transition-all duration-200 hover:scale-110 notebook-menu"
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsMenuOpen(prev => !prev);
                            }}
                        >
                            <FaEllipsisVertical className="w-3 h-3 text-muted-foreground" />
                        </Button>

                        {isMenuOpen && (
                            <ul tabIndex={0}
                                className="absolute right-0 -mt-12   shadow-lg bg-card rounded-box w-32 border border-border z-10 space-y-1 notebook-menu"
                                onClick={(e) => e.stopPropagation()} // ✅ Prevent selection when menu is open
                            >
                                <li>
                                    <button
                                        className="w-full text-left text-sm flex items-center gap-2 p-1 rounded-md hover:bg-muted transition-colors duration-150 notebook-menu"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setIsEditing(true);
                                            setIsMenuOpen(false);
                                        }}
                                    >
                                        <FaPen /> Rename
                                    </button>
                                </li>
                                <li>
                                    <button
                                        className="w-full text-left text-sm flex items-center gap-2 p-1 rounded-md text-destructive hover:bg-destructive/10 transition-colors duration-150 notebook-menu"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete();
                                        }}
                                    >
                                        <FaTrash /> Delete
                                    </button>
                                </li>
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};


// --- Sidebar Component (Updated) ---
export function Sidebar({ onNewNote, onCloseMobile, notebooks, selectedNotebookId, onSelectNotebook, mutateNotebooks, notebooksLoading }) {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();

    const [newNotebookName, setNewNotebookName] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    const userFullName = user?.fullname || 'Guest';
    const userEmail = user?.email || 'N/A';

    const handleLogout = async () => {
        try {
            await logout();
            onCloseMobile?.();
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const handleCreateNotebook = async () => {
        if (!newNotebookName.trim()) {
            setIsCreating(false);
            setNewNotebookName('');
            return;
        }
        const toastId = toast.loading('Creating notebook...');
        try {
            await createNotebook(newNotebookName);
            toast.success('Notebook created!', { id: toastId });
            await mutateNotebooks(); // Refresh the list
            setNewNotebookName('');
        } catch (error) {
            toast.error('Failed to create notebook.', { id: toastId });
        } finally {
            setIsCreating(false);
        }
    };


    return (
        <div className="h-full flex flex-col bg-card/50 backdrop-blur-sm">
            {/* ... Header and New Note Button ... */}
            <div className="p-6 border-b border-border/50 flex items-center justify-between">
                <h1 className="text-xl font-bold gradient-text">AI Notes</h1>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onCloseMobile}
                    className="md:hidden"
                >
                    <FaXmark className="text-lg" />
                </Button>
            </div>

            <div className="p-4 border-b border-border/50">
                <Button
                    className="w-full h-11 text-base shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2"
                    onClick={() => {
                        onNewNote();
                        onCloseMobile?.();
                    }}
                >
                    <FaPlus />
                    New Note
                </Button>
            </div>

            {/* --- NOTEBOOK LIST SECTION --- */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                <h2 className="text-xs font-semibold uppercase text-muted-foreground ml-3 mb-2">Notebooks</h2>

                {/* ALL NOTES link */}
                <div
                    className={cn(
                        'flex items-center gap-2 px-3 py-2 cursor-pointer rounded-lg transition-colors duration-150',
                        !selectedNotebookId ? 'bg-primary/20 text-primary font-semibold' : 'hover:bg-muted/50 text-foreground'
                    )}
                    onClick={() => onSelectNotebook(null)}
                >
                    <FaRegNoteSticky className="w-4 h-4" />
                    <span className="text-sm truncate">All Notes</span>
                </div>

                {/* Loading State */}
                {notebooksLoading && (
                    <div className="text-center p-2 text-sm text-muted-foreground">
                        <FaSpinner className="animate-spin inline mr-2" /> Loading...
                    </div>
                )}

                {/* Notebook Items */}
                {notebooks && notebooks.map(notebook => (
                    <NotebookItem
                        key={notebook._id}
                        notebook={notebook}
                        isSelected={selectedNotebookId === notebook._id}
                        onSelect={onSelectNotebook}
                        onMutate={mutateNotebooks}
                    />
                ))}

                {/* New Notebook Input */}
                <div className="pt-2">
                    {isCreating ? (
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                placeholder="Notebook name..."
                                value={newNotebookName}
                                onChange={(e) => setNewNotebookName(e.target.value)}
                                onBlur={handleCreateNotebook}
                                onKeyDown={(e) => { if (e.key === 'Enter') handleCreateNotebook(); }}
                                className="w-full h-8 px-2 text-sm border-b border-primary/50 bg-transparent focus:outline-none"
                                autoFocus
                            />
                            <Button variant="ghost" size="icon" className="w-6 h-6 p-0 text-primary" onClick={handleCreateNotebook}><FaCheck /></Button>
                        </div>
                    ) : (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="w-full justify-start text-muted-foreground hover:text-primary"
                            onClick={() => setIsCreating(true)}
                        >
                            <FaPlus className="mr-2" /> New Notebook
                        </Button>
                    )}
                </div>
            </div>

            {/* --- Footer (Theme Toggle and Logout) --- */}
            <div className="mt-auto"></div>

            {/* ... Theme Toggle ... */}
            <div className="p-4 border-t border-border/50">
                <Button
                    variant="outline"
                    className="w-full h-10 flex items-center justify-center gap-2"
                    onClick={toggleTheme}
                >
                    {theme === 'light' ? <FaMoon /> : <FaSun />}
                    <span>{theme === 'light' ? 'Dark' : 'Light'} Mode</span>
                </Button>
            </div>

            {/* ... User Info and Logout ... */}
            <div className="border-t border-border/50 p-4 space-y-4">
                {/* ... User profile ... */}
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                        <span className="text-sm font-semibold text-primary">
                            {userFullName.charAt(0).toUpperCase()}
                        </span>
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="font-medium text-foreground truncate text-sm">{userFullName}</div>
                        <div className="text-xs text-muted-foreground truncate">{userEmail}</div>
                    </div>
                </div>
                <Button
                    variant="outline"
                    className="w-full h-10 flex items-center gap-2"
                    onClick={handleLogout}
                >
                    <LuLogOut />
                    Logout
                </Button>
            </div>
        </div>
    );
}