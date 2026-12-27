import * as fs from "node:fs";
import * as path from "node:path";
import * as React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Alert,
  AlertDescription,
  AlertDialog,
  AlertDialogAction,
  AlertDialogBackdrop,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertTitle,
  CrtOverlay,
  DraggableFrame,
  FileDropzone,
  KanbanBoard,
  NibbleProvider,
  NotificationCenter,
  type KanbanColumn,
  type NotificationItem,
  type UploadedFileItem,
} from "../index";

const REPO_ROOT = path.resolve(__dirname, "../../../..");

function renderWithProvider(ui: React.ReactElement) {
  return render(
    <NibbleProvider defaultTheme="8bit" defaultMode="light" target="self">
      {ui}
    </NibbleProvider>,
  );
}

function parseRegistryPragma(source: string): Record<string, string> | null {
  const match = source.match(/\/\*\*[\s\S]*?@registry([\s\S]*?)\*\//);
  if (!match) return null;
  const attrs: Record<string, string> = {};
  const attrRegex = /(\w+)\s*=\s*"([^"]*)"/g;
  let m: RegExpExecArray | null;
  while ((m = attrRegex.exec(match[1])) !== null) {
    attrs[m[1]] = m[2].trim();
  }
  return attrs;
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Phase 4 @registry pragmas & block isolation", () => {
  const uiFiles = ["alert.tsx", "alert-dialog.tsx", "file-dropzone.tsx"];
  const blockFiles = ["notification-center.tsx", "kanban-board.tsx"];

  it.each(uiFiles)("%s has valid @registry ui pragma", (file) => {
    const content = fs.readFileSync(
      path.join(REPO_ROOT, "packages/ui/src/components", file),
      "utf8",
    );
    const pragma = parseRegistryPragma(content);
    expect(pragma).not.toBeNull();
    expect(pragma?.type).toBe("ui");
    expect(pragma?.name).toBe(file.replace(/\.tsx$/, ""));
    expect(pragma?.title).toBeTruthy();
    expect(pragma?.description).toBeTruthy();
  });

  it.each(blockFiles)(
    "%s has valid @registry block pragma and no ../components imports",
    (file) => {
      const content = fs.readFileSync(
        path.join(REPO_ROOT, "packages/ui/src/blocks", file),
        "utf8",
      );
      const pragma = parseRegistryPragma(content);
      expect(pragma).not.toBeNull();
      expect(pragma?.type).toBe("block");
      expect(pragma?.name).toBe(file.replace(/\.tsx$/, ""));
      expect(pragma?.title).toBeTruthy();
      expect(pragma?.description).toBeTruthy();
      expect(content).not.toMatch(/from\s+["']\.\.\/components/);
    },
  );
});

