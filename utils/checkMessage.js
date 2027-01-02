/** The most characters in each field of a message. The form uses them too. */
export const messageLimits = { name: 100, email: 254, phone: 30, message: 2000 };

// What a browser accepts in <input type="email">, but with a dot in the domain
const EMAIL =
  /^[\w.!#$%&'*+/=?^`{|}~-]+@[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]*[a-z\d])?)+$/i;
const PHONE = /^[+\d][\d\s().x/-]*$/i;

/**
 * Reads a message from a form, as a form can send anything.
 *
 * Gives the text of each field, and the first problem in plain words, if any.
 */
export const checkMessage = (formData) => {
  const values = Object.fromEntries(
    Object.keys(messageLimits).map((field) => {
      const value = formData.get(field);
      return [field, typeof value === 'string' ? value.trim() : ''];
    })
  );
  const tooLong = Object.keys(messageLimits).find(
    (field) => values[field].length > messageLimits[field]
  );

  let error = null;
  if (tooLong) {
    error = `The ${tooLong} can have at most ${messageLimits[tooLong]} characters`;
  } else if (!values.name) {
    error = 'Enter your name';
  } else if (!EMAIL.test(values.email)) {
    error = 'Enter an email address, like name@example.com';
  } else if (values.phone && !PHONE.test(values.phone)) {
    error = 'Enter a phone number, or leave it empty';
  } else if (!values.message) {
    error = 'Enter a message';
  }

  return { values, error };
};
