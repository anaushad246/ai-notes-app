import React from 'react';

export default function LoadingScreen() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center bg-background text-center p-4">
      <div className="space-y-4">
        {/* Simple CSS Spinner */}
        <div 
          className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto"
          role="status"
        >
          <span className="sr-only">Loading...</span>
        </div>

        {/* Text Below Spinner */}
        <h1 className="text-2xl font-bold text-foreground animate-pulse">
          Waking up the AI...
        </h1>
        <p className="text-muted-foreground">
          This can take a moment on the first start.
        </p>
      </div>
    </main>
  );
}