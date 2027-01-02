/**
 * @jest-environment node
 */
import connectDB from '@/config/database';
import Message from '@/models/Message';
import { getSessionUser } from '@/utils/getSessionUser';
import { revalidatePath } from 'next/cache';
import addMessage from '@/app/actions/addMessage';
import deleteMessage from '@/app/actions/deleteMessage';
import markMessageAsRead from '@/app/actions/markMessageAsRead';
import getUnreadMessageCount from '@/app/actions/getUnreadMessageCount';
import Property from '@/models/Property';
import User from '@/models/User';
import {
  buildForm,
  messageId,
  missingId,
  objectId,
  propertyId,
  sessionUser,
} from '../fixtures';

jest.mock('@/config/database', () => ({
  __esModule: true,
  default: jest.fn(() => Promise.resolve()),
}));

jest.mock('@/utils/getSessionUser', () => ({
  getSessionUser: jest.fn(),
}));

jest.mock('@/models/Message', () => ({
  __esModule: true,
  default: { create: jest.fn(), findById: jest.fn(), countDocuments: jest.fn() },
}));

jest.mock('@/models/Property', () => ({
  __esModule: true,
  default: { findById: jest.fn() },
}));

jest.mock('@/models/User', () => ({
  __esModule: true,
  default: { updateOne: jest.fn() },
}));

