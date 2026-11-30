// Progress photos are stored privately in this browser's IndexedDB (never uploaded).
export interface Photo { id: string; day: number; date: string; dataUrl: string }

const DB = 'fittrack-ai-photos'
const STORE = 'photos'

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' })
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, mode)
    const req = fn(t.objectStore(STORE))
    req.onsuccess = () => res(req.result)
    req.onerror = () => rej(req.error)
  })
}

export const listPhotos = () => tx<Photo[]>('readonly', (s) => s.getAll() as IDBRequest<Photo[]>).then((p) => p.sort((a, b) => a.day - b.day || a.date.localeCompare(b.date)))
export const savePhoto = (p: Photo) => tx('readwrite', (s) => s.put(p))
export const deletePhoto = (id: string) => tx('readwrite', (s) => s.delete(id))
export const clearPhotos = () => tx('readwrite', (s) => s.clear())

/** Resize to max 900px and JPEG-compress so photos stay small. */
export function compressImage(file: File, max = 900, quality = 0.78): Promise<string> {
  return new Promise((res, rej) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      res(c.toDataURL('image/jpeg', quality))
    }
    img.onerror = rej
    img.src = url
  })
}
