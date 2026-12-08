import {getAuth} from '@react-native-firebase/auth';
import {
  addDoc,
  collection,
  getFirestore,
  Timestamp,
} from '@react-native-firebase/firestore';
import {useNavigation, useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import React, {useState} from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type CustomerStackParamList = {
  ConfirmBooking: undefined;
  BookingSummary: undefined;
};

const BRAND = '#0B5D1E';
const INK = '#14231A';
const MUTED = '#566359';
const BORDER = '#DCE6DD';
const TINT = '#E3F1E5';
const H_PADDING = 20;

export const BookingSummary = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<CustomerStackParamList>>();
  const route = useRoute();
  const [status] = useState('Pending');
  const [saving, setSaving] = useState(false);

  const {category, service, date: dateParam, address} = route.params as any;
  const date = new Date(dateParam);

  const handleConfirm = async () => {
    if (saving) {
      return;
    }
    setSaving(true);
    try {
      const db = getFirestore();
      const user = getAuth().currentUser;
      await addDoc(collection(db, 'Bookings'), {
        uid: user?.uid,
        service: service,
        category: category,
        date: Timestamp.fromDate(date),
        address: address,
        status: status,
      });
      navigation.navigate('ConfirmBooking');
    } catch (err) {
      console.log(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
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
            <Text style={styles.eyebrow}>REVIEW</Text>
            <Text style={styles.title}>Booking summary</Text>
          </View>
          <Text style={styles.step}>2 of 3</Text>
        </View>

        {/* Progress */}
        <View style={styles.progress}>
          <View style={[styles.progressBar, styles.progressOn]} />
          <View style={[styles.progressBar, styles.progressOn]} />
          <View style={styles.progressBar} />
        </View>

        {/* Services */}
        <View style={styles.card}>
          <View style={styles.cardTop}>
            <View style={styles.cardIcon}>
              <Text style={styles.cardIconText}>
                {String(category || '?').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.cardLabel}>Category</Text>
              <Text style={styles.cardValue}>{category}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.cardLabel}>Selected services</Text>
          <View style={styles.serviceList}>
            {service.map((s: string) => (
              <View key={s} style={styles.serviceRow}>
                <View style={styles.tick}>
                  <Text style={styles.tickText}>✓</Text>
                </View>
                <Text style={styles.serviceName}>{s}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Date */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Service date</Text>
          <Text style={styles.cardValueLarge}>
            {date.toLocaleDateString('en-IN', {
              weekday: 'long',
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </Text>
        </View>

        {/* Address */}
        <Text style={styles.sectionTitle}>Service address</Text>
        {address.map((adrs: any) => (
          <View key={adrs.id} style={styles.addressCard}>
            <View style={styles.addressPin}>
              <Text style={styles.addressPinText}>●</Text>
            </View>
            <View style={styles.flex}>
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
          </View>
        ))}

        {/* Provider note */}
        <View style={styles.note}>
          <Text style={styles.noteTitle}>What happens next</Text>
          <Text style={styles.noteText}>
            We will find a nearby available provider for your selected
            services.
          </Text>
        </View>
      </ScrollView>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.confirmButton, saving && styles.confirmOff]}
          disabled={saving}
          onPress={handleConfirm}>
          <Text style={styles.confirmText}>
            {saving ? 'Confirming...' : 'Confirm booking'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F5F8F4'},
  content: {paddingHorizontal: H_PADDING, paddingTop: 50, paddingBottom: 20},
  flex: {flex: 1},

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
  progressOn: {backgroundColor: BRAND},

  /* Cards */
  card: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  cardTop: {flexDirection: 'row', alignItems: 'center'},
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: TINT,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardIconText: {fontSize: 18, fontWeight: '800', color: BRAND},
  cardLabel: {fontSize: 12, color: MUTED},
  cardValue: {fontSize: 16, fontWeight: '800', color: INK, marginTop: 2},
  cardValueLarge: {fontSize: 16, fontWeight: '700', color: INK, marginTop: 4},
  divider: {height: 1, backgroundColor: '#EEF1EE', marginVertical: 14},

  serviceList: {marginTop: 10, gap: 10},
  serviceRow: {flexDirection: 'row', alignItems: 'center'},
  tick: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: TINT,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  tickText: {fontSize: 12, fontWeight: '700', color: BRAND},
  serviceName: {fontSize: 15, fontWeight: '600', color: INK},

  /* Address */
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: INK,
    marginTop: 12,
    marginBottom: 12,
  },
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
    marginRight: 12,
  },
  addressPinText: {fontSize: 14, color: BRAND},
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

  /* Note */
  note: {
    backgroundColor: TINT,
    borderRadius: 16,
    padding: 16,
    marginTop: 4,
  },
  noteTitle: {fontSize: 14, fontWeight: '800', color: BRAND, marginBottom: 4},
  noteText: {fontSize: 14, color: '#3F5A45', lineHeight: 20},

  /* Bottom bar */
bottomBar: {
  backgroundColor: '#fff',
  borderTopWidth: 1,
  borderTopColor: BORDER,
  paddingHorizontal: H_PADDING,
  paddingTop: 12,
  paddingBottom: 60, // raise this to lift the button more (try 28-48)
},
  confirmButton: {
    height: 52,
    borderRadius: 26,
    backgroundColor: BRAND,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmOff: {opacity: 0.6},
  confirmText: {color: '#fff', fontSize: 16, fontWeight: '700'},
});
