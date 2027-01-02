import { checkMessage, messageLimits } from '@/utils/checkMessage';
import { buildForm } from '../fixtures';

const good = {
  name: 'Grace',
  email: 'grace@example.com',
  phone: '+1 (555) 010-0199 x2',
  message: 'Is it free?',
};
const problem = (fields) =>
  checkMessage(buildForm({ ...good, ...fields })).error;

describe('checkMessage', () => {
  it('reads the fields, without the spaces around them', () => {
    expect(checkMessage(buildForm({ ...good, name: '  Grace ' }))).toEqual({
      values: good,
      error: null,
    });
  });

  it('takes a message without a phone number', () => {
    expect(problem({ phone: null })).toBeNull();
    expect(problem({ phone: ' ' })).toBeNull();
  });

  it.each([
    'o.brien+home@mail.example.co.uk',
    "o'brien@example.com",
    '1@a-b.io',
  ])('takes the email address %s', (email) => {
    expect(problem({ email })).toBeNull();
  });

  it.each([
    ['name', ''],
    ['name', '   '],
    ['email', ''],
    ['email', 'grace'],
    ['email', 'grace@example'],
    ['email', 'a@example.com, b@example.com'],
    ['email', 'a@example.com\nb@example.com'],
    ['email', '<b>@example.com'],
    ['phone', 'call me'],
    ['message', ' \n '],
  ])('refuses the %s "%s"', (field, value) => {
    expect(problem({ [field]: value })).toMatch(/^Enter /);
  });

  it.each(Object.entries(messageLimits))(
    'takes at most the limit for the %s',
    (field, limit) => {
      const ofLength = (length) =>
        field === 'email'
          ? `${'a'.repeat(length - 12)}@example.com`
          : '1'.repeat(length);

      expect(problem({ [field]: ofLength(limit) })).toBeNull();
      expect(problem({ [field]: ofLength(limit + 1) })).toBe(
        `The ${field} can have at most ${limit} characters`
      );
    }
  );

  it('refuses a file in place of text', () => {
    expect(problem({ message: new File(['x'], 'x.txt') })).toBe(
      'Enter a message'
    );
  });

  it('is quick with a long email address made to be slow', () => {
    const started = Date.now();
    problem({ email: `a@${'a-'.repeat(125)}` });
    problem({ email: `a@${'a.'.repeat(125)}` });
    expect(Date.now() - started).toBeLessThan(100);
  });
});
