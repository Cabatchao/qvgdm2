import { expect, test, type Locator } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('le parcours de lancement est lisible et ses destinations existent', async ({ page, isMobile }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('main')).toBeVisible();
  if (!isMobile) await expect(page.getByRole('navigation', { name: 'Navigation principale' })).toBeVisible();
  await expect(page.getByRole('banner').getByRole('button', { name: 'Préparer mon projet', exact: true })).toBeVisible();

  const invalidFragments = await page.locator('a[href^="#"]').evaluateAll((links) => links
    .map((link) => link.getAttribute('href') ?? '')
    .filter((href) => href.length > 1 && !document.getElementById(decodeURIComponent(href.slice(1)))));
  expect(invalidFragments).toEqual([]);

  const compare = page.getByRole('link', { name: 'Découvrir les deux formats' });
  await compare.scrollIntoViewIfNeeded();
  await expect(compare).toBeInViewport();
  await compare.click();
  await expect(page).toHaveURL(/#formats$/);
  await expect(page.locator('#formats').getByRole('heading', { level: 2 })).toBeInViewport();
  await page.getByRole('link', { name: 'Préparer mon projet', exact: true }).click();
  await expect(page).toHaveURL(/#projet$/);
  const notice = page.locator('#projet .preparation-notice');
  await notice.scrollIntoViewIfNeeded();
  await expect(notice).toBeInViewport();
  await expect(notice).toContainText('Les candidatures ne sont pas encore ouvertes sur cette page.');
  expect(errors).toEqual([]);
});

test('la préparation fermée reste locale et ne crée aucun faux envoi', async ({ page }) => {
  const leadRequests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/api/lead') leadRequests.push(request.method());
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#projet');
  const section = page.locator('#projet');
  await expect(section).toBeVisible();
  await expect(section.getByRole('textbox')).toHaveCount(0);
  await expect(section.locator('button[type="submit"]')).toHaveCount(0);
  await expect(section).toContainText('Cette préparation est personnelle : aucun texte n’est transmis à Pizza Zio.');
  await expect(section.getByRole('status')).toHaveCount(0);

  await section.getByRole('button', { name: 'Préparer mon projet', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('#preparation-status')).toContainText('rien n’est transmis à Pizza Zio');
  await expect(page.locator('form[action="/api/lead"]')).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: /envoyer/i })).toHaveCount(0);

  const city = dialog.getByLabel('La ville ou le secteur que vous envisagez', { exact: true });
  await city.fill('Lille & alentours');
  await dialog.getByLabel('Votre parcours et votre projet', { exact: true }).fill('Projet fictif pour vérifier la préparation locale.');
  await expect(dialog.getByLabel('Votre idée d’emplacement (facultatif)', { exact: true })).not.toHaveAttribute('required');
  await dialog.getByRole('button', { name: 'Préparer mon texte', exact: true }).click();

  const draft = dialog.getByLabel('Votre texte, à relire et à modifier', { exact: true });
  await expect(draft).toBeVisible();
  await expect(draft).toBeFocused();
  await expect(draft).toHaveValue(/Format envisagé : À emporter/);
  await expect(draft).toHaveValue(/Ville ou secteur : Lille & alentours/);
  await expect(draft).toHaveValue(/Calendrier envisagé : À définir/);
  await draft.fill('Texte fictif relu et modifié, conservé dans cet onglet.');
  await expect(draft).toHaveValue('Texte fictif relu et modifié, conservé dans cet onglet.');
  await expect(dialog.getByRole('button', { name: 'Copier mon texte', exact: true })).toBeEnabled();
  await expect(dialog.getByRole('button', { name: 'Télécharger mon texte', exact: true })).toBeEnabled();
  await expect(dialog.getByRole('status')).toBeEmpty();
  await expect(dialog.locator('#preparation-status')).toContainText('Les candidatures sont fermées sur cette page');
  await dialog.getByRole('button', { name: 'Revenir à mes réponses', exact: true }).click();
  await expect(city).toHaveValue('Lille & alentours');
  expect(leadRequests).toEqual([]);
});

