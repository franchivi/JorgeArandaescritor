import {
  Archive,
  Compass,
  ExternalLink,
  Film,
  Instagram,
  Mail,
  Play,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { AMAZON_REVIEWS, ARCHIVE_NODES, SHELF_RELICS, SITE_CONFIG } from '../data/archiveData';
import { audioEngine } from '../utils/audio';
import ArtifactVisual from './ArtifactVisual';
import GuestbookSection from './GuestbookSection';

export default function IndexView({
  onExploreNodeInMap,
  onOpenTrailer,
  onSwitchToMap,
  onOpenShelf,
  onOpenLightbox,
}) {
  const books = ARCHIVE_NODES.filter((n) => n.type === 'book');
  const relics = ARCHIVE_NODES.filter((n) => n.type === 'relic');
  const mediaNode = ARCHIVE_NODES.find((n) => n.type === 'media');
  const authorNode = ARCHIVE_NODES.find((n) => n.type === 'author');

  return (
    <main className="archive-scroll relative z-20 h-full w-full overflow-y-auto px-5 pt-24 pb-20 sm:px-10 md:pt-28">
      <div className="mx-auto max-w-6xl space-y-20">
        {/* Cabecera Editorial */}
        <section className="flex flex-col items-start justify-between gap-6 border-b border-[#c5a059]/18 pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[10px] font-medium tracking-[0.34em] text-[#c5a059] uppercase">
              Índice Editorial · Obra y Reliquias
            </p>
            <h1 className="font-display mt-3 text-3xl tracking-[0.12em] text-[#e6e2d8] sm:text-5xl">
              {SITE_CONFIG.authorName}
            </h1>
            <p className="font-editorial mt-3 text-xl italic text-[#e6e2d8]/82">
              {SITE_CONFIG.subtitle}. {SITE_CONFIG.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onMouseEnter={() => audioEngine.playHover()}
              onClick={() => {
                audioEngine.playClick();
                onOpenShelf?.(null);
              }}
              className="inline-flex cursor-pointer items-center gap-2.5 border border-[#c5a059] bg-[#c5a059]/18 px-5 py-3 text-[10px] font-medium tracking-[0.24em] text-[#e6e2d8] uppercase backdrop-blur-md transition-all hover:bg-[#c5a059] hover:text-[#070709]"
            >
              <Archive strokeWidth={1.4} className="h-4 w-4" />
              <span>La Vieja Vitrina</span>
            </button>

            <button
              type="button"
              onMouseEnter={() => audioEngine.playHover()}
              onClick={() => {
                audioEngine.playClick();
                onSwitchToMap();
              }}
              className="inline-flex cursor-pointer items-center gap-2.5 border border-[#c5a059]/60 bg-[#111115]/85 px-5 py-3 text-[10px] font-medium tracking-[0.24em] text-[#c5a059] uppercase backdrop-blur-md transition-all hover:bg-[#c5a059] hover:text-[#070709]"
            >
              <Compass strokeWidth={1.4} className="h-4 w-4" />
              <span>Explorar mapa espacial</span>
            </button>
          </div>
        </section>

        {/* Libros Destacados */}
        <section aria-labelledby="libros-heading">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <span className="text-[9px] tracking-[0.28em] text-[#c5a059] uppercase">
                Catálogo Oficial
              </span>
              <h2
                id="libros-heading"
                className="font-display mt-1 text-2xl tracking-[0.1em] text-[#e6e2d8]"
              >
                Libros Publicados
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
            {books.map((book) => (
              <article
                key={book.id}
                className="flex flex-col border border-[#c5a059]/22 bg-[#111115]/86 backdrop-blur-md transition-colors duration-300 hover:border-[#c5a059]/50"
              >
                <div className="p-5 pb-0">
                  <ArtifactVisual
                    cover={book.cover}
                    coverPosition={book.coverPosition}
                    fit="contain"
                    motif={book.coverMotif}
                    title={book.title}
                    code={book.code}
                    badge={book.badge}
                    aspect="aspect-[4/4.4]"
                  />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <span className="text-[9px] tracking-[0.26em] text-[#c5a059] uppercase">
                    {book.code}
                  </span>
                  <h3 className="font-display mt-2 text-xl leading-snug tracking-[0.06em] text-[#e6e2d8] sm:text-2xl">
                    {book.title}
                  </h3>
                  {book.rating && (
                    <a
                      href={book.reviewsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-2 text-[10px] tracking-[0.16em] text-[#c5a059] uppercase hover:underline"
                    >
                      <span className="inline-flex items-center gap-0.5">
                        {[...Array(5)].map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-3 w-3 fill-[#c5a059] text-[#c5a059]"
                          />
                        ))}
                      </span>
                      <span>
                        {book.rating.value}/5 · {book.rating.count} valoraciones en Amazon
                      </span>
                    </a>
                  )}
                  <p className="font-editorial mt-3 border-l border-[#c5a059]/45 pl-3.5 text-base italic text-[#e6e2d8]/85">
                    {book.excerpt}
                  </p>
                  <p className="mt-4 flex-1 whitespace-pre-line text-sm leading-relaxed font-light text-[#e6e2d8]/75">
                    {book.synopsis}
                  </p>

                  {book.stories && book.stories.length > 0 && (
                    <div className="mt-5 space-y-3 border-t border-[#c5a059]/16 pt-4">
                      {book.storiesSectionTitle && (
                        <span className="block text-[9px] font-medium tracking-[0.24em] text-[#c5a059] uppercase">
                          {book.storiesSectionTitle}
                        </span>
                      )}
                      {book.stories.map((story) => (
                        <div
                          key={story.title}
                          className="border-l border-[#c5a059]/35 pl-3.5"
                        >
                          <h4 className="font-display text-xs tracking-[0.09em] text-[#c5a059] uppercase">
                            {story.part}. {story.title}
                          </h4>
                          <p className="mt-1 text-xs leading-relaxed font-light text-[#e6e2d8]/75">
                            {story.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {book.gallery && book.gallery.length > 0 && (
                    <div className="mt-5 border-t border-[#c5a059]/16 pt-4">
                      <span className="mb-3 block text-[9px] font-medium tracking-[0.24em] text-[#c5a059] uppercase">
                        {book.gallerySectionTitle || 'Ilustraciones del volumen'}
                      </span>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {book.gallery.map((item) => (
                          <button
                            key={item.src}
                            type="button"
                            onMouseEnter={() => audioEngine.playHover()}
                            onClick={() => {
                              audioEngine.playClick();
                              onOpenLightbox?.(item);
                            }}
                            className="group relative aspect-[4/4.5] cursor-pointer overflow-hidden border border-[#c5a059]/22 bg-[#0a0a0d] text-left transition-all hover:border-[#c5a059]/75"
                          >
                            <img
                              src={item.src}
                              alt={item.caption}
                              className="h-full w-full object-cover opacity-88 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-100"
                            />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070709] via-[#070709]/75 to-transparent px-1.5 pt-5 pb-1.5">
                              <span className="block truncate text-[8px] tracking-[0.1em] text-[#e6e2d8]/90">
                                {item.caption}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Botones de Compra + Ver en Mapa */}
                  <div className="mt-6 flex flex-col gap-2.5 sm:flex-row xl:flex-col">
                    {book.purchaseLinks?.[0] && (
                      <a
                        href={book.purchaseLinks[0].url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onMouseEnter={() => audioEngine.playHover()}
                        onClick={() => audioEngine.playClick()}
                        className="inline-flex flex-1 items-center justify-center gap-2 border border-[#c5a059] bg-[#c5a059]/18 px-4 py-3 text-[10px] font-medium tracking-[0.22em] text-[#e6e2d8] uppercase transition-all hover:bg-[#c5a059] hover:text-[#070709]"
                      >
                        <ShoppingBag strokeWidth={1.4} className="h-3.5 w-3.5" />
                        <span>{book.purchaseLinks[0].label}</span>
                        <ExternalLink strokeWidth={1.4} className="h-3 w-3 opacity-75" />
                      </a>
                    )}

                    {(() => {
                      const bookTrailer = mediaNode?.trailers?.find((t) => t.bookId === book.id);
                      if (!bookTrailer) return null;
                      return (
                        <button
                          type="button"
                          onMouseEnter={() => audioEngine.playHover()}
                          onClick={() => {
                            audioEngine.playClick();
                            onOpenTrailer(bookTrailer);
                          }}
                          className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[#c5a059]/45 bg-[#141318]/90 px-4 py-3 text-[10px] font-medium tracking-[0.22em] text-[#c5a059] uppercase transition-all hover:bg-[#c5a059] hover:text-[#070709]"
                        >
                          <Play strokeWidth={1.4} className="h-3.5 w-3.5" />
                          <span>Ver Booktrailer</span>
                        </button>
                      );
                    })()}

                    <button
                      type="button"
                      onMouseEnter={() => audioEngine.playHover()}
                      onClick={() => {
                        audioEngine.playClick();
                        onExploreNodeInMap(book.id);
                      }}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[#c5a059]/26 bg-[#0b0b0e]/80 px-4 py-3 text-[10px] tracking-[0.22em] text-[#8a8880] uppercase transition-colors hover:border-[#c5a059]/60 hover:text-[#e6e2d8]"
                    >
                      <Compass strokeWidth={1.4} className="h-3.5 w-3.5 text-[#c5a059]" />
                      <span>Ver en mapa</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Nueva Sección: La Vieja Estantería 3D de Objetos Misteriosos */}
        <section
          aria-labelledby="estanteria-3d-heading"
          className="border border-[#c5a059]/28 bg-[#111115]/88 p-6 backdrop-blur-md sm:p-8"
        >
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#c5a059]/16 pb-6 md:flex-row md:items-end">
            <div>
              <span className="text-[9px] tracking-[0.28em] text-[#c5a059] uppercase">
                Experiencia Interactiva 3D · 6 Objetos Malditos
              </span>
              <h2
                id="estanteria-3d-heading"
                className="font-display mt-1 text-2xl tracking-[0.1em] text-[#e6e2d8]"
              >
                La Vieja Vitrina
              </h2>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#8a8880]">
                Recorre en tres dimensiones los estantes del anticuario y pulsa sobre Tosko, Dula,
                Roger, el Cazador de Sueños, el Reloj del Dr. Coleman o la Linterna de los ochenta
                para revelar su historia oculta.
              </p>
            </div>

            <button
              type="button"
              onMouseEnter={() => audioEngine.playHover()}
              onClick={() => {
                audioEngine.playClick();
                onOpenShelf?.(null);
              }}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2.5 border border-[#c5a059] bg-[#c5a059]/18 px-5 py-3 text-[10px] font-medium tracking-[0.22em] text-[#e6e2d8] uppercase transition-all hover:bg-[#c5a059] hover:text-[#070709]"
            >
              <Archive strokeWidth={1.4} className="h-4 w-4" />
              <span>Abrir La Vieja Vitrina</span>
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
            {SHELF_RELICS.map((obj) => (
              <button
                key={obj.id}
                type="button"
                onMouseEnter={() => audioEngine.playHover()}
                onClick={() => {
                  audioEngine.playClick();
                  onOpenShelf?.(obj.id);
                }}
                className="group relative flex cursor-pointer flex-col overflow-hidden border border-[#c5a059]/22 bg-[#09090c] text-left transition-all duration-300 hover:border-[#c5a059]"
              >
                <div className="aspect-[4/4.6] w-full overflow-hidden bg-[#070709]">
                  <img
                    src={obj.image}
                    alt={obj.name}
                    className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-100"
                  />
                </div>
                <div className="border-t border-[#c5a059]/16 p-2.5">
                  <span className="font-display block truncate text-xs tracking-[0.06em] text-[#e6e2d8] group-hover:text-[#c5a059]">
                    {obj.name}
                  </span>
                  <span className="mt-0.5 block truncate text-[9px] tracking-[0.12em] text-[#8a8880]">
                    {obj.storyTitle}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Archivo de Reliquias / Relatos */}
        <section aria-labelledby="reliquias-heading">
          <div className="mb-8">
            <span className="text-[9px] tracking-[0.28em] text-[#c5a059] uppercase">
              Expedientes Clasificados
            </span>
            <h2
              id="reliquias-heading"
              className="font-display mt-1 text-2xl tracking-[0.1em] text-[#e6e2d8]"
            >
              Reliquias y Extractos
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {relics.map((relic) => (
              <article
                key={relic.id}
                className="group flex flex-col justify-between border border-[#c5a059]/18 bg-[#111115]/80 p-6 backdrop-blur-md transition-all duration-300 hover:border-[#c5a059]/48"
              >
                <div>
                  {relic.cover && (
                    <div className="mb-4">
                      <ArtifactVisual
                        cover={relic.cover}
                        coverPosition={relic.coverPosition}
                        fit="contain"
                        motif={relic.coverMotif}
                        title={relic.title}
                        aspect="aspect-[4/4.2]"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[9px] tracking-[0.24em] text-[#c5a059] uppercase">
                      <Sparkles strokeWidth={1.4} className="h-3 w-3" />
                      {relic.code}
                    </span>
                    <span className="h-2 w-2 rounded-full bg-[#7a1c1c]" title="Objeto clasificado" />
                  </div>

                  <h3 className="font-display mt-2.5 text-lg tracking-[0.07em] text-[#e6e2d8]">
                    {relic.title}
                  </h3>
                  <p className="mt-1 text-[10px] tracking-[0.18em] text-[#8a8880] uppercase">
                    En: {relic.bookTitle}
                  </p>
                  <blockquote className="font-editorial mt-4 text-base leading-relaxed italic text-[#e6e2d8]/85">
                    {relic.excerpt}
                  </blockquote>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#c5a059]/14 pt-4">
                  <span className="text-[9px] tracking-[0.2em] text-[#b83232] uppercase">
                    {relic.warning}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      onExploreNodeInMap(relic.id);
                    }}
                    className="shrink-0 cursor-pointer text-[9px] tracking-[0.22em] text-[#c5a059] uppercase hover:underline"
                  >
                    Abrir hilo →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Galería de Booktrailers */}
        {mediaNode?.trailers && (
          <section aria-labelledby="trailers-heading">
            <div className="mb-8">
              <span className="text-[9px] tracking-[0.28em] text-[#c5a059] uppercase">
                Sala de Proyección
              </span>
              <h2
                id="trailers-heading"
                className="font-display mt-1 text-2xl tracking-[0.1em] text-[#e6e2d8]"
              >
                Booktrailers
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {mediaNode.trailers.map((trailer) => (
                <button
                  key={trailer.id}
                  type="button"
                  onMouseEnter={() => audioEngine.playHover()}
                  onClick={() => {
                    audioEngine.playClick();
                    onOpenTrailer(trailer);
                  }}
                  className="group relative flex cursor-pointer flex-col border border-[#c5a059]/22 bg-[#111115]/84 p-6 text-left backdrop-blur-md transition-all duration-300 hover:border-[#c5a059]/70"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[9px] tracking-[0.24em] text-[#c5a059] uppercase">
                      <Film strokeWidth={1.4} className="h-3.5 w-3.5" />
                      Proyección · {trailer.duration}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c5a059]/50 text-[#c5a059] transition-all group-hover:bg-[#c5a059] group-hover:text-[#070709]">
                      <Play strokeWidth={1.4} className="ml-0.5 h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="font-display text-lg tracking-[0.06em] text-[#e6e2d8]">
                    {trailer.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#8a8880]">
                    {trailer.description}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Reseñas de Lectores en Amazon */}
        {AMAZON_REVIEWS.length > 0 && (
          <section aria-labelledby="resenas-heading">
            <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-[9px] tracking-[0.28em] text-[#c5a059] uppercase">
                  Amazon España · 5,0 de 5 Estrellas
                </span>
                <h2
                  id="resenas-heading"
                  className="font-display mt-1 text-2xl tracking-[0.1em] text-[#e6e2d8]"
                >
                  Voces de los Lectores
                </h2>
              </div>

              {books[0]?.reviewsUrl && (
                <a
                  href={books[0].reviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => audioEngine.playClick()}
                  className="inline-flex items-center gap-2 border border-[#c5a059]/45 bg-[#111115]/85 px-4 py-2.5 text-[10px] tracking-[0.2em] text-[#c5a059] uppercase transition-colors hover:bg-[#c5a059] hover:text-[#070709]"
                >
                  <span>Ver reseñas en Amazon</span>
                  <ExternalLink strokeWidth={1.4} className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {AMAZON_REVIEWS.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col justify-between border border-[#c5a059]/18 bg-[#111115]/82 p-5 backdrop-blur-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-0.5">
                        {[...Array(review.rating)].map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-3 w-3 fill-[#c5a059] text-[#c5a059]"
                          />
                        ))}
                      </span>
                      <span className="text-[9px] tracking-[0.16em] text-[#8a8880] uppercase">
                        {review.date}
                      </span>
                    </div>

                    <h3 className="font-display mt-3 text-sm tracking-[0.06em] text-[#e6e2d8]">
                      «{review.title}»
                    </h3>
                    <p className="font-editorial mt-2.5 text-base leading-relaxed italic text-[#e6e2d8]/85">
                      {review.text}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-[#c5a059]/14 pt-3">
                    <div className="text-[10px] tracking-[0.16em] text-[#c5a059]/90 uppercase">
                      — {review.author}
                    </div>
                    {review.bookTitle && (
                      <div className="mt-1 truncate text-[9px] tracking-[0.12em] text-[#8a8880]">
                        {review.bookTitle}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Libro de Firmas */}
        <GuestbookSection />

        {/* Sobre el Autor y Contacto */}
        {authorNode && (
          <section
            aria-labelledby="autor-heading"
            className="border border-[#c5a059]/20 bg-[#111115]/84 p-7 backdrop-blur-md sm:p-10"
          >
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[1.2fr_0.8fr]">
              <div>
                <span className="text-[9px] tracking-[0.28em] text-[#c5a059] uppercase">
                  Sobre el Autor
                </span>
                <h2
                  id="autor-heading"
                  className="font-display mt-2 text-2xl tracking-[0.1em] text-[#e6e2d8] sm:text-3xl"
                >
                  {authorNode.title}
                </h2>
                <p className="mt-4 text-sm leading-relaxed font-light text-[#e6e2d8]/80">
                  {authorNode.synopsis}
                </p>
                <p className="font-editorial mt-4 text-lg italic text-[#c5a059]/90">
                  {authorNode.excerpt}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={SITE_CONFIG.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => audioEngine.playClick()}
                    className="inline-flex items-center gap-2 border border-[#c5a059]/65 bg-[#c5a059]/14 px-5 py-3 text-[10px] font-medium tracking-[0.22em] text-[#e6e2d8] uppercase transition-all hover:bg-[#c5a059] hover:text-[#070709]"
                  >
                    <Instagram strokeWidth={1.4} className="h-4 w-4" />
                    <span>@jorgearanda_escritor</span>
                  </a>

                  <a
                    href={`mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(
                      'Contacto eventos / prensa — Jorge Aranda'
                    )}`}
                    onClick={() => audioEngine.playClick()}
                    className="inline-flex items-center gap-2 border border-[#c5a059]/26 bg-[#0b0b0f]/80 px-5 py-3 text-[10px] tracking-[0.22em] text-[#e6e2d8]/85 uppercase transition-colors hover:border-[#c5a059] hover:text-[#c5a059]"
                  >
                    <Mail strokeWidth={1.4} className="h-4 w-4 text-[#c5a059]" />
                    <span>Prensa y eventos</span>
                  </a>
                </div>
              </div>

              <ArtifactVisual
                cover={authorNode.cover}
                coverPosition={authorNode.coverPosition}
                motif={authorNode.coverMotif}
                title={authorNode.title}
                code={authorNode.code}
                aspect="aspect-[4/4.6]"
              />
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
