package com.financeapp

import android.content.Context
import android.database.Cursor
import android.net.Uri
import android.provider.ContactsContract
import com.facebook.react.bridge.*

class SmsReader(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "SmsReader"
    }

  @ReactMethod
    fun readInbox(promise: Promise) {
        try {
            val contentResolver = reactApplicationContext.contentResolver
            val smsInboxUri: Uri = Uri.parse("content://sms/inbox")
            val cursor: Cursor? = contentResolver.query(
                smsInboxUri, null, null, null, "date DESC"
            )

            val smsArray: WritableArray = Arguments.createArray()
            var count = 0
            val maxBatchSize = 500  // Process 500 messages at a time

            cursor?.use {
                while (it.moveToNext()) {
                    if (count >= maxBatchSize) break // Stop when max batch size is reached

                    val body = it.getString(it.getColumnIndexOrThrow("body"))
                    val address = it.getString(it.getColumnIndexOrThrow("address"))
                    val date = it.getString(it.getColumnIndexOrThrow("date"))

                    val smsObject = Arguments.createMap()
                    smsObject.putString("body", body)
                    smsObject.putString("address", address)
                    smsObject.putString("date", date)

                    smsArray.pushMap(smsObject)
                    count++
                }
            }

            promise.resolve(smsArray)
        } catch (e: Exception) {
            promise.reject("READ_SMS_ERROR", e.message)
        }
    }


    // Function to get the contact name from the address
    private fun getContactName(phoneNumber: String, context: Context): String? {
        val uri: Uri = Uri.withAppendedPath(
            ContactsContract.PhoneLookup.CONTENT_FILTER_URI,
            Uri.encode(phoneNumber)
        )

        val cursor = context.contentResolver.query(
            uri,
            arrayOf(ContactsContract.PhoneLookup.DISPLAY_NAME),
            null,
            null,
            null
        )

        cursor?.use {
            if (it.moveToFirst()) {
                return it.getString(it.getColumnIndexOrThrow(ContactsContract.PhoneLookup.DISPLAY_NAME))
            }
        }

        return null // Return null if no match found
    }
}
