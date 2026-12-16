import assert from 'node:assert/strict';
import { before, after, afterEach, test, mock } from 'node:test';
import React from 'react';
import { JSDOM } from 'jsdom';
import ZioHome from '../components/zio/ZioHome';

let dom: JSDOM;
let testing: typeof import('@testing-library/react');
before(async () => {
  dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost', pretendToBeVisual: true });
  for (const [key, value] of Object.entries({ window: dom.window, document: dom.window.document, navigator: dom.window.navigator, HTMLElement: dom.window.HTMLElement, HTMLInputElement: dom.window.HTMLInputElement, HTMLTextAreaElement: dom.window.HTMLTextAreaElement, Event: dom.window.Event, IS_REACT_ACT_ENVIRONMENT: true })) {
    Object.defineProperty(globalThis, key, { configurable: true, value, writable: true });
  }
  Object.defineProperty(window, 'matchMedia', { value: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }) });
  Object.defineProperty(globalThis, 'IntersectionObserver', { configurable: true, value: class { observe() {} disconnect() {} } });
  dom.window.HTMLMediaElement.prototype.pause = function () {};
  dom.window.HTMLMediaElement.prototype.play = async function () {};
  dom.window.HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  dom.window.HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
  testing = await import('@testing-library/react');
});
afterEach(() => { testing.cleanup(); mock.restoreAll(); });
after(() => dom.window.close());

function render() {
  const result = testing.render(React.createElement(ZioHome));
  testing.fireEvent.click(result.getAllByRole('button', { name: 'Préparer mon projet' })[0]);
  return result;
}
function change(container: HTMLElement, id: string, value: string) {
  const field = container.querySelector(`#${id}`); assert.ok(field);
  testing.fireEvent.change(field, { target: { value } });
}
function submit(container: HTMLElement) { testing.fireEvent.submit(container.querySelector('#candidate-form')!); }

test('préparation fermée : espaces refusés, texte local modifiable, aucun appel réseau', () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => { throw new Error('Aucun réseau autorisé'); });
  const { container } = render();
  change(container, 'prepare-city', '  '); change(container, 'prepare-idea', 'Mon projet fictif.'); submit(container);
  assert.match(container.querySelector('[role="alert"]')!.textContent!, /ville ou le secteur que vous envisagez/);
  assert.equal((container.querySelector('.prepared') as HTMLElement).hidden, true);
  change(container, 'prepare-city', ' Lille & alentours '); submit(container);
  const output = container.querySelector('#candidate-text') as HTMLTextAreaElement;
  assert.match(output.value, /Ville ou secteur : Lille & alentours/);
  assert.match(output.value, /Calendrier envisagé : À définir/);
  change(container, 'candidate-text', '<script>exemple littéral</script>');
  assert.equal(output.value, '<script>exemple littéral</script>');
  assert.equal(container.querySelector('script'), null);
  assert.equal(fetchMock.mock.callCount(), 0);
  assert.equal(container.querySelector('form[action="/api/lead"]'), null);
});

test('les deux formats conservent leurs détails propres sans mélanger comptoir et salle', () => {
  const { container } = render();
  change(container, 'prepare-city', 'Lille'); change(container, 'prepare-idea', 'Projet fictif de recette.');
  change(container, 'prepare-place', 'Accès comptoir.');
  change(container, 'prepare-format', 'restaurant');
  assert.equal((container.querySelector('#prepare-place') as HTMLTextAreaElement).value, '');
  change(container, 'prepare-place', 'Salle et terrasse.'); submit(container);
  const output = () => (container.querySelector('#candidate-text') as HTMLTextAreaElement).value;
  assert.match(output(), /Avec restaurant/); assert.match(output(), /Salle et terrasse/); assert.doesNotMatch(output(), /Accès comptoir/);
  testing.fireEvent.click(testing.screen.getByRole('button', { name: 'Revenir à mes réponses' }));
  change(container, 'prepare-format', 'emporter'); submit(container);
  assert.match(output(), /À emporter/); assert.match(output(), /Accès comptoir/); assert.doesNotMatch(output(), /Salle et terrasse/);
  const active = container.querySelector('[aria-pressed="true"]'); assert.match(active!.textContent!, /À emporter/);
});

test('mouvement réduit : aucun chargement automatique du film, lecture sur action explicite', () => {
  const play = mock.method(dom.window.HTMLMediaElement.prototype, 'play', async () => {});
  const { container } = render(); const video = container.querySelector('video')!;
  assert.equal(video.getAttribute('src'), null); assert.equal(play.mock.callCount(), 0);
  testing.fireEvent.click(testing.screen.getByRole('button', { name: 'Lire la vidéo d’ambiance' }));
  assert.equal(video.getAttribute('src'), '/zio/zio-ambiance.mp4'); assert.equal(play.mock.callCount(), 1);
});

