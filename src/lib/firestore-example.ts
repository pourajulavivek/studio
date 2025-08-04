import { doc, getDoc } from "firebase/firestore"; 
import { db } from "./firebase";

/**
 * Fetches a single document by its ID from a specified collection.
 * 
 * @param collectionName The name of the collection (e.g., 'users').
 * @param id The ID of the document to fetch.
 * @returns The document data if it exists, otherwise null.
 */
export async function getDocById(collectionName: string, id: string) {
  // Log the current online status of the browser
  if (navigator.onLine) {
    console.log("Client is online. Attempting to fetch document.");
  } else {
    console.log("Client is offline. Firestore will rely on its cache or fail if persistence is disabled.");
  }

  const docRef = doc(db, collectionName, id);

  try {
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      console.log("Document data:", docSnap.data());
      return docSnap.data();
    } else {
      // doc.data() will be undefined in this case
      console.log("No such document!");
      return null;
    }
  } catch (error: any) {
    // This will catch errors such as permission denied or network issues.
    // The specific error for "client is offline" is often caught internally by Firestore
    // if persistence is enabled, but if disabled or the initial connection fails,
    // it can manifest as a network error here.
    if (error.code === 'unavailable') {
        console.error("Failed to get document because the client is offline or cannot reach Firestore.", error);
    } else {
        console.error("An error occurred while fetching the document:", error);
    }
    return null;
  }
}
