const DB_NAME = 'AarohImageStorage'
const STORE_NAME = 'postImages'
const DB_VERSION = 1

function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION)

        request.onupgradeneeded = () => {
            const db = request.result

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const store = db.createObjectStore(STORE_NAME, {
                    keyPath: 'id',
                })

                store.createIndex('postId', 'postId', {
                    unique: false,
                })
            }
        }

        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
    })
}

// Save or replace all images belonging to a post.
export async function savePostImages(postId, images) {
    if (!postId) throw new Error('Post ID is required.')

    const db = await openDatabase()

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite')
        const store = transaction.objectStore(STORE_NAME)
        const index = store.index('postId')

        const request = index.openCursor(IDBKeyRange.only(postId))

        request.onsuccess = () => {
            const cursor = request.result

            if (cursor) {
                cursor.delete()
                cursor.continue()
                return
            }

            images.forEach(image => {
                const file = image.file || image

                store.put({
                    id: `${postId}_${crypto.randomUUID()}`,
                    postId,
                    name: image.name || file.name || 'image',
                    type: file.type || image.type || '',
                    blob: file,
                    createdAt: Date.now(),
                })
            })
        }

        transaction.oncomplete = () => {
            db.close()
            resolve()
        }

        transaction.onerror = () => {
            db.close()
            reject(transaction.error)
        }

        transaction.onabort = () => {
            db.close()
            reject(transaction.error)
        }
    })
}

// Retrieve saved images and recreate preview URLs.
export async function getPostImages(postId) {
    const db = await openDatabase()

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly')
        const index = transaction.objectStore(STORE_NAME).index('postId')
        const request = index.getAll(IDBKeyRange.only(postId))

        request.onsuccess = () => {
            const images = request.result
                .sort((a, b) => a.createdAt - b.createdAt)
                .map(image => ({
                    id: image.id,
                    name: image.name,
                    type: image.type,
                    file: image.blob,
                    url: URL.createObjectURL(image.blob),
                }))

            resolve(images)
        }

        request.onerror = () => {
            reject(request.error)
        }

        transaction.oncomplete = () => {
            db.close()
        }

        transaction.onerror = () => {
            db.close()
        }
    })
}

// Delete all locally stored images belonging to a post.
export async function deletePostImages(postId) {
    const db = await openDatabase()

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite')
        const index = transaction.objectStore(STORE_NAME).index('postId')
        const request = index.openCursor(IDBKeyRange.only(postId))

        request.onsuccess = () => {
            const cursor = request.result

            if (cursor) {
                cursor.delete()
                cursor.continue()
            }
        }

        transaction.oncomplete = () => {
            db.close()
            resolve()
        }

        transaction.onerror = () => {
            db.close()
            reject(transaction.error)
        }

        transaction.onabort = () => {
            db.close()
            reject(transaction.error)
        }
    })
}
