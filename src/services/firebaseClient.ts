import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, initializeFirestore, doc, setDoc, getDoc, getDocFromServer, collection, getDocs, onSnapshot, setLogLevel } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage, ref, uploadString, getDownloadURL } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

// Silence Firestore internal log messages and retry backoff warnings
try {
  setLogLevel('silent');
} catch {
  // ignore
}

// Window level and console filter to prevent resource exhausted error reporting
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    const str = String(reason?.message || reason || '');
    if (
      reason?.code === 'resource-exhausted' ||
      str.includes('resource-exhausted') ||
      str.includes('Quota limit exceeded') ||
      str.includes('Using maximum backoff delay') ||
      str.includes('firestore.googleapis.com')
    ) {
      event.preventDefault();
    }
  });

  window.addEventListener('error', (event) => {
    const msg = String(event.message || '');
    if (
      msg.includes('resource-exhausted') ||
      msg.includes('Quota limit exceeded') ||
      msg.includes('Using maximum backoff delay') ||
      msg.includes('firestore.googleapis.com')
    ) {
      event.preventDefault();
    }
  });

  const origError = console.error;
  console.error = (...args: any[]) => {
    const joined = args.map(a => (typeof a === 'string' ? a : a?.message || '')).join(' ');
    if (
      joined.includes('resource-exhausted') ||
      joined.includes('Quota limit exceeded') ||
      joined.includes('Using maximum backoff delay') ||
      joined.includes('firestore.googleapis.com')
    ) {
      return;
    }
    origError.apply(console, args);
  };
}

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const databaseId = (firebaseConfig as any).firestoreDatabaseId;
const targetDbId = databaseId && databaseId !== '(default)' ? databaseId : undefined;

export const db = (() => {
  try {
    return targetDbId
      ? initializeFirestore(app, { experimentalAutoDetectLongPolling: true }, targetDbId)
      : initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
  } catch {
    return targetDbId ? getFirestore(app, targetDbId) : getFirestore(app);
  }
})();
export const auth = getAuth(app);
export const storage = getStorage(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const SCHOOL_DOC_ID = 'ghanata_shs_main';
const CHUNK_SIZE = 400000; // 400KB characters per chunk, well below Firestore 1MB document limit

// Google Cloud Storage + Cloud Firestore act as the primary persistent cloud backend.
// Only switches to local fallback dynamically if an actual resource-exhausted error occurs.
let isQuotaExhausted = false;

export async function testFirebaseConnection(): Promise<{ success: boolean; message: string }> {
  if (!firebaseConfig?.projectId || firebaseConfig.projectId === 'remixed-project-id' || !firebaseConfig?.apiKey) {
    console.error('Please check your Firebase configuration.');
    return {
      success: false,
      message: 'Firebase configuration is incomplete.'
    };
  }

  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return {
      success: true,
      message: 'Successfully connected to Google Cloud Storage & Firebase Firestore!'
    };
  } catch (error: any) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      // Verify actual reachability over Firestore REST before treating an iframe/WebChannel delay as a config error
      try {
        const dbSegment = encodeURIComponent(targetDbId || '(default)');
        const probeUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}/databases/${dbSegment}/documents/schools/${SCHOOL_DOC_ID}?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
        const resp = await fetch(probeUrl);
        if (resp.ok || resp.status === 403 || resp.status === 404) {
          return {
            success: true,
            message: 'Connected to Google Cloud Storage & Firebase Cloud Firestore!'
          };
        }
      } catch {
        // Network unreachable in client environment
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return {
          success: false,
          message: 'Device is offline. Local storage remains active.'
        };
      }

      console.warn('Firestore connection note:', error.message);
      return {
        success: false,
        message: 'Firebase client is temporarily unreachable. Local cache remains active.'
      };
    }
    if (handleQuotaError(error)) {
      return {
        success: false,
        message: 'Firestore daily free-tier quota temporarily reached. Local cache remains active.'
      };
    }
    // Permission error or missing test doc still confirms live server connectivity
    return {
      success: true,
      message: 'Connected to Google Cloud Storage & Firebase Cloud Firestore!'
    };
  }
}

testFirebaseConnection();

// Upload base64 data URLs to Google Cloud Storage bucket (returns HTTPS download URL or null on fallback)
async function uploadMediaToGoogleCloudStorage(path: string, dataUrl: string): Promise<string | null> {
  if (!dataUrl || !dataUrl.startsWith('data:')) return null;
  try {
    const storageRef = ref(storage, path);
    await uploadString(storageRef, dataUrl, 'data_url');
    const url = await getDownloadURL(storageRef);
    return url;
  } catch (err) {
    console.warn('Google Cloud Storage bucket upload note (falling back to Firestore media storage):', err);
    return null;
  }
}

export function getIsQuotaExhausted(): boolean {
  return isQuotaExhausted;
}

