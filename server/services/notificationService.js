import Notification from '../models/Notification.js';
import User from '../models/User.js';

class NotificationService {
  /**
   * Create a single notification for a specific user
   * 
   * @param {Object} params
   * @param {string} params.userId - Recipient User ObjectId
   * @param {string} params.message - Notification message content
   * @param {string} [params.type='info'] - Type: info | alert | report_update | route_assignment | overflow_warning
   * @returns {Promise<Object>} Created notification document
   */
  async sendNotification({ userId, message, type = 'info' }) {
    try {
      if (!userId || !message) return null;

      const notification = await Notification.create({
        userId,
        message: message.trim(),
        type,
        isRead: false,
      });

      return notification;
    } catch (error) {
      console.error(`[Notification Service Error]: ${error.message}`);
      return null;
    }
  }

  /**
   * Notify all system administrators
   * 
   * @param {string} message
   * @param {string} [type='alert']
   */
  async notifyAdmins(message, type = 'alert') {
    try {
      const adminUsers = await User.find({ role: 'admin' }).select('_id');
      if (adminUsers.length === 0) return;

      const notificationDocs = adminUsers.map((admin) => ({
        userId: admin._id,
        message: message.trim(),
        type,
        isRead: false,
      }));

      await Notification.insertMany(notificationDocs);
    } catch (error) {
      console.error(`[Notify Admins Error]: ${error.message}`);
    }
  }
}

export default new NotificationService();
