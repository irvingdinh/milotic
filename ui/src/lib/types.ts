import type { Timestamp } from "firebase/firestore";

export interface UserProfile {
  email: string;
  displayName: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