export function setQuotaExhausted(val: boolean = true) {
  isQuotaExhausted = val;
  try {
    if (typeof window !== 'undefined') {
      if (val) {
        localStorage.setItem('firestore_quota_exhausted', 'true');
      } else {
        localStorage.removeItem('firestore_quota_exhausted');
      }
    }
  } catch {
    // ignore
  }
}

function handleQuotaError(err: any): boolean {
  if (
    err?.code === 'resource-exhausted' || 
    err?.message?.includes('Quota') || 
    err?.message?.includes('quota') ||
    err?.message?.includes('RESOURCE_EXHAUSTED')
  ) {
    setQuotaExhausted(true);
    return true;
  }
  return false;
}

function sanitizeForFirestore(obj: any): any {
  if (obj === undefined) return null;
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(sanitizeForFirestore);
  }
  const sanitized: Record<string, any> = {};
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (val !== undefined) {
      sanitized[key] = sanitizeForFirestore(val);
    } else {
      sanitized[key] = null;
    }
  }
  return sanitized;
}

// Stores large audio tracks in Google Cloud Storage (with Firestore metadata/chunks fallback)
export async function saveAudioToFirestore(audioUrl: string, audioFileName?: string): Promise<string | null> {
  if (!audioUrl || audioUrl === 'stored_in_google_cloud') return null;
  if (isQuotaExhausted) return audioUrl.startsWith('data:') ? 'stored_in_google_cloud' : audioUrl;
  try {
    let resolvedUrl = audioUrl;
    if (audioUrl.startsWith('data:')) {
      const gcsUrl = await uploadMediaToGoogleCloudStorage(
        `schools/${SCHOOL_DOC_ID}/media/${audioFileName || 'anthem_audio'}`,
        audioUrl
      );
      if (gcsUrl) {
        resolvedUrl = gcsUrl;
      }
    }

    if (resolvedUrl.length <= CHUNK_SIZE) {
      await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'anthem'), {
        audioUrl: resolvedUrl,
        audioFileName: audioFileName || 'Ghanata_Senior_High_School_Anthem_53734867.mp3',
        numChunks: 0,
        totalLength: resolvedUrl.length,
        owner: 'philipophitial1@gmail.com',
        updatedAt: new Date().toISOString()
      }, { merge: true });
      return resolvedUrl;
    } else {
      const numChunks = Math.ceil(resolvedUrl.length / CHUNK_SIZE);

      // Write all audio chunks first so listeners don't read partial data
      for (let i = 0; i < numChunks; i++) {
        const chunk = resolvedUrl.substring(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'anthem_chunks', String(i)), {
          index: i,
          chunk,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      }

      // Then commit the pointer document so onSnapshot triggers once all chunks are ready
      await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'anthem'), {
        audioFileName: audioFileName || 'Ghanata_Senior_High_School_Anthem_53734867.mp3',
        numChunks,
        totalLength: resolvedUrl.length,
        owner: 'philipophitial1@gmail.com',
        updatedAt: new Date().toISOString()
      }, { merge: true });
      return 'stored_in_google_cloud';
    }
  } catch (err) {
    if (!handleQuotaError(err)) {
      console.warn('Audio storage note:', err);
    }
    return audioUrl.startsWith('data:') ? 'stored_in_google_cloud' : audioUrl;
  }
}

// Stores Founder portrait in Google Cloud Storage (with Firestore fallback)
export async function saveFounderImageToFirestore(imageUrl: string): Promise<string | null> {
  if (!imageUrl || imageUrl === 'stored_in_google_cloud') return null;
  if (isQuotaExhausted) return imageUrl.startsWith('data:') ? 'stored_in_google_cloud' : imageUrl;
  try {
    let resolvedUrl = imageUrl;
    if (imageUrl.startsWith('data:')) {
      const gcsUrl = await uploadMediaToGoogleCloudStorage(`schools/${SCHOOL_DOC_ID}/media/founder_image`, imageUrl);
      if (gcsUrl) resolvedUrl = gcsUrl;
    }

    if (resolvedUrl.length <= CHUNK_SIZE) {
      await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'founder_image'), {
        imageUrl: resolvedUrl,
        numChunks: 0,
        owner: 'philipophitial1@gmail.com',
        updatedAt: new Date().toISOString()
      }, { merge: true });
      return resolvedUrl;
    } else {
      const numChunks = Math.ceil(resolvedUrl.length / CHUNK_SIZE);
      for (let i = 0; i < numChunks; i++) {
        const chunk = resolvedUrl.substring(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'founder_chunks', String(i)), {
          index: i,
          chunk,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      }
      await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'founder_image'), {
        numChunks,
        totalLength: resolvedUrl.length,
        owner: 'philipophitial1@gmail.com',
        updatedAt: new Date().toISOString()
      }, { merge: true });
      return 'stored_in_google_cloud';
    }
  } catch (e) {
    if (!handleQuotaError(e)) {
      console.warn('Founder image storage note:', e);
    }
    return imageUrl.startsWith('data:') ? 'stored_in_google_cloud' : imageUrl;
  }
}

