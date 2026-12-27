import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import albumsData from "./data/albums.json";
import AddAlbumModal from "./components/AddAlbumModal";

const LASTFM_KEY = "6d5c4fdb6d07dcf953224b2286a6357c";

type Album = {
  artist: string;
  album: string;
  year: number;
  genre: string;
  edition?: string;
  notes?: string;
  cover?: string;
};

function App() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [genreFilter, setGenreFilter] = useState("");
  const [sortBy, setSortBy] = useState("artist");
  const [zoom, setZoom] = useState(2);

  const [albums, setAlbums] = useState<Album[]>(albumsData);
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);
  const [isCoverExpanded, setIsCoverExpanded] = useState(false);
  const [showAddAlbum, setShowAddAlbum] = useState(false);
  const [touchAnimatedAlbum, setTouchAnimatedAlbum] = useState<string | null>(null);
  const touchTimer = useRef<number | null>(null);
  const cache = useMemo(() => new Map<string, string>(), []);

  useEffect(() => {
    setIsCoverExpanded(false);
  }, [selectedAlbum]);

  const genres = useMemo(
    () => [...new Set(albums.map((album) => album.genre))].sort(),
    [albums]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchCover = async (artist: string, album: string) => {
    const key = `${artist}-${album}`;
    if (cache.has(key)) return cache.get(key);

    try {
      const url = `https://ws.audioscrobbler.com/2.0/?method=album.getinfo&api_key=${LASTFM_KEY}&artist=${encodeURIComponent(
        artist
      )}&album=${encodeURIComponent(album)}&format=json`;
      const response = await fetch(url);
      const data = await response.json();
      const image = data?.album?.image?.reverse()?.find((item: any) => item["#text"])?.["#text"];

      if (image) {
        cache.set(key, image);
        return image;
      }
    } catch (error) {
      console.log("cover error", error);
    }

    return null;
  };

  useEffect(() => {
    let cancelled = false;

    const loadMissingCovers = async () => {
      const updated = [...albumsData] as Album[];
      for (let index = 0; index < updated.length; index++) {
        const album = updated[index];
        if (!album || album.cover) continue;

        const cover = await fetchCover(album.artist, album.album);
        if (!cancelled && cover) {
          updated[index] = { ...album, cover };
          setAlbums([...updated]);
        }
      }
    };

    loadMissingCovers();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredAlbums = useMemo(() => {
    const query = debouncedSearch.toLowerCase();
    const filtered = albums.filter((album) => {
      const matchesSearch =
        album.artist.toLowerCase().includes(query) ||
        album.album.toLowerCase().includes(query) ||
        album.genre.toLowerCase().includes(query);
      const matchesGenre = !genreFilter || album.genre === genreFilter;
      return matchesSearch && matchesGenre;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "year-asc":
          return a.year - b.year;
        case "year-desc":
          return b.year - a.year;
        case "album":
          return a.album.localeCompare(b.album);
        default:
          return a.artist.localeCompare(b.artist);
      }
    });
  }, [albums, debouncedSearch, genreFilter, sortBy]);

  const gridConfig = useMemo(() => {
    switch (zoom) {
      case 1:
        return { columns: 3, gap: 20 };
      case 3:
        return { columns: 5, gap: 12 };
      default:
        return { columns: 4, gap: 16 };
    }
  }, [zoom]);

  const currentIndex = selectedAlbum
    ? filteredAlbums.findIndex(
        (album) =>
          album.artist === selectedAlbum.artist &&
          album.album === selectedAlbum.album
      )
    : -1;

  const handleAlbumClick = (album: Album) => {
    const albumKey = `${album.artist}-${album.album}`;
    const isTouchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches;

    if (touchTimer.current !== null) {
      window.clearTimeout(touchTimer.current);
      touchTimer.current = null;
    }

    if (isTouchDevice) {
      setTouchAnimatedAlbum(albumKey);
      touchTimer.current = window.setTimeout(() => {
        setSelectedAlbum(album);
        setTouchAnimatedAlbum(null);
        touchTimer.current = null;
      }, 280);
    } else {
      setSelectedAlbum(album);
    }
  };

  useEffect(() => {
    return () => {
      if (touchTimer.current !== null) window.clearTimeout(touchTimer.current);
    };
  }, []);

  const moveAlbum = (direction: -1 | 1) => {
    const next = filteredAlbums[currentIndex + direction];
    if (next) setSelectedAlbum(next);
  };

  return (
    <main className="catalog-shell">
      <header className="catalog-header">
        <div className="brand-mark" aria-hidden="true">MC</div>
        <div className="brand-copy">
          <h1>MusicCatalog</h1>
          <p>Моя коллекция CD</p>
        </div>
        <div className="header-count">
          <span>{albums.length}</span>
          <small>РЕЛИЗОВ</small>
        </div>
      </header>

      <section className="catalog-toolbar" aria-label="Управление коллекцией">
        <div className="search-wrap">
          <span className="search-icon" aria-hidden="true">⌕</span>
          <input
            className="catalog-search"
            type="search"
            placeholder="Найти исполнителя или альбом"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="toolbar-options">
          <select
            className="catalog-select"
            value={genreFilter}
            onChange={(event) => setGenreFilter(event.target.value)}
            aria-label="Фильтр по жанру"
          >
            <option value="">Все жанры</option>
            {genres.map((genre) => (
              <option key={genre} value={genre}>{genre}</option>
            ))}
          </select>

          <select
            className="catalog-select"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            aria-label="Сортировка"
          >
            <option value="artist">Исполнитель: А—Я</option>
            <option value="album">Альбом: А—Я</option>
            <option value="year-desc">Сначала новые</option>
            <option value="year-asc">Сначала старые</option>
          </select>

          <label className="zoom-control">
            <span>Размер</span>
            <input
              type="range"
              min="1"
              max="3"
              step="1"
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
              aria-label="Размер обложек"
            />
          </label>

          <button className="add-album-button" onClick={() => setShowAddAlbum(true)}>
            <span aria-hidden="true">＋</span> Добавить релиз
          </button>
        </div>
      </section>

      <div className="collection-meta">
        <span>{filteredAlbums.length === albums.length ? "Все релизы" : "Результаты поиска"}</span>
        <span>{filteredAlbums.length} из {albums.length}</span>
      </div>

      <section
        className="album-grid"
        style={{
          ["--grid-columns" as any]: gridConfig.columns,
          ["--grid-gap" as any]: `${gridConfig.gap}px`,
        }}
      >
        {filteredAlbums.map((album) => {
          const albumKey = `${album.artist}-${album.album}`;
          return (
            <article
              key={albumKey}
              onClick={() => handleAlbumClick(album)}
              className={`album-card${touchAnimatedAlbum === albumKey ? " is-touch-animated" : ""}`}
              tabIndex={0}
              role="button"
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  handleAlbumClick(album);
                }
              }}
              aria-label={`Открыть ${album.artist} — ${album.album}`}
            >
              <div className="album-cover">
                {album.cover ? (
                  <img
                    src={album.cover}
                    alt={`${album.artist} — ${album.album}`}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="cover-placeholder">
                    <strong>
                      {album.artist.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                    </strong>
                    <span>{album.album}</span>
                    <small>{album.year} · {album.genre}</small>
                  </div>
                )}
              </div>
              <div className="album-caption">
                <h2>{album.album}</h2>
                <p>{album.artist}</p>
                <small>{album.year}</small>
              </div>
            </article>
          );
        })}
      </section>

      {filteredAlbums.length === 0 && (
        <div className="empty-state">Ничего не найдено. Попробуй изменить запрос.</div>
      )}

      {selectedAlbum && (
        <div className="album-modal-backdrop" onClick={() => setSelectedAlbum(null)}>
          <div className="album-modal-layout" onClick={(event) => event.stopPropagation()}>
            <button
              className="modal-arrow"
              disabled={currentIndex <= 0}
              onClick={() => moveAlbum(-1)}
              aria-label="Предыдущий альбом"
            >
              ‹
            </button>

            <div className="album-modal">
              {selectedAlbum.cover && (
                <img
                  className="modal-cover"
                  src={selectedAlbum.cover}
                  alt={selectedAlbum.album}
                  onClick={() => {
                    if (window.matchMedia("(hover: none) and (pointer: coarse)").matches) {
                      setIsCoverExpanded(true);
                    }
                  }}
                />
              )}
              <div className="modal-details">
                <p className="modal-eyebrow">ИЗ МОЕЙ КОЛЛЕКЦИИ</p>
                <h2>{selectedAlbum.artist}</h2>
                <h3>{selectedAlbum.album}</h3>
                <dl>
                  <div><dt>Год</dt><dd>{selectedAlbum.year}</dd></div>
                  <div><dt>Жанр</dt><dd>{selectedAlbum.genre}</dd></div>
                  <div><dt>Издание</dt><dd>{selectedAlbum.edition || "—"}</dd></div>
                  <div><dt>Примечания</dt><dd>{selectedAlbum.notes || "—"}</dd></div>
                </dl>
              </div>
              <button className="modal-close" onClick={() => setSelectedAlbum(null)} aria-label="Закрыть">×</button>
            </div>

            <button
              className="modal-arrow"
              disabled={currentIndex >= filteredAlbums.length - 1}
              onClick={() => moveAlbum(1)}
              aria-label="Следующий альбом"
            >
              ›
            </button>
          </div>
        </div>
      )}

      {isCoverExpanded && selectedAlbum?.cover && (
        <div className="cover-viewer" onClick={() => setIsCoverExpanded(false)}>
          <img
            src={selectedAlbum.cover}
            alt={selectedAlbum.album}
            onClick={(event) => {
              event.stopPropagation();
              setIsCoverExpanded(false);
            }}
          />
        </div>
      )}

      {showAddAlbum && <AddAlbumModal onClose={() => setShowAddAlbum(false)} />}
    </main>
  );
}

export default App;
