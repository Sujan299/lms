// User and Authority interfaces
export interface User {
  _id: string;
  name: string;
  className: string;
  rollNumber: string;
  email: string;
  phone?: string;
  profileImage?: {
    url: string;
    publicId: string;
  };
  verified: boolean;
}

export interface Authority {
  _id: string;
  name: string;
  email: string;
  role: "Class Teacher" | "Principal" | "Department Head" | "Warden";
  isBlocked?: boolean;
}

// Leave interface - using string for userId to avoid circular reference
export interface Leave {
  id?: string;
  _id?: string;
  name?: string;
  className?: string;
  rollNumber?: string;
  leaveType: string;
  type?: string;
  fromDate: string | Date;
  toDate: string | Date;
  reason: string;
  toWhom?: string;
  authority?: string;
  status: "Pending" | "Approved" | "Rejected";
  appliedAt?: string | Date;
  priority?: number;
  canEdit?: boolean;
  userId?: string; // Changed to string to avoid circular reference
  remarks?: string;
  confirmationCode?: string;
  otherAuthority?: string;
  otherLeaveType?: string;
}

// Leave stats interface
export interface LeaveStats {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
}

// Pagination interface
export interface PaginationMeta {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Paginated response interface
export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
}

// Message interface
export interface Message {
  _id?: string;
  senderId: string;
  senderType: "student" | "authority";
  senderName: string;
  message: string;
  timestamp: string | Date;
}

// Chat interface - using string IDs to avoid circular references
export interface Chat {
  _id: string;
  studentId: string; // Changed to string to avoid circular reference
  authorityId: string; // Changed to string to avoid circular reference
  leaveId?: string; // Changed to string to avoid circular reference
  status: "pending" | "accepted" | "declined" | "closed";
  requestedBy: "student" | "authority";
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

// Type exports for convenience
export type { User as UserType };
export type { Authority as AuthorityType };
export type { Leave as LeaveType };
export type { Chat as ChatType };
export type { Message as MessageType };