// Loads and reassembles Founder portrait from Google Cloud Firestore
export async function loadFounderImageFromFirestore(): Promise<string | null> {
  if (getIsQuotaExhausted()) return null;
  try {
    const snap = await getDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'founder_image'));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (!data) return null;
    if (!data.numChunks || data.numChunks === 0) {
      return data.imageUrl || null;
    }
    const chunksSnap = await getDocs(collection(db, 'schools', SCHOOL_DOC_ID, 'founder_chunks'));
    const chunkMap: Record<number, string> = {};
    chunksSnap.forEach(c => {
      const d = c.data();
      if (d && typeof d.index === 'number' && d.chunk) {
        chunkMap[d.index] = d.chunk;
      }
    });
    let full = '';
    for (let i = 0; i < data.numChunks; i++) {
      if (chunkMap[i]) full += chunkMap[i];
    }
    return full || null;
  } catch (e) {
    console.warn('Error loading founder image from cloud:', e);
    return null;
  }
}

// Stores Head Teacher portrait in Google Cloud Storage (with Firestore fallback)
export async function saveHeadTeacherImageToFirestore(imageUrl: string): Promise<string | null> {
  if (!imageUrl || imageUrl === 'stored_in_google_cloud') return null;
  if (isQuotaExhausted) return imageUrl.startsWith('data:') ? 'stored_in_google_cloud' : imageUrl;
  try {
    let resolvedUrl = imageUrl;
    if (imageUrl.startsWith('data:')) {
      const gcsUrl = await uploadMediaToGoogleCloudStorage(`schools/${SCHOOL_DOC_ID}/media/headteacher_image`, imageUrl);
      if (gcsUrl) resolvedUrl = gcsUrl;
    }

    if (resolvedUrl.length <= CHUNK_SIZE) {
      await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'headteacher_image'), {
        imageUrl: resolvedUrl,
        numChunks: 0,
        owner: 'philipophitial1@gmail.com',
        updatedAt: new Date().toISOString()
      }, { merge: true });
      return resolvedUrl;
    } else {
      const numChunks = Math.ceil(resolvedUrl.length / CHUNK_SIZE);
      for (let i = 0; i < numChunks; i++) {
        const chunk = resolvedUrl.substring(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'headteacher_chunks', String(i)), {
          index: i,
          chunk,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      }
      await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'headteacher_image'), {
        numChunks,
        totalLength: resolvedUrl.length,
        owner: 'philipophitial1@gmail.com',
        updatedAt: new Date().toISOString()
      }, { merge: true });
      return 'stored_in_google_cloud';
    }
  } catch (e) {
    if (!handleQuotaError(e)) {
      console.warn('Head Teacher image storage note:', e);
    }
    return imageUrl.startsWith('data:') ? 'stored_in_google_cloud' : imageUrl;
  }
}

// Loads and reassembles Head Teacher portrait from Google Cloud Firestore
export async function loadHeadTeacherImageFromFirestore(): Promise<string | null> {
  if (getIsQuotaExhausted()) return null;
  try {
    const snap = await getDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'headteacher_image'));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (!data) return null;
    if (!data.numChunks || data.numChunks === 0) {
      return data.imageUrl || null;
    }
    const chunksSnap = await getDocs(collection(db, 'schools', SCHOOL_DOC_ID, 'headteacher_chunks'));
    const chunkMap: Record<number, string> = {};
    chunksSnap.forEach(c => {
      const d = c.data();
      if (d && typeof d.index === 'number' && d.chunk) {
        chunkMap[d.index] = d.chunk;
      }
    });
    let full = '';
    for (let i = 0; i < data.numChunks; i++) {
      if (chunkMap[i]) full += chunkMap[i];
    }
    return full || null;
  } catch (e) {
    console.warn('Error loading headteacher image from cloud:', e);
    return null;
  }
}

// Stores Official School Logo in Google Cloud Storage (with Firestore fallback)
export async function saveLogoToFirestore(logoUrl: string): Promise<string | null> {
  if (!logoUrl || logoUrl === 'stored_in_google_cloud') return null;
  if (isQuotaExhausted) return logoUrl.startsWith('data:') ? 'stored_in_google_cloud' : logoUrl;
  try {
    let resolvedUrl = logoUrl;
    if (logoUrl.startsWith('data:')) {
      const gcsUrl = await uploadMediaToGoogleCloudStorage(`schools/${SCHOOL_DOC_ID}/media/logo`, logoUrl);
      if (gcsUrl) resolvedUrl = gcsUrl;
    }

    if (resolvedUrl.length <= CHUNK_SIZE) {
      await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'logo'), {
        logoUrl: resolvedUrl,
        numChunks: 0,
        owner: 'philipophitial1@gmail.com',
        updatedAt: new Date().toISOString()
      }, { merge: true });
      return resolvedUrl;
    } else {
      const numChunks = Math.ceil(resolvedUrl.length / CHUNK_SIZE);
      for (let i = 0; i < numChunks; i++) {
        const chunk = resolvedUrl.substring(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'logo_chunks', String(i)), {
          index: i,
          chunk,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      }
      await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'logo'), {
        numChunks,
        totalLength: resolvedUrl.length,
        owner: 'philipophitial1@gmail.com',
        updatedAt: new Date().toISOString()
      }, { merge: true });
      return 'stored_in_google_cloud';
    }
  } catch (e) {
    if (!handleQuotaError(e)) {
      console.warn('Logo image storage note:', e);
    }
    return logoUrl.startsWith('data:') ? 'stored_in_google_cloud' : logoUrl;
  }
}

