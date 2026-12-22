import { absolute } from '../config';
export function GET() {
  return new Response(
    'User-agent: *\nAllow: /\nSitemap: ' + absolute('/sitemap.xml') + '\n',
  );
}
