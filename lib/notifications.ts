import webpush from 'web-push';

const vapidDetails = {
    publicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '',
    privateKey: process.env.VAPID_PRIVATE_KEY || '',
    subject: process.env.VAPID_SUBJECT || 'mailto:admin@example.com',
};

if (vapidDetails.publicKey && vapidDetails.privateKey) {
    webpush.setVapidDetails(
        vapidDetails.subject,
        vapidDetails.publicKey,
        vapidDetails.privateKey
    );
}

export interface NotificationPayload {
    title: string;
    body: string;
    icon?: string;
    badge?: string;
    data?: any;
    tag?: string;
}

export async function sendPushNotification(
    subscription: any,
    payload: NotificationPayload
): Promise<boolean> {
    if (!vapidDetails.publicKey || !vapidDetails.privateKey) {
        console.warn('Web Push not configured');
        return false;
    }

    try {
        await webpush.sendNotification(
            subscription,
            JSON.stringify(payload)
        );
        return true;
    } catch (error) {
        console.error('Push notification error:', error);
        return false;
    }
}

export async function sendNotificationToUser(
    user: any,
    payload: NotificationPayload
): Promise<boolean> {
    if (!user.pushSubscription || !user.notifications?.push) {
        return false;
    }

    return sendPushNotification(user.pushSubscription, payload);
}
