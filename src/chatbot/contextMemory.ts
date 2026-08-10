export interface ChatContext {
  lastOrderId?: string;
  lastPromoCode?: string;
}

const context: ChatContext = {};

export function getContext() {
  return context;
}

export function updateContext(data: Partial<ChatContext>) {
  Object.assign(context, data);
}

export function clearContext() {
  context.lastOrderId = undefined;
  context.lastPromoCode = undefined;
}