import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ALLOWED_CHECKLIST_IDS } from '../components/CyberReadinessModule';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  signInWithGoogle,
  signOutAccount,
} from '../lib/firebase';
import type { SessionScanEvent } from '../types/security';

const STORAGE_HISTORY_KEY = 'cybershield_scan_history_v1';
const STORAGE_QUIZ_KEY = 'cybershield_quiz_best_score_v1';
const STORAGE_INBOX_KEY = 'cybershield_inbox_best_score_v1';
const STORAGE_CHECKLIST_KEY = 'cybershield_readiness_checklist_v1';

const ALLOWED_SCAN_MODULES = new Set<SessionScanEvent['module']>([
  'URL Scanner',
  'Phishing Detector',
  'IP Checker',
  'Website Checker',
  'Email Forensics',
  'QR Scanner',
  'File Inspector',
]);

function readLocalNumber(key: string): number {
  try {
    const val = Number(localStorage.getItem(key));
    return Number.isFinite(val) ? val : 0;
  } catch {
    return 0;
  }
}

function readLocalStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string' && ALLOWED_CHECKLIST_IDS.has(item));
  } catch {
    return [];
  }
}

function readLocalHistory(): SessionScanEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SessionScanEvent =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.module === 'string' &&
        typeof item.target === 'string' &&
        typeof item.riskLevel === 'string' &&
        typeof item.score === 'number' &&
        typeof item.timestamp === 'string'
    );
  } catch {
    return [];
  }
}

