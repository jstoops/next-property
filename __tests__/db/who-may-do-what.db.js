/**
 * Who may do what, for every server action, page and route, with a real database.
 *
 * The list comes from the files, so a new one without a rule here fails.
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
import { buildForm } from '../fixtures';

// Real sessions need a request, so only the reading of the cookie is replaced.
// What the site adds to the session is its own code, with the real database.
jest.mock('next-auth/next', () => ({
  __esModule: true,
  default: jest.fn(() => jest.fn()),
  getServerSession: jest.fn(),
}));

jest.mock('@/config/cloudinary', () => ({
  __esModule: true,
  default: { uploader: { upload: jest.fn(), destroy: jest.fn() } },
}));

// Needs a browser
jest.mock('@/components/PropertyMap', () => () => null);
jest.mock('@/components/PropertyImages', () => () => null);

const root = process.cwd();
const load = (file) => require(path.join(root, file)).default;

const emails = {
  visitor: null,
  renter: 'renter@example.com',
  owner: 'owner@example.com',
  otherOwner: 'other@example.com',
  deletedAccount: 'gone@example.com',
};
const everyone = Object.keys(emails);

const signInAs = (person) =>
  getServerSession.mockImplementation(async (options) =>
    emails[person]
      ? options.callbacks.session({
          session: { user: { email: emails[person], name: person } },
        })
      : null
  );

const propertyFields = (name) => ({
  type: 'House',
  name,
  beds: '1',
  baths: '1',
  square_feet: '500',
  'location.city': 'Boston',
});

let ids;

const seed = async () => {
  await Promise.all([User, Property, Message].map((m) => m.deleteMany({})));

  const [renter, owner, otherOwner] = await User.create(
    ['renter', 'owner', 'otherOwner'].map((person) => ({
      email: emails[person],
      username: person,
    }))
  );
  const listing = (person, name) => ({
    owner: person._id,
    name,
    type: 'House',
    beds: 2,
    baths: 1,
    square_feet: 900,
    images: ['/a.jpg'],
  });
  const property = await Property.create(listing(owner, "Owner's house"));
  const otherProperty = await Property.create(
    listing(otherOwner, "Other owner's house")
  );
  await User.updateOne({ _id: renter._id }, { bookmarks: [property._id] });
  const message = await Message.create({
    sender: renter._id,
    recipient: owner._id,
    property: property._id,
    name: 'Rene',
    email: emails.renter,
    body: 'Private question',
  });

  ids = Object.fromEntries(
    Object.entries({
      renter,
      owner,
      otherOwner,
      property,
      otherProperty,
      message,
    }).map(([key, doc]) => [key, doc._id.toString()])
  );
};

const snapshot = async () =>
  JSON.stringify(
    await Promise.all(
      [User, Property, Message].map((m) => m.find().sort('_id').lean())
    )
  );

// Everything a page hands on: its text, and the data for its components
const contentOf = (node) => {
  if (Array.isArray(node)) return node.map(contentOf).join(' ');
  if (isValidElement(node)) {
    return Object.values(node.props).map(contentOf).join(' ');
  }
  if (typeof node === 'function' || node == null) return '';
  return typeof node === 'object' ? JSON.stringify(node) : String(node);
};

const attempt = async (run) => {
  try {
    return { value: await run() };
  } catch (error) {
    return { error: error.message };
  }
};

// --- What can happen ---

const isRefused = async ({ value, error }, before) => {
  expect(error ?? value?.error).toBeTruthy();
  expect(error ?? '').not.toMatch(/NEXT_REDIRECT:\/properties/);
  expect(await snapshot()).toBe(before);
};

const signsIn = async (result, before) => {
  expect(result.error).toMatch(/^NEXT_REDIRECT:\/api\/auth\/signin/);
  expect(await snapshot()).toBe(before);
};

const shows =
  (texts, not = []) =>
  async (result, before) => {
    expect(result.error).toBeUndefined();
    const content = contentOf(result.value);
    texts.forEach((text) => expect(content).toContain(text));
    not.forEach((text) => expect(content).not.toContain(text));
    expect(await snapshot()).toBe(before);
  };

const returns = (expected) => async (result, before) => {
  expect(result).toEqual({ value: expected });
  expect(await snapshot()).toBe(before);
};

const changes = (check) => async (result, before) => {
  expect(await snapshot()).not.toBe(before);
  await check(result);
};

const forEveryone = (outcome) =>
  Object.fromEntries(everyone.map((person) => [person, outcome]));

const nobody = { visitor: isRefused, deletedAccount: isRefused };
const mustSignIn = { visitor: signsIn, deletedAccount: isRefused };

// --- The rules ---

const action = (file) => load(`app/actions/${file}`);

const added = (person) =>
  changes(async () => {
    const property = await Property.findOne({ name: 'New house' });
    expect(property.owner.toString()).toBe(ids[person]);
  });

const saved = (person, isBookmarked) =>
  changes(async ({ value }) => {
    expect(value.isBookmarked).toBe(isBookmarked);
    const user = await User.findById(ids[person]);
    expect(user.bookmarks.map(String)).toEqual(
      isBookmarked ? [ids.property] : []
    );
  });

const sent = (person) =>
  changes(async ({ value }) => {
    expect(value).toEqual({ submitted: true });
    const message = await Message.findOne({ body: 'Hello' });
    expect(message.sender.toString()).toBe(ids[person]);
  });

const publicPage = (...texts) => forEveryone(shows(texts));

const rules = {
  'app/actions/addMessage.js': {
    run: () =>
      action('addMessage')(
        {},
        buildForm({
          recipient: ids.owner,
          property: ids.property,
          name: 'A name',
          email: 'a@example.com',
          message: 'Hello',
        })
      ),
    ...nobody,
    renter: sent('renter'),
    otherOwner: sent('otherOwner'),
    owner: isRefused, // it would be to themselves
  },
  'app/actions/addProperty.js': {
    run: () => action('addProperty')(buildForm(propertyFields('New house'))),
    ...nobody,
    renter: added('renter'),
    owner: added('owner'),
    otherOwner: added('otherOwner'),
  },
  'app/actions/bookmarkProperty.js': {
    run: () => action('bookmarkProperty')(ids.property),
    byId: (id) => action('bookmarkProperty')(id),
    ...nobody,
    renter: saved('renter', false),
    owner: saved('owner', true),
    otherOwner: saved('otherOwner', true),
  },
  'app/actions/checkBookmarkStatus.js': {
    run: () => action('checkBookmarkStatus')(ids.property),
    byId: (id) => action('checkBookmarkStatus')(id),
    ...nobody,
    renter: returns({ isBookmarked: true }),
    owner: returns({ isBookmarked: false }),
    otherOwner: returns({ isBookmarked: false }),
  },
  'app/actions/deleteMessage.js': {
    run: () => action('deleteMessage')(ids.message),
    byId: (id) => action('deleteMessage')(id),
    ...nobody,
    renter: isRefused,
    otherOwner: isRefused,
    owner: changes(async () => {
      expect(await Message.countDocuments()).toBe(0);
    }),
  },
  'app/actions/deleteProperty.js': {
    run: () => action('deleteProperty')(ids.property),
    byId: (id) => action('deleteProperty')(id),
    ...nobody,
    renter: isRefused,
    otherOwner: isRefused,
    owner: changes(async () => {
      expect((await Property.find()).map((p) => p.id)).toEqual([
        ids.otherProperty,
      ]);
    }),
  },
  'app/actions/getUnreadMessageCount.js': {
    run: () => action('getUnreadMessageCount')(),
    ...nobody,
    renter: returns({ count: 0 }),
    owner: returns({ count: 1 }),
    otherOwner: returns({ count: 0 }),
  },
  'app/actions/markMessageAsRead.jsx': {
    run: () => action('markMessageAsRead')(ids.message),
    byId: (id) => action('markMessageAsRead')(id),
    ...nobody,
    renter: isRefused,
    otherOwner: isRefused,
    owner: changes(async ({ value }) => {
      expect(value).toBe(true);
      expect((await Message.findById(ids.message)).read).toBe(true);
    }),
  },
  'app/actions/updateProperty.js': {
    run: () =>
      action('updateProperty')(
        ids.property,
        buildForm(propertyFields('Changed'))
      ),
    byId: (id) =>
      action('updateProperty')(id, buildForm(propertyFields('Changed'))),
    ...nobody,
    renter: isRefused,
    otherOwner: isRefused,
    owner: changes(async () => {
      const property = await Property.findById(ids.property);
      expect(property.name).toBe('Changed');
      expect(property.owner.toString()).toBe(ids.owner);
      const other = await Property.findById(ids.otherProperty);
      expect(other.name).toBe("Other owner's house");
    }),
  },

  'app/page.jsx': {
    run: async () => [
      load('app/page.jsx')(),
      await load('components/FeaturedProperties.jsx')(),
      await load('components/HomeProperties.jsx')(),
    ],
    ...publicPage("Owner's house", "Other owner's house"),
  },
  'app/properties/page.jsx': {
    run: () => load('app/properties/page.jsx')({ searchParams: {} }),
    ...publicPage("Owner's house", "Other owner's house"),
  },
  'app/properties/search-results/page.jsx': {
    run: () =>
      load('app/properties/search-results/page.jsx')({
        searchParams: { location: 'house', propertyType: 'All' },
      }),
    ...publicPage("Owner's house", "Other owner's house"),
  },
  'app/properties/[id]/page.jsx': {
    run: () =>
      load('app/properties/[id]/page.jsx')({ params: { id: ids.property } }),
    ...publicPage("Owner's house"),
  },
  'app/properties/[id]/edit/page.jsx': {
    run: () =>
      load('app/properties/[id]/edit/page.jsx')({
        params: { id: ids.property },
      }),
    ...mustSignIn,
    renter: shows(['only edit your own'], ["Owner's house"]),
    otherOwner: shows(['only edit your own'], ["Owner's house"]),
    owner: shows(["Owner's house"]),
  },
  'app/properties/add/page.jsx': {
    run: () => load('app/properties/add/page.jsx')(),
    ...mustSignIn,
    renter: shows([]),
    owner: shows([]),
    otherOwner: shows([]),
  },
  'app/properties/saved/page.jsx': {
    run: () => load('app/properties/saved/page.jsx')(),
    ...mustSignIn,
    renter: shows(["Owner's house"]),
    owner: shows(['No saved properties']),
    otherOwner: shows(['No saved properties']),
  },
  'app/profile/page.jsx': {
    run: () => load('app/profile/page.jsx')(),
    ...mustSignIn,
    renter: shows([emails.renter], ['house']),
    owner: shows(["Owner's house"], ["Other owner's house"]),
    otherOwner: shows(["Other owner's house"], ["Owner's house"]),
  },
  'app/messages/page.jsx': {
    run: () => load('app/messages/page.jsx')(),
    ...mustSignIn,
    renter: shows(['You have no messages'], ['Private question']),
    owner: shows(['Private question']),
    otherOwner: shows(['You have no messages'], ['Private question']),
  },

  'app/api/properties/route.js': {
    run: async () =>
      (await require('@/app/api/properties/route').GET()).text(),
    ...publicPage("Owner's house", "Other owner's house"),
  },
  'app/api/properties/[id]/route.js': {
    run: async () =>
      (
        await require('@/app/api/properties/[id]/route').GET(null, {
          params: { id: ids.property },
        })
      ).text(),
    ...publicPage("Owner's house"),
  },
};

// NextAuth's own addresses
const notOurs = ['app/api/auth/[...nextauth]/route.js'];

const filesIn = (folder) =>
  fs
    .readdirSync(path.join(root, folder), { recursive: true })
    .map((file) => path.posix.join(folder, file.split(path.sep).join('/')))
    .filter((file) => /\.(js|jsx|ts|tsx|mjs)$/.test(file));

const isAction = (file) =>
  /['"]use server['"]/.test(fs.readFileSync(path.join(root, file), 'utf8'));

beforeAll(async () => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  await connectDB();
  // connectDB only logs a failure, so ask for an answer
  await mongoose.connection.db.admin().ping();
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

beforeEach(seed);

describe('who may do what', () => {
  it('has a rule for every action, page and route', () => {
    const files = [
      ...filesIn('app').filter(
        (file) => /\/(page|route)\.\w+$/.test(file) || isAction(file)
      ),
      ...['components', 'config', 'context', 'models', 'utils']
        .flatMap(filesIn)
        .filter(isAction),
    ].filter((file) => !notOurs.includes(file));

    expect(files.sort()).toEqual(Object.keys(rules).sort());
  });

  it('has one action in each file, as every export is a public address', () => {
    Object.keys(rules)
      .filter(isAction)
      .forEach((file) => {
        expect([file, Object.keys(require(path.join(root, file)))]).toEqual([
          file,
          ['default'],
        ]);
      });
  });

  describe.each(Object.entries(rules))('%s', (file, rule) => {
    it.each(everyone)('%s', async (person) => {
      signInAs(person);
      const before = await snapshot();

      await rule[person](await attempt(rule.run), before);
    });

    if (rule.byId) {
      it('only takes an id as text', async () => {
        const before = await snapshot();
        const notIds = [
          { $ne: null },
          { _id: ids.property },
          [ids.property],
          'abc',
          '',
          12,
          null,
          undefined,
        ];

        for (const person of ['renter', 'owner', 'otherOwner']) {
          signInAs(person);
          for (const id of notIds) {
            await isRefused(await attempt(() => rule.byId(id)), before);
          }
        }
      });
    }
  });
});
