import {
  Dimensions,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useFocusEffect} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Feather';
import {getAuth, signOut} from '@react-native-firebase/auth';
import {collection, doc, getDoc, getDocs, getFirestore, query, where} from '@react-native-firebase/firestore';
import {useCallback, useEffect, useState} from 'react';

type BottomTabParamList = {
  Home: undefined;
  Booking: undefined;
};

type CustomerStackParamList = {
  Main: {screen: keyof BottomTabParamList};
  AddAddress: undefined;
  Services: {name: string};
  CustomerProfile: undefined;
};

const {width} = Dimensions.get('window');

const BRAND = '#0B5D1E';
const INK = '#14231A';
const MUTED = '#566359';
const BORDER = '#DCE6DD';
const H_PADDING = 20;
const GAP = 12;
const CARD_W = (width - H_PADDING * 2 - GAP * 2) / 3;

// `name` is what you pass to the Services screen (unchanged),
// `label` is the shorter text shown on the card.
const services = [
  {name: 'Plumber', label: 'Plumber', icon: 'tool', bg: '#E3F1E5', fg: BRAND},
  {name: 'Electrician', label: 'Electrician', icon: 'zap', bg: '#FFF1D1', fg: '#8A5A00'},
  {
    name: 'Bathroom & Kitchen Cleaning',
    label: 'Bathroom & Kitchen',
    icon: 'droplet',
    bg: '#E1F0F7',
    fg: '#1B6285',
  },
  {name: 'Saloon', label: 'Salon', icon: 'scissors', bg: '#FBE4EC', fg: '#9B2C55'},
  {name: 'AC & Appliance', label: 'AC & Appliance', icon: 'wind', bg: '#E8E6FA', fg: '#4A3FA3'},
];

