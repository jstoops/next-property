/**
 * What the database really keeps and finds, which the unit tests can't show.
 */
import mongoose from 'mongoose';
import { getServerSession } from 'next-auth/next';
import connectDB from '@/config/database';
import Message from '@/models/Message';
import Property from '@/models/Property';
import User from '@/models/User';
import { authOptions } from '@/utils/authOptions';
import addProperty from '@/app/actions/addProperty';
import updateProperty from '@/app/actions/updateProperty';
import HomeProperties from '@/components/HomeProperties';
import MessagesPage from '@/app/messages/page';
import PropertiesPage from '@/app/properties/page';
import SearchResultsPage from '@/app/properties/search-results/page';
import SavedPropertiesPage from '@/app/properties/saved/page';
import { buildForm } from '../fixtures';

// The page's own data, without drawing the cards
jest.mock('@/components/PropertyCard', () => 'property-card');
jest.mock('@/components/MessageCard', () => 'message-card');

jest.mock('next-auth/next', () => ({ getServerSession: jest.fn() }));

jest.mock('@/config/cloudinary', () => ({
  __esModule: true,
  default: { uploader: { upload: jest.fn(), destroy: jest.fn() } },
}));

const cards = (node, type, prop) =>
  [node].flat(Infinity).flatMap((item) => {
    if (!item?.props) return [];
    if (item.type === type) return [item.props[prop]];
    return cards(item.props.children, type, prop);
  });
const names = (page) =>
  cards(page, 'property-card', 'property').map(({ name }) => name);

let owner;
let renter;

const listing = (fields) => ({
  owner: owner._id,
  name: 'A house',
  type: 'House',
  beds: 2,
  baths: 1,
  square_feet: 900,
  ...fields,
});

const form = (fields) =>
  buildForm({
    type: 'Condo',
    name: 'Seaside Condo',
    description: 'Ocean views',
    'location.street': '1 Bay St',
    'location.city': 'Miami',
    'location.state': 'FL',
    'location.zipcode': '33101',
    beds: '2',
    baths: '1.5',
    square_feet: '1100',
    amenities: ['Wifi', 'Pool'],
    'rates.nightly': '',
    'rates.weekly': '900',
    'rates.monthly': '3000',
    'seller_info.name': 'Ada',
    'seller_info.email': 'ada@example.com',
    'seller_info.phone': '555-0100',
    ...fields,
  });

const saved = {
  type: 'Condo',
  name: 'Seaside Condo',
  description: 'Ocean views',
  location: { street: '1 Bay St', city: 'Miami', state: 'FL', zipcode: '33101' },
  beds: 2,
  baths: 1.5,
  square_feet: 1100,
  amenities: ['Wifi', 'Pool'],
  rates: { nightly: null, weekly: 900, monthly: 3000 },
  seller_info: { name: 'Ada', email: 'ada@example.com', phone: '555-0100' },
  images: [],
  is_featured: false,
};

