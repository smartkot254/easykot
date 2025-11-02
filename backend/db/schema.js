const { pgTable, text, timestamp, boolean, integer } = require('drizzle-orm/pg-core');

// Users table - for super admins and authenticated users
const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull().default('admin'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  lastLogin: timestamp('last_login'),
});

// Cameras table
const cameras = pgTable('cameras', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  location: text('location'),
  rtspUrl: text('rtsp_url').notNull(),
  streamMode: text('stream_mode').notNull().default('local'),
  vpsStreamUrl: text('vps_stream_url'),
  vpsPushEndpoint: text('vps_push_endpoint'),
  status: text('status').notNull().default('offline'),
  addedAt: timestamp('added_at').notNull().defaultNow(),
  lastSeen: timestamp('last_seen'),
});

// Recordings table
const recordings = pgTable('recordings', {
  id: text('id').primaryKey(),
  cameraId: text('camera_id').notNull().references(() => cameras.id, { onDelete: 'cascade' }),
  cameraName: text('camera_name').notNull(),
  startTime: timestamp('start_time').notNull(),
  endTime: timestamp('end_time'),
  duration: integer('duration'),
  filePath: text('file_path').notNull(),
  fileName: text('file_name').notNull(),
  fileSize: integer('file_size'),
  shareLink: text('share_link'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

module.exports = {
  users,
  cameras,
  recordings,
};
