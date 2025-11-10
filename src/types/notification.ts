export enum NotificationType {
  FamilyInvitation = 1,
  InvitationAccepted = 2,
  InvitationRejected = 3,
  TaskAssigned = 4,
  TaskCompleted = 5,
  TaskApproved = 6,
  TaskRejected = 7,
  RewardEarned = 8,
  RewardRedeemed = 9,
  FamilyMemberAdded = 10,
  FamilyMemberRemoved = 11,
  AchievementUnlocked = 12,
  SystemAlert = 13
}

export enum NotificationStatus {
  Unread = 1,
  Read = 2
}

export interface NotificationDto {
  id: string;
  title: string;
  message: string;
  arabicTitle?: string | null;
  arabicMessage?: string | null;
  type: NotificationType;
  status: NotificationStatus;
  readAt?: string | null;
  relatedEntityId?: string | null;
  relatedEntityType?: string | null;
  data?: string | null; // JSON string
  createdAt: string;
}

export interface NotificationData {
  familyId?: string;
  familyName?: string;
  invitationCode?: string;
  taskId?: string;
  taskTitle?: string;
  rewardId?: string;
  rewardName?: string;
  // Add other fields as needed
}

