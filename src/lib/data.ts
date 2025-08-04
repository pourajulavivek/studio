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

// Mock data has been removed. The app now relies solely on Firestore.
const farmersData: Farmer[] = [];
const cropsData: Crop[] = [];

async function fetchCollection<T>(collectionName: string): Promise<T[]> {
  try {
    const querySnapshot = await getDocs(collection(db, collectionName));
    if (querySnapshot.empty) {
        console.warn(`No documents found in ${collectionName} collection.`);
        return [];
    }
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
  } catch (error) {
    console.error(`Error fetching ${collectionName}:`, error);
    // On error, return an empty array instead of mock data.
    return [];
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
         // On error, return null instead of mock data.
        return null;
    }
}


export const getFarmers = async (): Promise<Farmer[]> => fetchCollection<Farmer>('farmers');
export const getCrops = async (): Promise<Crop[]> => fetchCollection<Crop>('crops');

export const getFarmerById = async (id: string): Promise<Farmer | null> => fetchDocumentById<Farmer>('farmers', id);
export const getCropById = async (id: string): Promise<Crop | null> => fetchDocumentById<Crop>('crops', id);

export const getCropsByFarmer = async (farmerId: string): Promise<Crop[]> => {
     try {
        const q = query(collection(db, 'crops'), where('farmerId', '==', farmerId));
        const querySnapshot = await getDocs(q);
         if (querySnapshot.empty) {
            console.warn(`No crops found for farmer ID ${farmerId}.`);
            return [];
        }
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Crop));
    } catch (error) {
        console.error(`Error fetching crops for farmer ${farmerId}:`, error);
        return []; // Fallback to empty array
    }
};

// Functions to get all farmers/crops for client components that need them all for filtering
export const getAllFarmers = async (): Promise<Farmer[]> => fetchCollection<Farmer>('farmers');
export const getAllCrops = async (): Promise<Crop[]> => fetchCollection<Crop>('crops');