test('les pages légales sont accessibles et ramènent au site', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Données personnelles', exact: true }).click();
  await expect(page).toHaveURL(/\/confidentialite$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('main')).toBeVisible();
  await page.goto('/');
  await page.getByRole('link', { name: 'Mentions légales', exact: true }).click();
  await expect(page).toHaveURL(/\/mentions-legales$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('main')).toBeVisible();
});

test('aucun débordement horizontal sur mobile, tablette et ordinateur', async ({ page }) => {
  for (const width of [320, 390, 621, 700, 768, 801, 820, 1100, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      page: document.documentElement.scrollWidth,
    }));
    expect(dimensions.page, `débordement à ${width}px`).toBeLessThanOrEqual(dimensions.viewport + 1);
  }
});

test('les pages respectent les contrôles automatiques WCAG essentiels', async ({ page }) => {
  for (const path of ['/', '/confidentialite', '/mentions-legales']) {
    await page.goto(path);
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(result.violations, `${path}: ${JSON.stringify(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })))}`).toEqual([]);
  }
});

test('la réduction des animations conserve le contenu et les liens', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Préparer mon projet' })).toBeVisible();
  await expect(page.locator('#projet')).toBeVisible();
  const scrollBehavior = await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
  expect(scrollBehavior).toBe('auto');
});

test('les photos se chargent sans décalage et les polices locales sont actives', async ({ page, baseURL }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  let releaseImages = () => {};
  const imageGate = new Promise<void>((resolve) => { releaseImages = resolve; });
  await page.route(/\/zio\/[^/?]+\.(?:jpe?g|png|webp|avif|svg)(?:\?.*)?$/, async (route) => {
    await imageGate;
    await route.continue();
  });

  const reserved: { width: number; height: number }[] = [];
  const images = page.locator('main img');
  async function showImage(image: Locator) {
    if (await image.getAttribute('aria-hidden') === 'true') {
      const source = await image.getAttribute('src');
      const format = source === '/zio/zio-takeaway.jpg' ? /^À emporter/ : /^Avec restaurant/;
      await page.getByRole('group', { name: 'Choisir un format' }).getByRole('button', { name: format }).click();
      await expect(image).toHaveAttribute('aria-hidden', 'false');
    }
    await image.scrollIntoViewIfNeeded();
    await expect(image).toBeVisible();
    await expect(image).toHaveCSS('opacity', '1');
    await expect(image).toBeInViewport();
  }
  try {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.fonts.ready);
    expect(await images.count()).toBeGreaterThan(0);
    for (const image of await images.all()) {
      await showImage(image);
      const dimensions = await image.evaluate((element: HTMLImageElement) => ({
        width: element.getBoundingClientRect().width,
        height: element.getBoundingClientRect().height,
        naturalWidth: element.naturalWidth,
        naturalHeight: element.naturalHeight,
      }));
      expect(dimensions.naturalWidth).toBe(0);
      expect(dimensions.naturalHeight).toBe(0);
      expect(dimensions.width).toBeGreaterThan(0);
      expect(dimensions.height).toBeGreaterThan(0);
      reserved.push(dimensions);
    }
  } finally {
    releaseImages();
  }

  await expect.poll(() => images.evaluateAll((elements: HTMLImageElement[]) => elements
    .filter((image) => !image.complete || image.naturalWidth === 0 || image.naturalHeight === 0)
    .map((image) => image.currentSrc || image.src))).toEqual([]);
  for (const [index, image] of (await images.all()).entries()) {
    await showImage(image);
    const rendered = await image.boundingBox();
    expect(rendered!.width).toBeCloseTo(reserved[index].width, 0);
    expect(rendered!.height).toBeCloseTo(reserved[index].height, 0);
    const source = new URL(await image.evaluate((element: HTMLImageElement) => element.currentSrc));
    expect(source.origin).toBe(baseURL);
    expect(source.pathname).toMatch(/^\/zio\/.+\.(?:jpe?g|png|webp|avif|svg)$/);
  }

  const fonts = await page.evaluate(() => ({
    body: getComputedStyle(document.querySelector('.zio')!).fontFamily.split(',')[0].replaceAll('"', '').trim(),
    heading: getComputedStyle(document.querySelector('#zio-title > span:first-child')!).fontFamily.split(',')[0].replaceAll('"', '').trim(),
    cover: getComputedStyle(document.querySelector('#zio-title > .last-line')!).fontFamily.split(',')[0].replaceAll('"', '').trim(),
    coverStyle: getComputedStyle(document.querySelector('#zio-title > .last-line')!).fontStyle,
    loaded: [...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family.replaceAll('"', '')),
    resources: performance.getEntriesByType('resource').map(({ name }) => name).filter((name) => /\.(woff2?|ttf|otf)(\?|$)/.test(name)),
  }));
  expect(fonts.body).toBe('Manrope');
  expect(fonts.heading).toBe('Cormorant Garamond');
  expect(fonts.cover).toBe('Cormorant Garamond');
  expect(fonts.coverStyle).toBe('italic');
  expect(fonts.loaded).toEqual(expect.arrayContaining(['Manrope', 'Cormorant Garamond']));
  expect(fonts.resources.length).toBeGreaterThan(0);
  expect(fonts.resources.some((resource) => new URL(resource).pathname === '/zio/manrope.ttf')).toBe(true);
  expect(fonts.resources.some((resource) => /^\/zio\/cormorant-[0-2]\.ttf$/.test(new URL(resource).pathname))).toBe(true);
  for (const resource of fonts.resources) {
    expect(new URL(resource).origin).toBe(baseURL);
    expect(new URL(resource).pathname).toMatch(/^\/(?:zio\/(?:manrope|cormorant-[0-2])\.ttf|fonts\/[^/]+\.woff2)$/);
  }
});