describe('message actions', () => {
  beforeEach(() => {
    connectDB.mockClear();
    getSessionUser.mockReset();
    revalidatePath.mockClear();
    Message.create.mockReset();
    Message.findById.mockReset();
    Message.countDocuments.mockReset();
  });

  describe('addMessage', () => {
    const fields = {
      property: propertyId,
      name: ' Grace Hopper ',
      email: 'grace@example.com',
      phone: '555-0199',
      message: 'Is the condo available in June?',
    };
    const owner = objectId('user-2');
    const property = { _id: objectId(propertyId), owner };
    const find = (found) =>
      Property.findById.mockReturnValue({
        lean: jest.fn().mockResolvedValue(found),
      });

    beforeEach(() => {
      getSessionUser.mockResolvedValue(sessionUser);
      find(property);
      User.updateOne.mockResolvedValue({ matchedCount: 1 });
    });

    it('requires a signed-in user', async () => {
      getSessionUser.mockResolvedValue(null);

      await expect(addMessage({}, buildForm(fields))).resolves.toEqual({
        error: 'You must be logged in to send a message',
      });
      expect(Message.create).not.toHaveBeenCalled();
    });

    it('rejects a message sent to yourself', async () => {
      find({ ...property, owner: objectId(sessionUser.userId) });

      await expect(addMessage({}, buildForm(fields))).resolves.toMatchObject({
        error: 'You can not send a message to yourself',
      });
      expect(Message.create).not.toHaveBeenCalled();
    });

    it.each([missingId, 'not-an-id'])(
      'rejects a message about a property that is not there: %s',
      async (id) => {
        find(null);

        await expect(
          addMessage({}, buildForm({ ...fields, property: id }))
        ).resolves.toMatchObject({ error: 'This property is no longer listed' });
        expect(Message.create).not.toHaveBeenCalled();
      }
    );

    it('says what is wrong, and gives back what was typed', async () => {
      await expect(
        addMessage({}, buildForm({ ...fields, email: 'grace' }))
      ).resolves.toEqual({
        error: 'Enter an email address, like name@example.com',
        values: {
          name: 'Grace Hopper',
          email: 'grace',
          phone: '555-0199',
          message: 'Is the condo available in June?',
        },
      });
      expect(Message.create).not.toHaveBeenCalled();
    });

    it('rejects a message after too many', async () => {
      User.updateOne.mockResolvedValue({ matchedCount: 0 });

      await expect(addMessage({}, buildForm(fields))).resolves.toMatchObject({
        error: 'You have sent a lot of messages. Try again in an hour',
      });
      expect(Message.create).not.toHaveBeenCalled();
    });

    it('saves a message for the owner of the property', async () => {
      await expect(addMessage({}, buildForm(fields))).resolves.toEqual({
        submitted: true,
      });

      expect(Message.create).toHaveBeenCalledWith({
        sender: 'user-1',
        recipient: owner,
        property: property._id,
        name: 'Grace Hopper',
        email: 'grace@example.com',
        phone: '555-0199',
        body: 'Is the condo available in June?',
      });
    });
  });

  describe('deleteMessage', () => {
    it('refuses anything but an id', async () => {
      getSessionUser.mockResolvedValue(sessionUser);

      await expect(deleteMessage({ $ne: null })).rejects.toThrow('Message Not Found');
      expect(Message.findById).not.toHaveBeenCalled();
    });

    it('requires a signed-in user', async () => {
      getSessionUser.mockResolvedValue(null);

      await expect(deleteMessage(messageId)).rejects.toThrow('User ID is required');
    });

    it('throws when the message does not exist', async () => {
      getSessionUser.mockResolvedValue(sessionUser);
      Message.findById.mockResolvedValue(null);

      await expect(deleteMessage(missingId)).rejects.toThrow('Message Not Found');
    });

    it('throws when the user is not the recipient', async () => {
      getSessionUser.mockResolvedValue(sessionUser);
      Message.findById.mockResolvedValue({
        recipient: { toString: () => 'someone-else' },
        deleteOne: jest.fn(),
      });

      await expect(deleteMessage(messageId)).rejects.toThrow('Unauthorized');
    });

    it('deletes a message owned by the recipient', async () => {
      const message = {
        recipient: { toString: () => sessionUser.userId },
        deleteOne: jest.fn().mockResolvedValue(undefined),
      };
      getSessionUser.mockResolvedValue(sessionUser);
      Message.findById.mockResolvedValue(message);

      await expect(deleteMessage(messageId)).resolves.toBeUndefined();

      expect(revalidatePath).toHaveBeenCalledWith('/messages', 'page');
      expect(message.deleteOne).toHaveBeenCalled();
    });
  });

  describe('markMessageAsRead', () => {
    it('refuses anything but an id', async () => {
      getSessionUser.mockResolvedValue(sessionUser);

      await expect(markMessageAsRead({ $ne: null })).rejects.toThrow('Message not found');
      expect(Message.findById).not.toHaveBeenCalled();
    });

    it('requires a signed-in user', async () => {
      getSessionUser.mockResolvedValue({ userId: 'user-1' });

      await expect(markMessageAsRead(messageId)).rejects.toThrow('User ID is required');
    });

    it('throws when the message does not exist', async () => {
      getSessionUser.mockResolvedValue(sessionUser);
      Message.findById.mockResolvedValue(null);

      await expect(markMessageAsRead(missingId)).rejects.toThrow(
        'Message not found'
      );
    });

    it('throws when someone else marks the message', async () => {
      getSessionUser.mockResolvedValue(sessionUser);
      const message = {
        recipient: { toString: () => 'someone-else' },
        save: jest.fn(),
      };
      Message.findById.mockResolvedValue(message);

      await expect(markMessageAsRead(messageId)).rejects.toThrow('Unauthorized');

      expect(message.save).not.toHaveBeenCalled();
      expect(revalidatePath).not.toHaveBeenCalled();
    });

    it.each([
      [false, true],
      [true, false],
    ])('toggles read from %s to %s', async (initial, expected) => {
      const message = {
        recipient: { toString: () => sessionUser.userId },
        read: initial,
        save: jest.fn().mockResolvedValue(undefined),
      };
      getSessionUser.mockResolvedValue(sessionUser);
      Message.findById.mockResolvedValue(message);

      await expect(markMessageAsRead(messageId)).resolves.toBe(expected);

      expect(message.read).toBe(expected);
      expect(revalidatePath).toHaveBeenCalledWith('/messages', 'page');
      expect(message.save).toHaveBeenCalled();
    });
  });

  describe('getUnreadMessageCount', () => {
    it('requires a signed-in user', async () => {
      getSessionUser.mockResolvedValue(null);

      await expect(getUnreadMessageCount()).resolves.toEqual({
        error: 'User ID is required',
      });
    });

    it('counts unread messages for the recipient', async () => {
      getSessionUser.mockResolvedValue(sessionUser);
      Message.countDocuments.mockResolvedValue(3);

      await expect(getUnreadMessageCount()).resolves.toEqual({ count: 3 });
      expect(Message.countDocuments).toHaveBeenCalledWith({
        recipient: 'user-1',
        read: false,
      });
    });
  });
});
