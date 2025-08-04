import { db } from './firebase';
import { collection, getDocs, query, where, getDoc, doc } from 'firebase/firestore';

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

// Generic fetch function with improved error handling
async function fetchCollection<T>(collectionName: string): Promise<T[]> {
    try {
        const querySnapshot = await getDocs(collection(db, collectionName));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
    } catch (error) {
        console.error(`Error fetching ${collectionName}:`, error);
        // Re-throw the error to be caught by the calling component
        if (error instanceof Error && error.message.includes('permission-denied') || error.message.includes('PERMISSION_DENIED')) {
             throw new Error('Firestore API is not enabled. Please enable it in the Google Cloud console.');
        }
        throw new Error(`Failed to fetch data from ${collectionName}.`);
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
        console.error(`Error fetching document ${id} from ${collectionName}:`, error);
        if (error instanceof Error && error.message.includes('permission-denied') || error.message.includes('PERMISSION_DENIED')) {
             throw new Error('Firestore API is not enabled. Please enable it in the Google Cloud console.');
        }
        throw new Error(`Failed to fetch document ${id} from ${collectionName}.`);
    }
}

async function fetchCropsByFarmer(farmerId: string): Promise<Crop[]> {
     try {
        const q = query(collection(db, 'crops'), where('farmerId', '==', farmerId));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Crop));
    } catch (error) {
        console.error(`Error fetching crops for farmer ${farmerId}:`, error);
        if (error instanceof Error && error.message.includes('permission-denied') || error.message.includes('PERMISSION_DENIED')) {
             throw new Error('Firestore API is not enabled. Please enable it in the Google Cloud console.');
        }
        throw new Error(`Failed to fetch crops for farmer ${farmerId}.`);
    }
};


export const getFarmers = async (): Promise<Farmer[]> => fetchCollection<Farmer>('farmers');
export const getCrops = async (): Promise<Crop[]> => fetchCollection<Crop>('crops');
export const getFarmerById = async (id: string): Promise<Farmer | null> => fetchDocumentById<Farmer>('farmers', id);
export const getCropById = async (id: string): Promise<Crop | null> => fetchDocumentById<Crop>('crops', id);
export const getCropsByFarmer = async (farmerId: string): Promise<Crop[]> => fetchCropsByFarmer(farmerId);
export const getAllFarmers = async (): Promise<Farmer[]> => fetchCollection<Farmer>('farmers');
export const getAllCrops = async (): Promise<Crop[]> => fetchCollection<Crop>('crops');