export type Screen = 'dashboard' | 'combine' | 'download' | 'split' | 'compress';
export type TransitionType = 'none' | 'push' | 'push_back';

export interface ProcessedFile {
  name: string;
  url: string;
  size: number;
  pages?: number;
  originalScreen?: Screen;
}
