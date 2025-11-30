import React, { useState, useMemo, useEffect } from "react";

import useSWR, { mutate } from "swr";
import useSWRInfinite from "swr/infinite"; // Correct import for swr v2+
import { useAuth } from "../context/AuthContext";
import { transcribeAndSummarizeAudio } from "../Api/notesApi";
import {
  api,
  createNote,
  updateNote,
  deleteNote,
  deleteMultipleNotes,
  summarizeNote,
  retagNote,
  embedNote,
  swrFetcher
} from "../Api/notesApi";
import { Button } from "../components/ui/button";
import { Sidebar } from "../components/notes/Sidebar";
import { SearchBar } from "../components/notes/search-bar";
import { NotesList } from "../components/notes/notes-list";
import { NoteEditor } from "../components/notes/note-editor";
import { cn } from "../lib/utils";
import {
  FaBars,
  FaCheck,
  FaChevronLeft,
  FaPlus,
  FaSpinner,
} from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";
import { toast } from "react-hot-toast";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { useDrag } from "@use-gesture/react"

// A single fetcher for all SWR hooks - using the authenticated fetcher from notesApi
// const swrFetcher = (url) => api.get(url).then((res) => res.data);
// const swrFetcher = (url) => CapacitorHttp.get({ url: `http://10.148.217.83:8080/api/v1${url}` }).then((res) => res.data);

// Selection Action Bar
const SelectionActionBar = ({ count, onClear, onDelete }) => (
  <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm px-4">
    <div className="flex items-center justify-between p-3 bg-card rounded-xl shadow-2xl border border-border/80">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onClear}>
          <FaXmark />
        </Button>
        <span className="font-semibold text-foreground">{count} selected</span>
      </div>
      <Button variant="destructive" onClick={onDelete}>
        Delete
      </Button>
    </div>
  </div>
);

