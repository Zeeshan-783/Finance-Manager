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
                    category TEXT,
                    bankName TEXT,
                    bankCode TEXT
                );`
        );
    });
}

export const saveEntry = (entryType, amount, date, category, bankName, bankCode) => {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'INSERT INTO FinanceEntries (type, amount, date, category, bankName, bankCode) VALUES (?, ?, ?, ?, ?, ?)',
          [
            entryType,
            amount,
            date.toISOString(),
            category,
            bankName,
            bankCode
          ],
          (_, result) => {
            console.log('Entry saved successfully'+ result);
            resolve(result);
          },
          (_, error) => {
            console.error('Error saving entry:', error);
            reject(error);
          }
        );
      });
    });
  };

export const updateEntry = (id, entryType, amount, date, category, bankName, bankCode) => {
    return new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql(
                'UPDATE FinanceEntries SET type = ?, amount = ?, date = ?, category = ?, bankName = ?, bankCode = ? WHERE id = ?',
                [entryType, amount, date, category || 'Other', bankName || '', bankCode || '', id],
                (_, result) => {
                    console.log('Entry updated:', { id, entryType, amount, date, category, bankName, bankCode });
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