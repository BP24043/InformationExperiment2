class ClientManager {
  constructor() {
    this.clients = new Set();
  }

  add(client) {
    this.clients.add(client);
  }

  remove(client) {
    this.clients.delete(client);
  }

  getClientCount() {
    return this.clients.size;
  }
}

export { ClientManager };