test('les animations CSS progressent et la préférence de réduction les désactive', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const title = page.getByRole('heading', { level: 1 });
  const intro = page.locator('.zio-hero-copy > .intro').first();
  const entrance = await intro.evaluate((element) => {
    const animation = element.getAnimations().find((candidate) => candidate instanceof CSSAnimation && candidate.animationName === 'zio-intro');
    if (!animation) return null;
    animation.currentTime = 0;
    animation.play();
    return { duration: Number(animation.effect?.getTiming().duration), transform: getComputedStyle(element).transform };
  });
  expect(entrance).not.toBeNull();
  expect(entrance!.duration).toBeGreaterThan(0);
  expect(entrance!.transform).not.toBe('none');
  await expect.poll(() => intro.evaluate((element) => getComputedStyle(element).transform)).not.toBe(entrance!.transform);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  const motion = await page.evaluate(() => ({
    scroll: getComputedStyle(document.documentElement).scrollBehavior,
    targets: [...document.querySelectorAll('.zio .intro, .zio-hero-image img, .zio-hero-image video, .format-images img')].map((element) => {
      const style = getComputedStyle(element);
      return { animation: style.animationName, transition: style.transitionDuration };
    }),
    running: document.getAnimations().filter((animation) => animation.playState === 'running' || animation.pending).length,
  }));
  expect(motion.scroll).toBe('auto');
  expect(motion.targets.length).toBeGreaterThan(0);
  for (const target of motion.targets) {
    expect(target.animation).toBe('none');
    expect(target.transition).toBe('0s');
  }
  expect(motion.running).toBe(0);
  await expect(intro).toHaveCSS('transform', 'none');
  await expect(title).toBeVisible();
  await page.getByRole('link', { name: 'Préparer mon projet' }).click();
  await expect(page).toHaveURL(/#projet$/);
  await expect(page.locator('#projet')).toBeInViewport();
});


