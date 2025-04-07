import SQLite from 'react-native-sqlite-storage';

const db = SQLite.openDatabase('Transactions.db');


export const createFinanceTable = () => {
    db.transaction(tx => {
        tx.executeSql(
            `CREATE TABLE IF NOT EXISTS FinanceEntries (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    type TEXT,
                    amount TEXT,
                    date TEXT,
                    category TEXT
                );`
        );
    });
}

export const saveEntry = (entryType, amount,  date, category) => {
    db.transaction(tx => {
        tx.executeSql(
            'INSERT INTO FinanceEntries (type, amount,  date, category) VALUES (?, ?, ?, ?)',
            [entryType, amount,  date, category || 'Other'],
            (_, result) => {
                console.log('Entry saved:', { entryType, amount,  date, category });
            },
            error => {
                console.error('Error saving entry:', error);
            }
        );
    });
};

export const updateEntry = (id, entryType, amount,  date, category) => {
    return new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql(
                'UPDATE FinanceEntries SET type = ?, amount = ?,  date = ?, category = ? WHERE id = ?',
                [entryType, amount,  date, category || 'Other', id],
                (_, result) => {
                    console.log('Entry updated:', { id, entryType, amount,  date, category });
                    resolve(result);
                },
                error => {
                    console.error('Error updating entry:', error);
                    reject(error);
                }
            );
        });
    });
};

export const deleteEntry = (id) => {
    return new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql(
                'DELETE FROM FinanceEntries WHERE id = ?',
                [id],
                (_, result) => {
                    console.log('Entry deleted:', id);
                    resolve(result);
                },
                error => {
                    console.error('Error deleting entry:', error);
                    reject(error);
                }
            );
        });
    });
};

export const fetchEntries = () => {
    return new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql(
                'SELECT * FROM FinanceEntries',
                [],
                (_, { rows }) => {
                    resolve(rows.raw());
                },
                (_, error) => {
                    reject(error);
                }
            );
        });
    });
};


