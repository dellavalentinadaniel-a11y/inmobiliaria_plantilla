import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import { MOCK_PROPERTIES, MOCK_DEVELOPMENTS, MOCK_AGENTS, MOCK_OFFICES, MOCK_BLOG_POSTS } from './mockData';
import { Property, Development, Agent, Office, BlogPost } from '../types';

import { storageKey } from '../config/brand';
import { isPublished } from '../utils/propertySeo';

// Toggle this to use real Firestore data
const USE_FIRESTORE = false;

// ---------------------------------------------------------------------------
// Demo sin base de datos: los cambios que se hacen en el panel (altas, ediciones
// y bajas de propiedades) se guardan en este navegador para que sobrevivan a una
// recarga. Con Firestore activado esto no se usa.
// ---------------------------------------------------------------------------
interface PropertyOverlay {
  updated: Record<string, Partial<Property>>;
  added: Property[];
  deleted: string[];
}
const OVERLAY_KEY = storageKey('property-edits');
const emptyOverlay = (): PropertyOverlay => ({ updated: {}, added: [], deleted: [] });

const readOverlay = (): PropertyOverlay => {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(OVERLAY_KEY) : null;
    if (raw) return { ...emptyOverlay(), ...JSON.parse(raw) };
  } catch { /* datos dañados: se ignoran */ }
  return emptyOverlay();
};

let overlay = readOverlay();

/** Quita las fotos subidas (data:) si no entran en el almacenamiento del navegador. */
const withoutUploads = (o: PropertyOverlay): PropertyOverlay => {
  const strip = (p: Partial<Property>): Partial<Property> => {
    const c: Partial<Property> = { ...p };
    if (c.imageUrl?.startsWith('data:')) delete c.imageUrl;
    if (c.images) c.images = c.images.filter((i) => !i.startsWith('data:'));
    if (c.seo?.thumbnail?.startsWith('data:')) c.seo = { ...c.seo, thumbnail: undefined };
    return c;
  };
  return {
    updated: Object.fromEntries(Object.entries(o.updated).map(([k, v]) => [k, strip(v)])),
    added: o.added.map((p) => ({ ...p, ...strip(p) }) as Property),
    deleted: o.deleted,
  };
};

const persistOverlay = () => {
  try {
    localStorage.setItem(OVERLAY_KEY, JSON.stringify(overlay));
  } catch {
    try { localStorage.setItem(OVERLAY_KEY, JSON.stringify(withoutUploads(overlay))); } catch { /* sin espacio */ }
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('properties-changed'));
};

// Aplica los cambios guardados sobre los datos de ejemplo.
(() => {
  overlay.deleted.forEach((id) => {
    const i = MOCK_PROPERTIES.findIndex((p) => p.id === id);
    if (i !== -1) MOCK_PROPERTIES.splice(i, 1);
  });
  Object.entries(overlay.updated).forEach(([id, upd]) => {
    const i = MOCK_PROPERTIES.findIndex((p) => p.id === id);
    if (i !== -1) MOCK_PROPERTIES[i] = { ...MOCK_PROPERTIES[i], ...upd };
  });
  overlay.added.forEach((p) => {
    if (!MOCK_PROPERTIES.some((x) => x.id === p.id)) MOCK_PROPERTIES.push(p);
  });
})();

/** Vuelve las propiedades de la demo a su estado original. */
export const resetDemoProperties = () => {
  try { localStorage.removeItem(OVERLAY_KEY); } catch { /* nada */ }
  window.location.reload();
};

/** Propiedades que se muestran en la web (sin las ocultas desde el panel). */
export const getPublicProperties = async (): Promise<Property[]> =>
  (await getProperties()).filter(isPublished);

export const getProperties = async (): Promise<Property[]> => {
  if (!USE_FIRESTORE || !db) return MOCK_PROPERTIES;
  
  try {
    const querySnapshot = await getDocs(collection(db, 'properties'));
    if (querySnapshot.empty) return MOCK_PROPERTIES;
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Property));
  } catch (error) {
    console.error('Error fetching properties:', error);
    return MOCK_PROPERTIES;
  }
};

export const getDevelopments = async (): Promise<Development[]> => {
  if (!USE_FIRESTORE || !db) return MOCK_DEVELOPMENTS;
  
  try {
    const querySnapshot = await getDocs(collection(db, 'developments'));
    if (querySnapshot.empty) return MOCK_DEVELOPMENTS;
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Development));
  } catch (error) {
    console.error('Error fetching developments:', error);
    return MOCK_DEVELOPMENTS;
  }
};

export const getAgents = async (): Promise<Agent[]> => {
  if (!USE_FIRESTORE || !db) return MOCK_AGENTS;
  
  try {
    const querySnapshot = await getDocs(collection(db, 'agents'));
    if (querySnapshot.empty) return MOCK_AGENTS;
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Agent));
  } catch (error) {
    console.error('Error fetching agents:', error);
    return MOCK_AGENTS;
  }
};

export const getBlogPosts = async (): Promise<BlogPost[]> => {
  if (!USE_FIRESTORE || !db) return MOCK_BLOG_POSTS;
  
  try {
    const querySnapshot = await getDocs(collection(db, 'blogPosts'));
    if (querySnapshot.empty) return MOCK_BLOG_POSTS;
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BlogPost));
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return MOCK_BLOG_POSTS;
  }
};

