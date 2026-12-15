'use client';

/* eslint-disable @next/next/no-img-element -- Shared with the standalone consultation export: local images must work without the Next.js image server. CSS reserves their layout and below-fold photos load lazily. */

import { FormEvent, useEffect, useRef, useState } from 'react';
import { franchiseData } from '@/data/franchiseData';
import { zioCopy } from '@/data/zioCopy';
import CopyMarkup from './CopyMarkup';
import FranchiseTerms from '../FranchiseTerms';
import Network from '../Network';
import FAQ from '../FAQ';
import LeadForm from '../LeadForm';

type Format = 'emporter' | 'restaurant';
const formats = {
  emporter: {
    label: franchiseData.formats[0], type: 'Retrait au comptoir',
    ...zioCopy.formats.emporter,
    localLabel: 'Votre idée d’emplacement (facultatif)',
    localHint: 'Quartier, visibilité, accès pour le retrait des commandes… Notez ce que vous savez déjà.',
  },
  restaurant: {
    label: franchiseData.formats[1], type: 'Service à table',
    ...zioCopy.formats.restaurant,
    localLabel: 'Le lieu que vous imaginez (facultatif)',
    localHint: 'La salle, l’accueil, l’ambiance, un local repéré… Vos premières idées suffisent.',
  },
};

function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    const button = buttonRef.current;
    if (!video || !button) return;
    const hero = video.closest('.zio-hero')!;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let requested = !motion.matches && !connection?.saveData;
    let visible = true;
    let attempt = 0;
    video.muted = true;
    button.hidden = false;
    const update = () => {
      const playing = !video.paused && !video.ended;
      button.classList.toggle('is-playing', playing);
      button.setAttribute('aria-label', playing ? 'Mettre la vidéo d’ambiance en pause' : 'Lire la vidéo d’ambiance');
      button.querySelector('span')!.textContent = playing ? 'Pause' : 'Lire la vidéo';
    };
    const sync = () => {
      const currentAttempt = ++attempt;
      if (!requested || !visible || document.hidden) { video.pause(); update(); return; }
      if (!video.getAttribute('src')) video.src = video.dataset.src!;
      video.play().catch(() => {
        if (currentAttempt !== attempt) return;
        requested = false; update();
      });
    };
    const play = () => { hero.classList.add('has-video'); update(); };
    const error = () => { requested = false; hero.classList.remove('has-video'); button.hidden = true; };
    const toggle = () => { requested = !requested; sync(); };
    const preference = () => { if (motion.matches) { requested = false; sync(); } };
    video.addEventListener('playing', play);
    video.addEventListener('pause', update);
    video.addEventListener('error', error);
    button.addEventListener('click', toggle);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', preference);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(hero);
    update(); sync();
    return () => {
      attempt++; observer.disconnect(); video.pause();
      video.removeEventListener('playing', play);
      video.removeEventListener('pause', update);
      video.removeEventListener('error', error);
      button.removeEventListener('click', toggle);
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', preference);
    };
  }, []);
  return <>
    <div className="zio-hero-image">
      <img src="/zio/zio-room.jpg" alt="La salle et le comptoir de Pizza Zio" fetchPriority="high" />
      <video ref={videoRef} id="zio-ambiance" data-src="/zio/zio-ambiance.mp4" poster="/zio/zio-room.jpg" preload="none" muted loop playsInline aria-hidden="true" tabIndex={-1} />
    </div>
    <button ref={buttonRef} className="zio-video-control" type="button" aria-controls="zio-ambiance" aria-label="Lire la vidéo d’ambiance" hidden>
      <svg className="video-play" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 2.5 13 8 4 13.5Z" fill="currentColor" /></svg>
      <svg className="video-pause" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 3v10M11 3v10" stroke="currentColor" strokeWidth="2" /></svg>
      <span>Lire la vidéo</span>
    </button>
  </>;
}

