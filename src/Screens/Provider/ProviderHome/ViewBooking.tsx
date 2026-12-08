import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useRoute} from '@react-navigation/core';
import {
  deleteDoc,
  doc,
  getDoc,
  getFirestore,
  updateDoc,
} from '@react-native-firebase/firestore';

const {width, height} = Dimensions.get('window');

const BRAND = '#0B5D1E';
const INK = '#14231A';
const MUTED = '#566359';
const BORDER = '#DCE6DD';
const TINT = '#E3F1E5';

const statusColors = (status: string) => {
  if (status === 'In Progress') {
    return {bg: '#FFF1D1', fg: '#8A5A00'};
  }
  return {bg: TINT, fg: BRAND}; // Accepted / Completed
};

export const ProviderBookingDetails = ({navigation}: any) => {
  const route = useRoute();
  const requests = route.params as any;

  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const customerAddress = Array.isArray(requests?.address)
    ? requests.address[0]
    : requests?.address;

  const customerPhone = customerAddress?.phone;

  const bookingDate = requests?.date?.toDate
    ? requests.date.toDate().toLocaleDateString('en-IN', {
        weekday: 'long',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Date not available';

  useEffect(() => {
    const getStatus = async () => {
      try {
        const db = getFirestore();
        const snapshot = await getDoc(doc(db, 'Bookings', String(requests.id)));
        if (snapshot.exists()) {
          setStatus(snapshot.data().status || '');
        }
      } catch (error) {
        console.log('Get booking status error:', error);
      }
    };
    if (requests?.id) {
      getStatus();
    }
  }, [requests?.id]);

  const handleStart = async () => {
    try {
      setLoading(true);
      const db = getFirestore();
      await updateDoc(doc(db, 'Bookings', String(requests.id)), {
        status: 'In Progress',
      });
      setStatus('In Progress');
      Alert.alert('Success', 'Service started successfully.');
    } catch (error) {
      Alert.alert('Error', 'Unable to start booking.');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    try {
      setLoading(true);
      const db = getFirestore();
      await updateDoc(doc(db, 'Bookings', String(requests.id)), {
        status: 'Completed',
      });
      setStatus('Completed');
    } catch (error) {
      Alert.alert('Error', 'Unable to complete booking.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentComplete = async () => {
    try {
      setLoading(true);
      const db = getFirestore();
      await updateDoc(doc(db, 'Bookings', String(requests.id)), {
        status: 'Payment Completed',
      });
      await deleteDoc(doc(db, 'Bookings', String(requests.id)));
      Alert.alert('Success', 'Payment completed.', [
        {text: 'OK', onPress: () => navigation.goBack()},
      ]);
    } catch (error) {
      Alert.alert('Error', 'Unable to complete payment.');
    } finally {
      setLoading(false);
    }
  };

  const handleCall = () => {
    if (customerPhone) {
      Linking.openURL(`tel:${customerPhone}`);
    }
  };

  const colors = statusColors(status);
  const customerName = requests?.userName || 'Customer';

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
            <Text style={styles.eyebrow}>ACCEPTED BOOKING</Text>
            <Text style={styles.title}>Booking details</Text>
          </View>
        </View>

        {/* Status */}
        <View style={[styles.statusBox, {backgroundColor: colors.bg}]}>
          <View style={[styles.dot, {backgroundColor: colors.fg}]} />
          <Text style={[styles.statusText, {color: colors.fg}]}>
            {status || 'Booking Accepted'}
          </Text>
        </View>

        {/* Customer */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Customer</Text>
          <View style={styles.customerRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {String(customerName).charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.customerName}>{customerName}</Text>
              <Text style={styles.phone}>
                {customerPhone || 'Phone not available'}
              </Text>
            </View>
            {!!customerPhone && (
              <TouchableOpacity
                style={styles.callButton}
                onPress={handleCall}
                activeOpacity={0.85}>
                <Text style={styles.callText}>Call</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Services */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Services</Text>
          <View style={styles.serviceList}>
            {Array.isArray(requests?.service) &&
              requests.service.map((service: any, index: number) => (
                <View style={styles.serviceRow} key={index}>
                  <View style={styles.tick}>
                    <Text style={styles.tickText}>✓</Text>
                  </View>
                  <Text style={styles.serviceName}>
                    {typeof service === 'string'
                      ? service
                      : service?.name || 'Service'}
                  </Text>
                </View>
              ))}
          </View>
        </View>

        {/* Schedule */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Service date</Text>
          <Text style={styles.cardValue}>{bookingDate}</Text>
        </View>

        {/* Address */}
        <Text style={styles.sectionTitle}>Service address</Text>
        <View style={styles.addressCard}>
          <View style={styles.addressPin}>
            <Text style={styles.addressPinText}>●</Text>
          </View>
          <View style={styles.flex}>
            {!!customerAddress?.saveAs && (
              <View style={styles.chip}>
                <Text style={styles.chipText}>{customerAddress.saveAs}</Text>
              </View>
            )}
            <Text style={styles.addressMain}>
              {customerAddress?.building || ''}
            </Text>
            <Text style={styles.addressText}>
              {customerAddress?.area || ''}
              {customerAddress?.pincode ? `, ${customerAddress.pincode}` : ''}
            </Text>
            <Text style={styles.addressText}>{customerAddress?.city || ''}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        {status === 'Completed' ? (
          <TouchableOpacity
            style={[styles.paymentButton, loading && styles.actionOff]}
            activeOpacity={0.85}
            onPress={handlePaymentComplete}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.actionText}>Payment Completed</Text>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.actionButton, loading && styles.actionOff]}
            activeOpacity={0.85}
            onPress={status === 'In Progress' ? handleComplete : handleStart}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.actionText}>
                {status === 'In Progress' ? 'Complete service' : 'Start service'}
              </Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F5F8F4'},
  content: {
    paddingHorizontal: width * 0.05,
    paddingTop: height * 0.06,
    paddingBottom: height * 0.16,
  },
  flex: {flex: 1},

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: height * 0.02,
  },
  backButton: {
    width: width * 0.11,
    height: width * 0.11,
    borderRadius: width * 0.055,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {fontSize: width * 0.07, color: INK, marginTop: -height * 0.004},
  headerText: {flex: 1, marginLeft: width * 0.03},
  eyebrow: {
    fontSize: width * 0.03,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: BRAND,
  },
  title: {fontSize: width * 0.055, fontWeight: '800', color: INK},

  /* Status */
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: width * 0.035,
    paddingVertical: height * 0.016,
    paddingHorizontal: width * 0.04,
    marginBottom: height * 0.018,
  },
  dot: {
    width: width * 0.025,
    height: width * 0.025,
    borderRadius: width * 0.0125,
    marginRight: width * 0.025,
  },
  statusText: {fontSize: width * 0.037, fontWeight: '800'},

  /* Cards */
  card: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: width * 0.045,
    padding: width * 0.04,
    marginBottom: height * 0.015,
  },
  cardLabel: {fontSize: width * 0.032, color: MUTED},
  cardValue: {
    fontSize: width * 0.04,
    fontWeight: '700',
    color: INK,
    marginTop: height * 0.005,
  },

  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: height * 0.012,
  },
  avatar: {
    width: width * 0.12,
    height: width * 0.12,
    borderRadius: width * 0.06,
    backgroundColor: BRAND,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: width * 0.035,
  },
  avatarText: {color: '#fff', fontSize: width * 0.048, fontWeight: '700'},
  customerName: {fontSize: width * 0.042, fontWeight: '800', color: INK},
  phone: {fontSize: width * 0.035, color: MUTED, marginTop: height * 0.003},
  callButton: {
    height: height * 0.05,
    paddingHorizontal: width * 0.055,
    borderRadius: height * 0.025,
    backgroundColor: TINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callText: {fontSize: width * 0.036, fontWeight: '800', color: BRAND},

  serviceList: {marginTop: height * 0.012, gap: height * 0.012},
  serviceRow: {flexDirection: 'row', alignItems: 'center'},
  tick: {
    width: width * 0.058,
    height: width * 0.058,
    borderRadius: width * 0.029,
    backgroundColor: TINT,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: width * 0.03,
  },
  tickText: {fontSize: width * 0.032, fontWeight: '700', color: BRAND},
  serviceName: {fontSize: width * 0.04, fontWeight: '600', color: INK},

  /* Address */
  sectionTitle: {
    fontSize: width * 0.047,
    fontWeight: '800',
    color: INK,
    marginTop: height * 0.01,
    marginBottom: height * 0.015,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: width * 0.04,
    padding: width * 0.04,
  },
  addressPin: {
    width: width * 0.1,
    height: width * 0.1,
    borderRadius: width * 0.03,
    backgroundColor: TINT,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: width * 0.03,
  },
  addressPinText: {fontSize: width * 0.035, color: BRAND},
  chip: {
    alignSelf: 'flex-start',
    backgroundColor: TINT,
    borderRadius: width * 0.025,
    paddingHorizontal: width * 0.025,
    paddingVertical: height * 0.003,
    marginBottom: height * 0.007,
  },
  chipText: {fontSize: width * 0.03, fontWeight: '700', color: BRAND},
  addressMain: {fontSize: width * 0.04, fontWeight: '700', color: INK},
  addressText: {
    fontSize: width * 0.036,
    color: MUTED,
    marginTop: height * 0.003,
  },

  /* Bottom bar */
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingHorizontal: width * 0.05,
    paddingTop: height * 0.015,
    paddingBottom: height * 0.07,
  },
  actionButton: {
    height: height * 0.065,
    borderRadius: height * 0.0325,
    backgroundColor: BRAND,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionOff: {opacity: 0.6},
  actionText: {color: '#fff', fontSize: width * 0.042, fontWeight: '700'},
  paymentButton: {
    height: height * 0.065,
    borderRadius: height * 0.0325,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedBox: {
    height: height * 0.065,
    borderRadius: height * 0.0325,
    backgroundColor: TINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedText: {color: BRAND, fontSize: width * 0.042, fontWeight: '800'},
});
