export const environment = {
  production: true,
  // Same origin as the site: in production Caddy (see Caddyfile) forwards
  // /api and /uploads to Strapi, so requests and image URLs stay relative.
  apiUrl: '',
};
