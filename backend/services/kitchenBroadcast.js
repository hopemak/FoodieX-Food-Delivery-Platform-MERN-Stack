// Shared kitchen SSE broadcast — imported by both orderController and waiterController
// to avoid circular dependency

const kitchenClients = new Set();

export const addKitchenClient = (res) => kitchenClients.add(res);
export const removeKitchenClient = (res) => kitchenClients.delete(res);

export const notifyKitchen = (data) => {
  if (kitchenClients.size === 0) return;
  const payload = `data: ${JSON.stringify(data)}\n\n`;
  kitchenClients.forEach(res => { try { res.write(payload); } catch {} });
};

export const getKitchenClients = () => kitchenClients;
