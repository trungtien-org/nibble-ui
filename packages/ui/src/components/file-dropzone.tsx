/**
 * @registry
 * name="file-dropzone"
 * type="ui"
 * title="File Dropzone"
 * description="Pixel drag-and-drop file uploader with format and size validation, image thumbnail previews, segmented upload progress, and file list management."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { CheckIcon, CloseIcon, FileIcon, WarningIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type UploadedFileStatus = "queued" | "uploading" | "done" | "error";

export interface UploadedFileItem {
  id: string;
  file?: File;
  name: string;
  size: number;
  type: string;
  progress: number;
  status: UploadedFileStatus;
  previewUrl?: string;
  error?: string;
}

export interface FileRejection {
  file: File;
  name: string;
  reason: "type" | "size" | "max-files";
  message: string;
}

export interface FileDropzoneProps
  extends Omit<React.ComponentPropsWithRef<"div">, "onChange"> {
  /** Comma-separated MIME types or file extensions (e.g. "image/*,.pdf"). */
  accept?: string;
  /** Allow selecting/dropping multiple files. Defaults to true. */
  multiple?: boolean;
  /** Maximum number of files allowed. Defaults to 5. */
  maxFiles?: number;
  /** Maximum file size in bytes. Defaults to 5 MB. */
  maxSizeBytes?: number;
  /** Controlled list of files. */
  files?: UploadedFileItem[];
  /** Initial file list for uncontrolled mode. */
  defaultFiles?: UploadedFileItem[];
  /** Fired whenever files are added, updated during simulated upload, or removed. */
  onFilesChange?: (files: UploadedFileItem[]) => void;
  /** Fired when one or more dropped/selected files fail validation. */
  onReject?: (rejections: FileRejection[]) => void;
  /** Animates a simulated segmented upload progress bar. Defaults to true. */
  simulateUpload?: boolean;
  /** Disables drag-drop and file selection. */
  disabled?: boolean;
  /** Primary dropzone heading text. */
  label?: React.ReactNode;
  /** Secondary helper hint under the heading. */
  hint?: React.ReactNode;
  /** Label for the file browser button text inside the dropzone. */
  browseLabel?: string;
  /** Accessible label prefix for per-file remove buttons. */
  removeLabel?: string;
  /** Plays 8-bit SFX on drop, upload complete, and rejection when enabled. */
  sound?: boolean;
}

/** Crisp inline 16x16 pixel upload tray icon. */
function UploadPixelIcon({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <path d="M7 1h2v1h-2zM6 2h4v1h-4zM5 3h6v1h-6zM4 4h2v1h-2zM7 4h2v7h-2zM10 4h2v1h-2zM2 10h2v3h8v-3h2v4h-12z" />
    </svg>
  );
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept || !accept.trim()) return true;
  const rules = accept
    .split(",")
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;

  const fileName = file.name.toLowerCase();
  const mime = (file.type || "").toLowerCase();

  return rules.some((rule) => {
    if (rule.startsWith(".")) {
      return fileName.endsWith(rule);
    }
    if (rule.endsWith("/*")) {
      const prefix = rule.slice(0, -1);
      return mime.startsWith(prefix);
    }
    return mime === rule;
  });
}