const Dashboard = () => {
  const { user, isLoading: authLoading } = useAuth();

  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [view, setView] = useState("list");
  const [isSaving, setIsSaving] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [selection, setSelection] = useState([]); // Selection state
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedNotebookId, setSelectedNotebookId] = useState(null);
  const [searchInputValue, setSearchInputValue] = useState("");

  // --- PAGINATION LOGIC ---
  const getKey = (pageIndex, previousPageData) => {
    if (!user) return null;
    if (previousPageData && !previousPageData.data.notes.length) return null;
    let url = `/notes?page=${pageIndex + 1}&limit=10`;
    if (selectedNotebookId) {
      url += `&notebookId=${selectedNotebookId}`;
    }
    return url;
  };

  const {
    data: paginatedData,
    size,
    setSize,
    isLoading: notesLoading,
    mutate: mutateNotes,
  } = useSWRInfinite(getKey, swrFetcher, {
    revalidateOnMount: true,
    revalidateIfStale: false,      // <-- Add this
    revalidateOnFocus: false,      // <-- Add this
    revalidateOnReconnect: false,  // <-- Add this
  });

  // --- NOTEBOOK DATA HOOK ---
  // Fetch notebooks for Sidebar / NoteEditor
  const {
    data: notebookData,
    isLoading: notebooksLoading,
    mutate: mutateNotebooks,
  } = useSWR(user ? "/notebooks" : null, swrFetcher);
  const notebooks = notebookData?.data || [];

  // --- SEARCH LOGIC ---
  const { data: searchResults, isLoading: searchResultsLoading } = useSWR(
    user && query ? `/notes/search?query=${encodeURIComponent(query)}` : null,
    swrFetcher
  );

  // --- COMBINE DATA ---
  const notes = useMemo(() => {
    if (query) return searchResults?.data || [];
    return paginatedData
      ? paginatedData.flatMap((page) => page.data.notes)
      : [];
  }, [paginatedData, query, searchResults]);

  const selected = useMemo(
    () => notes.find((n) => n._id === selectedId) || null,
    [notes, selectedId]
  );

  useEffect(() => {
    // if (notes.length && !selected) setSelectedId(notes[0]._id);
    if (!notes.length && selectedId) setSelectedId(null);
  }, [notes, selected, selectedId]);

  // --- PAGINATION HELPERS ---
  const isLoadingMore =
    notesLoading && paginatedData && typeof paginatedData[size - 1] === "undefined";
  const isReachingEnd =
    paginatedData &&
    paginatedData[paginatedData.length - 1]?.data.notes.length < 10;

  const isLoading =
    authLoading ||
    (notesLoading && !paginatedData) ||
    (searchResultsLoading && !searchResults);

  // --- CRUD HANDLERS ---
  const handleCRUD = async (action) => {
    try {
      await action();
      await mutateNotes();
    } catch (error) {
      console.error("Action failed:", error);
    }
  };

  const handleToggleSelection = (noteId) => {
    Haptics.selectionChanged();
    setSelection((prev) =>
      prev.includes(noteId)
        ? prev.filter((id) => id !== noteId)
        : [...prev, noteId]
    );
  };

  const handleNewNote = async () => {
    let newNoteId = null;

    const payload = {
      title: "Untitled Note",
      content: "Start writing here...",
      notebookId: selectedNotebookId,
    };

    await handleCRUD(async () => {
      const response = await createNote(payload);
      newNoteId = response.data.data._id;
    });

    if (newNoteId) {
      await Haptics.impact({ style: ImpactStyle.Light });
      setSelectedId(newNoteId);
      setView("editor");
    }
  };

  const handleSaveNote = async (patch) => {
    if (!selected || !selected._id) return;

    setIsSaving(true);
    try {
      await updateNote(selected._id, patch);
      await mutateNotes();
    } catch (error) {
      if (error.response?.status !== 404) {
        toast.error("Failed to save note.");
        console.error("Failed to save note:", error);
      }
    } finally {
      setTimeout(() => setIsSaving(false), 500);
    }
  };

  const handleDeleteNote = async () => {
    if (!selected) return;

    setIsDeleting(true);
    try {
      await deleteNote(selected._id);
      setSelectedId(null);
      setView("list");
      await mutateNotes();
      toast.success("Note deleted successfully!");
      await Haptics.notification({ type: NotificationType.Success });
    } catch (error) {
      toast.error("Failed to delete note.");
      console.error("Action failed:", error);
      await Haptics.notification({ type: NotificationType.Error });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEmbedNote = async () => {
    if (!selected) return;

    const toastId = toast.loading("Creating AI embedding for search...");
    try {
      await embedNote(selected._id);
      toast.success("Note is now searchable!", { id: toastId });
      // Optionally, you can re-fetch the note to get the latest data
      mutateNotes();
      await Haptics.notification({ type: NotificationType.Success });
    } catch (error) {
      console.error("Failed to embed note:", error);
      toast.error("Could not create embedding.", { id: toastId });
      await Haptics.notification({ type: NotificationType.Error });
    }
  };

  const handleDeleteSelection = async () => {
    if (selection.length === 0) return;
    try {
      await deleteMultipleNotes(selection);
      toast.success(`${selection.length} notes deleted!`);
      await Haptics.notification({ type: NotificationType.Success });
    } catch (error) {
      toast.error("Failed to delete selected notes.");
      console.error("Failed to delete selected notes:", error);
      await Haptics.notification({ type: NotificationType.Error });
    } finally {
      setSelection([]);
      await mutateNotes();
    }
  };

  const handleSummarizeNote = async () => {
    if (!selected) return;

    const toastId = toast.loading("Summarizing note...");
    setIsSummarizing(true);

    try {
      const response = await summarizeNote(selected._id);

      if (response.data.success) {
        toast.success("Note summarized!", { id: toastId });
        await mutateNotes();
        await Haptics.notification({ type: NotificationType.Success });
      } else {
        throw new Error("Summarization failed.");
      }
    } catch (error) {
      console.error("Summarization error:", error);
      toast.error("Could not summarize note.", { id: toastId });
      await Haptics.notification({ type: NotificationType.Error });
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleRetagNote = async () => {
    if (!selected) return;

    const toastId = toast.loading("Generating new tag...");
    try {
      await retagNote(selected._id);
      await mutateNotes();
      toast.success("New AI tag generated!", { id: toastId });
      await Haptics.notification({ type: NotificationType.Success });
    } catch (error) {
      console.error("Failed to retag note:", error);
      toast.error("Could not generate new tag.", { id: toastId });
      await Haptics.notification({ type: NotificationType.Error });
    }
  };

  // ✅ NEW HANDLER: Move Note
  const handleMoveNote = async (newNotebookId) => {
    if (!selected) return;

    // For the API, use null to unassign the notebook (All Notes)
    const payload = { notebookId: newNotebookId === undefined ? null : newNotebookId };

    const toastId = toast.loading("Moving note...");
    try {
      // Update the note's notebook on the server
      await updateNote(selected._id, payload);

      // Refresh notes list
      await mutateNotes();

      // If the current view is filtered by a notebook, and the note WAS in that notebook
      // but just moved OUT of it, deselect and return to list view.
      if (selectedNotebookId) {
        const prevNotebookId = selected?.notebook ? String(selected.notebook) : null;
        const newIdStr = newNotebookId ? String(newNotebookId) : null;
        const currentFilterId = String(selectedNotebookId);

        // If the note previously belonged to the current filter and now no longer does:
        if (prevNotebookId === currentFilterId && newIdStr !== currentFilterId) {
          setSelectedId(null);
          setView("list");
        }
      }

      toast.success("Note moved successfully!", { id: toastId });
      await Haptics.selectionChanged();
    } catch (error) {
      toast.error("Failed to move note.", { id: toastId });
      console.error("Move failed:", error);
      await Haptics.notification({ type: NotificationType.Error });
    }
  };

  const handleVoiceNote = async (audioBlobUrl, audioBlob) => {
    console.log('=== Voice Note Handler Started ===');
    console.log('Selected note:', selected);
    console.log('Audio Blob URL:', audioBlobUrl);
    console.log('Audio Blob:', audioBlob);
    console.log('Blob type:', audioBlob?.type);
    console.log('Blob size:', audioBlob?.size);

    if (!selected || !audioBlob) {
      console.error('❌ Missing selected note or audio blob');
      toast.error("Please select a note first");
      return;
    }

    if (audioBlob.size === 0) {
      console.error('❌ Audio blob is empty');
      toast.error("Recording is empty");
      return;
    }

    const toastId = toast.loading("Transcribing & summarizing audio...");

    try {
      console.log('📤 Sending audio to backend...');
      const response = await transcribeAndSummarizeAudio(audioBlob);

      console.log('✅ Response received:', response);
      console.log('Response data:', response.data);

      if (response.data.success) {
        const { summary } = response.data.data;

        console.log('✅ Summary received:', summary);

        const updatedContent = selected.content ? selected.content + summary : summary;
        await handleSaveNote({ content: updatedContent });

        toast.success("Voice note summarized!", { id: toastId });
      } else {
        throw new Error(response.data.message || "Failed to process audio.");
      }
    } catch (error) {
      console.error('❌ === FULL ERROR DETAILS ===');
      console.error('Error object:', error);
      console.error('Error message:', error.message);
      console.error('Error response:', error.response);
      console.error('Response data:', error.response?.data);
      console.error('Response status:', error.response?.status);
      console.error('Response headers:', error.response?.headers);
      console.error('=== END ERROR DETAILS ===');

      const errorMessage = error.response?.data?.message || error.message || "Unknown error";
      toast.error(`Could not process voice note: ${errorMessage}`, { id: toastId });
    }
  };

  // --- ADD THIS GESTURE LOGIC ---
  const bind = useDrag(({ active, movement: [mx], direction: [xDir], velocity: [vx] }) => {
    // `mx` is the horizontal movement distance
    // `xDir` is the direction of the swipe (1 for right, -1 for left)
    // `vx` is the velocity of the swipe

    // We trigger the back action if the user swipes right with enough distance and speed,
    // but only when the drag gesture ends (`!active`).
    if (!active && xDir === 1 && mx > 100 && vx > 0.5) {
      setView('list'); // This is the same function the back button uses
    }
  });
  // --- END OF NEW LOGIC ---

  if (authLoading)
    return (
      <div className="flex items-center justify-center min-h-screen">
        Authenticating...
      </div>
    );

  return (
    <main className="h-dvh w-full overflow-hidden bg-gradient-to-br from-background to-muted/50 text-foreground relative flex flex-col">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 opacity-70"></div>

      {selection.length > 0 && (
        <SelectionActionBar
          count={selection.length}
          onClear={() => setSelection([])}
          onDelete={handleDeleteSelection}
        />
      )}

      {/* Mobile Header */}
      <div className="flex md:hidden items-center justify-between p-4 border-b border-border/50 shadow-sm bg-card/80 backdrop-blur-sm relative z-20">
        <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)}>
          <FaBars />
        </Button>
        <span className="font-bold text-xl gradient-text">AI Notes</span>
        <Button variant="ghost" size="icon" onClick={handleNewNote}>
          <FaPlus />
        </Button>
      </div>

      {/* Main Content */}
      <div className="flex-1 md:grid md:grid-cols-[280px_380px_1fr] lg:grid-cols-[300px_400px_1fr] overflow-hidden">
        {/* Sidebar */}
        <aside
          className={cn(
            // Add overflow-hidden here 👇
            "border-r border-border/50 bg-card/80 backdrop-blur-sm h-full overflow-hidden md:flex flex-col transition-transform duration-300 absolute md:relative inset-y-0 left-0 z-50 w-[280px]",
            sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
          )}
        >
          <Sidebar
            onNewNote={handleNewNote}
            onCloseMobile={() => setSidebarOpen(false)}
            notebooks={notebooks}
            selectedNotebookId={selectedNotebookId}
            onSelectNotebook={(id) => {
              setSelectedNotebookId(id);
              setSelectedId(null);
              setSize(1);
              setQuery("");
            }}
            mutateNotebooks={mutateNotebooks}
            notebooksLoading={notebooksLoading}
          />
        </aside>

        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/60 z-40 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Notes List */}
        <section
          {...bind()} // Attach the gesture handlers to this section
          className={cn(
            "border-r border-border/50 bg-muted/30 backdrop-blur-sm h-full overflow-hidden md:flex flex-col",
            view === "list" ? "flex" : "hidden"
          )}
        >
          <div className="p-6 border-b border-border/50 bg-card/50">
            <h2 className="text-xl font-semibold text-foreground mb-4">
              My Notes
            </h2>
            <SearchBar
              value={searchInputValue}
              onChange={setSearchInputValue}
              onSearch={() => setQuery(searchInputValue)}
            />
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
            {isLoading ? (
              <div className="text-center p-4">Loading...</div>
            ) : (
              <NotesList
                notes={notes}
                selectedId={selectedId}
                onSelect={(id) => {
                  Haptics.selectionChanged();
                  setSelectedId(id);
                  setView("editor");
                }}
                onLoadMore={() => setSize(size + 1)}
                isLoadingMore={isLoadingMore}
                isReachingEnd={isReachingEnd || !!query}
                selection={selection}
                onToggleSelection={handleToggleSelection}
              />
            )}
          </div>
        </section>

        {/* Editor */}
        <section
          className={cn(
            "bg-background/80 backdrop-blur-sm h-full md:flex flex-col overflow-hidden",
            view === "editor" ? "flex" : "hidden"
          )}
        >
          <div className="flex items-center justify-between p-4 border-b border-border/50 bg-card/50">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setView("list")}
                className="md:hidden"
              >
                <FaChevronLeft />
              </Button>
              <div className="text-sm text-muted-foreground">
                {isSaving ? (
                  <FaSpinner className="animate-spin" />
                ) : (
                  <FaCheck className="text-green-500" />
                )}
              </div>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDeleteNote}
              disabled={!selected}
            >
              Delete
            </Button>
          </div>

          <div className="flex-1 overflow-hidden ">
            {/* overflow-y-auto custom-scrollbar */}
            <NoteEditor
              note={selected}
              onChange={handleSaveNote}
              onSummarize={handleSummarizeNote}
              onRetag={handleRetagNote}
              onEmbed={handleEmbedNote}
              onVoiceNote={handleVoiceNote}
              // NEW: pass notebooks and move handler
              notebooks={notebooks}
              onMoveNote={handleMoveNote}

            />
          </div>
        </section>
      </div>
    </main>
  );
};

export default Dashboard;