describe("Alert", () => {
  it("renders all 5 semantic variants with appropriate ARIA roles", () => {
    const variants = [
      { variant: "info", role: "status" },
      { variant: "success", role: "status" },
      { variant: "warning", role: "alert" },
      { variant: "danger", role: "alert" },
      { variant: "neutral", role: "status" },
    ] as const;

    const { rerender } = renderWithProvider(
      <Alert variant="info">
        <AlertTitle>Notice</AlertTitle>
        <AlertDescription>Details here</AlertDescription>
      </Alert>,
    );

    for (const { variant, role } of variants) {
      rerender(
        <NibbleProvider defaultTheme="8bit" defaultMode="light" target="self">
          <Alert variant={variant}>
            <AlertTitle>{variant} title</AlertTitle>
            <AlertDescription>{variant} body</AlertDescription>
          </Alert>
        </NibbleProvider>,
      );
      const el = screen.getByRole(role);
      expect(el).toHaveAttribute("data-variant", variant);
      expect(el).toHaveTextContent(`${variant} title`);
      expect(el).toHaveTextContent(`${variant} body`);
    }
  });

  it("supports banner mode, action slot, custom icon, and dismiss", () => {
    const onDismiss = vi.fn();

    renderWithProvider(
      <Alert
        variant="warning"
        banner
        dismissible
        onDismiss={onDismiss}
        action={<button type="button">Retry</button>}
        icon={<span data-testid="custom-icon">!</span>}
      >
        <AlertTitle>Maintenance</AlertTitle>
        <AlertDescription>Scheduled downtime at 02:00 UTC.</AlertDescription>
      </Alert>,
    );

    const alertEl = screen.getByRole("alert");
    expect(alertEl).toHaveAttribute("data-banner", "true");
    expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dismiss alert" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("AlertDialog", () => {
  it("opens from trigger, reflects tone, and closes on confirm or cancel", () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    renderWithProvider(
      <AlertDialog>
        <AlertDialogTrigger>Delete save</AlertDialogTrigger>
        <AlertDialogPortal>
          <AlertDialogBackdrop />
          <AlertDialogPopup tone="danger">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Save Slot?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={onCancel}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={onConfirm}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogPopup>
        </AlertDialogPortal>
      </AlertDialog>,
    );

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Delete save" }));
    const dialog = screen.getByRole("alertdialog");
    expect(dialog).toHaveAttribute("data-tone", "danger");
    expect(within(dialog).getByText("Delete Save Slot?")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Delete save" }));
    const reopened = screen.getByRole("alertdialog");
    fireEvent.click(within(reopened).getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("supports info, success, warning, and danger tones", () => {
    const tones = ["info", "success", "warning", "danger"] as const;
    const { rerender } = renderWithProvider(
      <AlertDialog open>
        <AlertDialogPortal>
          <AlertDialogPopup tone="info">
            <AlertDialogHeader>
              <AlertDialogTitle>Info</AlertDialogTitle>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogAction>OK</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogPopup>
        </AlertDialogPortal>
      </AlertDialog>,
    );

    for (const tone of tones) {
      rerender(
        <NibbleProvider defaultTheme="8bit" defaultMode="light" target="self">
          <AlertDialog open>
            <AlertDialogPortal>
              <AlertDialogPopup tone={tone}>
                <AlertDialogHeader>
                  <AlertDialogTitle>{tone}</AlertDialogTitle>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogAction>OK</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogPopup>
            </AlertDialogPortal>
          </AlertDialog>
        </NibbleProvider>,
      );
      expect(screen.getByRole("alertdialog")).toHaveAttribute("data-tone", tone);
    }
  });
});

describe("FileDropzone", () => {
  it("selects valid files, simulates upload progress, creates image preview, and revokes on remove", async () => {
    vi.useFakeTimers();
    const createUrl = vi.fn(() => "blob:mock-sprite");
    const revokeUrl = vi.fn();
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createUrl });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revokeUrl });

    let latestFiles: UploadedFileItem[] = [];
    const onFilesChange = vi.fn((files: UploadedFileItem[]) => {
      latestFiles = files;
    });

    renderWithProvider(
      <FileDropzone
        accept="image/*,.txt"
        maxSizeBytes={1024 * 1024}
        onFilesChange={onFilesChange}
      />,
    );

    const input = screen.getByTestId("nibble-file-input") as HTMLInputElement;
    const pngFile = new File(["pixel-bytes"], "sprite.png", { type: "image/png" });
    fireEvent.change(input, { target: { files: [pngFile] } });

    expect(createUrl).toHaveBeenCalledWith(pngFile);
    expect(screen.getByText("sprite.png")).toBeInTheDocument();
    expect(screen.getByAltText("sprite.png")).toHaveAttribute("src", "blob:mock-sprite");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");

    // Advance simulated upload timers to completion
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    expect(latestFiles[0]?.status).toBe("done");

    fireEvent.click(screen.getByRole("button", { name: "Remove sprite.png" }));
    expect(revokeUrl).toHaveBeenCalledWith("blob:mock-sprite");
    expect(screen.queryByText("sprite.png")).not.toBeInTheDocument();
  });

  it("handles drag-and-drop and rejects oversized or invalid format files", () => {
    const onReject = vi.fn();
    const onFilesChange = vi.fn();

    renderWithProvider(
      <FileDropzone
        accept="image/*"
        maxSizeBytes={100}
        onReject={onReject}
        onFilesChange={onFilesChange}
        simulateUpload={false}
      />,
    );

    const zone = screen.getByRole("button", { name: /drop files/i });
    fireEvent.dragEnter(zone);
    expect(zone).toHaveAttribute("data-drag-active", "true");

    const bigFile = new File([new Uint8Array(250)], "huge.png", { type: "image/png" });
    const badFile = new File(["nope"], "notes.exe", { type: "application/octet-stream" });
    const goodFile = new File(["ok"], "tiny.png", { type: "image/png" });

    fireEvent.drop(zone, {
      dataTransfer: { files: [bigFile, badFile, goodFile] },
    });

    expect(zone).toHaveAttribute("data-drag-active", "false");
    expect(onReject).toHaveBeenCalledTimes(1);
    expect(onReject.mock.calls[0][0]).toHaveLength(2);
    expect(onReject.mock.calls[0][0].map((r: { reason: string }) => r.reason)).toEqual([
      "size",
      "type",
    ]);

    const rejectionAlert = screen.getByTestId("nibble-file-rejections");
    expect(rejectionAlert).toHaveTextContent("huge.png");
    expect(rejectionAlert).toHaveTextContent("notes.exe");
    expect(screen.getByText("tiny.png")).toBeInTheDocument();
  });
});

describe("NotificationCenter", () => {
  const sampleNotifications: NotificationItem[] = [
    {
      id: "n1",
      title: "Build passed",
      message: "Registry generated cleanly",
      timestamp: "2m ago",
      kind: "success",
      read: false,
    },
    {
      id: "n2",
      title: "Disk warning",
      message: "90% capacity reached",
      timestamp: "10m ago",
      kind: "warning",
      read: false,
    },
    {
      id: "n3",
      title: "Archive ready",
      message: "Backup saved",
      timestamp: "1h ago",
      kind: "info",
      read: true,
    },
  ];

  it("shows unread badge, opens popup, filters All/Unread, marks read, dismisses, and clears", () => {
    const onMarkRead = vi.fn();
    const onMarkAllRead = vi.fn();
    const onDismiss = vi.fn();
    const onClearAll = vi.fn();

    renderWithProvider(
      <NotificationCenter
        notifications={sampleNotifications}
        onMarkRead={onMarkRead}
        onMarkAllRead={onMarkAllRead}
        onDismiss={onDismiss}
        onClearAll={onClearAll}
      />,
    );

    expect(screen.getByTestId("nibble-notification-badge")).toHaveTextContent("2");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /notifications \(2 unread\)/i }));
    const popup = screen.getByRole("dialog", { name: "Notifications" });
    expect(within(popup).getByText("Build passed")).toBeInTheDocument();
    expect(within(popup).getByText("Archive ready")).toBeInTheDocument();

    // Filter to Unread
    fireEvent.click(within(popup).getByRole("tab", { name: /unread \(2\)/i }));
    expect(within(popup).getByText("Build passed")).toBeInTheDocument();
    expect(within(popup).queryByText("Archive ready")).not.toBeInTheDocument();

    // Mark single read
    const markReadBtns = within(popup).getAllByRole("button", { name: "Mark read" });
    fireEvent.click(markReadBtns[0]);
    expect(onMarkRead).toHaveBeenCalledWith("n1");

    // Mark all read
    fireEvent.click(within(popup).getByRole("button", { name: "Mark all read" }));
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);

    // Dismiss item
    fireEvent.click(
      within(popup).getByRole("button", { name: "Dismiss notification: Build passed" }),
    );
    expect(onDismiss).toHaveBeenCalledWith("n1");

    // Clear all
    fireEvent.click(within(popup).getByRole("button", { name: "Clear all" }));
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });

  it("renders inline mode without popup trigger", () => {
    renderWithProvider(
      <NotificationCenter notifications={[]} inline emptyText="All quiet." />,
    );
    expect(screen.getByRole("region", { name: "Notifications" })).toBeInTheDocument();
    expect(screen.getByText("All quiet.")).toBeInTheDocument();
    expect(screen.queryByTestId("nibble-notification-badge")).not.toBeInTheDocument();
  });

  it("clamps popup within viewport bounds when trigger sits near left or right edge on 390px mobile", () => {
    const originalInnerWidth = window.innerWidth;
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      writable: true,
      value: 390,
    });

    try {
      // Case 1: align="right" near left edge (x = 16, trigger width = 40 -> right = 56)
      const { container, unmount } = renderWithProvider(
        <NotificationCenter notifications={sampleNotifications} align="right" />,
      );
      const rootLeft = container.querySelector(
        '[data-nibble-block="notification-center"]',
      ) as HTMLElement;
      vi.spyOn(rootLeft, "getBoundingClientRect").mockReturnValue({
        x: 16,
        y: 100,
        top: 100,
        left: 16,
        right: 56,
        bottom: 140,
        width: 40,
        height: 40,
        toJSON: () => ({}),
      });

      fireEvent.click(screen.getByRole("button", { name: /notifications/i }));
      const popoverLeft = container.querySelector(
        '[data-slot="notification-popover"]',
      ) as HTMLElement;
      const computedLeftOffset = parseFloat(popoverLeft.style.left);
      // 352px panel clamped to margin 8px -> left = 8, offset = 8 - 16 = -8
      expect(popoverLeft.style.right).toBe("auto");
      expect(16 + computedLeftOffset).toBeGreaterThanOrEqual(8);
      expect(16 + computedLeftOffset + 352).toBeLessThanOrEqual(390 - 8);
      expect(computedLeftOffset).toBe(-8);
      unmount();

      // Case 2: align="left" near right edge (x = 350, trigger width = 40 -> right = 390)
      const rightRender = renderWithProvider(
        <NotificationCenter notifications={sampleNotifications} align="left" />,
      );
      const rootRight = rightRender.container.querySelector(
        '[data-nibble-block="notification-center"]',
      ) as HTMLElement;
      vi.spyOn(rootRight, "getBoundingClientRect").mockReturnValue({
        x: 350,
        y: 100,
        top: 100,
        left: 350,
        right: 390,
        bottom: 140,
        width: 40,
        height: 40,
        toJSON: () => ({}),
      });

      fireEvent.click(screen.getByRole("button", { name: /notifications/i }));
      const popoverRight = rightRender.container.querySelector(
        '[data-slot="notification-popover"]',
      ) as HTMLElement;
      const computedRightOffset = parseFloat(popoverRight.style.left);
      // 352px panel clamped to 390 - 352 - 8 = 30 -> offset = 30 - 350 = -320
      expect(popoverRight.style.right).toBe("auto");
      expect(350 + computedRightOffset).toBeGreaterThanOrEqual(8);
      expect(350 + computedRightOffset + 352).toBeLessThanOrEqual(390 - 8);
      expect(computedRightOffset).toBe(-320);
      rightRender.unmount();
    } finally {
      Object.defineProperty(window, "innerWidth", {
        configurable: true,
        writable: true,
        value: originalInnerWidth,
      });
    }
  });

  it("keeps container-scoped CrtOverlay at z-10 so it does not cover sticky z-40 Header", () => {
    const { container } = renderWithProvider(
      <CrtOverlay enabled scope="container" />,
    );
    const overlay = container.querySelector('[data-nibble-block="crt-overlay"]') as HTMLElement;
    expect(overlay).toBeInTheDocument();
    expect(overlay.className).toContain("z-10");
    expect(overlay.className).not.toContain("z-40");
  });
});

