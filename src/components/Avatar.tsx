/** A person's picture in a circle, which stays plain when there is none or it does not load. */
export function Avatar({ src, layer }: { src: string | null; layer?: number }) {
  return (
    <span className="td-avatar" style={{ zIndex: layer }}>
      {src ? (
        <img
          src={src}
          alt=""
          width={48}
          height={48}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.visibility = 'hidden';
          }}
        />
      ) : null}
    </span>
  );
}
