import { useEffect, useMemo, useState } from 'react';
import type { DocumentReference, DocumentData } from 'firebase/firestore';
import { onSnapshot } from 'firebase/firestore';

export type FirestoreDocState<T> = {
  data: T | null;
  exists: boolean;
  loading: boolean;
  error: Error | null;
};

export function useDoc<T = DocumentData>(ref: DocumentReference<T> | null): FirestoreDocState<T> {
  const [state, setState] = useState<FirestoreDocState<T>>({
    data: null,
    exists: false,
    loading: !!ref,
    error: null,
  });

  const stableRef = useMemo(() => ref, [ref]);

  useEffect(() => {
    if (!stableRef) {
      setState({ data: null, exists: false, loading: false, error: null });
      return;
    }

    setState((s) => ({ ...s, loading: true, error: null }));
    const unsubscribe = onSnapshot(
      stableRef,
      (snap) => {
        setState({
          data: snap.exists() ? (snap.data() as T) : null,
          exists: snap.exists(),
          loading: false,
          error: null,
        });
      },
      (error) => {
        console.warn('Firestore useDoc error:', error);
        setState({ data: null, exists: false, loading: false, error });
      }
    );

    return unsubscribe;
  }, [stableRef]);

  return state;
}