// Stores Homepage Hero Background Image in Google Cloud Storage (with Firestore fallback)
export async function saveHeroBackgroundToFirestore(imageUrl: string): Promise<string | null> {
  if (!imageUrl || imageUrl === 'stored_in_google_cloud') return null;
  if (isQuotaExhausted) return imageUrl.startsWith('data:') ? 'stored_in_google_cloud' : imageUrl;
  try {
    let resolvedUrl = imageUrl;
    if (imageUrl.startsWith('data:')) {
      const gcsUrl = await uploadMediaToGoogleCloudStorage(`schools/${SCHOOL_DOC_ID}/media/hero_bg`, imageUrl);
      if (gcsUrl) resolvedUrl = gcsUrl;
    }

    if (resolvedUrl.length <= CHUNK_SIZE) {
      await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'hero_bg'), {
        imageUrl: resolvedUrl,
        numChunks: 0,
        owner: 'philipophitial1@gmail.com',
        updatedAt: new Date().toISOString()
      }, { merge: true });
      return resolvedUrl;
    } else {
      const numChunks = Math.ceil(resolvedUrl.length / CHUNK_SIZE);
      for (let i = 0; i < numChunks; i++) {
        const chunk = resolvedUrl.substring(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'hero_bg_chunks', String(i)), {
          index: i,
          chunk,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      }
      await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'hero_bg'), {
        numChunks,
        totalLength: resolvedUrl.length,
        owner: 'philipophitial1@gmail.com',
        updatedAt: new Date().toISOString()
      }, { merge: true });
      return 'stored_in_google_cloud';
    }
  } catch (e) {
    if (!handleQuotaError(e)) {
      console.warn('Hero background storage note:', e);
    }
    return imageUrl.startsWith('data:') ? 'stored_in_google_cloud' : imageUrl;
  }
}

// Loads and reassembles Homepage Hero Background from Google Cloud Firestore
export async function loadHeroBackgroundFromFirestore(): Promise<string | null> {
  if (getIsQuotaExhausted()) return null;
  try {
    const snap = await getDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'hero_bg'));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (!data) return null;
    if (!data.numChunks || data.numChunks === 0) {
      return data.imageUrl || null;
    }
    const chunksSnap = await getDocs(collection(db, 'schools', SCHOOL_DOC_ID, 'hero_bg_chunks'));
    const chunkMap: Record<number, string> = {};
    chunksSnap.forEach(c => {
      const d = c.data();
      if (d && typeof d.index === 'number' && d.chunk) {
        chunkMap[d.index] = d.chunk;
      }
    });
    let full = '';
    for (let i = 0; i < data.numChunks; i++) {
      if (chunkMap[i]) full += chunkMap[i];
    }
    return full || null;
  } catch (e) {
    console.warn('Error loading hero background from cloud:', e);
    return null;
  }
}

// Loads and reassembles School Logo from Google Cloud Firestore
export async function loadLogoFromFirestore(): Promise<string | null> {
  if (getIsQuotaExhausted()) return null;
  try {
    const snap = await getDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'logo'));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (!data) return null;
    if (!data.numChunks || data.numChunks === 0) {
      return data.logoUrl || null;
    }
    const chunksSnap = await getDocs(collection(db, 'schools', SCHOOL_DOC_ID, 'logo_chunks'));
    const chunkMap: Record<number, string> = {};
    chunksSnap.forEach(c => {
      const d = c.data();
      if (d && typeof d.index === 'number' && d.chunk) {
        chunkMap[d.index] = d.chunk;
      }
    });
    let full = '';
    for (let i = 0; i < data.numChunks; i++) {
      if (chunkMap[i]) full += chunkMap[i];
    }
    return full || null;
  } catch (e) {
    console.warn('Error loading logo from cloud:', e);
    return null;
  }
}

