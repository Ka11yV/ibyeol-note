export const resultPath = (id: string, token: string) => `/r/${id}?t=${encodeURIComponent(token)}`;
export const tarotPath = (id: string, token: string) => `/tarot/r/${id}?t=${encodeURIComponent(token)}`;
