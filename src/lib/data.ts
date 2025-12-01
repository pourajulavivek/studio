

import { db } from './firebase';
import { collection, getDocs, query, where, getDoc, doc, addDoc, updateDoc, setDoc, orderBy, limit } from 'firebase/firestore';
import placeholderImages from '@/app/lib/placeholder-images.json';
import { geohashQueryBounds, distanceBetween } from 'geofire-common';

export type User = {
    id: string;
    uid: string;
    name: string;
    email: string;
    role: 'farmer' | 'adopter' | 'admin' | 'bulkBuyer' | 'deliveryPerson';
    location?: string;
    latitude?: number;
    longitude?: number;
    geohash?: string; // For GeoFire queries
    story?: string;
    createdAt: any;
    imageUrl?: string;
    farmingPractices?: string;
    needs?: string[];
    // Bulk Buyer specific fields
    businessName?: string;
    contactPerson?: string;
    phoneNumber?: string;
    gstNumber?: string;
    companyType?: string;
    isVerified?: boolean;
    monthlyOrderStats?: { month: string; totalOrders: number; totalVolume: number }[];
    preferredSuppliers?: { id: string; name: string; location: string }[];
    // Farmer specific fields
    crops?: string[];
}

export type PricingTier = {
    minQty: number;
    maxQty?: number;
    pricePerKg: number;
};

export type Crop = {
  id:string;
  name: string;
  type: 'Vegetable' | 'Fruit' | 'Grain';
  region: string;
  farmerId: string;
  imageUrl: string;
  description: string;
  isOrganic: boolean;
  adoptionGoal: number; // Represents price for sorting
  adoptionRaised: number;
  estimatedHarvestDate: string;
  pricingTiers?: PricingTier[];
};

export type Update = {
    id: string;
    cropId: string;
    farmerId: string;
    text: string;
    imageUrl?: string;
    createdAt: any;
};

export type RecurringOrderProduct = {
  cropId: string;
  quantity: number;
}

export type RecurringOrderTemplate = {
    id: string;
    bulkBuyerId: string;
    templateName: string;
    products: RecurringOrderProduct[];
    schedule: {
        dayOfWeek: string;
        time: string;
    };
    createdAt: any;
}

export type Adoption = {
  id: string;
  adopterId: string;
  adopterName: string;
  cropId: string;
  cropName: string;
  farmerId: string;
  amount: number;
  status: 'pending' | 'approved' | 'denied';
  createdAt: any;
};


export async function getAllPlaceholderImages() {
  return placeholderImages;
}

// Generic error handler for Firestore
function handleFirestoreError(error: any, context: string): Error {
    console.error(`Firestore error in ${context}:`, error);
    let message = 'An unknown error occurred.';
    
    // Check for Firebase-specific error properties
    if (typeof error === 'object' && error !== null && 'code' in error) {
        switch (error.code) {
            case 'permission-denied':
            case 'unauthenticated':
                message = `permission-denied: Your Firestore security rules are blocking this request. This is the most common error. Please check your rules in the Firebase console for the action: ${context}.`;
                break;
            case 'not-found':
                message = `database not found: The required Firestore database does not exist. Context: ${context}.`;
                break;
            case 'unavailable':
                message = `offline: The client is offline or cannot reach Firestore. Context: ${context}.`;
                break;
            case 'unimplemented':
                 message = `permission-denied: This query is not supported by your security rules' indexes. Please check your rules for ${context}.`;
                 break;
            default:
                message = `Firebase Error (${error.code}): ${error.message}. Context: ${context}.`;
                break;
        }
    } else if (error instanceof Error) {
        message = error.message;
    } else {
        message = String(error);
    }
    
    return new Error(message);
}


// Generic fetch function with improved error handling
async function fetchCollection<T>(collectionName: string, options: { orderBy?: string, direction?: 'asc' | 'desc' } = {}): Promise<T[]> {
    try {
        const collectionRef = collection(db, collectionName);
        const q = options.orderBy 
            ? query(collectionRef, orderBy(options.orderBy, options.direction || 'asc'))
            : collectionRef;
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
    } catch (error) {
        throw handleFirestoreError(error, `fetching (listing) collection '${collectionName}'`);
    }
}


async function fetchDocumentById<T>(collectionName: string, id: string): Promise<T | null> {
    try {
        const docRef = doc(db, collectionName, id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            return { id: docSnap.id, ...docSnap.data() } as T;
        } else {
            console.warn(`No document with ID ${id} in ${collectionName}.`);
            return null;
        }
    } catch (error) {
        throw handleFirestoreError(error, `fetching (getting) document '${id}' from '${collectionName}'`);
    }
}

export async function getCropsByFarmer(farmerId: string): Promise<Crop[]> {
     try {
        const q = query(collection(db, 'crops'), where('farmerId', '==', farmerId));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Crop));
    } catch (error) {
         throw handleFirestoreError(error, `querying crops for farmer '${farmerId}'`);
    }
};

