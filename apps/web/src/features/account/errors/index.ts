export class AccountSessionChangedError extends Error {
  constructor() {
    super('Your session has changed. Start the operation again.');

    this.name = 'AccountSessionChangedError';
  }
}
