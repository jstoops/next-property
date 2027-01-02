'use server';
import connectDB from '@/config/database';
import Message from '@/models/Message';
import Property from '@/models/Property';
import User from '@/models/User';
import { checkMessage } from '@/utils/checkMessage';
import { getSessionUser } from '@/utils/getSessionUser';
import { isId } from '@/utils/isId';

const MOST_AN_HOUR = 10;

// Notes the time of this message, unless the last ones were all within the hour.
// The check and the note are one step, so sending many at once doesn't help.
const maySend = async (userId) => {
  const now = new Date();
  const anHourAgo = new Date(now - 60 * 60 * 1000);

  const { matchedCount } = await User.updateOne(
    {
      _id: userId,
      [`messagesSentAt.${MOST_AN_HOUR - 1}`]: { $not: { $gt: anHourAgo } },
    },
    {
      $push: {
        messagesSentAt: { $each: [now], $position: 0, $slice: MOST_AN_HOUR },
      },
    }
  );

  return matchedCount === 1;
};

async function addMessage(previousState, formData) {
  await connectDB();

  const sessionUser = await getSessionUser();

  if (!sessionUser || !sessionUser.user) {
    return { error: 'You must be logged in to send a message' };
  }

  const { userId } = sessionUser;
  const { values, error } = checkMessage(formData);

  // With what was typed, so that the form can keep it
  const refuse = (error) => ({ error, values });

  if (error) return refuse(error);

  const propertyId = formData.get('property');
  const property = isId(propertyId)
    ? await Property.findById(propertyId, 'owner').lean()
    : null;

  if (!property) return refuse('This property is no longer listed');

  if (property.owner.toString() === userId) {
    return refuse('You can not send a message to yourself');
  }

  if (!(await maySend(userId))) {
    return refuse('You have sent a lot of messages. Try again in an hour');
  }

  await Message.create({
    sender: userId,
    recipient: property.owner,
    property: property._id,
    name: values.name,
    email: values.email,
    phone: values.phone,
    body: values.message,
  });

  return { submitted: true };
}

export default addMessage;
