// src/services/notificationService.ts
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { UserNotification } from '../types/user';
import { getStoredItem, setStoredItem } from '../lib/utils';

const NOTIFICATIONS_STORAGE_KEY = 'mangaverse_notifications';

const DEFAULT_NOTIFICATIONS: UserNotification[] = [
  {
    id: 'notif-1',
    user_id: 'usr-kenji-01',
    type: 'chapter',
    title: 'New Chapter Published',
    message: 'Chapter 2 of "Moonlit Ronin" has been published successfully.',
    link: '/read/moonlit-ronin/chapter-2',
    read: false,
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'notif-2',
    user_id: 'usr-kenji-01',
    type: 'follow',
    title: 'New Follower',
    message: 'Ayumi Takahashi started following your creator profile.',
    link: '/profile/ayumi_tales',
    read: false,
    created_at: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'notif-3',
    user_id: 'usr-kenji-01',
    type: 'comment',
    title: 'New Comment on Moonlit Ronin',
    message: 'Ayumi commented: "The sword fight sequences in Chapter 1 are breathtaking!"',
    link: '/manga/moonlit-ronin',
    read: true,
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

export async function getUserNotifications(userId: string): Promise<UserNotification[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) return [];
    return (data as any) || [];
  }

  const all = getStoredItem<UserNotification[]>(NOTIFICATIONS_STORAGE_KEY, DEFAULT_NOTIFICATIONS);
  return all.filter((n) => n.user_id === userId);
}

export async function markNotificationAsRead(notificationId: string): Promise<void> {
  if (isSupabaseConfigured) {
    await supabase.from('notifications').update({ read: true }).eq('id', notificationId);
    return;
  }

  const all = getStoredItem<UserNotification[]>(NOTIFICATIONS_STORAGE_KEY, DEFAULT_NOTIFICATIONS);
  const updated = all.map((n) => (n.id === notificationId ? { ...n, read: true } : n));
  setStoredItem(NOTIFICATIONS_STORAGE_KEY, updated);
}

export async function markAllNotificationsAsRead(userId: string): Promise<void> {
  if (isSupabaseConfigured) {
    await supabase.from('notifications').update({ read: true }).eq('user_id', userId);
    return;
  }

  const all = getStoredItem<UserNotification[]>(NOTIFICATIONS_STORAGE_KEY, DEFAULT_NOTIFICATIONS);
  const updated = all.map((n) => (n.user_id === userId ? { ...n, read: true } : n));
  setStoredItem(NOTIFICATIONS_STORAGE_KEY, updated);
}