export const getOffices = async (): Promise<Office[]> => {
  if (!USE_FIRESTORE || !db) return MOCK_OFFICES;
  return MOCK_OFFICES; // Offices might remain static or moved to DB later
};

export const addProperty = async (property: Omit<Property, 'id'>): Promise<Property | null> => {
  if (USE_FIRESTORE && db) {
    try {
      const docRef = await addDoc(collection(db, 'properties'), property);
      return { id: docRef.id, ...property };
    } catch (error) {
      console.error('Error adding property to Firestore:', error);
      return null;
    }
  } else {
    // For mock data
    const newProperty: Property = { status: 'available', ...property, id: Date.now().toString() };
    MOCK_PROPERTIES.push(newProperty);
    overlay = { ...overlay, added: [...overlay.added, newProperty] };
    persistOverlay();
    return newProperty;
  }
};

export const updateProperty = async (propertyId: string, updates: Partial<Property>): Promise<boolean> => {
  if (USE_FIRESTORE && db) {
    try {
      const docRef = doc(collection(db, 'properties'), propertyId);
      await updateDoc(docRef, updates);
      return true;
    } catch (error) {
      console.error('Error updating property in Firestore:', error);
      return false;
    }
  } else {
    // For mock data
    const propertyIndex = MOCK_PROPERTIES.findIndex(p => p.id === propertyId);
    if (propertyIndex !== -1) {
      MOCK_PROPERTIES[propertyIndex] = { ...MOCK_PROPERTIES[propertyIndex], ...updates };
      const added = overlay.added.findIndex((p) => p.id === propertyId);
      if (added !== -1) {
        const list = [...overlay.added];
        list[added] = MOCK_PROPERTIES[propertyIndex];
        overlay = { ...overlay, added: list };
      } else {
        overlay = { ...overlay, updated: { ...overlay.updated, [propertyId]: { ...overlay.updated[propertyId], ...updates } } };
      }
      persistOverlay();
      return true;
    }
    return false;
  }
};

export const deleteProperty = async (propertyId: string): Promise<boolean> => {
  if (USE_FIRESTORE && db) {
    try {
      const docRef = doc(collection(db, 'properties'), propertyId);
      await deleteDoc(docRef);
      return true;
    } catch (error) {
      console.error('Error deleting property in Firestore:', error);
      return false;
    }
  } else {
    // For mock data
    const propertyIndex = MOCK_PROPERTIES.findIndex(p => p.id === propertyId);
    if (propertyIndex !== -1) {
      MOCK_PROPERTIES.splice(propertyIndex, 1);
      const wasAdded = overlay.added.some((p) => p.id === propertyId);
      overlay = {
        updated: Object.fromEntries(Object.entries(overlay.updated).filter(([k]) => k !== propertyId)),
        added: overlay.added.filter((p) => p.id !== propertyId),
        deleted: wasAdded ? overlay.deleted : [...overlay.deleted, propertyId],
      };
      persistOverlay();
      return true;
    }
    return false;
  }
};

export const updateAgent = async (agentId: string, updates: Partial<Agent>): Promise<boolean> => {
  if (USE_FIRESTORE && db) {
    try {
      const docRef = doc(collection(db, 'agents'), agentId);
      await updateDoc(docRef, updates);
      return true;
    } catch (error) {
      console.error('Error updating agent in Firestore:', error);
      return false;
    }
  } else {
    // For mock data
    const agentIndex = MOCK_AGENTS.findIndex(a => a.id === agentId);
    if (agentIndex !== -1) {
      MOCK_AGENTS[agentIndex] = { ...MOCK_AGENTS[agentIndex], ...updates };
      return true;
    }
    return false;
  }
};

export const addBlogPost = async (blogPost: Omit<BlogPost, 'id'>): Promise<BlogPost | null> => {
  if (USE_FIRESTORE && db) {
    try {
      const docRef = await addDoc(collection(db, 'blogPosts'), blogPost);
      return { id: docRef.id, ...blogPost };
    } catch (error) {
      console.error('Error adding blog post to Firestore:', error);
      return null;
    }
  } else {
    const newPost = { id: Date.now().toString(), ...blogPost };
    MOCK_BLOG_POSTS.push(newPost);
    return newPost;
  }
};

export const updateBlogPost = async (blogPostId: string, updates: Partial<BlogPost>): Promise<boolean> => {
  if (USE_FIRESTORE && db) {
    try {
      const docRef = doc(collection(db, 'blogPosts'), blogPostId);
      await updateDoc(docRef, updates);
      return true;
    } catch (error) {
      console.error('Error updating blog post in Firestore:', error);
      return false;
    }
  } else {
    const postIndex = MOCK_BLOG_POSTS.findIndex(p => p.id === blogPostId);
    if (postIndex !== -1) {
      MOCK_BLOG_POSTS[postIndex] = { ...MOCK_BLOG_POSTS[postIndex], ...updates };
      return true;
    }
    return false;
  }
};

export const deleteBlogPost = async (blogPostId: string): Promise<boolean> => {
  if (USE_FIRESTORE && db) {
    try {
      const docRef = doc(collection(db, 'blogPosts'), blogPostId);
      await deleteDoc(docRef);
      return true;
    } catch (error) {
      console.error('Error deleting blog post from Firestore:', error);
      return false;
    }
  } else {
    const postIndex = MOCK_BLOG_POSTS.findIndex(p => p.id === blogPostId);
    if (postIndex !== -1) {
      MOCK_BLOG_POSTS.splice(postIndex, 1);
      return true;
    }
    return false;
  }
};
