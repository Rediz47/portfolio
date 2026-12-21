declare module '*.png' {
  const src: string;
  export default src;
}

declare module '*.jpg' {
  const src: string;
  export default src;
}

declare module '*.jpeg' {
  const src: string;
  export default src;
}

declare module '*.avif' {
  const src: string;
  export default src;
}

interface PuterChatResponse {
  message?: {
    content?: string;
  };
  text?: string;
  toString(): string;
}

interface Window {
  puter?: {
    ai: {
      chat: (prompt: string, options?: { model?: string }) => Promise<PuterChatResponse>;
    };
  };
}
