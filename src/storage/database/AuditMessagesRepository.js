import SQLite from 'react-native-sqlite-storage';

const DB_VERSION = 3;
const DB_NAME = 'Transactions.db';

const db = SQLite.openDatabase(
    { name: DB_NAME, location: 'default' },
    () => console.log('Database opened'),
    (err) => console.error('Error opening database', err)
);

const getCurrentVersion = () => {
    return new Promise((resolve, reject) => {
        db.transaction((tx) => {
            tx.executeSql(
                `PRAGMA user_version;`,
                [],
                (_, result) => resolve(result.rows.item(0).user_version),
                (_, error) => reject(error)
            );
        });
    });
};

const setDatabaseVersion = (version) => {
    return new Promise((resolve, reject) => {
        db.transaction((tx) => {
            tx.executeSql(
                `PRAGMA user_version = ${version};`,
                [],
                resolve,
                (_, error) => reject(error)
            );
        });
    });
};

export const createTable = () => {
    return new Promise((resolve, reject) => {
        db.transaction((tx) => {
            tx.executeSql(
                `CREATE TABLE IF NOT EXISTS Transactions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    body TEXT,
                    type TEXT,
                    entity TEXT,
                    amount TEXT,
                    addressCode TEXT,
                    date TEXT
                )`,
                [],
                () => {
                    resolve();
                },
                error => {
                    console.log('Error creating table:', error);
                    reject(error);
                }
            );
        });
    })
};

const initializeDatabase = async () => {
    try {
        await createTable();
    } catch (error) {
        console.log('Error initializing database:', error);
    }
};

export const saveTransaction = (body, type, entity, amount, addressCode, date) => {
    return new Promise((resolve, reject) => {
        db.transaction(
            (tx) => {
                tx.executeSql(
                    `INSERT INTO Transactions (body, type, entity, amount, addressCode, date) VALUES (?, ?, ?, ?, ?, ?)`,
                    [body, type, entity, amount, addressCode, date],
                    (_, result) => resolve(result),
                    (_, error) => {
                        reject(error);
                        return true; // Rollback the transaction on error
                    }
                );
            },
            (error) => reject(error), // Transaction error handler
            () => resolve() // Transaction success (optional, but ensures resolve if needed)
        );
    });
};
export const getTransactions = () => {
    return new Promise((resolve, reject) => {
        db.transaction((tx) => {
            tx.executeSql(
                `SELECT * FROM Transactions;`,
                [],
                (_, result) => resolve(result.rows.raw()),
                (_, error) => reject(error)
            );
        });
    });
};
