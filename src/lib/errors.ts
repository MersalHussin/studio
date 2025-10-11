// Defines the context for a Firestore security rule violation.
export type SecurityRuleContext = {
  // The Firestore path that was accessed (e.g., 'users/userId').
  path: string;
  // The operation that was attempted.
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  // The data that was sent with the request (for create/update operations).
  requestResourceData?: any;
};

// A custom error class for Firestore permission errors.
// This class encapsulates the context of the error, which can be used
// for detailed logging and developer feedback.
export class FirestorePermissionError extends Error {
  public context: SecurityRuleContext;

  constructor(context: SecurityRuleContext) {
    // Construct a detailed error message for developers.
    const message = `Firestore Permission Denied: The following request was denied by security rules:
    - Operation: ${context.operation}
    - Path: ${context.path}
    - Data: ${JSON.stringify(context.requestResourceData || {}, null, 2)}`;
    
    super(message);
    this.name = 'FirestorePermissionError';
    this.context = context;

    // This is for correctly setting the prototype in environments like TypeScript.
    Object.setPrototypeOf(this, FirestorePermissionError.prototype);
  }

  toString() {
    return `The following request was denied by Firestore Security Rules:
{
  "operation": "${this.context.operation}",
  "path": "${this.context.path}",
  "resource": ${JSON.stringify(this.context.requestResourceData || null, 2)}
}`;
  }
}