export async function addCrop(cropData: Omit<Crop, 'id'>): Promise<Crop> {
  try {
    const docRef = await addDoc(collection(db, 'crops'), cropData);
    return { id: docRef.id, ...cropData };
  } catch (error) {
    throw handleFirestoreError(error, 'adding a new crop');
  }
}

export async function addUpdate(updateData: Omit<Update, 'id'>): Promise<Update> {
  try {
    const docRef = await addDoc(collection(db, 'updates'), {
        ...updateData,
        createdAt: new Date(),
    });
    return { id: docRef.id, ...updateData, createdAt: new Date() };
  } catch (error) {
    throw handleFirestoreError(error, 'adding a new update');
  }
}

export async function getUpdatesByCrop(cropId: string, options: { limit?: number } = {}): Promise<Update[]> {
    try {
        const q = query(
            collection(db, 'updates'), 
            where('cropId', '==', cropId), 
            orderBy('createdAt', 'desc'),
            ...(options.limit ? [limit(options.limit)] : [])
        );
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Update));
    } catch (error) {
         throw handleFirestoreError(error, `querying updates for crop '${cropId}'`);
    }
}

export async function addUser(userData: Omit<User, 'id'>): Promise<User> {
  try {
    await setDoc(doc(db, "users", userData.uid), userData);
    return { id: userData.uid, ...userData };
  } catch (error) {
    throw handleFirestoreError(error, 'adding a new user');
  }
}

export async function updateUser(userId: string, data: Partial<User>): Promise<void> {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, data);
  } catch (error) {
    throw handleFirestoreError(error, `updating user '${userId}'`);
  }
}

export async function addRecurringOrderTemplate(templateData: Omit<RecurringOrderTemplate, 'id'>): Promise<RecurringOrderTemplate> {
  try {
    const docRef = await addDoc(collection(db, 'recurringOrderTemplates'), templateData);
    return { id: docRef.id, ...templateData };
  } catch (error) {
    throw handleFirestoreError(error, 'adding a new recurring order template');
  }
}

export async function addAdoption(adoptionData: Omit<Adoption, 'id'>): Promise<Adoption> {
  try {
    const docRef = await addDoc(collection(db, 'adoptions'), adoptionData);
    return { id: docRef.id, ...adoptionData };
  } catch (error) {
    throw handleFirestoreError(error, 'adding a new adoption record');
  }
}

export async function updateAdoptionStatus(adoptionId: string, status: 'approved' | 'denied'): Promise<void> {
  try {
    const adoptionRef = doc(db, 'adoptions', adoptionId);
    await updateDoc(adoptionRef, { status });
  } catch (error) {
    throw handleFirestoreError(error, `updating adoption status for '${adoptionId}'`);
  }
}

export async function getAdoptions(status?: 'pending' | 'approved' | 'denied'): Promise<Adoption[]> {
  try {
    const adoptionsRef = collection(db, 'adoptions');
    const q = status 
      ? query(adoptionsRef, where('status', '==', status), orderBy('createdAt', 'desc'))
      : query(adoptionsRef, orderBy('createdAt', 'desc'));
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Adoption));
  } catch (error) {
    throw handleFirestoreError(error, `querying adoptions with status '${status}'`);
  }
}


export async function getNearbyFarmers(center: [number, number], radiusInM: number): Promise<User[]> {
    try {
        const radiusInKm = radiusInM / 1000;
        const bounds = geohashQueryBounds(center, radiusInM);
        const promises: Promise<any>[] = [];
        
        for (const b of bounds) {
            const q = query(
                collection(db, 'users'),
                where('role', '==', 'farmer'),
                orderBy('geohash'),
                where('geohash', '>=', b[0]),
                where('geohash', '<=', b[1])
            );
            promises.push(getDocs(q));
        }
        
        const snapshots = await Promise.all(promises);
        const matchingDocs: User[] = [];
        const seenIds = new Set();
        
        snapshots.forEach(snap => {
            snap.forEach((doc: { id: any; data: () => any; }) => {
                if (seenIds.has(doc.id)) return;
                seenIds.add(doc.id);

                const farmer = { id: doc.id, ...doc.data() } as User;
                
                if (farmer.latitude && farmer.longitude) {
                    const docCoords: [number, number] = [farmer.latitude, farmer.longitude];
                    const distanceInKm = distanceBetween(docCoords, center);
                    
                    if (distanceInKm <= radiusInKm) {
                        matchingDocs.push(farmer);
                    }
                }
            });
        });
        
        return matchingDocs;
    } catch(error) {
        throw handleFirestoreError(error, `querying nearby farmers`);
    }
}


export const getUserById = (id: string) => fetchDocumentById<User>('users', id);
export const getFarmers = async (): Promise<User[]> => {
    try {
        const q = query(collection(db, 'users'), where('role', '==', 'farmer'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as User));
    } catch (error) {
        throw handleFirestoreError(error, "querying farmers from 'users' collection");
    }
}
export const getCrops = async (): Promise<Crop[]> => fetchCollection<Crop>('crops');
export const getFarmerById = (id: string) => fetchDocumentById<User>('users', id);
export const getCropById = async (id: string): Promise<Crop | null> => fetchDocumentById<Crop>('crops', id);
