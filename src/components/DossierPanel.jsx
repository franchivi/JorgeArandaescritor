import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  AlertTriangle,
  Archive,
  ArrowUpRight,
  BookOpen,
  Check,
  ExternalLink,
  Instagram,
  Link2,
  Mail,
  Play,
  Send,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import {
  AMAZON_REVIEWS,
  SHELF_RELICS,
  SITE_CONFIG,
  getConnectedNodeIds,
  getNodeById,
} from '../data/archiveData';
import { audioEngine } from '../utils/audio';
import ArtifactVisual from './ArtifactVisual';
import GuestbookSection from './GuestbookSection';

export default function DossierPanel({
  node,
  onClose,
  onSelectNode,
  onOpenTrailer,
  onOpenLightbox,
  onOpenShelf,
}) {
  const panelRef = useRef(null);
  const contentRef = useRef(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [formSent, setFormSent] = useState(false);

  // Animación de entrada del panel con GSAP
  useEffect(() => {
    if (!node || !panelRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        panelRef.current,
        { x: 48, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.55, ease: 'power3.out' }
      );
      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current.children,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.045, delay: 0.08, ease: 'power2.out' }
        );
      }
    }, panelRef);

    setContactOpen(false);
    setFormSent(false);

    return () => ctx.revert();
  }, [node]);

  // Cerrar con tecla Escape
  useEffect(() => {
    if (!node) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        audioEngine.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [node, onClose]);

  if (!node) return null;

  const connectedNodes = getConnectedNodeIds(node.id)
    .map((id) => getNodeById(id))
    .filter(Boolean);

  const handleClose = () => {
    audioEngine.playClick();
    if (!panelRef.current) {
      onClose();
      return;
    }
    gsap.to(panelRef.current, {
      x: 42,
      opacity: 0,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: onClose,
    });
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    audioEngine.playClick();
    const subject = encodeURIComponent(`Consulta prensa / eventos — ${formState.name}`);
    const body = encodeURIComponent(
      `Nombre: ${formState.name}\nEmail: ${formState.email}\n\n${formState.message}`
    );
    window.open(`mailto:${SITE_CONFIG.contactEmail}?subject=${subject}&body=${body}`, '_blank');
    setFormSent(true);
    setFormState({ name: '', email: '', message: '' });
  };

  return (
    <aside
      ref={panelRef}
      aria-label={`Expediente: ${node.title}`}
      className="fixed top-0 right-0 z-40 flex h-full w-full flex-col border-l border-[#c5a059]/22 bg-[#111115]/92 shadow-[-20px_0_60px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:w-[440px] lg:w-[470px]"
    >
      {/* Cabecera fija del expediente */}
      <div className="flex items-center justify-between border-b border-[#c5a059]/18 px-6 pt-20 pb-4 sm:pt-22">
        <div className="flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 rotate-45 bg-[#c5a059]" />
          <span className="text-[10px] font-medium tracking-[0.28em] text-[#c5a059] uppercase">
            {node.code}
          </span>
        </div>

        <button
          type="button"
          onClick={handleClose}
          className="flex h-8 w-8 cursor-pointer items-center justify-center border border-[#c5a059]/20 text-[#8a8880] transition-colors hover:border-[#c5a059]/60 hover:text-[#e6e2d8]"
          aria-label="Cerrar expediente"
        >
          <X strokeWidth={1.4} className="h-4 w-4" />
        </button>
      </div>

      {/* Cuerpo con scroll */}
      <div
        ref={contentRef}
        className="archive-scroll flex-1 space-y-6 overflow-y-auto px-6 py-6 pb-12"
      >
        {/* Portada / Lámina del archivo */}
        <ArtifactVisual
          cover={node.cover}
          coverPosition={node.coverPosition}
          fit={node.type === 'author' ? 'cover' : 'contain'}
          motif={node.coverMotif}
          title={node.title}
          code={node.code}
          badge={node.badge}
          aspect={
            node.type === 'book' || (node.cover && node.type !== 'author')
              ? 'aspect-[4/4.6]'
              : node.type === 'author'
                ? 'aspect-[4/4.3]'
                : 'aspect-[16/9]'
          }
        />

        {/* Sello de advertencia en rojo sangre seco */}
        {node.warning && (
          <div className="flex items-center gap-2.5 border border-[#7a1c1c]/55 bg-[#7a1c1c]/12 px-3.5 py-2.5 text-[10px] tracking-[0.2em] text-[#d9a2a2] uppercase">
            <AlertTriangle strokeWidth={1.5} className="h-3.5 w-3.5 shrink-0 text-[#b83232]" />
            <span>{node.warning}</span>
          </div>
        )}

        {/* Título y subtítulo */}
        <div>
          <h2 className="font-display text-2xl leading-snug tracking-[0.06em] text-[#e6e2d8]">
            {node.title}
          </h2>
          {node.subtitle && (
            <p className="mt-1.5 text-[11px] tracking-[0.18em] text-[#8a8880] uppercase">
              {node.subtitle}
            </p>
          )}
        </div>

        {/* Extracto literario */}
        {node.excerpt && (
          <blockquote className="font-editorial border-l border-[#c5a059]/55 pl-4 text-lg leading-relaxed italic text-[#e6e2d8]/90">
            {node.excerpt}
          </blockquote>
        )}

        {/* Sinopsis / Descripción */}
        <p className="whitespace-pre-line text-sm leading-relaxed font-light text-[#e6e2d8]/80">
          {node.synopsis}
        </p>

        {/* Relatos / Partes de la obra */}
        {node.stories && node.stories.length > 0 && (
          <div className="space-y-3 border-t border-[#c5a059]/15 pt-5">
            <h3 className="text-[10px] font-medium tracking-[0.26em] text-[#c5a059] uppercase">
              {node.storiesSectionTitle || 'Relatos incluidos en este volumen'}
            </h3>
            <div className="space-y-3">
              {node.stories.map((story) => (
                <div
                  key={story.title}
                  className="border border-[#c5a059]/16 bg-[#0a0a0d]/80 p-4 transition-colors hover:border-[#c5a059]/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-sm tracking-[0.07em] text-[#c5a059]">
                      <span className="mr-2 text-[10px] text-[#8a8880]">{story.part}.</span>
                      {story.title}
                    </h4>
                    {story.nodeId && (
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playClick();
                          onSelectNode(story.nodeId);
                        }}
                        className="shrink-0 cursor-pointer text-[9px] tracking-[0.2em] text-[#8a8880] uppercase transition-colors hover:text-[#c5a059]"
                      >
                        Ver nodo →
                      </button>
                    )}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed font-light text-[#e6e2d8]/78">
                    {story.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Galería de ilustraciones del volumen */}
        {node.gallery && node.gallery.length > 0 && (
          <div className="space-y-3 border-t border-[#c5a059]/15 pt-5">
            <h3 className="text-[10px] font-medium tracking-[0.26em] text-[#c5a059] uppercase">
              {node.gallerySectionTitle || 'Ilustraciones del volumen'}
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {node.gallery.map((item) => (
                <button
                  key={item.src}
                  type="button"
                  onMouseEnter={() => audioEngine.playHover()}
                  onClick={() => {
                    audioEngine.playClick();
                    onOpenLightbox?.(item);
                  }}
                  className="group relative aspect-[4/4.5] cursor-pointer overflow-hidden border border-[#c5a059]/22 bg-[#0a0a0d] text-left transition-all hover:border-[#c5a059]/70"
                >
                  <img
                    src={item.src}
                    alt={item.caption}
                    className="h-full w-full object-cover opacity-88 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-100"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070709] via-[#070709]/75 to-transparent px-2.5 pt-6 pb-2">
                    <span className="block truncate text-[9px] tracking-[0.12em] text-[#e6e2d8]/90">
                      {item.caption}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Referencia al libro + Acceso directo al objeto en la Estantería 3D (si es reliquia) */}
        {node.type === 'relic' && node.bookId && (
          <div className="space-y-2.5">
            {(() => {
              const matchedShelfObj = SHELF_RELICS.find((r) => r.storyNodeId === node.id);
              if (!matchedShelfObj) return null;
              return (
                <button
                  type="button"
                  onMouseEnter={() => audioEngine.playHover()}
                  onClick={() => {
                    audioEngine.playClick();
                    onOpenShelf?.(matchedShelfObj.id);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between border border-[#c5a059] bg-[#c5a059]/16 px-4 py-3 text-[10px] font-medium tracking-[0.2em] text-[#e6e2d8] uppercase transition-all hover:bg-[#c5a059] hover:text-[#070709]"
                >
                  <span className="flex items-center gap-2.5">
                    <Archive strokeWidth={1.4} className="h-4 w-4" />
                    Inspeccionar «{matchedShelfObj.name}» en La Vieja Vitrina
                  </span>
                  <ArrowUpRight strokeWidth={1.4} className="h-4 w-4 shrink-0" />
                </button>
              );
            })()}
            <div className="border border-[#c5a059]/25 bg-[#0a0a0d]/80 p-4">
              <span className="block text-[9px] tracking-[0.26em] text-[#8a8880] uppercase">
                Relato contenido en
              </span>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  onSelectNode(node.bookId);
                }}
                className="group mt-2 flex w-full cursor-pointer items-center justify-between text-left"
              >
                <span className="font-display text-sm tracking-[0.06em] text-[#c5a059] transition-colors group-hover:text-[#e6e2d8]">
                  {node.bookTitle}
                </span>
                <ArrowUpRight
                  strokeWidth={1.4}
                  className="h-4 w-4 shrink-0 text-[#c5a059] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>
            </div>
          </div>
        )}

        {/* Acceso interactivo a la Estantería 3D (si es nodo estantería) */}
        {node.type === 'shelf' && (
          <div className="space-y-4 border-t border-[#c5a059]/15 pt-5">
            <button
              type="button"
              onMouseEnter={() => audioEngine.playHover()}
              onClick={() => {
                audioEngine.playClick();
                onOpenShelf?.(null);
              }}
              className="flex w-full cursor-pointer items-center justify-between border border-[#c5a059] bg-[#c5a059]/18 px-4 py-3.5 text-[11px] font-medium tracking-[0.22em] text-[#e6e2d8] uppercase transition-all hover:bg-[#c5a059] hover:text-[#070709]"
            >
              <span className="flex items-center gap-2.5">
                <Archive strokeWidth={1.4} className="h-4 w-4" />
                Entrar a La Vieja Vitrina
              </span>
              <ArrowUpRight strokeWidth={1.4} className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              {SHELF_RELICS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => audioEngine.playHover()}
                  onClick={() => {
                    audioEngine.playClick();
                    onOpenShelf?.(item.id);
                  }}
                  className="group relative aspect-[4/4.3] cursor-pointer overflow-hidden border border-[#c5a059]/22 bg-[#09090c] text-left transition-all hover:border-[#c5a059]"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover opacity-88 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-100"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070709] via-[#070709]/80 to-transparent px-2.5 pt-6 pb-2">
                    <span className="font-display block truncate text-[11px] tracking-[0.08em] text-[#e6e2d8]">
                      {item.name}
                    </span>
                    <span className="block truncate text-[8px] tracking-[0.14em] text-[#c5a059] uppercase">
                      {item.storyTitle}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* CTAs de Compra (si es libro) */}
        {node.purchaseLinks && node.purchaseLinks.length > 0 && (
          <div className="space-y-2.5 pt-1">
            {node.rating && node.reviewsUrl && (
              <a
                href={node.reviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => audioEngine.playClick()}
                className="flex w-full items-center justify-between border border-[#c5a059]/24 bg-[#0a0a0d]/85 px-4 py-2.5 text-[10px] tracking-[0.18em] text-[#c5a059] uppercase transition-colors hover:border-[#c5a059]"
              >
                <span className="inline-flex items-center gap-2">
                  <span className="inline-flex items-center gap-0.5">
                    {[...Array(5)].map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-3 w-3 fill-[#c5a059] text-[#c5a059]"
                      />
                    ))}
                  </span>
                  <span>
                    {node.rating.value}/5 ({node.rating.reviewsCount} reseñas en Amazon)
                  </span>
                </span>
                <ExternalLink strokeWidth={1.4} className="h-3.5 w-3.5" />
              </a>
            )}
            {node.purchaseLinks.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => audioEngine.playHover()}
                onClick={() => audioEngine.playClick()}
                className={`flex w-full items-center justify-between px-4 py-3.5 text-[11px] font-medium tracking-[0.22em] uppercase transition-all duration-300 ${link.primary
                    ? 'border border-[#c5a059] bg-[#c5a059]/16 text-[#e6e2d8] hover:bg-[#c5a059] hover:text-[#070709]'
                    : 'border border-[#c5a059]/28 bg-[#0b0b0f]/70 text-[#e6e2d8]/85 hover:border-[#c5a059]/70 hover:text-[#c5a059]'
                  }`}
              >
                <span className="flex items-center gap-2.5">
                  <ShoppingBag strokeWidth={1.4} className="h-4 w-4" />
                  {link.label}
                </span>
                <ExternalLink strokeWidth={1.4} className="h-3.5 w-3.5 opacity-75" />
              </a>
            ))}
            {(() => {
              const mediaNode = getNodeById('media-booktrailers');
              const bookTrailer = mediaNode?.trailers?.find((t) => t.bookId === node.id);
              if (!bookTrailer) return null;
              return (
                <button
                  type="button"
                  onMouseEnter={() => audioEngine.playHover()}
                  onClick={() => {
                    audioEngine.playClick();
                    onOpenTrailer?.(bookTrailer);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between border border-[#c5a059]/45 bg-[#141318]/90 px-4 py-3 text-[10px] font-medium tracking-[0.22em] text-[#c5a059] uppercase transition-all hover:bg-[#c5a059] hover:text-[#070709]"
                >
                  <span className="flex items-center gap-2.5">
                    <Play strokeWidth={1.5} className="h-3.5 w-3.5" />
                    Ver Booktrailer oficial
                  </span>
                  <span className="text-[9px] opacity-80">{bookTrailer.duration}</span>
                </button>
              );
            })()}
          </div>
        )}

        {/* Reseñas reales de Amazon (si es nodo reseñas) */}
        {node.type === 'reviews' && (
          <div className="space-y-3 border-t border-[#c5a059]/15 pt-5">
            {node.reviewsUrl && (
              <a
                href={node.reviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => audioEngine.playClick()}
                className="flex w-full items-center justify-between border border-[#c5a059] bg-[#c5a059]/16 px-4 py-3 text-[10px] font-medium tracking-[0.2em] text-[#e6e2d8] uppercase transition-all hover:bg-[#c5a059] hover:text-[#070709]"
              >
                <span className="inline-flex items-center gap-2">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  Ver todas las reseñas en Amazon
                </span>
                <ExternalLink strokeWidth={1.4} className="h-3.5 w-3.5" />
              </a>
            )}
            <div className="space-y-3">
              {AMAZON_REVIEWS.map((review) => (
                <article
                  key={review.id}
                  className="border border-[#c5a059]/18 bg-[#0a0a0d]/85 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-0.5">
                      {[...Array(review.rating)].map((_, idx) => (
                        <Star key={idx} className="h-3 w-3 fill-[#c5a059] text-[#c5a059]" />
                      ))}
                    </span>
                    <span className="text-[9px] tracking-[0.14em] text-[#8a8880] uppercase">
                      {review.author}
                    </span>
                  </div>
                  <h4 className="font-display mt-2 text-xs tracking-[0.06em] text-[#e6e2d8]">
                    «{review.title}»
                  </h4>
                  <p className="font-editorial mt-1.5 text-sm leading-relaxed italic text-[#e6e2d8]/82">
                    {review.text}
                  </p>
                  {review.bookTitle && (
                    <p className="mt-2 truncate text-[9px] tracking-[0.14em] text-[#c5a059]/80 uppercase">
                      {review.bookTitle}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Libro de Firmas interactivo (si es nodo firmas) */}
        {node.type === 'guestbook' && (
          <div className="border-t border-[#c5a059]/15 pt-5">
            <GuestbookSection compact />
          </div>
        )}

        {/* Lista de Booktrailers (si es nodo multimedia) */}
        {node.type === 'media' && node.trailers && (
          <div className="space-y-3">
            <h3 className="text-[10px] font-medium tracking-[0.26em] text-[#c5a059] uppercase">
              Proyecciones disponibles
            </h3>
            {node.trailers.map((trailer) => (
              <button
                key={trailer.id}
                type="button"
                onMouseEnter={() => audioEngine.playHover()}
                onClick={() => {
                  audioEngine.playClick();
                  onOpenTrailer(trailer);
                }}
                className="group flex w-full cursor-pointer items-start gap-3.5 border border-[#c5a059]/22 bg-[#0a0a0d]/80 p-4 text-left transition-all duration-300 hover:border-[#c5a059]/75 hover:bg-[#141318]"
              >
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#c5a059]/50 text-[#c5a059] transition-colors group-hover:bg-[#c5a059] group-hover:text-[#070709]">
                  <Play strokeWidth={1.5} className="ml-0.5 h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm tracking-[0.05em] text-[#e6e2d8]">
                      {trailer.title}
                    </span>
                    <span className="shrink-0 text-[10px] tracking-[0.18em] text-[#8a8880]">
                      {trailer.duration}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#8a8880]">
                    {trailer.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Redes y Contacto (si es nodo Autor) */}
        {node.type === 'author' && (
          <div className="space-y-3">
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => audioEngine.playHover()}
              onClick={() => audioEngine.playClick()}
              className="flex w-full items-center justify-between border border-[#c5a059]/65 bg-[#c5a059]/12 px-4 py-3.5 text-[11px] font-medium tracking-[0.2em] text-[#e6e2d8] uppercase transition-all hover:bg-[#c5a059] hover:text-[#070709]"
            >
              <span className="flex items-center gap-2.5">
                <Instagram strokeWidth={1.4} className="h-4 w-4" />
                Instagram · @jorgearanda_escritor
              </span>
              <ExternalLink strokeWidth={1.4} className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setContactOpen((prev) => !prev);
              }}
              className="flex w-full cursor-pointer items-center justify-between border border-[#c5a059]/25 bg-[#0b0b0f]/80 px-4 py-3 text-[11px] tracking-[0.2em] text-[#e6e2d8]/90 uppercase transition-colors hover:border-[#c5a059]/60 hover:text-[#c5a059]"
            >
              <span className="flex items-center gap-2.5">
                <Mail strokeWidth={1.4} className="h-4 w-4 text-[#c5a059]" />
                Contacto para eventos y prensa
              </span>
              <span className="text-[10px] text-[#8a8880]">{contactOpen ? '−' : '+'}</span>
            </button>

            {contactOpen && (
              <form
                onSubmit={handleContactSubmit}
                className="space-y-3 border border-[#c5a059]/20 bg-[#0a0a0d]/90 p-4"
              >
                {formSent ? (
                  <div className="flex items-center gap-2 text-xs text-[#c5a059]">
                    <Check strokeWidth={1.6} className="h-4 w-4" />
                    <span>Se ha abierto tu cliente de correo para enviar el mensaje.</span>
                  </div>
                ) : (
                  <>
                    <input
                      type="text"
                      required
                      placeholder="Tu nombre o medio"
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      className="w-full border border-[#c5a059]/20 bg-[#111115] px-3 py-2 text-xs text-[#e6e2d8] placeholder-[#8a8880]/70 focus:border-[#c5a059] focus:outline-none"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Correo electrónico"
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      className="w-full border border-[#c5a059]/20 bg-[#111115] px-3 py-2 text-xs text-[#e6e2d8] placeholder-[#8a8880]/70 focus:border-[#c5a059] focus:outline-none"
                    />
                    <textarea
                      required
                      rows={3}
                      placeholder="Cuéntanos sobre el evento, entrevista o propuesta..."
                      value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      className="w-full resize-none border border-[#c5a059]/20 bg-[#111115] px-3 py-2 text-xs text-[#e6e2d8] placeholder-[#8a8880]/70 focus:border-[#c5a059] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-[#c5a059]/60 bg-[#c5a059]/15 px-4 py-2.5 text-[10px] font-medium tracking-[0.22em] text-[#e6e2d8] uppercase transition-colors hover:bg-[#c5a059] hover:text-[#070709]"
                    >
                      <Send strokeWidth={1.4} className="h-3.5 w-3.5" />
                      Enviar mensaje
                    </button>
                  </>
                )}
              </form>
            )}
          </div>
        )}

        {/* Metadatos del expediente */}
        {node.metadata && node.metadata.length > 0 && (
          <div className="border-t border-[#c5a059]/15 pt-5">
            <h3 className="mb-3 text-[10px] font-medium tracking-[0.26em] text-[#8a8880] uppercase">
              Ficha del expediente
            </h3>
            <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {node.metadata.map((item) => (
                <div
                  key={item.label}
                  className="border border-[#c5a059]/12 bg-[#0b0b0e]/70 px-3 py-2.5"
                >
                  <dt className="text-[9px] tracking-[0.22em] text-[#8a8880] uppercase">
                    {item.label}
                  </dt>
                  <dd className="mt-1 text-xs text-[#e6e2d8]/92">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* Nodos conectados (navegación por hilos) */}
        {connectedNodes.length > 0 && (
          <div className="border-t border-[#c5a059]/15 pt-5">
            <h3 className="mb-3 flex items-center gap-2 text-[10px] font-medium tracking-[0.26em] text-[#8a8880] uppercase">
              <Link2 strokeWidth={1.4} className="h-3.5 w-3.5 text-[#c5a059]" />
              Hilos conectados en el archivo
            </h3>
            <div className="flex flex-wrap gap-2">
              {connectedNodes.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onMouseEnter={() => audioEngine.playHover()}
                  onClick={() => {
                    audioEngine.playClick();
                    onSelectNode(rel.id);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[#c5a059]/24 bg-[#0b0b0f]/80 px-3 py-1.5 text-[10px] tracking-[0.14em] text-[#e6e2d8]/85 transition-all hover:border-[#c5a059] hover:text-[#c5a059]"
                >
                  {rel.type === 'book' && <BookOpen strokeWidth={1.4} className="h-3 w-3 text-[#c5a059]" />}
                  <span>{rel.shortLabel || rel.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
