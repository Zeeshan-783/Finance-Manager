export const parseTransactionMessage = (message) => {
    const amountRegex = /(?:PKR\.?|Rs\.?)\s?([\d,]+(?:\.\d{1,2})?)/i;
    const recipientRegex = /(?:sent to|received from|transferred to|from)\s([A-Za-z\s]+)/i;
    const dateRegex = /(\d{2}[\/-]\d{2}[\/-]\d{2,4}|\d{2}-(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z-]*-\d{4})/i;
    const timeRegex = /(\d{2}:\d{2}(?::\d{2})?\s?(?:[AP]M)?)|(\d{2}\/\d{2}\/\d{2,4}\s+\d{1,2}:\d{2}\s?(?:[AP]M)?)/i;
    const transactionTypeRegex = /(sent to|received|transferred to|withdrawn cash|Withdrawal|received in your)/i;

    const amountMatch = message.match(amountRegex);
    const recipientMatch = message.match(recipientRegex);
    const dateMatch = message.match(dateRegex);
    const timeMatch = message.match(timeRegex);
    const transactionTypeMatch = message.match(transactionTypeRegex);

    return {
        amount: amountMatch ? amountMatch[1].trim() : null,
        recipient: recipientMatch ? recipientMatch[1].trim() : null,
        date: dateMatch ? dateMatch[1] : null,
        time: timeMatch ? timeMatch[1] : null,
        transactionType: transactionTypeMatch ? transactionTypeMatch[0] : null,
    };
};