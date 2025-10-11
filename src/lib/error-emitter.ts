import { EventEmitter } from 'events';

// This is a simple event emitter that allows different parts of the application
// to communicate with each other without being directly coupled. We use it here
// to broadcast Firestore permission errors from data service files to a
// listener component in the UI.
export const errorEmitter = new EventEmitter();
