# Shefaa - Supabase setup files

These files connect the Shefaa demo frontend to the Supabase project and document the starter schema.

## Project
- Project: Shefaa-Pharmacy
- Region: Frankfurt (EU Central)
- API URL: https://vpzgpoenkxiodlfjuonh.supabase.co

## Add the config
Copy `assets/js/config.js` into the matching folder in the Shefaa frontend.
Load it before your application script, for example:
```html
<script src="assets/js/config.js"></script>
<script src="assets/js/app.js"></script>
```

## Security
- The included key is a Supabase publishable key and is intended for browser use.
- Never expose a secret key or `service_role` key in frontend files.
- RLS is enabled on every table in this starter schema.
- The database currently contains no customer data or demo product records.

## Scope
This is a learning/demo setup. It includes a public sample catalogue, profiles, favourites, and banners.
It does not implement medicine ordering, prescription processing, dispensing, payment, or delivery.
Do not use it for real pharmacy operations or real customer/medical information.
