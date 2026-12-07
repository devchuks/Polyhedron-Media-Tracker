import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { getMediaTypeColors, getSubtype } from './UI';
import { canonicalizeMediaItem } from '../domain/mediaIdentity';
import { HomepageTitlePreview } from './HomepageTitlePreview';
import catalog from '../domain/homepageCatalog.json';

const detailPreviewFor = ({ type, id, provider, title, image, year }, details) => {
  // Some visual novels and graphic novels use a different provider from their shelf label.
  // Use the detail route that knows how to fetch that provider's record.
  const detailType = { igdb: 'games', openlibrary: 'books' }[provider] || type;
  const prefix = { igdb: 'igdb_', metron: 'series_' }[provider] || '';
  return canonicalizeMediaItem({
    id: `${prefix}${id}`,
    provider_id: id,
    apiSource: provider,
    title,
    image,
    year: String(year),
    description: details?.description,
    genres: details?.genres,
  }, detailType);
};

const CatalogMeta = ({ type, year }) => {
  const colors = getMediaTypeColors(type);
  return (
    <span className="gate-catalog-meta">
      <span className={`gate-catalog-type ${colors.bg} ${colors.textContent}`}>
        {type === 'movies' ? 'Movie' : getSubtype(type)}
      </span>
      <time dateTime={String(year)}>{year}</time>
    </span>
  );
};

const hideBrokenCover = event => { event.currentTarget.hidden = true; };

const CatalogRow = ({ row, index, initialCovers, onSelect }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const duration = row.length * (7.5 + (index % 3) * 0.65);
  const handleKeyDown = event => {
    const targetIndex = {
      ArrowLeft: (activeIndex + row.length - 1) % row.length,
      ArrowRight: (activeIndex + 1) % row.length,
      Home: 0,
      End: row.length - 1,
    }[event.key];

    if (targetIndex === undefined) return;
    event.preventDefault();
    event.currentTarget.children[targetIndex].focus({ preventScroll: true });
  };
  const renderCards = duplicate => row.map((item, position) => (
    <button
      type="button"
      key={`${item.type}:${item.provider}:${item.id}`}
      className="gate-catalog-card"
      aria-haspopup="dialog"
      tabIndex={!duplicate && position === activeIndex ? 0 : -1}
      onClick={() => onSelect(item)}
      onMouseDown={duplicate ? event => event.preventDefault() : undefined}
      onFocus={duplicate ? undefined : event => {
        setActiveIndex(position);
        if (event.currentTarget.matches(':focus-visible')) {
          event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
      }}
    >
      <span className="gate-catalog-art">
        <img
          src={item.image}
          alt=""
          loading={position < initialCovers || position >= row.length - 2 ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={hideBrokenCover}
        />
        <span className="gate-catalog-open" aria-hidden="true">↗</span>
      </span>
      <span className="gate-catalog-text">
        <span className="gate-catalog-title">{item.title}</span>
        <CatalogMeta type={item.type} year={item.year} />
      </span>
    </button>
  ));

  return (
    <div
      className="gate-catalog-row"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.scrollLeft = 0;
      }}
    >
      <div className="gate-catalog-track" style={{
        animationDuration: `${duration}s`,
        animationDirection: index % 2 === 0 ? 'reverse' : 'normal',
      }}>
        <div className="gate-catalog-group" onKeyDown={handleKeyDown}>{renderCards(false)}</div>
        <div className="gate-catalog-group gate-catalog-copy" aria-hidden="true">{renderCards(true)}</div>
      </div>
    </div>
  );
};

export default function GateCatalog({ inactive, onOpenEntry, onPreviewChange }) {
  // Rotate each row once so it opens at the seam with a different title on each visit.
  const [rows] = useState(() => catalog.map(row => {
    const offset = Math.floor(Math.random() * row.length);
    return [...row.slice(offset), ...row.slice(0, offset)];
  }));
  const [initialCovers] = useState(() => Math.ceil(window.innerWidth / 208) + 2);
  const [selected, setSelected] = useState(null);
  const [detailsByKey, setDetailsByKey] = useState(null);
  const [opening, setOpening] = useState(false);
  const [openError, setOpenError] = useState(false);
  const preview = useRef(null);

  useLayoutEffect(() => {
    if (selected && !preview.current.open) preview.current.showModal();
  }, [selected]);

  useEffect(() => {
    if (!selected || detailsByKey) return;
    let active = true;
    import('../domain/homepageDetails.json').then(
      ({ default: data }) => { if (active) setDetailsByKey(data); },
      () => { if (active) setDetailsByKey({}); },
    );
    return () => { active = false; };
  }, [selected, detailsByKey]);

  const details = selected && detailsByKey?.[`${selected.provider}:${selected.type}:${selected.id}`];
  const close = () => preview.current.close();
  const select = item => {
    setSelected(item);
    onPreviewChange(true);
  };
  const handleClose = () => {
    setSelected(null);
    setOpenError(false);
    onPreviewChange(false);
  };
  const openEntry = async () => {
    setOpening(true);
    setOpenError(false);
    try {
      await onOpenEntry(detailPreviewFor(selected, details));
    } catch {
      setOpenError(true);
    } finally {
      setOpening(false);
    }
  };
  return (
    <>
      <div className="gate-catalog" inert={inactive}>
        {rows.map((row, index) => (
          <CatalogRow key={index} row={row} index={index} initialCovers={initialCovers} onSelect={select} />
        ))}
      </div>
      <dialog
        ref={preview}
        className="gate-preview"
        aria-labelledby="gate-preview-title"
        onClose={handleClose}
        onClick={event => { if (event.target === event.currentTarget) close(); }}
      >
        {selected && (
          <div className="gate-preview-layout">
            <button type="button" className="gate-preview-close" aria-label="Close title preview" onClick={close}>
              <X className="size-4" aria-hidden="true" />
            </button>
            <div className="gate-preview-scroll" tabIndex={0} role="region" aria-label="Title details">
              <HomepageTitlePreview entry={selected} details={details} loading={!detailsByKey} />
            </div>
            <footer className="gate-preview-footer">
              {openError && <p role="alert" className="text-xs text-error">Could not open this title. Try again.</p>}
              <button type="button" className="gate-preview-link" onClick={openEntry} disabled={opening}>
                {opening ? 'Opening…' : 'Open in Polyhedron'} <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
              </button>
            </footer>
          </div>
        )}
      </dialog>
    </>
  );
}
