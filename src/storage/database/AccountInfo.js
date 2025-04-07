import SQLite from 'react-native-sqlite-storage';

const db = SQLite.openDatabase('Transactions.db');

export const createBankInfoTable = () => {
    return new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql(
                `CREATE TABLE IF NOT EXISTS AccountInfo (
                    id INTEGER PRIMARY KEY AUTOINCREMENT, 
                    bankName TEXT,
                    bankCode TEXT,
                    bankBalance TEXT,
                    parsingRule TEXT
                );`,
                [],
                () => {
                    console.log('Account Info table created successfully');
                    resolve();
                },
                (tx, error) => {
                    console.log('Error creating table:', error);
                    reject(error);
                }
            );
        });
    });
};

export const saveBankInfo = (bankName, bankCode, bankBalance) => {
    return new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql(
                `INSERT INTO AccountInfo (bankName, bankCode, bankBalance, parsingRule) VALUES (?, ?, ?, ?);`,
                [bankName, bankCode, bankBalance, JSON.stringify([])],
                (_, result) => resolve(result),
                (_, error) => reject(error)
            );
        });
    });
};

export const updateBankInfo = (id, bankName, bankCode, bankBalance) => {
    return new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql(
                `UPDATE AccountInfo SET bankName = ?, bankCode = ?, bankBalance = ? WHERE id = ?;`,
                [bankName, bankCode, bankBalance, id],
                (_, result) => resolve(result),
                (_, error) => reject(error)
            );
        });
    });
};

export const deleteBankInfo = (id) => {
    return new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql(
                `DELETE FROM AccountInfo WHERE id = ?;`,
                [id],
                (_, result) => resolve(result),
                (_, error) => reject(error)
            );
        });
    });
};

export const addParsingRule = (accountId, newRule) => {
    return new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql(
                'SELECT parsingRule FROM AccountInfo WHERE id = ?;',
                [accountId],
                (_, { rows }) => {
                    let rules = [];
                    const existing = rows.item(0)?.parsingRule;
                    if (existing) {
                        try {
                            rules = JSON.parse(existing);
                        } catch (error) {
                            console.log('Error parsing existing rules:', error);
                        }
                    }
                    rules.push(newRule);
                    tx.executeSql(
                        'UPDATE AccountInfo SET parsingRule = ? WHERE id = ?;',
                        [JSON.stringify(rules), accountId],
                        () => resolve(),
                        (_, error) => reject(error)
                    );
                },
                (_, error) => reject(error)
            );
        });
    });
};

export const updateParsingRule = (accountId, ruleIndex, updatedRule) => {
    return new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql(
                'SELECT parsingRule FROM AccountInfo WHERE id = ?;',
                [accountId],
                (_, { rows }) => {
                    if (rows.length > 0) {
                        let rules = [];
                        const existing = rows.item(0).parsingRule;
                        if (existing) {
                            try {
                                rules = JSON.parse(existing);
                            } catch (error) {
                                console.log('Error parsing existing rules:', error);
                                return reject('Parsing error');
                            }
                        }

                        if (ruleIndex >= 0 && ruleIndex < rules.length) {
                            rules[ruleIndex] = updatedRule;
                        } else {
                            return reject('Invalid rule index');
                        }
                        tx.executeSql(
                            'UPDATE AccountInfo SET parsingRule = ? WHERE id = ?;',
                            [JSON.stringify(rules), accountId],
                            () => resolve(),
                            (_, error) => reject(error)
                        );
                    } else {
                        reject('Account not found');
                    }
                },
                (_, error) => reject(error)
            );
        });
    });
};

export const deleteParsingRule = (accountId, ruleIndex) => {
    return new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql(
                'SELECT parsingRule FROM AccountInfo WHERE id = ?;',
                [accountId],
                (_, { rows }) => {
                    if (rows.length > 0) {
                        let rules = [];
                        const existing = rows.item(0).parsingRule;
                        if (existing) {
                            try {
                                rules = JSON.parse(existing);
                            } catch (error) {
                                console.log('Error parsing existing rules:', error);
                                return reject('Parsing error');
                            }
                        }

                        if (ruleIndex >= 0 && ruleIndex < rules.length) {
                            rules.splice(ruleIndex, 1);
                        } else {
                            return reject('Invalid rule index');
                        }
                        tx.executeSql(
                            'UPDATE AccountInfo SET parsingRule = ? WHERE id = ?;',
                            [JSON.stringify(rules), accountId],
                            () => resolve(),
                            (_, error) => reject(error)
                        );
                    } else {
                        reject('Account not found');
                    }
                },
                (_, error) => reject(error)
            );
        });
    });
};


export const getAccountInfo = () => {
    return new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql(
                `SELECT id, bankName, bankCode, bankBalance, parsingRule FROM AccountInfo;`,
                [],
                (_, result) => {
                    let accounts = [];
                    for (let i = 0; i < result.rows.length; i++) {
                        const item = result.rows.item(i);
                        accounts.push({
                            id: item.id,
                            bankName: item.bankName,
                            bankCode: item.bankCode,
                            bankBalance: item.bankBalance,
                            parsingRule: item.parsingRule ? JSON.parse(item.parsingRule) : [],
                        });
                    }
                    resolve(accounts);
                },
                (_, error) => reject(error)
            );
        });
    });
};



