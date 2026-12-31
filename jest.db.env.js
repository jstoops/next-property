// Only ever a local MongoDB, and always a database of its own that is dropped
// afterwards. MONGO_URI from the shell or .env is never used.
const address = process.env.TEST_MONGO_URI;

if (!address) {
  throw new Error(
    'Set TEST_MONGO_URI to a local MongoDB, e.g. mongodb://127.0.0.1:27017'
  );
}

let url;
try {
  url = new URL(address);
} catch {
  // Several hosts, or not an address at all
}

if (
  url?.protocol !== 'mongodb:' ||
  !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
) {
  throw new Error('TEST_MONGO_URI must be a MongoDB on this computer');
}

url.pathname = `/property_pulse_test_${process.pid}_${Date.now()}`;
process.env.MONGO_URI = url.toString();
