export function renderToolsPage(title: string, bodyHtml: string) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@700;800&display=swap" rel="stylesheet">

    <link rel="icon" type="image/svg+xml" href="/images/favicon.svg">
    <link rel="stylesheet" href="/css/styles.css">
  </head>
  <body class="tools-page">
    <header class="site-header scrolled">
      <div class="container nav-container">
        <a href="/" class="nav-logo" aria-label="Abel Fresnillo — Home">AF</a>
        <nav class="tools-nav" aria-label="Tools navigation">
          <a href="/tools" class="tools-breadcrumb">Tools</a>
        </nav>
      </div>
    </header>
    <main id="main-content" class="tools-main">
      <div class="container tools-container">
        ${bodyHtml}
      </div>
    </main>
  </body>
</html>`;
}
