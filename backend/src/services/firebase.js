const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');

let firebaseReady = false;

/**
 * Initializes Firebase Admin from a service-account file mounted outside Git.
 * Missing credentials do not prevent the API from starting; push endpoints
 * report that Firebase is unavailable until the file is configured.
 */
function initializeFirebase() {
  if (admin.apps.length > 0) {
    firebaseReady = true;
    return true;
  }

  const configuredPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  if (!configuredPath) {
    console.warn(
      'Firebase Admin is not configured. Set FIREBASE_SERVICE_ACCOUNT_PATH.'
    );
    return false;
  }

  const serviceAccountPath = path.resolve(configuredPath);
  if (!fs.existsSync(serviceAccountPath)) {
    console.warn(
      'Firebase service-account file was not found:',
      serviceAccountPath
    );
    return false;
  }

  try {
    const serviceAccount = JSON.parse(
      fs.readFileSync(serviceAccountPath, 'utf8')
    );

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });

    firebaseReady = true;
    console.info('Firebase Admin initialized');
    return true;
  } catch (error) {
    console.error('Firebase Admin initialization failed:', error.message);
    firebaseReady = false;
    return false;
  }
}

function isFirebaseConfigured() {
  return firebaseReady && admin.apps.length > 0;
}

async function sendPushToToken(token, notification) {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase Admin is not configured');
  }

  return admin.messaging().send({
    token,
    notification: {
      title: notification.title,
      body: notification.body,
    },
    android: {
      priority: 'high',
    },
  });
}

module.exports = {
  initializeFirebase,
  isFirebaseConfigured,
  sendPushToToken,
};
