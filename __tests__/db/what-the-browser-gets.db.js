/**
 * What each page sends to the browser, compared with what it shows.
 *
 * Everything that is handed to a client component ('use client') is in the page's
 * source, shown or not. So each one has a list here of what it may get, and a
 * new one without a list fails.
 */
import fs from 'fs';
import path from 'path';
import { isValidElement } from 'react';
import mongoose from 'mongoose';
import { getServerSession } from 'next-auth/next';
import connectDB from '@/config/database';
import Message from '@/models/Message';
import Property from '@/models/Property';
import User from '@/models/User';

jest.mock('next-auth/next', () => ({
  __esModule: true,
  default: jest.fn(() => jest.fn()),
  getServerSession: jest.fn(),
}));

jest.mock('@/config/cloudinary', () => ({ __esModule: true, default: {} }));

// Need a browser
jest.mock('@/components/PropertyMap', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('@/components/PropertyImages', () => ({
  __esModule: true,
  default: () => null,
}));

const root = process.cwd();
const load = (file) => require(path.join(root, file)).default;

const filesIn = (folder) =>
  fs
    .readdirSync(path.join(root, folder), { recursive: true })
    .map((file) => path.posix.join(folder, file.split(path.sep).join('/')))
    .filter((file) => /\.(js|jsx)$/.test(file));

const isClient = (file) =>
  /^\s*['"]use client['"]/.test(fs.readFileSync(path.join(root, file), 'utf8'));

// Our own components, by what they export
let components;

// Goes through a page like the server does: it runs the server components, and
// writes down what the client components are given
const sentBy = async (node, sent = {}) => {
  if (Array.isArray(node)) {
    for (const child of node) await sentBy(child, sent);
  } else if (isValidElement(node)) {
    const ours = components.get(node.type);

    if (ours?.client) {
      const { children, ...props } = node.props;
      sent[ours.name] = { ...sent[ours.name], ...pathsIn(props) };
      await sentBy(children, sent);
    } else if (ours) {
      await sentBy(await node.type(node.props), sent);
    } else {
      await sentBy(node.props.children, sent);
    }
  }
  return sent;
};

// { property: { rates: { weekly: 1 } } } gives { 'property.rates.weekly': 1 }
const pathsIn = (value, at = '') => {
  const isPlain =
    value !== null && typeof value === 'object' && !Array.isArray(value);
  const isList =
    Array.isArray(value) && value.some((item) => typeof item === 'object');

  if (!isPlain && !isList) return { [at]: value };

  return Object.assign(
    {},
    ...Object.entries(value).map(([key, item]) =>
      pathsIn(item, isList ? `${at}[]` : at ? `${at}.${key}` : key)
    )
  );
};

const people = { owner: 'owner@example.com', renter: 'renter@example.com' };

const signInAs = (person) =>
  getServerSession.mockImplementation(async (options) =>
    person
      ? options.callbacks.session({
          session: { user: { email: people[person], name: person } },
        })
      : null
  );

let ids;

const PRIVATE = {
  seller_info: {
    name: 'Private Seller',
    email: 'private@example.com',
    phone: '555-0199',
  },
};

// --- What each page may send ---

const location = ['street', 'city', 'state', 'zipcode'].map(
  (key) => `property.location.${key}`
);

const pages = {
  'app/page.jsx': {
    run: () => load('app/page.jsx')(),
    sends: { PropertySearchForm: [] },
  },
  'app/properties/page.jsx': {
    run: () =>
      load('app/properties/page.jsx')({ searchParams: { pageSize: 1 } }),
    sends: {},
  },
  'app/properties/search-results/page.jsx': {
    run: () =>
      load('app/properties/search-results/page.jsx')({
        searchParams: { location: 'house', propertyType: 'All' },
      }),
    sends: { PropertySearchForm: [] },
  },
  'app/properties/[id]/page.jsx': {
    run: () =>
      load('app/properties/[id]/page.jsx')({ params: { id: ids.property } }),
    sends: {
      BookmarkButton: ['property._id'],
      ShareButtons: ['property._id', 'property.name', 'property.type'],
      // The form sends the message to this owner
      PropertyContactForm: ['property._id', 'property.owner'],
      PropertyMap: location,
      PropertyImages: ['images'],
    },
  },
  'app/properties/[id]/edit/page.jsx': {
    as: 'owner',
    run: () =>
      load('app/properties/[id]/edit/page.jsx')({
        params: { id: ids.property },
      }),
    sends: {},
  },
  'app/properties/add/page.jsx': {
    as: 'owner',
    run: () => load('app/properties/add/page.jsx')(),
    sends: {},
  },
  'app/properties/saved/page.jsx': {
    as: 'renter',
    run: () => load('app/properties/saved/page.jsx')(),
    sends: {},
  },
  'app/profile/page.jsx': {
    as: 'owner',
    run: () => load('app/profile/page.jsx')(),
    sends: {
      ProfileProperties: [
        'properties[]._id',
        'properties[].name',
        'properties[].images',
        'properties[].location.street',
        'properties[].location.city',
        'properties[].location.state',
      ],
    },
  },
  'app/messages/page.jsx': {
    as: 'owner',
    run: () => load('app/messages/page.jsx')(),
    sends: {
      MessageCard: [
        'message._id',
        'message.read',
        'message.body',
        'message.email',
        'message.phone',
        'message.createdAt',
        'message.property.name',
      ],
    },
  },
};

beforeAll(async () => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  components = new Map(
    filesIn('components').map((file) => [
      load(file),
      { name: path.basename(file, '.jsx'), client: isClient(file) },
    ])
  );

  await connectDB();
  await mongoose.connection.db.admin().ping();
  await Promise.all([User, Property, Message].map((m) => m.deleteMany({})));

  const owner = await User.create({ email: people.owner, username: 'owner' });
  const house = {
    ...PRIVATE,
    owner: owner._id,
    type: 'House',
    description: 'A house',
    location: { street: '1 Main', city: 'Boston', state: 'MA', zipcode: '02' },
    beds: 2,
    baths: 1,
    square_feet: 900,
    rates: { weekly: 100 },
    images: ['/a.jpg', '/b.jpg'],
    is_featured: true,
  };
  const [property] = await Property.create([
    { ...house, name: 'First house' },
    { ...house, name: 'Second house' },
  ]);
  const renter = await User.create({
    email: people.renter,
    username: 'renter',
    bookmarks: [property._id],
  });
  await Message.create({
    sender: renter._id,
    recipient: owner._id,
    property: property._id,
    name: 'Rene',
    email: people.renter,
    phone: '555-0100',
    body: 'Is it free?',
  });
  ids = { property: property._id.toString() };
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('what the browser gets', () => {
  it('is listed for every page', () => {
    expect(
      filesIn('app')
        .filter((file) => file.endsWith('/page.jsx'))
        .sort()
    ).toEqual(Object.keys(pages).sort());
  });

  it.each(Object.entries(pages))('%s', async (file, { as, run, sends }) => {
    signInAs(as);

    const sent = await sentBy(await run());

    expect(
      Object.fromEntries(
        Object.entries(sent).map(([name, props]) => [
          name,
          Object.keys(props).sort(),
        ])
      )
    ).toEqual(
      Object.fromEntries(
        Object.entries(sends).map(([name, props]) => [name, [...props].sort()])
      )
    );
  });

  it("never has the owner's contact details on a page for everyone", async () => {
    signInAs(null);

    for (const { as, run } of Object.values(pages)) {
      if (as) continue;
      const sent = JSON.stringify(await sentBy(await run()));
      Object.values(PRIVATE.seller_info).forEach((text) =>
        expect(sent).not.toContain(text)
      );
    }
  });
});
