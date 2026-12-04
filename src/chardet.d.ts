declare module 'chardet' {
  export interface Match {
    confidence: number;
    name: string;
    lang?: string;
  }

  export function analyse(buffer: Uint8Array): Match[];
  export function detect(buffer: Uint8Array): string | null;

  const chardet: {
    analyse: typeof analyse;
    detect: typeof detect;
  };
  export default chardet;
}
