/**
 * db.js
 * GymLog IndexedDB Wrapper
 * Handles initialization, migrations, and CRUD operations.
 */

class DatabaseService {
    constructor() {
        this.dbName = 'WebFitDB';
        this.dbVersion = 1;
        this.db = null;
    }

    /**
     * Initializes the IndexedDB instance.
     * @returns {Promise<IDBDatabase>}
     */
    async init() {
        return new Promise((resolve, reject) => {
            if (this.db) {
                resolve(this.db);
                return;
            }

            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = (event) => {
                console.error("IndexedDB error:", event.target.error);
                reject("Failed to open IndexedDB");
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                console.log("Database opened successfully");
                
                // Resolve init promise immediately so other transactions can start
                resolve(this.db);

                // Check and seed initial data if needed, then fire ready event
                this.seedInitialData().then(() => {
                    document.dispatchEvent(new CustomEvent('db-ready'));
                });
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // 1. Exercises Store
                if (!db.objectStoreNames.contains('exercises')) {
                    const exerciseStore = db.createObjectStore('exercises', { keyPath: 'id', autoIncrement: true });
                    exerciseStore.createIndex('muscleGroup', 'muscleGroup', { unique: false });
                    exerciseStore.createIndex('type', 'type', { unique: false });
                    exerciseStore.createIndex('name', 'name', { unique: false });
                }

                // 2. Routines Store
                if (!db.objectStoreNames.contains('routines')) {
                    const routineStore = db.createObjectStore('routines', { keyPath: 'id', autoIncrement: true });
                    routineStore.createIndex('name', 'name', { unique: false });
                    routineStore.createIndex('createdAt', 'createdAt', { unique: false });
                }

                // 3. Sessions Store (Workout Logs)
                if (!db.objectStoreNames.contains('sessions')) {
                    const sessionStore = db.createObjectStore('sessions', { keyPath: 'id', autoIncrement: true });
                    sessionStore.createIndex('date', 'date', { unique: false });
                    sessionStore.createIndex('routineId', 'routineId', { unique: false });
                }
            };
        });
    }

    /**
     * Seeds the database with default interactive data if it's completely empty.
     */
    async seedInitialData() {
        try {
            const exercises = await this.getExercises();
            if (exercises.length > 0) return; // Already has data

            console.log("Database is empty. Seeding initial exercises and routines...");

            const defaultExercises = [
                { name: 'Sentadilla Libre', muscleGroup: 'Piernas', type: 'Libre', image: 'default', model: 'none', description: 'Mantén la espalda recta y baja hasta romper el paralelo.' },
                { name: 'Press de Banca', muscleGroup: 'Pecho', type: 'Libre', image: 'default', model: 'none', description: 'Baja la barra lentamente hacia el pecho.' },
                { name: 'Dominadas', muscleGroup: 'Espalda', type: 'Peso propio', image: 'default', model: 'none', description: 'Sube hasta que la barbilla pase la barra.' },
                { name: 'Curl de Bíceps', muscleGroup: 'Brazos', type: 'Máquina', image: 'default', model: 'none', description: 'Controla la fase excéntrica del movimiento.' },
                { name: 'Plancha Abdominal', muscleGroup: 'Core', type: 'Peso propio', image: 'default', model: 'none', description: 'Mantén el cuerpo recto y el core apretado.' }
            ];

            const exerciseIds = [];
            for (const ex of defaultExercises) {
                const id = await this.addExercise(ex);
                exerciseIds.push(id);
            }

            const defaultRoutine = {
                name: 'Rutina Full Body (Principiantes)',
                description: 'Rutina básica para trabajar todo el cuerpo en una sola sesión.',
                model: 'placeholder', // Assigning the placeholder model 
                exercises: [
                    { exerciseId: exerciseIds[0], sets: 4, reps: 10 },
                    { exerciseId: exerciseIds[1], sets: 4, reps: 10 },
                    { exerciseId: exerciseIds[2], sets: 3, reps: 8 },
                    { exerciseId: exerciseIds[4], sets: 3, reps: 45 }
                ]
            };

            await this.addRoutine(defaultRoutine);
            console.log("Initial logic seeded successfully!");

        } catch (e) {
            console.error("Failed to seed initial data:", e);
        }
    }

    // --- Generic Transaction Helper ---
    
    /**
     * Executes a transaction block safely using Promises.
     */
    async _executeTransaction(storeName, mode, operation) {
        await this.init(); // Ensure DB is open
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], mode);
            const store = transaction.objectStore(storeName);
            
            // The operation is a callback that receives the store
            const request = operation(store);

            transaction.oncomplete = () => {
                resolve(request ? request.result : undefined);
            };

            transaction.onerror = (event) => {
                console.error(`Transaction Error in ${storeName}:`, event.target.error);
                reject(event.target.error);
            };
            
            // For requests that fire success inside the operation
            if (request && typeof request === 'object' && 'onsuccess' in request) {
               request.onsuccess = (e) => resolve(e.target.result);
               request.onerror = (e) => reject(e.target.error);
            }
        });
    }

    // --- CRUD EXERCISES ---

    async getExercises() {
        return this._executeTransaction('exercises', 'readonly', (store) => store.getAll());
    }

    async addExercise(exerciseData) {
        return this._executeTransaction('exercises', 'readwrite', (store) => store.add(exerciseData));
    }
    
    async updateExercise(exerciseData) {
        return this._executeTransaction('exercises', 'readwrite', (store) => store.put(exerciseData));
    }

    async deleteExercise(id) {
        // Warning: Deleting an exercise that exists in a routine should be handled 
        // by the UI/business logic (checking cascade dependencies) before calling this.
        return this._executeTransaction('exercises', 'readwrite', (store) => store.delete(id));
    }

    // --- CRUD ROUTINES ---

    async getRoutines() {
        return this._executeTransaction('routines', 'readonly', (store) => store.getAll());
    }
    
    async getRoutine(id) {
        return this._executeTransaction('routines', 'readonly', (store) => store.get(id));
    }

    async addRoutine(routineData) {
        routineData.createdAt = new Date().toISOString();
        return this._executeTransaction('routines', 'readwrite', (store) => store.add(routineData));
    }
    
    async updateRoutine(routineData) {
        return this._executeTransaction('routines', 'readwrite', (store) => store.put(routineData));
    }

    async deleteRoutine(id) {
        return this._executeTransaction('routines', 'readwrite', (store) => store.delete(id));
    }

    // --- CRUD SESSIONS ---

    async getSessions() {
        return this._executeTransaction('sessions', 'readonly', (store) => store.getAll());
    }

    async addSession(sessionData) {
        if (!sessionData.date) sessionData.date = new Date().toISOString();
        return this._executeTransaction('sessions', 'readwrite', (store) => store.add(sessionData));
    }

    async deleteSession(id) {
        return this._executeTransaction('sessions', 'readwrite', (store) => store.delete(id));
    }

    // --- UTILS ---
    
    /**
     * DANGEROUS: Used for testing mainly. Clears a specific store.
     */
    async clearStore(storeName) {
         return this._executeTransaction(storeName, 'readwrite', (store) => store.clear());
    }
}

// Export a singleton instance
const dbService = new DatabaseService();
window.dbService = dbService; // Make available globally for testing/without modules.
