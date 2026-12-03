export type AccountRole =
  | "user"
  | "admin"
  | "airline_moderator"
  | "hotel_moderator";

export type AccountStatus = "active" | "suspended" | "deactivated";

export interface Account {
  _id: string;
  name: string;
  email: string;
  role: AccountRole;
  status: AccountStatus;
  createdAt: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface AccountsQuery {
  page: number;
  limit: number;
  search?: string;
  role?: AccountRole | "";
  status?: AccountStatus | "";
}

export const ROLE_LABELS: Record<AccountRole, string> = {
  user: "User",
  admin: "Admin",
  airline_moderator: "Airline moderator",
  hotel_moderator: "Hotel moderator",
};

export const STATUS_LABELS: Record<AccountStatus, string> = {
  active: "Active",
  suspended: "Suspended",
  deactivated: "Deactivated",
};