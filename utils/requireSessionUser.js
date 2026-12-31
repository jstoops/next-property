import { redirect } from 'next/navigation';
import connectDB from '@/config/database';
import { getSessionUser } from '@/utils/getSessionUser';

/**
 * The signed-in user, for a page that needs one. Sends anyone else to sign in,
 * and back to the page afterwards.
 */
export const requireSessionUser = async (page) => {
  await connectDB();

  const sessionUser = await getSessionUser();

  if (!sessionUser?.userId) {
    redirect(`/api/auth/signin?callbackUrl=${encodeURIComponent(page)}`);
  }

  return sessionUser;
};
