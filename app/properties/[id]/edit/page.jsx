import PropertyEditForm from '@/components/PropertyEditForm';
import Property from '@/models/Property';
import { convertToSerializeableObject } from '@/utils/convertToObject';
import { isId } from '@/utils/isId';
import { requireSessionUser } from '@/utils/requireSessionUser';

const PropertyEditPage = async ({ params }) => {
  const { id } = await params;
  const { userId } = await requireSessionUser(`/properties/${id}/edit`);

  const propertyDoc = isId(id) ? await Property.findById(id).lean() : null;

  if (!propertyDoc) {
    return (
      <h1 className='text-center text-2xl font-bold mt-10'>
        Property Not Found
      </h1>
    );
  }

  if (propertyDoc.owner.toString() !== userId) {
    return (
      <h1 className='text-center text-2xl font-bold mt-10'>
        You can only edit your own properties
      </h1>
    );
  }

  const property = convertToSerializeableObject(propertyDoc);

  return (
    <section className='bg-blue-50'>
      <div className='container m-auto max-w-2xl py-24'>
        <div className='bg-white px-6 py-8 mb-4 shadow-md rounded-md border m-4 md:m-0'>
          <PropertyEditForm property={property} />
        </div>
      </div>
    </section>
  );
};

export default PropertyEditPage;
