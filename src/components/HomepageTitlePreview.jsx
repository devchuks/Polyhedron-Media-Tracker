import { Star } from 'lucide-react';
import { MediaDetailDescription, MediaDetailHeading } from './MediaDetailOverview';
import { formatFancyDate, ImageWithFallback, MetaItem, Pill, resolveMediaImage, SectionWrapper, Tag } from './UI';

export const HomepageTitlePreview = ({ entry, details, loading }) => (
  <div className="gate-preview-content">
    {details?.banner && (
      <div className="gate-preview-backdrop" aria-hidden="true">
        <img src={details.banner} alt="" referrerPolicy="no-referrer" />
      </div>
    )}
    <figure className="gate-preview-cover">
      <ImageWithFallback src={resolveMediaImage(entry, entry.type, 'lg')} alt={entry.title} loading="eager" />
    </figure>
    <div className="gate-preview-heading flex flex-col gap-3">
      <MediaDetailHeading title={entry.title} year={entry.year} type={entry.type} headingId="gate-preview-title" compact />
      {(details?.facts?.length > 0 || details?.score) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-mono uppercase tracking-widest text-base-content/70 border-b border-base-300 pb-3">
          {details.facts?.map(([label, value]) => (
            <MetaItem key={label} label={label} value={/^\d{4}-\d{2}-\d{2}$/.test(value) ? formatFancyDate(value) : value} />
          ))}
          {details.score && (
            <span className="flex items-center gap-1 text-warning font-bold" aria-label={`Provider rating ${details.score}`}>
              <Star className="size-3 fill-warning" aria-hidden="true" /> {details.score}
            </span>
          )}
        </div>
      )}
    </div>
    <div className="gate-preview-overview flex flex-col gap-4 min-w-0">
      <MediaDetailDescription isLoading={loading}>{details?.description}</MediaDetailDescription>
      {(details?.genres?.length > 0 || details?.credits?.length > 0) && (
        <SectionWrapper className="flex flex-col gap-4">
          {details.genres?.length > 0 && (
            <div className="flex flex-col gap-2">
              <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-base-content/60">Genres</h3>
              <div className="flex flex-wrap gap-1.5">
                {details.genres.map(genre => <Tag key={genre} text={genre} isBg />)}
              </div>
            </div>
          )}
          {details.credits?.map(([role, people]) => (
            <div className="flex flex-col gap-2" key={role}>
              <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-base-content/60">{role}</h3>
              <div className="flex flex-wrap gap-1.5">
                {people.map(person => <Pill key={person} main={person} normalText />)}
              </div>
            </div>
          ))}
        </SectionWrapper>
      )}
    </div>
  </div>
);
