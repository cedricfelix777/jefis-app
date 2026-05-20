
export type UserRole = 'admin' | 'editor' | 'viewer';

export interface TeamMember {
  id: string;
  name: string;
  role: UserRole;
  joinedAt: any;
}

export interface BusinessGroup {
  id: string;
  adminId: string;
  businessName: string;
  teamMembers: TeamMember[];
  inviteCodes: string[];
  soloMode: boolean;
  targetAmount: number;
  createdAt: any;
}

export interface ProgressEntry {
  id: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  type: 'income' | 'expense';
  status: 'completed' | 'pending' | 'reviewed';
  memberId: string;
  memberName: string;
  timestamp: any;
  action: 'created' | 'edited' | 'restored';
}

export interface Comment {
  id: string;
  entryId: string;
  memberId: string;
  memberName: string;
  text: string;
  timestamp: any;
}
