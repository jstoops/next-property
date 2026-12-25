PropertyPulse with Next.js
Repos:
- Old version that uses API routes: https://github.com/bradtraversy/property-pulse
- New version that uses server actions: https://github.com/bradtraversy/property-pulse-nextjs

#What is Next.js?
- Next.js is a React framework for building full-stack web applications (as opposed to a SPA)
- Environment that offers features like file-based routing, image optimization, better SEO, API routes, etc.
- Enables SSR (Server-Side Rendering) and SSG (Static Site Generated)
- SSR combines the benefits of static websites & interactivity of SPAs
Types of Websites:
1. Pure static website - entrie app is client-side JavaScript
- Pros: Fast load times, Good SEO
- Cons: Limited interactivity, Maintenance challenges
2. SPA (Single Page Application) - entire app is client-side JavaScript
- Pros: Interactive UI, Efficient updates
- Cons: Slower initial load, SEO challenges
3. SSR (Server-Side Rendered) - pages initially rendered on server
- Pros: Fast initial load, Fast & seamless UI, Good for SEO
- Cons: Complexity, Increased server load
4. SSG (Static SIte Generated) - generates everything at build-times
- Pros: Blazing fast, Security
- Cons: Content updates
Features:
- File-based routing
- React server components
- Data fetching
- Server actions
- API routes
- Environment variables
- Customizable meta / SEO
- Image optimization
- Automatic code splitting
- TypeScript support
- CSS support
- Fast refresh

#Tools
- VSCode for IDE
- Node.js and npm (Node Package Manager) installed
- Git for version control and deployment (import from GitHub)
- React Developer Tools browser extension
- Fake Filler browser extension
- Atlas MongoDB for DB
- Compass for DB management. URL: https://www.mongodb.com/products/tools/compass
VSCode extensions:
- GitHub CoPilot: disable if gets annoying
- Code Spell Checker: disable if gets annoying
- Simple React Snippets (instead of ES7 React/Redux/GraphQL/React-Native/JS snippets)
- Prettier - Code formatter (settings: format on save checked and change Editor: Default Formatter to Prettier)
- Multiple curser case preserve
- GitHub Theme: ctrl+shift+p search theme, select Preferences: Color Theme the select whatever one you want, e.g. GitHub Dark Default

#Dependencies
next.js - Use npx create-next-app@latest projectname command. URL: https://nextjs.org/docs
react-spinners - collection of loading spinners with React.js based on Halogen. URL: https://www.davidhu.io/react-spinners/
mongodb - document database. URL: https://www.mongodb.com/
mongoose - a Node.js ODM (Object Document Mapper) for MongoDB. URL: https://mongoosejs.com/docs/
NextAuth.js - authentication for Next.js. URL: https://next-auth.js.org/
toastify
Cloudinary - cloud storage for images
react-geocode - A module to transform a description of a location (i.e. street address, town name, etc.) into geographic coordinates (i.e. latitude and longitude) and vice versa using Google Maps Geocoding API. Requires an API key for purposes of quota management. URL: https://github.com/shukerullah/react-geocode
mapbox-gl - The Mapbox GL JS API documentation to render interactive maps from vector tiles and Mapbox styles. URL: https://docs.mapbox.com/mapbox-gl-js/api/
react-map-gl - contains type definitions for react-map-gl. URL: https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/react-map-gl
react-share - social media buttons and share counts for react apps. URL: https://github.com/nygardk/react-share
react-photoswipe-gallery - A configurable and flexible React component wrapper around PhotoSwipe, a JavaScript image gallery and lightbox. URL: https://github.com/dromru/react-photoswipe-gallery

#Useful Commands

VSCode Shortcuts
ctrl+b to toggle Explorer
alt+left mouse click to place curse in multiple places to add text in all places simultaneously
alt+double left mouse click to select text to next space in multiple places to overwrite selected text simultaneously

Snippets
sfc to create Statless Function Component snippet
trycatch to create try...catch snippet
.class1.class2 to create a div tag snippet with these css classes, e.g. <div className="class1 class2"></div>
htmtag.class1.class1 to create htmtag snippet with those css classes, e.g. aside.class1 will create <aside className="class1"></aside>

Node Console Commands
npm run dev

#Project Theme
_theme_files: static files for project theme

