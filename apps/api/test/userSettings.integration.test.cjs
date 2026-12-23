const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { after, before, test } = require('node:test');

const { NestFactory } = require('@nestjs/core');
const sharp = require('sharp');
const z = require('zod');

const { createApiClient } = require('@stagegate/apiClient');
const { isManagedUserAvatarUrl } = require('@stagegate/contracts');

// This suite creates only its own disposable accounts in the local demo emulators.
Object.assign(process.env, {
  NODE_ENV: 'test',
  FIREBASE_MODE: 'emulator',
  FIREBASE_PROJECT_ID: 'demo-stagegate',
  FIREBASE_STORAGE_BUCKET: 'demo-stagegate.firebasestorage.app',
  FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080',
  FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099',
  FIREBASE_STORAGE_EMULATOR_HOST: '127.0.0.1:9199',
  STORAGE_EMULATOR_HOST: 'http://127.0.0.1:9199',
  CORS_ORIGINS: 'http://localhost:3000',
});

const { AppModule } = require('../dist/app.module');
const { configureApp } = require('../dist/configureApp');
const { FirebaseService } = require('../dist/firebase/services/firebase.service');
const { firebaseUidKey, identityEmailKey } = require('../dist/users/utils/identityKeys');
const { AvatarCleanupService } = require('../dist/userSettings/services/avatarCleanup.service');
const { AvatarStorageService } = require('../dist/userSettings/services/avatarStorage.service');

let app;
let firebase;
let baseUrl;
let token;
let account;
let userId;
let profile;
let image;

async function request(path, { body, ...options } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: body instanceof FormData ? body : JSON.stringify(body) } : {}),
  });
  const result = await response.json();

  return { status: response.status, ...result };
}

async function upload(expectedVersion, buffer = image, type = 'image/png') {
  const body = new FormData();
  body.append('file', new Blob([buffer], { type }), 'avatar.png');
  body.append('expectedVersion', expectedVersion.toString());

  return request('/users/me/avatar', { method: 'PUT', body });
}

async function storedAvatarPath() {
  return (await firebase.firestore.collection('users').doc(userId).get()).data().avatarObjectPath;
}

async function waitForAvatarDeletion(objectPath) {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (!(await firebase.storage.bucket().file(objectPath).exists())[0]) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  assert.fail('Avatar file was not deleted after the profile change.');
}

before(async () => {
  app = await NestFactory.create(AppModule, {
    logger: false,
    bodyParser: false,
    abortOnError: false,
  });
  configureApp(app);
  await app.listen(0, '127.0.0.1');
  baseUrl = `${await app.getUrl()}/api/v1`;
  firebase = app.get(FirebaseService);

  const password = `Settings-${randomUUID()}`;
  account = await firebase.auth.createUser({
    email: `settings-${randomUUID()}@stagegate.invalid`,
    password,
    emailVerified: true,
    displayName: 'Settings Test',
  });
  const signIn = await fetch(
    'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: account.email, password, returnSecureToken: true }),
    },
  );
  assert.equal(signIn.status, 200);
  token = (await signIn.json()).idToken;
  const activated = await request('/auth/activate', { method: 'POST' });
  userId = activated.data?.user.userId;
  assert.equal(activated.status, 200);
  image = await sharp({ create: { width: 32, height: 24, channels: 3, background: '#2266aa' } })
    .png()
    .toBuffer();
});

after(async () => {
  try {
    if (firebase && userId) {
      const [files] = await firebase.storage.bucket().getFiles({ prefix: `avatars/${userId}/` });
      await Promise.all(files.map((file) => file.delete({ ignoreNotFound: true })));
      const jobs = await firebase.firestore
        .collection('avatarCleanupJobs')
        .where('userId', '==', userId)
        .get();
      await Promise.all(jobs.docs.map((job) => job.ref.delete()));
      await Promise.all([
        firebase.firestore.collection('users').doc(userId).delete(),
        firebase.firestore.collection('userPreferences').doc(userId).delete(),
        firebase.firestore.collection('authUsers').doc(firebaseUidKey(account.uid)).delete(),
        firebase.firestore.collection('userEmails').doc(identityEmailKey(account.email)).delete(),
      ]);
    }
    if (firebase && account) {
      await firebase.auth.deleteUser(account.uid);
    }
  } finally {
    await app?.close();
  }
});

test('profile updates persist, refresh the session, and reject stale or invalid writes', async () => {
  const initial = await request('/users/me/profile');
  assert.equal(initial.status, 200);
  const updated = await request('/users/me/profile', {
    method: 'PATCH',
    body: { displayName: '  Updated Profile  ', expectedVersion: initial.data.version },
  });
  assert.equal(updated.status, 200);
  profile = updated.data;
  assert.equal(profile.displayName, 'Updated Profile');
  assert.equal(profile.version, initial.data.version + 1);
  assert.equal((await request('/users/me/profile')).data.displayName, 'Updated Profile');
  assert.equal((await request('/auth/me')).data.displayName, 'Updated Profile');

  const stale = await request('/users/me/profile', {
    method: 'PATCH',
    body: { displayName: 'Stale write', expectedVersion: initial.data.version },
  });
  assert.equal(stale.status, 409);
  assert.equal(stale.error.code, 'PROFILE_VERSION_CONFLICT');
  const invalid = await request('/users/me/profile', {
    method: 'PATCH',
    body: { displayName: '\u0000', expectedVersion: profile.version },
  });
  assert.equal(invalid.status, 400);
});

