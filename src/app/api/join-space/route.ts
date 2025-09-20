'use server';

import {NextRequest, NextResponse} from 'next/server';
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  arrayUnion,
  doc,
} from 'firebase/firestore';
import { app } from '@/lib/firebase-config';

// Get a Firestore instance
const db = getFirestore(app);

export async function POST(req: NextRequest) {
  try {
    const {className, userId} = await req.json();

    if (!className || !userId) {
      return NextResponse.json(
        {success: false, message: 'Class name and user ID are required.'},
        {status: 400}
      );
    }

    const spacesRef = collection(db, 'spaces');
    const q = query(spacesRef, where('name', '==', className));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return NextResponse.json(
        {success: false, message: 'Class not found.'},
        {status: 404}
      );
    }

    const spaceDoc = querySnapshot.docs[0];
    const spaceId = spaceDoc.id;
    const spaceDocRef = doc(db, 'spaces', spaceId);

    // Add the user to the members array of the space
    await updateDoc(spaceDocRef, {
      members: arrayUnion(userId),
    });

    return NextResponse.json({
      success: true,
      message: 'Successfully joined class.',
      space: {id: spaceId, ...spaceDoc.data()},
    });
  } catch (error) {
    console.error('Error joining space:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      {success: false, message: errorMessage},
      {status: 500}
    );
  }
}
