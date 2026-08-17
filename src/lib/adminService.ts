import {
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { User, Trip } from '../types';

export const ADMIN_UID = 'XC8gCPzcvGMKBiIfRc5Q6X59VV63';

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role?: string;
  status?: 'active' | 'suspended';
  profile_image?: string;
  created_at: string;
  filesCount: number;
  files: AdminUserFile[];
  tripsCount: number;
}

export interface AdminUserFile {
  id: string;
  name: string;
  url: string;
  size?: string;
  type: 'profile_image' | 'reservation_ticket' | 'trip_cover' | 'document';
  sourceTitle: string;
  uploadedAt?: string;
  tripId?: string;
}

/**
 * Checks whether a given UID is the system Admin UID
 */
export function checkIsAdmin(uid?: string | null): boolean {
  if (!uid) return false;
  return uid === ADMIN_UID;
}

/**
 * Loads all users from Firestore along with their uploaded files and metadata (Admin only)
 */
export async function getAdminUsersAndFiles(): Promise<AdminUserRecord[]> {
  const currentUid = auth.currentUser?.uid;
  if (!checkIsAdmin(currentUid)) {
    throw new Error('Unauthorized: Admin access required.');
  }

  try {
    // 1. Fetch all user documents
    const usersCollection = collection(db, 'users');
    const userSnapshots = await getDocs(usersCollection);
    
    // 2. Fetch all trips to extract user attached files & trip covers
    const tripsCollection = collection(db, 'trips');
    const tripSnapshots = await getDocs(tripsCollection);
    
    const tripsByUser: Record<string, Trip[]> = {};
    tripSnapshots.forEach((docSnap) => {
      const trip = docSnap.data() as Trip;
      if (trip && trip.user_id) {
        if (!tripsByUser[trip.user_id]) {
          tripsByUser[trip.user_id] = [];
        }
        tripsByUser[trip.user_id].push(trip);
      }
    });

    const userList: AdminUserRecord[] = [];

    userSnapshots.forEach((docSnap) => {
      const u = docSnap.data() as User & { status?: 'active' | 'suspended' };
      const uid = docSnap.id || u.id;
      const userTrips = tripsByUser[uid] || [];
      const files: AdminUserFile[] = [];

      // A. Profile avatar if uploaded / custom base64 or storage url
      if (u.profile_image) {
        files.push({
          id: `file-avatar-${uid}`,
          name: `${u.name || 'User'} Profile Avatar`,
          url: u.profile_image,
          size: u.profile_image.startsWith('data:') ? 'Custom Upload' : 'External/Cloud',
          type: 'profile_image',
          sourceTitle: 'Account Profile Photo',
          uploadedAt: u.created_at,
        });
      }

      // B. Scan all user trips for attachments & tickets
      userTrips.forEach((trip) => {
        // If trip has cover image
        if (trip.cover_image && (trip.cover_image.startsWith('data:') || trip.cover_image.startsWith('http'))) {
          files.push({
            id: `file-cover-${trip.id}`,
            name: `${trip.title || 'Trip'} Banner Image`,
            url: trip.cover_image,
            size: trip.cover_image.startsWith('data:') ? 'Uploaded Image' : 'Cloud Photo',
            type: 'trip_cover',
            sourceTitle: `Trip: ${trip.destination || trip.title}`,
            uploadedAt: trip.created_at,
            tripId: trip.id,
          });
        }
      });

      userList.push({
        id: uid,
        name: u.name || 'Anonymous Traveler',
        email: u.email || 'No email provided',
        role: u.role || (uid === ADMIN_UID ? 'admin' : 'user'),
        status: u.status || 'active',
        profile_image: u.profile_image,
        created_at: u.created_at || new Date().toISOString(),
        filesCount: files.length,
        files,
        tripsCount: userTrips.length,
      });
    });

    // If the admin user himself isn't in the list yet, include them
    if (currentUid && !userList.some((u) => u.id === currentUid)) {
      userList.unshift({
        id: currentUid,
        name: auth.currentUser?.displayName || 'Primary Administrator',
        email: auth.currentUser?.email || 'admin@travelwise.ai',
        role: 'admin',
        status: 'active',
        created_at: auth.currentUser?.metadata.creationTime || new Date().toISOString(),
        filesCount: 0,
        files: [],
        tripsCount: 0,
      });
    }

    return userList;
  } catch (error) {
    console.error('Failed to load admin user directory from Firestore:', error);
    throw error;
  }
}