test('all notification preferences, theme, and timezone persist with version checks', async () => {
  const initial = await request('/users/me/preferences');
  assert.equal(initial.status, 200);
  assert.equal(initial.data.version, 0);
  const notifications = {
    emailNotifications: false,
    eventUpdates: false,
    proposalUpdates: false,
    reviewReminders: false,
    productAnnouncements: true,
  };
  const input = {
    timezone: 'Asia/Kolkata',
    language: 'en',
    theme: 'dark',
    notifications,
    expectedVersion: 0,
  };
  const updated = await request('/users/me/preferences', { method: 'PATCH', body: input });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.theme, 'dark');
  assert.equal(updated.data.timezone, input.timezone);
  assert.deepEqual(updated.data.notificationPreferences, notifications);
  assert.deepEqual((await request('/users/me/preferences')).data, updated.data);
  assert.equal(
    (await request('/users/me/preferences', { method: 'PATCH', body: input })).status,
    409,
  );
  assert.equal(
    (
      await request('/users/me/preferences', {
        method: 'PATCH',
        body: { timezone: 'Invalid/Timezone', expectedVersion: updated.data.version },
      })
    ).status,
    400,
  );
  const partial = await request('/users/me/preferences', {
    method: 'PATCH',
    body: { theme: 'light', expectedVersion: updated.data.version },
  });
  assert.equal(partial.status, 200);
  assert.deepEqual(partial.data.notificationPreferences, notifications);
});

test('avatar upload, authenticated binary display, replacement, and removal work', async () => {
  const uploaded = await upload(profile.version);
  assert.equal(uploaded.status, 200);
  profile = uploaded.data;
  assert.ok(isManagedUserAvatarUrl(profile.avatarUrl));
  const firstPath = await storedAvatarPath();
  assert.equal((await request('/users/me/profile')).data.avatarUrl, profile.avatarUrl);
  assert.equal((await request('/auth/me')).data.avatarUrl, profile.avatarUrl);

  const response = await fetch(`${baseUrl}${profile.avatarUrl}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^image\/webp/);
  assert.match(response.headers.get('cache-control'), /no-store/);
  const metadata = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
  assert.equal(metadata.width, 512);
  assert.equal(metadata.height, 512);
  assert.equal(metadata.format, 'webp');
  assert.equal((await fetch(`${baseUrl}${profile.avatarUrl}`)).status, 401);

  const client = createApiClient({ baseUrl, tokenProvider: { getToken: async () => token } });
  const content = await client.requestRaw({
    method: 'GET',
    path: '/users/me/avatar/content',
    query: { v: profile.version },
    responseType: 'arraybuffer',
    schema: z.instanceof(Buffer),
  });
  assert.ok(content.length > 0);
  await assert.rejects(
    client.requestRaw({ method: 'GET', path: 'https://example.com/avatar', schema: z.unknown() }),
    { code: 'CLIENT_INVALID_REQUEST' },
  );

  const replaced = await upload(profile.version);
  assert.equal(replaced.status, 200);
  profile = replaced.data;
  assert.notEqual(await storedAvatarPath(), firstPath);
  await waitForAvatarDeletion(firstPath);
  const secondPath = await storedAvatarPath();
  const removed = await request('/users/me/avatar', {
    method: 'DELETE',
    body: { expectedVersion: profile.version },
  });
  assert.equal(removed.status, 200);
  profile = removed.data;
  assert.equal(profile.avatarUrl, null);
  await waitForAvatarDeletion(secondPath);
  assert.equal((await request('/auth/me')).data.avatarUrl, null);
  assert.equal((await request('/users/me/avatar/content')).status, 404);
});

test('failed avatar cleanup survives and succeeds on retry', async () => {
  profile = (await upload(profile.version)).data;
  const oldPath = await storedAvatarPath();
  const storage = app.get(AvatarStorageService);
  const originalRemove = storage.remove.bind(storage);
  storage.remove = async () => {
    throw new Error('Simulated storage outage');
  };
  try {
    const removed = await request('/users/me/avatar', {
      method: 'DELETE',
      body: { expectedVersion: profile.version },
    });
    assert.equal(removed.status, 200);
    await app.get(AvatarCleanupService).processPendingJobs();
    profile = removed.data;
    assert.equal(profile.avatarUrl, null);
    assert.equal((await firebase.storage.bucket().file(oldPath).exists())[0], true);
    const jobs = await firebase.firestore
      .collection('avatarCleanupJobs')
      .where('userId', '==', userId)
      .get();
    assert.equal(jobs.size, 1);
  } finally {
    storage.remove = originalRemove;
  }
  await app.get(AvatarCleanupService).processPendingJobs();
  assert.equal((await firebase.storage.bucket().file(oldPath).exists())[0], false);
  const jobs = await firebase.firestore
    .collection('avatarCleanupJobs')
    .where('userId', '==', userId)
    .get();
  assert.equal(jobs.empty, true);
});

test('invalid images and cross-user storage paths are rejected', async () => {
  assert.equal((await upload(profile.version, Buffer.from('not an image'))).status, 422);
  const path = `avatars/${userId}/${randomUUID()}.webp`;
  await assert.rejects(
    app.get(AvatarStorageService).download('another-user', path),
    (error) => error.getStatus() === 500,
  );
  assert.equal(await storedAvatarPath(), null);
});
