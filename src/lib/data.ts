import { db } from './firebase';
import { collection, getDocs, query, where, getDoc, doc, addDoc } from 'firebase/firestore';

export type User = {
    id: string;
    uid: string;
    name: string;
    email: string;
    role: 'farmer' | 'adopter' | 'admin';
    location?: string;
    story?: string;
    createdAt: any;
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
    if (error instanceof Error) {
        if (error.message.includes('permission-denied') || error.message.includes('PERMISSION_DENIED')) {
            return new Error('Firestore API is not enabled. Please enable it in the Google Cloud console.');
        }
        if (error.message.includes('not-found') || error.message.includes('NOT_FOUND')) {
            return new Error('Firestore database not found. Please create a database in the Firebase console.');
        }
        if (error.message.includes('offline')) {
            return new Error('The application is offline or cannot connect to Firestore. Please check your internet connection and ensure the Firestore API is enabled and a database has been created.');
        }
    }
    return new Error(`An unknown error occurred while fetching data for ${context}.`);
}


// Generic fetch function with improved error handling
async function fetchCollection<T>(collectionName: string): Promise<T[]> {
    try {
        const querySnapshot = await getDocs(collection(db, collectionName));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
    } catch (error) {
        throw handleFirestoreError(error, collectionName);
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
        throw handleFirestoreError(error, `document ${id} from ${collectionName}`);
    }
}

async function fetchCropsByFarmer(farmerId: string): Promise<Crop[]> {
     try {
        const q = query(collection(db, 'crops'), where('farmerId', '==', farmerId));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Crop));
    } catch (error) {
         throw handleFirestoreError(error, `crops for farmer ${farmerId}`);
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

export const getUserById = async (id: string): Promise<User | null> => fetchDocumentById<User>('users', id);
export const getFarmers = async (): Promise<Farmer[]> => fetchCollection<Farmer>('farmers');
export const getCrops = async (): Promise<Crop[]> => fetchCollection<Crop>('crops');
export const getFarmerById = async (id: string): Promise<Farmer | null> => fetchDocumentById<Farmer>('farmers', id);
export const getCropById = async (id: string): Promise<Crop | null> => fetchDocumentById<Crop>('crops', id);
export const getCropsByFarmer = async (farmerId: string): Promise<Crop[]> => fetchCropsByFarmer(farmerId);
export const getAllFarmers = async (): Promise<Farmer[]> => fetchCollection<Farmer>('farmers');
export const getAllCrops = async (): Promise<Crop[]> => fetchCollection<Crop>('crops');
