import {useRoute, RouteProp, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useEffect, useMemo, useState} from 'react';
import DatePicker from 'react-native-date-picker';
import {
  collection,
  doc,
  getDocs,
  getFirestore,
  query,
  updateDoc,
  where,
} from '@react-native-firebase/firestore';
import {getAuth} from '@react-native-firebase/auth';
import {CommonButton} from '../../../Components/CommonButton/CommonButton';
import {CommonModal} from '../../../Components/Modal';

type Address = {
  id: string;
  phone: string;
  building: string;
  landmark?: string;
  area: string;
  city: string;
  pincode: string;
  saveAs?: string;
};

type CustomerStackParamList = {
  BookingSummary: {
    service: string[];
    category: string;
    date: Date;
    address: Address[];
  };
  Services: {name: string};
  AddAddress: undefined;
};

interface Service {
  id: string;
  categoryId: string;
  name: string;
  Price: string;
}

type ServicesRouteParams = {Services: {name: string}};

const BRAND = '#0B5D1E';
const INK = '#14231A';
const MUTED = '#566359';
const BORDER = '#DCE6DD';
const TINT = '#E3F1E5';
const H_PADDING = 20;
const DAY_COUNT = 5;

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

export const Services = () => {
  const route = useRoute<RouteProp<ServicesRouteParams, 'Services'>>();
  const Category = route.params?.name;
  const navigation =
    useNavigation<NativeStackNavigationProp<CustomerStackParamList>>();

  const [other, setOther] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [date, setDate] = useState(new Date());
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [changeAddress, setChangeAddress] = useState<Address | null>(null);
  const [address, setAddress] = useState<Address[]>([]);
  const [serviceData, setServiceData] = useState<Service[]>([]);

  // next 5 days as quick-pick chips
  const days = useMemo(
    () =>
      Array.from({length: DAY_COUNT}, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        return d;
      }),
    [],
  );
  const dateInChips = days.some(d => sameDay(d, date));

  const selectedService = [
    ...selected,
    ...(other.trim() ? [other.trim()] : []),
  ];
  const hasService = selectedService.length > 0;

  const handleContinue = () => {
    if (!hasService) {
      setError('Please select at least one service');
      setTimeout(() => setError(''), 4000);
      return;
    }
    navigation.navigate('BookingSummary', {
      service: selectedService,
      category: Category,
      date,
      address,
    });
  };

  const handleSelect = (name: string) => {
    setSelected(prev =>
      prev.includes(name) ? prev.filter(item => item !== name) : [...prev, name],
    );
  };

  const callServices = async () => {
    try {
      const db = getFirestore();
      const q = query(
        collection(db, 'Services'),
        where('Category', '==', Category),
      );
      const snapshot = await getDocs(q);
      const data: Service[] = snapshot.docs.map(d => ({
        id: d.id,
        ...(d.data() as Omit<Service, 'id'>),
      }));
      setServiceData(data);
    } catch (e) {
      console.log(e);
    }
  };

  const callAddress = async () => {
    const user: any = getAuth().currentUser;
    try {
      const db = getFirestore();
      const userRef = doc(db, 'Users', user.uid);
      const addressSnapshot = await getDocs(collection(userRef, 'addresses'));
      const addressData: Address[] = addressSnapshot.docs.map(d => ({
        id: d.id,
        ...(d.data() as Omit<Address, 'id'>),
      }));
      setAddress(addressData);
    } catch (e) {
      console.log(e);
    }
  };

  const handleChange = (adrs: Address) => {
    setChangeAddress(adrs);
    setModalVisible(true);
  };

  const handleUpdate = async () => {
    if (!changeAddress) {
      return;
    }
    const db = getFirestore();
    const user: any = getAuth().currentUser;
    const userRef = doc(db, 'Users', user.uid, 'addresses', changeAddress.id);
    await updateDoc(userRef, {
      building: changeAddress.building,
      area: changeAddress.area,
      city: changeAddress.city,
      pincode: changeAddress.pincode,
      phone: changeAddress.phone,
    });
    setModalVisible(false);
    callAddress();
  };

  useEffect(() => {
    callServices();
    callAddress();
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            accessibilityLabel="Go back">
            <Text style={styles.backArrow}>‹</Text>
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>
              {(Category || 'SERVICES').toUpperCase()}
            </Text>
            <Text style={styles.title}>Select services</Text>
          </View>
          <Text style={styles.step}>1 of 3</Text>
        </View>

        {/* Progress */}
        <View style={styles.progress}>
          <View style={[styles.progressBar, {backgroundColor: BRAND}]} />
          <View style={styles.progressBar} />
          <View style={styles.progressBar} />
        </View>

        {/* Service rows */}
        <View style={styles.list}>
          {serviceData.map(i => {
            const isSelected = selected.includes(i.name);
            return (
              <TouchableOpacity
                key={i.id}
                style={[styles.row, isSelected && styles.rowSelected]}
                activeOpacity={0.85}
                onPress={() => handleSelect(i.name)}
                accessibilityRole="checkbox"
                accessibilityState={{checked: isSelected}}>
                <View
                  style={[
                    styles.rowIcon,
                    {backgroundColor: isSelected ? '#fff' : TINT},
                  ]}>
                  <Text style={styles.rowIconText}>
                    {i.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowName}>{i.name}</Text>
                  <Text style={styles.rowPrice}>From ₹{i.Price}</Text>
                </View>
                <View style={[styles.check, isSelected && styles.checkOn]}>
                  {isSelected && <Text style={styles.checkMark}>✓</Text>}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Other service */}
        <View style={styles.otherBox}>
          <TextInput
            value={other}
            onChangeText={setOther}
            placeholder="Need something else? Describe it"
            placeholderTextColor="#8A968D"
            style={styles.otherInput}
          />
        </View>

        {/* Date chips */}
        <Text style={styles.sectionTitle}>When do you need it?</Text>
        <View style={styles.chipRow}>
          {days.map(d => {
            const on = sameDay(d, date);
            return (
              <TouchableOpacity
                key={d.toDateString()}
                style={[styles.dayChip, on && styles.dayChipOn]}
                activeOpacity={0.85}
                onPress={() => setDate(d)}>
                <Text style={[styles.dayName, on && styles.dayTextOn]}>
                  {d.toLocaleDateString('en-IN', {weekday: 'short'})}
                </Text>
                <Text style={[styles.dayNum, on && styles.dayTextOn]}>
                  {d.toLocaleDateString('en-IN', {day: '2-digit'})}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <TouchableOpacity
          onPress={() => setOpen(true)}
          style={styles.moreDates}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Text style={styles.linkText}>
            {dateInChips
              ? 'Pick another date'
              : `Selected: ${date.toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })} · Change`}
          </Text>
        </TouchableOpacity>

        {/* Address */}
        <Text style={styles.sectionTitle}>Service address</Text>
        {address.length === 0 ? (
          <CommonButton
            title="Add address"
            onPress={() => navigation.navigate('AddAddress')}
          />
        ) : (
          address.map(adrs => (
            <View key={adrs.id} style={styles.addressCard}>
              <View style={styles.addressPin}>
                <Text style={styles.addressPinText}>●</Text>
              </View>
              <View style={styles.addressInfo}>
                {!!adrs.saveAs && (
                  <View style={styles.chip}>
                    <Text style={styles.chipText}>{adrs.saveAs}</Text>
                  </View>
                )}
                <Text style={styles.addressMain}>{adrs.building}</Text>
                <Text style={styles.addressText}>
                  {adrs.area}, {adrs.city} - {adrs.pincode}
                </Text>
                <Text style={styles.addressText}>Phone: {adrs.phone}</Text>
              </View>
              <TouchableOpacity
                onPress={() => handleChange(adrs)}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                <Text style={styles.linkText}>Change</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        {!!error && <Text style={styles.error}>{error}</Text>}
      </ScrollView>

      {/* Bottom bar */}
      {address.length !== 0 && (
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.cardLabel}>Selected</Text>
            <Text style={styles.selectedCount}>
              {selectedService.length}{' '}
              {selectedService.length === 1 ? 'service' : 'services'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleContinue}
            activeOpacity={0.85}
            style={[styles.continueButton, !hasService && styles.continueOff]}>
            <Text style={styles.continueText}>Continue</Text>
          </TouchableOpacity>
        </View>
      )}

      <DatePicker
        modal
        open={open}
        date={date}
        mode="date"
        minimumDate={new Date()}
        onConfirm={selectedDate => {
          setDate(selectedDate);
          setOpen(false);
        }}
        onCancel={() => setOpen(false)}
      />
      <CommonModal
        changeAddress={changeAddress}
        setChangeAddress={setChangeAddress}
        handleUpdate={handleUpdate}
        modalVisible={modalVisible}
        setModalVisible={setModalVisible}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F5F8F4',
    paddingTop:20
  },
  content: {paddingHorizontal: H_PADDING, paddingTop: 20, paddingBottom: 120},

  /* Header */
  header: {flexDirection: 'row', alignItems: 'center', marginBottom: 16},
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {fontSize: 28, color: INK, marginTop: -3},
  headerText: {flex: 1, marginLeft: 12},
  eyebrow: {fontSize: 12, fontWeight: '700', letterSpacing: 0.6, color: BRAND},
  title: {fontSize: 22, fontWeight: '800', color: INK},
  step: {fontSize: 13, fontWeight: '700', color: MUTED},

  /* Progress */
  progress: {flexDirection: 'row', gap: 6, marginBottom: 20},
  progressBar: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#CFDDD1',
  },

  /* Rows */
  list: {gap: 10, marginBottom: 14},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 18,
    padding: 14,
  },
  rowSelected: {
    backgroundColor: TINT,
    borderColor: BRAND,
    borderWidth: 2,
    padding: 13,
  },
  rowIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconText: {fontSize: 18, fontWeight: '800', color: BRAND},
  rowInfo: {flex: 1, marginLeft: 14},
  rowName: {fontSize: 15, fontWeight: '700', color: INK},
  rowPrice: {fontSize: 13, color: MUTED, marginTop: 2},
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#B9CBBB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: {backgroundColor: BRAND, borderColor: BRAND},
  checkMark: {color: '#fff', fontSize: 13, fontWeight: '700'},

  /* Other */
  otherBox: {
    height: 48,
    justifyContent: 'center',
    paddingHorizontal: 14,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#B9CBBB',
    borderRadius: 14,
    marginBottom: 24,
  },
  otherInput: {fontSize: 14, color: INK, padding: 0},

  /* Sections */
  sectionTitle: {fontSize: 18, fontWeight: '800', color: INK, marginBottom: 12},

  /* Day chips */
  chipRow: {flexDirection: 'row', gap: 8},
  dayChip: {
    flex: 1,
    height: 68,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayChipOn: {backgroundColor: BRAND, borderColor: BRAND},
  dayName: {fontSize: 12, fontWeight: '600', color: INK},
  dayNum: {fontSize: 18, fontWeight: '800', color: INK, marginTop: 2},
  dayTextOn: {color: '#fff'},
  moreDates: {alignSelf: 'flex-start', marginTop: 12, marginBottom: 24},
  linkText: {fontSize: 14, fontWeight: '700', color: BRAND},

  /* Address */
  addressCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  addressPin: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: TINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressPinText: {fontSize: 14, color: BRAND},
  addressInfo: {flex: 1, marginHorizontal: 12},
  chip: {
    alignSelf: 'flex-start',
    backgroundColor: TINT,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginBottom: 6,
  },
  chipText: {fontSize: 12, fontWeight: '700', color: BRAND},
  addressMain: {fontSize: 15, fontWeight: '700', color: INK},
  addressText: {fontSize: 14, color: MUTED, marginTop: 2},

  error: {color: '#B3261E', fontSize: 14, fontWeight: '600', marginTop: 4},

  /* Bottom bar */
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingHorizontal: H_PADDING,
    paddingTop: 12,
    paddingBottom: 16,
  },
  cardLabel: {fontSize: 12, color: MUTED},
  selectedCount: {fontSize: 17, fontWeight: '800', color: INK},
  continueButton: {
    height: 50,
    paddingHorizontal: 36,
    borderRadius: 25,
    backgroundColor: BRAND,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueOff: {opacity: 0.5},
  continueText: {color: '#fff', fontSize: 15, fontWeight: '700'},
});