function makeFileId(file: File): string {
  return `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const PROGRESS_SEGMENTS = 10;

export function FileDropzone({
  className,
  accept,
  multiple = true,
  maxFiles = 5,
  maxSizeBytes = 5 * 1024 * 1024,
  files: controlledFiles,
  defaultFiles = [],
  onFilesChange,
  onReject,
  simulateUpload = true,
  disabled = false,
  label = "Drop files here or click to browse",
  hint,
  browseLabel = "Browse files",
  removeLabel = "Remove",
  sound = true,
  ref,
  ...props
}: FileDropzoneProps) {
  const { playSound } = usePixelSound();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const dragDepthRef = React.useRef(0);
  const createdUrlsRef = React.useRef<Set<string>>(new Set());
  const timersRef = React.useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());

  const isControlled = controlledFiles !== undefined;
  const [internalFiles, setInternalFiles] = React.useState<UploadedFileItem[]>(defaultFiles);
  const files = isControlled ? controlledFiles : internalFiles;
  const filesRef = React.useRef(files);
  filesRef.current = files;

  const [isDragActive, setIsDragActive] = React.useState(false);
  const [rejections, setRejections] = React.useState<FileRejection[]>([]);

  const updateFiles = React.useCallback(
    (updater: (prev: UploadedFileItem[]) => UploadedFileItem[]) => {
      const next = updater(filesRef.current);
      filesRef.current = next;
      if (!isControlled) {
        setInternalFiles(next);
      }
      onFilesChange?.(next);
    },
    [isControlled, onFilesChange],
  );

  // Clean up object URLs and upload timers on unmount
  React.useEffect(() => {
    const urls = createdUrlsRef.current;
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) {
        clearInterval(timer);
      }
      timers.clear();
      if (typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
        for (const url of urls) {
          URL.revokeObjectURL(url);
        }
      }
      urls.clear();
    };
  }, []);

  const startSimulatedUpload = React.useCallback(
    (id: string) => {
      const existing = timersRef.current.get(id);
      if (existing) clearInterval(existing);

      const timer = setInterval(() => {
        let finished = false;
        updateFiles((prev) =>
          prev.map((item) => {
            if (item.id !== id) return item;
            const nextProgress = Math.min(100, item.progress + 20);
            if (nextProgress >= 100) {
              finished = true;
              return { ...item, progress: 100, status: "done" };
            }
            return { ...item, progress: nextProgress, status: "uploading" };
          }),
        );

        if (finished) {
          clearInterval(timer);
          timersRef.current.delete(id);
          if (sound) {
            playSound("confirm");
          }
        }
      }, 140);

      timersRef.current.set(id, timer);
    },
    [playSound, sound, updateFiles],
  );

  const processIncomingFiles = React.useCallback(
    (rawList: FileList | File[]) => {
      if (disabled) return;
      const incoming = Array.from(rawList);
      if (incoming.length === 0) return;

      const limit = multiple ? maxFiles : 1;
      const currentCount = multiple ? filesRef.current.length : 0;
      const availableSlots = Math.max(0, limit - currentCount);

      const accepted: UploadedFileItem[] = [];
      const rejected: FileRejection[] = [];

      for (const file of incoming) {
        if (!matchesAccept(file, accept)) {
          rejected.push({
            file,
            name: file.name,
            reason: "type",
            message: `${file.name}: unsupported format (${accept})`,
          });
          continue;
        }

        if (file.size > maxSizeBytes) {
          rejected.push({
            file,
            name: file.name,
            reason: "size",
            message: `${file.name}: exceeds ${formatBytes(maxSizeBytes)} limit`,
          });
          continue;
        }

        if (accepted.length >= availableSlots) {
          rejected.push({
            file,
            name: file.name,
            reason: "max-files",
            message: `${file.name}: max ${limit} file${limit === 1 ? "" : "s"} allowed`,
          });
          continue;
        }

        let previewUrl: string | undefined;
        if (
          file.type.startsWith("image/") &&
          typeof URL !== "undefined" &&
          typeof URL.createObjectURL === "function"
        ) {
          try {
            previewUrl = URL.createObjectURL(file);
            createdUrlsRef.current.add(previewUrl);
          } catch {
            previewUrl = undefined;
          }
        }

        accepted.push({
          id: makeFileId(file),
          file,
          name: file.name,
          size: file.size,
          type: file.type,
          progress: simulateUpload ? 0 : 100,
          status: simulateUpload ? "uploading" : "done",
          previewUrl,
        });
      }

      if (rejected.length > 0) {
        setRejections(rejected);
        onReject?.(rejected);
        if (sound) {
          playSound("error");
        }
      } else {
        setRejections([]);
      }

      if (accepted.length > 0) {
        if (!multiple && filesRef.current.length > 0) {
          // Revoke replaced preview URLs
          for (const old of filesRef.current) {
            if (old.previewUrl && createdUrlsRef.current.has(old.previewUrl)) {
              if (typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
                URL.revokeObjectURL(old.previewUrl);
              }
              createdUrlsRef.current.delete(old.previewUrl);
            }
            const timer = timersRef.current.get(old.id);
            if (timer) {
              clearInterval(timer);
              timersRef.current.delete(old.id);
            }
          }
          updateFiles(() => accepted);
        } else {
          updateFiles((prev) => [...prev, ...accepted]);
        }

        if (sound && rejected.length === 0) {
          playSound("blip");
        }

        if (simulateUpload) {
          for (const item of accepted) {
            startSimulatedUpload(item.id);
          }
        }
      }
    },
    [
      accept,
      disabled,
      maxFiles,
      maxSizeBytes,
      multiple,
      onReject,
      playSound,
      simulateUpload,
      sound,
      startSimulatedUpload,
      updateFiles,
    ],
  );

  const handleRemoveFile = (id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearInterval(timer);
      timersRef.current.delete(id);
    }

    const target = filesRef.current.find((f) => f.id === id);
    if (target?.previewUrl && createdUrlsRef.current.has(target.previewUrl)) {
      if (typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
        URL.revokeObjectURL(target.previewUrl);
      }
      createdUrlsRef.current.delete(target.previewUrl);
    }

    if (sound) {
      playSound("click");
    }
    updateFiles((prev) => prev.filter((item) => item.id !== id));
  };

  const openFilePicker = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openFilePicker();
    }
  };

  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    dragDepthRef.current += 1;
    setIsDragActive(true);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    if (!isDragActive) {
      setIsDragActive(true);
    }
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragActive(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragActive(false);
    if (disabled) return;
    if (event.dataTransfer?.files?.length) {
      processIncomingFiles(event.dataTransfer.files);
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.length) {
      processIncomingFiles(event.target.files);
    }
    // Reset value so selecting the same file again still triggers onChange
    event.target.value = "";
  };

  const defaultHint = [
    accept ? `Formats: ${accept}` : "Any format",
    `Max ${formatBytes(maxSizeBytes)}`,
    multiple ? `Up to ${maxFiles} files` : "Single file",
  ].join(" · ");

  return (
    <div
      ref={ref}
      data-nibble-component="file-dropzone"
      className={cn("flex w-full flex-col gap-3", className)}
      {...props}
    >
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        aria-label={typeof label === "string" ? label : browseLabel}
        data-drag-active={isDragActive ? "true" : "false"}
        onClick={openFilePicker}
        onKeyDown={handleKeyDown}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "nb-inset relative flex flex-col items-center justify-center gap-2.5 px-6 py-8 text-center select-none",
          "border-2 border-dashed transition-colors duration-100",
          isDragActive
            ? "border-[var(--nb-accent)] bg-[color-mix(in_srgb,var(--nb-accent)_14%,var(--nb-surface))] shadow-[inset_0_0_0_2px_var(--nb-accent)]"
            : "border-[var(--nb-border)] hover:border-[var(--nb-accent)] hover:bg-[var(--nb-surface-alt)]",
          disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={handleInputChange}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          data-testid="nibble-file-input"
        />

        <span
          className={cn(
            "nb-surface inline-flex h-12 w-12 items-center justify-center",
            isDragActive
              ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] border-[var(--nb-accent)]"
              : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
          )}
        >
          <UploadPixelIcon size={24} />
        </span>

        <div className="flex flex-col gap-1">
          <span className="nb-font-display text-sm font-bold tracking-wide text-[var(--nb-fg)]">
            {isDragActive ? "Release to drop files" : label}
          </span>
          <span className="text-xs text-[var(--nb-muted)]">{hint ?? defaultHint}</span>
        </div>

        <span
          aria-hidden="true"
          className="nb-frame nb-font-display mt-1 inline-flex items-center px-3 py-1 text-xs font-bold bg-[var(--nb-surface)] text-[var(--nb-fg)]"
        >
          {browseLabel}
        </span>
      </div>

      {rejections.length > 0 && (
        <div
          role="alert"
          data-testid="nibble-file-rejections"
          className="nb-surface flex items-start gap-2.5 border-2 border-[var(--nb-danger)] bg-[color-mix(in_srgb,var(--nb-danger)_14%,var(--nb-surface))] px-3 py-2 text-xs text-[var(--nb-fg)]"
        >
          <WarningIcon size={14} className="mt-0.5 shrink-0 text-[var(--nb-danger)]" />
          <ul className="flex flex-1 flex-col gap-0.5">
            {rejections.map((rej, idx) => (
              <li key={`${rej.name}-${rej.reason}-${idx}`}>{rej.message}</li>
            ))}
          </ul>
          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setRejections([])}
            className="nb-interactive inline-flex h-5 w-5 shrink-0 items-center justify-center border border-current"
          >
            <CloseIcon size={10} />
          </button>
        </div>
      )}

      {files.length > 0 && (
        <ul className="flex flex-col gap-2" aria-label="Uploaded files">
          {files.map((item) => {
            const filledSegments = Math.round(
              (Math.max(0, Math.min(100, item.progress)) / 100) * PROGRESS_SEGMENTS,
            );
            const isError = item.status === "error";
            const isDone = item.status === "done";

            return (
              <li
                key={item.id}
                data-status={item.status}
                className={cn(
                  "nb-surface flex items-center gap-3 p-2.5",
                  isError && "border-[var(--nb-danger)]",
                )}
              >
                {item.previewUrl ? (
                  <img
                    src={item.previewUrl}
                    alt={item.name}
                    className="nb-pixelated h-10 w-10 shrink-0 border-2 border-[var(--nb-border)] object-cover"
                  />
                ) : (
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-muted)]">
                    <FileIcon size={18} />
                  </span>
                )}

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold text-[var(--nb-fg)]">
                      {item.name}
                    </span>
                    <span className="shrink-0 text-[11px] text-[var(--nb-muted)]">
                      {formatBytes(item.size)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div
                      role="progressbar"
                      aria-valuenow={item.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Upload progress for ${item.name}`}
                      className="flex flex-1 gap-[2px] border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-[2px]"
                    >
                      {Array.from({ length: PROGRESS_SEGMENTS }).map((_, segIdx) => (
                        <span
                          key={segIdx}
                          className={cn(
                            "h-2 flex-1",
                            segIdx < filledSegments
                              ? isError
                                ? "bg-[var(--nb-danger)]"
                                : isDone
                                  ? "bg-[var(--nb-success)]"
                                  : "bg-[var(--nb-accent)]"
                              : "bg-transparent",
                          )}
                        />
                      ))}
                    </div>

                    <span className="inline-flex w-10 shrink-0 items-center justify-end gap-1 text-[11px] font-bold">
                      {isDone ? (
                        <span className="inline-flex items-center gap-0.5 text-[var(--nb-success)]">
                          <CheckIcon size={10} />
                          100%
                        </span>
                      ) : isError ? (
                        <span className="text-[var(--nb-danger)]">ERR</span>
                      ) : (
                        <span className="text-[var(--nb-muted)]">{item.progress}%</span>
                      )}
                    </span>
                  </div>

                  {item.error && (
                    <span className="text-[11px] text-[var(--nb-danger)]">{item.error}</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveFile(item.id)}
                  aria-label={`${removeLabel} ${item.name}`}
                  className={cn(
                    "nb-interactive inline-flex h-7 w-7 shrink-0 items-center justify-center",
                    "border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                    "hover:border-[var(--nb-danger)] hover:bg-[var(--nb-danger)] hover:text-[var(--nb-bg)]",
                  )}
                >
                  <CloseIcon size={12} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
