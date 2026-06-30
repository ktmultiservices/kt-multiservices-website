# KT Multiservices Website

This is a responsive React and Tailwind CSS single-page website for KT Multiservices.

## Files

- `index.html`: React app, Tailwind styling, SEO metadata, schema, forms, animation logic, and WhatsApp button.
- `api/contact.js`: Vercel serverless endpoint that sends form submissions through Resend.
- `.env.example`: Required email delivery environment variables.
- `assets/kt-hero.png`: Generated professional hero image used on the home page.
- `robots.txt` and `sitemap.xml`: Basic SEO crawler support.

## Customize Before Publishing

Update these placeholders in `index.html`:

- Phone number: `717-847-2750`
- Email: `ktmulti19@gmail.com`
- WhatsApp number: `17178472750`
- Website URL: `https://www.ktmultiservices.com/`

## Contact Form Email Delivery

The contact and appointment forms post to `/api/contact`. The API validates the required fields, sends the message through Resend, and only returns success after Resend accepts the email.

Set these environment variables in Vercel:

- `RESEND_API_KEY`: Your Resend API key.
- `CONTACT_TO_EMAIL`: `ktmulti19@gmail.com`
- `RESEND_FROM_EMAIL`: A verified sender in Resend. Use `KT Multiservices <onboarding@resend.dev>` for initial testing, then replace it with a verified domain email such as `KT Multiservices <info@yourdomain.com>`.
