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
  userId?: string;
  remarks?: string;
  confirmationCode?: string;
  otherAuthority?: string;
  otherLeaveType?: string;
}

export interface LeaveStats {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
}

export interface PaginationMeta {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
}

export interface Message {
  _id?: string;
  senderId: string;
  senderType: "student" | "authority";
  senderName: string;
  message?: string;
  timestamp: string | Date;
  file?: {
    name: string;
    type: string;
    data: string;
  };
}

export interface Chat {
  _id: string;
  studentId: string;
  authorityId: string;
  leaveId?: string; 
  status: "pending" | "accepted" | "declined" | "closed";
  requestedBy: "student" | "authority";
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

export type { User as UserType };
export type { Authority as AuthorityType };
export type { Leave as LeaveType };
export type { Chat as ChatType };
export type { Message as MessageType };