/**
 * Update user role (Admin action)
 */
export async function updateUserRoleAsAdmin(userId: string, newRole: string): Promise<void> {
  const currentUid = auth.currentUser?.uid;
  if (!checkIsAdmin(currentUid)) throw new Error('Unauthorized: Admin access required.');
  
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    role: newRole,
    updated_at: new Date().toISOString(),
  });
}

/**
 * Update user status (e.g. active vs suspended) (Admin action)
 */
export async function updateUserStatusAsAdmin(userId: string, status: 'active' | 'suspended'): Promise<void> {
  const currentUid = auth.currentUser?.uid;
  if (!checkIsAdmin(currentUid)) throw new Error('Unauthorized: Admin access required.');
  
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    status,
    updated_at: new Date().toISOString(),
  });
}

/**
 * Delete a user profile and their data from Firestore (Admin action)
 */
export async function deleteUserAsAdmin(userId: string): Promise<void> {
  const currentUid = auth.currentUser?.uid;
  if (!checkIsAdmin(currentUid)) throw new Error('Unauthorized: Admin access required.');
  if (userId === ADMIN_UID) throw new Error('Cannot delete primary administrator account.');

  // 1. Delete user trips
  const tripsCol = collection(db, 'trips');
  const q = query(tripsCol, where('user_id', '==', userId));
  const snap = await getDocs(q);
  const deletePromises: Promise<void>[] = [];
  snap.forEach((d) => {
    deletePromises.push(deleteDoc(doc(db, 'trips', d.id)));
  });
  await Promise.all(deletePromises);

  // 2. Delete user doc
  const userRef = doc(db, 'users', userId);
  await deleteDoc(userRef);
}

/**
 * Get all trips for a specific user (Admin inspection)
 */
export async function getUserTripsForAdmin(userId: string): Promise<Trip[]> {
  const currentUid = auth.currentUser?.uid;
  if (!checkIsAdmin(currentUid)) throw new Error('Unauthorized: Admin access required.');

  const tripsCol = collection(db, 'trips');
  const q = query(tripsCol, where('user_id', '==', userId));
  const snap = await getDocs(q);
  const list: Trip[] = [];
  snap.forEach((d) => list.push(d.data() as Trip));
  return list;
}

/**
 * Delete a trip on behalf of admin moderation
 */
export async function deleteTripAsAdmin(tripId: string): Promise<void> {
  const currentUid = auth.currentUser?.uid;
  if (!checkIsAdmin(currentUid)) throw new Error('Unauthorized: Admin access required.');

  const tripRef = doc(db, 'trips', tripId);
  await deleteDoc(tripRef);
}

/**
 * Delete a file or avatar as admin
 */
export async function deleteFileAsAdmin(file: AdminUserFile, userId: string): Promise<void> {
  const currentUid = auth.currentUser?.uid;
  if (!checkIsAdmin(currentUid)) throw new Error('Unauthorized: Admin access required.');

  if (file.type === 'profile_image') {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      profile_image: '',
      updated_at: new Date().toISOString(),
    });
  } else if (file.type === 'trip_cover' && file.tripId) {
    const tripRef = doc(db, 'trips', file.tripId);
    await updateDoc(tripRef, {
      cover_image: '',
      updated_at: new Date().toISOString(),
    });
  }
}