describe("KanbanBoard & DraggableFrame", () => {
  const sampleColumns: KanbanColumn[] = [
    {
      id: "todo",
      title: "Todo",
      color: "#d93025",
      cards: [{ id: "c1", title: "Wire sprites", priority: "high", tag: "art" }],
    },
    {
      id: "doing",
      title: "Doing",
      color: "#b45309",
      cards: [],
    },
    {
      id: "done",
      title: "Done",
      color: "#1b7f46",
      cards: [{ id: "c2", title: "Ship tokens", priority: "low" }],
    },
  ];

  it("moves cards via drag-and-drop and arrow buttons, and adds a new card", () => {
    const onMoveCard = vi.fn();
    const onAddCard = vi.fn();

    renderWithProvider(
      <KanbanBoard
        columns={sampleColumns}
        onMoveCard={onMoveCard}
        onAddCard={onAddCard}
        allowAddCard
      />,
    );

    const card = screen.getByText("Wire sprites").closest("[data-card-id]") as HTMLElement;
    const doingCol = document.querySelector('[data-column-id="doing"]') as HTMLElement;

    const store = new Map<string, string>();
    const dataTransfer = {
      effectAllowed: "move",
      dropEffect: "move",
      setData: (type: string, val: string) => store.set(type, val),
      getData: (type: string) => store.get(type) ?? "",
    };

    fireEvent.dragStart(card, { dataTransfer });
    fireEvent.dragOver(doingCol, { dataTransfer });
    expect(doingCol).toHaveAttribute("data-drag-over", "true");
    fireEvent.drop(doingCol, { dataTransfer });
    expect(doingCol).toHaveAttribute("data-drag-over", "false");
    expect(onMoveCard).toHaveBeenCalledWith("c1", "todo", "doing");

    // Arrow button move (right from Todo -> Doing)
    fireEvent.click(screen.getByRole("button", { name: "Move Wire sprites to Doing" }));
    expect(onMoveCard).toHaveBeenCalledTimes(2);
    expect(onMoveCard).toHaveBeenLastCalledWith("c1", "todo", "doing");

    // Add new card in Doing column
    const addButtons = within(doingCol).getByRole("button", { name: "Add card" });
    fireEvent.click(addButtons);
    const input = within(doingCol).getByRole("textbox", { name: "New card title for Doing" });
    fireEvent.change(input, { target: { value: "Verify contrast" } });
    fireEvent.submit(input.closest("form") as HTMLFormElement);
    expect(onAddCard).toHaveBeenCalledWith("doing", "Verify contrast");
  });

  it("drags DraggableFrame with pointer events, clamps to parent bounds, and resets", () => {
    const onPositionChange = vi.fn();

    renderWithProvider(
      <div data-testid="stage" style={{ position: "relative", width: 400, height: 300 }}>
        <DraggableFrame
          title="Tool Panel"
          initialPosition={{ x: 20, y: 15 }}
          onPositionChange={onPositionChange}
          bounds="parent"
        >
          <p>Frame body</p>
        </DraggableFrame>
      </div>,
    );

    const stage = screen.getByTestId("stage");
    const frame = screen.getByRole("region", { name: "Tool Panel" });
    const handle = frame.querySelector('[data-slot="drag-handle"]') as HTMLElement;

    vi.spyOn(stage, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 400,
      bottom: 300,
      width: 400,
      height: 300,
      toJSON: () => ({}),
    });
    vi.spyOn(frame, "getBoundingClientRect").mockReturnValue({
      x: 20,
      y: 15,
      top: 15,
      left: 20,
      right: 220,
      bottom: 115,
      width: 200,
      height: 100,
      toJSON: () => ({}),
    });

    expect(screen.getByTestId("nibble-frame-coords")).toHaveTextContent("20, 15");

    // Drag beyond parent bounds (clamped to x: 200, y: 200)
    fireEvent.pointerDown(handle, { clientX: 50, clientY: 50 });
    fireEvent.pointerMove(window, { clientX: 500, clientY: 400 });
    fireEvent.pointerUp(window);

    expect(frame).toHaveAttribute("data-x", "200");
    expect(frame).toHaveAttribute("data-y", "200");
    expect(screen.getByTestId("nibble-frame-coords")).toHaveTextContent("200, 200");
    expect(onPositionChange).toHaveBeenLastCalledWith({ x: 200, y: 200 });

    // Reset position
    fireEvent.click(screen.getByRole("button", { name: "Reset position" }));
    expect(frame).toHaveAttribute("data-x", "20");
    expect(frame).toHaveAttribute("data-y", "15");
    expect(onPositionChange).toHaveBeenLastCalledWith({ x: 20, y: 15 });
  });
});