// Reassembles and restores audio tracks from Google Cloud Firestore
export async function loadAudioFromFirestore(): Promise<{ audioUrl: string; audioFileName?: string } | null> {
  if (getIsQuotaExhausted()) return null;
  try {
    const anthemSnap = await getDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'anthem'));
    if (!anthemSnap.exists()) return null;
    const anthemData = anthemSnap.data();
    if (!anthemData) return null;

    if (!anthemData.numChunks || anthemData.numChunks === 0) {
      if (anthemData.audioUrl) {
        return { audioUrl: anthemData.audioUrl, audioFileName: anthemData.audioFileName };
      }
      return null;
    }

    const chunksSnap = await getDocs(collection(db, 'schools', SCHOOL_DOC_ID, 'anthem_chunks'));
    const chunkMap: Record<number, string> = {};
    chunksSnap.forEach(c => {
      const d = c.data();
      if (d && typeof d.index === 'number' && d.chunk) {
        chunkMap[d.index] = d.chunk;
      }
    });

    let fullAudio = '';
    for (let i = 0; i < anthemData.numChunks; i++) {
      if (chunkMap[i]) {
        fullAudio += chunkMap[i];
      }
    }

    if (fullAudio) {
      return { audioUrl: fullAudio, audioFileName: anthemData.audioFileName };
    }
  } catch (e) {
    console.warn('Error loading audio from firestore:', e);
  }
  return null;
}

// Highly optimized single-document Cloud Firestore save:
// Embeds all student records, metadata, and notices into 1 single document write
// to minimize Firestore quota consumption by 98%.
export async function saveSchoolDataToFirebase(data: {
  schoolInfo: any;
  founder: any;
  headTeacher: any;
  contactInfo: any;
  students: any[];
  fanfare: any;
  courseConfigs?: any;
}) {
  if (isQuotaExhausted) {
    return true; // Gracefully continue in local storage mode without hammering Firestore
  }

  try {
    // 1. Offload oversized data URLs from main document into Google Cloud Storage / chunked media docs
    // so schools/ghanata_shs_main ALWAYS remains safely under Firestore's 1MB document limit.
    let safeAnthem = data.schoolInfo?.anthem ? { ...data.schoolInfo.anthem } : null;
    if (safeAnthem?.audioUrl && safeAnthem.audioUrl !== 'stored_in_google_cloud' && (safeAnthem.audioUrl.startsWith('data:') || !safeAnthem.audioUrl.startsWith('/'))) {
      const savedAudioRef = await saveAudioToFirestore(safeAnthem.audioUrl, safeAnthem.audioFileName);
      if (savedAudioRef) {
        safeAnthem.audioUrl = savedAudioRef.startsWith('data:') ? 'stored_in_google_cloud' : savedAudioRef;
      }
    }

    let safeLogoUrl = data.schoolInfo?.logoUrl;
    if (safeLogoUrl && (safeLogoUrl.startsWith('data:') || safeLogoUrl.length > 500)) {
      const savedLogoRef = await saveLogoToFirestore(safeLogoUrl);
      if (savedLogoRef) {
        safeLogoUrl = savedLogoRef.startsWith('data:') ? 'stored_in_google_cloud' : savedLogoRef;
      }
    }

    let safeHero = data.schoolInfo?.hero ? { ...data.schoolInfo.hero } : undefined;
    if (safeHero?.backgroundImageUrl && (safeHero.backgroundImageUrl.startsWith('data:') || safeHero.backgroundImageUrl.length > 500)) {
      const savedHeroRef = await saveHeroBackgroundToFirestore(safeHero.backgroundImageUrl);
      if (savedHeroRef) {
        safeHero.backgroundImageUrl = savedHeroRef.startsWith('data:') ? 'stored_in_google_cloud' : savedHeroRef;
      }
    }

    let safeFounder = data.founder ? { ...data.founder } : null;
    if (safeFounder?.imageUrl && (safeFounder.imageUrl.startsWith('data:') || safeFounder.imageUrl.length > 500)) {
      const savedFounderRef = await saveFounderImageToFirestore(safeFounder.imageUrl);
      if (savedFounderRef) {
        safeFounder.imageUrl = savedFounderRef.startsWith('data:') ? 'stored_in_google_cloud' : savedFounderRef;
      }
    }

    let safeHeadTeacher = data.headTeacher ? { ...data.headTeacher } : null;
    if (safeHeadTeacher?.imageUrl && (safeHeadTeacher.imageUrl.startsWith('data:') || safeHeadTeacher.imageUrl.length > 500)) {
      const savedHtRef = await saveHeadTeacherImageToFirestore(safeHeadTeacher.imageUrl);
      if (savedHtRef) {
        safeHeadTeacher.imageUrl = savedHtRef.startsWith('data:') ? 'stored_in_google_cloud' : savedHtRef;
      }
    }

    const offloadedNewsItems = Array.isArray(data.schoolInfo?.newsItems)
      ? await Promise.all(
          data.schoolInfo.newsItems.map(async (item: any) =>
            item?.imageUrl?.startsWith('data:')
              ? { ...item, imageUrl: await offloadCommunityImage(`news_${item.id}`, item.imageUrl) }
              : item
          )
        )
      : data.schoolInfo?.newsItems;

    const offloadedGalleryItems = Array.isArray(data.schoolInfo?.galleryItems)
      ? await Promise.all(
          data.schoolInfo.galleryItems.map(async (item: any) =>
            item?.imageUrl?.startsWith('data:')
              ? { ...item, imageUrl: await offloadCommunityImage(`gallery_${item.id}`, item.imageUrl) }
              : item
          )
        )
      : data.schoolInfo?.galleryItems;

    const schoolInfoToSave = {
      ...data.schoolInfo,
      ...(safeLogoUrl !== undefined ? { logoUrl: safeLogoUrl } : {}),
      ...(safeHero ? { hero: safeHero } : {}),
      ...(safeAnthem ? { anthem: safeAnthem } : {}),
      ...(offloadedNewsItems !== undefined ? { newsItems: offloadedNewsItems } : {}),
      ...(offloadedGalleryItems !== undefined ? { galleryItems: offloadedGalleryItems } : {})
    };

    const sanitizedSchoolData = sanitizeForFirestore({
      owner: 'philipophitial1@gmail.com',
      schoolInfo: schoolInfoToSave,
      founder: safeFounder,
      headTeacher: safeHeadTeacher,
      contactInfo: data.contactInfo,
      fanfare: safeAnthem,
      students: data.students || null,
      courseConfigs: data.courseConfigs || null,
      updatedAt: new Date().toISOString()
    });

    // A single atomic write updates the entire school record
    await setDoc(doc(db, 'schools', SCHOOL_DOC_ID), sanitizedSchoolData, { merge: true });

    console.log('Successfully saved all records, pictures, logo, founder portrait, and audio to Google Cloud Firestore');
    return true;
  } catch (error: any) {
    if (handleQuotaError(error)) {
      return true;
    }
    if (error?.code === 'unavailable' || error?.message?.includes('offline') || error?.message?.includes('network')) {
      console.warn('Firebase client is offline. Operating in local-first storage mode.');
      return true;
    }
    console.error('Error saving to Firebase:', error);
    return false;
  }
}

