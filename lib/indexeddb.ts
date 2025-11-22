export const openDB = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
        if (typeof window === 'undefined') {
            reject(new Error('IndexedDB not available'));
            return;
        }

        const request = indexedDB.open('PersonalMonthManager', 1);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);

        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;

            // Create object stores for offline data
            if (!db.objectStoreNames.contains('tasks')) {
                const taskStore = db.createObjectStore('tasks', { keyPath: '_id' });
                taskStore.createIndex('userId', 'userId', { unique: false });
                taskStore.createIndex('status', 'status', { unique: false });
            }

            if (!db.objectStoreNames.contains('shoppingLists')) {
                const shopStore = db.createObjectStore('shoppingLists', { keyPath: '_id' });
                shopStore.createIndex('userId', 'userId', { unique: false });
            }

            if (!db.objectStoreNames.contains('milkRecords')) {
                const milkStore = db.createObjectStore('milkRecords', { keyPath: '_id' });
                milkStore.createIndex('userId', 'userId', { unique: false });
            }

            if (!db.objectStoreNames.contains('babyCare')) {
                db.createObjectStore('babyCare', { keyPath: '_id' });
            }

            if (!db.objectStoreNames.contains('notes')) {
                const noteStore = db.createObjectStore('notes', { keyPath: '_id' });
                noteStore.createIndex('userId', 'userId', { unique: false });
            }

            if (!db.objectStoreNames.contains('officeTasks')) {
                const officeStore = db.createObjectStore('officeTasks', { keyPath: '_id' });
                officeStore.createIndex('userId', 'userId', { unique: false });
            }

            if (!db.objectStoreNames.contains('syncQueue')) {
                db.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true });
            }
        };
    });
};

export const saveToIndexedDB = async (storeName: string, data: any) => {
    const db = await openDB();
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);

    if (Array.isArray(data)) {
        for (const item of data) {
            store.put(item);
        }
    } else {
        store.put(data);
    }

    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(transaction.error);
    });
};

export const getFromIndexedDB = async (storeName: string, key?: string) => {
    const db = await openDB();
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);

    if (key) {
        return new Promise((resolve, reject) => {
            const request = store.get(key);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    } else {
        return new Promise((resolve, reject) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
};

export const deleteFromIndexedDB = async (storeName: string, key: string) => {
    const db = await openDB();
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    store.delete(key);

    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(transaction.error);
    });
};

export const clearStore = async (storeName: string) => {
    const db = await openDB();
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    store.clear();

    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(transaction.error);
    });
};

export const addToSyncQueue = async (action: string, storeName: string, data: any) => {
    const db = await openDB();
    const transaction = db.transaction('syncQueue', 'readwrite');
    const store = transaction.objectStore('syncQueue');

    store.add({
        action,
        storeName,
        data,
        timestamp: new Date().toISOString(),
    });

    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(transaction.error);
    });
};
