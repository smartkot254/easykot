const { db } = require('./index');
const { cameras, recordings } = require('./schema');
const { eq } = require('drizzle-orm');

class DatabaseStorage {
  // Camera operations
  async createCamera(cameraData) {
    const [camera] = await db
      .insert(cameras)
      .values({
        id: cameraData.id,
        name: cameraData.name,
        location: cameraData.location || null,
        rtspUrl: cameraData.rtspUrl,
        streamMode: cameraData.streamMode || 'local',
        vpsStreamUrl: cameraData.vpsStreamUrl || null,
        vpsPushEndpoint: cameraData.vpsPushEndpoint || null,
        status: cameraData.status || 'offline',
        addedAt: new Date(),
        lastSeen: cameraData.lastSeen || null,
      })
      .returning();
    return camera;
  }

  async getCamera(id) {
    const [camera] = await db
      .select()
      .from(cameras)
      .where(eq(cameras.id, id));
    return camera || null;
  }

  async getAllCameras() {
    return await db.select().from(cameras);
  }

  async updateCamera(id, updates) {
    const [camera] = await db
      .update(cameras)
      .set({
        ...updates,
        lastSeen: updates.lastSeen || new Date(),
      })
      .where(eq(cameras.id, id))
      .returning();
    return camera;
  }

  async deleteCamera(id) {
    const [deleted] = await db
      .delete(cameras)
      .where(eq(cameras.id, id))
      .returning();
    return deleted;
  }

  // Recording operations
  async createRecording(recordingData) {
    const [recording] = await db
      .insert(recordings)
      .values({
        id: recordingData.id,
        cameraId: recordingData.cameraId,
        cameraName: recordingData.cameraName,
        startTime: recordingData.startTime,
        endTime: recordingData.endTime || null,
        duration: recordingData.duration || null,
        filePath: recordingData.filePath,
        fileName: recordingData.fileName,
        fileSize: recordingData.fileSize || null,
        shareLink: recordingData.shareLink || null,
        createdAt: new Date(),
      })
      .returning();
    return recording;
  }

  async getRecording(id) {
    const [recording] = await db
      .select()
      .from(recordings)
      .where(eq(recordings.id, id));
    return recording || null;
  }

  async getAllRecordings() {
    return await db.select().from(recordings);
  }

  async updateRecording(id, updates) {
    const [recording] = await db
      .update(recordings)
      .set(updates)
      .where(eq(recordings.id, id))
      .returning();
    return recording;
  }

  async deleteRecording(id) {
    const [deleted] = await db
      .delete(recordings)
      .where(eq(recordings.id, id))
      .returning();
    return deleted;
  }

  async getRecordingsByCameraId(cameraId) {
    return await db
      .select()
      .from(recordings)
      .where(eq(recordings.cameraId, cameraId));
  }
}

module.exports = new DatabaseStorage();
