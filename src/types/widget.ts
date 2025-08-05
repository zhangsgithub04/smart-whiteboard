export interface Widget {
  _id: string;
  type: 'circle' | 'rectangle' | 'diamond' | 'sticky_note' | 'text' | 'image';
  label: string;
  role: string;
  x: number;
  y: number;
  width: number;
  height: number;
  incoming?: string[];
  outgoing?: string[];
}

export interface Connection {
  from: string;
  to: string;
  type: 'arrow' | 'line';
}

export interface DiagramData {
  widgets: Widget[];
  connections: Connection[];
}

export interface GenerationRequest {
  description: string;
}

export interface GenerationResponse {
  widgets: Widget[];
  success: boolean;
  error?: string;
}