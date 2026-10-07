import { EventEmitter } from 'events';

class ErrorEmitter extends EventEmitter {
  emitError(error: Error) {
    this.emit('error', error);
  }
}

export const errorEmitter = new ErrorEmitter();
