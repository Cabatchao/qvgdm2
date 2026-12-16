import { franchiseData } from '@/data/franchiseData';
import type { ZioCopy } from '@/data/zioCopy';
import ArrowIcon from './ArrowIcon';
import CopyMarkup from './zio/CopyMarkup';

export default function FranchiseTerms({ copy }: { copy?: ZioCopy['terms'] }) {
  return (
    <section id="franchise" className="franchise-section" aria-labelledby="franchise-title">
      <div className="section">
        <p className="eyebrow">{copy?.eyebrow ?? 'Les repères pour nous rejoindre'}</p>
        <h2 id="franchise-title">{copy ? <CopyMarkup html={copy.titleHtml} /> : <>Votre projet.<br />Un cadre pour avancer.</>}</h2>
        <dl className="franchise-numbers">
          <div>
            <dt>Droit d’entrée</dt>
            <dd>
              {franchiseData.entryFee.toLocaleString('fr-FR')} €
              <span>{copy?.tax ?? franchiseData.entryFeeTax}</span>
              <span className="franchise-budget-note">{copy?.feeNote ?? 'Le droit d’entrée ne représente pas l’investissement total du projet.'}</span>
            </dd>
          </div>
          <div><dt>Redevance mensuelle</dt><dd>{franchiseData.royaltyPercent} %<span>du chiffre d’affaires mensuel {franchiseData.royaltyBase}</span></dd></div>
          <div><dt>Durée du contrat</dt><dd>{franchiseData.contractYears} ans</dd></div>
        </dl>
        {copy && <p className="franchise-note">{copy.benefitHeading}</p>}
        <div className="franchise-benefits">
          {copy ? copy.benefits.map(benefit => (
            <div key={benefit.title}><h3>{benefit.title}</h3><p>{benefit.body}</p></div>
          )) : franchiseData.benefits.map(benefit => (
            <div key={benefit.title}><p>{benefit.description}</p></div>
          ))}
        </div>
        <p className="franchise-note">{copy?.note ?? 'L’apport personnel et l’investissement total, selon le format et le local, sont à confirmer par l’équipe Pizza Zio.'}</p>
        <a className="text-link" href="#projet">{copy ? 'Préparer mon projet' : 'Préparer notre premier échange'} <ArrowIcon direction="up-right" /></a>
      </div>
    </section>
  );
}

