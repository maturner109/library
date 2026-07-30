import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { HUB_URL } from '../types';
import type { BookSummary } from '../types';
import { useAuth } from './AuthContext';

interface SignalRContextValue {
  lastUpdatedBook: BookSummary | null;
}

const SignalRContext = createContext<SignalRContextValue>({ lastUpdatedBook: null });

export function SignalRProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const [lastUpdatedBook, setLastUpdatedBook] = useState<BookSummary | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const connection = new HubConnectionBuilder()
      .withUrl(`${HUB_URL}?access_token=${user.token}`)
      .configureLogging(LogLevel.Information)
      .withAutomaticReconnect()
      .build();

    connection.on('BookAvailabilityChanged', (book: BookSummary) => {
      setLastUpdatedBook(book);
    });

    connection.start().catch(console.error);

    return () => {
      connection.stop();
    };
  }, [isAuthenticated, user]);

  return (
    <SignalRContext.Provider value={{ lastUpdatedBook }}>
      {children}
    </SignalRContext.Provider>
  );
}

export function useSignalR() {
  return useContext(SignalRContext);
}
