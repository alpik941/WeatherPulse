import * as functions from 'firebase-functions';
import admin from 'firebase-admin';

// Initialize Admin SDK once
try { admin.app(); } catch { admin.initializeApp(); }
const db = admin.firestore();
const messaging = admin.messaging();

/**
 * sendDailyForecast - Cloud Scheduler trigger
 * Runs every hour to check for users with daily forecast enabled at current time.
 */
export const sendDailyForecast = functions.pubsub
  .schedule('every 60 minutes')
  .onRun(async () => {
    console.log('[sendDailyForecast] START');
    const now = new Date();
    const currentHour = now.getHours().toString().padStart(2, '0');
    const currentMinute = Math.floor(now.getMinutes() / 15) * 15; // Round to nearest 15min
    const timeSlot = `${currentHour}:${currentMinute.toString().padStart(2, '0')}`;

    try {
      // 1. Query all users
      const usersSnap = await db.collection('users').get();
      
      for (const userDoc of usersSnap.docs) {
        const userId = userDoc.id;
        // 2. Get notification settings for this user
        const notifSnap = await db.collection('users').doc(userId).collection('notifications').get();
        
        for (const notifDoc of notifSnap.docs) {
          const settings = notifDoc.data();
          if (!settings.dailyForecast?.enabled) continue;
          if (settings.dailyForecast.time !== timeSlot) continue;

          // 3. Fetch user's FCM tokens
          const tokensSnap = await db.collection('fcmTokens').where('userId', '==', userId).get();
          const tokens = tokensSnap.docs.map((d: any) => d.data().token).filter(Boolean);
          if (!tokens.length) continue;

          // 4. Build notification payload (example: generic forecast message)
          const message = {
            notification: {
              title: 'Прогноз погоды на сегодня',
              body: `Доброе утро! Проверьте погоду в вашем городе.`,
              icon: '/weather-icons/clear-day.svg',
            },
            data: {
              type: 'daily_forecast',
              locationId: settings.locationId || '',
              deepLink: '/',
            },
          };

          // 5. Send multicast
          if (tokens.length) {
            await messaging.sendEachForMulticast({
              tokens,
              ...message,
            });
            console.log(`[sendDailyForecast] Sent to user ${userId}, ${tokens.length} tokens`);
          }
        }
      }
    } catch (e) {
      console.error('[sendDailyForecast] Error:', e);
    }
    console.log('[sendDailyForecast] DONE');
  });

/**
 * sendSevereWeatherAlert - Firestore trigger on creation of a weather alert document.
 */
export const sendSevereWeatherAlert = functions.firestore
  .document('weatherAlerts/{alertId}')
  .onCreate(async (snap: any, context: any) => {
    const alert = snap.data();
    console.log('[sendSevereWeatherAlert] New alert', alert);
    
    try {
      // 1. Find all users with favoriteLocations matching alert.locationId
      const usersSnap = await db.collection('users').get();
      const affectedTokens: string[] = [];

      for (const userDoc of usersSnap.docs) {
        const userId = userDoc.id;
        const favsSnap = await db.collection('users').doc(userId).collection('favoriteLocations')
          .where('id', '==', alert.locationId).get();
        
        if (favsSnap.empty) continue;

        // User has this location in favorites; get tokens
        const tokensSnap = await db.collection('fcmTokens').where('userId', '==', userId).get();
        tokensSnap.docs.forEach((d: any) => {
          const token = d.data().token;
          if (token) affectedTokens.push(token);
        });
      }

      if (!affectedTokens.length) {
        console.log('[sendSevereWeatherAlert] No affected users');
        return;
      }

      // 2. Build alert message
      const message = {
        notification: {
          title: alert.title || 'Экстренное предупреждение о погоде',
          body: alert.body || 'Проверьте детали в приложении',
          icon: '/weather-icons/alert.svg',
        },
        data: {
          type: 'severe_weather',
          severity: alert.severity || 'medium',
          locationId: alert.locationId || '',
          deepLink: `/?alert=${context.params.alertId}`,
        },
      };

      // 3. Send multicast
      await messaging.sendEachForMulticast({
        tokens: affectedTokens,
        ...message,
      });
      console.log(`[sendSevereWeatherAlert] Sent to ${affectedTokens.length} tokens`);
    } catch (e) {
      console.error('[sendSevereWeatherAlert] Error:', e);
    }
  });

/**
 * cleanupStaleTokens - scheduled function to remove tokens not used for >30 days.
 */
export const cleanupStaleTokens = functions.pubsub
  .schedule('every 24 hours')
  .onRun(async () => {
    console.log('[cleanupStaleTokens] START');
    try {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 30);

      const staleSnap = await db.collection('fcmTokens')
        .where('lastUsed', '<', admin.firestore.Timestamp.fromDate(cutoff))
        .get();

      const batch = db.batch();
      staleSnap.docs.forEach((doc: any) => batch.delete(doc.ref));
      await batch.commit();

      console.log(`[cleanupStaleTokens] Deleted ${staleSnap.size} stale tokens`);
    } catch (e) {
      console.error('[cleanupStaleTokens] Error:', e);
    }
    console.log('[cleanupStaleTokens] DONE');
  });
