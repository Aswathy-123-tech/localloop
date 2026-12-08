import Geolocation from '@react-native-community/geolocation';
import {getAuth, signOut} from '@react-native-firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  where,
} from '@react-native-firebase/firestore';
import {useNavigation} from '@react-navigation/native';
import React, {useCallback, useEffect, useState} from 'react';
import {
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

const getDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): string => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const km = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return km < 1 ? `${(km * 1000).toFixed(0)} m` : `${km.toFixed(1)} km`;
};

type Booking = {
  id: string;
  uid?: string;
  providerId?: string;
  status?: string;
  category?: string;
  service?: string[];
  address?: any;
  date?: any;
  userName?: string;
  customerLocation?: {latitude: number; longitude: number};
};

const TABS = ['New Requests', 'Accepted', 'Completed'];

const statusStyle = (status?: string) => {
  switch (status) {
    case 'Pending':
      return {bg: '#FFF1D1', fg: '#8A5A00'};
    case 'In Progress':
      return {bg: '#E1F0F7', fg: '#1B6285'};
    case 'Completed':
      return {bg: '#EEF1EE', fg: MUTED};
    case 'cancelled':
      return {bg: '#FCE8E6', fg: DANGER};
    default:
      return {bg: TINT, fg: BRAND}; // accepted
  }
};

