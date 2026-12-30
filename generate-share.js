const fs = require('fs');
const path = require('path');

const beritaDir = path.join(__dirname, 'berita');
const shareDir = path.join(__dirname, 'share');

if (!fs.existsSync(shareDir)) {
  fs.mkdirSync(shareDir, { recursive: true });
}

const files = fs.readdirSync(beritaDir).filter(f => f.endsWith('.json'));

files.forEach(file => {
  const raw = fs.readFileSync(path.join(beritaDir, file), 'utf8');
  const data = JSON.parse(raw);
  const slug = file.replace('.json', '');

  const title = (data.title || 'Warga Murakata Media').replace(/"/g, '&quot;');
  const desc = (data.summary || 'Dari Bumi Murakata, Mengabarkan untuk Dunia').replace(/"/g, '&quot;');
  
  let imgUrl = 'https://wargamurakatamedia.github.io/logo.png';
  if (data.image) {
    if (data.image.startsWith('http')) {
      imgUrl = data.image;
    } else {
      // Rapikan spasi atau karakter khusus di nama file foto agar terbaca WhatsApp
      const cleanPath = data.image.replace(/^\//, '').split('/').map(encodeURIComponent).join('/');
      imgUrl = 'https://wargamurakatamedia.github.io/' + cleanPath;
    }
  }

  const targetUrl = `/?berita=${encodeURIComponent(slug)}`;

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${desc}" />
  <meta property="og:image" content="${imgUrl}" />
  <meta property="og:image:secure_url" content="${imgUrl}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:url" content="https://wargamurakatamedia.github.io/share/${slug}.html" />
  <meta property="og:type" content="article" />
  <meta http-equiv="refresh" content="0; url=${targetUrl}" />
</head>
<body>
  <p>Membuka berita... <a href="${targetUrl}">Klik di sini jika tidak berpindah otomatis.</a></p>
</body>
</html>`;

  fs.writeFileSync(path.join(shareDir, `${slug}.html`), html, 'utf8');
});

console.log(`Berhasil memperbarui ${files.length} halaman pratinjau WhatsApp di folder /share.`);
