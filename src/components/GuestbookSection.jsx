import { useEffect, useState } from 'react';
import { Feather, Send, CheckCircle2 } from 'lucide-react';
import { SITE_CONFIG } from '../data/archiveData';
import { audioEngine } from '../utils/audio';

const STORAGE_KEY = 'jorge_aranda_guestbook_v1';

const INITIAL_ENTRIES = [
  {
    id: 'seed-1',
    name: 'El Anticuario',
    city: 'El Tenderete',
    book: 'El Tenderete de las Reliquias',
    message:
      'Quien cruza el umbral y deja su nombre en este registro asume la lectura completa de las cláusulas.',
    created_at: '2026-12-01T21:00:00Z',
  },
];

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export default function GuestbookSection({ compact = false }) {
  const { supabaseUrl, supabaseAnonKey, tableName } = SITE_CONFIG.guestbook || {};
  const hasSupabase = Boolean(supabaseUrl && supabaseAnonKey);
  const authHeaders = supabaseAnonKey?.startsWith('eyJ')
    ? { apikey: supabaseAnonKey, Authorization: `Bearer ${supabaseAnonKey}` }
    : { apikey: supabaseAnonKey };

  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({
    name: '',
    city: '',
    book: 'Relatos Oscuros del Tenderete de las Reliquias',
    message: '',
  });

  useEffect(() => {
    let cancelled = false;

    async function loadEntries() {
      setIsLoading(true);
      if (hasSupabase) {
        try {
          const res = await fetch(
            `${supabaseUrl.replace(/\/$/, '')}/rest/v1/${tableName}?select=*&order=created_at.desc&limit=30`,
            {
              headers: authHeaders,
            }
          );
          if (res.ok) {
            const data = await res.json();
            if (!cancelled) {
              setEntries(Array.isArray(data) && data.length > 0 ? data : INITIAL_ENTRIES);
              setIsLoading(false);
            }
            return;
          }
        } catch {
          // Si falla la red, usa respaldo local
        }
      }

      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (!cancelled) {
          setEntries(Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_ENTRIES);
        }
      } catch {
        if (!cancelled) setEntries(INITIAL_ENTRIES);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadEntries();
    return () => {
      cancelled = true;
    };
  }, [hasSupabase, supabaseUrl, supabaseAnonKey, tableName]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    const cleanMessage = form.message.trim();
    if (!cleanName || !cleanMessage) return;

    audioEngine.playClick();
    setIsSubmitting(true);
    setErrorMsg('');
    setSubmittedOk(false);

    const newEntry = {
      id: `sig-${Date.now()}`,
      name: cleanName.slice(0, 60),
      city: form.city.trim().slice(0, 50),
      book: form.book,
      message: cleanMessage.slice(0, 360),
      created_at: new Date().toISOString(),
    };

    if (hasSupabase) {
      try {
        const res = await fetch(
          `${supabaseUrl.replace(/\/$/, '')}/rest/v1/${tableName}`,
          {
            method: 'POST',
            headers: {
              ...authHeaders,
              'Content-Type': 'application/json',
              Prefer: 'return=representation',
            },
            body: JSON.stringify({
              name: newEntry.name,
              city: newEntry.city,
              book: newEntry.book,
              message: newEntry.message,
            }),
          }
        );

        if (!res.ok) {
          throw new Error('No se pudo guardar en el archivo remoto.');
        }

        const inserted = await res.json();
        const saved = Array.isArray(inserted) && inserted[0] ? inserted[0] : newEntry;
        setEntries((prev) => [saved, ...prev]);
        setForm({ ...form, name: '', city: '', message: '' });
        setSubmittedOk(true);
        setIsSubmitting(false);
        return;
      } catch {
        setErrorMsg('No se pudo conectar con el servidor; firma guardada localmente.');
      }
    }

    // Modo local (funciona de inmediato sin backend)
    const nextList = [newEntry, ...entries];
    setEntries(nextList);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList.slice(0, 30)));
    } catch {
      // Ignorar si almacenamiento está lleno
    }
    setForm({ ...form, name: '', city: '', message: '' });
    setSubmittedOk(true);
    setIsSubmitting(false);
  };

  const content = (
    <div className={compact ? 'space-y-6' : 'grid grid-cols-1 gap-8 lg:grid-cols-[0.95fr_1.05fr]'}>
        {/* Formulario de firma */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 border border-[#c5a059]/24 bg-[#111115]/88 p-6 backdrop-blur-md"
        >
          <div className="flex items-center gap-2 text-[10px] font-medium tracking-[0.24em] text-[#c5a059] uppercase">
            <Feather strokeWidth={1.4} className="h-3.5 w-3.5" />
            <span>Estampar firma</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[9px] tracking-[0.2em] text-[#8a8880] uppercase">
                Nombre o alias *
              </label>
              <input
                type="text"
                required
                maxLength={60}
                placeholder="Tu nombre"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-[#c5a059]/22 bg-[#0a0a0d] px-3.5 py-2.5 text-xs text-[#e6e2d8] placeholder-[#8a8880]/60 focus:border-[#c5a059] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[9px] tracking-[0.2em] text-[#8a8880] uppercase">
                Ciudad (opcional)
              </label>
              <input
                type="text"
                maxLength={50}
                placeholder="Ej. Córdoba"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full border border-[#c5a059]/22 bg-[#0a0a0d] px-3.5 py-2.5 text-xs text-[#e6e2d8] placeholder-[#8a8880]/60 focus:border-[#c5a059] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[9px] tracking-[0.2em] text-[#8a8880] uppercase">
              Obra / Reliquia
            </label>
            <select
              value={form.book}
              onChange={(e) => setForm({ ...form, book: e.target.value })}
              className="w-full border border-[#c5a059]/22 bg-[#0a0a0d] px-3.5 py-2.5 text-xs text-[#e6e2d8] focus:border-[#c5a059] focus:outline-none"
            >
              <option value="Relatos Oscuros del Tenderete de las Reliquias">
                Relatos Oscuros del Tenderete de las Reliquias
              </option>
              <option value="Relatos Oscuros: Sección de Objetos Perdidos">
                Relatos Oscuros: Sección de Objetos Perdidos
              </option>
              <option value="Parque de las Pesadillas: Cuaderno para colorear">
                Parque de las Pesadillas: Cuaderno para colorear
              </option>
              <option value="El Tenderete de las Reliquias (General)">
                El Tenderete de las Reliquias (General)
              </option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[9px] tracking-[0.2em] text-[#8a8880] uppercase">
              Tu mensaje *
            </label>
            <textarea
              required
              rows={3}
              maxLength={360}
              placeholder="Escribe tu impresión o mensaje para Jorge Aranda..."
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full resize-none border border-[#c5a059]/22 bg-[#0a0a0d] px-3.5 py-2.5 text-xs text-[#e6e2d8] placeholder-[#8a8880]/60 focus:border-[#c5a059] focus:outline-none"
            />
          </div>

          {submittedOk && (
            <p className="flex items-center gap-2 text-xs text-[#c5a059]">
              <CheckCircle2 strokeWidth={1.5} className="h-4 w-4 shrink-0" />
              <span>Tu firma ha quedado registrada en el libro del Tenderete.</span>
            </p>
          )}

          {errorMsg && <p className="text-xs text-[#d9a2a2]">{errorMsg}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-[#c5a059] bg-[#c5a059]/16 px-5 py-3 text-[10px] font-medium tracking-[0.24em] text-[#e6e2d8] uppercase transition-all hover:bg-[#c5a059] hover:text-[#070709] disabled:opacity-50"
          >
            <Send strokeWidth={1.4} className="h-3.5 w-3.5" />
            <span>{isSubmitting ? 'Registrando...' : 'Firmar en el archivo'}</span>
          </button>
        </form>

        {/* Lista de firmas */}
        <div
          className={`archive-scroll space-y-3 overflow-y-auto pr-1 ${
            compact ? 'max-h-[340px]' : 'max-h-[420px]'
          }`}
        >
          {isLoading ? (
            <div className="border border-[#c5a059]/15 bg-[#111115]/60 p-6 text-xs text-[#8a8880]">
              Abriendo el registro de visitantes...
            </div>
          ) : (
            entries.map((entry) => (
              <article
                key={entry.id}
                className="border border-[#c5a059]/18 bg-[#111115]/78 p-5 backdrop-blur-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-display text-sm tracking-[0.06em] text-[#e6e2d8]">
                      {entry.name}
                    </span>
                    {entry.city && (
                      <span className="ml-2 text-[10px] tracking-[0.16em] text-[#8a8880] uppercase">
                        · {entry.city}
                      </span>
                    )}
                  </div>
                  {entry.created_at && (
                    <span className="text-[9px] tracking-[0.18em] text-[#8a8880]/80 uppercase">
                      {formatDate(entry.created_at)}
                    </span>
                  )}
                </div>

                {entry.book && (
                  <p className="mt-1 text-[9px] tracking-[0.2em] text-[#c5a059]/85 uppercase">
                    {entry.book}
                  </p>
                )}

                <p className="font-editorial mt-3 text-base leading-relaxed italic text-[#e6e2d8]/88">
                  «{entry.message}»
                </p>
              </article>
            ))
          )}
        </div>
      </div>
  );

  if (compact) {
    return content;
  }

  return (
    <section aria-labelledby="libro-firmas-heading" className="space-y-8">
      <div>
        <span className="text-[9px] tracking-[0.28em] text-[#c5a059] uppercase">
          Registro de Visitantes
        </span>
        <h2
          id="libro-firmas-heading"
          className="font-display mt-1 text-2xl tracking-[0.1em] text-[#e6e2d8]"
        >
          Libro de Firmas del Tenderete
        </h2>
        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#8a8880]">
          Deja constancia de tu paso por el archivo, qué relato te inquietó más o un mensaje para el autor.
        </p>
      </div>

      {content}
    </section>
  );
}
