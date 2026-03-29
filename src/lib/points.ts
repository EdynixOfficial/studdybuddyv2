import { UserProfile } from '../types';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../firebase';

export const XP_PER_LEVEL = 1000;

export function calculateLevel(experience: number) {
  return Math.floor(experience / XP_PER_LEVEL) + 1;
}

export function getXPForNextLevel(experience: number) {
  return XP_PER_LEVEL - (experience % XP_PER_LEVEL);
}

export function getProgressToNextLevel(experience: number) {
  return ((experience % XP_PER_LEVEL) / XP_PER_LEVEL) * 100;
}

export async function awardPoints(uid: string, amount: number, reason: string) {
  const userRef = doc(db, 'users', uid);
  
  // In a real app, you'd also log the transaction to a subcollection
  await updateDoc(userRef, {
    points: increment(amount),
    experience: increment(amount * 10), // 1 point = 10 XP
  });

  console.log(`Awarded ${amount} points for: ${reason}`);
}
