import { getMediaTypeColors, getSubtype, TextBlockSkeleton } from './UI';

export const MediaDetailHeading = ({ title, year, type, headingId, compact = false }) => {
  const Heading = compact ? 'h2' : 'h1';
  const colors = getMediaTypeColors(type);
  const titleSize = compact ? 'text-2xl min-[520px]:text-3xl lg:text-4xl' : 'text-3xl lg:text-4xl xl:text-5xl flex items-baseline gap-2 flex-wrap';
  const yearSize = compact ? 'text-base lg:text-xl' : 'text-xl lg:text-2xl xl:text-3xl';

  return (
    <div className={`flex items-start justify-between gap-3 w-full ${compact ? 'flex-wrap' : ''}`}>
      <Heading id={headingId} className={`${titleSize} font-black uppercase tracking-tight font-sans leading-none min-w-0 wrap-anywhere`}>
        {title}{year && <> <span className={`${yearSize} font-medium text-base-content/60 tracking-normal whitespace-nowrap`}>{year}</span></>}
      </Heading>
      <span className={`w-fit shrink-0 inline-flex items-center px-2 py-0.5 mt-1 text-[10px] font-mono font-bold tracking-[0.15em] uppercase border border-base-300 ${colors.bg} ${colors.textContent}`}>
        {compact && type === 'movies' ? 'Movie' : getSubtype(type)}
      </span>
    </div>
  );
};

export const MediaDetailDescription = ({ isLoading, children }) => (
  <div className="flex flex-col gap-1">
    <span className="text-[10px] font-mono font-bold text-base-content/60 uppercase tracking-widest">Description</span>
    {isLoading ? <TextBlockSkeleton /> : (
      <div className="text-sm leading-relaxed text-base-content/80 font-sans whitespace-pre-wrap [&_a]:text-primary [&_a]:hover:text-primary/70 [&_a]:underline [&_a]:transition-colors">
        {children || 'No descriptive data logged.'}
      </div>
    )}
  </div>
);