export default function ZioHome({ available = false }: { available?: boolean }) {
  const [format, setFormat] = useState<Format>('emporter');
  const [city, setCity] = useState('');
  const [idea, setIdea] = useState('');
  const [timeline, setTimeline] = useState('À définir');
  const [places, setPlaces] = useState({ emporter: '', restaurant: '' });
  const [prepared, setPrepared] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const output = useRef<HTMLTextAreaElement>(null);
  const cityInput = useRef<HTMLInputElement>(null);
  const ideaInput = useRef<HTMLTextAreaElement>(null);
  const current = formats[format];
  const legalTarget = available ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  const legalWindowHint = available ? <span className="sr-only"> (nouvel onglet)</span> : null;

  useEffect(() => { if (prepared) output.current?.focus(); }, [prepared]);
  function choose(value: Format) { setFormat(value); setPrepared(false); setCopyStatus(''); }
  function openProject() {
    if (available) { document.getElementById('projet')?.scrollIntoView(); return; }
    setCopyStatus(''); dialog.current?.showModal();
  }
  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!city.trim()) { setError('Indiquez la ville ou le secteur que vous envisagez.'); cityInput.current?.focus(); return; }
    if (!idea.trim()) { setError('Ajoutez quelques mots sur votre parcours et ce qui vous donne envie d’ouvrir un Pizza Zio.'); ideaInput.current?.focus(); return; }
    setError(''); setCopyStatus('');
    setText(`Mon projet Pizza Zio\n\nFormat envisagé : ${current.label}\nVille ou secteur : ${city.trim()}\nCalendrier envisagé : ${timeline}\n\nMon parcours et mon projet\n${idea.trim()}${places[format].trim() ? `\n\nMon idée de lieu\n${places[format].trim()}` : ''}`);
    setPrepared(true);
  }
  async function copy() {
    try { await navigator.clipboard.writeText(text); setCopyStatus('Votre texte est copié. Aucun envoi n’a été effectué.'); }
    catch { output.current?.focus(); output.current?.select(); setCopyStatus('La copie automatique est indisponible. Votre texte est sélectionné : vous pouvez le copier manuellement.'); }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'mon-projet-pizza-zio.txt';
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <div className="zio" id="haut">
    <a className="skip-link" href="#contenu">Aller au contenu</a>
    <header className="nav shell">
      <nav aria-label="Navigation principale"><a href="#famille">L’esprit Zio</a><a href="#formats">Les formats</a><a href="#franchise">Les conditions</a></nav>
      <a href="#haut" className="zio-brand" aria-label="Accueil Pizza Zio"><img src="/zio/zio-logo.svg" alt="Pizza Zio" width="125" height="89" /></a>
      <button className="solid desktop-contact" onClick={openProject}>{zioCopy.outro.cta}</button>
      <button className="mobile-contact" onClick={openProject} aria-label={zioCopy.outro.cta}>Mon projet</button>
    </header>
    <main id="contenu">
      <section className="zio-hero" aria-labelledby="zio-title">
        <div className="zio-hero-copy">
          <p className="eyebrow intro">{zioCopy.hero.eyebrow} · {franchiseData.recruitingArea}</p>
          <h1 id="zio-title">{zioCopy.hero.titleLines.map((line, index) => <span key={line} className={index === zioCopy.hero.titleLines.length - 1 ? 'last-line' : undefined}>{line}</span>)}</h1>
          <p className="intro">{zioCopy.hero.lead}<br />{' '}{zioCopy.hero.support}</p>
          <div className="zio-hero-actions intro"><a className="solid" href="#formats">{zioCopy.hero.cta}</a><a href="#famille">{zioCopy.hero.secondary}</a></div>
          <div className="zio-hero-base"><span><CopyMarkup html={zioCopy.hero.base} /></span><span>{franchiseData.restaurants.length} adresses<br />dans le Nord</span></div>
        </div>
        <HeroVideo />
      </section>
      <section className="zio-story shell" id="famille">
        <div className="story-title"><p className="eyebrow">{zioCopy.story.eyebrow}</p><h2><CopyMarkup html={zioCopy.story.titleHtml} /></h2></div>
        <div className="story-photos"><figure className="chef-photo"><img src="/zio/zio-chef.jpg" alt="Un pizzaïolo Pizza Zio devant le four" loading="lazy" /><figcaption>Le métier, dans les gestes.</figcaption></figure><figure className="room-photo"><img src="/zio/zio-pizza.jpg" alt="Une pizza Pizza Zio à la burrata, au jambon et aux tomates" loading="lazy" /></figure></div>
        <div className="story-text">{zioCopy.story.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}<a className="text-link" href="#formats">{zioCopy.story.cta}</a></div>
      </section>
      <section className="formats-wrap" id="formats"><div className="shell">
        <div className="formats-heading"><p className="eyebrow">{zioCopy.formats.eyebrow}</p><h2><CopyMarkup html={zioCopy.formats.titleHtml} /></h2><p>{zioCopy.formats.intro}</p></div>
        <div className="format-controls" role="group" aria-label="Choisir un format">
          <button type="button" className={format === 'emporter' ? 'active' : ''} aria-pressed={format === 'emporter'} onClick={() => choose('emporter')}>À emporter<span>Le rythme du comptoir</span></button>
          <button type="button" className={format === 'restaurant' ? 'active' : ''} aria-pressed={format === 'restaurant'} onClick={() => choose('restaurant')}>Avec restaurant<span>Le plaisir de recevoir</span></button>
        </div>
        <div className="format-scene"><div className="format-images">
          <img className={format === 'emporter' ? 'active' : ''} src="/zio/zio-takeaway.jpg" alt="Des boîtes Pizza Zio pour la vente à emporter" loading="lazy" aria-hidden={format !== 'emporter'} />
          <img className={format === 'restaurant' ? 'active' : ''} src="/zio/zio-room.jpg" alt="La salle de Pizza Zio" loading="lazy" aria-hidden={format !== 'restaurant'} />
          <div className="format-caption">Votre projet prend forme</div>
        </div><div className="format-copy"><div aria-live="polite" aria-atomic="true"><span className="eyebrow">{current.type}</span><h3>{current.title}</h3><p>{current.description}</p><div className="format-question"><span>Pour commencer</span><p>{current.question}</p></div></div><button className="solid" onClick={openProject}>{zioCopy.outro.cta}</button></div></div>
        <p className="format-note">{available ? 'L’investissement, l’apport et la faisabilité sont à étudier selon votre format et votre local. Aucune disponibilité territoriale n’est garantie.' : zioCopy.formats.note}</p>
      </div></section>
      <FranchiseTerms copy={available ? undefined : zioCopy.terms} />
      <Network copy={available ? undefined : zioCopy.network} />
      <FAQ available={available} copy={available ? undefined : zioCopy.faq} />
      {available ? <LeadForm available /> : <section id="projet" className="zio-project shell">
        <div><p className="eyebrow">{zioCopy.outro.eyebrow}</p><h2><CopyMarkup html={zioCopy.outro.titleHtml} /></h2></div>
        <div><p>{zioCopy.outro.body}</p><p className="preparation-notice">{zioCopy.outro.status}</p><button className="solid" onClick={openProject}>{zioCopy.outro.cta}</button><noscript><p>Activez JavaScript pour préparer votre texte ici. Aucun dossier n’est envoyé depuis ce site.</p></noscript></div>
      </section>}
    </main>
    <footer className="zio-footer"><div className="shell"><img src="/zio/zio-logo.svg" alt="Pizza Zio" width="116" height="83" /><p><CopyMarkup html={zioCopy.footerHtml} /></p><div className="footer-line"><span>Franchise Pizza Zio · {franchiseData.recruitingArea}</span><nav aria-label="Liens utiles"><a href="/mentions-legales" {...legalTarget}>Mentions légales{legalWindowHint}</a><a href="/confidentialite" {...legalTarget}>Données personnelles{legalWindowHint}</a><a href="#haut">Retour en haut</a></nav><span>Photos et vidéo · Pizza Zio / Mundo Studio</span></div></div></footer>
    {!available && <dialog ref={dialog} id="candidate" aria-labelledby="candidate-title" aria-describedby="preparation-status" onClick={event => {
      if (event.target !== dialog.current) return;
      const r = dialog.current.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.current.close();
    }}>
      <button className="close" type="button" aria-label="Fermer la préparation" onClick={() => dialog.current?.close()}>×</button>
      <p className="eyebrow">{zioCopy.form.eyebrow}</p><h2 id="candidate-title"><CopyMarkup html={zioCopy.form.titleHtml} /></h2>
      <p className="preparation-status" id="preparation-status">{zioCopy.form.status}</p>
      <form id="candidate-form" onSubmit={prepare} hidden={prepared}>
        {error && <p className="field-error" role="alert">{error}</p>}
        <label htmlFor="prepare-format">Le format que vous envisagez</label><select id="prepare-format" value={format} onChange={event => choose(event.target.value as Format)}><option value="emporter">À emporter</option><option value="restaurant">Avec restaurant</option></select>
        <label htmlFor="prepare-city">La ville ou le secteur que vous envisagez</label><input ref={cityInput} id="prepare-city" value={city} onChange={event => setCity(event.target.value)} required maxLength={90} autoComplete="off" placeholder="Ex. Lille et sa métropole" />
        <label htmlFor="prepare-idea">Votre parcours et votre projet</label><textarea ref={ideaInput} id="prepare-idea" value={idea} onChange={event => setIdea(event.target.value)} required maxLength={1200} rows={4} placeholder="Votre expérience, ce qui vous attire dans la restauration, le rôle que vous aimeriez tenir…" />
        <label htmlFor="prepare-timeline">Votre calendrier envisagé</label><select id="prepare-timeline" value={timeline} onChange={event => setTimeline(event.target.value)}><option>À définir</option><option>Dans moins de 6 mois</option><option>Entre 6 et 12 mois</option><option>Dans plus d’un an</option></select>
        <label htmlFor="prepare-place">{current.localLabel}</label><textarea id="prepare-place" value={places[format]} onChange={event => setPlaces(previous => ({ ...previous, [format]: event.target.value }))} maxLength={700} rows={3} placeholder={current.localHint} />
        <button className="solid" type="submit">Préparer mon texte</button>
      </form>
      <div className="prepared" hidden={!prepared}><label htmlFor="candidate-text">Votre texte, à relire et à modifier</label><textarea ref={output} id="candidate-text" rows={10} value={text} onChange={event => { setText(event.target.value); setCopyStatus(''); }} /><div className="prepared-actions"><button className="solid" type="button" disabled={!text.trim()} onClick={copy}>Copier mon texte</button><button className="outline" type="button" disabled={!text.trim()} onClick={download}>Télécharger mon texte</button><button className="text-link" type="button" onClick={() => { setPrepared(false); setCopyStatus(''); }}>Revenir à mes réponses</button></div><p role="status" className="copy-status">{copyStatus}</p></div>
      <p className="fineprint">{zioCopy.form.footer}</p>
    </dialog>}
  </div>;
}
