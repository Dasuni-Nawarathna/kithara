# Deployment Guide — Kithara

## Domain & Infrastructure
- **Production Subdomain:** `kithara.pixbeelabs.com`
- **Base Domain:** `pixbeelabs.com` (Cloudflare DNS)
- **Vercel Project:** `kithara`
- **GitHub Repository:** `kithara` (Private)

## Cloudflare DNS Record
Add the following A Record in Cloudflare DNS for `pixbeelabs.com`:
- **Type:** `A`
- **Name:** `kithara`
- **IPv4 Address:** `76.76.21.21`
- **Proxy Status:** DNS Only (Grey Cloud)
- **TTL:** Auto

## Live Publish Setup (Optional)
To allow zero-terminal content publishing through `/admin`:
1. Generate a Fine-Grained GitHub Personal Access Token with **Contents: Read/Write** on the `kithara` repository.
2. In the `/admin` portal, paste your GitHub username, repository name, and token under the "Publish Live" tab.
