export interface Audit {
  id: string;
  action: string;
  details?: any;
  user: {
    id: string;
    username: string;
  };
  timestamp: string; // ISO string
}

