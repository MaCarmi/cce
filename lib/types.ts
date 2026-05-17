export type TransactionType = "entrata" | "uscita";

export interface User {
  id: number;
  name: string;
}

export interface Transaction {
  id: number;
  amount: number;
  type: TransactionType;
  description: string;
  user_id: number;
  created_at: string;
  users?: { name: string };
}

export interface Settings {
  id: number;
  current_capital: number;
}

export type Database = {
  public: {
    Tables: {
      users: {
        Row: { id: number; name: string };
        Insert: { id?: number; name: string };
        Update: { id?: number; name?: string };
        Relationships: [];
      };
      transactions: {
        Row: {
          id: number;
          amount: number;
          type: string;
          description: string;
          user_id: number;
          created_at: string;
        };
        Insert: {
          id?: number;
          amount: number;
          type: string;
          description: string;
          user_id: number;
          created_at?: string;
        };
        Update: {
          id?: number;
          amount?: number;
          type?: string;
          description?: string;
          user_id?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "transactions_user_id_fkey";
            columns: ["user_id"];
            referencedRelation: "users";
            referencedColumns: ["id"];
          }
        ];
      };
      settings: {
        Row: { id: number; current_capital: number };
        Insert: { id?: number; current_capital: number };
        Update: { id?: number; current_capital?: number };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