#Project Creations
Use the create next app utility CLI tool
1. Go to nextjs.org->Docs (leave it open as a suppliment to learn and lookup stuff
2. On the Building You Application page are instructions
3. Open terminal and CD to where to create new project
4. Run:
npx create-next-app@latest property-pulse-nextjs
5. Questions
Would you like to use TypeScript? No
Would you like to use ESLint? No
Would you like to use Tailwind CSS? Yes
Would you like to use `src/` directory? No
Would you like to use App Router? Yes
Would you like to use Turbopack for `next dev`? No
Would you like to customize the default import alias? No
6. Go to new project folder, e.g. property-pulse-nextjs
7. Open in VSCode:
code .
8. In the VSCode integrated terminal run the app:
npm run dev
9. Go to http://localhost:3000
10. In tailwind.config.js delete everything within extend and add:
    extend: {
      fontFamily: {
        sans: ['Poppins', 'sans-serif']
      },
      gridTemplateColumns: {
        '70/30': '70% 28%',
      },
    },

#Layout & Homepage
1. Delete app folder and then add the 'app' folder in the root of the project
2. Add 'layout.jsx' to app folder
3. Use sfc to generate component snipet and call it MainLayout and hit tab t go to properties then tab again go to the return
4. Add content:
  <html>
    <body>
      <main>
        Main Layout
      </main>
    </body>
  </html>
5. Add 'page.jsx' to app folder and call it HomePage with content:
<div className='text-2xl'>HomePage</div>
6. In layout.jsx destructure children in properties and replace Main Layout text with {children}
7. Add 'assets' folder to project root then add 'styles' folder to assets
8. Add 'globals.css' to styles then add the tailwind directives:
@tailwind base;
@tailwind components;
@tailwind utilities;
Note: this is where you can add any custom css
9. Import the css file to the layout.jsx:
import '@/assets/styles/globals.css';

#Metadata & Assets
1. Add default site metadata to layout.jsx:
export const metadata = {
  title: 'Property Pulse',
  keywords: 'rental, property, real estate',
  description: 'Find the perfect rental property',
};
2. Copy _theme_files folder to root of project and favicon.ico to app folder (shift+refresh to see icon in browser)
3. Add 'images' folder to assets and copy the 4 images in the _theme_files/images folder to there
4. Copy _theme_files/images/properties folder to the public/images folder
5. Add .env to .gitignore
6. Add code to local repo:
git init
git add .
git commit -m 'Initial commit'

#File-Based Routing
Every page for a route is names Page.[js|jsx|tsx] within the app folder. The index or root page for the site (router /) is the page.jsx in the app folder. Any other routers you create a folder with the name of the route that you want and within that folder you create a page.jsx file.
e.g. app->dashboard->page.jsx is for route /dashbaord
REF: https://nextjs.org/docs/app/getting-started/layouts-and-pages
1. Add 'properties' folder in app folder and 'page.jsx' in the properties folder with the component name PropertyPage:
return <div>Properties Page</div>;
Test by going to http://localhost:3000/properties
2. 1. Add 'add' folder in properties folder and 'page.jsx' in the add folder with the component name AddPropertyPage
3. For a dynamtice router add '[id]' folder (use whatever the URL param is called within the sq brackets) in properties folder and 'page.jsx' in the add folder with the component name PropertyPage
Note: to make a catch all page add 3 dots before the URL param in the sq bractets an any route after that will load this page. E.g. [...id] would load for /123, /123/rooms and /123/rooms/test.
4. For links import Link from 'next/link' and add hrefs using the Link component. E.g.
<Link href='/properties'>Go To Properties</Link>
<Link href='/properties?name=Maiden'>Go To Properties</Link>
<Link href={{ pathname: 'properties', query: { name: 'test' }, }}>Go To Properties</Link>

#Server vs. Client Components
Server components:
- Reduce complexity
- Direct access to ORM
- Better SEO
- Secret values not exposed
Client components:
- More interactive
- Use React Hooks
To make a component client-side add directive:
'use client';
Network Boundry defined in component tree and can embed client comopnent within server component
What do I need to do:
- Fetch data: Server Component
- Access backend resouces (directly): Server Component
- Keep sensitive information on the server (access tokens, API keys, etc.): Server Component
- Keep large dependencies on the server / reduce client-side JavaScript: Server Component
- Add interactivity and event listeners (onClick(), onChange(), etc.): Client Component
- Use State and Lifecycle Effects (useState(), useReducer(), useEffect(), etc.): Client Component
- Use browser-only APIs: Client Component
- Use customer hooks that depend on state, effects, or browser-oly APIs: Client Component
- Use React Class components: Client Component
 - See https://www.freecodecamp.org/news/function-component-vs-class-component-in-react/

#Client Component & Navigation Hooks
1. Add directive to top of page.jsx to make it a cient component:
'use client';
2. Import useRouter, useParams, useSearchParams, usePathname from 'next/navigation' and initialize both:
const router = useRouter();
const params = useParams();
const searchParams = useSearchParams();
const pathname = usePathname();
3. Usage:
- router.replace('/) will navigate back to the index page
- params.id will get the parameter from the URL path when [id] used for folder name, params.slug when [slug] is the folder name, e.g. 1 for http://localhost:3000/properties/1?name=john
- searchParams.get('name') to get value from querysting, e.g. john for http://localhost:3000/properties/1?name=john
- pathname with return the path, e.g. /properties/1 for http://localhost:3000/properties/1?name=john

#Server Component
Make sure 'use client' directive is NOT at the top of page.jsx
Do not need to import anything
1. Pass into page component, e.g.:
const PropertyPage = ({ params, searchParams }) => { return <div>Property Page</div> };
Usage:
- params.id will get the parameter from the URL path when [id] used for folder name, e.g. 1 for http://localhost:3000/properties/1?name=john
- searchParams.name to get value from querysting, e.g. john for http://localhost:3000/properties/1?name=john

#Navbar
Links, Dropdown State, Icons, Active Links & Component Rendering
1. Add 'components' folder to root of project and add 'Navbar.jsx' component with the name Navbar
2. Import Navbar from '@/components/Navbar' to app/Layout.jsx and add the component as the first element in the body:
<Navbar />
3. Copy entire nav element from _themes_files/index.html to the return of the Navbar.jsx component
4. Wrap comments in curly braces using crtl+/
5. Change class to className by highlighting one and crtl+shift+l (or select Selection->Select All Occurence then typing className
6. Change svg attributes (stroke-width, stroke-linecap and stroke-linejoin) from a dash - to camelCase and  and tabindex to tabIndex by finding an svg and replacing the same was as in step 5
7. Import images:
import Image from 'next/image';
import logo from '@/assets/images/logo-white.png';
import profileDefault from '@/assets/images/profile.png';
8. Change logo img tag name to Image and replace src value with {logo}
9. Change profile img tag name to Image (replace width & height with 0 and set sizes to 100vw) and replace src value with {profileDefault}
10. Import Link from 'next/link' and update a tags with Link compontent and update the URLs from page.html to the router
11. Install React icons:
npm i react-icons
12. Import { FaGoogle } from 'react-icons/fa' and replace <i tag with <FaGoogle />
13. Need to use state which means the Navbar needs to be a Client Component so add directive to top:
'use client';
import { useState } from 'react';
14. Add state for is menu open:
const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
15. Add an event to the Mobile menu button to toggle open state:
onClick={() => setIsMobileMenuOpen((prev) => !prev)}
Test with via Web Dev Tools React Components and select Navbar to see State then clicking hamburger menu (will need to shrink browser window)
16. Remove hidden class from mobile-menu div and wrap div with condition if isMobileMenuOpen
Test by shrinking window and clicking hamburger menu to make sure menu items appear/disappear
17. Repeat steps 14 to 16 for profile menu button
18. For active links need to import { usePathname } from 'next/navigation' then initialize it:
const pathname = usePathname();
19. Replace the Desktop Menu Link class with (update the pathname to the same as the Link's href):
{ `${pathname === '/' ? 'bg-black' : ''} text-white hover:bg-gray-900 hover:text-white rounded-md px-3 py-2`}
20. Replace the Mobile Menu Link class with (update the pathname to the same as the Link's href):
{ `${pathname === '/' ? 'bg-black' : ''} text-white block rounded-md px-3 py-2 text-base font-medium`}
21. Repeat steps 14 to 16 for Logged In and Logged Out Right Side Menu, and Login or Register and Add Property buttons on Mobile and Deskop menus

#Homepage Components & Footer
1. Create Hero.jsx, InfoBoxes.jsx InfoBox.jsx, and Footer.jsx components
2. Import footer to layout.jsx and the other compoinents to the homepage (app/page.jsx)
3. Copy entire hero, infobox and footer elements from _themes_files/index.html to each component
4. Change class to className, svg attributes, tabindex, ims to Image (replace width & height with 0 and set sizes to 100vw), for in lable to htmlFor, etc. and comment out comments like we did for Navbar. Add currentYear variable for footer.
5. Customize InfoBoxes by wrapping desc text and passing in children to component to place that text in HTML

#Property Page & PropertyCard Component
1. Add properties.json (temp data for developing pages) and properties2.json (no id for importing to MongoDB) into root of project
2. Import properties from '@/properties.json' to properties/page.jsx
3. Add 'PropertyCard.jsx' component and import:
import Image from 'next/image';
import Link from 'next/link';
import { FaBed, FaBath, FaRulerCombined, FaMoneyBill, FaMapMarker } from 'react-icons/fa';
4. Copy Listing 1 from All Listings from _themes_files/properties.html to component
5. Change class to className, svg attributes, tabindex, ims to Image (replace width & height with 0 and set sizes to 100vw), for in label to htmlFor, etc. and comment out comments like we did for Navbar
6. Replace hardcodes text with data from properties.json file
7. Add PropertyCard component to properties/page.jsx
8. Add 'HomeProperties.jsx' component and add to /page.jsx
9. Add return from properties/page.jsx to HomeProperties component, add a header and limit number of properties listed:
const recentProperties = properties.slice(0, 3);

#Custom Not Found & Loading Pages
1. Add 'not-found.jsx' to app folder and call it NotFoundPage
2. Copy section from _themes_files/not-found.html to the return
3. Import Link and FaExclamationTriangle, replace class and a tag
4. Add 'loading.jsx' to app folder and call it LoadingPage
5. Install React spinners:
npm i react-spinners
6. Make loading page a Client Component and import the loader so add directive to top:
'use client';
import ClipLoader from 'react-spinners/ClipLoader';
7. Add spinner:
<ClipLoader color='#3b82f6' cssOverride={override} size={150} aria-label='Loading Spinner' />
Note: aria-label is for accessibility

#Create Environment Variables and MongoDB
1. Add '.env' to root project
2. Add MONGO_URI variable set to connection string for cluster and db use
3. Add NEXT_PUBLIC_DOMAIN variable set to http://localhost:3000/ for local development
4. Add NEXT_PUBLIC_API_DOMAIN variable set to http://localhost:3000/api for local development
5. In the MongoDB cluster click Browse collections
6. Click Create Database
7. Create DB with name propertypulse, and optionally collection name properties, then click Create
8. In .env add or replace db name propertypulse after slash in connection string
Test DB by adding or refeshing (View->Refresh Data) connection in Compass and verify new db is there
Test connection string in .env by adding console.log(process.env.MONGO_URI) in a page and checking server console for it

#Import Sample Data Using Compass
1. Add connection string to cluster in Compass and select propertypulse db and then properties collection
2. Select Add Data->Import JSON or CSV file and select the properties2.json file (the one without the _ids) then click Import

#Database Connection & Mongoose
1. Install MongoDB and Mongoose:
npm i mongodb mongoose
2. Add 'config' folder to root of project
3. Add 'database.js' to config folder
4. Create a connectDB function and set to strictQuery to ensure only fields that are specified in our schema will be saved
Test by importing to any Server Component page and calling connectDB() then refresh the page and check for "MongoDB is connected" console log message

#Property & User Models & Fetching Data
1. Add 'models' folder to root of project
2. Add 'User.js' and import Schema, model, models from 'mongoose'
3. Create UserSchema and PropertySchema
4. In app/properties/page.jsx remove properties.json file import
5. Import connectDB db config and Property model
6. Make the PropertiesPage component an async function (Server Component so can do this!)
7. Await connectDB and find properties:
await connectDB();
const properties = await Property.find({}).lean();
- use .lean() to optimize query performance by returning plain JavaScript objects instead of Mongoose documents and find to do this if you just need read-only access to data and not using any Mongoose DB methods on the results
Test by updating some propetty details in the the DB via Compass and refesh the page to check coming from DB
8. Repeat steps 4-7 for HomeProperties.jsx component and limit to 3 most recent properties:
const recentProperties = await Property.find({}).sort({createdAt: -1}).limit(3).lean();

#Create Property Details Page
1. Import connectDB and Property model
2. Make the PropertyPage component an async function (app/properties/[id]/page.jsx)
3. Await connectDB and find property using id in URI path:
const property = await Property.findById(params.id).lean();
4. Add 'PropertyHeaderImage.jsx' to components to app/properties/[id]/page.jsx and pass in imagbe set to property.images[0]
5. Copy Property Header Image section from _themes_files/property.html and paste in return of PropertyHeaderImage component
6. Change class to className and ims to Image (replace width & height with 0 and set sizes to 100vw), replace src with passed in image
7. Copy Go Back section from _themes_files/property.html and paste in after PropertyHeaderImage component in app/properties/[id]/page.jsx and change class to className, a tags with Links, replace icon with FaArrowLeft, etc.
8. Create component for Property Info

#API Routes
Instead of using built-in routes with Next.js pages you can create API Routes, i.e. if you need them accessible outside of this like if you're also building a mobile that uses the same functionality
REF: https://nextjs.org/docs/app/building-your-application/routing/route-handlers
1. Add 'api' in app folder
2. Add a folder names the same as you want your route names, e.g. 'properties'
3. Add a route.js file to your route folder
4. Create handlers for different requests like GET, POST, PUT, DELETE:
export const GET = () => {
  return new Response(JSON.stringify({ message: 'Hello World'}), {status: 200,});
};
5. Import connectDB db config and Property model
6. Make the GET route an async function
7. Await connectDB and find properties:
import connectDB from '@/config/database';
import Property from '@/models/Property';
export const GET = async () => {
  try {
    await connectDB();
    const properties = await Property.find({});
    return new Response(properties, {status: 200,});
  } catch (error) {
    return new Response('Something went wrong', {status: 500});
  }
};
Test by going to http://localhost:3000/api/properties and should return all properties JSON
8. In Client-side Component useEffect to fetch this data then use it in youir client-side code (will need to make it a Client Component to use useEffect)
9. To get a single ressource add '[id]' to the route folder and add route.js
10. Reapeat steps 5-7 passing in the request and params to findById:
export const GET = async (request, { params }) => {
  try {
    await connectDB();
    const property = await Property.findById(params.id);
    if(!property) return new Response('Property not found', {status: 404});
    return new Response(property, {status: 200,});
  } catch (error) {
    return new Response('Something went wrong', {status: 500});
  }
};

#What is Next Auth?
- Next Auth is an open source solution for authentication
- Built-in support for Google, Facebook, Github and more. You can also use username/password
- Database sessions or JWT (JSON Web Tokens)
- Uses OAuth that is an open standard for access delegation
- It allows a user to grant a third-party website or application access to their information without sharing their credentials
How Next Auth works:
1. Serverless function for authentication
2. Create a session
3. Store session
4. Verify session
5. Access protect routes
Secure by default:
- Promotes the use of passwordless sign-in mechanisms
- Best practices for safeguarding user data
- Uses Cross-Site Request Forgery Token on POST routes (sign in, sign out)
- Default cookie policy aims for the most restrictive policy
- When JSON Web Tokens are enabled, they are encrypted by default
- Auto-generates symmetric signing and encryption keys
- Features tab/window syncing and keepalive messages
- Attempts to implement the latest guidance from OWASP

#Google OAuth Setup
1. Go to https://console.cloud.google.com/
2. Select a project->NEW Project, e.g. PropertyPulseNextJS, click Create then SELECT PROJECT once created
3. Click on the top left menu hamburger ans select API & Services->OAuth consent screen
4. Choose External and click CREATE
5. Enter App name, e.g. PropertyPulseApp, User support email Developer contact information email. Rest can be blank but once you deploy need to add Authorized doamins. Then click SAVE AND CONTINUE
6. Select ADD OR REMOVE SCOPES then check .../auth/userinfo.email and .../auth/userinfo.profile then click UPDATE and SAVE AND CONTINUE
7. While developing need to add test users (recommend adding 2 Google accounts) then go back to dashboard
8. Select Credentials then CREATE CREDENTIALS->OAuth client ID
9. Select Application type: Web application, enter Name, e.g. PropertyPulse
10. Authorized JavaScript origins ADD URI, e.g. http://localhost:3000 for development and register domain(s) for going live
11. Authorized redirect URIs ADD URI with domain followed by /api/auth/callback/google for Next Auth, e.g. http://localhost:3000/api/auth/callback/google for development
12. Click CREATE
13. Add GOOGLE_CLIENT_ID to .env file and copy CLient ID to here
13. Add GOOGLE_CLIENT_SECRET to .env file and copy CLient ID to here
14. Add additional Next Auth environment variables:
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_URL_INTERNAL=http://localhost:3000
NEXTAUTH_SECRET=generate key
Generate NEXTAUTH_SECRET with this command from the OpenSSL command prompt:
openssl rand -base64 32
Installer for OpenSSL on WIndows here: https://tecadmin.net/install-openssl-on-windows/
REF: https://next-auth.js.org/configuration/options

#Next Auth & Provider Setup
- Will be using the Google provider for authentication
- Create an API router at /api/auth to handle the authentication
- Create a provider component within the layout component so everything in app has access to auth session
- Create file with the Options object for Next Auth
- Options object contains Google provider and callback function for when a user signs in and a session is created
REF: https://next-auth.js.org/getting-started/example
1. Install Next Auth:
npm i next-auth
2. Add 'auth' folder to api folder and create catch-all router '[...nextauth]' in auth folder
3. Add 'route.js' file to [...nextauth] folder
4. Add 'utils' folder to root of project
5. Add 'authOptions.js' file to utils folder
6. Import GoogleProvider from 'next-auth/providers/google'
7. Create authOptions with the GoogleProvider with authorization params so doesn't automatically select last Google account that was used and the signIn and session callback functions to store user info in app DB (can add Github, FaceBook, etc providers here):
export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          prompts: 'consent',
          access_type: 'offline',
          response_type: 'code'
        }
      }
    })
  ],
  callbacks: {
    // Invoked on successful sign in
    async signIn({ profile }) {
      // 1. Connect to the database
      // 2. Check if user exists
      // 3. If not, create user
      // 4. Return true to allow sign in
    },
    // Session callback function that modifies the session object
    async session({ session }) {
      // 1. Get user from database
      // 2. Assign user id from the session
      // 3. Return session
    }
  }
};
8. Import authOptions from utils and NextAuth from 'next-auth/next' in app/api/auth/[...nextauth]/route.js
9. Create handler that instantiates NextAuth with the authOptions and export as GET and POST:
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
10. Add 'AuthProvider.jsx' to components and add 'use client' directive at the top
Note: auth session needs to be a Client Component and we don't want our layout to be a Client Component therefore we create a seperate component for the session provider that's a Client Component then bring it into the layout
11. Import SessionProvider from 'next-auth/react' and create AuthProvider component with children passed in:
return <SessionProvider>{ children}</SessionProvider>;
12. Import AuthProvider from components to app/layout.jsx and wrap html with it

