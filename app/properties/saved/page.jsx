import PropertyCard from '@/components/PropertyCard';
import User from '@/models/User';
import { requireSessionUser } from '@/utils/requireSessionUser';

// Made for each request: it reads the database, which isn't there during a build
export const dynamic = 'force-dynamic';

const SavedPropertiesPage = async () => {
  const { userId } = await requireSessionUser('/properties/saved');

  // NOTE: here we can make one database query by using Model.populate
  const { bookmarks } = await User.findById(userId)
    .populate('bookmarks')
    .lean();

  return (
    <section className='px-4 py-6'>
      <div className='container-xl lg:container m-auto px-4 py-6'>
        <h1 className='text-2xl mb-4'>Saved Properties</h1>
        {bookmarks.length === 0 ? (
          <p>No saved properties</p>
        ) : (
          <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
            {bookmarks.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
export default SavedPropertiesPage;
