(() => {
  const products = window.driveTrailProducts;
  const categories = new Map([
    ['all', 'All'], ['exterior', 'Exterior'], ['interior', 'Interior'],
    ['detailing-kits', 'Detailing kits'], ['lighting-tech', 'Lighting & tech'],
  ]);
  const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 });
  const params = new URLSearchParams(window.location.search);

  function element(tag, text = '', className = '') {
    const item = document.createElement(tag);
    item.textContent = text;
    if (className) item.className = className;
    return item;
  }

  function link(label, href, className = '') {
    const anchor = element('a', label, className);
    anchor.href = href;
    return anchor;
  }

  function detailUrl(product) {
    return 'product-detail.html?id=' + encodeURIComponent(product.id);
  }

  function buyButton(product) {
    let url;
    try {
      url = new URL(product.flipkartUrl);
    } catch {
      return pendingButton(product);
    }
    if (url.protocol !== 'https:' || !['flipkart.com', 'www.flipkart.com'].includes(url.hostname)) return pendingButton(product);
    const anchor = link('Buy on Flipkart ↗', url.href, 'button primary');
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    return anchor;
  }

  function pendingButton(product) {
    return element('span', product.sample ? 'Sample listing' : 'Flipkart link pending', 'button unavailable');
  }

  function image(photo, lazy = true) {
    const item = element('img');
    item.src = photo.path;
    item.alt = photo.alt;
    if (lazy) item.loading = 'lazy';
    return item;
  }

  function productLabel(product) {
    return categories.get(product.category) + (product.sample ? ' · Sample product' : '');
  }

  function productCard(product) {
    const card = element('article', '', 'product-card sweep');
    const media = link('', detailUrl(product), 'product-media');
    media.setAttribute('aria-label', 'View ' + product.title);
    media.append(image(product.images[0]));
    const body = element('div', '', 'card-body');
    const heading = element('h3');
    heading.append(link(product.title, detailUrl(product)));
    const actions = element('div', '', 'card-actions');
    actions.append(link('View details', detailUrl(product), 'button'), buyButton(product));
    body.append(
      element('p', productLabel(product), 'product-category'),
      heading,
      element('p', product.shortDescription),
      element('strong', currency.format(product.price), 'price'),
    );
    if (product.affiliate && product.flipkartUrl) body.append(element('p', 'Drive Trail may earn a commission through this link.'));
    body.append(actions);
    card.append(media, body);
    return card;
  }

  const featured = document.querySelector('#featured-products');
  if (featured) {
    const picks = products.filter((product) => product.featured).slice(0, 3);
    featured.replaceChildren(...picks.map(productCard));
    if (!picks.some((product) => product.sample)) {
      document.querySelector('#featured-title + p').hidden = true;
    }
  }

  const grid = document.querySelector('#product-grid');
  if (grid) {
    const search = document.querySelector('#product-search');
    const sort = document.querySelector('#product-sort');
    const filters = document.querySelector('#category-filters');
    const results = document.querySelector('#result-count');
    const requested = params.get('category');
    let category = categories.has(requested) ? requested : 'all';
    const controls = new Map();

    function render() {
      const query = search.value.trim().toLowerCase();
      const matches = products.filter((product) => {
        const searchable = [product.title, categories.get(product.category), product.shortDescription, ...product.features].join(' ').toLowerCase();
        return (category === 'all' || category === product.category) && searchable.includes(query);
      });
      const comparators = {
        'price-low': (left, right) => left.price - right.price,
        'price-high': (left, right) => right.price - left.price,
        name: (left, right) => left.title.localeCompare(right.title),
        featured: (left, right) => Number(right.featured) - Number(left.featured),
      };
      matches.sort(comparators[sort.value]);
      controls.forEach((button, key) => button.setAttribute('aria-pressed', String(key === category)));
      results.textContent = matches.length
        ? matches.length + (matches.length === 1 ? ' product' : ' products')
        : 'No matching products. Try another search or category.';
      grid.replaceChildren(...matches.map(productCard));
    }

    categories.forEach((label, key) => {
      const button = element('button', label);
      button.type = 'button';
      button.addEventListener('click', () => {
        category = key;
        const url = new URL(window.location.href);
        if (key === 'all') url.searchParams.delete('category');
        else url.searchParams.set('category', key);
        history.replaceState(null, '', url);
        render();
      });
      controls.set(key, button);
      filters.append(button);
    });
    search.addEventListener('input', render);
    sort.addEventListener('change', render);
    render();
  }

  const detail = document.querySelector('#product-detail');
  if (!detail) return;
  const product = products.find((item) => item.id === params.get('id'));
  if (!product) {
    detail.replaceChildren(element('h1', 'Product unavailable'), element('p', 'Choose a product from the catalog to view its details.'));
    return;
  }
  document.title = product.title + ' | Drive Trail';
  const layout = element('div', '', 'detail-grid');
  const gallery = element('div');
  const primary = image(product.images[0], false);
  primary.className = 'detail-main-image';
  gallery.append(primary);
  if (product.images.length > 1) {
    const thumbs = element('div', '', 'thumbnails');
    thumbs.setAttribute('role', 'group');
    thumbs.setAttribute('aria-label', 'Product photos');
    const buttons = product.images.map((photo, index) => {
      const thumb = element('button');
      thumb.type = 'button';
      thumb.setAttribute('aria-label', 'View photo ' + (index + 1) + ': ' + photo.alt);
      thumb.setAttribute('aria-pressed', String(index === 0));
      const preview = image(photo);
      preview.alt = '';
      thumb.append(preview);
      thumb.addEventListener('click', () => {
        primary.src = photo.path;
        primary.alt = photo.alt;
        buttons.forEach((button) => button.setAttribute('aria-pressed', String(button === thumb)));
      });
      return thumb;
    });
    thumbs.append(...buttons);
    gallery.append(thumbs);
  }

  const copy = element('div', '', 'detail-copy');
  const features = element('ul');
  features.append(...product.features.map((feature) => element('li', feature)));
  const buy = buyButton(product);
  buy.classList.add('detail-cta');
  copy.append(
    element('p', productLabel(product), 'product-category'),
    element('h1', product.title),
    element('strong', currency.format(product.price), 'price'),
    element('p', product.description),
    element('h2', 'Key features'),
    features,
    buy,
  );
  if (product.sample) copy.append(element('p', 'Illustrative price, imagery and specifications.'));
  if (product.affiliate && product.flipkartUrl) copy.append(element('p', 'Drive Trail may earn a commission through this link.'));
  const specs = element('section', '', 'specs');
  const specsTitle = element('h2', 'Specifications & compatibility');
  specsTitle.id = 'specs-title';
  const table = element('table');
  table.setAttribute('aria-labelledby', specsTitle.id);
  const rows = element('tbody');
  Object.entries(product.specs).forEach(([label, value]) => {
    const row = element('tr');
    const heading = element('th', label);
    heading.scope = 'row';
    row.append(heading, element('td', value));
    rows.append(row);
  });
  table.append(rows);
  specs.append(specsTitle, table);
  layout.append(gallery, copy);
  detail.append(layout, specs);
})();
