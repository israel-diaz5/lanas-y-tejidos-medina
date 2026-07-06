export const environment = {
  production: false,
  whatsappNumber: '51901044338',
  currency: 'PEN',
  currencySymbol: 'S/.',
  taxRate: 0.18,
  github: {
    // GitHub is used as a serverless NoSQL database layer.
    // These can be left blank: the app falls back to the bundled
    // /data/products.json and simulates writes locally. Admins can also
    // configure the repo + token at runtime from the Admin > Ajustes panel.
    owner: '',
    repo: '',
    branch: 'main',
    productsPath: 'data/products.json',
    ordersPath: 'data/orders-log.json',
    // Never commit a real token here for a public repo. Prefer runtime config.
    token: '',
  },
  localProductsUrl: 'data/products.json',
};