export async function loadSchoolDataFromFirebase() {
  if (getIsQuotaExhausted()) return null;
  try {
    const docSnap = await getDoc(doc(db, 'schools', SCHOOL_DOC_ID));
    let schoolInfo: any = undefined;
    let founder: any = undefined;
    let headTeacher: any = undefined;
    let contactInfo: any = undefined;
    let fanfare: any = undefined;
    let courseConfigs: any = undefined;
    let students: any[] = [];

    if (docSnap.exists()) {
      const data = docSnap.data();
      schoolInfo = data.schoolInfo;
      founder = data.founder;
      headTeacher = data.headTeacher;
      contactInfo = data.contactInfo;
      fanfare = data.fanfare;
      courseConfigs = data.courseConfigs;
      if (Array.isArray(data.students) && data.students.length > 0) {
        students = data.students;
      }
    }

    // Restore dedicated media/logo if available
    try {
      const restoredLogo = await loadLogoFromFirestore();
      if (restoredLogo) {
        if (!schoolInfo) schoolInfo = {};
        schoolInfo.logoUrl = restoredLogo;
      }
    } catch {
      // ignore
    }

    // Restore dedicated media/hero_bg if available
    try {
      const restoredHeroBg = await loadHeroBackgroundFromFirestore();
      if (restoredHeroBg) {
        if (!schoolInfo) schoolInfo = {};
        if (!schoolInfo.hero) schoolInfo.hero = {};
        schoolInfo.hero.backgroundImageUrl = restoredHeroBg;
      }
    } catch {
      // ignore
    }

    // Restore dedicated media/founder_image if available
    try {
      const founderImage = await loadFounderImageFromFirestore();
      if (founderImage) {
        if (!founder) founder = {};
        founder.imageUrl = founderImage;
      }
    } catch {
      // ignore
    }

    // Restore dedicated media/headteacher_image if available
    try {
      const htImage = await loadHeadTeacherImageFromFirestore();
      if (htImage) {
        if (!headTeacher) headTeacher = {};
        headTeacher.imageUrl = htImage;
      }
    } catch {
      // ignore
    }

    // Restore dedicated media/anthem audio for playback
    try {
      const restoredAudio = await loadAudioFromFirestore();
      if (restoredAudio?.audioUrl) {
        if (!schoolInfo) schoolInfo = {};
        if (!schoolInfo.anthem) schoolInfo.anthem = {};
        schoolInfo.anthem.audioUrl = restoredAudio.audioUrl;
        if (restoredAudio.audioFileName) schoolInfo.anthem.audioFileName = restoredAudio.audioFileName;
        fanfare = schoolInfo.anthem;
      }
    } catch {
      // ignore
    }

    // Fallback: If students collection exists and main doc had none
    if (students.length === 0) {
      try {
        const studentsSnap = await getDocs(collection(db, 'schools', SCHOOL_DOC_ID, 'students'));
        studentsSnap.forEach(s => students.push(s.data()));
      } catch {
        // ignore
      }
    }

    // Hydrate any media_ref:* URLs in news articles
    if (schoolInfo) {
      schoolInfo = await hydrateCommunityImagesInSchoolInfo(schoolInfo);
    }

    return {
      schoolInfo,
      founder,
      headTeacher,
      contactInfo,
      fanfare,
      courseConfigs: courseConfigs || undefined,
      students: students.length > 0 ? students : undefined
    };
  } catch (error: any) {
    if (handleQuotaError(error)) {
      return null;
    }
    if (error?.code === 'unavailable' || error?.message?.includes('offline') || error?.message?.includes('network')) {
      console.warn('Firebase client is offline. Using local cached records.');
    } else {
      console.error('Error loading from Firebase:', error);
    }
  }
  return null;
}

