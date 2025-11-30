import React, { useEffect, useState, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableCell } from '@tiptap/extension-table-cell';
import {
  FaBold, FaItalic, FaUnderline, FaAlignLeft, FaAlignCenter, FaAlignRight,
  FaListUl, FaHeading, FaTags, FaFolderOpen, FaRegNoteSticky,
  FaChevronDown, FaWandMagicSparkles, FaTable, FaTrash,
  FaArrowUp, FaArrowDown, FaArrowLeft, FaArrowRight, FaPlus, FaMinus, FaBrain
} from 'react-icons/fa6';
import { cn } from '../../lib/utils';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { VoiceRecorder } from './voice-recorder';


// --- DropdownButton Component ---
const DropdownButton = ({ icon: Icon, children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  const closeMenu = () => setIsOpen(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        closeMenu();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-md hover:bg-accent flex items-center gap-1"
      >
        <Icon className="w-4 h-4" />
        <FaChevronDown className="w-3 h-3 text-muted-foreground" />
      </button>
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 p-1 bg-card border border-border rounded-lg shadow-xl z-10 w-48">
          {typeof children === 'function' ? children({ closeMenu }) : children}
        </div>
      )}
    </div>
  );
};


// --- Toolbar (MenuBar) ---
const MenuBar = ({ editor, onSummarize, onRetag, onEmbed, onMoveNote, currentNotebookId, notebooks, onVoiceNote }) => {
  if (!editor) return null;

  const handleMove = (notebookId, closeMenu) => {
    onMoveNote(notebookId);
    closeMenu();
  };

  const basicButtons = [
    { name: 'bold', action: () => editor.chain().focus().toggleBold().run(), icon: FaBold, isActive: editor.isActive('bold') },
    { name: 'italic', action: () => editor.chain().focus().toggleItalic().run(), icon: FaItalic, isActive: editor.isActive('italic') },
    { name: 'underline', action: () => editor.chain().focus().toggleUnderline().run(), icon: FaUnderline, isActive: editor.isActive('underline') },
    { name: 'bulletList', action: () => editor.chain().focus().toggleBulletList().run(), icon: FaListUl, isActive: editor.isActive('bulletList') },
  ];

  const headingButtons = [
    { name: 'h1', action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), icon: () => 'H1', isActive: editor.isActive('heading', { level: 1 }) },
    { name: 'h2', action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), icon: () => 'H2', isActive: editor.isActive('heading', { level: 2 }) },
    { name: 'h3', action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), icon: () => 'H3', isActive: editor.isActive('heading', { level: 3 }) },
  ];

  const alignButtons = [
    { name: 'alignLeft', action: () => editor.chain().focus().setTextAlign('left').run(), icon: FaAlignLeft, isActive: editor.isActive({ textAlign: 'left' }) },
    { name: 'alignCenter', action: () => editor.chain().focus().setTextAlign('center').run(), icon: FaAlignCenter, isActive: editor.isActive({ textAlign: 'center' }) },
    { name: 'alignRight', action: () => editor.chain().focus().setTextAlign('right').run(), icon: FaAlignRight, isActive: editor.isActive({ textAlign: 'right' }) },
  ];

  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);

  return (
    <div className="flex flex-wrap items-center gap-1 p-2 border-b border-border bg-card/50 rounded-t-lg">
      {basicButtons.map((btn) => (
        <button key={btn.name} onClick={btn.action}
          className={cn('p-2 rounded-md', btn.isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-accent')}>
          <btn.icon className="w-4 h-4" />
        </button>
      ))}

      <div className="w-px h-6 bg-border mx-1"></div>


      <DropdownButton icon={FaHeading}>
        {headingButtons.map((btn) => (
          <button key={btn.name} onClick={btn.action}
            className={cn('p-2 w-8 rounded-md', btn.isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-accent')}>
            <btn.icon />
          </button>
        ))}
      </DropdownButton>

      <DropdownButton icon={FaAlignLeft}>
        {alignButtons.map((btn) => (
          <button key={btn.name} onClick={btn.action}
            className={cn('p-2 rounded-md', btn.isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-accent')}>
            <btn.icon className="w-4 h-4" />
          </button>
        ))}
      </DropdownButton>

      <div className="w-px h-6 bg-border mx-1"></div>
      {/* Add the VoiceRecorder right after a separator */}
           

      <button onClick={onSummarize} className="p-2 rounded-md hover:bg-accent text-primary" title="Summarize Note">
        <FaWandMagicSparkles className="w-4 h-4" />
      </button>

      <button onClick={onEmbed} className="p-2 rounded-md hover:bg-accent text-blue-500" title="Make Note Searchable">
        <FaBrain className="w-4 h-4" />
      </button>

      <DropdownButton icon={FaTable}>
        {({ closeMenu }) => (
          <div className="p-2 space-y-2">
            <div className="flex items-center gap-2">
              <label className="text-sm">Rows:</label>
              <Input type="number" value={tableRows} onChange={(e) => setTableRows(parseInt(e.target.value, 10))} className="w-16 h-8" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm">Cols:</label>
              <Input type="number" value={tableCols} onChange={(e) => setTableCols(parseInt(e.target.value, 10))} className="w-16 h-8" />
            </div>
            <Button size="sm" onClick={() => {
              editor.chain().focus().insertTable({ rows: tableRows, cols: tableCols, withHeaderRow: true }).run();
              closeMenu();
            }}>Create</Button>
          </div>
        )}
      </DropdownButton>

      <DropdownButton icon={FaFolderOpen}>
        {({ closeMenu }) => (
          <div className="w-full space-y-1">
            <p className="text-xs text-muted-foreground px-2 pt-1 font-semibold">Move to...</p>
            <button
              key="unassigned"
              onClick={() => handleMove(null, closeMenu)}
              disabled={currentNotebookId === null}
              className={cn(
                'flex items-center gap-2 w-full text-left rounded-md px-2 py-1.5 text-sm transition-colors',
                currentNotebookId === null ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-accent'
              )}
            >
              <FaRegNoteSticky className="w-4 h-4" /> All Notes
            </button>
            {notebooks && notebooks.map(notebook => (
              <button
                key={notebook._id}
                onClick={() => handleMove(notebook._id, closeMenu)}
                disabled={currentNotebookId === notebook._id}
                className={cn(
                  'flex items-center gap-2 w-full text-left rounded-md px-2 py-1.5 text-sm transition-colors',
                  currentNotebookId === notebook._id ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-accent'
                )}
              >
                <FaFolderOpen className="w-4 h-4" /> {notebook.name}
              </button>
            ))}
          </div>
        )}
      </DropdownButton>
 <VoiceRecorder onStop={onVoiceNote} />
      {editor.isActive('table') && (
        <>
          <div className="w-px h-6 bg-border mx-1"></div>
          <div className="flex items-center gap-1">
            <button title="Add Column Before" onClick={() => editor.chain().focus().addColumnBefore().run()} className="p-2 rounded-md hover:bg-accent"><FaArrowLeft /></button>
            <button title="Add Column After" onClick={() => editor.chain().focus().addColumnAfter().run()} className="p-2 rounded-md hover:bg-accent"><FaArrowRight /></button>
            <button title="Delete Column" onClick={() => editor.chain().focus().deleteColumn().run()} className="p-2 rounded-md hover:bg-accent text-destructive"><FaMinus /></button>
          </div>
          <div className="w-px h-6 bg-border mx-1"></div>
          <div className="flex items-center gap-1">
            <button title="Add Row Before" onClick={() => editor.chain().focus().addRowBefore().run()} className="p-2 rounded-md hover:bg-accent"><FaArrowUp /></button>
            <button title="Add Row After" onClick={() => editor.chain().focus().addRowAfter().run()} className="p-2 rounded-md hover:bg-accent"><FaArrowDown /></button>
            <button title="Delete Row" onClick={() => editor.chain().focus().deleteRow().run()} className="p-2 rounded-md hover:bg-accent text-destructive"><FaMinus /></button>
          </div>
          <div className="w-px h-6 bg-border mx-1"></div>
          <button title="Delete Table" onClick={() => editor.chain().focus().deleteTable().run()} className="p-2 rounded-md hover:bg-accent text-destructive">
            <FaTrash className="w-4 h-4" />
          </button>
        </>
      )}
    </div>
  );
};


// --- NoteEditor with Edit Mode ---
// src/components/notes/note-editor.jsx

export function NoteEditor({ note, onChange, onSummarize, onEmbed, onRetag, notebooks, onMoveNote, onVoiceNote }) {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({ heading: { levels: [1, 2, 3] }, strike: false, orderedList: false }),
            TextAlign.configure({ types: ['paragraph'] }),
            Table.configure({ resizable: true }),
            TableRow,
            TableHeader,
            TableCell,
        ],
        content: '',
        // Start in read-only mode
        editable: false,
        onUpdate: ({ editor }) => {
            // Only call the onChange handler if the editor is actually editable
            if (editor.isEditable) {
                onChange?.({ content: editor.getHTML() });
            }
        },
    });

    // This useEffect hook is now much smarter
    useEffect(() => {
        if (!editor) {
            return;
        }

        const isFocused = editor.isFocused;
        const currentContent = editor.getHTML();
        const newContent = note ? note.content || '' : '';

        // Only update the content if the note has changed AND the editor isn't focused
        // This prevents overwriting the user's input while they are typing.
        if (note && !isFocused && currentContent !== newContent) {
            editor.commands.setContent(newContent);
        }

        // Always ensure the editor is in read-only mode when the note changes, unless it's already focused
        if (!isFocused) {
            editor.setEditable(false);
        }

        // If no note is selected, clear everything
        if (!note) {
            editor.commands.clearContent();
        }

    }, [note, editor]); // This hook runs ONLY when the selected `note` object changes

    const handleTitleChange = (e) => {
        onChange?.({ title: e.target.value });
    };

    const handleMakeEditable = () => {
        if (editor && !editor.isEditable) {
            editor.setEditable(true);

            // Focus at the end of the document, which also brings up the keyboard on mobile
            editor.commands.focus('end');
        }
    };

    if (!note) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <p className="text-muted-foreground">Select a note to view or create a new one.</p>
            </div>
        );
    }

    const currentNotebookId = note.notebook || null;

    return (
        <div className="h-full flex flex-col">
            {/* Title and AI Tag section (remains the same) */}
            <div className="p-6">
                <Input
                    placeholder="Untitled Note"
                    key={note._id} // Using key ensures the input resets for a new note
                    defaultValue={note.title || ''}
                    onChange={handleTitleChange}
                    className="text-2xl font-bold border-0 border-b-2 rounded-none px-0 focus-visible:ring-0"
                />
                {note.aiTag && (
                    <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-muted-foreground">AI Tag:</span>
                        <span className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                            {note.aiTag}
                        </span>
                        <button onClick={onRetag} className="p-1 rounded-full hover:bg-accent" title="Generate New Tag">
                            <FaTags className="w-3 h-3 text-primary" />
                        </button>
                    </div>
                )}
            </div>

            <div className="flex-1 flex flex-col overflow-y-auto px-6 pb-6">
                <MenuBar
                    editor={editor}
                    onSummarize={onSummarize}
                    onRetag={onRetag}
                    onEmbed={onEmbed}
                    notebooks={notebooks}
                    onMoveNote={onMoveNote}
                    currentNotebookId={currentNotebookId}
                    onVoiceNote={onVoiceNote}
                />
                <div
                    className={cn("tiptap-editor-wrapper", !editor?.isEditable && "cursor-text")}
                    onClick={handleMakeEditable}
                >
                    <EditorContent editor={editor} className="tiptap-editor" />
                </div>
            </div>
        </div>
    );
}