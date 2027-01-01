import PropertyAddForm from '@/components/PropertyAddForm';
import { requireSessionUser } from '@/utils/requireSessionUser';

// Made for each request: it reads the database, which isn't there during a build
export const dynamic = 'force-dynamic';

const AddPropertyPage = async () => {
  await requireSessionUser('/properties/add');

  return (
    <section className='bg-blue-50'>
      <div className='container m-auto max-w-2xl py-24'>
        <div className='bg-white px-6 py-8 mb-4 shadow-md rounded-md border m-4 md:m-0'>
          <PropertyAddForm />
        </div>
      </div>
    </section>
  );
}
 
export default AddPropertyPage;