export const CustomerHome = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<CustomerStackParamList>>();

  const [search, setSearch] = useState('');
  const [userName, setUserName] = useState('');
  const [activeBookings, setActiveBookings] = useState<any[]>([]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = getAuth().currentUser;
        if (!user) return;
        const snap = await getDoc(doc(getFirestore(), 'Users', user.uid));
        setUserName(snap.data()?.name || '');
      } catch (e) {
        console.log(e);
      }
    };
    fetchUser();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const fetchActive = async () => {
        try {
          const user = getAuth().currentUser;
          if (!user) return;
          const db = getFirestore();
          const q = query(
            collection(db, 'Bookings'),
            where('uid', '==', user.uid),
          );
          const snap = await getDocs(q);
          const all = snap.docs.map(d => ({id: d.id, ...d.data()}));
          const active = all.filter(
            b => b.status === 'Pending' || b.status === 'accepted' || b.status === 'In Progress',
          );
          // fetch provider details for accepted/in-progress
          const withProvider = await Promise.all(
            active.map(async b => {
              if (!b.providerId) return b;
              try {
                const pSnap = await getDoc(doc(db, 'Users', b.providerId, 'providerdetails', 'details'));
                return pSnap.exists() ? {...b, provider: pSnap.data()} : b;
              } catch {
                return b;
              }
            }),
          );
          // Pending first
          withProvider.sort((a, b) => (a.status === 'Pending' ? -1 : b.status === 'Pending' ? 1 : 0));
          setActiveBookings(withProvider);
        } catch (e) {
          console.log(e);
        }
      };
      fetchActive();
    }, [])
  );

  const filteredServices = search.trim()
    ? services.filter(s =>
        s.label.toLowerCase().includes(search.toLowerCase()) ||
        s.name.toLowerCase().includes(search.toLowerCase()),
      )
    : services;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      <StatusBar backgroundColor="#F5F8F4" barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.avatar} onPress={() => navigation.navigate('CustomerProfile')}>
            <Text style={styles.avatarText}>
              {userName ? userName.charAt(0).toUpperCase() : 'U'}
            </Text>
          </TouchableOpacity>
          <View>
            <Text style={styles.welcome}>Welcome back</Text>
            <Text style={styles.title}>{userName || 'User'} 👋</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => signOut(getAuth())}
          accessibilityLabel="Log out">
          <Icon name="log-out" size={20} color={INK} />
        </TouchableOpacity>
      </View>

      {/* Address */}
      <TouchableOpacity
        style={styles.addressCard}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('AddAddress')}>
        <View style={styles.addressIcon}>
          <Icon name="map-pin" size={20} color={BRAND} />
        </View>
        <View style={styles.addressContent}>
          <Text style={styles.addressLabel}>Service location</Text>
          <Text style={styles.addressText}>Add your address</Text>
        </View>
        <Icon name="chevron-right" size={20} color={MUTED} />
      </TouchableOpacity>

      {/* Search */}
      <View style={styles.searchBox}>
        <Icon name="search" size={18} color={MUTED} style={{marginRight: 8}} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search for a service..."
          placeholderTextColor={MUTED}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Icon name="x" size={16} color={MUTED} />
          </TouchableOpacity>
        )}
      </View>

      {/* Banner */}
      <View style={styles.banner}>
        <View style={styles.bannerCircle} />
        <Text style={styles.bannerEyebrow}>VERIFIED PROFESSIONALS</Text>
        <Text style={styles.bannerTitle}>Home help, booked in a minute</Text>
        <TouchableOpacity
          style={styles.bannerButton}
          activeOpacity={0.85}
          // onPress={() => navigation.navigate('Services', {name: services[0].name})}
          >
          <Text style={styles.bannerButtonText}>Book a service</Text>
        </TouchableOpacity>
      </View>

      {/* Active Bookings */}
      {activeBookings.length > 0 && (
        <View style={styles.pendingSection}>
          <Text style={styles.sectionTitle}>Active Bookings</Text>
          {activeBookings.map(booking => {
            const isPending = booking.status === 'Pending';
            return (
              <TouchableOpacity
                key={booking.id}
                style={[
                  styles.pendingCard,
                  !isPending && styles.acceptedCard,
                ]}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('Main', {screen: 'Booking'})}>
                <View style={styles.pendingLeft}>
                  <View style={[styles.pendingDot, !isPending && styles.acceptedDot]} />
                  <View>
                    <Text style={styles.pendingCategory}>{booking.category}</Text>
                    {!isPending && booking.provider?.name && (
                      <Text style={styles.providerName}>{booking.provider.name}</Text>
                    )}
                    <Text style={styles.pendingDate}>
                      {booking.date?.toDate().toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                </View>
                <View style={styles.cardRight}>
                  {isPending ? (
                    <View style={styles.pendingBadge}>
                      <Text style={styles.pendingBadgeText}>⏳ Pending</Text>
                    </View>
                  ) : (
                    <View style={styles.acceptedBadge}>
                      <Text style={styles.acceptedBadgeText}>✓ Accepted</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Categories */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Categories</Text>
      </View>

      {filteredServices.length === 0 ? (
        <Text style={styles.noResult}>No services found for "{search}"</Text>
      ) : (
        <View style={styles.grid}>
          {filteredServices.map(service => (
            <TouchableOpacity
              key={service.name}
              style={styles.serviceCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('Services', {name: service.name})}>
              <View style={[styles.serviceIcon, {backgroundColor: service.bg}]}>
                <Icon name={service.icon} size={24} color={service.fg} />
              </View>
              <Text style={styles.serviceName} numberOfLines={2}>
                {service.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1, backgroundColor: '#F5F8F4'},
  container: {
    paddingHorizontal: H_PADDING,
    paddingTop: width*0.1,
    paddingBottom: 32,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  headerLeft: {flexDirection: 'row', alignItems: 'center'},
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: BRAND,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {color: '#fff', fontSize: 18, fontWeight: '700'},
  welcome: {fontSize: 13, color: MUTED},
  title: {fontSize: 20, fontWeight: '800', color: INK},
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Address */
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 18,
  },
  addressIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#E3F1E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressContent: {flex: 1, marginLeft: 12},
  addressLabel: {fontSize: 12, color: MUTED},
  addressText: {fontSize: 15, fontWeight: '700', color: INK, marginTop: 2},

  /* Search */
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 18,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: INK,
  },
  noResult: {
    textAlign: 'center',
    color: MUTED,
    marginTop: 20,
    fontSize: 14,
  },

  /* Banner */
  banner: {
    backgroundColor: BRAND,
    borderRadius: 20,
    padding: 20,
    overflow: 'hidden',
    marginBottom: 24,
  },
  bannerCircle: {
    position: 'absolute',
    right: -30,
    top: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#1C7A33',
  },
  bannerEyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: '#BFE3C6',
  },
  bannerTitle: {
    fontSize: 21,
    fontWeight: '800',
    lineHeight: 26,
    color: '#fff',
    maxWidth: 230,
    marginTop: 8,
  },
  bannerButton: {
    alignSelf: 'flex-start',
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 22,
    backgroundColor: '#F6B93B',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  bannerButtonText: {fontSize: 14, fontWeight: '700', color: INK},

  /* Categories */
  sectionHeader: {marginBottom: 12},
  sectionTitle: {fontSize: 18, fontWeight: '800', color: INK, marginBottom: 12},
  grid: {flexDirection: 'row', flexWrap: 'wrap', gap: GAP},
  serviceCard: {
    width: CARD_W,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 18,
    paddingTop: 16,
    paddingBottom: 12,
    paddingHorizontal: 8,
  },
  serviceIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  serviceName: {
    fontSize: 13,
    fontWeight: '600',
    color: INK,
    textAlign: 'center',
    minHeight: 34,
  },

  /* Pending */
  pendingSection: {marginBottom: 24},
  pendingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  pendingLeft: {flexDirection: 'row', alignItems: 'center', gap: 12},
  pendingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#F59E0B',
  },
  pendingCategory: {fontSize: 15, fontWeight: '700', color: INK},
  pendingDate: {fontSize: 12, color: MUTED, marginTop: 2},
  pendingBadge: {
    backgroundColor: '#FFF4D6',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pendingBadgeText: {fontSize: 12, fontWeight: '700', color: '#92400E'},
  acceptedCard: {borderColor: '#BBF7D0'},
  acceptedDot: {backgroundColor: BRAND},
  providerName: {fontSize: 13, fontWeight: '600', color: BRAND, marginTop: 1},
  cardRight: {alignItems: 'flex-end', gap: 8},
  acceptedBadge: {
    backgroundColor: '#DCFCE7',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  acceptedBadgeText: {fontSize: 12, fontWeight: '700', color: '#166534'},
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: BRAND,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  callBtnText: {fontSize: 12, fontWeight: '700', color: '#fff'},
});
