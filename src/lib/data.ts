
import { db } from './firebase';
import { collection, getDocs, query, where, getDoc, doc, addDoc, updateDoc, setDoc } from 'firebase/firestore';

export type User = {
    id: string;
    uid: string;
    name: string;
    email: string;
    role: 'farmer' | 'adopter' | 'admin';
    location?: string;
    story?: string;
    createdAt: any;
    imageUrl?: string;
    farmingPractices?: string;
    needs?: string[];
}

export type Farmer = {
  id: string;
  name: string;
  location: string;
  locationCoords: { lat: number, lon: number };
  story: string;
  imageUrl: string;
  crops: string[];
  farmingPractices: string;
  needs: string[];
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
};

// Generic error handler for Firestore
function handleFirestoreError(error: any, context: string): Error {
    console.error(`Firestore error in ${context}:`, error);
    let message = 'An unknown error occurred.';
    
    // Check for Firebase-specific error properties
    if (typeof error === 'object' && error !== null && 'code' in error) {
        switch (error.code) {
            case 'permission-denied':
            case 'unauthenticated':
                message = `permission-denied: Your Firestore security rules are blocking this request. Please check your rules for ${context}.`;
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
async function fetchCollection<T>(collectionName: string): Promise<T[]> {
    try {
        const querySnapshot = await getDocs(collection(db, collectionName));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
    } catch (error) {
        throw handleFirestoreError(error, `fetching collection '${collectionName}'`);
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
        throw handleFirestoreError(error, `fetching document '${id}' from '${collectionName}'`);
    }
}

async function getCropsByFarmer(farmerId: string): Promise<Crop[]> {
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
    // Before adding the document, ensure the farmerId is the same as the authenticated user.
    // This check should ideally be in security rules, but can be a safeguard here.
    const docRef = await addDoc(collection(db, 'crops'), cropData);
    return { id: docRef.id, ...cropData };
  } catch (error) {
    throw handleFirestoreError(error, 'adding a new crop');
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

export const getUserById = (id: string) => fetchDocumentById<User>('users', id);
export const getFarmers = async (): Promise<Farmer[]> => {
    try {
        const q = query(collection(db, 'users'), where('role', '==', 'farmer'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as Farmer));
    } catch (error) {
        throw handleFirestoreError(error, "fetching farmers from 'users' collection");
    }
}
export const getCrops = async (): Promise<Crop[]> => fetchCollection<Crop>('crops');
export const getFarmerById = (id: string) => fetchDocumentById<User>('users', id);
export const getCropById = async (id: string): Promise<Crop | null> => fetchDocumentById<Crop>('crops', id);
export { getCropsByFarmer };
export const getAllFarmers = async (): Promise<Farmer[]> => fetchCollection<Farmer>('farmers');
export const getAllCrops = async (): Promise<Crop[]> => fetchCollection<Crop>('crops');
