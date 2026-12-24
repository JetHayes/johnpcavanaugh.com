# Booking form Worker

Takes the form on `/book.html` and emails it to John. It keeps no copy and logs nothing.

## Set up once

1. Create a Cloudflare account and choose **Domains > Onboard a domain**. Enter `johnpcavanaugh.com` on the free plan.
2. Check the imported DNS records before you continue. The site needs all of these, set to **DNS only**:
   - `A` for `johnpcavanaugh.com`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - `CNAME` for `www`: `jethayes.github.io`
   - Every `MX` and `TXT` record GoDaddy has, copied exactly
3. If DNSSEC is on at GoDaddy, turn it off. Then replace GoDaddy's nameservers with the two Cloudflare gives you.
4. When Cloudflare says the domain is active, go to **Compute > Email Service > Email Sending** and onboard `johnpcavanaugh.com`.
5. Add `bookings@johnpcavanaugh.com` as a destination address and click the link in the email Cloudflare sends.
6. In **Workers & Pages**, import this repo as `speaking-form` with root directory `worker`, no build command, and deploy command `npx wrangler deploy`. Set the production branch to the one that holds this folder: `speaking-first` until the redesign is merged, then `main`.

## Test before the new site goes live

    curl -i https://forms.johnpcavanaugh.com/book \
      -H 'Origin: https://johnpcavanaugh.com' -H 'Content-Type: application/json' \
      -d '{"name":"Test","email":"you@example.com","org":"Test","unset":true}'

A `204` and an email in your inbox means it works.
