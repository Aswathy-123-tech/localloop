import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import {TextField} from '../../../Components/TextInput/TextField';
import {CommonButton} from '../../../Components/CommonButton/CommonButton';
import {getAuth} from '@react-native-firebase/auth';
import {addDoc, collection, getFirestore, serverTimestamp} from '@react-native-firebase/firestore';

const {width} = Dimensions.get('window');

type AddressType = {
  phone: string;
  building: string;
  landmark: string;
  area: string;
  city: string;
  pincode: string;
};

export const AddAddress = ({navigation}: any) => {
  const [selected, setSelected] = useState('House');
  const [saving, setSaving] = useState(false);
  const [address, setAddress] = useState<AddressType>({
    phone: '',
    building: '',
    landmark: '',
    area: '',
    city: '',
    pincode: '',
  });

  const saveAddress = async () => {
    if (!address.phone || !address.building || !address.area || !address.city || !address.pincode) {
      Alert.alert('Please fill all required fields');
      return;
    }

    try {
      setSaving(true);
      const user = getAuth().currentUser;
      if (!user) {
        Alert.alert('Please login first');
        return;
      }

      const db = getFirestore();
      await addDoc(collection(db, 'Users', user.uid, 'addresses'), {
        phone: address.phone,
        building: address.building,
        landmark: address.landmark,
        area: address.area,
        city: address.city,
        pincode: address.pincode,
        type: selected,
        createdAt: serverTimestamp(),
      });

      Alert.alert('Address added successfully');
      setAddress({phone: '', building: '', landmark: '', area: '', city: '', pincode: ''});
      setSelected('House');
      navigation.goBack();
    } catch (error) {
      console.log('Save address error:', error);
      Alert.alert('Error', 'Unable to save address.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">

      <Text style={styles.heading}>Add Address</Text>

      <Text style={styles.sectionTitle}>Address Details</Text>

      <View style={styles.inputContainer}>
        <TextField
          placeholder="Mobile Number"
          value={address.phone}
          onchangeText={(text: string) => setAddress({...address, phone: text})}
        />
        <TextField
          placeholder="Building / House No."
          value={address.building}
          onchangeText={(text: string) => setAddress({...address, building: text})}
        />
        <TextField
          placeholder="Landmark (optional)"
          value={address.landmark}
          onchangeText={(text: string) => setAddress({...address, landmark: text})}
        />
        <TextField
          placeholder="Street / Area"
          value={address.area}
          onchangeText={(text: string) => setAddress({...address, area: text})}
        />
        <TextField
          placeholder="City"
          value={address.city}
          onchangeText={(text: string) => setAddress({...address, city: text})}
        />
        <TextField
          placeholder="PIN Code"
          value={address.pincode}
          onchangeText={(text: string) => setAddress({...address, pincode: text})}
        />
      </View>

      <Text style={styles.sectionTitle}>Save Address as</Text>

      <View style={styles.radioContainer}>
        {['House', 'Office', 'Other'].map(item => (
          <TouchableOpacity
            key={item}
            style={styles.radioBtnContainer}
            onPress={() => setSelected(item)}>
            <View style={styles.radioBtnBorder}>
              {selected === item && <View style={styles.radioButton} />}
            </View>
            <Text style={styles.radioText}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.saveButton}>
        <CommonButton onPress={saveAddress} title={saving ? 'Saving...' : 'Save Address'} />
      </View>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  heading: {
    fontSize: width * 0.06,
    fontWeight: '700',
    color: '#123D1C',
    marginTop: width * 0.04,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#333',
    marginTop: 20,
    marginBottom: 12,
  },
  inputContainer: {
    gap: 12,
  },
  radioContainer: {
    flexDirection: 'row',
    gap: width * 0.05,
    flexWrap: 'wrap',
  },
  radioBtnContainer: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  radioBtnBorder: {
    borderWidth: 1,
    width: width * 0.045,
    height: width * 0.045,
    borderRadius: width * 0.05,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButton: {
    width: width * 0.025,
    height: width * 0.025,
    borderRadius: width * 0.05,
    backgroundColor: '#0B5D1E',
  },
  radioText: {
    color: '#333',
    fontSize: width * 0.037,
  },
  saveButton: {
    marginTop: 30,
    marginBottom: 40,
  },
});
