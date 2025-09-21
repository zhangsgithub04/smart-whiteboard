export interface User {
  _id?: string;
  email: string;
  password: string;
  createdAt: Date;
}

export interface AuthSession {
  user: {
    id: string;
    email: string;
  };
  expires: string;
}

export interface PromptSubmission {
  _id?: string;
  userId: string;
  userEmail: string;
  description: string;
  systemPrompt: string;
  aiProvider: 'openai' | 'gemini';
  output: any;
  success: boolean;
  error?: string;
  timestamp: Date;
}
