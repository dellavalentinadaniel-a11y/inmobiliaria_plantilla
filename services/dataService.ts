import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import { MOCK_PROPERTIES, MOCK_DEVELOPMENTS, MOCK_AGENTS, MOCK_OFFICES, MOCK_BLOG_POSTS } from './mockData';
import { Property, Development, Agent, Office, BlogPost } from '../types';

// Toggle this to use real Firestore data
const USE_FIRESTORE = false;

// Convert mock data to Argentine Pesos (ARS) in runtime
const convertToArs = (p: Property): Property => {
  if (p.currency === 'USD') {
    return {
      ...p,
      currency: 'ARS',
      price: p.price * 1000 // Tasa de conversión de prueba: 1 USD = 1000 ARS
    };
  }
  return p;
};

const convertDevToArs = (d: Development): Development => {
  if (d.currency === 'USD') {
    return {
      ...d,
      currency: 'ARS',
      priceFrom: d.priceFrom * 1000
    };
  }
  return d;
};

// Local storage simulated DB with converted ARS prices
let localProperties = MOCK_PROPERTIES.map(convertToArs);
let localDevelopments = MOCK_DEVELOPMENTS.map(convertDevToArs);

export const getProperties = async (): Promise<Property[]> => {
  if (!USE_FIRESTORE || !db) return localProperties;
  
  try {
    const querySnapshot = await getDocs(collection(db, 'properties'));
    if (querySnapshot.empty) return localProperties;
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Property));
  } catch (error) {
    console.error('Error fetching properties:', error);
    return localProperties;
  }
};

export const getDevelopments = async (): Promise<Development[]> => {
  if (!USE_FIRESTORE || !db) return localDevelopments;
  
  try {
    const querySnapshot = await getDocs(collection(db, 'developments'));
    if (querySnapshot.empty) return localDevelopments;
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Development));
  } catch (error) {
    console.error('Error fetching developments:', error);
    return localDevelopments;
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
    const newProperty = { 
      id: Date.now().toString(), 
      ...property, 
      status: 'available' as const 
    };
    const converted = convertToArs(newProperty as Property);
    localProperties.push(converted);
    return converted;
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
    const propertyIndex = localProperties.findIndex(p => p.id === propertyId);
    if (propertyIndex !== -1) {
      const updated = { ...localProperties[propertyIndex], ...updates };
      localProperties[propertyIndex] = convertToArs(updated);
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
    const propertyIndex = localProperties.findIndex(p => p.id === propertyId);
    if (propertyIndex !== -1) {
      localProperties.splice(propertyIndex, 1);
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
