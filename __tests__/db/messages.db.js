/**
 * Messages, with a real database: who gets one, about what, and how many.
 */
import { renderToStaticMarkup } from 'react-dom/server';
import mongoose from 'mongoose';
import { getServerSession } from 'next-auth/next';
import connectDB from '@/config/database';
import addMessage from '@/app/actions/addMessage';
import deleteMessage from '@/app/actions/deleteMessage';
import MessagesPage from '@/app/messages/page';
import Message from '@/models/Message';
import Property from '@/models/Property';
import User from '@/models/User';
import { buildForm, missingId } from '../fixtures';

jest.mock('next-auth/next', () => ({
  __esModule: true,
  default: jest.fn(() => jest.fn()),
  getServerSession: jest.fn(),
}));

// The number at the top of the page
jest.mock('@/context/GlobalContext', () => ({
  useGlobalContext: () => ({ setUnreadCount: jest.fn() }),
}));

let owner, renter, stranger, property;

const signInAs = (user) =>
  getServerSession.mockImplementation(async (options) =>
    options.callbacks.session({ session: { user: { email: user.email } } })
  );

const send = (fields) =>
  addMessage(
    {},
    buildForm({
      property: property.id,
      name: 'Rene',
      email: 'rene@example.com',
      message: 'Is it free?',
      ...fields,
    })
  );

beforeAll(async () => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  await connectDB();
  await mongoose.connection.db.admin().ping();
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

beforeEach(async () => {
  await Promise.all([User, Property, Message].map((m) => m.deleteMany({})));
  [owner, renter, stranger] = await User.create(
    ['owner', 'renter', 'stranger'].map((username) => ({
      username,
      email: `${username}@example.com`,
    }))
  );
  property = await Property.create({
    owner: owner._id,
    name: 'A house',
    type: 'House',
    beds: 1,
    baths: 1,
    square_feet: 500,
  });
  signInAs(renter);
});

describe('a message', () => {
  it('goes to the owner of the property, whatever the form says', async () => {
    expect(await send({ recipient: stranger.id })).toEqual({ submitted: true });

    const [message, ...others] = await Message.find().lean();
    expect(others).toEqual([]);
    expect(message).toMatchObject({
      sender: renter._id,
      recipient: owner._id,
      property: property._id,
      name: 'Rene',
      email: 'rene@example.com',
      body: 'Is it free?',
      read: false,
    });
  });

  it.each([
    ['a property that is not there', { property: missingId }],
    ['something that is not an id', { property: 'abc' }],
    ['no property', { property: null }],
    ['a wrong email address', { email: 'rene' }],
    ['too long a text', { message: 'x'.repeat(2001) }],
    ['no text', { message: '' }],
  ])('is refused with %s', async (_, fields) => {
    const { error } = await send(fields);

    expect(error).toBeTruthy();
    expect(await Message.countDocuments()).toBe(0);
  });

  it('is refused to yourself', async () => {
    signInAs(owner);

    expect((await send()).error).toMatch(/yourself/);
    expect(await Message.countDocuments()).toBe(0);
  });
});

describe('the number of messages', () => {
  it('is 10 an hour for each person, also when sent at once', async () => {
    const results = await Promise.all(Array.from({ length: 25 }, () => send()));

    expect(results.filter(({ submitted }) => submitted)).toHaveLength(10);
    expect(await Message.countDocuments()).toBe(10);

    signInAs(stranger);
    expect(await send()).toEqual({ submitted: true });
  });

  it('does not go down when the owner deletes them', async () => {
    for (let i = 0; i < 10; i++) await send();
    signInAs(owner);
    for (const { _id } of await Message.find()) {
      await deleteMessage(_id.toString());
    }

    signInAs(renter);
    expect((await send()).error).toMatch(/Try again in an hour/);
  });

  it('only counts the last hour, and only messages that were sent', async () => {
    for (let i = 0; i < 12; i++) await send({ email: 'wrong' });
    for (let i = 0; i < 10; i++) await send();
    expect((await send()).error).toBeTruthy();

    // The first of the ten is now more than an hour ago
    const { messagesSentAt } = await User.findById(renter._id)
      .select('+messagesSentAt')
      .lean();
    messagesSentAt[9] = new Date(Date.now() - 61 * 60 * 1000);
    await User.updateOne({ _id: renter._id }, { messagesSentAt });

    expect(await send()).toEqual({ submitted: true });
    expect((await send()).error).toBeTruthy();
  });
});

describe('the messages page', () => {
  it('still shows a message after its property and sender are deleted', async () => {
    await send();
    await Property.deleteMany({});
    await User.deleteOne({ _id: renter._id });
    signInAs(owner);

    const html = renderToStaticMarkup(await MessagesPage());

    ['Deleted property', 'Rene', 'Is it free?', 'rene@example.com'].forEach(
      (text) => expect(html).toContain(text)
    );
  });
});