export function useCloudSync() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [profileReady, setProfileReady] = useState(false);

  const [sessionEvents, setSessionEvents] = useState<SessionScanEvent[]>(readLocalHistory);
  const [quizBestScore, setQuizBestScore] = useState<number>(() => readLocalNumber(STORAGE_QUIZ_KEY));
  const [inboxBestScore, setInboxBestScore] = useState<number>(() => readLocalNumber(STORAGE_INBOX_KEY));
  const [completedChecklistIds, setCompletedChecklistIds] = useState<string[]>(() =>
    readLocalStringArray(STORAGE_CHECKLIST_KEY)
  );

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setProfileReady(false);
      }
    });
    return unsub;
  }, []);

  // Load or bootstrap Cloud Profile + bounded scan history once authenticated
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;

    let cancelled = false;
    const uid = user.uid;
    const profilePath = `users/${uid}`;
    const logsPath = `users/${uid}/scanLogs`;

    (async () => {
      try {
        const profileRef = doc(db, 'users', uid);
        const snap = await getDoc(profileRef);

        const localQuiz = Math.min(10, Math.max(0, Math.round(readLocalNumber(STORAGE_QUIZ_KEY))));
        const localInbox = Math.min(100, Math.max(0, Math.round(readLocalNumber(STORAGE_INBOX_KEY))));
        const localChecklist = readLocalStringArray(STORAGE_CHECKLIST_KEY).slice(0, 20);
        const cleanDisplayName = (user.displayName || user.email?.split('@')[0] || 'CyberShield User').slice(0, 100);

        if (!snap.exists()) {
          await setDoc(profileRef, {
            uid,
            displayName: cleanDisplayName,
            quizBestScore: localQuiz,
            inboxBestScore: localInbox,
            completedChecklistIds: localChecklist,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          if (!cancelled) {
            setQuizBestScore(localQuiz);
            setInboxBestScore(localInbox);
            setCompletedChecklistIds(localChecklist);
          }
        } else {
          const data = snap.data();
          const mergedQuiz = Math.min(10, Math.max(localQuiz, Number(data.quizBestScore) || 0));
          const mergedInbox = Math.min(100, Math.max(localInbox, Number(data.inboxBestScore) || 0));
          const cloudChecklist = Array.isArray(data.completedChecklistIds)
            ? data.completedChecklistIds.filter(
                (id: unknown): id is string => typeof id === 'string' && ALLOWED_CHECKLIST_IDS.has(id)
              )
            : [];
          const mergedChecklist = Array.from(new Set([...cloudChecklist, ...localChecklist])).slice(0, 20);

          if (
            mergedQuiz !== data.quizBestScore ||
            mergedInbox !== data.inboxBestScore ||
            mergedChecklist.length !== cloudChecklist.length
          ) {
            await updateDoc(profileRef, {
              displayName: cleanDisplayName,
              quizBestScore: mergedQuiz,
              inboxBestScore: mergedInbox,
              completedChecklistIds: mergedChecklist,
              updatedAt: serverTimestamp(),
            });
          }

          if (!cancelled) {
            setQuizBestScore(mergedQuiz);
            setInboxBestScore(mergedInbox);
            setCompletedChecklistIds(mergedChecklist);
            try {
              localStorage.setItem(STORAGE_QUIZ_KEY, String(mergedQuiz));
              localStorage.setItem(STORAGE_INBOX_KEY, String(mergedInbox));
              localStorage.setItem(STORAGE_CHECKLIST_KEY, JSON.stringify(mergedChecklist));
            } catch {
              // Ignore local storage errors
            }
          }
        }

        if (!cancelled) {
          setProfileReady(true);
        }

        // Load latest 30 cloud scan logs (bounded & scoped to ownerId == uid; sorted client-side to avoid composite index requirements)
        const logsQuery = query(
          collection(db, 'users', uid, 'scanLogs'),
          where('ownerId', '==', uid),
          limit(30)
        );
        const logsSnap = await getDocs(logsQuery);
        if (!cancelled) {
          const cloudLogs: SessionScanEvent[] = logsSnap.docs
            .map((d) => {
              const val = d.data();
              const ts =
                val.createdAt instanceof Timestamp
                  ? val.createdAt.toDate().toISOString()
                  : new Date().toISOString();
              return {
                id: d.id,
                module: val.module as SessionScanEvent['module'],
                target: String(val.target || ''),
                riskLevel: val.riskLevel as SessionScanEvent['riskLevel'],
                score: Number(val.score) || 0,
                timestamp: ts,
              };
            })
            .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
          setSessionEvents(cloudLogs);
        }
      } catch (error) {
        if (!cancelled) {
          try {
            handleFirestoreError(error, OperationType.GET, profilePath || logsPath);
          } catch (formatted) {
            setAuthError(formatted instanceof Error ? formatted.message : 'Cloud sync error.');
          }
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const handleSignIn = useCallback(async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code?: unknown }).code || '') : '';
      const msg = err instanceof Error ? err.message : '';
      if (/popup-closed-by-user|cancelled-popup-request/i.test(`${code} ${msg}`)) {
        // User intentionally closed sign-in popup
      } else if (/popup-blocked/i.test(`${code} ${msg}`)) {
        setAuthError('Browser blocked the Google sign-in popup. Allow popups for this site and try again.');
      } else if (/unauthorized-domain/i.test(`${code} ${msg}`)) {
        setAuthError('This preview domain is not yet authorized for Google Sign-In. All local tools work normally.');
      } else if (/operation-not-supported-in-this-environment/i.test(`${code} ${msg}`)) {
        setAuthError('Google Sign-In requires a standard browser tab with cookies enabled.');
      } else {
        setAuthError('Sign-in could not complete right now. Ensure popups are allowed and try again.');
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthError(null);
    try {
      await signOutAccount();
      setSessionEvents(readLocalHistory());
    } catch {
      setAuthError('Unable to sign out right now.');
    }
  }, []);

  const recordScan = useCallback(
    (event: Omit<SessionScanEvent, 'id' | 'timestamp'>) => {
      const safeId = `scan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const safeTarget = (event.target || 'Scan Target').trim().slice(0, 180) || 'Scan Target';
      const safeScore = Math.min(100, Math.max(0, Math.round(event.score)));
      const newEntry: SessionScanEvent = {
        id: safeId,
        module: event.module,
        target: safeTarget,
        riskLevel: event.riskLevel,
        score: safeScore,
        timestamp: new Date().toISOString(),
      };

      setSessionEvents((prev) => {
        const next = [newEntry, ...prev].slice(0, 30);
        try {
          localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        return next;
      });

      if (user && user.emailVerified && profileReady && ALLOWED_SCAN_MODULES.has(event.module)) {
        const docPath = `users/${user.uid}/scanLogs/${safeId}`;
        setDoc(doc(db, 'users', user.uid, 'scanLogs', safeId), {
          ownerId: user.uid,
          module: event.module,
          target: safeTarget,
          riskLevel: event.riskLevel,
          score: safeScore,
          createdAt: serverTimestamp(),
        }).catch((err) => {
          try {
            handleFirestoreError(err, OperationType.CREATE, docPath);
          } catch {
            // Logged via handleFirestoreError
          }
        });
      }
    },
    [user, profileReady]
  );

  const clearHistory = useCallback(async () => {
    const existingIds = sessionEvents.map((e) => e.id);
    setSessionEvents([]);
    try {
      localStorage.removeItem(STORAGE_HISTORY_KEY);
    } catch {
      // Ignore
    }

    if (user && user.emailVerified && existingIds.length > 0) {
      const batch = writeBatch(db);
      for (const id of existingIds.slice(0, 30)) {
        if (/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
          batch.delete(doc(db, 'users', user.uid, 'scanLogs', id));
        }
      }
      try {
        await batch.commit();
      } catch (err) {
        // Fallback single deletes if batch fails
        for (const id of existingIds.slice(0, 10)) {
          if (/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
            deleteDoc(doc(db, 'users', user.uid, 'scanLogs', id)).catch(() => {});
          }
        }
        try {
          handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/scanLogs`);
        } catch {
          // Logged via handleFirestoreError
        }
      }
    }
  }, [sessionEvents, user]);

  const updateQuizBestScore = useCallback(
    (nextScore: number) => {
      const clamped = Math.min(10, Math.max(0, Math.round(nextScore)));
      if (clamped <= quizBestScore) return;
      setQuizBestScore(clamped);
      try {
        localStorage.setItem(STORAGE_QUIZ_KEY, String(clamped));
      } catch {
        // Ignore
      }
      if (user && user.emailVerified && profileReady) {
        const profilePath = `users/${user.uid}`;
        updateDoc(doc(db, 'users', user.uid), {
          quizBestScore: clamped,
          updatedAt: serverTimestamp(),
        }).catch((err) => {
          try {
            handleFirestoreError(err, OperationType.UPDATE, profilePath);
          } catch {
            // Logged
          }
        });
      }
    },
    [quizBestScore, user, profileReady]
  );

  const updateInboxBestScore = useCallback(
    (nextScorePct: number) => {
      const clamped = Math.min(100, Math.max(0, Math.round(nextScorePct)));
      if (clamped <= inboxBestScore) return;
      setInboxBestScore(clamped);
      try {
        localStorage.setItem(STORAGE_INBOX_KEY, String(clamped));
      } catch {
        // Ignore
      }
      if (user && user.emailVerified && profileReady) {
        const profilePath = `users/${user.uid}`;
        updateDoc(doc(db, 'users', user.uid), {
          inboxBestScore: clamped,
          updatedAt: serverTimestamp(),
        }).catch((err) => {
          try {
            handleFirestoreError(err, OperationType.UPDATE, profilePath);
          } catch {
            // Logged
          }
        });
      }
    },
    [inboxBestScore, user, profileReady]
  );

  const persistChecklist = useCallback(
    (nextIds: string[]) => {
      const safeIds = nextIds.filter((id) => ALLOWED_CHECKLIST_IDS.has(id)).slice(0, 20);
      setCompletedChecklistIds(safeIds);
      try {
        localStorage.setItem(STORAGE_CHECKLIST_KEY, JSON.stringify(safeIds));
      } catch {
        // Ignore
      }
      if (user && user.emailVerified && profileReady) {
        const profilePath = `users/${user.uid}`;
        updateDoc(doc(db, 'users', user.uid), {
          completedChecklistIds: safeIds,
          updatedAt: serverTimestamp(),
        }).catch((err) => {
          try {
            handleFirestoreError(err, OperationType.UPDATE, profilePath);
          } catch {
            // Logged
          }
        });
      }
    },
    [user, profileReady]
  );

  const toggleChecklistItem = useCallback(
    (id: string) => {
      if (!ALLOWED_CHECKLIST_IDS.has(id)) return;
      const exists = completedChecklistIds.includes(id);
      const next = exists
        ? completedChecklistIds.filter((item) => item !== id)
        : [...completedChecklistIds, id];
      persistChecklist(next);
    },
    [completedChecklistIds, persistChecklist]
  );

  const resetChecklist = useCallback(() => {
    persistChecklist([]);
  }, [persistChecklist]);

  return {
    user,
    authReady,
    authBusy,
    authError,
    isCloudSynced: Boolean(user && user.emailVerified && profileReady),
    sessionEvents,
    quizBestScore,
    inboxBestScore,
    completedChecklistIds,
    handleSignIn,
    handleSignOut,
    recordScan,
    clearHistory,
    updateQuizBestScore,
    updateInboxBestScore,
    toggleChecklistItem,
    resetChecklist,
  };
}