beforeAll(async () => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  await connectDB();
  // connectDB only logs a failure, so ask for an answer
  await mongoose.connection.db.admin().ping();
  await User.init();
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

beforeEach(async () => {
  await Promise.all([User, Property, Message].map((m) => m.deleteMany({})));
  [owner, renter] = await User.create([
    { email: 'owner@example.com', username: 'owner' },
    { email: 'renter@example.com', username: 'renter' },
  ]);
  getServerSession.mockResolvedValue({
    user: { id: owner.id, email: owner.email },
  });
});

describe('a property', () => {
  it('is saved as typed, with numbers as numbers', async () => {
    await expect(addProperty(form())).rejects.toThrow('NEXT_REDIRECT');

    // As the database has it, without the model
    const [property] = await mongoose.connection
      .collection('properties')
      .find()
      .toArray();
    expect(property).toMatchObject(saved);
    expect(property.owner).toEqual(owner._id);
    expect(property.createdAt).toBeInstanceOf(Date);
  });

  it('is refused without what it must have', async () => {
    await expect(addProperty(form({ name: '' }))).rejects.toThrow(
      'validation failed'
    );
    await expect(addProperty(form({ beds: 'many' }))).rejects.toThrow(
      'validation failed'
    );
    expect(await Property.countDocuments()).toBe(0);
  });

  it('is changed by the form, and keeps its pictures', async () => {
    const { id } = await Property.create(
      listing({ images: ['/a.jpg'], is_featured: true })
    );

    await expect(updateProperty(id, form())).rejects.toThrow('NEXT_REDIRECT');

    const property = await mongoose.connection
      .collection('properties')
      .findOne();
    expect(property).toMatchObject({
      ...saved,
      images: ['/a.jpg'],
      is_featured: true,
    });
    expect(property.updatedAt > property.createdAt).toBe(true);
  });
});

describe('finding properties', () => {
  const day = (number) => new Date(Date.UTC(2026, 0, number));

  it('shows the 3 newest on the home page, newest first', async () => {
    await Property.create(
      [2, 4, 1, 3].map((n) => listing({ name: `${n}`, createdAt: day(n) }))
    );

    expect(names(await HomeProperties())).toEqual(['4', '3', '2']);
  });

  it('shows 9 on a page, each once', async () => {
    await Property.create(
      Array.from({ length: 11 }, (_, n) => listing({ name: `${n}` }))
    );

    const first = names(await PropertiesPage({ searchParams: {} }));
    const second = names(await PropertiesPage({ searchParams: { page: '2' } }));

    expect(first).toHaveLength(9);
    expect(second).toHaveLength(2);
    expect(new Set([...first, ...second]).size).toBe(11);
  });

  it.each([
    [{ location: 'boston', propertyType: 'All' }, ['In Boston']],
    [{ location: '331', propertyType: 'All' }, ['In Miami']],
    [{ location: 'pool', propertyType: 'All' }, ['In Miami']],
    [{ location: 'in ', propertyType: 'condo' }, ['In Miami']],
    [{ location: 'Denver', propertyType: 'All' }, []],
  ])('searches for %j', async (searchParams, expected) => {
    await Property.create([
      listing({ name: 'In Boston', location: { city: 'Boston' } }),
      listing({
        name: 'In Miami',
        type: 'Condo',
        description: 'Has a pool',
        location: { zipcode: '33101' },
      }),
    ]);

    expect(names(await SearchResultsPage({ searchParams }))).toEqual(expected);
  });
});

describe('messages and accounts', () => {
  it('shows unread messages first, with the property and sender', async () => {
    const property = await Property.create(listing());
    await Message.create(
      [
        ['read', true],
        ['new', false],
      ].map(([body, read]) => ({
        sender: renter._id,
        recipient: owner._id,
        property: property._id,
        name: 'Rene',
        email: renter.email,
        body,
        read,
      }))
    );

    const messages = cards(await MessagesPage(), 'message-card', 'message');

    expect(messages.map(({ body }) => body)).toEqual(['new', 'read']);
    expect(messages[0]).toMatchObject({
      sender: { _id: renter.id, username: 'renter' },
      property: { _id: property.id, name: 'A house' },
    });
  });

  it('shows saved properties, without those that were deleted', async () => {
    const [kept, deleted] = await Property.create([
      listing({ name: 'Kept' }),
      listing({ name: 'Deleted' }),
    ]);
    await User.updateOne(
      { _id: owner._id },
      { bookmarks: [kept._id, deleted._id] }
    );
    await deleted.deleteOne();

    expect(names(await SavedPropertiesPage())).toEqual(['Kept']);
  });

  it('makes one account for an email', async () => {
    const profile = { email: 'new@example.com', name: 'New Person' };

    await authOptions.callbacks.signIn({ profile });
    await authOptions.callbacks.signIn({ profile });

    expect(await User.countDocuments({ email: profile.email })).toBe(1);
    await expect(
      User.create({ email: profile.email, username: 'again' })
    ).rejects.toThrow('Email already exists');
  });
});
