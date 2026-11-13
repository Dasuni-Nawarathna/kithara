const https = require('https');
const fs = require('fs');
const path = require('path');

const imagesDir = path.join(__dirname, 'images');
if (!fs.existsSync(imagesDir)) fs.mkdirSync(imagesDir, { recursive: true });

const subjects = [
  { term: "Sigiriya rock fortress Sri Lanka", out: "dest-sigiriya.jpg" },
  { term: "Ella nine arch bridge Sri Lanka", out: "dest-ella.jpg" },
  { term: "Yala national park leopard Sri Lanka", out: "dest-yala.jpg" },
  { term: "Kandy temple tooth Sri Lanka", out: "dest-kandy.jpg" },
  { term: "Galle fort Sri Lanka", out: "dest-galle.jpg" },
  { term: "Trincomalee Sri Lanka beach", out: "dest-trincomalee.jpg" },
  { term: "Arugam bay Sri Lanka surf", out: "dest-arugambay.jpg" },
  { term: "Wilpattu national park Sri Lanka", out: "dest-wilpattu.jpg" },
  { term: "Sri Lanka train tea plantation", out: "hero.jpg" },
  { term: "Sri Lanka cultural triangle", out: "hero-2.jpg" },
  { term: "Sri Lanka southern coast ocean", out: "hero-3.jpg" },
  { term: "Sri Lanka classic tour", out: "pkg-classic.jpg" },
  { term: "Sri Lanka east coast beach", out: "pkg-east.jpg" },
  { term: "Sri Lanka safari wildlife", out: "pkg-wildlife.jpg" },
  { term: "Sri Lanka tea hills nuwara eliya", out: "pkg-hills.jpg" },
  { term: "Sri Lanka beach sunset", out: "pkg-honeymoon.jpg" },
  { term: "Sri Lanka train window scenery", out: "exp-train.jpg" },
  { term: "Blue whale Sri Lanka ocean", out: "exp-whale.jpg" },
  { term: "Sri Lanka leopard safari", out: "exp-safari.jpg" },
  { term: "Sigiriya sunrise mist Sri Lanka", out: "exp-sigiriya.jpg" },
  { term: "Sri Lanka tea estate plantation", out: "exp-tea.jpg" },
  { term: "Galle fort rampart wall Sri Lanka", out: "exp-galle.jpg" },
  { term: "Sri Lanka cooking curry food", out: "exp-cooking.jpg" },
  { term: "Adams peak pilgrims Sri Lanka", out: "exp-adamspeak.jpg" },
  { term: "Sri Lanka landscape scenery", out: "gallery-1.jpg" },
  { term: "Sri Lanka stilt fisherman", out: "gallery-2.jpg" },
  { term: "Sri Lanka elephant nature", out: "gallery-3.jpg" },
  { term: "Sri Lanka Sigiriya fresco painting", out: "gallery-4.jpg" },
  { term: "Sri Lanka Kandy perahera", out: "gallery-5.jpg" },
  { term: "Sri Lanka Mirissa beach palm", out: "gallery-6.jpg" },
  { term: "Sri Lanka jungle waterfall water", out: "gallery-7.jpg" },
  { term: "Sri Lanka tuk tuk street road", out: "gallery-8.jpg" },
  { term: "Sri Lanka Buddhist temple stupa", out: "gallery-9.jpg" },
  { term: "Sri Lanka whale tail ocean", out: "gallery-10.jpg" },
  { term: "Sri Lanka Ella rock mountain", out: "gallery-11.jpg" },
  { term: "Sri Lanka Galle lighthouse sea", out: "gallery-12.jpg" }
];

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const options = {
      headers: {
        'User-Agent': 'Kithara-Sri-Lanka-Tourism/1.0 (kithara.pixbeelabs.com; contact@kithara.com)'
      }
    };
    https.get(url, options, (res) => {
      let data = '';
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(fetchJson(res.headers.location));
      }
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const options = {
      headers: {
        'User-Agent': 'Kithara-Sri-Lanka-Tourism/1.0 (kithara.pixbeelabs.com; contact@kithara.com)'
      }
    };
    https.get(url, options, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(downloadFile(res.headers.location, destPath));
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`Failed with status ${res.statusCode}`));
      }
      const file = fs.createWriteStream(destPath);
      res.pipe(file);
      file.on('finish', () => {
        file.close(() => resolve(true));
      });
    }).on('error', reject);
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  console.log('Starting photo download from Wikimedia Commons...');
  const credits = [];

  for (const item of subjects) {
    const targetFile = path.join(imagesDir, item.out);
    if (fs.existsSync(targetFile) && fs.statSync(targetFile).size > 10000) {
      console.log(`Already exists: ${item.out}`);
      continue;
    }

    console.log(`Searching for: ${item.term} -> ${item.out}`);
    const searchUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(item.term + ' filetype:bitmap')}&gsrnamespace=6&gsrlimit=10&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1400&format=json`;

    try {
      const data = await fetchJson(searchUrl);
      if (!data.query || !data.query.pages) {
        console.log(`No results for ${item.term}`);
        await sleep(2500);
        continue;
      }

      const pages = Object.values(data.query.pages);
      let chosen = null;
      for (const p of pages) {
        if (!p.imageinfo || !p.imageinfo[0]) continue;
        const info = p.imageinfo[0];
        const meta = info.extmetadata || {};
        const license = (meta.LicenseShortName ? meta.LicenseShortName.value : '').toLowerCase();
        
        // Accept CC / Public Domain
        const isFree = license.includes('cc') || license.includes('public domain') || license.includes('pd');
        if (isFree && (info.thumburl || info.url)) {
          chosen = {
            url: info.thumburl || info.url,
            author: meta.Artist ? meta.Artist.value.replace(/<[^>]*>?/gm, '').trim() : 'Wikimedia Commons Contributor',
            license: meta.LicenseShortName ? meta.LicenseShortName.value : 'CC BY-SA',
            page: info.descriptionurl || 'https://commons.wikimedia.org/'
          };
          break;
        }
      }

      if (chosen) {
        console.log(`Downloading ${chosen.url} to ${item.out}...`);
        await downloadFile(chosen.url, targetFile);
        credits.push({
          file: `images/${item.out}`,
          subject: item.term,
          author: chosen.author || 'Wikimedia Commons',
          licence: chosen.license || 'CC BY-SA',
          source: chosen.page,
          page: chosen.page
        });
        console.log(`Saved ${item.out}`);
      } else {
        console.log(`No suitable CC image found for ${item.term}`);
      }
    } catch (err) {
      console.error(`Error fetching ${item.term}:`, err.message);
    }

    await sleep(2500);
  }

  if (credits.length > 0) {
    fs.writeFileSync(path.join(imagesDir, 'credits-raw.json'), JSON.stringify(credits, null, 2), 'utf8');
    console.log(`Recorded ${credits.length} credits.`);
  }
  console.log('Finished image download process.');
}

main();