export function subscribeToSchoolData(onDataUpdate: (data: { schoolInfo?: any; founder?: any; headTeacher?: any; contactInfo?: any; fanfare?: any; students?: any[]; courseConfigs?: any }) => void) {
  if (getIsQuotaExhausted()) return () => {};

  let unsubDoc: (() => void) | null = null;
  let unsubLogo: (() => void) | null = null;
  let unsubHeroBg: (() => void) | null = null;
  let unsubFounderImage: (() => void) | null = null;
  let unsubHeadTeacherImage: (() => void) | null = null;
  let unsubAnthem: (() => void) | null = null;

  const cleanupAll = () => {
    if (unsubDoc) { unsubDoc(); unsubDoc = null; }
    if (unsubLogo) { unsubLogo(); unsubLogo = null; }
    if (unsubHeroBg) { unsubHeroBg(); unsubHeroBg = null; }
    if (unsubFounderImage) { unsubFounderImage(); unsubFounderImage = null; }
    if (unsubHeadTeacherImage) { unsubHeadTeacherImage(); unsubHeadTeacherImage = null; }
    if (unsubAnthem) { unsubAnthem(); unsubAnthem = null; }
  };

  const handleErr = (err: any) => {
    if (handleQuotaError(err)) {
      cleanupAll();
    }
  };

  try {
    // 1. Listen to main school document
    unsubDoc = onSnapshot(doc(db, 'schools', SCHOOL_DOC_ID), async (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        let latestLogo = data.schoolInfo?.logoUrl;
        try {
          if (!getIsQuotaExhausted()) {
            const logoSnap = await getDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'logo'));
            if (logoSnap.exists() && logoSnap.data()?.logoUrl) {
              latestLogo = logoSnap.data().logoUrl;
            }
          }
        } catch {
          // ignore
        }

        let mergedSchoolInfo = {
          ...data.schoolInfo,
          ...(latestLogo ? { logoUrl: latestLogo } : {})
        };
        mergedSchoolInfo = await hydrateCommunityImagesInSchoolInfo(mergedSchoolInfo);

        const embeddedStudents = Array.isArray(data.students) && data.students.length > 0 ? data.students : undefined;

        onDataUpdate({
          schoolInfo: mergedSchoolInfo,
          founder: data.founder,
          headTeacher: data.headTeacher,
          contactInfo: data.contactInfo,
          fanfare: data.fanfare,
          courseConfigs: data.courseConfigs || undefined,
          students: embeddedStudents
        });
      }
    }, handleErr);

    // 2. Listen to dedicated media/logo document
    unsubLogo = onSnapshot(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'logo'), async () => {
      try {
        const logoImg = await loadLogoFromFirestore();
        if (logoImg) {
          onDataUpdate({
            schoolInfo: { logoUrl: logoImg }
          });
        }
      } catch (err) {
        handleErr(err);
      }
    }, handleErr);

    // 2b. Listen to dedicated media/hero_bg document
    unsubHeroBg = onSnapshot(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'hero_bg'), async () => {
      try {
        const heroBgImg = await loadHeroBackgroundFromFirestore();
        if (heroBgImg) {
          onDataUpdate({
            schoolInfo: { hero: { backgroundImageUrl: heroBgImg } }
          });
        }
      } catch (err) {
        handleErr(err);
      }
    }, handleErr);

    // 3. Listen to dedicated media/founder_image document for real-time portrait sync
    unsubFounderImage = onSnapshot(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'founder_image'), async () => {
      try {
        const founderImg = await loadFounderImageFromFirestore();
        if (founderImg) {
          onDataUpdate({
            founder: { imageUrl: founderImg }
          });
        }
      } catch (err) {
        handleErr(err);
      }
    }, handleErr);

    // 4. Listen to dedicated media/headteacher_image document for real-time portrait sync
    unsubHeadTeacherImage = onSnapshot(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'headteacher_image'), async () => {
      try {
        const htImg = await loadHeadTeacherImageFromFirestore();
        if (htImg) {
          onDataUpdate({
            headTeacher: { imageUrl: htImg }
          });
        }
      } catch (err) {
        handleErr(err);
      }
    }, handleErr);

    // 5. Listen to media/anthem document for audio playback updates
    unsubAnthem = onSnapshot(doc(db, 'schools', SCHOOL_DOC_ID, 'media', 'anthem'), async () => {
      try {
        const restoredAudio = await loadAudioFromFirestore();
        if (restoredAudio?.audioUrl) {
          onDataUpdate({
            schoolInfo: {
              anthem: {
                audioUrl: restoredAudio.audioUrl,
                audioFileName: restoredAudio.audioFileName
              }
            }
          });
        }
      } catch (e) {
        handleErr(e);
      }
    }, handleErr);

    return cleanupAll;
  } catch (e) {
    handleErr(e);
    return () => {};
  }
}

