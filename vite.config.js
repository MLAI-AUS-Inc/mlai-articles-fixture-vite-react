import { blog } from './src/blog.jsx';

const base = (process.env.PAGES_BASE_PATH || '') + '/';
export default { base, plugins: [blog(base)] };
