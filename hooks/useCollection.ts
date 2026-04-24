import { useEffect, useMemo, useState } from 'react';
import type { Query, DocumentData } from 'firebase/firestore';
import { onSnapshot } from 'firebase/firestore';

export type FirestoreCollectionState<T> = {
  data: T[];
  loading: boolean;
  error: Error | null;
};

export function useCollection<T = DocumentData>(queryRef: Query<T> | null): FirestoreCollectionState<T> {
  const [state, setState] = useState<FirestoreCollectionState<T>>({
    data: [],
    loading: !!queryRef,
    error: null,
  });

  const stableQuery = useMemo(() => queryRef, [queryRef]);

  useEffect(() => {
    if (!stableQuery) {
      setState({ data: [], loading: false, error: null });
      return;
    }

    setState((s) => ({ ...s, loading: true, error: null }));
    const unsubscribe = onSnapshot(
      stableQuery,
      (snapshot) => {
        const rows = snapshot.docs.map((d) => d.data() as T);
        setState({ data: rows, loading: false, error: null });
      },
      (error) => {
        console.warn('Firestore useCollection error:', error);
        setState({ data: [], loading: false, error });
      }
    );

    return unsubscribe;
  }, [stableQuery]);

  return state;
}