export const ProviderHome = () => {
  const navigation = useNavigation<any>();

  const [requests, setRequests] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState('New Requests');
  const [loading, setLoading] = useState(false);
  const [service, setService] = useState('');
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);


  const callRequests = useCallback(
    async (providerService?: string) => {
      try {
        setLoading(true);

        const db = getFirestore();
        const user = getAuth().currentUser;

        if (!user) {
          return;
        }

        const serviceToFilter = providerService ?? service;

        // Pending bookings matching the provider's service category
        const pendingQuery = serviceToFilter
          ? query(
              collection(db, 'Bookings'),
              where('status', '==', 'Pending'),
              where('category', '==', serviceToFilter),
            )
          : query(collection(db, 'Bookings'), where('status', '==', 'Pending'));

        // Bookings belonging to this provider
        const providerQuery = query(
          collection(db, 'Bookings'),
          where('providerId', '==', user.uid),
        );

        const [pendingSnapshot, providerSnapshot] = await Promise.all([
          getDocs(pendingQuery),
          getDocs(providerQuery),
        ]);

        const bookingMap = new Map<string, Booking>();

        pendingSnapshot.docs.forEach(item => {
          bookingMap.set(item.id, {id: item.id, ...item.data()} as Booking);
        });
        providerSnapshot.docs.forEach(item => {
          bookingMap.set(item.id, {id: item.id, ...item.data()} as Booking);
        });

        const bookings = Array.from(bookingMap.values());

        const finalBookings = await Promise.all(
          bookings.map(async booking => {
            let userName = 'Customer';

            if (booking.uid) {
              try {
                const userDoc = await getDoc(doc(db, 'Users', booking.uid));

                if (userDoc.exists()) {
                  const userData = userDoc.data();
                  userName = userData?.name || 'Customer';
                  return {
                    ...booking,
                    userName,
                    customerLocation: userData?.location || null,
                  };
                }
              } catch (error) {
                console.log('Customer fetch error:', error);
              }
            }

            return {...booking, userName};
          }),
        );

        setRequests(finalBookings as Booking[]);
      } catch (error) {
        console.log('Booking fetch error:', error);
      } finally {
        setLoading(false);
      }
    },
    [service],
  );

  const getService = async () => {
    try {
      const user = getAuth().currentUser;
      if (!user) {
        setLoading(false);
        return;
      }
      const db = getFirestore();
      const docRef = doc(db, 'Users', user.uid, 'providerdetails', 'details');
      const docSnap = await getDoc(docRef);
      const fetchedService = docSnap.data()?.serviceName || '';
      setService(fetchedService);
      callRequests(fetchedService);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getService();
  }, []);

  useEffect(() => {
    Geolocation.getCurrentPosition(
      pos =>
        setUserLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }),
      err => console.log('Geo error:', err),
      {enableHighAccuracy: true, timeout: 15000, maximumAge: 3600000},
    );
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => callRequests());
    return unsubscribe;
  }, [navigation, callRequests]);

  const filteredBookings = requests.filter(item => {
    if (activeTab === 'New Requests') {
      return item.status === 'Pending';
    }
    if (activeTab === 'Accepted') {
      return item.status === 'accepted' || item.status === 'In Progress';
    }
    if (activeTab === 'Completed') {
      return item.status === 'Completed';
    }
    return false;
  });

  const getDate = (date: any) => {
    if (!date) {
      return 'Date not available';
    }
    try {
      const jsDate = date?.toDate ? date.toDate() : new Date(date);
      return jsDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return 'Date not available';
    }
  };

  const getAddress = (address: any) => {
    if (!address) {
      return 'Address not available';
    }
    const a = Array.isArray(address) ? address[0] : address;
    if (!a) {
      return 'Address not available';
    }
    return `${a.building || ''}, ${a.city || ''}`;
  };

  const getStatusText = (status: string | undefined) => {
    if (status === 'Pending') {
      return 'NEW REQUEST';
    }
    return status?.toUpperCase() || '';
  };

  const getPhone = (address: any) =>
    Array.isArray(address) ? address[0]?.phone : address?.phone;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.smallText}>Welcome back</Text>
            <Text style={styles.name}>Your requests</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Profile')}
            style={styles.profile}
            accessibilityLabel="Open profile">
            <Text style={styles.profileText}>P</Text>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tab, activeTab === tab && styles.activeTab]}>
              <Text
                style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Section header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{activeTab}</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{filteredBookings.length}</Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Loading bookings...</Text>
          </View>
        ) : filteredBookings.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyCircle}>
              <Text style={styles.emptyCircleText}>0</Text>
            </View>
            <Text style={styles.emptyTitle}>
              No {activeTab.toLowerCase()}
            </Text>
            <Text style={styles.emptyText}>Your bookings will appear here.</Text>
          </View>
        ) : (
          filteredBookings.map(item => {
            const sc = statusStyle(item.status);
            const phone = getPhone(item.address);
            return (
              <View key={item.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.serviceTitle}>
                    {item.category || 'Service'}
                  </Text>
                  <View style={[styles.statusPill, {backgroundColor: sc.bg}]}>
                    <Text style={[styles.statusText, {color: sc.fg}]}>
                      {getStatusText(item.status)}
                    </Text>
                  </View>
                </View>

                {/* Services */}
                <View style={styles.serviceChips}>
                  {Array.isArray(item.service) &&
                    item.service.map((s, index) => (
                      <View key={`${item.id}-${index}`} style={styles.serviceChip}>
                        <Text style={styles.serviceChipText}>{s}</Text>
                      </View>
                    ))}
                </View>

                <View style={styles.divider} />

                {/* Details */}
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Customer</Text>
                  <Text style={styles.detailValue}>
                    {item.userName || 'Customer'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Date</Text>
                  <Text style={styles.detailValue}>{getDate(item.date)}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Address</Text>
                  <Text style={styles.detailValue} numberOfLines={2}>
                    {getAddress(item.address)}
                  </Text>
                </View>

                {/* Distance & call */}
                {((userLocation && item.customerLocation) || !!phone) && (
                  <View style={styles.distanceRow}>
                    {userLocation && item.customerLocation ? (
                      <Text style={styles.distanceText}>
                        {getDistance(
                          userLocation.latitude,
                          userLocation.longitude,
                          item.customerLocation.latitude,
                          item.customerLocation.longitude,
                        )}{' '}
                        away
                      </Text>
                    ) : (
                      <View />
                    )}
                    {!!phone && (
                      <TouchableOpacity
                        style={styles.callButton}
                        activeOpacity={0.85}
                        onPress={() => Linking.openURL(`tel:${phone}`)}>
                        <Text style={styles.callText}>Call</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                {/* Action */}
                {item.status !== 'Completed' && (
                  <TouchableOpacity
                    style={styles.viewButton}
                    activeOpacity={0.85}
                    onPress={() => {
                      if (item.status === 'Pending') {
                        navigation.navigate('ViewDetails', item);
                      } else {
                        navigation.navigate('ProviderBookingDetails', item);
                      }
                    }}>
                    <Text style={styles.viewButtonText}>
                      {item.status === 'Pending'
                        ? 'View details'
                        : 'View booking'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })
        )}

        {/* Logout */}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F8F4',
    paddingHorizontal: width * 0.05,
    paddingTop: height * 0.03,
  },
  scrollContent: {paddingBottom: height * 0.05},

  /* Header */
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: height * 0.022,
  },
  smallText: {fontSize: width * 0.035, color: MUTED},
  name: {fontSize: width * 0.06, fontWeight: '800', color: INK},
  profile: {
    width: width * 0.12,
    height: width * 0.12,
    borderRadius: width * 0.06,
    backgroundColor: BRAND,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {color: '#fff', fontSize: width * 0.048, fontWeight: '700'},

  /* Tabs */
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#E6EDE6',
    borderRadius: width * 0.04,
    padding: width * 0.01,
    marginBottom: height * 0.025,
  },
  tab: {
    flex: 1,
    height: height * 0.05,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: width * 0.032,
  },
  activeTab: {backgroundColor: BRAND},
  tabText: {fontSize: width * 0.032, color: MUTED, fontWeight: '700'},
  activeTabText: {color: '#fff'},

  /* Section header */
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: height * 0.015,
  },
  sectionTitle: {fontSize: width * 0.047, fontWeight: '800', color: INK},
  countBadge: {
    minWidth: width * 0.07,
    height: width * 0.07,
    borderRadius: width * 0.035,
    backgroundColor: TINT,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: width * 0.02,
    marginLeft: width * 0.025,
  },
  countText: {fontSize: width * 0.033, fontWeight: '800', color: BRAND},

  /* Card */
  card: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: width * 0.045,
    padding: width * 0.04,
    marginBottom: height * 0.017,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  serviceTitle: {
    flex: 1,
    fontSize: width * 0.045,
    fontWeight: '800',
    color: INK,
    marginRight: width * 0.02,
  },
  statusPill: {
    borderRadius: width * 0.03,
    paddingHorizontal: width * 0.025,
    paddingVertical: height * 0.005,
  },
  statusText: {fontSize: width * 0.028, fontWeight: '800', letterSpacing: 0.4},

  serviceChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: width * 0.02,
    marginTop: height * 0.012,
  },
  serviceChip: {
    backgroundColor: TINT,
    borderRadius: width * 0.03,
    paddingHorizontal: width * 0.03,
    paddingVertical: height * 0.006,
  },
  serviceChipText: {fontSize: width * 0.033, fontWeight: '600', color: BRAND},

  divider: {
    height: 1,
    backgroundColor: '#EEF1EE',
    marginVertical: height * 0.015,
  },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: height * 0.009,
  },
  detailLabel: {fontSize: width * 0.035, color: MUTED},
  detailValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: width * 0.036,
    fontWeight: '700',
    color: INK,
    marginLeft: width * 0.04,
  },

  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: height * 0.005,
  },
  distanceText: {fontSize: width * 0.034, fontWeight: '700', color: BRAND},
  callButton: {
    height: height * 0.045,
    paddingHorizontal: width * 0.05,
    borderRadius: height * 0.0225,
    backgroundColor: TINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callText: {fontSize: width * 0.034, fontWeight: '800', color: BRAND},

  viewButton: {
    height: height * 0.058,
    borderRadius: height * 0.029,
    backgroundColor: BRAND,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: height * 0.017,
  },
  viewButtonText: {color: '#fff', fontSize: width * 0.04, fontWeight: '700'},

  /* Empty */
  empty: {alignItems: 'center', marginTop: height * 0.1},
  emptyCircle: {
    width: width * 0.18,
    height: width * 0.18,
    borderRadius: width * 0.09,
    backgroundColor: TINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCircleText: {fontSize: width * 0.07, fontWeight: '800', color: BRAND},
  emptyTitle: {
    fontSize: width * 0.045,
    fontWeight: '800',
    color: INK,
    marginTop: height * 0.02,
  },
  emptyText: {fontSize: width * 0.036, color: MUTED, marginTop: height * 0.006},

  /* Logout */
  logoutButton: {
    height: height * 0.058,
    borderRadius: height * 0.029,
    borderWidth: 1.5,
    borderColor: DANGER,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: height * 0.025,
  },
  logoutText: {color: DANGER, fontWeight: '700', fontSize: width * 0.038},
});
