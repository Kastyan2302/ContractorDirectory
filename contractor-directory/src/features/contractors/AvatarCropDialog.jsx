import { useEffect, useMemo, useRef, useState } from "react";

const OUTPUT_SIZE = 512;
const PREVIEW_SIZE = 280;

function clampOffset(value, imageSize) {
  const overflow = Math.max(0, (imageSize - PREVIEW_SIZE) / 2);

  return Math.min(overflow, Math.max(-overflow, value));
}

function getContainedSize(image) {
  const scale = Math.min(OUTPUT_SIZE / image.width, OUTPUT_SIZE / image.height);

  return {
    width: image.width * scale,
    height: image.height * scale
  };
}

function drawAvatar({ image, mode, zoom, offset }) {
  const canvas = document.createElement("canvas");
  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;

  const context = canvas.getContext("2d");
  context.clearRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";

  if (mode === "fit") {
    const size = getContainedSize(image);
    context.drawImage(
      image,
      (OUTPUT_SIZE - size.width) / 2,
      (OUTPUT_SIZE - size.height) / 2,
      size.width,
      size.height
    );

    return canvas.toDataURL("image/png");
  }

  const scale = Math.max(OUTPUT_SIZE / image.width, OUTPUT_SIZE / image.height) * zoom;
  const width = image.width * scale;
  const height = image.height * scale;
  const previewToOutput = OUTPUT_SIZE / PREVIEW_SIZE;

  context.drawImage(
    image,
    (OUTPUT_SIZE - width) / 2 + offset.x * previewToOutput,
    (OUTPUT_SIZE - height) / 2 + offset.y * previewToOutput,
    width,
    height
  );

  return canvas.toDataURL("image/png");
}

export default function AvatarCropDialog({
  fileUrl,
  contractorName,
  saving,
  error,
  onCancel,
  onConfirm
}) {
  const [image, setImage] = useState(null);
  const [mode, setMode] = useState("fit");
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);

  useEffect(() => {
    const nextImage = new Image();
    nextImage.onload = () => setImage(nextImage);
    nextImage.src = fileUrl;
  }, [fileUrl]);

  const previewImageStyle = useMemo(() => {
    if (!image) return {};

    if (mode === "fit") {
      return {
        backgroundImage: `url(${fileUrl})`,
        backgroundSize: "contain",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat"
      };
    }

    const scale = Math.max(PREVIEW_SIZE / image.width, PREVIEW_SIZE / image.height) * zoom;
    const width = image.width * scale;
    const height = image.height * scale;

    return {
      width,
      height,
      backgroundImage: `url(${fileUrl})`,
      backgroundSize: `${width}px ${height}px`,
      transform: `translate(${offset.x}px, ${offset.y}px)`
    };
  }, [fileUrl, image, mode, offset.x, offset.y, zoom]);

  function updateOffset(nextOffset, nextZoom = zoom) {
    if (!image) return;

    const scale = Math.max(PREVIEW_SIZE / image.width, PREVIEW_SIZE / image.height) * nextZoom;
    const width = image.width * scale;
    const height = image.height * scale;

    setOffset({
      x: clampOffset(nextOffset.x, width),
      y: clampOffset(nextOffset.y, height)
    });
  }

  function updateZoom(value) {
    const nextZoom = Number(value);
    setZoom(nextZoom);
    updateOffset(offset, nextZoom);
  }

  function beginDrag(event) {
    if (mode !== "crop") return;

    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offset
    };
  }

  function moveDrag(event) {
    const drag = dragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) return;

    updateOffset({
      x: drag.offset.x + event.clientX - drag.startX,
      y: drag.offset.y + event.clientY - drag.startY
    });
  }

  function endDrag(event) {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  }

  function confirmAvatar() {
    if (!image || saving) return;

    onConfirm(drawAvatar({ image, mode, zoom, offset }));
  }

  return (
    <div className="modal-backdrop avatar-crop-backdrop" role="presentation">
      <div className="avatar-crop-dialog">
        <div className="editor-head">
          <div>
            <span>Логотип компании</span>
            <h2>{contractorName}</h2>
          </div>

          <button type="button" className="icon-button" onClick={onCancel}>
            x
          </button>
        </div>

        <div className="avatar-crop-layout">
          <div
            className={mode === "crop" ? "avatar-crop-stage movable" : "avatar-crop-stage"}
            onPointerDown={beginDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            {mode === "fit" ? (
              <div className="avatar-crop-fit-preview" style={previewImageStyle} />
            ) : (
              <div className="avatar-crop-image" style={previewImageStyle} />
            )}
          </div>

          <div className="avatar-crop-controls">
            <div className="avatar-mode-switch" role="group" aria-label="Режим логотипа">
              <button
                type="button"
                className={mode === "fit" ? "active" : ""}
                onClick={() => {
                  setMode("fit");
                  setOffset({ x: 0, y: 0 });
                }}
              >
                Вписать полностью
              </button>
              <button
                type="button"
                className={mode === "crop" ? "active" : ""}
                onClick={() => {
                  setMode("crop");
                  setOffset({ x: 0, y: 0 });
                }}
              >
                Обрезать вручную
              </button>
            </div>

            {mode === "crop" && (
              <label className="avatar-zoom-control">
                <span>Масштаб</span>
                <input
                  type="range"
                  min="1"
                  max="3"
                  step="0.01"
                  value={zoom}
                  onChange={(event) => updateZoom(event.target.value)}
                />
              </label>
            )}

            {error && <div className="form-error">{error}</div>}

            <div className="editor-actions">
              <button type="button" className="secondary" onClick={onCancel}>
                Отмена
              </button>
              <button type="button" className="primary" onClick={confirmAvatar} disabled={!image || saving}>
                {saving ? "Сохранение..." : "Сохранить логотип"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
