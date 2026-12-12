import { useState } from "react";

type AlbumFormData = {
  artist: string;
  album: string;
  year: string;
  genre: string;
  edition: string;
  notes: string;
  cover: string;
};

type AddAlbumModalProps = {
  onClose: () => void;
};

function AddAlbumModal({ onClose }: AddAlbumModalProps) {
  const [form, setForm] = useState<AlbumFormData>({
    artist: "",
    album: "",
    year: "",
    genre: "",
    edition: "",
    notes: "",
    cover: "",
  });

  const [generatedJson, setGeneratedJson] = useState("");
  const [copied, setCopied] = useState(false);

  const updateField = (field: keyof AlbumFormData, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
    setGeneratedJson("");
    setCopied(false);
  };

  const generateJson = () => {
    if (!form.artist.trim() || !form.album.trim() || !form.year.trim()) {
      alert("Заполни хотя бы исполнителя, альбом и год.");
      return;
    }

    const album = {
      artist: form.artist.trim(),
      album: form.album.trim(),
      genre: form.genre.trim(),
      year: Number(form.year),
      edition: form.edition.trim(),
      notes: form.notes.trim(),
      cover: form.cover.trim()
        ? `/covers/${form.cover.trim()}`
        : "",
    };

    setGeneratedJson(JSON.stringify(album, null, 2));
    setCopied(false);
  };

  const copyJson = async () => {
    if (!generatedJson) return;

    try {
      await navigator.clipboard.writeText(generatedJson);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      alert("Не удалось скопировать JSON.");
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.85)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#222",
          color: "#fff",
          width: "100%",
          maxWidth: "600px",
          maxHeight: "90vh",
          overflowY: "auto",
          borderRadius: "16px",
          padding: "24px",
          boxSizing: "border-box",
          boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
        }}
      >
        <h2
          style={{
            marginTop: 0,
            marginBottom: "20px",
            color: "#f5f5f5",
          }}
        >
          Добавить релиз
        </h2>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <label>
            <div style={{ marginBottom: "5px", color: "#bbb" }}>
              Исполнитель *
            </div>

            <input
              type="text"
              value={form.artist}
              onChange={(e) => updateField("artist", e.target.value)}
              placeholder="Nile"
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #444",
                background: "#181818",
                color: "#fff",
              }}
            />
          </label>

          <label>
            <div style={{ marginBottom: "5px", color: "#bbb" }}>
              Альбом *
            </div>

            <input
              type="text"
              value={form.album}
              onChange={(e) => updateField("album", e.target.value)}
              placeholder="Amongst the Catacombs of Nephren-Ka"
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #444",
                background: "#181818",
                color: "#fff",
              }}
            />
          </label>

          <label>
            <div style={{ marginBottom: "5px", color: "#bbb" }}>
              Год *
            </div>

            <input
              type="number"
              value={form.year}
              onChange={(e) => updateField("year", e.target.value)}
              placeholder="1998"
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #444",
                background: "#181818",
                color: "#fff",
              }}
            />
          </label>

          <label>
            <div style={{ marginBottom: "5px", color: "#bbb" }}>
              Жанр
            </div>

            <input
              type="text"
              value={form.genre}
              onChange={(e) => updateField("genre", e.target.value)}
              placeholder="Technical Death Metal"
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #444",
                background: "#181818",
                color: "#fff",
              }}
            />
          </label>

          <label>
            <div style={{ marginBottom: "5px", color: "#bbb" }}>
              Издание
            </div>

            <input
              type="text"
              value={form.edition}
              onChange={(e) => updateField("edition", e.target.value)}
              placeholder="Relapse Records"
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #444",
                background: "#181818",
                color: "#fff",
              }}
            />
          </label>

          <label>
            <div style={{ marginBottom: "5px", color: "#bbb" }}>
              Примечания
            </div>

            <textarea
              value={form.notes}
              onChange={(e) => updateField("notes", e.target.value)}
              placeholder="First press, digipak, bonus tracks..."
              rows={3}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #444",
                background: "#181818",
                color: "#fff",
                resize: "vertical",
                fontFamily: "inherit",
              }}
            />
          </label>

          <label>
            <div style={{ marginBottom: "5px", color: "#bbb" }}>
              Имя файла обложки
            </div>

            <input
              type="text"
              value={form.cover}
              onChange={(e) => updateField("cover", e.target.value)}
              placeholder="nile_catacombs.jpg"
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #444",
                background: "#181818",
                color: "#fff",
              }}
            />

            <div
              style={{
                marginTop: "5px",
                fontSize: "11px",
                color: "#666",
              }}
            >
              Только имя файла. Путь /covers/ добавится автоматически.
            </div>
          </label>
        </div>

        <div
          style={{
            display: "flex",
            gap: "10px",
            marginTop: "22px",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={generateJson}
            style={{
              padding: "10px 16px",
              borderRadius: "8px",
              border: "1px solid #555",
              background: "#333",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            Сгенерировать JSON
          </button>

          <button
            onClick={onClose}
            style={{
              padding: "10px 16px",
              borderRadius: "8px",
              border: "1px solid #444",
              background: "#1a1a1a",
              color: "#aaa",
              cursor: "pointer",
            }}
          >
            Отмена
          </button>
        </div>

        {generatedJson && (
          <div style={{ marginTop: "20px" }}>
            <div
              style={{
                marginBottom: "8px",
                color: "#bbb",
                fontSize: "13px",
              }}
            >
              Готовая запись для albums.json:
            </div>

            <pre
              style={{
                margin: 0,
                padding: "14px",
                background: "#111",
                border: "1px solid #333",
                borderRadius: "8px",
                color: "#ddd",
                fontSize: "12px",
                lineHeight: 1.5,
                overflowX: "auto",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {generatedJson}
            </pre>

            <button
              onClick={copyJson}
              style={{
                marginTop: "10px",
                padding: "10px 16px",
                borderRadius: "8px",
                border: "1px solid #555",
                background: copied ? "#2d5a3d" : "#333",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              {copied ? "✓ Скопировано" : "📋 Скопировать JSON"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default AddAlbumModal;