const LOGO_SRC = '/images/happybunk-logo-transparent.webp';

function Logo({
  className = 'h-8 md:h-14 w-auto',
  text = 'HappyBunk Kids Furniture',
  logoUrl = null,
  isTransparentHeader = false,
}) {
  const src = logoUrl || LOGO_SRC;

  return (
    <img
      src={src}
      alt={text}
      width={1281}
      height={829}
      style={
        isTransparentHeader
          ? {
              filter:
                'drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 4px rgba(255,255,255,0.95)) drop-shadow(0 0 7px rgba(255,255,255,0.65))',
            }
          : undefined
      }
      className={`${className} object-contain transition-[filter] duration-300`}
    />
  );
}

export default Logo;