#Sign In Button
1. Import signIn, signOut, useSession, getProviders from 'next-auth/react' and useEffect from 'react' in Navbar component
2. Get session:
const { data: session } = useSession();
3. Replace IsLoggedIn toggle with session
4. Create setAuthProvider with await getProviders() when instantiating useEffect and providers variable in the state:
const [providers, setProviders] = useState(null);
useEffect(() => {
  const setAuthProviders = async () => {
    const res = await getProviders();
    setProviders(res);
  };
  setAuthProviders();
}, []);
Test via Web Dev Tools React Components in browser and checking Navbar component hase provider object in the State
5. Loop through the providers in the Right Side Menu (Logged Out) to display the sign in button(s)

#Save User to Database & Session, Display Profile Image & Sign Out Button
1. Import connectDB from config and User model to authOptions util
2. Implement signIn callback to get the user from the database using the email from the provider or create the user from the profile from the provider if it doesn't exist then return true
3. Implement session callback get the user from the database using the email from the session and set the user id in the session to the one return from the database and return the session
Test by logging in and via Compass check that the user is added to the Users collection after View->Reload Data
4. Add Google URL for profile images to the nextConfig in next.config.mjs as a remotePattern for images:
images: {remotePatterns: [{protocol: 'https', hostname: 'lh3.googleusercontent.com', pathname: '**',},],
5. Display profile image, if available, in Profile dropdown button of Navbar component when signed in:
const profileImage = session?.user?.image;
src={profileImage || profileDefault}
6. Add onClick to sign out button in Profile dropdown button of Navbar component when signed in to hide profile menu and call signOut() from Next Auth

#Protecting Routes
- Secure certain pages by creating a middleware.js and add protect all routes or export a config var to protect certain routes
REF: https://next-auth.js.org/tutorials/securing-pages-and-api-routes
1. Add 'middleware.js' file in root of project and add:
export { default } from 'next-auth/middleware';
Test by logging out and every page will redirect to /api/auth/signin
2. Export config with array of routes to protect:
export const config = {matcher: ['/properties/add', '/profile', '/properties/saved', '/messages'],};
Test by going to a routes not listed when not signed and will display or go to route listed and will redirect to /api/auth/signin

#Add Property Form & Server Actions
- Server Actions are functions that run on the server to do anything we want including submitting forms to them using the action attribute (similar to PHP) instead of an onClick handler like we do with Client-side Components
- Very flexible and can be used in different ways, not limited to actions with forms: can be invoked from form event handlers within a useEffect Hook
- Create an async function with 'use server' directive at the top of the function's code within a page (aka inline function level or module level 'use server')
- Create a js file within app/actions folder with 'use server' directive at the top to call a Server Action in a CLient Component. All exported functions marked as Server Actions can be reused in both Client and Server Components.
REF: https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations
1. Add 'PropertyAddForm.jsx' component and import to Add Property Page (app/properties/add/page.jsx)
2. Add section container with PropertyAddForm component
3. Copy form from _themes_files/add-property.html to PropertyAddForm component and replace class, label for, etc.
4. Add 'actions' folder to app folder
5. Add 'addProperty.js' to actions folder and put 'use server' directive at the top
6. Export async addProperty function
7. Import addProperty action to PropertyAddForm component and add to form tag:
<form action={addProperty}>
Test by clicking Fake Filler browser extention, select a file and click Add Propety to submit the form then check the server console log for the message put in the action
8. Pass formData into the addProperty action
Test by outputing formData for all elements or formData.get('nameOfFormElement') and formData.getAll('nameOfFormArrayElement' for specific elements to the console when action is called
9. Format the data ready to be stored in the database
10. Import connectDB config, Property model, getSessionUser util, revalidatePath from 'next/chache' (to update the cache/listing after sumbmitting the form), and redirect from 'next/navigation'
11. Run connectDB(), get sessionUser and add user and as the property owner:
const propertyData = {owner: userId,...};
12. Save propertyData to database:
const newProperty = new Property(propertyData);
await newProperty.save();
13. Refresh the cache for homepage and layout component:
revalidatePath('/', 'layout');
14. Redirect user to the new property's page:
redirect(`/properties/${newProperty._id}`);
Test by checking new property data added to database via Compass

#Get User From Session
1. Add 'getSessionUser.js' to utils
2. Import getServerSession from 'next-auth/next' and authOptions from '@/utils/authOptions'
3. Create getSessionUser async function by calling await getServerSession with the authOptions and return user and userId
4. Import getSessionUser from '@/utils/getSessionUser' on any page that needs the user from the session:
const sessionUser = await getSessionUser();
if (!sessionUser || !sessionUser.userId) {
  throw new Error('User ID is required');
}
const { userId, user } = sessionUser;

#Custom Error Page
1. Add 'error.jsx' in app folder
2. Copy not-found.jsx content, change to ErrorPage function and add 'use client' directive
3. Update icon and page heading, pass in error and output error message on page

#Cloudinary Image Upload
- When uploading multiple images need to loop through them and convert to base 64 format
REF: https://cloudinary.com/documentation/node_quickstart
1. Go to cloudinary.com and create an account
2. Within a product environment go to Media Explorer to see all images
3. Client New Folder, e.g. propertypulse
4. Select Settings (gear icon at the bottom left) then select API Keys
5. Add the following variables to .env:
CLOUDINARY_CLOUD_NAME=your product environment name
CLOUDINARY_API_KEY=paste API key
CLOUDINARY_API_SECRET=paste API Secret
6. Install cloudinary:
npm i cloudinary
7. Add 'cloudinary.js' to config folder and import { v2 as cloudinary } from 'cloudinary'
8. Call cloudinary.config with the cloud name, API key and secret from .env:
cloudinary.config({cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET,});
9. Import cloudinary config to actions that need it and convert image to base64 before uploading to a folder in cloudinary and saving the secure_url in database or displayng on page. E.g.
const imageURLs = [];
for (const imageFile of images) {
  const imageBuffer = await imageFile.arrayBuffer();
  const imageArray = Array.from(new Uint8Array(imageBuffer));
  const imageData = Buffer.from(imageArray);
  const imageBase64 = imageData.toString('base64');   // Convert to base64
  // Make request to cloudinary
  const result = await cloudinary.uploader.upload(`data:image/png;base64,${imageBase64}`, {folder: 'propertypulse',});
  imageURLs.push(result.secure_url);
}
modelnameData.images = imageURLs;
Test by going to the Add Property Form and add a property with some images then check the database for array of images then copy cloudinary URL and paste in browser. In cloudinary check the folder created in step 3 has the images.

#Show & Delete Cloudinary Images
1. Add cloudinary as an image source in next.config.mjs:
{protocol: 'https', hostname: 'res.cloudinary.com', pathname: '**',},
2. Update pages and components to get images from cloudinary, e.g. property.images[0]
Note: you need to delete all the sample properties that were import top the DB with the local URL via Compass
3. Add 'PropertyImages.jsx' component called PropertyImages that takes in images then import it into the app/properties/[id]/page.jsx

#Serialize Lean Documents
- You can only pass plain to CLient Components from Server Components so create a utility to searilize objects
- Create a function that checks objects for the toJSON and toString methods
1. Add 'convertToObject.js' to utils folder and call it convertToSerializeableObject
2. Pass in a leanDocument and convert it to a serializable plain JavaScript object
3. Import convertToSerializeableObject util into Server Component and pass in response to Mongoose when using .lean() to convert it. E.g.
const properties = propertiesDocs.map(convertToSerializeableObject);  // Multiple objects
const property = convertToSerializeableObject(propertyDoc);           // Single objects
4. Extract public id's from image url in DB (after last slash and remove .ext at the end for ID) then delete images from Cloudinary
const publicIds = property.images.map((imageUrl) => {
  const parts = imageUrl.split('/');
  return parts.at(-1).split('.').at(0);
});
if (publicIds.length > 0) {
  for (let publicId of publicIds) {
    await cloudinary.uploader.destroy('propertypulse/' + publicId);
  }
}

#Toast Notifications
1. Install toastify
npm i react-toastify
2. Import ToastContainer from react-toastify, CSS to layout and container for it:
import 'react-toastify/dist/ReactToastify.css';
3. Import { toast } from 'react-toastify' on any pages or compoinents needing notifications

#Maps
- Need latitude and longitude for display location on map
- You can create a new Google Geocoding API key and restrict it to your domain when you go live
1. Go to https://console.cloud.google.com/
2. Search for geocode and select Geocoding APIs then click ENABLE, if not already
3. Paste key to NEXT_PUBLIC_GOOGLE_GEOCODING_API_KEY .env variable
4. Add 'PropertyMap.jsx' in components folder and create compnent function called PropertyMap that takes in the property
5. Import PropertyMap component to page or component displaying a map, like PropertyDetails component
6. Install react-geocode, mapbox-gl and react-map-gl:
npm i react-geocode mapbox-gl react-map-gl
7. Go to https://www.mapbox.com/, click Sign Up (or Log in), go to dashboard and paste token in NEXT_PUBLIC_MAPBOX_TOKEN .ENV variable
8. Import { useEffect, useState } from 'react', 'mapbox-gl/dist/mapbox-gl.css', Map, { Marker } from 'react-map-gl', and { setDefaults, fromAddress } from 'react-geocode'
9. Create variables for lat, lng, viewport, loading and geocodeError in useState and setDefaults for geocode, including API key
10. In useEffect create async function to fetchCoords using fromAddress geocode function then destructure the lat and lng from the results and set them in the viewport:
const res = await fromAddress(`${property.location.street} ${property.location.city} ${property.location.state} ${property.location.zipcode}`);
const { lat, lng } = res.results[0].geometry.location;
10. Check if loading coords and for errors and if not load the map:
<Map mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN} mapLib={import('mapbox-gl')} initialViewState={{longitude: lng, latitude: lat, zoom: 15,}} style={{ width: '100%', height: 500 }} mapStyle='mapbox://styles/mapbox/streets-v9'>
  <Marker longitude={lng} latitude={lat} anchor='bottom'>
    <Image src={pin} alt='location' width={40} height={40} />
  </Marker>
</Map>
REF Example: https://github.com/visgl/react-map-gl

#Social Media Share Buttons
REF: https://github.com/nygardk/react-share
1. Install react-share:
npm i react-share
2. Import SomeIcon from 'react-share' then add share icons to pages with URL and tags to share. E.g.
const shareUrl = `${process.env.NEXT_PUBLIC_DOMAIN}/properties/${property._id}`;
<FacebookShareButton url={shareUrl} quote={property.name} hashtag={`#${property.type.replace(/\s/g, '')}ForRent`}>
  <FacebookIcon size={40} round={true} />
</FacebookShareButton>
<TwitterShareButton url={shareUrl} title={property.name} hashtags={[`${property.type.replace(/\s/g, '')}ForRent`]}>
  <TwitterIcon size={40} round={true} />
</TwitterShareButton>
<WhatsappShareButton url={shareUrl} title={property.name} separator=':: '>
  <WhatsappIcon size={40} round={true} />
</WhatsappShareButton>
<EmailShareButton url={shareUrl} subject={property.name} body={`Check out this property listing: ${shareUrl}`}>
  <EmailIcon size={40} round={true} />
</EmailShareButton>

#useActionState & useFormStatus Hooks
- useActionState Hook that allows us to update the state based on the result of an action. Usage:
const [state, formAction] = useActionState(addMessage, {});
<form action={formAction}>
REF: https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations#server-side-form-validation
- useFormStatus Hook allows you to get the pending, data, method and action status of a form. Usage to disable button after being clicked:
const { pending } = useFormStatus();
<button type='submit' disabled={pending}>{pending ? 'Sending...' : 'Send Message'}</button>
REF: https://react.dev/reference/react-dom/hooks/useFormStatus

#Global Context
- Context is a way to share state between components without passing it into a component using component properties
- Alternative to using React's built-in Context API is to use an external package like Redux
- Create global context or other contexts and a provider then wrap your app in the provider in order to have access to the context from every component
1. Add 'context' folder to root of project
2. Add 'GlobalContext.js' file to context folder
3. Import { createContext, useContext, useState } from 'react'
4. Create context:
const GlobalContext = createContext();
5. Create provider:
// Create a provider
export function GlobalProvider({ children }) {
  const [globalVarName, setGlobalVarName] = useState('default value');
  return (<GlobalContext.Provider value={{globalVarName, setGlobalVarName,}}>{children}</GlobalContext.Provider>);
}
6. Create a custom hook to access context:
export function useGlobalContext() {
  return useContext(GlobalContext);
}
7. Add global context to layout by importing GlobalProvider then wrapping the HTML
8. Import useGlobalContext on page or component then destructure the variable(s) from the context:
const { globalVarName } = useGlobalContext();
9. Setting value in global context simple get the value to set and call set method:
setGlobalVarName('new value');
10. Update the value in pages and components import useGlobalContext and destructure the set method:
const { setGlobalVarName } = useGlobalContext();
setGlobalVarName('new value');
For counts can incrfement and decrement:
setUnreadCount((prevCount) => (read ? prevCount - 1 : prevCount + 1));
setUnreadCount((prevCount) => (isRead ? prevCount : prevCount - 1));

#Photoswipe Lightbox
REF: https://github.com/dromru/react-photoswipe-gallery
1. Install photoswipe library and react-photoswipe-gallery:
npm i photoswipe react-photoswipe-gallery
2. Add css to layout:
import 'photoswipe/dist/photoswipe.css';
3. Import Gallery and Item from 'react-photoswipe-gallery' to page with image gallery
4. Add 'use client' directive, wrap HTML on page with Gallery element then wrap images with Item element with properties and wrap image with ref, open and set Image properties ref to ref and onClick to open:
<Gallery>
  <Item
    original="https://placekitten.com/1024/768?image=1"
    thumbnail="https://placekitten.com/80/60?image=1"
    width="1024"
    height="768"
  >
    {({ ref, open }) => (
      <img ref={ref} onClick={open} src="https://placekitten.com/80/60?image=1" />
    )}
  </Item>
  <Item
    original="https://placekitten.com/1024/768?image=2"
    thumbnail="https://placekitten.com/80/60?image=2"
    width="1024"
    height="768"
  >
    {({ ref, open }) => (
      <img ref={ref} onClick={open} src="https://placekitten.com/80/60?image=2" />
    )}
  </Item>
</Gallery>

#Deploying to Vercel
1. Login/Sign up at https://vercel.com/
2. Connect account to GitHub
3. Create repo in GitHub for project to deploy and add it as the remote repo:
git remote add origin https://github.com/jstoops/next-property.git
4. Push last commit to remote repo:
git push -u origin main - first times
git push                - subsequent times
5. In Netwrok Access of Atlas MongoDB add server IP address (allow access from anywhere initially then switch to whitelisted IPs)
6. In Vercel select repo from GitHub to deploy and click Import
7. Add Environment Variables (can paste entire .env in first var field)
8. Click Deploy
9. Go to Settings->Environment Variables and update domain variables to the site's URL, e.g. https://next-property-weld.vercel.app/
10. Go to Deployments and select Redeploy on the last deployment
11. Go to https://console.cloud.google.com/ then API & Services->Credentials (make sure correct project is selected) and edit web client
12. + ADD URI for Authorized JavaScript origins and paste site's URL
13. + ADD URI for Authorized rediredt URIs, paste site's URL and add /api/auth/callback/google
14. Click Save (Publish the app via OAuth cosent screenm when ready to go live)
Test site is working and login


#Troubleshooting

Problem
Seeing this warning in the node server logs or browser console:
Only plain objects can be passed to Client Components from Server Components. Objects with toJSON methods are not supported. Convert it manually to a simple value before passing it to props.
Solution
Serialize object before passing to Client Components (use toString() method).
Or wrap .lean() call with convertToSerializeableObject util

