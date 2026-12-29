import { absolute } from '../config';
export function GET() {
  return new Response(
    'User-agent: *\nAllow: /\nDisallow: /cdn-cgi/\n\nSitemap: ' + absolute('/sitemap.xml') + '\n',
  );
}