test('chaque page reçoit une CSP de production et des scripts avec un nonce renouvelé', async ({ request }) => {
  const nonces = new Set<string>();
  for (const path of ['/', '/confidentialite', '/mentions-legales', '/']) {
    const response = await request.get(path);
    expect(response.ok()).toBeTruthy();
    const headers = response.headers();
    const policy = headers['content-security-policy'];
    expect(policy).toBeTruthy();
    expect(policy).not.toContain("'unsafe-inline'");
    expect(policy).not.toContain("'unsafe-eval'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("form-action 'self'");
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['cache-control']).toContain('no-store');
    const nonce = policy.match(/'nonce-([^']+)'/)?.[1];
    expect(nonce).toBeTruthy();
    expect(nonces.has(nonce!)).toBe(false);
    nonces.add(nonce!);
    const html = await response.text();
    const inlineScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)]
      .filter((match) => !/\bsrc=/.test(match[1]) && match[2].trim());
    expect(inlineScripts.length).toBeGreaterThan(0);
    for (const script of inlineScripts) expect(script[1], `nonce absent sur ${path}`).toContain(`nonce="${nonce}"`);
  }
});

test('l’API de la version fermée refuse la collecte avec une réponse explicite', async ({ request }) => {
  const response = await request.post('/api/lead', { data: {} });
  expect(response.status()).toBe(503);
  expect(response.headers()['cache-control']).toContain('no-store');
  expect(response.headers()['x-content-type-options']).toBe('nosniff');
  const body = await response.json();
  expect(body.ok).toBe(false);
  expect(body.code).toBe('INTAKE_UNAVAILABLE');
  expect(body).not.toHaveProperty('submissionId');
});

test('la zone, les deux formats et la fermeture du formulaire sont explicites', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.zio-hero .eyebrow')).toContainText('Nord (59)');
  const formats = page.getByRole('group', { name: 'Choisir un format' });
  const takeaway = formats.getByRole('button', { name: /^À emporter/ });
  const restaurant = formats.getByRole('button', { name: /^Avec restaurant/ });
  await expect(takeaway).toHaveAttribute('aria-pressed', 'true');
  await expect(restaurant).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#formats h3')).toHaveText('Le comptoir donne le rythme.');
  await restaurant.click();
  await expect(restaurant).toHaveAttribute('aria-pressed', 'true');
  await expect(takeaway).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#formats h3')).toHaveText('Le plaisir de recevoir.');
  await expect(page.locator('.format-images img[aria-hidden="false"]')).toHaveAttribute('src', '/zio/zio-room.jpg');
  await takeaway.click();
  await expect(takeaway).toHaveAttribute('aria-pressed', 'true');
  await expect(restaurant).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#formats h3')).toHaveText('Le comptoir donne le rythme.');
  await expect(page.locator('.format-images img[aria-hidden="false"]')).toHaveAttribute('src', '/zio/zio-takeaway.jpg');
  await expect(page.locator('#formats .format-note')).toContainText('Les candidatures sont fermées sur cette page.');
  await expect(page.locator('#formats .format-note')).toContainText('rien n’est transmis à Pizza Zio');
  await expect(page.locator('#projet')).toContainText('Les candidatures ne sont pas encore ouvertes sur cette page.');
  await expect(page.locator('#projet a[href^="http"]')).toHaveCount(0);
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
});

test('le mouvement réduit garde l’affiche et charge la vidéo seulement après une action explicite', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const movies: string[] = [];
  page.on('request', req => { if (new URL(req.url()).pathname === '/zio/zio-ambiance.mp4') movies.push(req.url()); });
  await page.goto('/');
  const video = page.locator('#zio-ambiance');
  const button = page.getByRole('button', { name: 'Lire la vidéo d’ambiance', exact: true });
  await page.bringToFront();
  await expect(button).toBeVisible();
  await expect(video).toHaveAttribute('poster', '/zio/zio-room.jpg');
  await expect(video).not.toHaveAttribute('src');
  await expect(video).toHaveJSProperty('paused', true);
  expect(movies).toEqual([]);
  await button.click();
  await expect(video).toHaveAttribute('src', '/zio/zio-ambiance.mp4');
  await expect.poll(() => movies.length).toBeGreaterThan(0);
});

