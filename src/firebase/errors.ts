export class FirestorePermissionError extends Error {
  constructor(message?: string) {
    super(message || 'Permission denied for Firestore operation.');
    this.name = 'FirestorePermissionError';
  }
}
