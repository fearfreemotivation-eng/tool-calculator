import { absolute, ids, path, info, categories } from '../config';
export function GET() {
  const urls = [
    '/',
    ...Object.keys({ ...categories, ...info }).map((key) => '/' + key + '/'),
    ...ids.map(path),
  ];
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls
        .map((url) => '<url><loc>' + absolute(url) + '</loc></url>')
        .join('\n') +
      '</urlset>',
  );
}
