import { PermissionsAndroid, Platform } from 'react-native';

export const requestPermissions = async () => {
  try {
    if (Platform.OS === 'android') {
      const grantedSMS = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_SMS,
        {
          title: 'SMS Permission',
          message: 'App needs access to your SMS inbox to read messages.',
          buttonPositive: 'OK',
        }
      );

      const grantedContacts = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
        {
          title: 'Contacts Permission',
          message: 'App needs access to your contacts to display sender names.',
          buttonPositive: 'OK',
        }
      );

      if (
        grantedSMS === PermissionsAndroid.RESULTS.GRANTED &&
        grantedContacts === PermissionsAndroid.RESULTS.GRANTED
      ) {
        console.log('Both permissions granted!');
      } else {
        console.warn('Permissions denied');
      }
    }
  } catch (err) {
    console.warn('Permission request failed', err);
  }
};
