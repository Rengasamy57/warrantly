# Warrantly

A small personal warranty organizer. Add a product you bought, and
Warrantly works out when its warranty ends and how many days are left.

## Screenshots

Sample products are shown in the screenshots.

![Your products screen with Active, Expiring soon and Expired products](screenshots/products.png)

![Add a product form](screenshots/add-product.png)

## What it does

- Add a product with its name, brand, purchase date and warranty duration
- Calculates the warranty expiry date automatically, including leap
  years and short months (31 January plus 1 month ends on the last day
  of February)
- Shows the remaining days and a status: Active, Expiring soon
  (30 days or less left) or Expired
- Edit or delete a product, with a confirm step before deleting
- Search products by name

Your data is saved only in your browser (LocalStorage). There is no
account and no server.

## Run it locally

```bash
cd app
npm install
npm run dev
```

## Build

```bash
cd app
npm run build
```

## Tests

Date tests are in `app/warranty-tests.mjs`. They cover leap years,
12, 24 and 36 month warranties, and the Active, Expiring soon and
Expired boundaries.

```bash
cd app
node warranty-tests.mjs
```

Built with React, Vite, TypeScript and Tailwind CSS.
