import { useRef, useState } from 'react';
import { Loader2, Save, Upload } from 'lucide-react';
import { createBackup } from '../domain/backup';
import { confirmAction, useMediaStore, useUIStore } from '../store/useMediaStore';

const downloadBackup = (data, filename) => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
};

export const LibraryBackupControls = ({ compact = false, disabled = false }) => {
  const fileInput = useRef(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const hasQueue = useMediaStore(state => state.importQueue.length > 0);
  const buttonClass = `btn ${compact ? 'btn-xs' : 'btn-sm min-h-10'} btn-outline rounded-none font-mono uppercase tracking-widest text-[10px]`;

  const exportLibrary = () => {
    const { media, mediaLogs } = useMediaStore.getState();
    downloadBackup(createBackup(media, mediaLogs), 'polyhedron_full_library_backup');
  };

  const restoreFile = async event => {
    const input = event.currentTarget;
    const file = input.files[0];
    if (!file) return;
    const { ownerId, storageEpoch } = useMediaStore.getState();
    setIsRestoring(true);
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed?.media || !parsed?.mediaLogs) {
        useUIStore.getState().addToast('Invalid backup file: it has no media or diary data.', 'error');
        return;
      }
      const confirmed = await confirmAction({
        title: 'Restore backup?',
        message: 'This overwrites your current library and diary with the backup file.',
        confirmLabel: 'Restore',
      });
      if (confirmed) {
        const current = useMediaStore.getState();
        if (current.ownerId !== ownerId || current.storageEpoch !== storageEpoch) {
          useUIStore.getState().addToast('The library changed while the file was open. Choose the backup again.', 'error');
          return;
        }
        await current.restoreBackup(parsed);
        useUIStore.getState().addToast('Library restored from backup.', 'success');
      }
    } catch (error) {
      useUIStore.getState().addToast(`Import failed: ${error.message}. Make sure the file is fully downloaded to this device.`, 'error');
    } finally {
      setIsRestoring(false);
      input.value = '';
    }
  };

  return (
    <>
      <input type="file" accept=".json,application/json,text/plain,text/json,*/*" hidden ref={fileInput} onChange={restoreFile} />
      <button type="button" onClick={() => fileInput.current?.click()} disabled={disabled || isRestoring} className={buttonClass}>
        {isRestoring ? <Loader2 className="size-3 animate-spin" /> : <Upload className="size-3" />}
        {isRestoring ? 'Restoring…' : 'Restore Library'}
      </button>
      <button type="button" onClick={exportLibrary} disabled={disabled || isRestoring} className={buttonClass}>
        <Save className="size-3" /> Backup Library
      </button>
      {hasQueue && (
        <button type="button" onClick={() => downloadBackup(useMediaStore.getState().importQueue, 'polyhedron_queue_backup')} disabled={disabled || isRestoring} className={buttonClass}>
          <Save className="size-3" /> Backup Queue
        </button>
      )}
    </>
  );
};
