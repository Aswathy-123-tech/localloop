import {getAuth} from '@react-native-firebase/auth';
import {doc, getFirestore, updateDoc} from '@react-native-firebase/firestore';
import {useRoute} from '@react-navigation/core';
import React, {useState} from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const {width, height} = Dimensions.get('window');

const BRAND = '#0B5D1E';
const INK = '#14231A';
const MUTED = '#566359';
const BORDER = '#DCE6DD';
const TINT = '#E3F1E5';
const DANGER = '#B3261E';

export const ViewDetails = ({navigation}: any) => {
  const route = useRoute();
  const request = route.params as any;
  const [loading, setLoading] = useState(false);

  const addresses: any[] = Array.isArray(request?.address)
    ? request.address
    : request?.address
    ? [request.address]
    : [];
  const phone = addresses[0]?.phone;
  const customerName = request?.userName || 'Customer';

  const bookingDate = request?.date?.toDate
    ? request.date.toDate().toLocaleDateString('en-IN', {
        weekday: 'long',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Date not available';

  const handleAccept = async () => {
    if (loading) {
      return;
    }
    setLoading(true);
    try {
      const db = getFirestore();
      const user = getAuth().currentUser;
      const reqRef = doc(db, 'Bookings', request.id);
      await updateDoc(reqRef, {
        status: 'accepted',
        providerId: user?.uid,
      });
      console.log('booking accepted');
      navigation.goBack();
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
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
            <Text style={styles.eyebrow}>NEW REQUEST</Text>
            <Text style={styles.title}>Service request</Text>
          </View>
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
                {phone || 'Phone not available'}
              </Text>
            </View>
            {!!phone && (
              <TouchableOpacity
                style={styles.callButton}
                activeOpacity={0.85}
                onPress={() => Linking.openURL(`tel:${phone}`)}>
                <Text style={styles.callText}>Call</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Services */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Selected services</Text>
          <View style={styles.serviceList}>
            {(request?.service || []).map((service: string, index: number) => (
              <View style={styles.serviceRow} key={index}>
                <View style={styles.tick}>
                  <Text style={styles.tickText}>✓</Text>
                </View>
                <Text style={styles.serviceName}>{service}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Date */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Service date</Text>
          <Text style={styles.cardValue}>{bookingDate}</Text>
        </View>

        {/* Address */}
        <Text style={styles.sectionTitle}>Service address</Text>
        {addresses.map((adrs: any, index: number) => (
          <View key={adrs.id || index} style={styles.addressCard}>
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
                {adrs.area}, {adrs.pincode}
              </Text>
              <Text style={styles.addressText}>{adrs.city}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.rejectButton}
          activeOpacity={0.85}
          disabled={loading}
          onPress={() => navigation.goBack()}>
          <Text style={styles.rejectText}>Reject</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.acceptButton, loading && styles.acceptOff]}
          activeOpacity={0.85}
          disabled={loading}
          onPress={handleAccept}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.acceptText}>Accept request</Text>
          )}
        </TouchableOpacity>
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
    marginBottom: height * 0.025,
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
    marginBottom: height * 0.012,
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
    flexDirection: 'row',
    gap: width * 0.03,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingHorizontal: width * 0.05,
    paddingTop: height * 0.015,
    paddingBottom: height * 0.07,
  },
  rejectButton: {
    flex: 1,
    height: height * 0.065,
    borderRadius: height * 0.0325,
    borderWidth: 1.5,
    borderColor: DANGER,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectText: {color: DANGER, fontSize: width * 0.04, fontWeight: '700'},
  acceptButton: {
    flex: 2,
    height: height * 0.065,
    borderRadius: height * 0.0325,
    backgroundColor: BRAND,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptOff: {opacity: 0.6},
  acceptText: {color: '#fff', fontSize: width * 0.04, fontWeight: '700'},
});