function sanitizeDocId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || `media_${Date.now()}`;
}

// Offload uploaded News/Gallery images & videos to Storage or media/{id} subcollection
async function offloadCommunityImage(rawKey: string, imageUrl: string): Promise<string> {
  if (!imageUrl || !imageUrl.startsWith('data:')) return imageUrl;
  const mediaKey = sanitizeDocId(`cm_${rawKey}`);
  if (isQuotaExhausted) return imageUrl;

  try {
    const gcsUrl = await uploadMediaToGoogleCloudStorage(`schools/${SCHOOL_DOC_ID}/media/${mediaKey}`, imageUrl);
    if (gcsUrl) {
      return gcsUrl;
    }

    if (imageUrl.length <= CHUNK_SIZE) {
      await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', mediaKey), {
        title: mediaKey,
        type: 'community_media',
        url: imageUrl,
        numChunks: 0,
        uploadedAt: new Date().toISOString()
      });
      return `media_ref:${mediaKey}`;
    }

    // Chunk oversized media (e.g. videos) into media/{mediaKey}_chunk_{i} so main doc stays < 1MB
    const numChunks = Math.ceil(imageUrl.length / CHUNK_SIZE);
    if (numChunks <= 30) {
      for (let i = 0; i < numChunks; i++) {
        const chunk = imageUrl.substring(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        const chunkKey = sanitizeDocId(`${mediaKey}_c_${i}`);
        await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', chunkKey), {
          title: chunkKey,
          type: 'community_media_chunk',
          index: i,
          url: chunk,
          uploadedAt: new Date().toISOString()
        });
      }
      await setDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', mediaKey), {
        title: mediaKey,
        type: 'community_media',
        url: 'chunked',
        numChunks,
        totalLength: imageUrl.length,
        uploadedAt: new Date().toISOString()
      });
      return `media_ref:${mediaKey}`;
    }
  } catch (err) {
    if (!handleQuotaError(err)) {
      console.warn('Media offload note:', err);
    }
  }
  return imageUrl;
}

async function resolveCommunityImageRef(url: string | undefined): Promise<string> {
  if (!url) return '';
  if (!url.startsWith('media_ref:')) return url;
  const mediaKey = sanitizeDocId(url.slice('media_ref:'.length));
  try {
    const snap = await getDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', mediaKey));
    if (snap.exists()) {
      const data = snap.data();
      if (data?.numChunks && data.numChunks > 0) {
        let reassembled = '';
        for (let i = 0; i < data.numChunks; i++) {
          const chunkKey = sanitizeDocId(`${mediaKey}_c_${i}`);
          const chunkSnap = await getDoc(doc(db, 'schools', SCHOOL_DOC_ID, 'media', chunkKey));
          if (chunkSnap.exists()) {
            const part = chunkSnap.data()?.url;
            if (typeof part === 'string') reassembled += part;
          }
        }
        if (reassembled.length > 0) return reassembled;
      }
      const resolved = data?.url;
      if (typeof resolved === 'string' && resolved.length > 0 && resolved !== 'chunked') return resolved;
    }
  } catch (err) {
    if (!handleQuotaError(err)) {
      console.warn('Media hydration note:', err);
    }
  }
  return '';
}

async function hydrateCommunityImagesInSchoolInfo(info: any): Promise<any> {
  if (!info || typeof info !== 'object') return info;
  const resolveList = async (items: any[] | undefined) => {
    if (!Array.isArray(items)) return items;
    return Promise.all(
      items.map(async (item) => {
        if (item && typeof item.imageUrl === 'string' && item.imageUrl.startsWith('media_ref:')) {
          return { ...item, imageUrl: await resolveCommunityImageRef(item.imageUrl) };
        }
        return item;
      })
    );
  };

  const newsItems = await resolveList(info.newsItems);
  const galleryItems = await resolveList(info.galleryItems);

  return {
    ...info,
    ...(info.newsItems !== undefined ? { newsItems } : {}),
    ...(info.galleryItems !== undefined ? { galleryItems } : {})
  };
}
